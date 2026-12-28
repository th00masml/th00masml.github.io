"""Builds the English and Polish pages from src/.

Text is written once, side by side: {{English||Polski}}.
Edit src/index.html or src/card.html, then run: python3 build.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).parent
PAIR = re.compile(r"\{\{(.*?)\|\|(.*?)\}\}", re.S)
qr = (ROOT / "src/qr.svg").read_text(encoding="utf-8")

for page in ("index.html", "card.html"):
    text = (ROOT / "src" / page).read_text(encoding="utf-8").replace("%%QR%%", qr)
    for group, folder in ((1, ""), (2, "pl")):
        out = PAIR.sub(lambda m: m.group(group), text)
        if "{{" in out or "||" in out:
            raise SystemExit(f"Unfinished {{{{English||Polski}}}} pair in src/{page}")
        (ROOT / folder / page).write_text(out, encoding="utf-8")
