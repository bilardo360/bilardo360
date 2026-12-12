# Integración Fetch.ai + Nebius + Luxor Agent Cloud

Este documento conecta el prototipo **Acompañar** con el stack pedido para los desafíos y deja la evidencia que normalmente revisan al aceptar una entrega: repo público, agente publicado y CI corriendo en Luxor.

## Qué aporta cada pieza (sin mezclar roles)

| Pieza | Rol en este proyecto | Dónde vive el código |
|---|---|---|
| **Fetch.ai** (uAgents + Agentverse + ASI:One) | El “Consultor” como agente Fetch: protocolo de chat de ASI:One, mailbox/registro en Agentverse, descubrible desde ASI:One. | `agents/fetch_agent/agent.py` |
| **Nebius** (Token Factory) | El LLM que razona y redacta dentro del agente, vía API compatible con OpenAI. Proveedor principal en modo `auto`; **OpenAI** externo seleccionable con `LLM_PROVIDER=openai`; ASI Cloud (`asi1-mini`) es fallback; sin claves corre un modo demo offline determinístico. | `build_llm_client()` en `agent.py`; lógica de dominio en `domain.py` |
| **Luxor Agent Cloud** | Una computadora Linux aislada por acción: el agente crea una Sandbox efímera para generar y validar el paquete de trámite cuando el usuario escribe “preparar paquete”. También aporta CI en GitHub Actions. No hostea públicamente al agente: eso es Agentverse. | `agents/fetch_agent/luxor_sandbox.py`; `.github/workflows/ci.yml` |
| **Frontend** (esta raíz) | Prototipo web para personas mayores/familiares: pasos, documentos, plan, nota y seguimiento local. | `index.html`, `styles.css`, `app.js` |

Flujo: `persona/familiar → ASI:One o web → agente Fetch (Agentverse) → Nebius Token Factory → respuesta guiada`. Cada push/PR al repo → `GitHub Actions sobre runner Luxor → tests offline del dominio + chequeos`.

## 1. Repositorio en GitHub (sí, hace falta)

El repo es la pieza que une todo: Luxor se conecta por GitHub, la CI corre ahí y es la evidencia entregable del desafío.

