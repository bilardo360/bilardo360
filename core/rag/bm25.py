"""Small dependency-free Spanish BM25 index (§2.6)."""

from __future__ import annotations

from collections import Counter
import json
import math
from pathlib import Path
import re
import unicodedata


STOPWORDS = {
    "a", "al", "ante", "con", "como", "de", "del", "el", "en", "es", "la",
    "las", "lo", "los", "o", "para", "por", "que", "se", "su", "un", "una",
    "y",
}
SYNONYMS = {
    "remedio": "medicamento",
    "remedios": "medicamento",
    "orden": "prescripcion",
    "pedido": "prescripcion",
    "placa": "radiografia",
    "gremio": "sindical",
    "jubilacion": "anses pami",
}


def tokenize(text: str) -> list[str]:
    normalized = unicodedata.normalize("NFD", text.lower())
    normalized = "".join(char for char in normalized if unicodedata.category(char) != "Mn")
    raw = re.findall(r"[a-z0-9]+", normalized)
    expanded: list[str] = []
    for token in raw:
        if token in STOPWORDS:
            continue
        expanded.extend(SYNONYMS.get(token, token).split())
    return expanded


def build_index(documents: list[dict]) -> dict:
    """Return serializable BM25 data, designed to stay small for Functions."""
    processed = []
    document_frequency: Counter[str] = Counter()
    for document in documents:
        tokens = tokenize(document["text"])
        frequencies = Counter(tokens)
        document_frequency.update(frequencies.keys())
        processed.append({**document, "tokens": dict(frequencies), "length": len(tokens)})
    return {
        "version": 1,
        "avg_length": (
            sum(item["length"] for item in processed) / len(processed)
            if processed else 0
        ),
        "df": dict(document_frequency),
        "documents": processed,
    }


class BM25:
    def __init__(self, data: dict) -> None:
        self.data = data
        self.documents = data.get("documents", [])
        self.total = len(self.documents)
        self.avg_length = data.get("avg_length") or 1
        self.df = data.get("df", {})

    @classmethod
    def from_file(cls, path: Path) -> "BM25":
        return cls(json.loads(path.read_text(encoding="utf-8")))

    def search(self, query: str, top_k: int = 4) -> list[dict]:
        if not self.total:
            return []
        query_tokens = tokenize(query)
        ranked = []
        for document in self.documents:
            score = 0.0
            for token in query_tokens:
                frequency = document["tokens"].get(token, 0)
                if not frequency:
                    continue
                idf = math.log(1 + (self.total - self.df.get(token, 0) + 0.5) / (self.df.get(token, 0) + 0.5))
                denominator = frequency + 1.5 * (1 - 0.75 + 0.75 * document["length"] / self.avg_length)
                score += idf * frequency * 2.5 / denominator
            if score > 0:
                ranked.append((score, document))
        ranked.sort(key=lambda item: item[0], reverse=True)
        return [{**document, "score": round(score, 4)} for score, document in ranked[:top_k]]
