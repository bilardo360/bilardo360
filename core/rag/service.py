"""Runtime access to the generated local BM25 index."""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from .bm25 import BM25


INDEX_PATH = Path(__file__).resolve().parents[2] / "data" / "index.json"


@lru_cache(maxsize=1)
def get_index() -> BM25 | None:
    return BM25.from_file(INDEX_PATH) if INDEX_PATH.exists() else None


def retrieve(query: str, top_k: int = 4) -> list[dict]:
    index = get_index()
    return index.search(query, top_k) if index else []
