// Revisión y cambio de la batería.
// Intervalos de práctica general (no son un dato oficial de Renault para este modelo):
// revisar cada 6 meses; una batería de carro suele durar entre 2 y 5 años, así que
// se sugiere pensar en el cambio a los 3 años o antes si las revisiones salen mal.
const BAT_REVISION_MESES = 6;
const BAT_VIDA_MESES = 36;
const BAT_RESULTADOS = ["Buena", "Regular: vigilar", "Mala: cambiar pronto"];
const BAT_INFO = "Qué revisar: bornes limpios y apretados (sin polvo blanco o verde), que la batería esté bien sujeta " +
  "y sin hinchazón, y el voltaje con el motor apagado (en reposo): cerca de 12,6 V es carga completa; por debajo de " +
  "12,4 V conviene cargarla o hacerle prueba de arranque en un taller o almacén de baterías. Señales de cambio: " +
  "el carro prende con esfuerzo, luces débiles al encender, o la batería tiene más de 3 años. " +
  "Estos valores son de práctica general; el tamaño y amperaje correctos para su Koleos se los confirma el almacén de baterías " +
  "o la etiqueta de la batería actual.";

function bateriaVacia() {
  return { instalada: "", marca: "", garantia: "", revisiones: [], cambios: [] };
}

function normalizarBateria(b) {
  const x = b && typeof b === "object" ? b : {};
  return {
    instalada: esFecha(x.instalada) ? x.instalada : "",
    marca: texto(x.marca, 100),
    garantia: esFecha(x.garantia) ? x.garantia : "",
    revisiones: (Array.isArray(x.revisiones) ? x.revisiones : []).filter(r => r && esFecha(r.fecha)).map(r => ({
      fecha: r.fecha, voltaje: Math.max(0, Math.min(20, Number(r.voltaje) || 0)),
      resultado: BAT_RESULTADOS.includes(r.resultado) ? r.resultado : BAT_RESULTADOS[0], notas: texto(r.notas, 300)
    })),
    cambios: (Array.isArray(x.cambios) ? x.cambios : []).filter(c => c && esFecha(c.fecha)).map(c => ({
      fecha: c.fecha, marca: texto(c.marca, 100), costo: numero(c.costo), notas: texto(c.notas, 300)
    }))
  };
}

function estadoBateria(b) {
  const ultRev = b.revisiones.map(r => r.fecha).sort().pop() || "";
  const base = [ultRev, b.instalada].filter(Boolean).sort().pop() || "";
  const proxRevision = base ? sumarMeses(base, BAT_REVISION_MESES) : "";
  const cambioSugerido = b.instalada ? sumarMeses(b.instalada, BAT_VIDA_MESES) : "";
  const ultimoResultado = b.revisiones.slice().sort((a, c) => c.fecha.localeCompare(a.fecha))[0];
  let estado = "sinfecha";
  if (base) {
    const dRev = diasHasta(proxRevision), dCambio = cambioSugerido ? diasHasta(cambioSugerido) : 9999;
    const mala = ultimoResultado && ultimoResultado.resultado === BAT_RESULTADOS[2];
    estado = dRev < 0 || dCambio < 0 || mala ? "vencido" : dRev <= AVISO_DIAS || dCambio <= 60 ? "proximo" : "ok";
  }
  return { proxRevision, cambioSugerido, ultimoResultado, estado };
}

function edadTexto(iso) {
  if (!iso) return "";
  const dias = -diasHasta(iso);
  if (dias < 0) return "";
  const meses = Math.floor(dias / 30.44);
  return meses < 12 ? `${meses} mes(es)` : `${Math.floor(meses / 12)} año(s) y ${meses % 12} mes(es)`;
}

