# Conectar OpenAI — paso a paso

Hay dos usos distintos. No mezclarlos:

1. **El agente Acompañar** (Fetch.ai) usa un modelo OpenAI externo para responder. Va cableado en `agents/fetch_agent/agent.py`.
2. **Esta sesión de OpenCode** puede usar un modelo OpenAI para construir el proyecto. Se conecta desde la propia app OpenCode con `/connect`.

**Regla de oro para los dos:** la API key nunca va por chat, nunca va en el código y nunca va a GitHub. Solo en el `.env` local (gitignored) o en los secretos del servicio donde corre.

## A. Para el agente Acompañar (Fetch + OpenAI)

### 1. Creá la clave

1. Entrá a [platform.openai.com/api-keys](https://platform.openai.com/api-keys) con tu cuenta.
2. **Create new secret key**, nombre sugerido: `acompanar-agente`. Copiala una sola vez (empieza con `sk-`) y guardala en tu gestor de contraseñas.
3. La API se paga aparte de una suscripción de ChatGPT: cargá crédito/medio de pago en Billing si tu cuenta lo pide.

### 2. Pegala en tu `.env` local

Ya existe un archivo listo en esta máquina:

```
agents/fetch_agent/.env      (gitignored: git check-ignore lo confirma, nunca se sube)
```

Abrilo y dejalo así (solo completás la primera línea):

```dotenv
LLM_PROVIDER=openai
OPENAI_API_KEY=sk-...tu-clave...
OPENAI_MODEL=gpt-6-luna
OPENAI_BASE_URL=https://api.openai.com/v1
```

- `LLM_PROVIDER=openai` fuerza OpenAI. Con `LLM_PROVIDER=auto` (default) manda Nebius y OpenAI entra segundo: útil para los desafíos Fetch/Nebius.
- `OPENAI_MODEL=gpt-6-luna` es el modelo eficiente por defecto. Si tu cuenta no lo puede llamar, poné el ID exacto de un modelo que sí tengas disponible.
- Dejá `NEBIUS_API_KEY=` y `ASICLOUD_API_KEY=` vacías si solo vas a usar OpenAI (así no quedan claves falsas de ejemplo activas).

Para abrirlo en Windows: `notepad agents\fetch_agent\.env` desde la raíz del proyecto.

### 3. Instalá y probá la clave sola (1 llamada mínima)

Desde `agents/fetch_agent` (en esta PC `python` es el atajo de la tienda; se usa `py`):

```powershell
py -m pip install -r requirements.txt
py -c "import os; from dotenv import load_dotenv; load_dotenv(); from openai import OpenAI; c=OpenAI(api_key=os.getenv('OPENAI_API_KEY')); r=c.chat.completions.create(model=os.getenv('OPENAI_MODEL','gpt-6-luna'), messages=[{'role':'user','content':'Deci hola en espanol en una frase'}], max_completion_tokens=50); print(r.choices[0].message.content)"
```

Si responde, la clave, el modelo y el crédito están bien.

### 4. Corré el agente

```powershell
cd agents\fetch_agent
py agent.py
```

Al arrancar tiene que decir:

```
LLM provider: openai (model: gpt-6-luna)
Agent address: agent1q...
```

Si dice `LLM provider: offline`, tu `.env` no está en `agents/fetch_agent/` o la clave quedó vacía.

### 5. Publicación en Agentverse (cuando lo despliegues)

Cargá como secretos del agente: `OPENAI_API_KEY`, `OPENAI_MODEL` y `LLM_PROVIDER=openai` (más `AGENT_SEED`). Nunca pegues la clave en el código que copies a Agentverse: el código ya la lee del entorno.

## B. Para usar un modelo OpenAI en esta sesión de OpenCode

Esto cambia el modelo **con el que yo trabajo para construir**, no el del agente:

1. En OpenCode, corré `/connect`.
2. Elegí el proveedor **OpenAI**.
3. Dos caminos: **Sign in with ChatGPT** (Plus/Pro, sin API key, el uso cuenta contra tu plan) o cargar tu API key de OpenAI en ese flujo de conexión.
4. Corré `/models` y elegí el modelo OpenAI que quieras para la sesión.

La clave que pegues en `/connect` queda en la conexión local de OpenCode, no en este proyecto ni en GitHub.

## Problemas típicos

- **401 / Incorrect API key**: la clave quedó con espacios, incompleta, o es de otro proyecto sin permisos. Volvé a copiarla entera desde platform.openai.com.
- **404 / model not found**: `OPENAI_MODEL` no está disponible en tu cuenta. Cambialo por un ID que sí te liste tu consola.
- **429 / quota**: falta crédito o tope de gasto en Billing.
- **`LLM provider: offline` al correr el agente**: `.env` ausente, fuera de `agents/fetch_agent/`, o `OPENAI_API_KEY=` vacío.
- **La clave apareció en un commit**: rota ya — revocála en platform.openai.com y creá otra. Por eso el `.env` está gitignored y se verifica con `git status` antes de pushear.
