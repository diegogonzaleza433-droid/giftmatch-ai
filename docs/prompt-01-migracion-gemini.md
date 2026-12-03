# Prompt 1 — Migrar GiftMatch AI a Gemini (pegar en Claude Code)

> Antes de pegarlo: presiona `Shift + Tab` hasta ver **plan mode** para que Claude Code primero proponga un plan y no toque nada hasta que lo apruebes.

```xml
<contexto>
Somos un grupo de estudiantes de Ingeniería en Negocios y Tecnología (UAI, Chile), ramo Introducción a la IA.
Trabajo final: un problema, 3 alternativas, una solución con IA justificada y una prueba de concepto que demuestre
la función "core". Entrega: 7 de diciembre de 2026, 23:59. Presentación en vivo: 9 de diciembre (8 minutos + preguntas del profesor).

Proyecto: GiftMatch AI, app de amigo secreto inspirada en el sorteo con lista de deseos de Falabella.
Problema: si no conoces bien a tu amigo secreto o no llenó su lista de deseos, regalas algo que no le sirve.

Este repositorio ya tiene:
- prototipo/index.html: prototipo funcional en un solo archivo. Su IA usa `window.claude.use("sample")`,
  que SOLO existe dentro de los artefactos de Claude. Fuera de ahí la IA en vivo no funciona.
- El prototipo ya incluye: catálogo ficticio de 32 productos, prompt que pide JSON, 6 perfiles con respuestas guardadas,
  "plan B" sin IA por palabras clave, combinación por fuerza bruta dentro del presupuesto y feedback "Me sirve / No me sirve".
- .env.example con GEMINI_API_KEY. El .gitignore ya bloquea .env.
- docs/: prompts y referencias del proyecto.

Entorno: Windows, Node.js LTS, Git. Publicaremos después en Google Cloud Run (desde Google AI Studio) o en Vercel.
</contexto>

<rol>
Eres un desarrollador full-stack senior que enseña mientras construye. Explica cada decisión en 1 o 2 líneas
y en español de Chile, porque el profesor nos va a preguntar cómo funciona.
</rol>

<tarea>
Migra la IA del prototipo de Claude a la API de Gemini sin perder ninguna función. Hazlo en este orden:
1. Lee prototipo/index.html completo y resume en 5 líneas cómo funciona hoy el flujo input → IA → output → acción.
2. Crea una app Node.js con Express:
   - Un servidor que sirva el frontend y exponga POST /api/recomendar.
   - El endpoint llama a Gemini con el SDK oficial de Google (@google/genai), usando la key de process.env.GEMINI_API_KEY
     y el modelo de process.env.GEMINI_MODEL. Revisa en la documentación oficial qué modelo Flash está vigente
     y ponlo como valor por defecto en .env.example.
   - Pide la respuesta en JSON con un esquema (structured output) y valídala antes de devolverla.
   - Si llega una foto, envíala al modelo como imagen.
3. Mueve el frontend a public/ y reemplaza askAI() para que use fetch("/api/recomendar").
   Mantén intactos: respuestas guardadas, plan B, combinación por presupuesto, feedback y la cinta de 5 pasos.
4. Si la API falla o no hay key, la app debe seguir funcionando con las respuestas guardadas y el plan B,
   y decir claramente en pantalla qué modo se está usando (IA en vivo / IA guardada / plan B).
5. Crea un CLAUDE.md con las reglas del proyecto (las de <restricciones>) y un package.json con
   los scripts "dev" y "start".
6. Actualiza el README con cómo correrlo en Windows paso a paso.
7. Prueba que `npm run dev` levante sin errores y que el endpoint responda con los 6 perfiles.
</tarea>

<ejemplo_de_bueno>
Una respuesta correcta de /api/recomendar para el perfil "Deportista cafetero" ($15.000) devuelve JSON válido con
la botella térmica deportiva (id 15) entre los primeros resultados, una razón de menos de 14 palabras,
y deja fuera del presupuesto los audífonos de $19.990.
</ejemplo_de_bueno>

<restricciones>
- La API key NUNCA va en el frontend, en el código ni en un commit; solo en .env.
- No borres prototipo/index.html: queda como versión original de referencia.
- Nada de marca, logo ni colores de Falabella. La marca es GiftMatch AI.
- Código simple y comentado en español: lo tenemos que poder explicar en la presentación.
- No agregues funciones nuevas todavía (quiz, pregunta anónima, comparador, landing): eso va en los siguientes prompts.
- Al terminar, haz un commit por etapa con mensajes claros en español, pero NO hagas push hasta que te lo pida.
</restricciones>

Antes de escribir código, piensa y muéstrame:
(a) la estructura de carpetas que propones,
(b) los riesgos de la migración (por ejemplo, formato del JSON o límites del plan gratuito de Gemini),
(c) cómo vas a probar que funciona.
Espera mi aprobación antes de empezar.
```
