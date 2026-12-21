#!/usr/bin/env python3
"""Assemble app/src/main/assets/www/index.html from web-src/*.

Usage:  python3 web-src/build.py
Writes: app/src/main/assets/www/index.html  (self-contained, offline bundle)
Also copies the same file to docs/index.html (GitHub Pages preview) if docs/ exists.
"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "web-src"
OUT = ROOT / "app" / "src" / "main" / "assets" / "www" / "index.html"
DOCS = ROOT / "docs" / "index.html"

ORDER = [
    "20_i18n.js",
    "21_i18n_app.js",
    "30_tarot_a.js",
    "31_tarot_b.js",
    "32_tarot_rev.js",
    "40_saju_text.js",
    "41_daily_text.js",
    "50_saju.js",
    "60_app.js",
]
TAIL = "\n</script>\n</body>\n</html>\n"


def main() -> None:
    head = (SRC / "p1_head.html").read_text(encoding="utf-8")
    extra_css = (SRC / "p1b_extra.css").read_text(encoding="utf-8")
    if "</head>" not in head:
        raise SystemExit("p1_head.html: </head> not found")
    head = head.replace("</head>", "<style>\n" + extra_css + "\n</style>\n</head>", 1)

    chunks = [head, (SRC / "p2_body.html").read_text(encoding="utf-8")]
    for name in ORDER:
        chunks.append("\n<!-- " + name + " -->\n")
        chunks.append((SRC / name).read_text(encoding="utf-8"))
    html = "".join(chunks) + TAIL

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(html, encoding="utf-8")
    print(f"{OUT.relative_to(ROOT)} written: {len(html) / 1024:.1f} KB")

    if DOCS.parent.exists():
        DOCS.write_text(html, encoding="utf-8")
        print(f"{DOCS.relative_to(ROOT)} written: {len(html) / 1024:.1f} KB")


if __name__ == "__main__":
    main()
