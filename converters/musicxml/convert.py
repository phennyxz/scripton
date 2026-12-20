#!/usr/bin/env python3
"""Strict, explicit score-partwise MusicXML importer; no third-party dependencies."""
import argparse
from collections import defaultdict
from dataclasses import dataclass, replace
from fractions import Fraction as F
from math import lcm, gcd
from pathlib import Path
import json
import re
import sys
import xml.etree.ElementTree as ET

CHROM = "cCdDefFgGaAb"
BASE = dict(zip("CDEFGAB", (0, 2, 4, 5, 7, 9, 11)))

class Unsupported(ValueError):
    pass

def require(condition, message):
    if not condition:
        raise Unsupported(message)

def rat(x):
    return F(x)

def val(node, path, default=None):
    return node.findtext(path, default)

def duration(node, divisions):
    require(divisions is not None, "divisions ausente")
    v = rat(val(node, "duration", "0")) / divisions
    require(v > 0, "duração ausente ou não positiva")
    return v

def context(key, meter):
    if key and meter:
        mode, tonic = key
        return f"{'K' if mode == 'major' else 'k'}{meter[0]}{tonic}{meter[1]}"
    return None

def repeat_order(marks):
    # Only conventional two-pass first/second endings, with explicit boundaries.
    if any(m[2] or m[3] for m in marks):
        regions=[]; active=(); start=0; blocks=[]
        for i,(forward,backward,begin,stop) in enumerate(marks):
            if begin:
                require(not active and begin in ((1,),(2,)),"ending sobreposto ou numeração fora do perfil")
                active=begin
            regions.append(active)
            if stop:
                require(active,"ending sem início")
                blocks.append((active[0],i));active=()
        require(not active,"ending sem fechamento")
        out=[];i=0
        while i<len(marks):
            forward,backward,_,_=marks[i]
            require(not regions[i],"ending fora de repetição convencional")
            if forward:start=i
            # Locate first ending, which may begin in this measure.
            first=next((j for j in range(i,len(marks)) if regions[j]==(1,)),None)
            if first is not None and (forward or i==0) and not any(marks[j][0] for j in range(i+1,first+1)):
                stop=next((j for j in range(first,len(marks)) if regions[j]!=(1,)),len(marks))
                if stop<len(marks) and regions[stop]==(2,) and marks[stop-1][1]==2 and not any(marks[j][0] or marks[j][1] for j in range(i,stop-1) if j!=i):
                    require(first>i,"primeira casa sem corpo de repetição")
                    require(not any(regions[j] for j in range(i,first)),"casas não convencionais")
                    last=next((j for j in range(stop,len(marks)) if regions[j]!=(2,)),len(marks))
                    require(not any(marks[j][0] or marks[j][1] for j in range(stop,last)),"repetição dentro da segunda casa")
                    out.extend(range(i,stop));out.extend(range(i,first));out.extend(range(stop,last));i=last;start=i
                    require(len(out)<=10000,"limite de expansão de compassos")
                    continue
            require(not forward and not backward,"repetição com casas fora do perfil")
            out.append(i);i+=1
        return out
    out, start, opened = [], 0, False
    for i, (forward, backward, _, _) in enumerate(marks):
        if forward:
            require(not opened, "repetições aninhadas fora deste perfil")
            start, opened = i, True
        out.append(i)
        if backward:
            require(2 <= backward <= 32, "quantidade de repetição fora do perfil (2–32)")
            out.extend(list(range(start, i + 1)) * (backward - 1))
            start, opened = i + 1, False
        require(len(out) <= 10000, "limite de expansão de compassos")
    require(not opened, "repetição sem fechamento")
    return out

@dataclass
class Event:
    at: F
    length: F
    tone: str | None
    staccato: bool
    staff: str
    voice: str
    ties: tuple = ()
    ornament: bool = False

@dataclass
class Measure:
    events: list
    length: F
    key: str | None
    marks: tuple
    number: str

