// Documentos y pagos obligatorios del vehículo en Colombia: SOAT, revisión
// técnico-mecánica (RTM) e impuesto vehicular.
const DOCUMENTOS = [
  {
    id: "soat", nombre: "SOAT", corto: "SOAT",
    etiquetaFecha: "Fecha en que vence el SOAT actual",
    accion: "Ya renové el SOAT", evento: "Renovar el SOAT del Koleos",
    info: "Seguro obligatorio. Dura 1 año desde la fecha de inicio que aparece en la póliza. " +
      "Renuévelo antes de que venza: circular sin SOAT vigente tiene multa e inmovilización del vehículo."
  },
  {
    id: "rtm", nombre: "Revisión técnico-mecánica", corto: "Técnico-mecánica",
    etiquetaFecha: "Fecha en que vence el certificado actual",
    accion: "Ya hice la revisión", evento: "Revisión técnico-mecánica del Koleos",
    info: "Los carros particulares la hacen por primera vez a los 5 años de matriculados y desde ahí cada año " +
      "(Decreto Ley 019 de 2012, art. 202). Su Koleos ya pasó los 5 años, así que es anual. " +
      "La fecha exacta está en el certificado o en el RUNT (runt.gov.co, consulta por placa)."
  },
  {
    id: "impuesto", nombre: "Impuesto vehicular", corto: "Impuesto",
    etiquetaFecha: "Fecha límite de pago de este año",
    accion: "Ya pagué el impuesto", evento: "Pagar el impuesto vehicular del Koleos",
    info: "Se paga una vez al año. Cada departamento fija sus fechas límite y descuentos por pronto pago, " +
      "y pueden cambiar cada año: confírmelas en la página de la Secretaría de Hacienda de su departamento " +
      "y actualice la fecha aquí cuando las publiquen."
  }
];

const AVISO_DIAS = 30;

function diasHasta(iso) {
  return Math.round((new Date(iso) - new Date(hoyISO())) / 86400000);
}

function sumarUnAno(iso) {
  const [a, m, d] = iso.split("-").map(Number);
  const f = new Date(Date.UTC(a + 1, m - 1, d));
  if (f.getUTCMonth() !== m - 1) f.setUTCDate(0); // 29 de febrero -> 28
  return f.toISOString().slice(0, 10);
}

function estadoDocumento(doc) {
  if (!doc.vence) return { estado: "sinfecha", dias: null };
  const dias = diasHasta(doc.vence);
  return { estado: dias < 0 ? "vencido" : dias <= AVISO_DIAS ? "proximo" : "ok", dias };
}

function textoDias(dias) {
  if (dias === null) return "Sin fecha registrada";
  if (dias < 0) return `Venció hace ${-dias} día(s)`;
  if (dias === 0) return "Vence HOY";
  return `Faltan ${dias} día(s)`;
}

// ---- Vista "Documentos" ----
function pintarDocumentos() {
  $("#lista-documentos").innerHTML = DOCUMENTOS.map(def => {
    const doc = datos.documentos[def.id];
    const e = estadoDocumento(doc);
    const etiqueta = { vencido: "Vencido", proximo: "Próximo", ok: "Al día", sinfecha: "Sin fecha" }[e.estado];
    const pagos = doc.pagos.slice().sort((a, b) => b.fecha.localeCompare(a.fecha));
    return `<div class="item ${e.estado === "sinfecha" ? "" : e.estado}">
      <div class="fila entre"><strong>${esc(def.nombre)}</strong><span class="chip ${e.estado === "sinfecha" ? "conf-baja" : e.estado}">${etiqueta}</span></div>
      <div class="meta">${doc.vence ? "Vence: " + fmtFecha(doc.vence) + " · " : ""}${textoDias(e.dias)}</div>
      <div class="fila envolver">${botonCalendario(def.evento, doc.vence, def.nombre + ": vence o es la fecha límite el " + (doc.vence ? fmtFecha(doc.vence) : ""))}</div>
      <label>${esc(def.etiquetaFecha)}
        <input type="date" data-doc-fecha="${def.id}" value="${doc.vence}">
      </label>
      <details><summary>¿Qué es y cada cuánto?</summary><p class="meta">${esc(def.info)}</p></details>
      <details class="pago"><summary class="btn sec chico">${esc(def.accion)}</summary>
        <p class="ayuda">Registra el pago y deja como nueva fecha la misma, un año después. Puede corregirla arriba si es distinta.</p>
        <label>Fecha de pago <input type="date" data-doc-pfecha="${def.id}" value="${hoyISO()}"></label>
        <label>Valor pagado (COP) <input type="number" inputmode="numeric" min="0" step="1" data-doc-costo="${def.id}"></label>
        <label>Notas (aseguradora, CDA, número de póliza…) <input maxlength="300" data-doc-notas="${def.id}"></label>
        <button class="btn" data-doc-pagar="${def.id}">Guardar pago</button>
      </details>
      ${pagos.length ? `<details><summary>Pagos anteriores (${pagos.length})</summary>${pagos.map((p, i) =>
        `<div class="meta">${fmtFecha(p.fecha)}${p.costo ? " · " + fmtCop(p.costo) : ""}${p.notas ? " · " + esc(p.notas) : ""}
          <button class="btn peligro chico" data-doc-borrar="${def.id}" data-i="${doc.pagos.indexOf(p)}">Borrar</button></div>`).join("")}</details>` : ""}
    </div>`;
  }).join("");
}

