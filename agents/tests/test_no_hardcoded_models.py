"""Prevent model IDs from being introduced in production Python code (§0)."""

import re
import unittest
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[2]
MODEL_LITERAL = re.compile(r"(?:gpt-|qwen/|cosmos)", re.IGNORECASE)


class NoHardcodedModelsTests(unittest.TestCase):
    def test_python_runtime_does_not_contain_model_literals(self):
        sources = [
            path
            for folder in (PROJECT_ROOT / "core", PROJECT_ROOT / "agents" / "fetch_agent")
            for path in folder.rglob("*.py")
            if "tests" not in path.parts
        ]
        offenders = [
            str(path.relative_to(PROJECT_ROOT))
            for path in sources
            if MODEL_LITERAL.search(path.read_text(encoding="utf-8"))
        ]
        self.assertEqual(offenders, [], f"Model IDs must come from env: {offenders}")


if __name__ == "__main__":
    unittest.main()
