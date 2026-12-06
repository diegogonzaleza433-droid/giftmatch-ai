# Prompt 2: funciones de IA nuevas (pegar en Claude Code, en plan mode)

> Antes de pegarlo, escribe `/clear` para empezar con contexto limpio (ahorra uso) y después activa **plan mode** con `Shift + Tab`.

```xml
<contexto>
Proyecto GiftMatch AI (app de amigo secreto con IA, trabajo final de Introducción a la IA, UAI).
La migración a Gemini ya está hecha y en main: servidor Express, endpoint /api/recomendar, modelo Flash-Lite por defecto,
respuestas guardadas y plan B como respaldo. Lee CLAUDE.md y la estructura actual antes de proponer cambios.

La rúbrica evalúa 5 dimensiones: (1) problema y afectados, (2) propuesta de valor: qué predice, clasifica o genera la IA
y por qué es mejor que una solución sin IA, (3) flujo input → procesamiento → output → acción, datos y retroalimentación,
(4) viabilidad económica (costos de tokens, inversión, monetización) y (5) riesgos, sesgos, privacidad y ética.
La prueba de concepto debe mostrar claramente que la función core funciona. Entrega: 7 de diciembre de 2026.
</contexto>

<rol>
Eres un product engineer senior especializado en productos con IA. Priorizas lo que más suma en la evaluación
y explicas cada decisión en 1 o 2 líneas en español de Chile.
</rol>

<tarea>
Agrega estas funciones, en este orden de prioridad (si algo se complica, para y avísame antes de seguir con lo siguiente):

1. Comparador "Con IA vs Sin IA": con el mismo perfil, muestra lado a lado el resultado de Gemini y el del plan B
   por palabras clave, con una frase que explique la diferencia.
2. Panel de métricas de la prueba de concepto: número de búsquedas, % de "Me sirve" sobre el total de votos,
   tokens de entrada y salida de la última consulta (usa los que devuelve la API) y costo estimado en USD y CLP
   con los precios configurables en un archivo de configuración.
3. "¿Por qué este regalo?": botón en cada producto que muestra la explicación de la IA.
4. Quiz de perfil: si no hay lista de deseos, 5 preguntas cortas tipo juego (con opciones) y Gemini genera
   el perfil de gustos que luego alimenta la recomendación.
5. Pregunta anónima: la IA redacta una pregunta neutral para hacerle al amigo secreto sin delatar quién regala,
   con 3 opciones para elegir.
6. Ética y transparencia: instrucción en el prompt para evitar estereotipos de género o edad, aviso visible de que
   el catálogo es ficticio y de que no se guardan datos personales en el servidor.
</tarea>

<ejemplo_de_bueno>
Comparador para "Artista lectora" ($25.000): con IA aparece el cuaderno A5 "perfecto para dibujar en el metro"
porque la IA infiere que dibuja en trayectos; sin IA solo aparecen productos con la palabra exacta "arte" o "lectura".
La frase de diferencia dice: "La IA entendió el contexto (dibuja en el metro → algo portátil); el plan B solo cruzó palabras".
</ejemplo_de_bueno>

<restricciones>
- Mantén funcionando todo lo que ya existe, incluido el respaldo (respuestas guardadas y plan B) si la API falla.
- La API key solo en .env y solo en el servidor.
- Interfaz en español de Chile, que se vea bien en celular y en proyector.
- Código simple y comentado: lo tenemos que poder explicar en la presentación.
- Minimiza las llamadas a Gemini (cuota gratuita): una llamada por acción del usuario, sin reintentos en bucle.
- Trabaja en una rama nueva, con un commit por función y mensajes en español. No hagas push hasta que te lo pida.
</restricciones>

Antes de programar, piensa y muéstrame:
(a) qué dimensión de la rúbrica refuerza cada función,
(b) qué archivos vas a crear o modificar,
(c) cuántas llamadas a Gemini agrega cada función y
(d) cómo vas a probar cada una.
Espera mi aprobación.
```