// Resumen para la pantalla de Inicio: una baldosa por documento.
const ETIQUETA_ESTADO = { vencido: "Vencido", proximo: "Próximo", ok: "Al día", sinfecha: "Sin fecha" };

function numeroDias(dias) {
  if (dias === null) return "Sin fecha";
  if (dias < 0) return "Venció";
  if (dias === 0) return "Hoy";
  return `${dias} ${dias === 1 ? "día" : "días"}`;
}

function baldosa(clase, nombre, estado, dias, pie) {
  return `<div class="tile ${clase} ${estado} doc-ir" data-ir-documentos="1" role="button" tabindex="0">
    <span class="chip ${estado === "sinfecha" ? "conf-baja" : estado}">${ETIQUETA_ESTADO[estado]}</span>
    <div class="tile-nombre">${esc(nombre)}</div>
    <div class="tile-num">${numeroDias(dias)}</div>
    <div class="meta">${pie}</div>
  </div>`;
}

function pintarResumenDocumentos() {
  $("#resumen-documentos").innerHTML = DOCUMENTOS.map(def => {
    const doc = datos.documentos[def.id], e = estadoDocumento(doc);
    return baldosa("t-" + def.id, def.corto, e.estado, e.dias, doc.vence ? "Vence " + fmtFecha(doc.vence) : "Toque para agregarla");
  }).join("") + resumenBateria();
}

function iniciarDocumentos() {
$("#lista-documentos").addEventListener("change", ev => {
  const id = ev.target.dataset.docFecha;
  if (!id) return;
  datos.documentos[id].vence = esFecha(ev.target.value) ? ev.target.value : "";
  guardarYPintar();
  avisar("Fecha guardada");
});

$("#lista-documentos").addEventListener("click", ev => {
  const pagar = ev.target.dataset.docPagar, borrar = ev.target.dataset.docBorrar;
  if (pagar) {
    const doc = datos.documentos[pagar];
    const fecha = $(`[data-doc-pfecha="${pagar}"]`).value;
    if (!esFecha(fecha)) { alert("Escriba la fecha de pago."); return; }
    doc.pagos.push({
      fecha, venciaEl: doc.vence, costo: numero($(`[data-doc-costo="${pagar}"]`).value),
      notas: texto($(`[data-doc-notas="${pagar}"]`).value.trim(), 300)
    });
    // Nueva fecha: un año después de la que tenía; si pagó tarde (o no había fecha),
    // un año después de la fecha de pago.
    doc.vence = sumarUnAno(doc.vence && fecha <= doc.vence ? doc.vence : fecha);
    guardarYPintar();
    avisar("Pago guardado. Nueva fecha: " + fmtFecha(doc.vence));
  }
  if (borrar) {
    const doc = datos.documentos[borrar];
    const p = doc.pagos[Number(ev.target.dataset.i)];
    if (p && confirm(`¿Borrar el pago del ${fmtFecha(p.fecha)}? La fecha de vencimiento no cambia; corríjala si hace falta.`)) {
      doc.pagos.splice(Number(ev.target.dataset.i), 1);
      guardarYPintar();
    }
  }
});

$("#resumen-documentos").addEventListener("click", ev => {
  if (ev.target.closest("[data-ir-documentos]")) document.querySelector('.pestanas [data-vista="documentos"]').click();
});
}
