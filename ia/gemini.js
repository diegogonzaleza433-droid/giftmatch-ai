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
          por_que: { type: "string", description: "Explicación de máximo 30 palabras que cita el dato del perfil que justifica el regalo" },
          alternativa_wishlist: { type: "boolean" },
        },
        required: ["id", "puntaje", "razon", "por_que", "alternativa_wishlist"],
      },
    },
    tarjeta: { type: "string", description: "Tarjeta de regalo, máximo 35 palabras" },
  },
  required: ["interpretacion", "recomendaciones", "tarjeta"],
};

// Reglas de ética que van en TODOS los prompts (recomendar, quiz y pregunta anónima)
export const REGLAS_ETICAS = `Reglas de ética (obligatorias):
- No asumas gustos por género, edad ni tipo de relación: básate solo en lo que el usuario escribió o respondió.
- Si no sabes el género de la persona, usa lenguaje neutro (ej: "esta persona", "le gusta").
- No pidas ni deduzcas datos sensibles (salud, religión, política, orientación sexual, situación económica).`;

// Arma el prompt. Es el mismo texto de askAI() del prototipo, ahora en el servidor.
export function armarPrompt(p) {
  const lista = CATALOGO.map((c) => `${c.id}|${c.n}|${c.p}|${c.g.join(",")}`).join("\n");
  const nombres = (ids) => ids.map((id) => porId[id]?.n).filter(Boolean).join("; ");
  const buenos = nombres(p.feedback.buenos) || "nada aún";
  const malos = nombres(p.feedback.malos) || "nada aún";
  // Si el usuario hizo el quiz, sus respuestas entran al prompt (en la MISMA llamada)
  const quiz = p.quiz?.length
    ? "\n- Respuestas de un quiz (el usuario no conoce bien sus gustos):\n" + p.quiz.map((x) => `  · ${x.pregunta} → ${x.respuesta}`).join("\n")
    : "";

  return `Eres el motor de recomendación de GiftMatch AI, una app chilena de amigo secreto.
Perfil del destinatario:
- Relación: ${p.nombre || "no indicada"}
- Intereses: ${p.tags.join(", ") || "no indicados"}
- Descripción libre: ${p.desc || "(vacía)"}
- Producto de su wishlist: ${p.wish || "(ninguno)"}${quiz}${p.imagen ? "\n- Se adjunta una foto de un producto que quiere: identifícalo." : ""}
- Presupuesto máximo: ${p.ppto} CLP
Retroalimentación previa del usuario (aprende de ella): le sirvieron: ${buenos}; NO le sirvieron: ${malos}.

Catálogo (id|nombre|precio CLP|etiquetas):
${lista}

Tareas:
1. Interpreta el perfil: deduce intereses implícitos de la descripción (y de la foto si hay).
   Si hay respuestas de quiz, primero arma con ellas un perfil de gustos (resumen + intereses) y usa ese perfil para elegir.
2. Elige entre 4 y 7 productos SOLO del catálogo que calcen con el perfil, con puntaje 0-100 de afinidad y una razón breve (menos de 14 palabras) en español de Chile.
   En "por_que" explica en máximo 30 palabras qué dato concreto del perfil te llevó a elegirlo (ej: "Dijiste que dibuja en el metro: el formato A5 cabe en la mochila").
3. Si el producto de la wishlist (o el de la foto) cuesta más que el presupuesto o no está, marca alternativa_wishlist=true en los productos similares más baratos.
4. Escribe una tarjeta de regalo corta (máx 35 palabras), cálida, sin revelar quién la firma.

${REGLAS_ETICAS}
Responde SOLO con el JSON pedido.`;
}

/**
 * Pide recomendaciones para un perfil. Devuelve { texto, uso }:
 * el TEXTO crudo (JSON) se valida aparte, en validar.js.
 */
export async function pedirAGemini(perfil) {
  // El contenido puede tener texto + imagen (multimodal)
  const partes = [{ text: armarPrompt(perfil) }];
  if (perfil.imagen) {
    partes.push({ inlineData: { mimeType: perfil.imagen.mimeType, data: perfil.imagen.base64 } });
  }
  return llamarGemini(partes, ESQUEMA, 0.4); // 0.4 = bajo: respuestas más estables entre pruebas
}

// ---------- Pregunta anónima ----------
// Esquema chico: solo 3 preguntas. Así la llamada gasta pocos tokens.
export const ESQUEMA_PREGUNTA = {
  type: "object",
  properties: {
    preguntas: { type: "array", minItems: 3, maxItems: 3, items: { type: "string", description: "Pregunta de máximo 25 palabras" } },
  },
  required: ["preguntas"],
};

export function armarPromptPregunta(p) {
  return `Eres GiftMatch AI, una app chilena de amigo secreto.
El usuario tiene que regalarle a esta persona, pero sabe poco de sus gustos:
- Relación: ${p.nombre || "no indicada"}
- Lo que sabe: ${[p.tags.join(", "), p.desc].filter(Boolean).join(". ") || "casi nada"}

Escribe 3 preguntas distintas, cortas (máx 25 palabras) y en español de Chile, que el usuario pueda
hacerle a esa persona en una conversación normal para descubrir qué regalo le gustaría.
Reglas: que suenen casuales y neutrales, que NO mencionen regalos, el amigo secreto, la Navidad ni el presupuesto,
y que no delaten a quien pregunta.

${REGLAS_ETICAS}
Responde SOLO con el JSON pedido.`;
}

// 1 llamada por clic. Temperatura más alta (0.8) para que las 3 preguntas sean variadas.
export async function pedirPregunta(perfil) {
  return llamarGemini([{ text: armarPromptPregunta(perfil) }], ESQUEMA_PREGUNTA, 0.8);
}

/**
 * Llamada genérica a Gemini (la usan todos los endpoints).
 * Devuelve { texto, uso } donde uso = tokens que informó Google (para el panel de métricas).
 */
async function llamarGemini(partes, esquema, temperatura) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  // Un solo "reloj" de 20 s para todos los intentos: así nunca hacemos esperar de más al usuario
  const reloj = AbortSignal.timeout(TIEMPO_MAXIMO_MS);

  for (let intento = 1; ; intento++) {
    try {
      const respuesta = await ai.models.generateContent({
        model: modeloActual(),
        contents: [{ role: "user", parts: partes }],
        config: {
          responseMimeType: "application/json", // queremos JSON, no texto libre
          responseJsonSchema: esquema,           // ...y con esta forma exacta
          temperature: temperatura,
          abortSignal: reloj,
        },
      });
      // usageMetadata trae cuántos tokens se usaron: de ahí sale el costo
      const u = respuesta.usageMetadata || {};
      const uso = {
        entrada: u.promptTokenCount || 0,
        salida: u.candidatesTokenCount || 0,
        pensamiento: u.thoughtsTokenCount || 0, // tokens de "razonamiento" interno, se cobran como salida
      };
      return { texto: respuesta.text, uso };
    } catch (error) {
      // 503 = modelo saturado, 500 = error interno de Google: suelen pasar solos, vale la pena reintentar
      const temporal = error.status === 503 || error.status === 500;
      if (!temporal || intento >= MAX_INTENTOS || reloj.aborted) throw error;
      console.warn(`[gemini] intento ${intento} falló (${error.status}), reintentando…`);
      await new Promise((r) => setTimeout(r, 1500)); // espera 1,5 s antes de reintentar
    }
  }
}
