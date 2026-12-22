#!/usr/bin/env python3
"""Inline all local assets into a single self-contained HTML file for preview/deploy."""
import re
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent
index = (ROOT / "index.html").read_text(encoding="utf-8")

css = (ROOT / "styles.css").read_text(encoding="utf-8")
index = index.replace('<link rel="stylesheet" href="styles.css">', "<style>\n" + css + "\n</style>")

def inline_scripts(html):
    def repl(m):
        return "<script>\n" + (ROOT / m.group(1)).read_text(encoding="utf-8") + "\n</script>"
    return re.sub(r'<script src="([^"]+\.js)"></script>', repl, html)

index = inline_scripts(index)

out = ROOT / "dist" / "index.html"
out.parent.mkdir(exist_ok=True)
out.write_text(index, encoding="utf-8")
print("wrote", out, len(index), "chars")
