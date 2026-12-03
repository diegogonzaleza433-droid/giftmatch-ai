// Quiz de perfil: 5 preguntas cortas tipo juego para cuando NO conoces la lista de deseos.
// Cada opción tiene:
//   t = el texto que ve el usuario (y que se manda a Gemini)
//   g = etiquetas del catálogo: solo las usa el plan B sin IA, que no entiende frases
// Las preguntas hablan de lo que la persona HACE, no de su género ni su edad (para evitar estereotipos).
export const PREGUNTAS = [
  { q: "Un sábado libre, ¿dónde la encuentras?", ops: [
    { t: "En casa con un libro o una serie", g: ["lectura", "libros"] },
    { t: "Haciendo deporte o al aire libre", g: ["deporte", "running", "outdoor"] },
    { t: "En una junta con amigos", g: ["fiesta", "juegos", "amigos", "musica"] },
    { t: "Cocinando o arreglando su casa", g: ["cocina", "hogar", "plantas"] },
  ] },
  { q: "¿Qué nunca le falta en el día?", ops: [
    { t: "Un café o un té", g: ["cafe", "te"] },
    { t: "Audífonos con música", g: ["musica", "tecnologia"] },
    { t: "Una libreta para anotar o dibujar", g: ["dibujo", "arte", "escritura"] },
    { t: "El celular para sacar fotos", g: ["fotografia", "tecnologia"] },
  ] },
  { q: "¿Qué le gusta coleccionar o seguir?", ops: [
    { t: "Personajes o cartas (Pokémon, Snoopy…)", g: ["pokemon", "snoopy", "coleccionable"] },
    { t: "Carreras y autos", g: ["f1", "autos", "carreras"] },
    { t: "Libros o cómics", g: ["libros", "comic"] },
    { t: "Nada en especial: prefiere lo útil", g: ["hogar", "accesorio"] },
  ] },
  { q: "¿Qué le sube el ánimo en un mal día?", ops: [
    { t: "Algo dulce", g: ["dulces", "chocolate"] },
    { t: "Un momento de relajo", g: ["relajo", "aromas", "autocuidado"] },
    { t: "Moverse o entrenar", g: ["gym", "fitness", "deporte"] },
    { t: "Juntarse con gente", g: ["juegos", "fiesta", "amigos"] },
  ] },
  { q: "¿Qué regalo le haría más ilusión?", ops: [
    { t: "Algo útil para su rutina", g: ["cafe", "running", "hogar"] },
    { t: "Algo para su colección", g: ["coleccionable"] },
    { t: "Algo para crear o aprender", g: ["arte", "manualidades", "cocina"] },
    { t: "Algo para compartir con otros", g: ["juegos", "fiesta", "musica"] },
  ] },
];
