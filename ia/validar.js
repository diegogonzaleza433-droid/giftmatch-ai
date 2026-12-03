// Validación de la respuesta de Gemini.
// Aunque pedimos JSON con esquema, NUNCA confiamos a ciegas en un modelo de lenguaje:
// revisamos la forma, sacamos productos inventados y calculamos el presupuesto con código normal.
import { porId } from "../public/catalogo.js";

const MAX_PALABRAS_RAZON = 13; // "menos de 14 palabras"
const MAX_PALABRAS_POR_QUE = 30;

// Deja un texto en máximo N palabras (agrega "…" si cortó algo)
export function recortar(texto, max) {
  const palabras = String(texto || "").trim().split(/\s+/).filter(Boolean);
  return palabras.length > max ? palabras.slice(0, max).join(" ") + "…" : palabras.join(" ");
}

// Error con código para que el servidor sepa qué decirle al frontend
export class RespuestaInvalida extends Error {}

/**
 * Valida la respuesta de la pregunta anónima: { preguntas: [3 textos] } → array de 3 textos cortos
 */
export function validarPreguntas(texto) {
  let r;
  try {
    r = JSON.parse(texto);
  } catch {
    throw new RespuestaInvalida("Gemini no devolvió JSON válido");
  }
  const preguntas = (Array.isArray(r?.preguntas) ? r.preguntas : [])
    .filter((s) => typeof s === "string" && s.trim())
    .map((s) => recortar(s, 25))
    .slice(0, 3);
  if (preguntas.length === 0) throw new RespuestaInvalida("No vinieron preguntas");
  return preguntas;
}

/**
 * Recibe el texto crudo de Gemini y el presupuesto, y devuelve un objeto limpio:
 * { interpretacion, recomendaciones: [{id, puntaje, razon, alternativa_wishlist, precio, dentro_presupuesto}], tarjeta }
 */
export function validarRespuesta(texto, presupuesto) {
  // 1) ¿Es JSON?
  let r;
  try {
    r = JSON.parse(texto);
  } catch {
    throw new RespuestaInvalida("Gemini no devolvió JSON válido");
  }

  // 2) ¿Tiene la forma que pedimos?
  if (!r || typeof r !== "object") throw new RespuestaInvalida("La respuesta no es un objeto");
  const it = r.interpretacion;
  if (!it || typeof it.resumen !== "string") throw new RespuestaInvalida("Falta interpretacion.resumen");
  if (!Array.isArray(r.recomendaciones)) throw new RespuestaInvalida("Falta la lista de recomendaciones");
  if (typeof r.tarjeta !== "string" || !r.tarjeta.trim()) throw new RespuestaInvalida("Falta la tarjeta");

  // 3) Limpiar cada recomendación
  const vistos = new Set();
  const recomendaciones = [];
  for (const x of r.recomendaciones) {
    const id = Number(x?.id);
    const producto = porId[id];
    if (!producto || vistos.has(id)) continue; // producto inventado o repetido → fuera
    vistos.add(id);

    // Puntaje siempre entre 0 y 100
    const puntaje = Math.max(0, Math.min(100, Math.round(Number(x.puntaje) || 0)));

    // Textos cortos: si el modelo se pasa de largo, los recortamos
    const razon = recortar(x.razon, MAX_PALABRAS_RAZON);
    const por_que = recortar(x.por_que, MAX_PALABRAS_POR_QUE); // explicación del botón "¿Por qué?"

    recomendaciones.push({
      id,
      puntaje,
      razon,
      por_que,
      alternativa_wishlist: x.alternativa_wishlist === true,
      // El precio y el filtro de presupuesto los pone el CÓDIGO, no la IA
      precio: producto.p,
      dentro_presupuesto: producto.p <= presupuesto,
    });
  }
  if (recomendaciones.length === 0) throw new RespuestaInvalida("Ninguna recomendación es del catálogo");

  // 4) Ordenar de mayor a menor afinidad
  recomendaciones.sort((a, b) => b.puntaje - a.puntaje);

  const lista = (v) => (Array.isArray(v) ? v.filter((s) => typeof s === "string") : []);
  return {
    interpretacion: {
      resumen: it.resumen,
      intereses: lista(it.intereses),
      wishlist_detectado: typeof it.wishlist_detectado === "string" && it.wishlist_detectado.trim() ? it.wishlist_detectado : null,
      evitar: lista(it.evitar),
    },
    recomendaciones,
    tarjeta: r.tarjeta.trim(),
  };
}
