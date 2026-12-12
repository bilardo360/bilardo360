# Agente Fetch.ai de Acompanar (con Nebius)

Agente consultor en Fetch.ai uAgents con el **Chat Protocol de ASI:One**: guía a personas mayores y familiares con trámites de obras sociales (medicamentos, autorizaciones/turnos, credencial, reclamos), en español claro y de a un paso por vez.

El razonamiento lo hace un LLM por API OpenAI-compatible, en este orden:

1. **Nebius Token Factory** (`NEBIUS_API_KEY`) — proveedor principal en modo `auto`.
2. **OpenAI** (`OPENAI_API_KEY`, `OPENAI_MODEL`) — proveedor externo; se lo fuerza con `LLM_PROVIDER=openai`, o entra segundo en modo `auto` si no hay clave de Nebius.
3. **ASI Cloud** (`ASICLOUD_API_KEY`) — fallback automático.
4. **Modo demo offline** (sin ninguna clave) — respuestas determinísticas de `domain.py`, para probar y para CI sin red.

## Correr local

```sh
cd agents/fetch_agent
cp .env.example .env        # Windows: Copy-Item .env.example .env
# Editá .env solo en tu máquina: nunca lo subas al repo.
python -m venv .venv
# Windows: .venv\Scripts\activate   |  macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python agent.py
```

Sin claves en `.env`, igual corre en modo demo offline y responde preguntas de ejemplo:

- `Necesito la receta de mi medicación crónica de PAMI`
- `Perdí la credencial, necesito una constancia`
- `Me negaron un estudio, ¿qué hago?`

## Publicarlo en Agentverse / ASI:One

1. Creá una cuenta en [Agentverse](https://agentverse.ai) y ASI Cloud en [asicloud.cudos.org](https://asicloud.cudos.org/) si querés el fallback.
2. Creá tu API key de **Nebius** en [console.nebius.com](https://console.nebius.com/) (Token Factory).
3. Opción A — *hosting directo*: creá el agente en Agentverse, pegá el código de `agent.py` + `domain.py`, y cargá como **secretos** las claves del proveedor elegido (`NEBIUS_API_KEY` + `NEBIUS_BASE_URL` + `NEBIUS_MODEL`, o `OPENAI_API_KEY` + `OPENAI_MODEL` + `LLM_PROVIDER=openai`) y `AGENT_SEED`. Nunca pegues una clave en el código del repo.
4. Opción B — *local con mailbox*: corré `python agent.py`, abrí el link de inspector que da la terminal y registrá el agente en tu cuenta de Agentverse.
5. Probalo en [ASI:One](https://asi1.ai) buscando el nombre del agente (`acompanar_consultor`) o su dirección `agent1q...`.

## Seguridad

- `AGENT_SEED` define la dirección del agente: tratala como contraseña.
- Las claves van solo en `.env` local (gitignored) o en secretos de Agentverse/GitHub. Nunca en el repo ni en el chat.
- El agente nunca pide contraseñas, datos bancarios ni DNI completo, y deriva siempre a los canales oficiales: es orientación de trámites, no gestión ante la obra social.

## Tests

Desde la raíz del repo, sin red ni claves (solo stdlib):

```sh
python -m unittest discover -s agents/tests -v
```

En CI (GitHub Actions sobre runners de **Luxor Agent Cloud**, ver `.github/workflows/ci.yml`) se corre esto mismo más `py_compile` y el chequeo de sintaxis del frontend.
