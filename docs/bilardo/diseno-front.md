# Rediseño Bilardo360: plan de diseño

## Tema y público
Trámites de obra social de personas mayores en Argentina. El objeto típico de ese mundo es **la carpeta**: la carpeta de cartulina donde la gente guarda la orden médica, la credencial y las fotocopias del DNI para llevar a la ventanilla.

**Idea central:** mientras conversás con Bilardo, él te arma **tu carpeta**. A la izquierda va la charla y a la derecha la carpeta, que se va llenando con lo que ya sabe y con lo que falta. Ese es el único elemento llamativo de la app. Todo lo demás queda quieto, sobrio y grande.

## Tokens
| Rol | Hex |
|---|---|
| Fondo, Niebla | `#F3F7F8` |
| Papel | `#FFFFFF` |
| Texto, Tinta | `#12232B` |
| Texto 2, Pizarra | `#3A4D56` |
| Marca y acción, Río | `#0A5263` (presionado: `#073B48`, suave: `#DCEEF2`) |
| Audio y 360, Mate | `#F2B84B` (solo de fondo, nunca como texto) |
| Carpeta (cartulina) | `#F1D58E`, con borde `#B98B2C`. Solo en la carpeta |
| Atención | `#7A3300` sobre `#FFF0DC` |
| Error y urgencia | `#8F1D1D` sobre `#FDECEC` |

**Tipografía:**
- **Atkinson Hyperlegible Next** en toda la interfaz. Escala en rem, con 20 px de base, 18 px como mínimo y títulos de 24, 32 y 44 px.
- **Fraunces 600** solo para "Bilardo" en el logo y el título de inicio.

## Layout
```
Inicio                                   Chat (≥ 960 px)
┌──────────────────────────────┐         ┌─────────────────────────┬──────────────┐
│ logo               A+ letra  │         │ Bilardo · estado        │ ┌Tu carpeta┐ │
│ [Bilardo]  Hola, soy Bilardo │         │ mensajes                │ │ trámite  │ │
│            frase             │         │ respuestas rápidas      │ │ obra soc.│ │
│            [ Hablar con B. ] │         │                         │ │ ya sé    │ │
│ "Lo que la gente le cuenta"  │         │                         │ │ me falta │ │
│  4 frases reales (botones)   │         ├─────────────────────────┤ └──────────┘ │
│ Cómo funciona (3 pasos)      │         │ escribir · grabar · subir│             │
│ Tus datos                    │         └─────────────────────────┴──────────────┘
└──────────────────────────────┘         Móvil: la carpeta se pliega arriba del chat.
```
Todo alineado a la izquierda, sin centrar el texto, con un contenedor de 1120 px en el chat y 760 px en el inicio.

## Principios
1. **Una acción principal por pantalla:** "Enviar", o "Grabar audio" si el campo está vacío.
2. **Iconos SVG con texto, nunca emojis.** Nada de etiquetas en mayúsculas ni flechas "→".
3. **Bilardo reemplaza los spinners:** cambia de estado según lo que pasa.
4. **Un solo botón de micrófono:** si está activa la transcripción en el navegador, graba y transcribe; si no, usa el dictado del navegador. Antes había tres botones que confundían.
5. **Las respuestas rápidas van debajo de la pregunta de Bilardo,** no en una barra suelta.
6. **Sin `window.confirm`:** las confirmaciones usan `<dialog>` con botones que dicen la acción.

## Qué se descartó y por qué
- **Fondo crema con serif y acento terracota:** es el look genérico de las IA. Usamos Niebla fría y Río.
- **Tarjetas iguales con sombra para todo:** las tarjetas quedan solo para el papel dentro de la carpeta.
- **El eyebrow "TE ACOMPAÑO EN TODO EL TRÁMITE." en mayúsculas:** el slogan va como texto normal debajo del logo.