function pintarBateria() {
  const b = datos.bateria, e = estadoBateria(b);
  const etiqueta = { vencido: "Atención", proximo: "Próximo", ok: "Al día", sinfecha: "Sin fecha" }[e.estado];
  const revs = b.revisiones.slice().sort((a, c) => c.fecha.localeCompare(a.fecha));
  const cambios = b.cambios.slice().sort((a, c) => c.fecha.localeCompare(a.fecha));
  $("#bateria").innerHTML = `<div class="item ${e.estado === "sinfecha" ? "" : e.estado}">
    <div class="fila entre"><strong>Batería</strong><span class="chip ${e.estado === "sinfecha" ? "conf-baja" : e.estado}">${etiqueta}</span></div>
    ${b.instalada ? `<div class="meta">Instalada el ${fmtFecha(b.instalada)} (tiene ${edadTexto(b.instalada)})${b.marca ? " · " + esc(b.marca) : ""}</div>` : ""}
    ${e.proxRevision ? `<div class="meta">Próxima revisión: ${fmtFecha(e.proxRevision)} · ${textoDias(diasHasta(e.proxRevision))}</div>` : ""}
    ${e.cambioSugerido ? `<div class="meta">Cambio sugerido hacia: ${fmtFecha(e.cambioSugerido)} (a los 3 años)</div>` : ""}
    ${b.garantia ? `<div class="meta">Garantía hasta: ${fmtFecha(b.garantia)}${diasHasta(b.garantia) < 0 ? " (vencida)" : ""}</div>` : ""}
    ${e.ultimoResultado ? `<div class="meta">Última revisión: ${fmtFecha(e.ultimoResultado.fecha)} · ${esc(e.ultimoResultado.resultado)}${e.ultimoResultado.voltaje ? " · " + e.ultimoResultado.voltaje.toLocaleString("es-CO") + " V" : ""}</div>` : ""}
    <div class="fila envolver">
      ${botonCalendario("Revisar batería del Koleos", e.proxRevision, "Revisión de batería: bornes, sujeción y voltaje en reposo (12,6 V = carga completa).")}
      ${botonCalendario("Pensar en cambiar la batería del Koleos", e.cambioSugerido, "La batería cumple 3 años: hágale prueba de arranque y considere cambiarla.").replace("Agregar a Google Calendar", "Recordar cambio en Google Calendar")}
    </div>
    <label>Fecha en que se instaló la batería actual <input type="date" data-bat="instalada" value="${b.instalada}"></label>
    <label>Marca / referencia <input maxlength="100" data-bat="marca" value="${esc(b.marca)}"></label>
    <label>Garantía hasta <input type="date" data-bat="garantia" value="${b.garantia}"></label>
    <details><summary>¿Qué se revisa y cada cuánto?</summary><p class="meta">Revisión cada ${BAT_REVISION_MESES} meses. ${esc(BAT_INFO)}</p></details>
    <details class="pago"><summary class="btn sec chico">Registrar revisión</summary>
      <label>Fecha <input type="date" id="bat-rfecha" value="${hoyISO()}"></label>
      <label>Voltaje medido (V, opcional) <input type="text" inputmode="decimal" maxlength="5" id="bat-rvolt" placeholder="Ej. 12,6"></label>
      <label>Resultado <select id="bat-rres">${BAT_RESULTADOS.map(r => `<option>${esc(r)}</option>`).join("")}</select></label>
      <label>Notas <input maxlength="300" id="bat-rnotas"></label>
      <button class="btn" data-bat-accion="revision">Guardar revisión</button>
    </details>
    <details class="pago"><summary class="btn sec chico">Registrar cambio de batería</summary>
      <label>Fecha del cambio <input type="date" id="bat-cfecha" value="${hoyISO()}"></label>
      <label>Marca / referencia <input maxlength="100" id="bat-cmarca"></label>
      <label>Garantía (meses) <input type="number" inputmode="numeric" min="0" max="120" id="bat-cgar" placeholder="Ej. 12"></label>
      <label>Valor pagado (COP) <input type="number" inputmode="numeric" min="0" id="bat-ccosto"></label>
      <label>Notas (almacén, etc.) <input maxlength="300" id="bat-cnotas"></label>
      <button class="btn" data-bat-accion="cambio">Guardar cambio</button>
    </details>
    ${revs.length ? `<details><summary>Revisiones anteriores (${revs.length})</summary>${revs.map(r =>
      `<div class="meta">${fmtFecha(r.fecha)} · ${esc(r.resultado)}${r.voltaje ? " · " + r.voltaje.toLocaleString("es-CO") + " V" : ""}${r.notas ? " · " + esc(r.notas) : ""}
        <button class="btn peligro chico" data-bat-borrar="revisiones" data-i="${b.revisiones.indexOf(r)}">Borrar</button></div>`).join("")}</details>` : ""}
    ${cambios.length ? `<details><summary>Cambios anteriores (${cambios.length})</summary>${cambios.map(c =>
      `<div class="meta">${fmtFecha(c.fecha)}${c.marca ? " · " + esc(c.marca) : ""}${c.costo ? " · " + fmtCop(c.costo) : ""}${c.notas ? " · " + esc(c.notas) : ""}
        <button class="btn peligro chico" data-bat-borrar="cambios" data-i="${b.cambios.indexOf(c)}">Borrar</button></div>`).join("")}</details>` : ""}
  </div>`;
}

