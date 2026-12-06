// Frontend de Giftie.
// Es el mismo código del prototipo; lo único que cambió es askAI():
// antes llamaba a Claude dentro del artefacto, ahora le pide al NUESTRO servidor (/api/recomendar),
// y el servidor llama a Gemini. La API key nunca pasa por aquí.
import { CATALOGO as CAT, porId as byId } from "./catalogo.js";
import { PRESETS, keyOf } from "./perfiles-demo.js";
import { PREGUNTAS } from "./quiz.js";

const $ = (id) => document.getElementById(id);
const clp = (n) => "$" + n.toLocaleString("es-CL");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const primeraMin = (s) => s.charAt(0).toLowerCase() + s.slice(1); // "Formato A5" → "formato A5"
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/formula ?1/g, "f1");

// Íconos SVG simples según la categoría del producto
const ICON = {
  pokemon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-9 9h6m6 0h6M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z",
  f1: "M3 15h18l-2-5H8l-2 5m1 0a2 2 0 1 0 4 0m6 0a2 2 0 1 0 4 0M9 10l1-3h5",
  libro: "M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1Zm8 1v13",
  taza: "M5 8h11v6a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5Zm11 2h2a2 2 0 0 1 0 4h-2M8 3v2m3-2v2",
  regalo: "M4 10h16v10H4Zm-1-3h18v3H3Zm9 0v13M12 7c-2-4-6-3-5 0m5 0c2-4 6-3 5 0",
};
const iconFor = (c) => {
  const g = c.g;
  const k = g.includes("pokemon") ? "pokemon" : g.includes("f1") || g.includes("autos") ? "f1"
    : g.includes("libros") || g.includes("comic") ? "libro" : g.includes("cafe") || g.includes("te") ? "taza" : "regalo";
  return `<svg viewBox="0 0 24 24" fill="none" stroke="#8c1c3f" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
};

// Ícono de pulgar para "Me sirve" (girado 180° sirve para "No me sirve")
const PULGAR = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v11H4V10Zm0 0 4-7a2 2 0 0 1 3 2l-1 4h6a2 2 0 0 1 2 2.3l-1.4 7A2 2 0 0 1 17.6 20H7"/></svg>`;

// ---------- Estado del formulario y feedback ----------
let tags = ["Pokémon", "Snoopy", "Fórmula 1"], img = null, fb = {};
try { fb = JSON.parse(localStorage.getItem("gm_fb") || "{}"); } catch (e) {}
const saveFb = () => { try { localStorage.setItem("gm_fb", JSON.stringify(fb)); } catch (e) {} };

const drawChips = () => {
  $("chips").innerHTML = tags.map((t, i) => `<span class="chip">${esc(t)}<button type="button" data-i="${i}" aria-label="Quitar ${esc(t)}">×</button></span>`).join("");
};
$("chips").onclick = (e) => { const i = e.target.dataset.i; if (i !== undefined) { tags.splice(+i, 1); drawChips(); } };
const addTag = () => { const v = $("nuevo").value.trim(); if (v && !tags.includes(v)) { tags.push(v); drawChips(); } $("nuevo").value = ""; $("nuevo").focus(); };
$("add").onclick = addTag;
$("nuevo").onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } };
const showP = () => { $("pptoTxt").textContent = clp(+$("ppto").value); };
$("ppto").oninput = showP; showP(); drawChips();

// Botones de perfiles demo: rellenan el formulario y lo envían
$("presets").innerHTML = PRESETS.map((p, i) => `<button type="button" data-i="${i}" class="${i ? "" : "sel"}">${esc(p.label)}</button>`).join("");
$("presets").onclick = (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const p = PRESETS[+b.dataset.i];
  $("nombre").value = p.nombre; tags = [...p.tags]; drawChips(); $("desc").value = p.desc; $("wish").value = p.wish; $("ppto").value = p.ppto; showP();
  quiz = null; drawQuizInfo(); verLinkQuiz(); // un perfil demo reemplaza al quiz
  [...$("presets").children].forEach((x) => x.classList.toggle("sel", x === b));
  $("f").requestSubmit();
};
$("foto").onchange = (e) => {
  img = e.target.files[0] || null; const t = $("thumb");
  if (img) { t.src = URL.createObjectURL(img); t.style.display = "block"; } else t.style.display = "none";
};