1. En [github.com/new](https://github.com/new) creá un repo **público y vacío** (sin README, sin `.gitignore` inicial, para que el primer push no choque). Nombre sugerido: `acompanar-fetch-nebius-luxor`.
2. Desde esta carpeta, ya inicializada como repo git local:

```sh
git remote add origin https://github.com/<TU-USUARIO>/acompanar-fetch-nebius-luxor.git
git push -u origin main
```

Si preferís GitHub CLI: instalalo, corré `gh auth login` en **tu** terminal (el enlace de autenticación lo manejás vos) y después `gh repo create acompanar-fetch-nebius-luxor --public --source=. --push`.

Nunca subas `.env` ni claves: están en `.gitignore` y solo se commitea `.env.example` con nombres de variables.

## 2. Luxor Agent Cloud (computadora Linux del agente + CI)

### Sandbox: requisito del desafío “Give your agent a computer”

1. Creá tu cuenta en [app.luxor.ai](https://app.luxor.ai) y generá una API key
   de Sandbox (formato `lx_...` o `tk_...`).
2. Pegala **solo** en `agents/fetch_agent/.env` como
   `LUXOR_API_KEY=lx_...`, o en los secretos de Agentverse al desplegar.
   Nunca en GitHub, el código ni el chat.
3. Instalá las dependencias (`py -m pip install -r requirements.txt`) y corré
   el agente. Desde ASI:One enviá: **“Preparar paquete para mi medicación
   crónica”**.
4. El agente crea una VM Linux efímera, ejecuta una generación/validación de
   un borrador de paquete, devuelve su salida a la conversación y destruye la
   VM. Para proteger datos de salud, la VM recibe solo la categoría del
   trámite y la checklist genérica: no el mensaje original, DNI, número de
   afiliado, receta, clave ni datos bancarios.

Guardá para la demo: captura de ASI:One con la acción, el resultado que dice
“computadora Linux aislada de Luxor” y el ID de sesión de la VM.

### CI sobre el repo

1. Creá tu cuenta en [app.luxor.ai](https://app.luxor.ai/auth/registration/).
2. En el dashboard: **Runners → conectar GitHub**. Instalá la GitHub App de Luxor Agent Cloud autorizando **solo este repositorio**.
3. El workflow `.github/workflows/ci.yml` ya usa `runs-on: luxor-ubuntu-medium-4c-8g`. Al pushear o abrir un PR, el job de verificación corre en ese runner: compila el agente, corre los tests offline de `agents/tests` y chequea la sintaxis del frontend.
4. Si el job queda en cola para siempre, casi siempre es porque la app de Luxor no está autorizada para el repo o la organización (revisalo en el dashboard de Luxor y en GitHub).

Los tests de CI no necesitan ninguna clave: mockean el comportamiento del dominio (en `domain.py`) sin red.

## 3. Nebius (modelo del agente)

1. Creá tu cuenta en [console.nebius.com](https://console.nebius.com/) y una API key de Token Factory.
2. Confirmá en tu consola qué modelos tenés disponibles y elegí uno para `NEBIUS_MODEL`. El default de este repo (`Qwen/Qwen3.5-397B-A17B`, el del cookbook oficial de Nebius) es solo un ejemplo: si tu cuenta no lo tiene, poné el ID exacto que te muestre el catálogo.
3. Guardá la clave como secreto, nunca en el repo:
   - Local: copiá `agents/fetch_agent/.env.example` a `.env` en tu máquina y completá `NEBIUS_API_KEY`, `NEBIUS_BASE_URL=https://api.tokenfactory.nebius.com/v1/` y `NEBIUS_MODEL`.
   - Agentverse/GitHub: cargala en los secretos del agente o del repo (Settings → Secrets), según dónde lo despliegues.

### OpenAI externo (opcional, alternativo)

1. Creá tu API key en [platform.openai.com/api-keys](https://platform.openai.com/api-keys). **No la pegues en ningún chat ni en el repo.**
2. Local: en el mismo `.env` completá `OPENAI_API_KEY=...`, `OPENAI_MODEL=gpt-6-luna` (default eficiente; cambialo por el modelo que tu cuenta pueda llamar) y `LLM_PROVIDER=openai`. En Agentverse, cargá esos tres valores como secretos del agente.
3. Con `LLM_PROVIDER=auto` (default) Nebius sigue mandando para el desafío; el agente loguea el proveedor y modelo elegidos (`LLM provider: openai (model: ...)`) sin nunca mostrar la clave. Los tests de CI siguen offline y no necesitan esta clave.

## 4. Fetch.ai (publicar el agente)

1. Creá tu cuenta en [Agentverse](https://agentverse.ai). Opcional pero recomendado: API key de [ASI Cloud](https://asicloud.cudos.org/) como fallback (`ASICLOUD_API_KEY`).
2. Dos caminos:
   - **Hosting directo:** creá el agente en Agentverse, pegá `agent.py` **y** `domain.py`, y cargá como secretos las claves del proveedor elegido (`NEBIUS_*`, o `OPENAI_API_KEY` + `OPENAI_MODEL` + `LLM_PROVIDER=openai`) y `AGENT_SEED` (la semilla define la dirección `agent1q...`: es secreta).
   - **Local con mailbox:** `cd agents/fetch_agent`, completá tu `.env` local, `pip install -r requirements.txt`, `python agent.py`, y registrá el agente con el link de inspector de la terminal.
3. Probalo en [ASI:One](https://asi1.ai) buscando `acompanar_consultor` o la dirección del agente. Prompts de prueba:
   - “Necesito la receta de mi medicación crónica de PAMI”
   - “Perdí la credencial, necesito una constancia”
   - “Me negaron un estudio, ¿qué hago?”
   - “¿Qué medicamentos me cubre mi obra social?” (debe derivar a canales oficiales, sin inventar coberturas)

## 5. Evidencia para que acepten el desafío

Dejá estos links en la entrega (sin ninguna clave):

- [ ] URL pública del repo en GitHub, con este `README.md` y `.github/workflows/ci.yml`.
- [ ] Agente Fetch publicado: nombre (`acompanar_consultor`) y dirección `agent1q...`, más captura/video corto de la conversación en ASI:One.
- [ ] Nebius: modelo configurado (`NEBIUS_MODEL`, solo el nombre) y una corrida exitosa redactada/logueada sin mostrar la clave.
- [ ] Luxor: captura de la acción “preparar paquete” ejecutada en una Sandbox (con ID de sesión y resultado), más link a una corrida **exitosa** del workflow CI en GitHub Actions sobre el runner `luxor-ubuntu-medium-4c-8g`.
- [ ] Demo del frontend: cómo abrir `index.html` o el servidor local, según el `README.md` raíz.

## Problemas típicos

- **CI en cola / “waiting for a runner”**: falta autorizar la GitHub App de Luxor en este repo (paso 2).
- **Nebius 404 / model not found**: el `NEBIUS_MODEL` no existe en tu cuenta; copiá el ID exacto desde el catálogo de tu consola.
- **El agente no aparece en ASI:One**: confirmá que está desplegado/registrado en Agentverse y publicado con el manifiesto del chat protocol (`publish_manifest=True` ya está en el código); puede demorar un par de minutos.
- **Dirección del agente distinta en cada corrida**: falta `AGENT_SEED` en los secretos; esa semilla es la identidad del agente.
- **“No tengo ninguna clave todavía”**: el agente igual funciona en modo demo offline (`domain.py`) y los tests de CI pasan sin red; es el modo correcto para la primera demo interna.
