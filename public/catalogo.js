// Catálogo ficticio de 32 productos (precios en CLP, sin envío).
// Este archivo lo importan el SERVIDOR (para armar el prompt y validar la respuesta de Gemini)
// y el NAVEGADOR (para mostrar los regalos). Así hay una sola fuente de verdad de precios.
//
// Formato de cada fila: [id, nombre, precio, tienda, etiquetas separadas por espacio]
const FILAS = [
  [1, "Peluche de Snoopy 30 cm", 14990, "Juguetería Central", "snoopy peanuts peluche tierno"],
  [2, "Sobre de cartas Pokémon", 4990, "Juguetería Central", "pokemon cartas coleccionable juegos"],
  [3, "Caja Elite Pokémon TCG", 49990, "Juguetería Central", "pokemon cartas coleccionable juegos"],
  [4, "Auto McLaren F1 escala 1:43", 12990, "Hobby Racing", "f1 formula1 autos carreras coleccionable"],
  [5, "Gorro de escudería F1", 24990, "Hobby Racing", "f1 formula1 carreras ropa"],
  [6, "Taza Snoopy y Woodstock", 7990, "Casa Deco", "snoopy peanuts taza cafe te"],
  [7, "Cómic Peanuts tomo 1", 18990, "Librería Andes", "snoopy peanuts comic lectura libros"],
  [8, "Lego Technic auto de carrera", 39990, "Juguetería Central", "lego armar autos carreras f1"],
  [9, "Rompecabezas 1000 piezas", 11990, "Librería Andes", "puzzle juegos paciencia hogar"],
  [10, "Café de especialidad + prensa francesa", 22990, "Café del Puerto", "cafe desayuno cocina"],
  [11, "Kit de acuarelas con block", 15990, "Librería Andes", "arte pintura dibujo manualidades"],
  [12, "Cuaderno de dibujo A5", 6990, "Librería Andes", "arte dibujo escritura"],
  [13, "Audífonos inalámbricos", 19990, "TecnoSur", "musica tecnologia"],
  [14, "Parlante bluetooth mini", 16990, "TecnoSur", "musica tecnologia fiesta"],
  [15, "Botella térmica deportiva", 9990, "Deportes Sur", "deporte running gym outdoor cafe"],
  [16, "Set de bandas elásticas", 8990, "Deportes Sur", "gym deporte fitness"],
  [17, "Calcetines técnicos de running", 5990, "Deportes Sur", "running deporte"],
  [18, "Novela juvenil bestseller", 12990, "Librería Andes", "lectura libros"],
  [19, "Juego de cartas para fiestas", 14990, "Juguetería Central", "juegos mesa fiesta amigos"],
  [20, "Juego de mesa de estrategia", 29990, "Juguetería Central", "juegos mesa estrategia"],
  [21, "Suculenta en macetero", 6990, "Vivero Los Aromos", "plantas hogar deco"],
  [22, "Vela aromática de soya", 8990, "Casa Deco", "hogar relajo aromas deco"],
  [23, "Set de mascarillas faciales", 12990, "Botica Natural", "skincare belleza autocuidado"],
  [24, "Kit de té en hebras (4 sabores)", 10990, "Café del Puerto", "te relajo desayuno"],
  [25, "Caja de chocolates artesanales", 9990, "Chocolatería Sur", "dulces chocolate"],
  [26, "Llavero acrílico Pokémon", 3990, "Juguetería Central", "pokemon accesorio coleccionable"],
  [27, "Polera estampada Pokémon", 13990, "Juguetería Central", "pokemon ropa"],
  [28, "Póster enmarcado de circuito F1", 15990, "Hobby Racing", "f1 formula1 carreras deco"],
  [29, "Pack de film para cámara instantánea", 11990, "TecnoSur", "fotografia recuerdos"],
  [30, "Funda de celular personalizable", 7990, "TecnoSur", "tecnologia personalizado accesorio"],
  [31, "Libro de recetas fáciles", 14990, "Librería Andes", "cocina libros"],
  [32, "Delantal de cocina divertido", 8990, "Casa Deco", "cocina hogar"],
];

// Cada producto queda como objeto con nombres cortos (los mismos del prototipo):
// n = nombre, p = precio, t = tienda, g = lista de etiquetas ("gustos")
export const CATALOGO = FILAS.map(([id, n, p, t, g]) => ({ id, n, p, t, g: g.split(" ") }));

// Diccionario id → producto, para buscar rápido (ej: porId[15].p = 9990)
export const porId = Object.fromEntries(CATALOGO.map((c) => [c.id, c]));
