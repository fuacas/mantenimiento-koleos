// Interfaz de la app.
let datos = cargarDatos();
let editandoId = null;

const $ = s => document.querySelector(s);
const fmtKm = n => n.toLocaleString("es-CO") + " km";
const fmtCop = n => n ? "$ " + n.toLocaleString("es-CO") : "";
const fmtFecha = iso => {
  const [a, m, d] = iso.split("-");
  return d + "/" + m + "/" + a;
};
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// ---- Navegación ----
document.querySelectorAll(".pestanas button").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll(".pestanas button").forEach(x => x.classList.toggle("activa", x === b));
  document.querySelectorAll(".vista").forEach(v => v.classList.toggle("activa", v.id === "v-" + b.dataset.vista));
  window.scrollTo(0, 0);
}));

function guardarYPintar() {
  guardarDatos(datos);
  pintarTodo();
}

// ---- Inicio ----
function pintarInicio() {
  const km = kmVigente(datos);
  $("#km-actual").value = km ? km.toLocaleString("es-CO") : "";
  const est = calcularEstado(datos);
  const venc = est.filter(e => e.estado === "vencido");
  const prox = est.filter(e => e.estado === "proximo");
  $("#resumen").innerHTML = `
    <div class="cifras">
      <div class="cifra rojo"><b>${venc.length}</b><span>Vencidos</span></div>
      <div class="cifra ambar"><b>${prox.length}</b><span>Próximos</span></div>
      <div class="cifra verde"><b>${est.length - venc.length - prox.length}</b><span>Al día</span></div>
    </div>`;
  const orden = { vencido: 0, proximo: 1, ok: 2 };
  est.sort((a, b) => orden[a.estado] - orden[b.estado] || a.faltanKm - b.faltanKm);
  $("#lista-pendientes").innerHTML = est.map(e => {
    const p = e.item;
    const ult = e.ultimo ? `Último: <b>${fmtKm(e.ultimo.km)}</b> · <b>${fmtFecha(e.ultimo.fecha)}</b>` : "Nunca registrado";
    let falta = e.faltanKm > 0 ? `faltan ${fmtKm(e.faltanKm)}` : `pasado por ${fmtKm(-e.faltanKm)}`;
    if (e.proxFecha) falta += ` · o antes del ${fmtFecha(e.proxFecha)}`;
    const cuando = e.ultimo || e.faltanKm > 0
      ? `Próximo a los ${fmtKm(e.proxKm)} (${falta})`
      : "No hay registro de que se haya hecho. Si ya se hizo, regístrelo para calcular el próximo.";
    const etiqueta = { vencido: "Vencido", proximo: "Próximo", ok: "Al día" }[e.estado];
    return `<div class="item con-ico ${e.estado}">
      <span class="item-ico" aria-hidden="true">${ICONOS[p.id] || "🔧"}</span>
      <div class="item-cuerpo">
      <div class="fila entre"><strong>${esc(p.accion)}: ${esc(p.nombre)}</strong><span class="chip ${e.estado}">${etiqueta}</span></div>
      <div class="meta">Cada ${fmtKm(p.km)}${p.meses ? " o " + p.meses + " meses" : ""} · ${cuando}</div>
      <div class="ultimo${e.ultimo ? "" : " nunca"}">${ult}</div>
      <div class="fila envolver">${botonCalendario(`Koleos: ${p.accion.toLowerCase()} ${p.nombre}`, fechaRecordatorioItem(e),
        `${p.accion}: ${p.nombre}. Toca a los ${fmtKm(e.proxKm)} (fecha estimada).`)}</div>
      </div>
    </div>`;
  }).join("");
}

$("#btn-guardar-km").addEventListener("click", () => {
  const v = numero($("#km-actual").value.replace(/\D/g, ""));
  datos.ajustes.kmActual = v;
  guardarYPintar();
  avisar("Kilometraje actualizado");
});

// ---- Historial ----
function pintarHistorial() {
  const q = $("#buscar").value.trim().toLowerCase();
  const regs = datos.registros
    .filter(r => !q || [r.tipo, r.arreglo, r.taller, r.notas, r.fecha].join(" ").toLowerCase().includes(q))
    .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.km - a.km);
  if (!regs.length) {
    $("#lista-historial").innerHTML = `<p class="vacio">${datos.registros.length ? "Nada coincide con la búsqueda." : "Aún no hay mantenimientos registrados. Toque “+ Registrar”."}</p>`;
    return;
  }
  const total = regs.reduce((s, r) => s + r.costo, 0);
  $("#lista-historial").innerHTML = `<p class="meta">${regs.length} registro(s) · Total: ${fmtCop(total) || "$ 0"}</p>` +
    regs.map(r => `<div class="item">
      <div class="fila entre"><strong>${esc(r.tipo)}</strong><span>${fmtCop(r.costo)}</span></div>
      <div class="meta">${fmtFecha(r.fecha)} · ${fmtKm(r.km)}${r.taller ? " · " + esc(r.taller) : ""}</div>
      ${r.arreglo ? `<div>Arreglo: ${esc(r.arreglo)}</div>` : ""}
      ${r.items.length ? `<div class="meta">Cubrió: ${r.items.map(id => esc((PLAN.find(p => p.id === id) || {}).nombre || id)).join("; ")}</div>` : ""}
      ${r.notas ? `<div class="notas">${esc(r.notas)}</div>` : ""}
      <div class="fila fin">
        <button class="btn sec chico" data-editar="${esc(r.id)}">Editar</button>
        <button class="btn peligro chico" data-borrar="${esc(r.id)}">Borrar</button>
      </div>
    </div>`).join("");
}

