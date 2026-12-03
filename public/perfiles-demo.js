// 6 perfiles de demostración con su respuesta de IA GUARDADA.
// Estas respuestas las generó la IA (Claude) en el prototipo original, con el mismo prompt.
// Sirven de respaldo: si no hay internet, no hay key o se acaba la cuota gratis de Gemini,
// la demo igual muestra una respuesta real de IA para estos perfiles ("IA guardada").

// Atajo para escribir cada recomendación en una línea
const R = (id, puntaje, razon, alt) => ({ id, puntaje, razon, alternativa_wishlist: !!alt });

export const PRESETS = [
  { label: "Pokémon, Snoopy y F1", nombre: "Compañera de trabajo", tags: ["Pokémon", "Snoopy", "Fórmula 1"],
    desc: "Le encanta coleccionar cosas, siempre anda con su taza de café y ve todas las carreras los domingos.",
    wish: "Caja Elite de Pokémon", ppto: 20000,
    r: { interpretacion: { resumen: "Es coleccionista, fan de Pokémon, Snoopy y la F1, y toma café a diario. Su wishlist (Caja Elite Pokémon) supera el presupuesto.", intereses: ["Pokémon", "Snoopy", "Fórmula 1", "coleccionables", "café"], wishlist_detectado: "Caja Elite Pokémon TCG ($49.990)", evitar: [] },
      recomendaciones: [R(4, 95, "Coleccionable de F1 ideal para quien ve todas las carreras"), R(6, 92, "Une Snoopy con su hábito diario del café"), R(2, 90, "Versión accesible de su wishlist Pokémon", 1), R(1, 88, "Su personaje favorito, en formato tierno"), R(26, 80, "Detalle Pokémon coleccionable y barato para complementar", 1), R(28, 74, "Decoración temática de F1 para su espacio"), R(3, 85, "Es exactamente su wishlist, pero excede el presupuesto")],
      tarjeta: "Para la coleccionista oficial de la oficina: que este regalo sume un tesoro más a tu repisa y te acompañe entre café y carrera. ¡Feliz amigo secreto!" } },
  { label: "Deportista cafetero", nombre: "Amigo de la U", tags: ["Running", "Gimnasio"],
    desc: "Sale a correr todas las mañanas antes de clases y vive con sueño, toma mucho café.",
    wish: "", ppto: 15000,
    r: { interpretacion: { resumen: "Corredor matutino y constante en el gimnasio; el café es parte de su rutina antes de entrenar o estudiar.", intereses: ["running", "gimnasio", "café", "rutina matutina"], wishlist_detectado: null, evitar: [] },
      recomendaciones: [R(15, 95, "Le sirve para correr y para llevar café a clases"), R(17, 88, "Útil y de uso diario para sus salidas a correr"), R(16, 85, "Complementa su entrenamiento en el gimnasio"), R(13, 76, "Para correr con música, aunque supera el presupuesto"), R(10, 70, "Gran regalo cafetero, pero excede el presupuesto")],
      tarjeta: "Para quien corre antes de que salga el sol: que este regalo te acompañe en cada kilómetro y en cada café de las 8 a.m. ¡A seguir sumando metas!" } },
  { label: "Artista lectora", nombre: "Prima", tags: ["Arte", "Lectura"],
    desc: "Es tranquila, dibuja en el metro camino a la U y siempre anda con un libro.",
    wish: "", ppto: 25000,
    r: { interpretacion: { resumen: "Persona tranquila y creativa que dibuja en trayectos cortos; valora objetos portátiles y la lectura.", intereses: ["dibujo", "acuarela", "lectura", "objetos portátiles"], wishlist_detectado: null, evitar: ["regalos ruidosos o de fiesta"] },
      recomendaciones: [R(11, 95, "Para llevar su dibujo al color"), R(12, 93, "Formato A5 portátil, perfecto para dibujar en el metro"), R(18, 82, "Nueva lectura para sus trayectos"), R(7, 72, "Cómic ilustrado que une dibujo y lectura"), R(24, 60, "Un momento de calma para leer con té")],
      tarjeta: "Para la que convierte el metro en taller: que estas páginas se llenen de trazos y colores tuyos. ¡Feliz amigo secreto!" } },
  { label: "Recién mudada", nombre: "Hermana", tags: ["Cocina", "Plantas"],
    desc: "Se acaba de mudar sola a su primer departamento y está aprendiendo a cocinar.",
    wish: "", ppto: 12000,
    r: { interpretacion: { resumen: "Está armando su primer hogar y aprendiendo a cocinar; le sirven cosas útiles y que decoren.", intereses: ["cocina", "plantas", "hogar nuevo", "decoración"], wishlist_detectado: null, evitar: [] },
      recomendaciones: [R(21, 94, "Le da vida a su primer departamento sin mucho cuidado"), R(32, 85, "Divertido y útil mientras aprende a cocinar"), R(22, 76, "Hace sentir hogar el departamento nuevo"), R(31, 88, "Perfecto para aprender a cocinar, pero excede el presupuesto")],
      tarjeta: "¡Bienvenida a tu primer hogar! Que este regalo lo haga un poquito más tuyo y que tus primeras recetas salgan increíbles." } },
  { label: "Alma de la fiesta", nombre: "Amigo del colegio", tags: ["Música", "Juegos de mesa"],
    desc: "Siempre organiza las juntas, pone la música y saca juegos para todos.",
    wish: "", ppto: 30000,
    r: { interpretacion: { resumen: "Anfitrión de las juntas: le gustan los regalos para compartir con el grupo, con música y juegos.", intereses: ["música", "juegos de mesa", "fiestas", "compartir"], wishlist_detectado: null, evitar: [] },
      recomendaciones: [R(19, 95, "Ideal para animar sus juntas con todo el grupo"), R(14, 93, "Para que la música lo acompañe a cada junta"), R(20, 80, "Para las noches de juegos más largas"), R(13, 68, "Música personal, aunque menos para compartir"), R(25, 60, "Algo dulce para compartir en la junta")],
      tarjeta: "Para el que siempre arma el panorama: ahora te toca recibir algo para la próxima junta. ¡Que no pare la fiesta!" } },
  { label: "Estresado con la U", nombre: "Compañero de grupo", tags: ["Skincare", "Té"],
    desc: "Anda muy estresado con las entregas, le gusta relajarse en las noches.",
    wish: "Set de mascarillas faciales", ppto: 10000,
    r: { interpretacion: { resumen: "Necesita relajo y autocuidado en época de entregas. Su wishlist (mascarillas) supera levemente el presupuesto.", intereses: ["autocuidado", "skincare", "té", "relajo nocturno"], wishlist_detectado: "Set de mascarillas faciales ($12.990)", evitar: [] },
      recomendaciones: [R(23, 92, "Es su wishlist, pero excede el presupuesto"), R(24, 90, "Té para relajarse en las noches de entregas"), R(22, 88, "Ambiente de relajo, alternativa a su wishlist", 1), R(25, 72, "Un gusto dulce para sobrevivir las entregas")],
      tarjeta: "Para sobrevivir la temporada de entregas: respira, prende la vela y date una pausa. ¡Te la mereces!" } },
];

// "Huella" de un perfil: si el formulario coincide exactamente con un perfil demo,
// podemos usar su respuesta guardada.
export const keyOf = (p) => JSON.stringify([p.tags.map((t) => t.toLowerCase()).sort(), p.desc, p.wish, +p.ppto]);
PRESETS.forEach((p) => (p.key = keyOf(p)));
