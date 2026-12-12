# Matriz de pruebas de audio

La transcripción está diseñada para correr en el navegador cuando
`ASR_MODE=browser` y `ASR_BROWSER_MODEL` estén configurados. El audio no se
envía al backend; se descarta al terminar la transcripción.

| Navegador | `.opus` | `.ogg` | `.m4a` | `.mp3` | Resultado / tiempo |
|---|---|---|---|---|---|
| Chrome Android | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de prueba manual |
| Safari iOS | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de prueba manual |
| Chrome escritorio | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de prueba manual |
| Firefox escritorio | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de prueba manual |

## Límites implementados

- Tamaño máximo: 25 MB.
- Duración máxima: 5 minutos.
- El texto se muestra editable y no se manda al agente hasta tocar
  “Está bien, mandar”.
- Si el navegador no puede decodificar el formato, Bilardo propone escribir la
  consulta. No hay fallback a un proveedor externo sin consentimiento.

## Pendiente de Gastón

- Elegir y configurar `ASR_BROWSER_MODEL` con una revisión fija del modelo
  multilingüe.
- Ejecutar esta matriz con audios de prueba propios, sin datos de usuarios.
