// Conexión con Gemini usando el SDK oficial de Google (@google/genai).
// Este archivo SOLO corre en el servidor: aquí se usa la API key, nunca en el navegador.
import { GoogleGenAI } from "@google/genai";
import { CATALOGO, porId } from "../public/catalogo.js";

const TIEMPO_MAXIMO_MS = 20000; // si Gemini tarda más de 20 s, usamos el respaldo
// 1 intento + 1 reintento si Google está saturado. No más: el plan gratis permite solo
// 5 solicitudes por minuto por modelo, y cada reintento gasta una.
const MAX_INTENTOS = 2;

// Leemos las variables cada vez (no al importar) para que funcionen aunque .env cargue después
// Por defecto usamos Flash-Lite: en nuestras pruebas fue el que respondió rápido (3-7 s)
// mientras gemini-3.8-flash estaba saturado.
export const modeloActual = () => process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
export const hayKey = () => Boolean(process.env.GEMINI_API_KEY?.trim());

// Esquema JSON (structured output): obliga a Gemini a responder con esta forma exacta.
// Es la misma forma que pedía el prototipo con Claude.
export const ESQUEMA = {
  type: "object",
  properties: {
    interpretacion: {
      type: "object",
      properties: {
        resumen: { type: "string", description: "1-2 frases de lo que entendiste del perfil" },
        intereses: { type: "array", items: { type: "string" } },
        wishlist_detectado: { type: ["string", "null"], description: "Producto de la wishlist o de la foto, o null" },
        evitar: { type: "array", items: { type: "string" } },
      },
      required: ["resumen", "intereses", "wishlist_detectado", "evitar"],
    },
    recomendaciones: {
      type: "array",
      minItems: 1,
      maxItems: 8,
      items: {
        type: "object",
        properties: {
          id: { type: "integer", description: "id del producto en el catálogo" },
          puntaje: { type: "integer", minimum: 0, maximum: 100 },
          razon: { type: "string", description: "Razón breve, menos de 14 palabras" },
          alternativa_wishlist: { type: "boolean" },
        },
        required: ["id", "puntaje", "razon", "alternativa_wishlist"],
      },
    },
    tarjeta: { type: "string", description: "Tarjeta de regalo, máximo 35 palabras" },
  },
  required: ["interpretacion", "recomendaciones", "tarjeta"],
};

// Arma el prompt. Es el mismo texto de askAI() del prototipo, ahora en el servidor.
export function armarPrompt(p) {
  const lista = CATALOGO.map((c) => `${c.id}|${c.n}|${c.p}|${c.g.join(",")}`).join("\n");
  const nombres = (ids) => ids.map((id) => porId[id]?.n).filter(Boolean).join("; ");
  const buenos = nombres(p.feedback.buenos) || "nada aún";
  const malos = nombres(p.feedback.malos) || "nada aún";

  return `Eres el motor de recomendación de GiftMatch AI, una app chilena de amigo secreto.
Perfil del destinatario:
- Relación: ${p.nombre || "no indicada"}
- Intereses: ${p.tags.join(", ") || "no indicados"}
- Descripción libre: ${p.desc || "(vacía)"}
- Producto de su wishlist: ${p.wish || "(ninguno)"}${p.imagen ? "\n- Se adjunta una foto de un producto que quiere: identifícalo." : ""}
- Presupuesto máximo: ${p.ppto} CLP
Retroalimentación previa del usuario (aprende de ella): le sirvieron: ${buenos}; NO le sirvieron: ${malos}.

Catálogo (id|nombre|precio CLP|etiquetas):
${lista}

Tareas:
1. Interpreta el perfil: deduce intereses implícitos de la descripción (y de la foto si hay).
2. Elige entre 4 y 7 productos SOLO del catálogo que calcen con el perfil, con puntaje 0-100 de afinidad y una razón breve (menos de 14 palabras) en español de Chile.
3. Si el producto de la wishlist (o el de la foto) cuesta más que el presupuesto o no está, marca alternativa_wishlist=true en los productos similares más baratos.
4. Escribe una tarjeta de regalo corta (máx 35 palabras), cálida, sin revelar quién la firma.
Responde SOLO con el JSON pedido.`;
}

/**
 * Llama a Gemini y devuelve el TEXTO crudo (JSON) de la respuesta.
 * La validación se hace aparte, en validar.js.
 */
export async function pedirAGemini(perfil) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  // El contenido puede tener texto + imagen (multimodal)
  const partes = [{ text: armarPrompt(perfil) }];
  if (perfil.imagen) {
    partes.push({ inlineData: { mimeType: perfil.imagen.mimeType, data: perfil.imagen.base64 } });
  }

  // Un solo "reloj" de 20 s para todos los intentos: así nunca hacemos esperar de más al usuario
  const reloj = AbortSignal.timeout(TIEMPO_MAXIMO_MS);

  for (let intento = 1; ; intento++) {
    try {
      const respuesta = await ai.models.generateContent({
        model: modeloActual(),
        contents: [{ role: "user", parts: partes }],
        config: {
          responseMimeType: "application/json", // queremos JSON, no texto libre
          responseJsonSchema: ESQUEMA,           // ...y con esta forma exacta
          temperature: 0.4,                      // bajo = respuestas más estables entre pruebas
          abortSignal: reloj,
        },
      });
      return respuesta.text;
    } catch (error) {
      // 503 = modelo saturado, 500 = error interno de Google: suelen pasar solos, vale la pena reintentar
      const temporal = error.status === 503 || error.status === 500;
      if (!temporal || intento >= MAX_INTENTOS || reloj.aborted) throw error;
      console.warn(`[gemini] intento ${intento} falló (${error.status}), reintentando…`);
      await new Promise((r) => setTimeout(r, 1500)); // espera 1,5 s antes de reintentar
    }
  }
}
