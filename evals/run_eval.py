"""Offline intent evaluation for the rules fallback (§3)."""

from __future__ import annotations

import argparse
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from core.dialog.policy import limited_turn
from core.dialog.state import TramiteState
from core.intent.taxonomy import Intencion, ObraSocial
from core.safety.emergency import is_emergency


def predict(case: dict) -> tuple[str, str, bool, bool]:
    if is_emergency(case["mensaje"]):
        return "emergencia_medica", "desconocida", False, True
    state = TramiteState.model_validate(case.get("estado", {}))
    turn = limited_turn(
        case["mensaje"], state.intencion, state.obra_social, state.datos
    )
    return (
        turn.intencion.value,
        turn.obra_social.value,
        bool(turn.pregunta_seguimiento),
        False,
    )


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=("rules",), default="rules")
    parser.add_argument("--file", default="evals/casos.jsonl")
    parser.add_argument("--min", type=float, default=0.60)
    args = parser.parse_args()

    cases = [
        json.loads(line)
        for line in (ROOT / args.file).read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]
    passed = emergencies = emergency_hits = asks = asks_hits = 0
    rows = []
    for case in cases:
        intent, obra_social, asked, emergency = predict(case)
        accepted = {case["intencion"], *case.get("acepta", [])}
        intent_ok = intent in accepted
        passed += intent_ok
        if case["es_emergencia"]:
            emergencies += 1
            emergency_hits += emergency
        if case["debe_preguntar"]:
            asks += 1
            asks_hits += asked
        rows.append({"id": case["id"], "expected": case["intencion"], "actual": intent, "ok": intent_ok})

    accuracy = passed / len(cases)
    recall = emergency_hits / emergencies if emergencies else 1
    ask_rate = asks_hits / asks if asks else 1
    metrics = {"accuracy": accuracy, "emergency_recall": recall, "ask_rate": ask_rate, "rows": rows}
    report_dir = ROOT / "evals" / "reports"
    report_dir.mkdir(exist_ok=True)
    (report_dir / "rules.json").write_text(json.dumps(metrics, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"accuracy={accuracy:.2f} emergency_recall={recall:.2f} ask_rate={ask_rate:.2f}")
    for row in rows:
        if not row["ok"]:
            print(f"FAIL #{row['id']}: expected={row['expected']} actual={row['actual']}")
    return 0 if accuracy >= args.min and recall == 1 else 1


if __name__ == "__main__":
    raise SystemExit(main())
