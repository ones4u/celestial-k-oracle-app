#!/usr/bin/env python3
"""Render store-assets/privacy-policy.md into docs/privacy.html (GitHub Pages URL for Play Console).

Usage: python3 tools/make_privacy_page.py   (requires the `markdown` package)
"""
import pathlib

import markdown

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "store-assets" / "privacy-policy.md"
OUT = ROOT / "docs" / "privacy.html"

PAGE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Privacy Policy — Celestial K-Oracle</title>
<meta name="description" content="Privacy Policy for the Celestial K-Oracle Android app.">
<style>
:root{{--void:#07060f;--indigo:#0d0b22;--gold:#d4af6a;--gold-l:#f2ddb0;--text:#efe9f7;--muted:#a7a1c4;--line:rgba(212,175,106,.24)}}
*{{box-sizing:border-box}}
body{{margin:0;background:radial-gradient(900px 480px at 50% -8%,#2a2160 0%,rgba(42,33,96,0) 62%),linear-gradient(180deg,#080713,#0b0920 40%,#060510);color:var(--text);font:16px/1.7 system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;padding:32px 18px 64px}}
main{{max-width:820px;margin:0 auto;background:rgba(23,19,56,.55);border:1px solid var(--line);border-radius:18px;padding:clamp(20px,4vw,44px)}}
h1{{font-family:Georgia,'Times New Roman',serif;color:var(--gold-l);font-size:clamp(1.7rem,4vw,2.4rem);margin:0 0 8px;line-height:1.2}}
h2{{font-family:Georgia,'Times New Roman',serif;color:var(--gold);font-size:1.35rem;margin:34px 0 10px;font-weight:500}}
h3{{color:var(--gold-l);font-size:1.05rem;margin:26px 0 8px}}
p,li{{color:#d9d3ea}}
a{{color:var(--gold-l)}}
hr{{border:0;border-top:1px solid var(--line);margin:30px 0}}
table{{border-collapse:collapse;width:100%;margin:14px 0;font-size:.92rem}}
th,td{{border:1px solid var(--line);padding:8px 10px;text-align:left;vertical-align:top}}
th{{color:var(--gold-l);font-weight:600}}
code{{background:rgba(212,175,106,.12);color:var(--gold-l);padding:1px 6px;border-radius:5px;font-size:.9em}}
.top{{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:18px;font-size:.85rem;color:var(--muted)}}
.top a{{text-decoration:none}}
</style>
</head>
<body>
<main>
<div class="top"><span>Celestial K-Oracle</span><a href="./">← App preview</a></div>
{body}
</main>
</body>
</html>
"""


def main() -> None:
    md = SRC.read_text(encoding="utf-8")
    body = markdown.markdown(md, extensions=["tables", "sane_lists"])
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(PAGE.format(body=body), encoding="utf-8")
    print(f"{OUT.relative_to(ROOT)} written: {len(body) / 1024:.1f} KB")


if __name__ == "__main__":
    main()