$("#buscar").addEventListener("input", pintarHistorial);
$("#lista-historial").addEventListener("click", ev => {
  const ed = ev.target.dataset.editar, bo = ev.target.dataset.borrar;
  if (ed) abrirFormulario(datos.registros.find(r => r.id === ed));
  if (bo) {
    const r = datos.registros.find(x => x.id === bo);
    if (r && confirm(`¿Borrar "${r.tipo}" del ${fmtFecha(r.fecha)}? No se puede deshacer.`)) {
      datos.registros = datos.registros.filter(x => x.id !== bo);
      guardarYPintar();
    }
  }
});

// ---- Formulario ----
const form = $("#form");
form.tipo.innerHTML = TIPOS_MANTENIMIENTO.map(t => `<option>${esc(t)}</option>`).join("");
$("#arreglos").innerHTML = TIPOS_ARREGLO.map(t => `<option value="${esc(t)}">`).join("");

function pintarItemsForm(marcados) {
  $("#form-items").innerHTML = PLAN.filter(p => !p.solo4x4 || datos.ajustes.es4x4).map(p =>
    `<label class="check"><input type="checkbox" value="${p.id}" ${marcados.includes(p.id) ? "checked" : ""}> ${esc(p.accion)}: ${esc(p.nombre)}</label>`
  ).join("");
}

function abrirFormulario(r) {
  editandoId = r ? r.id : null;
  $("#form-titulo").textContent = r ? "Editar mantenimiento" : "Registrar mantenimiento";
  form.fecha.value = r ? r.fecha : hoyISO();
  form.km.value = r ? r.km : (kmVigente(datos) || "");
  form.tipo.value = r ? (TIPOS_MANTENIMIENTO.includes(r.tipo) ? r.tipo : "Otro") : TIPOS_MANTENIMIENTO[0];
  form.arreglo.value = r ? r.arreglo : "";
  form.costo.value = r && r.costo ? r.costo : "";
  form.taller.value = r ? r.taller : "";
  form.notas.value = r ? r.notas : "";
  $("#talleres").innerHTML = [...new Set(datos.registros.map(x => x.taller).filter(Boolean))].map(t => `<option value="${esc(t)}">`).join("");
  pintarItemsForm(r ? r.items : (TIPO_A_ITEMS[form.tipo.value] || []));
  $("#dlg").showModal();
}

form.tipo.addEventListener("change", () => pintarItemsForm(TIPO_A_ITEMS[form.tipo.value] || []));
$("#btn-nuevo").addEventListener("click", () => abrirFormulario(null));
$("#btn-cancelar").addEventListener("click", () => $("#dlg").close());

form.addEventListener("submit", ev => {
  ev.preventDefault();
  const reg = normalizar({ registros: [{
    id: editandoId || nuevoId(),
    fecha: form.fecha.value,
    km: form.km.value,
    tipo: form.tipo.value,
    arreglo: form.arreglo.value.trim(),
    items: [...$("#form-items").querySelectorAll("input:checked")].map(i => i.value),
    costo: form.costo.value,
    taller: form.taller.value.trim(),
    notas: form.notas.value.trim()
  }] }).registros[0];
  if (editandoId) datos.registros = datos.registros.map(r => r.id === editandoId ? reg : r);
  else datos.registros.push(reg);
  $("#dlg").close();
  guardarYPintar();
  avisar("Mantenimiento guardado");
});

// ---- Plan ----
function lineaItem(p) {
  const conf = { alta: "fuentes coinciden", media: "fuente parcial", baja: "sin fuente específica" }[p.confianza];
  const fuentes = p.fuentes.map(f => FUENTES[f].url
    ? `<a href="${FUENTES[f].url}" target="_blank" rel="noopener">${esc(FUENTES[f].nombre)}</a>`
    : esc(FUENTES[f].nombre)).join("<br>");
  return `<div class="item">
    <div class="fila entre"><strong>${esc(p.accion)}: ${esc(p.nombre)}</strong><span class="chip conf-${p.confianza}">${conf}</span></div>
    <div class="meta">Cada ${fmtKm(p.km)}${p.meses ? " o " + p.meses + " meses" : ""}${p.solo4x4 ? " · solo 4x4" : ""}</div>
    <details><summary>Fuente</summary><div class="meta">${fuentes}</div></details>
  </div>`;
}

