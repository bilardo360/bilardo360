# Prompt para v0 — MVP de Acompañar

Pegá este prompt en v0. **No pegues ninguna API key en v0 ni en el frontend.**

---

Construí una app web responsive llamada **Acompañar** en español rioplatense.
Es un consultor para personas mayores y familiares que necesitan hacer trámites
de obras sociales en Argentina. Debe sentirse calmada, clara y extremadamente
accesible: fuente grande, alto contraste, botones de mínimo 52 px y lenguaje
simple.

Pantalla única con:

1. Encabezado: logo textual “Acompañar”, subtítulo “Trámites de salud, paso a
   paso” y badge “No te pedimos contraseñas”.
2. Chat central tipo mensajería con saludo: “Hola. Contame qué necesitás hacer:
   medicamentos, turno/estudio, credencial o reclamo.” Incluí chips grandes:
   “Medicamentos”, “Turno o estudio”, “Credencial”, “Reintegro o reclamo”.
3. Caja de texto fija abajo, botón “Enviar” y un botón secundario destacado
   “Preparar paquete” con texto de ayuda: “Genera una checklist revisable; no
   envía ningún trámite”.
4. Panel lateral/accordion “Tus garantías”: “Confirmamos requisitos en canales
   oficiales”, “No pedimos claves”, “Podés ir acompañado/a”.
5. Estado de carga amable: “El consultor está preparando tu respuesta…”.
6. En cada respuesta, mostrar una tarjeta “Siguiente paso” y un recordatorio:
   “Pedí número de trámite y guardá copia de todo”.
7. Pie con aviso: “Orientación general. No reemplaza a tu obra social, médico
   ni asesoramiento legal.”

Integración API:

- La UI NUNCA debe incluir API keys.
- Crear una variable `NEXT_PUBLIC_API_BASE_URL` para la URL del backend.
- Al enviar un mensaje hacer `POST ${NEXT_PUBLIC_API_BASE_URL}/api/chat` con:
  `{ "message": "<texto>", "history": [{"role":"user|assistant","text":"..."}] }`.
- Leer `{ reply, provider, model, action, sandbox_session_id }`.
- Si `action` es `luxor_packet`, mostrar una tarjeta “Paquete preparado en
  computadora Linux aislada” y el `sandbox_session_id`.
- El botón “Preparar paquete” envía el texto: “Preparar paquete para: ” +
  último mensaje del usuario.
- Manejar errores 503/502 mostrando: “No se pudo usar la computadora aislada.
  Podés seguir con la checklist en pantalla.”

Usá Next.js, TypeScript, Tailwind y componentes accesibles. No agregues login,
pagos, almacenamiento de datos sensibles ni llamadas directas a OpenAI/Nebius.

---

## Probar antes de conectar v0

Con el backend local prendido, usá:

```text
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8787
```

Para una URL pública, el backend debe desplegarse primero en un servicio que
soporte Python (por ejemplo Render/Railway/Fly.io) y configurar CORS con el
dominio final de Vercel/v0. Las keys quedan como secretos de ese backend.
