// Servidor de Giftie (Node.js + Express).
// 1) Sirve el frontend (carpeta public/).
// 2) Expone la API: el navegador le pide recomendaciones al servidor, y el servidor a Gemini.
//    Así la API key queda escondida en el servidor y nunca llega al navegador.
import dotenv from "dotenv";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pedirAGemini, pedirPregunta, hayKey, modeloActual } from "./ia/gemini.js";
import { validarRespuesta, validarPreguntas, RespuestaInvalida } from "./ia/validar.js";
import { calcularCosto } from "./config/precios.js";

dotenv.config({ quiet: true }); // carga las variables de .env en process.env

const app = express();
const carpeta = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json({ limit: "6mb" })); // 6 MB alcanza para una foto de hasta ~4 MB en base64
app.use(express.static(path.join(carpeta, "public")));

// ¿Hay IA disponible? El frontend lo consulta al cargar para mostrar el modo.
app.get("/api/estado", (req, res) => {
  res.json({ iaDisponible: hayKey(), modelo: modeloActual() });
});

// Limpia lo que manda el navegador: nunca confiar en datos de afuera
function leerPerfil(body = {}) {
  const texto = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const ids = (v) => (Array.isArray(v) ? v.map(Number).filter(Number.isInteger).slice(0, 40) : []);
  const ppto = Number(body.ppto);
  if (!Number.isFinite(ppto) || ppto < 1000 || ppto > 1000000) return null;

  let imagen = null;
  const img = body.imagen;
  if (img && typeof img.base64 === "string" && /^image\/(png|jpeg|webp|heic|heif)$/.test(img.mimeType)) {
    imagen = { mimeType: img.mimeType, base64: img.base64 };
  }

  return {
    nombre: texto(body.nombre, 80),
    tags: Array.isArray(body.tags) ? body.tags.map((t) => texto(t, 40)).filter(Boolean).slice(0, 15) : [],
    desc: texto(body.desc, 600),
    wish: texto(body.wish, 120),
    ppto,
    feedback: { buenos: ids(body.feedback?.buenos), malos: ids(body.feedback?.malos) },
    imagen,
    // Respuestas del quiz de perfil (opcional): máximo 5 pares pregunta/respuesta
    quiz: Array.isArray(body.quiz)
      ? body.quiz.slice(0, 5).map((x) => ({ pregunta: texto(x?.pregunta, 120), respuesta: texto(x?.respuesta, 120) })).filter((x) => x.respuesta)
      : [],
  };
}

// Endpoint principal: perfil → Gemini → JSON validado
app.post("/api/recomendar", async (req, res) => {
  const perfil = leerPerfil(req.body);
  if (!perfil) return res.status(400).json({ error: "perfil_invalido", mensaje: "Falta un presupuesto válido." });

  if (!hayKey()) {
    return res.status(503).json({ error: "sin_key", mensaje: "El servidor no tiene GEMINI_API_KEY configurada." });
  }

  try {
    const { texto, uso } = await pedirAGemini(perfil);
    const resultado = validarRespuesta(texto, perfil.ppto);
    // uso = tokens de esta consulta; costo = estimación con los precios de config/precios.js
    res.json({ modo: "ia-en-vivo", modelo: modeloActual(), resultado, uso, costo: calcularCosto(modeloActual(), uso) });
  } catch (error) {
    // Traducimos el error a algo que el frontend pueda mostrar en pantalla
    const { status, codigo, mensaje } = clasificarError(error);
    console.error(`[api/recomendar] ${codigo}:`, error.message);
    res.status(status).json({ error: codigo, mensaje });
  }
});

// Pregunta anónima: 1 llamada a Gemini por clic, sin reintentos desde el navegador
app.post("/api/pregunta-anonima", async (req, res) => {
  const perfil = leerPerfil(req.body);
  if (!perfil) return res.status(400).json({ error: "perfil_invalido", mensaje: "Falta un presupuesto válido." });
  if (!hayKey()) {
    return res.status(503).json({ error: "sin_key", mensaje: "El servidor no tiene GEMINI_API_KEY configurada." });
  }
  try {
    const { texto, uso } = await pedirPregunta(perfil);
    const preguntas = validarPreguntas(texto);
    res.json({ modo: "ia-en-vivo", modelo: modeloActual(), preguntas, uso, costo: calcularCosto(modeloActual(), uso) });
  } catch (error) {
    const { status, codigo, mensaje } = clasificarError(error);
    console.error(`[api/pregunta-anonima] ${codigo}:`, error.message);
    res.status(status).json({ error: codigo, mensaje });
  }
});

function clasificarError(error) {
  if (error instanceof RespuestaInvalida) {
    return { status: 502, codigo: "respuesta_invalida", mensaje: "Gemini respondió con un formato inesperado." };
  }
  if (error.name === "TimeoutError" || error.name === "AbortError") {
    return { status: 504, codigo: "tiempo_agotado", mensaje: "Gemini tardó demasiado en responder." };
  }
  const s = error.status; // los errores del SDK traen el código HTTP de Google
  if (s === 503) return { status: 503, codigo: "modelo_saturado", mensaje: "Gemini está saturado en este momento." };
  if (s === 429) return { status: 429, codigo: "limite_de_uso", mensaje: "Se alcanzó el límite de uso gratuito de Gemini." };
  if (s === 400 && /api key/i.test(error.message)) return { status: 401, codigo: "key_invalida", mensaje: "La API key de Gemini no es válida." };
  if (s === 401 || s === 403) return { status: 401, codigo: "key_invalida", mensaje: "La API key de Gemini no es válida o no tiene permiso." };
  if (s === 404) return { status: 502, codigo: "modelo_no_existe", mensaje: `El modelo ${modeloActual()} no está disponible.` };
  return { status: 502, codigo: "error_gemini", mensaje: "Gemini no respondió correctamente." };
}

// En Vercel no se abre un puerto: Vercel importa este archivo y usa la app exportada
// como función. Vercel define la variable VERCEL=1, así sabemos dónde estamos.
// En local (npm run dev / npm start) VERCEL no existe y el servidor escucha como siempre.
export default app;

if (!process.env.VERCEL) {
  const PUERTO = process.env.PORT || 3000;
  app.listen(PUERTO, (error) => {
    // Express 5 avisa aquí si no pudo abrir el puerto (por ejemplo, porque otra copia ya lo está usando)
    if (error) {
      console.error(error.code === "EADDRINUSE"
        ? `El puerto ${PUERTO} ya está ocupado: cierra la otra terminal donde corre la app (Ctrl + C) o cambia PORT en .env.`
        : `No se pudo iniciar el servidor: ${error.message}`);
      process.exit(1);
    }
    console.log(`Giftie corriendo en http://localhost:${PUERTO}`);
    console.log(hayKey()
      ? `IA en vivo con ${modeloActual()}`
      : "Sin GEMINI_API_KEY: la app funcionará con IA guardada y plan B");
  });
}