// ---------- Quiz de perfil (0 llamadas extra: las respuestas viajan en la misma consulta) ----------
let quiz = null;            // respuestas finales: [{ pregunta, respuesta, etiquetas }]
let qPaso = 0, qResp = [];  // avance mientras se responde

// El enlace al quiz solo aparece si NO hay lista de deseos
const verLinkQuiz = () => { $("quizLink").hidden = Boolean($("wish").value.trim()); };
$("wish").oninput = verLinkQuiz; verLinkQuiz();

const drawQuizInfo = () => {
  $("quizInfo").hidden = !quiz;
  if (quiz) $("quizInfo").innerHTML = `<span>Usando tus ${quiz.length} respuestas del quiz</span><button type="button" class="btn chico" id="quitarQuiz">Quitar</button>`;
};
$("quizInfo").onclick = (e) => { if (e.target.id === "quitarQuiz") { quiz = null; drawQuizInfo(); } };

function drawQuiz() {
  const q = PREGUNTAS[qPaso];
  $("quiz").innerHTML = `<div class="q-top"><b>Pregunta ${qPaso + 1} de ${PREGUNTAS.length}</b><button type="button" class="btn chico" data-cerrar>Cerrar</button></div>
    <div class="barra"><span style="width:${(qPaso / PREGUNTAS.length) * 100}%"></span></div>
    <h3>${esc(q.q)}</h3>
    <div class="q-ops">${q.ops.map((o, i) => `<button type="button" data-op="${i}">${esc(o.t)}</button>`).join("")}</div>`;
  $("quiz").querySelector("[data-op]").focus();
}
$("quizLink").onclick = () => { qPaso = 0; qResp = []; $("quiz").hidden = false; drawQuiz(); };
$("quiz").onclick = (e) => {
  if (e.target.closest("[data-cerrar]")) { $("quiz").hidden = true; return; }
  const b = e.target.closest("[data-op]"); if (!b) return;
  const q = PREGUNTAS[qPaso], o = q.ops[+b.dataset.op];
  qResp.push({ pregunta: q.q, respuesta: o.t, etiquetas: o.g });
  qPaso++;
  if (qPaso < PREGUNTAS.length) return drawQuiz();
  // Terminó: el quiz reemplaza gustos y descripción, y se pide la recomendación al tiro
  quiz = qResp; $("quiz").hidden = true;
  tags = []; drawChips(); $("desc").value = "";
  [...$("presets").children].forEach((x) => x.classList.remove("sel"));
  drawQuizInfo(); $("f").requestSubmit();
};

// Cinta de 5 pasos
const setStep = (n) => [...$("steps").children].forEach((s, i) => { s.className = "step" + (i < n ? " done" : i === n ? " on" : ""); });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Los 3 modos posibles (se muestran siempre en pantalla) ----------
const MODOS = {
  "IA": { clase: "vivo", titulo: "IA en vivo", detalle: () => `Gemini (${modelo}) generó esta respuesta recién.` },
  "IA guardada": { clase: "guardada", titulo: "IA guardada", detalle: () => "Respuesta de IA pregenerada para este perfil de demostración (no se llamó a Gemini)." },
  "plan B": { clase: "planb", titulo: "Plan B sin IA", detalle: () => "Búsqueda por palabras clave en las etiquetas del catálogo (programación tradicional)." },
};

// Traduce el código de error del servidor a una frase entendible
const MOTIVOS = {
  sin_key: "el servidor no tiene API key de Gemini",
  key_invalida: "la API key de Gemini no es válida",
  limite_de_uso: "se alcanzó el límite de uso gratuito de Gemini",
  modelo_saturado: "Gemini está saturado en este momento (problema de Google, suele pasar solo)",
  tiempo_agotado: "Gemini tardó demasiado en responder",
  TimeoutError: "el servidor tardó demasiado en responder",
  respuesta_invalida: "Gemini respondió con un formato inesperado",
  modelo_no_existe: "el modelo configurado no está disponible",
  TypeError: "no hay conexión con el servidor",
};
const motivoDe = (er) => MOTIVOS[er.code] || MOTIVOS[er.name] || er.message || "error desconocido";

