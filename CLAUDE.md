# Giftie — reglas del proyecto

Trabajo final de Introducción a la IA (UAI, Chile). App de amigo secreto: el usuario describe a su
amigo secreto y fija un presupuesto; la IA (Gemini) recomienda regalos de un catálogo ficticio,
arma la mejor combinación y escribe la tarjeta.

- Entrega: 7 de diciembre de 2026, 23:59. Presentación: 9 de diciembre (8 min + preguntas).

## Reglas (obligatorias)
- La API key NUNCA va en el frontend, en el código ni en un commit; solo en `.env` (ya está en `.gitignore`).
- No borrar ni modificar `prototipo/index.html`: es la versión original de referencia.
- Nada de marca, logo ni colores de Falabella. La marca es **Giftie** (antes se llamaba GiftMatch AI; `prototipo/` y `docs/` conservan el nombre antiguo como registro histórico).
- Código simple y comentado en español: el equipo lo tiene que poder explicar en la presentación.
- No agregar funciones nuevas sin que se pidan (la landing va en un prompt posterior).
- Un commit por etapa, con mensajes claros en español. **No hacer push** hasta que el equipo lo pida.
- Explicar cada decisión en 1 o 2 líneas, en español de Chile.

## Cómo está armado
- `server.js`: Express. Sirve `public/` y expone `GET /api/estado`, `POST /api/recomendar` y `POST /api/pregunta-anonima`.
- `ia/gemini.js`: arma los prompts (con `REGLAS_ETICAS`) y llama a Gemini con `@google/genai` (structured output + imagen opcional). Devuelve texto + tokens usados.
- `ia/validar.js`: revisa el JSON de Gemini antes de devolverlo (ids del catálogo, puntajes, presupuesto, preguntas).
- `config/precios.js`: precios de Gemini por 1M tokens y dólar en CLP (panel de métricas).
- `public/quiz.js`: las 5 preguntas del quiz de perfil.
- `public/catalogo.js`: los 32 productos. Lo importan el servidor y el navegador (una sola fuente de verdad).
- `public/perfiles-demo.js`: 6 perfiles de demo con respuestas de IA guardadas.
- `public/app.js`: frontend. Tres modos visibles: IA en vivo / IA guardada / plan B (palabras clave).
- `scripts/probar-perfiles.js`: prueba los 6 perfiles contra el endpoint (`npm run probar`).

## Comandos
- `npm install` — instala dependencias.
- `npm run dev` — servidor con recarga automática en http://localhost:3000.
- `npm start` — servidor normal (producción).
- `npm run probar` — con el servidor corriendo, prueba los 6 perfiles.

## Variables de entorno (`.env`)
- `GEMINI_API_KEY` — key de Google AI Studio.
- `GEMINI_MODEL` — modelo (por defecto `gemini-3.5-flash-lite`; alternativa: `gemini-3.8-flash`).
- `PORT` — puerto (por defecto 3000).
