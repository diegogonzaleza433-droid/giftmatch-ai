# GiftMatch AI

App de amigo secreto con IA: describes a tu amigo secreto, fijas el presupuesto y la IA recomienda regalos, arma la mejor combinación y escribe la tarjeta.

Trabajo final del ramo **Introducción a la Inteligencia Artificial** (UAI, 2026).

## Entregas
- Diseño de solución, afiche + video y prueba de concepto: **7 de diciembre, 23:59**
- Presentación: **9 de diciembre, 11:20**

## Stack previsto
- Código con Claude Code
- IA: Gemini API (llamada desde el servidor, nunca desde el navegador)
- Publicación: Google AI Studio → Cloud Run (alternativa: Vercel)

## Reglas del repo
- La API key va solo en `.env` (está en `.gitignore`). Usa `.env.example` como plantilla.
- Si una key se sube por error: bórrala en AI Studio y genera otra.
- Programamos con Claude Code; AI Studio solo para publicar.

## Estructura
- `prototipo/` — prototipo original (artefacto de Claude)
- `docs/prompts-giftmatch.md` — prompts para la app, el video y la landing
- `docs/transcripcion-video-landing-ia.md` — video de referencia (landing con video scroll)