// ---------- ¿Hay IA en vivo? Le preguntamos al servidor ----------
let iaOn = false, modelo = "Gemini", motivoSinIA = "";
let cargaInicial = false; // la búsqueda automática al abrir la página no debe mover la pantalla
$("mode").textContent = "Conectando con la IA…";
fetch("/api/estado")
  .then((r) => r.json())
  .then((s) => { iaOn = s.iaDisponible; modelo = s.modelo; if (!iaOn) motivoSinIA = MOTIVOS.sin_key; })
  .catch(() => { iaOn = false; motivoSinIA = MOTIVOS.TypeError; })
  .finally(() => {
    $("mode").textContent = iaOn
      ? `IA en vivo disponible: las recomendaciones las genera Gemini (${modelo}).`
      : `Sin IA en vivo (${motivoSinIA}): los 6 perfiles de ejemplo usan respuestas de IA guardadas y un perfil nuevo usa el plan B.`;
    if (!iaOn) { cargaInicial = true; $("f").requestSubmit(); } // igual que el prototipo: sin IA, muestra el ejemplo al tiro
  });

// ---------- Plan B sin IA: coincidencia simple de palabras clave (programación tradicional) ----------
function offline(p) {
  const delQuiz = (p.quiz || []).flatMap((x) => x.etiquetas); // sin IA, el quiz solo aporta sus etiquetas fijas
  const words = norm([...p.tags, ...delQuiz, p.desc, p.wish].join(" ")).split(/[^a-z0-9]+/).filter((w) => w.length > 1);
  const recs = CAT.map((c) => {
    const hits = c.g.filter((g) => words.some((w) => w === g || (w.length > 3 && g.startsWith(w))));
    // "etiquetas" guarda qué palabras cruzó: lo usa el comparador para explicar la diferencia
    return { id: c.id, puntaje: Math.min(95, hits.length * 30), razon: hits.length ? "Coincide con: " + hits.join(", ") : "", alternativa_wishlist: false, etiquetas: hits };
  }).filter((r) => r.puntaje > 0).sort((a, b) => b.puntaje - a.puntaje).slice(0, 8);
  return { interpretacion: { resumen: "Sin IA: solo se buscaron palabras exactas en las etiquetas del catálogo. No entiende contexto ni fotos.", intereses: p.tags, evitar: [] }, recomendaciones: recs, tarjeta: "¡Feliz amigo secreto! Espero que te guste este regalo." };
}

// Convierte la foto a base64 para mandarla en el JSON
// 3 MB: en base64 crece ~33 % (≈4 MB) y Vercel acepta como máximo 4,5 MB por solicitud.
// Si la foto pesa más, no se envía y la IA recomienda solo con el texto.
const MAX_FOTO = 3 * 1024 * 1024;
const aBase64 = (archivo) => new Promise((ok, mal) => {
  const lector = new FileReader();
  lector.onload = () => ok(String(lector.result).split(",")[1]); // quitamos el "data:image/...;base64,"
  lector.onerror = mal;
  lector.readAsDataURL(archivo);
});

// ---------- IA: ahora le pregunta a nuestro servidor, que llama a Gemini ----------
async function askAI(p) {
  // El feedback viaja como ids; el servidor los convierte en nombres para el prompt
  const buenos = Object.entries(fb).filter(([, v]) => v > 0).map(([k]) => +k);
  const malos = Object.entries(fb).filter(([, v]) => v < 0).map(([k]) => +k);

  let imagen = null;
  if (p.img && p.img.size <= MAX_FOTO) imagen = { mimeType: p.img.type, base64: await aBase64(p.img) };

  const resp = await fetch("/api/recomendar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nombre: p.nombre, tags: p.tags, desc: p.desc, wish: p.wish, ppto: p.ppto, feedback: { buenos, malos }, imagen,
      quiz: (p.quiz || []).map(({ pregunta, respuesta }) => ({ pregunta, respuesta })), // a Gemini van las frases, no las etiquetas
    }),
    signal: AbortSignal.timeout(25000), // si el servidor no contesta en 25 s, usamos el respaldo
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const error = new Error(data.mensaje || "Error del servidor");
    error.code = data.error || "error";
    throw error;
  }
  return data; // { resultado, uso, costo }: uso y costo alimentan el panel de métricas
}

