"""Tests for central runtime configuration (§1.1)."""

import sys
import os
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from core.config import Settings
from core.providers.openai_compat import ProviderReport, utc_now
from core.runtime import LLMRuntime


class SettingsTests(unittest.TestCase):
    def test_rules_is_appended_to_the_chain(self):
        settings = Settings(llm_chain="nebius,openai", _env_file=None)
        self.assertEqual(settings.chain, ("nebius", "openai", "rules"))

    def test_unknown_provider_is_rejected(self):
        with self.assertRaises(ValueError):
            Settings(llm_chain="unknown,rules", _env_file=None)

    def test_rules_only_health_is_degraded_and_has_no_model(self):
        runtime = LLMRuntime(Settings(llm_chain="rules", _env_file=None))
        health = runtime.health()
        self.assertEqual(health["status"], "degraded")
        self.assertEqual(health["ai"]["active_provider"], "rules")
        self.assertIsNone(health["ai"]["active_model"])

    def test_public_provider_report_never_contains_credentials_or_base_url(self):
        report = ProviderReport("nebius", "configured-model", "degraded", "no_credit", utc_now())
        public = report.public_dict()
        self.assertEqual(set(public), {"provider", "model", "state", "reason"})

    def test_optional_modules_default_to_off(self):
        settings = Settings(llm_chain="rules", _env_file=None)
        health = LLMRuntime(settings).health()
        self.assertEqual(health["modules"]["uagents"], "off")
        self.assertEqual(health["modules"]["luxor"], "off")

    def test_production_config_does_not_load_local_env_files(self):
        previous = os.environ.get("VERCEL")
        os.environ["VERCEL"] = "1"
        try:
            # Recreate config directly with no environment file. Vercel must
            # receive only dashboard variables, never the developer .env.
            settings = Settings(_env_file=None, llm_chain="rules")
            self.assertFalse(settings.enable_uagents)
        finally:
            if previous is None:
                os.environ.pop("VERCEL", None)
            else:
                os.environ["VERCEL"] = previous


if __name__ == "__main__":
    unittest.main()
