"""Build the local BM25 index from the existing, source-marked fichas (§2.6)."""

from __future__ import annotations

import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from core.rag.bm25 import build_index

SOURCE = ROOT / "fichas-coberturas-ar.md"
OUTPUT = ROOT / "data" / "index.json"
UNVERIFIED = ROOT / "docs" / "fichas-a-verificar.md"


def slug(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def verification_date(chunk: str) -> str | None:
    match = re.search(r"Última verificación:\*\*[^\n]*?(\d{4}-\d{2}-\d{2})", chunk)
    return match.group(1) if match else None


def sections(markdown: str) -> list[dict]:
    chunks = re.split(r"(?=^###\s+)", markdown, flags=re.MULTILINE)
    docs = []
    for chunk in chunks:
        heading = re.match(r"^###\s+(.*)$", chunk, flags=re.MULTILINE)
        if not heading or len(chunk.strip()) < 250:
            continue
        title = heading.group(1).strip()
        source_url = next(iter(re.findall(r"https?://[^\s)]+", chunk)), None)
        # A source must include both an official URL and an explicit confirmed
        # marker. Everything else remains visible as unverified.
        verified = bool(source_url and "[CONFIRMADO FUENTE]" in chunk)
        docs.append(
            {
                "id": slug(title),
                "title": title,
                "text": chunk.strip()[:4000],
                "source_url": source_url,
                "fecha_verificacion": verification_date(chunk),
                "verificado": verified,
            }
        )
    return docs


def main() -> None:
    documents = sections(SOURCE.read_text(encoding="utf-8"))
    data = build_index(documents)
    OUTPUT.parent.mkdir(exist_ok=True)
    OUTPUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    pending = [document for document in documents if not document["verificado"]]
    lines = [
        "# Fichas pendientes de verificación",
        "",
        "Estas fichas se usan solo como orientación. Antes de dar pasos concretos,",
        "Bilardo360 debe pedir confirmación en el canal oficial de la obra social.",
        "",
    ]
    for document in pending:
        lines.append(f"- `{document['id']}` — {document['title']} — sin verificar")
    UNVERIFIED.write_text("\n".join(lines) + "\n", encoding="utf-8")
    size = OUTPUT.stat().st_size
    print(f"Built {len(documents)} fragments at {OUTPUT.relative_to(ROOT)} ({size} bytes)")
    if size > 5 * 1024 * 1024:
        print("WARNING: index exceeds 5 MB")


if __name__ == "__main__":
    main()
