"""Provider-chain failure behavior tests (§1.2)."""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from core.config import Settings
from core.providers.openai_compat import ProviderReport, utc_now
from core.runtime import LLMRuntime


class StatusError(Exception):
    status_code = 402


class FakeProvider:
    def __init__(self, name, result=None, error=None):
        self.name = name
        self.model = name + "-model"
        self.result = result
        self.error = error
        self.degraded = None

    def report(self, force=False):
        return ProviderReport(self.name, self.model, "ok", None, utc_now())

    def complete(self, messages):
        if self.error:
            raise self.error
        return self.result

    def degrade(self, error):
        self.degraded = error
        return ProviderReport(self.name, self.model, "degraded", "no_credit", utc_now())


class ProviderChainTests(unittest.TestCase):
    def test_402_moves_to_the_next_provider_before_rules(self):
        runtime = LLMRuntime(
            Settings(llm_chain="nebius,openai,rules", _env_file=None)
        )
        nebius = FakeProvider("nebius", error=StatusError())
        openai = FakeProvider("openai", result="respuesta real")
        runtime.providers = {"nebius": nebius, "openai": openai}
        content, provider, model, mode = runtime.complete(
            [{"role": "user", "content": "hola"}],
            lambda: "reglas",
        )
        self.assertEqual(content, "respuesta real")
        self.assertEqual(provider, "openai")
        self.assertEqual(model, "openai-model")
        self.assertEqual(mode, "ia")
        self.assertIsInstance(nebius.degraded, StatusError)


if __name__ == "__main__":
    unittest.main()
