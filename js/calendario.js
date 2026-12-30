// Recordatorios en Google Calendar: arma un enlace que abre Google Calendar con el
// evento ya lleno (evento de todo el día). El usuario solo toca "Guardar".
// Google Calendar se encarga de avisar en el celular.

function sumarDias(iso, dias) {
  const f = new Date(iso + "T00:00:00Z");
  f.setUTCDate(f.getUTCDate() + dias);
  return f.toISOString().slice(0, 10);
}

function sumarMeses(iso, meses) {
  const [a, m, d] = iso.split("-").map(Number);
  const f = new Date(Date.UTC(a, m - 1 + meses, d));
  if (f.getUTCDate() !== d) f.setUTCDate(0);
  return f.toISOString().slice(0, 10);
}

// fechaISO = día en que vence o toca. El evento se pone "diasAntes" días antes,
// pero nunca antes de hoy.
function enlaceGoogle(titulo, fechaISO, detalles) {
  const antes = datos.ajustes.diasAntes;
  let dia = sumarDias(fechaISO, -antes);
  if (dia < hoyISO()) dia = hoyISO();
  const compacta = iso => iso.replace(/-/g, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: titulo,
    dates: compacta(dia) + "/" + compacta(sumarDias(dia, 1)),
    details: detalles + "\n\nFecha: " + fmtFecha(fechaISO) + "\n(Creado desde la app Mantenimiento Koleos)"
  });
  return "https://calendar.google.com/calendar/render?" + params.toString();
}

function botonCalendario(titulo, fechaISO, detalles) {
  if (!fechaISO) return "";
  return `<a class="btn sec chico cal" href="${esc(enlaceGoogle(titulo, fechaISO, detalles))}" target="_blank" rel="noopener">Agregar a Google Calendar</a>`;
}

// Fecha estimada en que se llega a un kilometraje, según cuánto se ha rodado
// entre el primer y el último registro. Devuelve null si no hay con qué estimar.
function fechaEstimadaKm(kmObjetivo) {
  const regs = datos.registros.filter(r => r.km > 0).sort((a, b) => a.fecha.localeCompare(b.fecha));
  if (regs.length < 2) return null;
  const primero = regs[0], ultimo = regs[regs.length - 1];
  const dias = (new Date(ultimo.fecha) - new Date(primero.fecha)) / 86400000;
  const km = ultimo.km - primero.km;
  if (dias < 30 || km <= 0) return null;
  const faltan = kmObjetivo - kmVigente(datos);
  if (faltan <= 0) return hoyISO();
  return sumarDias(hoyISO(), Math.round(faltan / (km / dias)));
}

// Fecha para el recordatorio de un ítem del plan: lo que ocurra primero entre
// la fecha por meses y la fecha estimada por kilometraje.
function fechaRecordatorioItem(e) {
  if (e.estado === "vencido") return hoyISO();
  const opciones = [e.proxFecha, fechaEstimadaKm(e.proxKm)].filter(Boolean).sort();
  return opciones[0] || null;
}
