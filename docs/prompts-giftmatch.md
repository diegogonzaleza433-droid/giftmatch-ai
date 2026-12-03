# Prompts para GiftMatch AI (app + video + landing)

Tres prompts listos para copiar. Cada uno usa contexto arriba y la tarea abajo, con etiquetas XML.

---

## Prompt A: mejorar la app (pegar en un chat de Claude, NO en Claude Code)

> Hazlo en claude.ai para que la app siga siendo un artefacto de Claude: la IA en vivo del prototipo (`claude.use`) solo funciona ahí. Adjunta el HTML del prototipo o pega el link.

```xml
<contexto>
Somos un grupo de estudiantes de Ingeniería en Negocios y Tecnología (UAI, Chile) en el ramo Introducción a la IA.
Trabajo final: detectar un problema, proponer 3 alternativas de solución, escoger una con IA y mostrar una prueba de concepto
que demuestre que la función "core" funciona. Entrega: 7 de diciembre; presentación de 8 minutos el 9 de diciembre con preguntas del profesor.
Nuestra solución es GiftMatch AI: una app de amigo secreto inspirada en el sorteo con lista de deseos que ofrece Falabella.
Problema: cuando no conoces bien a tu amigo secreto o no llenó su lista de deseos, terminas regalando algo que no le sirve.
Adjunto el prototipo actual (HTML). Ya tiene: interpretación del perfil con LLM, ranking de 32 productos ficticios,
lectura de foto, tarjeta generada, feedback "Me sirve / No me sirve", plan B sin IA por palabras clave y respuestas guardadas para 6 perfiles.
</contexto>

<rol>
Actúa como product designer y desarrollador front-end senior especializado en productos con IA.
Tono de la interfaz: festivo, claro y en español de Chile.
</rol>

<tarea>
Crea una versión mejorada del prototipo como artefacto, manteniendo todo lo que ya funciona. Pasos:
1. Flujo mínimo de amigo secreto (sin IA): crear grupo con nombres, sorteo con exclusiones y "tu amigo secreto es…".
2. Perfil por quiz: si no hay lista de deseos, 5 preguntas cortas tipo juego y la IA genera el perfil de gustos.
3. Recomendación: amplía el catálogo ficticio a unos 60 productos en 8 categorías y muestra un paso visible de
   "preselección" (los 20 más afines) antes de que el LLM elija y puntúe.
4. Comparador lado a lado "Con IA vs Sin IA (palabras clave)" con el mismo perfil.
5. Pregunta anónima: la IA redacta una pregunta neutral para hacerle al amigo secreto sin delatar quién regala.
6. Panel de métricas de la prueba de concepto: % de "Me sirve", número de búsquedas y costo estimado en tokens por consulta.
7. Transparencia y ética: botón "¿Por qué este regalo?", instrucción en el prompt para evitar estereotipos de género o edad,
   aviso de que no se guardan datos personales y de que el catálogo es ficticio.
8. Mantén las respuestas guardadas y el plan B para que la demo funcione aunque falle la conexión.
</tarea>

<ejemplo_de_bueno>
Para "Amigo de la U, corre en las mañanas, toma mucho café, presupuesto $15.000", una buena salida recomienda
la botella térmica (sirve para correr y para el café) con una razón de menos de 14 palabras,
y descarta los audífonos de $19.990 explicando que superan el presupuesto.
</ejemplo_de_bueno>

<restricciones>
- Un solo archivo HTML autocontenido, que se vea bien en celular y en proyector.
- Respuesta de la IA solo en JSON validado; si el JSON viene mal, usar el plan B.
- Nada de logos ni marca de Falabella: la marca es GiftMatch AI.
- Sin testimonios inventados.
</restricciones>

Antes de programar, piensa en qué partes de la rúbrica (problema, propuesta de valor, flujo input-procesamiento-output-acción,
viabilidad y ética) refuerza cada cambio, y dímelo en una lista corta. Después construye el artefacto.
```

---

## Prompt B: video de fondo con Higgsfield (en Claude Code con el MCP de Higgsfield)

```xml
<contexto>
Estamos creando la landing page de GiftMatch AI, una app de amigo secreto con IA. Necesitamos un video de fondo que avance con el scroll
y que también sirva como el video promocional de 10 segundos que pide el ramo.
Imágenes en public/fotos (5 a 6 imágenes en orden): caja de regalo cerrada, caja abriéndose, productos saliendo,
celular con la app recomendando, grupo de amigos intercambiando regalos, tarjeta final con el logo.
</contexto>

<tarea>
1. NO generes nada todavía. Dame opciones de modelos que acepten fotograma inicial y final, su costo en créditos y en dólares,
   y el costo total con 2 intentos por clip.
2. Propón un clip por cada par de imágenes consecutivas (no un solo video largo).
3. Cuando te confirme, genera solo el clip más difícil con 2 modelos distintos para compararlos.
</tarea>

<restricciones>
- 16:9, sin audio, cámara fluida tipo gimbal, sin cortes.
- Prompts negativos: fade, cross fade, morphing, flickering, zoom brusco, distorsión, personas deformes, texto ilegible.
- Al final, exporta en MP4 y WebM optimizados para web, con un fotograma clave en cada frame para que el scroll hacia atrás no se trabe.
</restricciones>
```

---

## Prompt C: landing page estilo lapa.ninja (en Claude Code, proyecto Astro)

```xml
<contexto>
Proyecto Astro de la landing de GiftMatch AI. Tenemos instaladas la skill de diseño de landing pages y la de scroll con video.
Los clips están en public/video. Referencias visuales en /referencias (capturas de landings de lapa.ninja).
La demo vive en este link de artefacto de Claude: [PEGAR LINK].
Público: el profesor y los compañeros en una presentación, y como caso de negocio, un retailer como cliente que paga.
</contexto>

<rol>
Diseñador web senior de landings SaaS de alta conversión, al nivel de las que se publican en lapa.ninja.
</rol>

<tarea>
Construye la landing con estas secciones, en orden:
1. Hero: titular, subtítulo, botón "Probar la demo" (link a la app) y video de fondo con scroll.
2. Problema: el regalo que no sirve, con datos ilustrativos marcados como estimación.
3. Cómo funciona la IA: Input → Procesamiento → Output → Acción, en 4 pasos con íconos.
4. Con IA vs sin IA: comparación con las alternativas (wishlist manual, gift card, buscador por palabras clave).
5. Funciones: quiz de perfil, recomendación con presupuesto, foto de producto, pregunta anónima y tarjeta.
6. Modelo de negocio: quién paga, costo por consulta y retorno para el retailer.
7. Privacidad y ética: qué datos se usan, sesgos y qué pasa si la IA se equivoca.
8. Preguntas frecuentes y CTA final.
</tarea>

<restricciones>
- Paleta GiftMatch: berry #8c1c3f, rosado pálido y dorado #f5b400. Tipografías Sora + Inter.
- Mobile first; imágenes en WebP; video sin audio con un póster de respaldo.
- Sin testimonios ni logos de empresas inventados; sin marca de Falabella.
- No toques los archivos de video; solo intégralos.
</restricciones>

Antes de escribir código, muéstrame un esquema de secciones con el texto del hero en 3 versiones para elegir.
```
