from pathlib import Path
root = Path(__file__).resolve().parent
src = (root / "about.html").read_text(encoding="utf-8")
(root / "index.html").write_text(src, encoding="utf-8")
(root / "about" / "index.html").write_text(src.replace('="./', '="../').replace("='./", "='../"), encoding="utf-8")
print("About entrypoints synchronized")