// ---------- Panel de métricas de la prueba de concepto (0 llamadas extra) ----------
// Se guarda en ESTE navegador (localStorage), no en el servidor.
let met = { busquedas: { "IA": 0, "IA guardada": 0, "plan B": 0 }, ultima: null };
try { met = { ...met, ...JSON.parse(localStorage.getItem("gm_metricas") || "{}") }; } catch (e) {}
const saveMet = () => { try { localStorage.setItem("gm_metricas", JSON.stringify(met)); } catch (e) {} };
const num = (n) => n.toLocaleString("es-CL");
const usd = (n) => "US$" + n.toLocaleString("es-CL", { maximumFractionDigits: 6 });

function drawMetricas() {
  const total = Object.values(met.busquedas).reduce((a, b) => a + b, 0);
  const votos = Object.values(fb).filter((v) => v !== 0);
  const sirve = votos.filter((v) => v > 0).length;
  const pct = votos.length ? Math.round((sirve / votos.length) * 100) + "%" : "—";
  const u = met.ultima;
  let tokens = "—", detalle = "", costo = "Aún no hay consultas.";
  let costoCorto = "—"; // número grande de la 4ª tarjeta (el detalle sigue en "costo")
  if (u && u.via === "IA" && u.uso) {
    const salida = u.uso.salida + u.uso.pensamiento; // el "pensamiento" se cobra como salida
    tokens = num(u.uso.entrada + salida);
    detalle = `${num(u.uso.entrada)} entrada · ${num(salida)} salida`;
    costo = u.costo
      ? `${usd(u.costo.usd)} ≈ $${u.costo.clp.toLocaleString("es-CL", { maximumFractionDigits: 2 })} CLP por búsqueda · 1.000 búsquedas ≈ ${clp(Math.round(u.costo.clp * 1000))}`
      : "Sin precio configurado para este modelo (config/precios.js).";
    if (u.costo) costoCorto = "$" + u.costo.clp.toLocaleString("es-CL", { maximumFractionDigits: 2 });
  } else if (u) {
    tokens = "0"; costoCorto = "$0"; costo = `Última búsqueda: ${MODOS[u.via].titulo}. No se llamó a Gemini, costo $0.`;
  }
  $("metricas").innerHTML = `<h3 class="titulo-seccion">Métricas de la prueba de concepto</h3>
    <div class="kpis">
      <article class="tarjeta kpi"><span>Búsquedas</span><b>${num(total)}</b><span>${met.busquedas["IA"]} en vivo · ${met.busquedas["IA guardada"]} guardadas · ${met.busquedas["plan B"]} plan B</span></article>
      <article class="tarjeta kpi"><span>% «Me sirve»</span><b class="destacado">${pct}</b><span>${sirve} de ${votos.length} votos</span></article>
      <article class="tarjeta kpi"><span>Tokens última consulta</span><b class="mono">${tokens}</b><span>${detalle || "entrada + salida"}</span></article>
      <article class="tarjeta kpi"><span>Costo última consulta</span><b class="mono">${costoCorto}</b><span>CLP, con precio pagado de Gemini</span></article>
    </div>
    <p class="ayuda">Costo estimado (precio pagado de Gemini): ${esc(costo)} Con la cuota gratuita de AI Studio, hoy el costo real es $0.</p>`;
}
drawMetricas();

// ---------- Programación tradicional: filtro por presupuesto y mejor combinación (fuerza bruta) ----------
function combinar(recs, ppto) {
  const ok = recs.filter((r) => byId[r.id].p <= ppto).slice(0, 9);
  let best = { s: -1, items: [] };
  const n = ok.length;
  for (let m = 1; m < (1 << n); m++) { // prueba todas las combinaciones posibles
    const it = ok.filter((_, i) => m & (1 << i)); if (it.length > 3) continue;
    const tot = it.reduce((a, r) => a + byId[r.id].p, 0); if (tot > ppto) continue;
    const s = it.reduce((a, r) => a + r.puntaje, 0) / it.length + 4 * it.length + tot / ppto * 10;
    if (s > best.s) best = { s, items: it, tot };
  }
  return best;
}

