# Checklist de entrega — Acompañar

## Propuesta

**Acompañar** ayuda a personas mayores y familiares a convertir una consulta
confusa sobre una obra social en un paquete de trámite revisable: identifica el
tipo de gestión, reúne documentos, marca los pasos oficiales y genera una
checklist. No pide claves ni presenta trámites automáticamente.

## 1. Fetch.ai — Get your agent hired

**Qué demuestra**

- Agente: `acompanar_consultor`, construido con uAgents.
- ACP: `ChatMessage` + `ChatAcknowledgement` + `chat_protocol_spec` en
  `agents/fetch_agent/agent.py`.
- Trabajo real: clasificación, plan guiado, historial de conversación y la
  acción explícita “preparar paquete”.

**Antes de enviar**

- [ ] Crear/publicar el agente en Agentverse con categoría Innovation Lab.
- [ ] Definir `AGENT_SEED` como secreto para mantener una dirección estable.
- [ ] Probarlo en ASI:One: “Necesito receta de medicación crónica de PAMI”.
- [ ] Probar la acción: “Preparar paquete para mi medicación crónica”.
- [ ] Copiar el Agentverse Profile URL y la dirección `agent1...` al README.
- [ ] Crear un ASI:One Shared Chat URL con el flujo completo.

## 2. Nebius — Run it on open models

**Qué demuestra**

- `agents/fetch_agent/agent.py` prioriza Nebius y usa su endpoint
  OpenAI-compatible `https://api.tokenfactory.nebius.com/v1/`.
- El proveedor y modelo se muestran en el log de inicio, sin exponer la key.

**Configuración de demo**

```dotenv
LLM_PROVIDER=nebius
NEBIUS_API_KEY=...
NEBIUS_BASE_URL=https://api.tokenfactory.nebius.com/v1/
NEBIUS_MODEL=<ID exacto de modelo abierto habilitado en tu consola>
```

**Antes de enviar**

- [ ] Crear key en Nebius Token Factory.
- [ ] Elegir un modelo abierto disponible en la cuenta (copiar su ID exacto).
- [ ] Reiniciar el agente y guardar captura del log:
  `LLM provider: nebius (model: <modelo>)`.
- [ ] Hacer una conversación ASI:One que produzca el plan usando Nebius.

## 3. Luxor Agent Cloud — Give your agent a computer

**Qué demuestra**

- `agents/fetch_agent/luxor_sandbox.py` crea una VM Linux efímera al recibir
  “preparar paquete”.
- La VM ejecuta un programa Python, valida el payload, escribe el borrador
  `/tmp/acompanar_tramite.md`, devuelve el contenido y se destruye al terminar.
- Privacidad: a Luxor va solamente la categoría y checklist genérica; nunca
  el mensaje original ni PII/salud/documentos reales.

**Configuración de demo**

```dotenv
LUXOR_API_KEY=lx_...
```

**Antes de enviar**

- [ ] Crear API key Sandbox en Luxor.
- [ ] Agregar `LUXOR_API_KEY` localmente o como secreto de Agentverse.
- [ ] Probar desde ASI:One: “Preparar paquete para un reintegro”.
- [ ] Capturar el resultado con `sesión <id>` y el paquete devuelto.
- [ ] (Extra) Instalar la GitHub App de Luxor en este repo para ejecutar CI
  sobre `luxor-ubuntu-medium-4c-8g`.

## Entregables comunes

- [x] Repo público: https://github.com/bilardo360/bilardo360
- [x] Instrucciones de instalación y `.env.example` sin secretos.
- [x] Tests offline en `agents/tests`.
- [ ] Agentverse profile URL.
- [ ] ASI:One Shared Chat URL.
- [ ] Link/captura de una Sandbox real de Luxor.
- [ ] Video corto (3–5 min): problema → ASI:One → Nebius → acción Luxor →
  paquete resultante → límites de privacidad.
