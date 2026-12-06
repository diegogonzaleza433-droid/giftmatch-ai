# Giftie

App de amigo secreto con IA: describes a tu amigo secreto, fijas el presupuesto y la IA recomienda regalos, arma la mejor combinación y escribe la tarjeta.

Trabajo final del ramo **Introducción a la Inteligencia Artificial** (UAI, 2026).

## Entregas
- Diseño de solución, afiche + video y prueba de concepto: **7 de diciembre, 23:59**
- Presentación: **9 de diciembre, 11:20**

## Stack
- Node.js + Express (servidor) y HTML/CSS/JS sin frameworks (frontend)
- IA: Gemini API con el SDK oficial `@google/genai`, llamada **desde el servidor**, nunca desde el navegador
- Publicación: Google AI Studio → Cloud Run (alternativa: Vercel)

## Cómo correrlo en Windows (paso a paso)

1. **Instala Node.js LTS** desde https://nodejs.org (botón "LTS"). Acepta todo por defecto.
   Para comprobar, abre PowerShell y escribe:
   ```powershell
   node -v
   ```
   Debe mostrar algo como `v22.x` o superior.

2. **Abre la carpeta del proyecto** en PowerShell (o en la terminal de VS Code):
   ```powershell
   cd C:\proyectos\giftie
   ```

3. **Instala las dependencias** (solo la primera vez):
   ```powershell
   npm install
   ```

4. **Crea tu archivo `.env`** copiando la plantilla:
   ```powershell
   Copy-Item .env.example .env
   notepad .env
   ```
   Pega tu key de Google AI Studio (https://aistudio.google.com/apikey) después de `GEMINI_API_KEY=` y guarda.
   Sin key la app igual funciona, pero solo con *IA guardada* y *plan B*.

5. **Levanta la app**:
   ```powershell
   npm run dev
   ```
   Abre http://localhost:3000 en el navegador. Para detenerla: `Ctrl + C`.
   (`npm run dev` se reinicia solo cuando cambias código; `npm start` es la versión normal.)

6. **(Opcional) Prueba los 6 perfiles contra Gemini**. Con la app corriendo, abre **otra** terminal y escribe:
   ```powershell
   npm run probar
   ```

## Los 3 modos de la IA (se ven en pantalla)
| Modo | Cuándo | Qué hace |
|---|---|---|
| **IA en vivo** | Hay key y Gemini responde | Gemini interpreta el perfil (y la foto) y elige del catálogo |
| **IA guardada** | No hay key / falla Gemini, y es uno de los 6 perfiles demo | Muestra la respuesta de IA pregenerada para ese perfil |
| **Plan B sin IA** | No hay IA y el perfil es nuevo | Busca palabras clave en las etiquetas (programación tradicional) |

Cuando no se usa la IA en vivo, la pantalla dice por qué (sin key, límite de uso gratuito, Gemini saturado, timeout, etc.).

### Límites del plan gratuito de Gemini
- **5 solicitudes por minuto por modelo.** Si se pasan, Gemini responde 429 y la app usa el respaldo. `npm run probar` espera 13 s entre perfiles por esto.
- A veces Google responde **503 (modelo saturado)**. El servidor reintenta 1 vez; si sigue saturado, usa el respaldo.
- El modelo por defecto es `gemini-3.5-flash-lite` (rápido y con menos saturación). Se puede cambiar en `.env`
  sin tocar código, por ejemplo `GEMINI_MODEL=gemini-3.8-flash`. Cada modelo tiene su propia cuota.
- Si `npm run dev` dice que el puerto 3000 está ocupado, es porque la app ya está corriendo en otra terminal: ciérrala con `Ctrl + C`.

## Cómo funciona (flujo)
1. **Input:** gustos, descripción, wishlist, foto opcional y presupuesto (navegador).
2. **IA:** el navegador llama a `POST /api/recomendar`; el servidor arma el prompt con el catálogo y llama a Gemini pidiendo JSON con un esquema fijo (*structured output*).
3. **Validación:** el servidor descarta productos inventados, acota puntajes y marca qué cabe en el presupuesto.
4. **Filtro y combinación:** el navegador separa lo que cabe en el presupuesto y busca la mejor combinación (fuerza bruta).
5. **Output y feedback:** regalos, combinación y tarjeta; «Me sirve / No me sirve» se guarda y se envía a la IA en la próxima búsqueda.

## Funciones para la evaluación
| Función | Rúbrica | Llamadas extra a Gemini |
|---|---|---|
| **Con IA vs Sin IA**: mismo perfil, IA y plan B lado a lado con una frase de diferencia | Propuesta de valor | 0 |
| **Métricas**: búsquedas, % «Me sirve», tokens y costo en USD/CLP (`config/precios.js`) | Viabilidad económica | 0 |
| **¿Por qué este regalo?**: explicación de la IA en cada producto | Valor y transparencia | 0 (va en la misma respuesta) |
| **Quiz de perfil**: 5 preguntas si no hay lista de deseos | Flujo input → output | 0 (las respuestas viajan en la misma consulta) |
| **Pregunta anónima**: 3 preguntas neutrales para hacerle al amigo secreto | Problema y privacidad | 1 por clic |
| **Ética**: reglas anti-estereotipos en el prompt y avisos visibles | Riesgos y ética | 0 |

Costo medido con `gemini-3.5-flash-lite` (precio pagado, 3/12/2026, dólar a $1.030, igual que el modelo económico del informe): ~1.280 tokens de entrada y
500–700 de salida por recomendación ≈ $1,7–2,2 CLP (1.000 búsquedas ≈ $2.000 CLP). La pregunta anónima ≈ $0,2 CLP. Con la cuota gratuita de AI Studio el costo real es $0.

## Reglas del repo
- La API key va solo en `.env` (está en `.gitignore`). Usa `.env.example` como plantilla.
- Si una key se sube por error: bórrala en AI Studio y genera otra.
- Programamos con Claude Code; AI Studio solo para publicar.
- Más reglas en `CLAUDE.md`.

## Estructura
- `server.js` — servidor Express: sirve `public/` y expone `/api/estado`, `/api/recomendar` y `/api/pregunta-anonima`
- `ia/gemini.js` — prompts (con reglas de ética) + llamada a Gemini (esquema JSON, imagen y tokens usados)
- `ia/validar.js` — validación de la respuesta de Gemini
- `config/precios.js` — precios de Gemini y dólar para el panel de métricas
- `public/` — frontend (`index.html`, `app.js`, `catalogo.js`, `perfiles-demo.js`, `quiz.js`)
- `scripts/probar-perfiles.js` — prueba de los 6 perfiles (`npm run probar`)
- `prototipo/` — prototipo original (artefacto de Claude), se mantiene como referencia
- `docs/` — prompts y referencias del proyecto