// ---------- Flujo principal: input → IA → filtro → output ----------
$("f").onsubmit = async (e) => {
  e.preventDefault(); $("err").textContent = ""; const go = $("go"); go.disabled = true; go.textContent = "Pensando…";
  // Diseño apilado: los resultados están bajo el formulario, así que bajamos a verlos
  if (cargaInicial) cargaInicial = false; else $("resultados").scrollIntoView({ behavior: "smooth", block: "start" });
  const p = { nombre: $("nombre").value.trim(), tags: [...tags], desc: $("desc").value.trim(), wish: $("wish").value.trim(), ppto: +$("ppto").value, img, quiz };
  let r, via = "IA", motivo = iaOn ? "" : motivoSinIA; // motivo = por qué NO se usó la IA en vivo
  let datosIA = null; // tokens y costo de la consulta en vivo (si la hubo)
  try {
    setStep(0); await wait(350); setStep(1);
    if (iaOn) {
      try {
        datosIA = await askAI(p);
        r = datosIA.resultado;
        $("mode").textContent = `IA en vivo disponible: las recomendaciones las genera Gemini (${modelo}).`;
      }
      catch (er) {
        via = "plan B"; motivo = motivoDe(er);
        $("err").textContent = "La IA en vivo no respondió (" + motivo + "). Uso la respuesta guardada o el plan B.";
        $("mode").textContent = `La IA en vivo falló en la última búsqueda (${motivo}). Se volverá a intentar en la próxima.`;
      }
    }
    if (!r) {
      const pre = PRESETS.find((x) => x.key === keyOf(p));
      if (pre) { via = "IA guardada"; r = pre.r; await wait(900); }
      else { via = "plan B"; r = offline(p); if (!iaOn) $("err").textContent = "Perfil nuevo: sin conexión a la IA se muestra el plan B. Elige un perfil de demostración para ver la IA."; }
    }
    setStep(2); await wait(450);
    const recs = (r.recomendaciones || []).filter((x) => byId[x.id]).map((x) => ({ ...x, puntaje: Math.max(0, Math.min(100, +x.puntaje || 0)) })).sort((a, b) => b.puntaje - a.puntaje);
    setStep(3); await wait(450);
    const dentro = recs.filter((x) => byId[x.id].p <= p.ppto), fuera = recs.filter((x) => byId[x.id].p > p.ppto);
    const combo = combinar(dentro, p.ppto);
    setStep(4); await wait(300);
    render(p, r, dentro, fuera, combo, via, motivo); setStep(5);
    // Quiz + IA: los intereses que dedujo Gemini pasan a ser los gustos del formulario (se pueden editar)
    if (p.quiz && via !== "plan B" && r.interpretacion?.intereses?.length && !tags.length) {
      tags = r.interpretacion.intereses.slice(0, 6); drawChips();
    }
    // Métricas: contamos la búsqueda según el modo y guardamos tokens/costo de la última
    met.busquedas[via]++;
    met.ultima = { via, uso: datosIA && datosIA.uso, costo: datosIA && datosIA.costo };
    saveMet(); drawMetricas();
  } catch (er) { $("err").textContent = "Algo falló: " + esc(er && er.message || er); }
  go.disabled = false; go.textContent = "Recomendar regalos";
};

// Texto del botón "¿Por qué este regalo?" según de dónde viene la respuesta (0 llamadas extra)
function porQue(x, r, via) {
  if (x.por_que) return x.por_que; // IA en vivo: explicación escrita por Gemini en la misma respuesta
  if (via === "plan B") return x.etiquetas && x.etiquetas.length
    ? `Sin IA no hay explicación: solo coincidió con las etiquetas «${x.etiquetas.join("», «")}».`
    : "Sin IA no hay explicación: solo cruzó palabras.";
  // IA guardada: no inventamos texto; mostramos lo que la IA sí dejó guardado
  const intereses = ((r.interpretacion || {}).intereses || []).join(", ");
  return `${x.razon || ""}${intereses ? ` (intereses que la IA detectó: ${intereses})` : ""}.`;
}

