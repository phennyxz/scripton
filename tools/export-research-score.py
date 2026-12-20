#!/usr/bin/env python3
"""Regenerate successful ASAP research conversions locally; do not redistribute."""
import argparse
import hashlib
import json
import pathlib
import subprocess
import sys
import tempfile
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parents[1]
CASES = {
    "D01": ("db00623af65fb08c507d661e6d948946788e9ad0", 417, "38", False),
    "D03": ("24d00fd2e75ac6d9498c148440df02e5f867675d", 495, "252", True),
}


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("case", choices=CASES)
    ap.add_argument("--input", type=pathlib.Path, help="Local MusicXML instead of download")
    ap.add_argument("--output-dir", required=True, type=pathlib.Path, help="Directory outside the repository, for local noncommercial research")
    a = ap.parse_args()
    dest = a.output_dir.resolve()
    if dest == ROOT or ROOT in dest.parents:
        ap.error("Choose an output directory outside the repository")
    revision, notes, duration, grace = CASES[a.case]
    manifest = json.loads((ROOT / "docs/research/EXP-001-D.json").read_text())
    case = next(c for c in manifest["cases"] if c["id"] == a.case)
    result = json.loads((ROOT / "docs/research/results" / ("GRACE-CORPUS-002.json" if grace else "EXP-001-D.json")).read_text())
    original = next(r for r in result["corpus" if grace else "rows"] if r["name"] == a.case)
    expected_hash = original["sha256" if grace else "xml_sha256"]
    url = "https://raw.githubusercontent.com/" + urllib.parse.quote(manifest["corpus"]["repo"] + "/" + manifest["corpus"]["commit"] + "/" + case["path"], safe="/")
    if a.input:
        data = a.input.read_bytes()
    else:
        with urllib.request.urlopen(url, timeout=60) as response:
            data = response.read()
    if hashlib.sha256(data).hexdigest() != expected_hash:
        raise ValueError("XML differs from the historical experiment")
    root = ET.fromstring(data)
    with tempfile.TemporaryDirectory() as td:
        temp = pathlib.Path(td)
        paths = ["converters/musicxml/convert.py"]
        if grace:
            paths += ["repertoire/techniques.json"]
        for p in paths:
            f = temp / p
            f.parent.mkdir(parents=True, exist_ok=True)
            f.write_bytes(subprocess.check_output(["git", "-C", str(ROOT), "show", revision + ":" + p]))
        xml = temp / "input.musicxml"
        xml.write_bytes(data)
        score, report = temp / (a.case + ".scriptn"), temp / (a.case + ".conversion.json")
        args = [sys.executable, str(temp / paths[0]), str(xml), "--output", str(score), "--report", str(report)]
        if not root.findall(".//sound[@tempo]"):
            args += ["--bpm", str(case["bpm"])]
        if any(k.find("mode") is None for k in root.findall(".//key")):
            args += ["--assume-mode", case["mode"]]
        if len({n.get("tempo") for n in root.findall(".//sound[@tempo]")}) > 1:
            args += ["--bake-tempo"]
        if grace:
            args += ["--grace-profile", "graphical"]
        subprocess.run(args, check=True)
        r = json.loads(report.read_text())
        if (r["notes"], r["duration"]) != (notes, duration):
            raise ValueError("Historical counts differ")
        subprocess.run(["node", str(ROOT / "tools/verificar-importacao.mjs"), str(score), str(report)], check=True)
        dest.mkdir(parents=True, exist_ok=True)
        for path in (score, report):
            if (dest / path.name).exists():
                raise FileExistsError(dest / path.name)
        for path in (score, report):
            with (dest / path.name).open("xb") as f:
                f.write(path.read_bytes())
        print("Local research output:", dest / score.name)
        print("ASAP CC BY-NC-SA 4.0; see EXP-001-D.json for attribution and research limits.")

if __name__ == "__main__":
    main()
