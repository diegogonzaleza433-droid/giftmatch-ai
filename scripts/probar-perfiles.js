// Prueba automática: manda los 6 perfiles de demo a /api/recomendar y revisa la respuesta.
// Uso (con el servidor corriendo en otra terminal):  npm run probar
// Para otra URL (ej. Cloud Run):                     npm run probar -- https://mi-app.run.app
import { PRESETS } from "../public/perfiles-demo.js";
import { porId } from "../public/catalogo.js";

const BASE = process.argv[2] || "http://localhost:3000";
// Pausa entre perfiles: el plan gratis de Gemini permite 5 solicitudes por minuto por modelo,
// así que esperamos 13 s entre cada una (≈4,6 por minuto). La prueba completa toma ~1,5 minutos.
const PAUSA_MS = 13000;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

let fallas = 0;
const revisar = (ok, texto) => {
  console.log(`   ${ok ? "✔" : "✘"} ${texto}`);
  if (!ok) fallas++;
};

// ¿El servidor está arriba y tiene key?
let estado;
try {
  estado = await (await fetch(`${BASE}/api/estado`)).json();
} catch {
  console.error(`No pude conectarme a ${BASE}. ¿Está corriendo "npm run dev" en otra terminal?`);
  process.exit(1);
}
if (!estado.iaDisponible) {
  console.error("El servidor no tiene GEMINI_API_KEY. Agrégala en .env y reinicia el servidor.");
  process.exit(1);
}
console.log(`Probando ${PRESETS.length} perfiles contra ${BASE} (modelo ${estado.modelo})\n`);

for (const p of PRESETS) {
  console.log(`▶ ${p.label} (presupuesto $${p.ppto.toLocaleString("es-CL")})`);
  const inicio = Date.now();
  const resp = await fetch(`${BASE}/api/recomendar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre: p.nombre, tags: p.tags, desc: p.desc, wish: p.wish, ppto: p.ppto, feedback: { buenos: [], malos: [] } }),
  });
  const data = await resp.json().catch(() => ({}));
  const segundos = ((Date.now() - inicio) / 1000).toFixed(1);

  revisar(resp.ok && data.modo === "ia-en-vivo", `HTTP ${resp.status} en ${segundos} s ${data.error ? "→ " + data.error : ""}`);
  if (!resp.ok) { await espera(PAUSA_MS); continue; }

  const recs = data.resultado.recomendaciones;
  revisar(recs.length >= 1, `${recs.length} recomendaciones`);
  revisar(recs.every((r) => porId[r.id]), "todos los ids existen en el catálogo");
  revisar(recs.every((r) => r.razon.split(/\s+/).length < 14), "todas las razones tienen menos de 14 palabras");
  revisar(recs.every((r) => r.dentro_presupuesto === porId[r.id].p <= p.ppto), "dentro_presupuesto coincide con el precio");
  revisar(data.resultado.tarjeta.length > 0, "trae tarjeta");
  revisar(recs.every((r) => r.por_que), "todas traen explicación «¿Por qué?» (por_que)");
  revisar(data.uso?.entrada > 0 && data.uso?.salida > 0, `trae tokens: ${data.uso?.entrada} entrada, ${data.uso?.salida} salida`);
  revisar(data.costo === null || data.costo?.clp > 0, `costo estimado: ${data.costo ? "$" + data.costo.clp.toFixed(2) + " CLP" : "sin precio configurado"}`);

  // Caso del <ejemplo_de_bueno>: Deportista cafetero
  if (p.label === "Deportista cafetero") {
    const top3 = recs.slice(0, 3).map((r) => r.id);
    revisar(top3.includes(15), `botella térmica (id 15) entre los 3 primeros → top 3: ${top3.join(", ")}`);
    const audifonos = recs.find((r) => r.id === 13);
    revisar(!audifonos || audifonos.dentro_presupuesto === false, "audífonos $19.990 (id 13) quedan fuera del presupuesto");
  }

  for (const r of recs) {
    console.log(`      ${String(r.puntaje).padStart(3)}%  ${porId[r.id].n} ($${r.precio.toLocaleString("es-CL")})${r.dentro_presupuesto ? "" : " · FUERA"} — ${r.razon}`);
  }
  console.log("");
  await espera(PAUSA_MS);
}

// Pregunta anónima: 1 llamada con el último perfil
console.log("▶ Pregunta anónima");
{
  const p = PRESETS[PRESETS.length - 1];
  const resp = await fetch(`${BASE}/api/pregunta-anonima`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre: p.nombre, tags: p.tags, desc: p.desc, ppto: p.ppto }),
  });
  const data = await resp.json().catch(() => ({}));
  revisar(resp.ok && data.preguntas?.length === 3, `HTTP ${resp.status}, ${data.preguntas?.length || 0} preguntas ${data.error ? "→ " + data.error : ""}`);
  revisar((data.preguntas || []).every((q) => !/amigo secreto|regalo/i.test(q)), "ninguna menciona «amigo secreto» ni «regalo»");
  (data.preguntas || []).forEach((q) => console.log(`      · ${q}`));
  console.log("");
}

console.log(fallas === 0 ? "✅ Todo OK": `❌ ${fallas} revisiones fallaron`);
process.exit(fallas === 0 ? 0 : 1);