function resumenBateria() {
  const b = datos.bateria, e = estadoBateria(b);
  const etiqueta = { vencido: "Atención", proximo: "Próximo", ok: "Al día", sinfecha: "Sin fecha" }[e.estado];
  const meta = e.proxRevision ? `Revisión: ${fmtFecha(e.proxRevision)} · ${textoDias(diasHasta(e.proxRevision))}` : "Sin fecha registrada — toque para agregarla";
  const dCambio = e.cambioSugerido ? diasHasta(e.cambioSugerido) : null;
  const extra = dCambio !== null && dCambio <= 60 ? ` · Cambio sugerido: ${fmtFecha(e.cambioSugerido)}${dCambio < 0 ? " (ya cumplió 3 años)" : ""}` : "";
  const ultimo = e.ultimoResultado && e.ultimoResultado.resultado === BAT_RESULTADOS[2] ? " · Última revisión: mala" : "";
  return `<div class="item ${e.estado === "sinfecha" ? "" : e.estado} doc-ir" data-ir-documentos="1">
    <div class="fila entre"><strong>Batería</strong><span class="chip ${e.estado === "sinfecha" ? "conf-baja" : e.estado}">${etiqueta}</span></div>
    <div class="meta">${meta}${extra}${ultimo}</div></div>`;
}

function iniciarBateria() {
  $("#bateria").addEventListener("change", ev => {
    const campo = ev.target.dataset.bat;
    if (!campo) return;
    const v = ev.target.value;
    datos.bateria[campo] = campo === "marca" ? texto(v.trim(), 100) : (esFecha(v) ? v : "");
    guardarYPintar();
    avisar("Dato de batería guardado");
  });
  $("#bateria").addEventListener("click", ev => {
    const accion = ev.target.dataset.batAccion, borrar = ev.target.dataset.batBorrar;
    const b = datos.bateria;
    if (accion === "revision") {
      const fecha = $("#bat-rfecha").value;
      if (!esFecha(fecha)) { alert("Escriba la fecha de la revisión."); return; }
      b.revisiones.push({ fecha, voltaje: Math.max(0, Math.min(20, Number($("#bat-rvolt").value.replace(",", ".")) || 0)),
        resultado: $("#bat-rres").value, notas: texto($("#bat-rnotas").value.trim(), 300) });
      guardarYPintar();
      avisar("Revisión guardada");
    }
    if (accion === "cambio") {
      const fecha = $("#bat-cfecha").value;
      if (!esFecha(fecha)) { alert("Escriba la fecha del cambio."); return; }
      const marca = texto($("#bat-cmarca").value.trim(), 100);
      const meses = Math.min(120, numero($("#bat-cgar").value));
      b.cambios.push({ fecha, marca, costo: numero($("#bat-ccosto").value), notas: texto($("#bat-cnotas").value.trim(), 300) });
      b.instalada = fecha;
      b.marca = marca;
      b.garantia = meses ? sumarMeses(fecha, meses) : "";
      guardarYPintar();
      avisar("Cambio de batería guardado");
    }
    if (borrar) {
      const lista = b[borrar], i = Number(ev.target.dataset.i);
      if (lista && lista[i] && confirm(`¿Borrar el registro del ${fmtFecha(lista[i].fecha)}?`)) {
        lista.splice(i, 1);
        guardarYPintar();
      }
    }
  });
}