function pintarPlan() {
  const sel = $("#hito");
  const actual = kmVigente(datos);
  if (!sel.options.length) {
    for (let k = 10000; k <= 200000; k += 10000) sel.add(new Option(fmtKm(k), k));
  }
  if (!sel.dataset.tocado) {
    sel.value = String(Math.min(200000, Math.max(10000, Math.ceil((actual + 1) / 10000) * 10000)));
  }
  const km = Number(sel.value);
  const items = itemsDelHito(km, datos.ajustes.es4x4);
  const extra = items.filter(p => p.km > 10000);
  $("#detalle-hito").innerHTML = `<div class="tarjeta">
    <p><strong>A los ${fmtKm(km)}:</strong> el mantenimiento básico de 10.000 km${extra.length ? ` <strong>más ${extra.length} trabajo(s) adicional(es)</strong>` : " (sin adicionales)"}.</p>
    ${items.map(lineaItem).join("")}</div>`;
  $("#plan-completo").innerHTML = Object.entries(GRUPOS).map(([g, titulo]) =>
    `<h3>${esc(titulo)}</h3>` + PLAN.filter(p => p.grupo === g && (!p.solo4x4 || datos.ajustes.es4x4)).map(lineaItem).join("")
  ).join("");
}
$("#hito").addEventListener("change", e => { e.target.dataset.tocado = "1"; pintarPlan(); });

// ---- Ajustes ----
function pintarAjustes() {
  $("#es4x4").checked = datos.ajustes.es4x4;
  $("#aviso-km").value = datos.ajustes.aviso;
  $("#dias-antes").value = datos.ajustes.diasAntes;
  $("#lista-fuentes").innerHTML = Object.values(FUENTES).map(f =>
    `<li>${f.url ? `<a href="${f.url}" target="_blank" rel="noopener">${esc(f.nombre)}</a>` : esc(f.nombre)}</li>`).join("");
}
$("#es4x4").addEventListener("change", e => { datos.ajustes.es4x4 = e.target.checked; guardarYPintar(); });
$("#aviso-km").addEventListener("change", e => { datos.ajustes.aviso = numero(e.target.value) || 1500; guardarYPintar(); });
$("#dias-antes").addEventListener("change", e => { datos.ajustes.diasAntes = Math.min(60, numero(e.target.value)); guardarYPintar(); });
$("#btn-exportar").addEventListener("click", () => exportarDatos(datos));
$("#archivo").addEventListener("change", async e => {
  const f = e.target.files[0];
  e.target.value = "";
  if (!f) return;
  try {
    reemplazarCon(await leerArchivo(f));
  } catch (err) {
    alert("No se pudo leer el archivo: " + err.message);
  }
});

function reemplazarCon(nuevos) {
  if (confirm(`El respaldo tiene ${nuevos.registros.length} mantenimiento(s) registrados. Esto REEMPLAZA todo lo que hay en este dispositivo (${datos.registros.length} registro(s)). ¿Continuar?`)) {
    datos = nuevos;
    guardarYPintar();
    avisar("Respaldo cargado");
    return true;
  }
  return false;
}

// Respaldo como texto: para pasarlo por correo o WhatsApp copiando y pegando.
$("#btn-copiar").addEventListener("click", async () => {
  const txt = JSON.stringify(datos);
  const caja = $("#texto-respaldo");
  caja.value = txt;
  try {
    await navigator.clipboard.writeText(txt);
    avisar("Respaldo copiado. Péguelo en un correo o chat.");
  } catch (e) {
    caja.focus();
    caja.select();
    alert("No se pudo copiar solo. El texto quedó seleccionado en el cuadro: cópielo manualmente.");
  }
});
$("#btn-pegar").addEventListener("click", () => {
  const txt = $("#texto-respaldo").value.trim().replace(/[\u201C\u201D]/g, '"').replace(/[\r\n]+/g, "");
  if (!txt) { alert("Primero pegue en el cuadro el texto del respaldo."); return; }
  try {
    const d = JSON.parse(txt.slice(txt.indexOf("{"), txt.lastIndexOf("}") + 1));
    if (!d || !Array.isArray(d.registros)) throw new Error("ese texto no es un respaldo de esta app.");
    if (reemplazarCon(normalizar(d))) $("#texto-respaldo").value = "";
  } catch (err) {
    alert("No se pudo leer el texto: " + (err.message.startsWith("ese") ? err.message : "copie el texto completo, desde la primera { hasta la última }."));
  }
});

// ---- Utilidades ----
function avisar(msg) {
  let t = $("#toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add("ver");
  clearTimeout(avisar.t);
  avisar.t = setTimeout(() => t.classList.remove("ver"), 2200);
}

function pintarTodo() {
  pintarInicio();
  pintarResumenDocumentos();
  pintarDocumentos();
  pintarBateria();
  pintarHistorial();
  pintarPlan();
  pintarAjustes();
}
iniciarDocumentos();
iniciarBateria();
pintarTodo();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js").catch(console.error);
}

// Fondo aurora: cada capa se mueve a distinta velocidad al desplazarse (parallax).
(function parallax() {
  const capas = [...document.querySelectorAll(".aurora .capa")];
  if (!capas.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let pendiente = false;
  addEventListener("scroll", () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      capas.forEach(c => { c.style.transform = `translate3d(0, ${(-y * Number(c.dataset.vel)).toFixed(1)}px, 0)`; });
      pendiente = false;
    });
  }, { passive: true });
})();
