"""The Fetch integration stays inert until Gastón enables it (§7)."""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from core.config import Settings


class FetchOptionalTests(unittest.TestCase):
    def test_fetch_is_off_by_default(self):
        settings = Settings(llm_chain="rules", _env_file=None)
        self.assertFalse(settings.enable_uagents)


if __name__ == "__main__":
    unittest.main()