// Tarjeta de producto (diseño Stitch). En vez de foto va el ícono de la categoría.
function giftRow(x, extra, r, via) {
  const c = byId[x.id]; const f = fb[c.id] || 0;
  return `<article class="tarjeta gift">
  <div>
    <div class="gift-visual">${iconFor(c)}<span class="pildora num"><span class="punto"></span>afinidad ${x.puntaje}%</span></div>
    <div class="gift-cuerpo">
      <div class="gift-cab">
        <div><span class="tienda">${esc(c.t)}${extra || ""}</span><h3>${esc(c.n)}${x.alternativa_wishlist ? '<span class="badge">Alternativa económica</span>' : ""}</h3></div>
        <span class="price">${clp(c.p)}</span>
      </div>
      <p>${esc(x.razon || "")}</p>
      <details class="porque"><summary>¿Por qué este regalo?</summary><p>${esc(porQue(x, r, via))}</p></details>
    </div>
  </div>
  <footer class="gift-pie"><div class="fb" data-id="${c.id}"><button type="button" data-v="1" class="${f > 0 ? "sel" : ""}">${PULGAR}Me sirve</button><button type="button" data-v="-1" class="${f < 0 ? "sel" : ""}">${PULGAR.replace("<svg", '<svg style="transform:rotate(180deg)"')}No me sirve</button></div></footer>
</article>`;
}

function render(p, r, dentro, fuera, combo, via, motivo) {
  const it = r.interpretacion || {};
  const quien = via === "IA" ? "la IA (Gemini en vivo)" : via === "IA guardada" ? "la IA (respuesta guardada)" : "el plan B (sin IA)";
  // Etiqueta de modo: siempre visible arriba de los resultados
  const m = MODOS[via];
  let h = `<div class="modo-badge ${m.clase}" role="status"><span class="dot"></span><b>Modo: ${m.titulo}</b><span>${esc(m.detalle())}</span>${via !== "IA" && motivo ? `<span class="motivo">Sin IA en vivo porque ${esc(motivo)}.</span>` : ""}</div>`;
  const titulo = p.quiz ? `Perfil de gustos que armó ${quien} con tu quiz` : `Lo que entendió ${quien}`;
  // "Qué entendió la IA": hasta 3 columnas, solo con los datos que vienen en la respuesta
  h += `<div class="tarjeta entendio"><div><span class="rotulo">${titulo}</span><p>${esc(it.resumen || "")}</p></div>`;
  if (it.intereses && it.intereses.length) h += `<div><span class="rotulo">Intereses detectados</span><div class="senales">${it.intereses.map((i) => `<span>${esc(i)}</span>`).join("")}</div></div>`;
  if (it.wishlist_detectado || (it.evitar && it.evitar.length)) {
    h += `<div>${it.wishlist_detectado ? `<span class="rotulo">Wishlist / foto</span><p>${esc(it.wishlist_detectado)}</p>` : ""}${it.evitar && it.evitar.length ? `<span class="rotulo">Evitar</span><p>${esc(it.evitar.join(", "))}</p>` : ""}</div>`;
  }
  h += `</div>`;
  // Combinación sugerida: bloque destacado, antes de las opciones individuales (como en Stitch)
  if (combo.items.length) h += `<section class="tarjeta combo" aria-label="Combinación sugerida"><div class="combo-texto"><span class="sobretitulo"><span class="punto"></span>Combinación sugerida</span><h3>${esc(combo.items.map((x) => byId[x.id].n).join(" + "))}</h3></div>
    <div class="combo-total"><span class="tot num">${clp(combo.tot)} CLP</span><span class="ok num">Dentro del presupuesto de ${clp(p.ppto)} · quedan ${clp(p.ppto - combo.tot)}</span></div></section>`;
  h += `<section><h3 class="titulo-seccion">Opciones individuales del catálogo</h3>${dentro.length ? `<div class="grid-regalos">${dentro.map((x) => giftRow(x, "", r, via)).join("")}</div>` : `<div class="vacio" style="margin-top:16px">No hay productos dentro de ${clp(p.ppto)} que calcen. Prueba subir el presupuesto.</div>`}</section>`;
  if (fuera.length) h += `<details class="desplegable"><summary>Descartados por presupuesto (${fuera.length})</summary><div class="grid-regalos">${fuera.map((x) => giftRow(x, " · supera el presupuesto", r, via)).join("")}</div></details>`;
  if (r.tarjeta) h += `<section><h3 class="titulo-seccion">Tarjeta generada</h3><div class="tarjeta tarjeta-regalo"><div class="franja"></div><div class="dentro"><div class="cab"><span>Amigo secreto</span><span class="punto"></span></div><p>${esc(r.tarjeta)}</p></div></div></section>`;
  h += comparador(p, r, via);
  h += `<details class="desplegable"><summary>Ver respuesta técnica de ${quien} (JSON)</summary><pre>${esc(JSON.stringify(r, null, 2))}</pre></details>`;
  $("out").innerHTML = h;
}

