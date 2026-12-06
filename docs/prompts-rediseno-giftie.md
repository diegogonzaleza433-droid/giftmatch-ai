# Rediseño profesional de Giftie: prompts

## Prompt A: para Google Stitch (stitch.withgoogle.com)

Pégalo en Stitch, en modo **Web**. Si quieres, adjunta también una captura de la app actual para que respete la estructura.

```xml
<contexto>
Giftie es una web app chilena de amigo secreto. El usuario describe a la persona a la que le regala
(relación, gustos como etiquetas, descripción libre, algo de su wishlist, foto opcional) y fija un presupuesto en CLP.
La IA recomienda regalos de un catálogo, arma la mejor combinación dentro del presupuesto y escribe una tarjeta.
La versión actual se ve amateur: una franja enorme de color, demasiado texto explicativo arriba,
todo en pastillas redondeadas y tarjetas iguales. Se va a presentar en una universidad como prueba de concepto,
pero debe verse como un producto real, a la altura de las startups que aparecen en lapa.ninja.
</contexto>

<rol>
Diseñador de producto senior para apps de consumo (estilo Linear, Airbnb, Notion). Estética limpia, confiable y cálida.
</rol>

<tarea>
Diseña 3 pantallas de escritorio (que también funcionen en celular):
1. Inicio y formulario: header con logo "Giftie" (wordmark) y un menú simple; un titular corto y una sola acción principal;
   formulario por pasos o en una sola tarjeta limpia (Para quién es, Qué le gusta, Presupuesto) y botón "Recomendar regalos".
   Un selector discreto de "perfiles de ejemplo".
2. Resultados: resumen de lo que entendió la IA; tarjetas de producto con imagen, nombre, tienda, precio en CLP,
   % de afinidad, razón corta, botón "¿Por qué este regalo?" y "Me sirve / No me sirve";
   bloque destacado "Combinación sugerida"; tarjeta de regalo generada con aspecto de tarjeta real.
3. Panel "Con IA vs Sin IA": dos columnas comparando resultados, y una fila de métricas
   (búsquedas, % "Me sirve", tokens, costo estimado).
Incluye un pie de página con los avisos de privacidad, catálogo ficticio y uso responsable de IA (texto pequeño, no arriba).
</tarea>

<restricciones>
- Paleta: neutros (blanco, gris muy claro, casi negro) + un solo color de acento berry #8c1c3f, con dorado #f5b400 solo para detalles.
- Tipografía: Inter para todo, con un peso fuerte para titulares. Mucho espacio en blanco, bordes sutiles, sombras suaves.
- Nada de degradados llamativos, emojis decorativos ni ilustraciones genéricas de IA (robots, chispas, cerebros).
- Todo el texto en español de Chile. Sin marcas reales ni logos de tiendas.
- Sin testimonios ni cifras inventadas.
</restricciones>
```

Itera en Stitch hasta que te guste (por ejemplo: "más espacio entre secciones" o "tarjetas de producto más grandes").
Después ve a **Export**, descarga el código (HTML + Tailwind) y, si aparece, el archivo **DESIGN.md**.
Guarda todo en `C:\proyectos\giftmatch-ai\docs\diseno\` junto con capturas de cada pantalla.

---

## Prompt B: para Claude Code (aplicar el diseño)

Antes de pegarlo: `/clear` y después **plan mode** (`Shift + Tab`).

```xml
<contexto>
Giftie ya funciona (Gemini en vivo, respaldo, comparador, métricas, quiz, pregunta anónima, ética).
Hice un rediseño visual en Google Stitch: el código exportado, el DESIGN.md (si existe) y las capturas están en docs/diseno/.
La entrega es mañana, 7 de diciembre, a las 23:59. La versión actual en main funciona y es nuestro respaldo.
</contexto>

<rol>
Front-end senior con buen ojo de diseño. Prioridad: que se vea profesional sin romper nada.
</rol>

<tarea>
1. Revisa docs/diseno/ y resume en 5 líneas el sistema visual (colores, tipografía, espaciado y componentes).
2. Aplica ese diseño a public/ (HTML y CSS): reutiliza el layout y los estilos de Stitch, pero conecta todo
   con la lógica actual de public/app.js. Mantén los id y data-attributes que usa el JS, o actualízalos en ambos lados.
3. Mueve los avisos de privacidad, catálogo ficticio y ética al pie de página, en texto pequeño, sin borrarlos.
4. Revisa en escritorio y en celular (ancho de 375 px) que todas las funciones sigan andando:
   los 6 perfiles, una búsqueda nueva en vivo, el comparador, las métricas, el quiz, la pregunta anónima y el feedback.
</tarea>

<restricciones>
- Solo cambia la capa visual: no toques server.js, ia/ ni la lógica de recomendación.
- Si usas Tailwind, que sea por CDN o CSS compilado incluido en public/; nada que requiera un paso de build en Vercel.
- Trabaja en una rama nueva llamada rediseno; un commit por etapa; no hagas push hasta que lo pida.
- Si algo del diseño de Stitch no calza con una función existente, adapta el diseño, no la función.
</restricciones>

Antes de empezar, muéstrame qué archivos vas a modificar y qué partes del diseño de Stitch no vas a poder aplicar y por qué.
```
