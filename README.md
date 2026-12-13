# Acompañar — Consultoría agéntica para trámites de salud

Prototipo web mobile-first para ayudar a **personas mayores** (y a familiares/cuidadores que acompañan) a hacer **trámites de obras sociales** paso a paso, en español claro y con letra y botones grandes.

> **Prototipo demostrativo y orientativo.** No realiza trámites reales, no pide contraseñas, no envía nada a ninguna obra social y no reemplaza la información oficial ni el consejo de profesionales de la salud o legales. Los requisitos varían por obra social, plan y trámite: hay que confirmarlos siempre en los canales oficiales.

## Lo que ya hace el prototipo

Un agente guía ("el Consultor") conduce un flujo único, en 5 pasos:

1. **Para quién / obra social** — PAMI, IOMA, OSDE, Swiss Medical, Galeno, otra o "no sé todavía". **"Otra" abre un buscador de coberturas**: se puede filtrar por provincia (24 jurisdicciones) o buscar por nombre/sigla, sin saber la sigla. Cada resultado indica si el nombre está confirmado en la base o marcado *"a confirmar en fuente oficial"*.
2. **Trámite** — todos los flujos pedidos:
   - Medicamentos (receta, medicación crónica, farmacia, negativa de cobertura)
   - Autorización o turno (estudios, prácticas, especialistas, demoras/rechazos)
   - Credencial o afiliación (pérdida, primera credencial, constancia, urgencia)
   - Reintegro o reclamo (pagos de bolsillo, negativas, cobros distintos)
   - "No sé qué necesito" — el agente deriva solo al trámite correcto según la respuesta.
3. **Detalles** — preguntas cortas con botones grandes (Sí / No / No sé) que adaptan la lista siguiente.
4. **Documentos** — checklist generada según obra social, trámite y respuestas, con explicación de cada papel y progreso "X de N listos".
5. **Tu plan** — pasos en orden, nota formal lista para copiar e imprimir, fecha de seguimiento y guardado del trámite.

Extras pensados para personas mayores:

- Voz: **Escuchar instrucciones** (lectura en voz alta) y **Hablar con el consultor** (dictado por voz en es-AR con derivación automática por palabras clave) cuando el navegador lo soporta.
- **Mis trámites**: los casos guardados quedan solo en el `localStorage` de este navegador (no salen de la computadora), con progreso de documentos, fecha de seguimiento, "Ver plan" y borrado.
- Consejos transversales: pedir siempre número de trámite, guardar copia de todo y pedir el motivo por escrito ante una negativa.

## Cómo usarlo

Opción simple, sin instalar nada:

1. Abrí `index.html` con doble clic en el navegador.

Opción con servidor local (recomendada para probar en el celular dentro de la misma red):

```sh
npx serve .
# o bien:
python -m http.server 8765
# en Windows, si `python` es el atajo de la tienda, usar el launcher:
py -m http.server 8765
```

Después entrá a la URL que indique (por ejemplo `http://localhost:8765`).

No necesita backend, cuentas ni claves para esta etapa.

## Stack para los desafíos: Fetch.ai + Nebius + Luxor Agent Cloud

El prototipo web se complementa con un agente **Fetch.ai** (uAgents + Chat Protocol de ASI:One, publicable en Agentverse) cuyo LLM principal corre en **Nebius Token Factory** (API compatible con OpenAI; OpenAI externo seleccionable con `LLM_PROVIDER=openai`, fallback ASI Cloud y modo demo offline sin claves), y la verificación del repo corre en CI sobre **Luxor Agent Cloud** (runner `luxor-ubuntu-medium-4c-8g` en `.github/workflows/ci.yml`).

- Agente: `agents/fetch_agent/agent.py` (dominio testeable sin red en `domain.py`, tests en `agents/tests/`).
- Paso a paso de conexión de cuentas, secretos y evidencia para la entrega: [docs/INTEGRATIONS.md](docs/INTEGRATIONS.md).
- Sí hace falta repo público en GitHub: Luxor se conecta desde GitHub y la CI/evidencia de los desafíos vive ahí. Este directorio ya está inicializado como repo git local; falta crear el remoto y pushear.

## Arquitectura agéntica prevista (próximas etapas)

El prototipo simula al agente con reglas claras y transparentes. La evolución natural, con aprobación humana en cada paso externo:

```
Usuario (o familiar) ──► Orquestador "Consultor"
                           ├─ Triage      · entiende la necesidad y deriva (voz/texto/botones)
                           ├─ Documentación · arma y explica la checklist por obra social/trámite
                           ├─ Redacción   · borradores de notas y reclamos (siempre revisables)
                           └─ Seguimiento · vencimientos, recordatorios y estado del trámite
```

Reglas de diseño a sostener en el producto real:

- **Nunca guardar contraseñas** de obras sociales; cualquier gestión externa la hace la persona en el canal oficial, con el agente solo guiando y preparando borradores.
- **Humano en el loop**: nada se presenta ni se envía sin revisión y confirmación explícita.
- **Privacidad**: los datos de salud son datos sensibles (Ley 25.326 de Protección de Datos Personales, Argentina). Minimizar recolección, consentimiento claro y modo familiar/cuidador con permisos.
- **Requisitos verificados**: las listas de este prototipo son genéricas y orientativas. Antes de producción hay que validarlas contra los canales oficiales de cada obra social (PAMI, IOMA, OSDE, etc.) y con usuarios reales.

## Próximos pasos sugeridos

1. Validar con 3–5 personas mayores y 2 familiares: ¿entienden el flujo? ¿La voz ayuda o confunde?
2. Elegir una primera obra social para profundizar requisitos oficiales (por ejemplo, PAMI medicamentos crónicos).
3. Sumar recordatorios reales (notificaciones / mensajería) solo con consentimiento, y una vista simple para el familiar que acompaña a distancia.
4. Recién ahí, pensar integraciones o automatizaciones, siempre con aprobación humana por trámite.

Estructura del prototipo vigente: `agent.html` + `agent-ui.js` (chat de Bilardo360), `bilardo.css` (diseño accesible), `core/` (intención, diálogo, seguridad, RAG BM25) y `agents/fetch_agent/` (agente Fetch.ai). El wizard anterior (`index.html` + `app.js` + `styles.css`) fue reemplazado el 2026-12-12; los pasos 1–5 de arriba quedan como guion del flujo.

### Base de coberturas

- `fichas-coberturas-ar.md`: fichas por cobertura (PAMI, nacionales, monotributo, prepagas, SSS, las 24 jurisdicciones, CUD/discapacidad, alto costo y emergencias), con tabla resumen, correcciones a las bases y lista de pendientes. **Contraste online:** 11 fichas verificadas en sitio oficial el 2026-12-13 (PAMI, nacionales/RNAS, monotributo, SSS, ObSBA, IASEP, SEMPRE, OSP, CSS, IOSEP, IPSST); el resto queda `[VERIFICAR]`.
- `scripts/build_index.py` arma `data/index.json` (índice BM25, 32 fragmentos) a partir de esas fichas y lista las pendientes en `docs/fichas-a-verificar.md`. Cada fragmento guarda `source_url`, `fecha_verificacion` y `verificado`.
- El catálogo de 29 coberturas con buscador por provincia vivía en `app.js` (wizard). Con el rediseño a chat ya no está en la UI: la consulta la resuelve el agente por RAG. Portarlo a la nueva interfaz o exponerlo como herramienta queda pendiente de decisión de producto.