// ---------- Pregunta anónima (1 llamada a Gemini por clic) ----------
// Plan B sin IA: 3 preguntas fijas que sirven para cualquier persona
const PREGUNTAS_FIJAS = [
  "¿Qué es lo último que te compraste porque sí y te encantó?",
  "Si tuvieras un día libre sin nada que hacer, ¿cómo lo pasarías?",
  "¿Qué serie, juego o hobby te tiene enganchado últimamente?",
];

$("anonBtn").onclick = async () => {
  const btn = $("anonBtn"); btn.disabled = true; btn.textContent = "Pensando…"; // desactivado = no hay doble clic ni reintentos
  const p = { nombre: $("nombre").value.trim(), tags: [...tags], desc: $("desc").value.trim(), ppto: +$("ppto").value };
  let preguntas = PREGUNTAS_FIJAS, via = "plan B", motivo = iaOn ? "" : motivoSinIA;
  if (iaOn) {
    try {
      const resp = await fetch("/api/pregunta-anonima", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(p), signal: AbortSignal.timeout(25000),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) { const er = new Error(data.mensaje); er.code = data.error; throw er; }
      preguntas = data.preguntas; via = "IA";
      met.ultima = { via, uso: data.uso, costo: data.costo }; saveMet(); drawMetricas(); // cuenta en tokens/costo
    } catch (er) { motivo = motivoDe(er); }
  }
  const m = MODOS[via];
  $("anonOut").innerHTML = `<div class="modo-badge ${m.clase}"><span class="dot"></span><b>${m.titulo}</b>
    <span>${via === "IA" ? "Gemini redactó estas preguntas para este perfil." : "Preguntas genéricas fijas (sin IA)."}</span>
    ${via !== "IA" && motivo ? `<span class="motivo">Sin IA en vivo porque ${esc(motivo)}.</span>` : ""}</div>
    <ol>${preguntas.map((q) => `<li>${esc(q)} <button type="button" data-copiar="${esc(q)}">Copiar</button></li>`).join("")}</ol>`;
  btn.disabled = false; btn.textContent = "Generar otras preguntas";
};
$("anonOut").onclick = async (e) => {
  const b = e.target.closest("[data-copiar]"); if (!b) return;
  try { await navigator.clipboard.writeText(b.dataset.copiar); b.textContent = "¡Copiada!"; }
  catch { b.textContent = "Selecciónala y cópiala a mano"; }
};

