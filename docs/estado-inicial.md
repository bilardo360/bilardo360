# Estado inicial — Fase 0

1. El repositorio combina el frontend estático en la raíz (`index.html`, `agent.html`, CSS y JS) y el backend FastAPI de Vercel (`app.py`).
2. El código del agente Fetch, proveedores y API vive en `agents/fetch_agent/` (`agent.py`, `web_api.py`, `domain.py` y `luxor_sandbox.py`).
3. La instalación Python se define en `requirements.txt` raíz y `agents/fetch_agent/requirements.txt`; hoy hay dependencias sin versiones fijas.
4. Localmente el backend se arranca con `uvicorn web_api:app --host 127.0.0.1 --port 8787` desde `agents/fetch_agent/`, después de instalar requisitos.
5. Los tests actuales son `python -m unittest discover -s agents/tests -v`; solo cubren lógica de dominio y no evalúan proveedor, API ni interfaz.
6. Vercel usa `app.py`, Python 3.13 y `vercel.json`; `/api/chat`, `/healthz` y `/api/feedback` salen de FastAPI.
7. El workflow `.github/workflows/ci.yml` compila Python, corre los tests y chequea JavaScript sobre un runner Luxor configurado.
8. Las fichas orientativas de obras sociales están en `fichas-coberturas-ar.md`, `base-obras-sociales-ar.md`, `cobertura-argentina.md` y `verificacion-fuentes.md`; no existe aún el índice BM25 ni el formato normalizado `data/fichas/`.
9. El wizard viejo sigue en `index.html` y `app.js` (pasos, checklist y `localStorage`); el chat nuevo está separado en `agent.html` y `agent-ui.js`.
10. El riesgo principal es que producción puede degradar a reglas genéricas si falla el proveedor, sin exponer todavía el modo limitado ni estados reales de la cadena en `/healthz`.
11. **Actualización 2026-12-13:** `app.js` y `styles.css` ya no existen (el wizard fue reemplazado por el chat de Bilardo360 en `agent.html` + `agent-ui.js`). El índice BM25 ya existe en `data/index.json` (lo genera `scripts/build_index.py`; 32 fragmentos) y el CI chequea los JS vigentes.