def convert(path, bpm_override=None, assume_mode=None, bake_tempo=False, grace_profile='strict'):
    data = Path(path).read_bytes()
    require(len(data) <= 16_000_000, "limite de tamanho XML")
    require(not re.search(rb'<!ENTITY\b', data, re.I), "declarações de entidade XML não admitidas")
    root = ET.fromstring(data)
    for node in root.iter():
        node.tag = node.tag.split('}')[-1]
    require(root.tag == "score-partwise", "somente score-partwise XML não compactado")
    warnings = set()
    require(grace_profile in ("strict","graphical"),"perfil grace inválido")
    grace_records=[]
    repertoire=json.loads((Path(__file__).resolve().parents[2]/"repertoire/techniques.json").read_text(encoding="utf-8"))
    mapping={p:e["id"] for e in repertoire["entries"] for p in e["musicxml"]}
    grace_id=mapping["grace"];staccato_id=mapping["articulations/staccato"]
    require(grace_id=="grace" and staccato_id=="staccato","repertório incompatível com perfil")
    if grace_profile=="strict":require(root.find(".//grace") is None,"grace: fora do perfil de conversão; não constitui incapacidade do Scripton")
    for tag in ("transpose", "unpitched", "senza-misura", "measure-repeat", "cue"):
        require(root.find(".//"+tag) is None, f"{tag}: fora do perfil de conversão; não constitui incapacidade do Scripton")
    for n in root.findall(".//sound"):
        require(not any(k in n.attrib for k in ("dacapo","dalsegno","tocoda","fine","segno","coda","forward-repeat")), "navegação musical não suportada")
    for tag, reason in {
        "slur":"ligaduras de expressão não traduzidas",
        "dynamics":"dinâmica não traduzida; não converter em X",
        "clef":"claves e apresentação não codificadas",
        "words":"instruções textuais não interpretadas",
        "lyric":"letra não traduzida",
        "wedge":"variação de dinâmica não traduzida",
        "articulations":"apenas staccato é traduzido",
        "fermata":"fermata não traduzida; tempo nominal preservado",
        "harmony":"cifras harmônicas não traduzidas",
        "figured-bass":"baixo cifrado não traduzido",
        "glissando":"glissando não traduzido",
        "slide":"slide não traduzido",
        "arpeggiate":"arpejo não traduzido",
        "ornaments":"ornamentos não traduzidos",
        "technical":"indicações instrumentais detalhadas não traduzidas",
        "time-modification":"quiálteras preservadas apenas por suas durações nominais",
        "accidental":"grafia enarmônica não preservada",
        "metronome":"a figura usada é semínima; metronome gráfico não traduzido",
    }.items():
        if root.find(".//"+tag) is not None: warnings.add(reason)
    names = {}
    instrument_ids = {}
    for p in root.findall("./part-list/score-part"):
        ids = p.findall("score-instrument")
        require(len(ids) <= 1, "múltiplas fontes sonoras por parte ainda não suportadas")
        instrument_ids[p.attrib["id"]] = {v.get("id") for v in ids}
        name = val(p, "score-instrument/instrument-name") or val(p,"part-name")
        if name:
            if re.search(r"[(),;:\[\]\n]", name): warnings.add("identificador instrumental mantido apenas no relatório")
            else: names[p.attrib["id"]] = name.strip()
    parts, tempo_points = [], []
    for part in root.findall("part"):
        pid = part.attrib["id"]
        divs = None; key = meter = None; measures=[]; absolute=F(0)
        for mi, measure in enumerate(part.findall("measure")):
            cursor = end = F(0); last = None; events=[]; pending_grace=[]; adjusted_donor=None; donor_budget=F(0); donor_nominal=F(0)
            forward=False; backward=0; ending_start=(); ending_stop=False
            for child in measure:
                tag=child.tag
                if tag=="attributes":
                    if child.find("divisions") is not None:
                        divs=rat(val(child,"divisions"));require(divs>0,"divisions inválido")
                    for k in child.findall("key"):
                        require(cursor==0 and not events and not k.get("number"),"mudança tonal no interior de compasso ou pauta independente não suportada")
                        fifths=val(k,"fifths"); mode=val(k,"mode")
                        require(fifths is not None,"tonalidade não tradicional fora do perfil")
                        if mode is None:
                            require(assume_mode is not None,"modo tonal ausente: indique --assume-mode major/minor explicitamente")
                            mode=assume_mode;warnings.add("modo tonal ausente na fonte; hipótese explícita: "+mode)
                        require(mode in ("major","minor"),"modo fora de K/k")
                        key=(mode,CHROM[(int(fifths)*7+(9 if mode=="minor" else 0))%12])
                    for t in child.findall("time"):
                        require(cursor==0 and not events and not t.get("number"),"mudança métrica no interior de compasso ou pauta independente não suportada")
                        require(len(t.findall("beats"))==len(t.findall("beat-type"))==1,"métrica composta/aditiva fora do perfil")
                        b,d=val(t,"beats"),val(t,"beat-type")
                        require(b and d and b.isdigit() and d.isdigit() and int(b)>0 and int(d)>0,"métrica inválida ou aditiva")
                        meter=(int(b),int(d))
                elif tag in ("backup","forward"):
                    require(not pending_grace,"grace atravessa mudança de cursor fora do perfil")
                    delta=duration(child,divs)
                    cursor+=delta if tag=="forward" else -delta
                    require(cursor>=0,"backup anterior à origem do compasso")
                    end=max(end,cursor);last=None
                elif tag in ("direction","sound"):
                    sounds=[child] if tag=="sound" else child.findall("sound")
                    for sound in sounds:
                        if "tempo" in sound.attrib:
                            off=rat(val(child,"offset","0"))/divs if child.find("offset") is not None else F(0)
                            tempo_points.append((absolute+cursor+off,rat(sound.attrib["tempo"])))
                    if child.find(".//metronome") is not None and not any("tempo" in n.attrib for n in sounds):
                        require(bpm_override is not None,"metronome sem sound tempo; informe --bpm")
                elif tag=="note":
                    require(all(v.get("id") in instrument_ids.get(pid,set()) for v in child.findall("instrument")),"designação instrumental de nota desconhecida")
                    require(child.find("play") is None,"instrução play de nota fora do perfil")
                    voice=val(child,"voice","1");staff=val(child,"staff","1")
                    grace=child.find("grace")
                    if grace is not None:
                        require(child.find("rest") is None and child.find("tie") is None and child.find("./notations/tied") is None,"grace em acorde, pausa ou tie fora do perfil")
                        require(child.find("pitch") is not None,"grace sem pitch")
                        require("make-time" not in grace.attrib,"grace make-time ainda fora do perfil")
                        pitch=child.find("pitch");alt=rat(val(pitch,"alter","0"));require(alt.denominator==1,"grace microtonal")
                        o,c=divmod(BASE[val(pitch,"step")]+int(alt),12)
                        tone=CHROM[c]+str(int(val(pitch,"octave"))+o)
                        typ=val(child,"type"); figures={"whole":F(4),"half":F(2),"quarter":F(1),"eighth":F(1,2),"16th":F(1,4),"32nd":F(1,8),"64th":F(1,16),"128th":F(1,32),"256th":F(1,64)}
                        weight=figures.get(typ)
                        if weight is not None:
                            weight*=sum((F(1,2**i) for i in range(len(child.findall("dot"))+1)),F(0))
                            tm=child.find("time-modification")
                            if tm is not None:weight*=rat(val(tm,"normal-notes"))/rat(val(tm,"actual-notes"))
                        require(weight is None or weight>0,"figura ornamental inválida")
                        member=(tone,staff,voice,weight,dict(grace.attrib),typ)
                        if child.find("chord") is not None:
                            require(pending_grace and member[1:]==pending_grace[-1][0][1:],"acorde ornamental com membros incompatíveis")
                            require(all(g[0]!=tone for g in pending_grace[-1]),"pitch duplicado em acorde ornamental")
                            pending_grace[-1].append(member)
                        else:pending_grace.append([member])
                        continue
                    d=duration(child,divs)
                    chord=child.find("chord") is not None
                    if chord:
                        require(last is not None and last.voice==voice and last.staff==staff,"chord sem nota anterior da mesma voz/pauta")
                        at=last.at
                    else: at=cursor;cursor+=d
                    tone=None
                    if child.find("rest") is None:
                        pitch=child.find("pitch");require(pitch is not None,"nota sem pitch")
                        step=val(pitch,"step");octave=int(val(pitch,"octave"))
                        alteration=rat(val(pitch,"alter","0"));require(alteration.denominator==1,"microtonalidade fora do alfabeto cromático")
                        o,c=divmod(BASE[step]+int(alteration),12);tone=CHROM[c]+str(octave+o)
                    require(not chord or tone is not None,"pausa em chord")
                    e=Event(at,d,tone,child.find("./notations/articulations/staccato") is not None,staff,voice)
                    require(not e.staccato or tone is not None,"staccato em pausa")
                    tie_nodes=child.findall("tie") or child.findall("./notations/tied")
                    types=set(t.get("type") for t in tie_nodes)
                    require(types <= {"start","stop"}, "tipo de tie fora do perfil")
                    require(not types or (tone is not None and not e.staccato), "tie em pausa ou com staccato não suportado")
                    e.ties=tuple(sorted(types))
                    if chord and last is adjusted_donor:
                        require(d==donor_nominal and "stop" not in e.ties,"acorde doador com duração desigual ou tie de chegada")
                        e.length-=donor_budget;adjusted_donor=e
                    elif not chord:adjusted_donor=None
                    if pending_grace:
                        require(not chord and tone is not None and "stop" not in e.ties and all((g[1],g[2])==(staff,voice) for group in pending_grace for g in group),"grace requer nota doadora seguinte da mesma voz sem tie de chegada")
                        attrs=[group[0][4] for group in pending_grace]
                        require(not any("steal-time-previous" in a for a in attrs),"grace steal-time-previous ainda fora do perfil")
                        explicit=[a.get("steal-time-following") for a in attrs]
                        require(all(v is None for v in explicit) or all(v is not None for v in explicit),"grupo grace mistura durações explícitas e implícitas")
                        weights=[group[0][3] for group in pending_grace]
                        if explicit[0] is not None:
                            durations=[d*rat(v)/100 for v in explicit];policy="explicit-following"
                        else:
                            if all(w is not None for w in weights):
                                budget=min(sum(weights,F(0))/4,d/2);policy="graphical-quarter-scale"
                            else:
                                require(last is not None and last.tone is not None and (last.staff,last.voice)==(staff,voice) and last.at+last.length==at,"grace sem figura e vizinho contíguo")
                                budget=min((last.length+d)/16,d/2);weights=[F(1)]*len(weights);policy="adjacent-mean-eighth"
                            durations=[budget*w/sum(weights,F(0)) for w in weights]
                        budget=sum(durations,F(0));require(all(v>0 for v in durations) and budget<d,"orçamento grace inválido")
                        pos=at
                        for group,gd in zip(pending_grace,durations):
                            for g in group:
                                events.append(Event(pos,gd,g[0],False,staff,voice,ornament=True))
                                grace_records.append({"part":pid,"measure":measure.get("number",str(mi+1)),"staff":staff,"voice":voice,"tone":g[0],"type":g[5],"attributes":g[4],"policy":policy,"at_quarters":str(pos),"duration_quarters":str(gd),"donor_original_quarters":str(d),"donor_remaining_quarters":str(d-budget)})
                            pos+=gd
                        e.at+=budget;e.length-=budget;adjusted_donor=e;donor_budget=budget;donor_nominal=d;pending_grace=[]
                    events.append(e);end=max(end,e.at+e.length,cursor);last=e
                elif tag=="barline":
                    ending=child.find("ending")
                    if ending is not None:
                        kind=ending.get("type")
                        if kind=="start":
                            require(child.get("location","left")=="left","ending inicial fora do limite")
                            raw=ending.get("number","")
                            require(re.fullmatch(r"\d+(?:\s*,\s*\d+)*",raw),"ending: numeração não suportada")
                            ending_start=tuple(int(v.strip()) for v in raw.split(","))
                        elif kind in ("stop","discontinue"):
                            require(child.get("location","right")=="right","ending final fora do limite")
                            ending_stop=True
                        else: raise Unsupported("ending desconhecido")
                    mark=child.find("repeat")
                    if mark is not None:
                        kind=mark.get("direction")
                        if kind=="forward":
                            require(child.get("location","left")=="left","repetição não situada no limite inicial");forward=True
                        elif kind=="backward":
                            require(child.get("location","right")=="right","repetição não situada no limite final");backward=int(mark.get("times","2"))
                        else: raise Unsupported("repetição desconhecida")
                elif tag not in ("print","harmony","figured-bass","grouping","link","bookmark"):
                    warnings.add("elemento de compasso não traduzido: "+tag)
            require(not pending_grace,"grace sem nota doadora no mesmo compasso")
            require(end>0,"compasso sem duração determinável")
            if (key is None)!=(meter is None): warnings.add("contexto tonal/métrico parcial não pode ser escrito em K/k")
            measures.append(Measure(events,end,context(key,meter),(forward,backward,ending_start,ending_stop),measure.get("number",str(mi+1))))
            absolute+=end
        require(measures,"parte vazia")
        parts.append((pid,measures))
    require(parts,"arquivo sem partes")
    lengths=[m.length for m in parts[0][1]]
    marks=[m.marks for m in parts[0][1]]
    for _, ms in parts[1:]:
        require([m.length for m in ms]==lengths,"partes com compassos desalinhados; requer sincronização explícita")
        require([m.marks for m in ms]==marks,"repetições diferentes entre partes")
    tempos={b for _,b in tempo_points}
    require(len(tempos)<=1 or bake_tempo,"mudança objetiva de BPM: questão normativa aberta")
    require(not tempo_points or min(a for a,_ in tempo_points)==0,"andamento inicial não determinado")
    authored=next(iter(tempos),None) if len(tempos)<=1 else None
    if bpm_override is not None:
        bpm=rat(bpm_override);require(authored is None or authored==bpm,"--bpm contradiz andamento explícito")
        if authored is None: warnings.add("BPM fornecido explicitamente pelo operador")
    else: bpm=authored
    order=repeat_order(marks)
    tempo_map=None
    if len(tempos)>1:
        require(bake_tempo and bpm_override is None,"modo de andamento variável não aceita BPM substituto")
        require(order==list(range(len(lengths))),"andamento variável com repetição fora do perfil experimental")
        points={}
        for pos,value in tempo_points:
            require(value>0 and pos>=0,"andamento inválido")
            require(pos not in points or points[pos]==value,"andamentos simultâneos conflitantes")
            points[pos]=value
        require(0 in points,"andamento inicial ausente")
        tempo_map=sorted(points.items())
        bpm=points[F(0)]
        def warp(q):
            require(q>=0,"posição negativa")
            total=F(0)
            for i,(a,v) in enumerate(tempo_map):
                if q<=a:break
                b=min(q,tempo_map[i+1][0]) if i+1<len(tempo_map) else q
                total+=(b-a)*bpm/v
            return total
        for _,ms in parts:
            origin=F(0)
            for m in ms:
                length=m.length
                base=warp(origin)
                for e in m.events:
                    end=warp(origin+e.at+e.length)
                    e.at=warp(origin+e.at)-base
                    e.length=end-base-e.at
                m.length=warp(origin+length)-base
                origin+=length
        lengths=[m.length for m in parts[0][1]]
        warnings.add("andamento variável integrado em temporizadores exatos; mapa original no relatório, métrica gráfica não equivale à grade executada")
    require(bpm is not None and bpm>0,"BPM ausente/inválido; informe --bpm")
    # Quarter-note grid: denominator LCM of all source boundaries (including explicit rests).
    grid=1
    for _,ms in parts:
        for m in ms:
            for x in [m.length]+[v for e in m.events for v in (e.at,e.length)]:grid=lcm(grid,x.denominator)
    require(grid<=1_000_000,"grade acima do limite do conversor")
    def units(x):
        n=x*grid;assert n.denominator==1;return str(int(n))
    first_keys={ms[0].key for _,ms in parts}
    global_key=next(iter(first_keys)) if len(first_keys)==1 else None
    if global_key and any(m.key is None for _,ms in parts for m in ms):
        global_key=None # null context cannot suppress a global K
    instruments=list(dict.fromkeys(names[pid] for pid,_ in parts if pid in names))
    def emit_measure(m):
        # Keep staff/voice separations. Combine only simultaneous equal-length
        # notes with identical technique in the same voice; allocate overlap lanes.
        by_voice=defaultdict(list)
        for e in m.events: by_voice[e.staff,e.voice].append(e)
        branches=[]
        for _,es in sorted(by_voice.items()):
            groups=[]
            for e in sorted(es,key=lambda x:(x.at,x.length)):
                same=next((g for g in groups if g[0].at==e.at and g[0].length==e.length and g[0].staccato==e.staccato and g[0].ornament==e.ornament and e.tone and all(x.tone and x.tone!=e.tone for x in g)),None)
                if same: same.append(e)
                else: groups.append([e])
            lanes=[]
            for g in groups:
                e=g[0];lane=next((v for v in lanes if v[0]<=e.at),None)
                if lane is None:lane=[F(0),[]];lanes.append(lane)
                if lane[0]<e.at:lane[1].append(units(e.at-lane[0])+"p")
                token=units(e.length)+("p" if e.tone is None else "".join(x.tone for x in g))
                if e.staccato:token="ts("+token+")"
                if e.ornament:token="t1("+token+")"
                lane[1].append(token);lane[0]=e.at+e.length
            branches.extend(lanes)
        if not branches: branches=[[F(0),[]]]
        if max(x[0] for x in branches)<m.length:
            lane=max(branches,key=lambda x:x[0]);lane[1].append(units(m.length-lane[0])+"p");lane[0]=m.length
        if len(branches)==1: block="("+" ".join(branches[0][1])+")"
        else: block="["+" ".join("("+ " ".join(v)+")" for _,v in branches)+"]"
        if m.key and m.key!=global_key: block=m.key+block
        return block
    def resolve_ties(ms):
        performed=[replace(ms[i],events=[replace(e) for e in ms[i].events]) for i in order]
        pending={}; sustained=[]; at=F(0)
        for m in performed:
            for e in sorted(m.events,key=lambda e:e.at):
                if not e.ties: continue
                k=(e.staff,e.voice,e.tone)
                if "stop" in e.ties:
                    require(k in pending,"tie sem início na ordem executada")
                    origin, length, key = pending[k]
                    require(origin+length==at+e.at,"tie não contíguo")
                    require(key==m.key,"tie atravessando mudança de contexto tonal/métrico fora do perfil")
                    length+=e.length
                else:
                    require(k not in pending,"tie inicial duplicado")
                    origin,length,key=at+e.at,e.length,m.key
                if "start" in e.ties:pending[k]=(origin,length,key)
                else:
                    pending.pop(k,None)
                    sustained.append((origin,length,key,e.tone,e.staff,e.voice))
                e.tone=None;e.ties=()
            at+=m.length
        require(not pending,"tie sem fechamento na ordem executada")
        return performed,sustained,at
    part_strings=[]; expected=[]; measures_report=[]
    for pid,ms in parts:
        performed,sustained,total=resolve_ties(ms)
        seq="("+"\n  "+"\n  ".join(emit_measure(m) for m in performed)+"\n)"
        if sustained:
            lanes=[seq]
            for origin,length,key,tone,staff,voice in sustained:
                token=units(length)+tone
                if key and key!=global_key:token=key+"("+token+")"
                lanes.append("("+" ".join(([units(origin)+"p"] if origin else [])+[token]+([units(total-origin-length)+"p"] if total>origin+length else []))+")")
            seq="["+" ".join(lanes)+"]"
            warnings.add("ties consolidados em ataques únicos; fronteiras gráficas mantidas no relatório")
        name=names.get(pid)
        if name and (sustained or any(e.tone for m in performed for e in m.events)): seq="u"+str(instruments.index(name)+1)+seq
        part_strings.append(seq);at=F(0)
        for occurrence,m in enumerate(performed):
            measures_report.append({"part":pid,"occurrence":occurrence+1,"written_measure":m.number,"at_quarters":str(at),"duration_quarters":str(m.length),"key":m.key})
            for e in m.events:
                if e.tone:expected.append({"tone":e.tone,"at":str((at+e.at)*60/bpm),"duration":str(e.length*60/bpm),"key":m.key,"instrument":name,"techniques":(["staccato"] if e.staccato else [])+(["grace"] if e.ornament else []),"part":pid,"staff":e.staff,"voice":e.voice})
            at+=m.length
        for origin,length,key,tone,staff,voice in sustained:
            expected.append({"tone":tone,"at":str(origin*60/bpm),"duration":str(length*60/bpm),"key":key,"instrument":name,"techniques":[],"part":pid,"staff":staff,"voice":voice})
    header=f"BPM{bpm};4R{grid};"+(global_key+";" if global_key else "")+("U("+",".join(instruments)+");" if instruments else "")
    if grace_records:header+="T("+grace_id+");"
    source=header+"\n"+(part_strings[0] if len(part_strings)==1 else "[\n"+"\n".join(part_strings)+"\n]")+"\n"
    report={"profile":"explicit-nominal","bpm":str(bpm),"grid_per_quarter":grid,"written_measures":len(lengths),"performed_measures":len(order),"notes":len(expected),"duration":str(sum((lengths[i] for i in order),F(0))*60/bpm),"warnings":sorted(warnings),"measures":measures_report,"expected_notes":expected}
    report["grace_profile"]=grace_profile;report["grace_resolutions"]=grace_records
    report["repertoire_version"]=repertoire["version"]
    report["profile"]="ornamental-realization" if grace_records else "explicit-nominal"
    if tempo_map is not None:report["original_tempo_map"]=[{"at_written_quarters":str(a),"bpm":str(v)} for a,v in tempo_map]
    return source,report

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("file");p.add_argument("--output","--saida",required=True);p.add_argument("--report",required=True)
    p.add_argument("--bake-tempo",action="store_true",help="integrar andamento variável em tempos nominais (experimental, sem repetição)")
    p.add_argument("--grace-profile",choices=["strict","graphical"],default="strict")
    p.add_argument("--bpm");p.add_argument("--assume-mode",choices=["major","minor"])
    a=p.parse_args()
    try:
        source,report=convert(a.file,a.bpm,a.assume_mode,a.bake_tempo,a.grace_profile)
        require(Path(a.output).resolve()!=Path(a.report).resolve(),"destinos devem ser distintos")
        require(not Path(a.output).exists() and not Path(a.report).exists(),"destino já existe")
        with open(a.output,"x",encoding="utf-8") as f:f.write(source)
        with open(a.report,"x",encoding="utf-8") as f:json.dump(report,f,ensure_ascii=False,indent=2)
        print(f"{report['notes']} notas; {report['performed_measures']} compassos executados; duração={report['duration']} s")
        for w in report["warnings"]:print("AVISO:",w,file=sys.stderr)
    except (ValueError,ZeroDivisionError,KeyError,TypeError,ET.ParseError,OSError) as e:
        print("Conversão recusada:",e,file=sys.stderr);return 1
    return 0

if __name__=="__main__":sys.exit(main())