// ---------- Comparador "Con IA vs Sin IA" (0 llamadas extra a Gemini) ----------
// Con el MISMO perfil, corre el plan B por palabras clave y lo pone al lado de la respuesta de la IA.
// La frase de diferencia la arma este código (no la IA), comparando ambas listas.
function comparador(p, r, via) {
  if (via === "plan B") {
    return `<section class="comparador" id="comparador"><h3 class="titulo-seccion">Con IA vs Sin IA</h3><p class="tarjeta diferencia">Este resultado ya es el plan B, así que no hay nada que comparar. Elige un perfil de demostración (o conecta la IA) para ver la diferencia.</p></section>`;
  }
  const dentro = (recs) => recs.filter((x) => byId[x.id] && byId[x.id].p <= p.ppto).sort((a, b) => b.puntaje - a.puntaje).slice(0, 5);
  const conIA = dentro(r.recomendaciones || []);
  const sinIA = dentro(offline(p).recomendaciones);

  const idsIA = new Set(conIA.map((x) => x.id)), idsB = new Set(sinIA.map((x) => x.id));
  const soloIA = conIA.filter((x) => !idsB.has(x.id));   // regalos que solo encontró la IA
  const soloB = sinIA.filter((x) => !idsIA.has(x.id));    // regalos que solo sugirió el plan B

  // Intereses que la IA dedujo y que NO estaban escritos en el formulario
  // (comparamos el inicio de cada palabra para que "dibuja" y "dibujo" cuenten como lo mismo)
  const palabrasDe = (s) => norm(s).split(/[^a-z0-9]+/).filter((w) => w.length > 1);
  const escritas = palabrasDe([...p.tags, p.desc, p.wish, ...(p.quiz || []).map((x) => x.respuesta)].join(" "));
  const inferidos = ((r.interpretacion || {}).intereses || []).filter((i) =>
    !palabrasDe(i).some((w) => escritas.some((e) => e.startsWith(w.slice(0, 5)))));

  // Armamos la frase pedazo a pedazo
  let frase = "La IA entendió el contexto";
  frase += inferidos.length ? ` (dedujo cosas que no escribiste: ${inferidos.slice(0, 3).join(", ")})` : "";
  frase += soloIA.length
    ? ` y encontró ${soloIA.length === 1 ? "un regalo" : soloIA.length + " regalos"} que el plan B no vio: «${byId[soloIA[0].id].n}» (${primeraMin(soloIA[0].razon || "calza con el perfil")}).`
    : `; esta vez ambos coinciden en los regalos, pero la IA los ordena por afinidad y explica cada uno.`;
  const palabras = [...new Set(sinIA.flatMap((x) => x.etiquetas || []))];
  frase += soloB.length
    ? ` El plan B sugirió «${byId[soloB[0].id].n}» solo porque tiene la palabra «${(soloB[0].etiquetas || [])[0]}».`
    : palabras.length ? ` El plan B solo cruzó palabras exactas: ${palabras.join(", ")}.` : " El plan B no encontró ninguna palabra que coincida.";

  // Cada regalo como fila: nombre y razón a la izquierda; precio (y afinidad, solo con IA) a la derecha
  const lista = (recs, conAfinidad) => recs.length
    ? `<ol class="items">${recs.map((x) => `<li><span class="nom"><b>${esc(byId[x.id].n)}</b><span>${esc(x.razon || "")}</span></span><span class="val">${clp(byId[x.id].p)}${conAfinidad ? `<span>${x.puntaje}% afinidad</span>` : ""}</span></li>`).join("")}</ol>`
    : `<p class="ayuda">Sin resultados dentro del presupuesto.</p>`;

  return `<section class="comparador" id="comparador"><div><h3 class="titulo-seccion">Con IA vs Sin IA (mismo perfil)</h3>
    <p class="ayuda">El mismo perfil y presupuesto, buscado con IA y con palabras clave.</p></div>
    <div class="cols">
      <article class="tarjeta col ia"><div class="franja berry"></div><div class="col-dentro">
        <div class="col-cab"><div><h4>Con IA</h4><span class="ayuda">Entiende el contexto y ordena por afinidad</span></div><span class="pildora berry"><span class="punto"></span>${via === "IA" ? "Gemini en vivo" : "Respuesta guardada"}</span></div>
        ${lista(conIA, true)}</div></article>
      <article class="tarjeta col sin"><div class="franja gris"></div><div class="col-dentro">
        <div class="col-cab"><div><h4>Sin IA</h4><span class="ayuda">Solo cruza palabras exactas del catálogo</span></div><span class="pildora gris">Palabras clave</span></div>
        ${lista(sinIA, false)}</div></article>
    </div>
    <p class="tarjeta diferencia"><b>La diferencia:</b> ${esc(frase)}</p></section>`;
}

// Feedback "Me sirve / No me sirve": se guarda en el navegador y viaja a la IA en la próxima búsqueda
$("out").onclick = (e) => {
  const b = e.target.closest(".fb button"); if (!b) return;
  const id = b.parentElement.dataset.id, v = +b.dataset.v;
  fb[id] = fb[id] === v ? 0 : v; saveFb();
  [...b.parentElement.children].forEach((x) => x.classList.toggle("sel", +x.dataset.v === fb[id]));
  drawMetricas(); // actualiza el % de «Me sirve»
};
