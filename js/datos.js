// Guardado de datos en el propio dispositivo (localStorage) + respaldo en archivo.
const CLAVE = "koleos-mantenimientos-v1";

function datosVacios() {
  return {
    version: 1, ajustes: { kmActual: 0, es4x4: false, aviso: 1500, diasAntes: 7 }, registros: [],
    bateria: bateriaVacia(),
    documentos: { soat: docVacio(), rtm: docVacio(), impuesto: docVacio() }
  };
}
function docVacio() {
  return { vence: "", pagos: [] };
}

function cargarDatos() {
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (!crudo) return datosVacios();
    return normalizar(JSON.parse(crudo));
  } catch (e) {
    console.error(e);
    return datosVacios();
  }
}

function guardarDatos(d) {
  localStorage.setItem(CLAVE, JSON.stringify(d));
}

// Valida y limpia datos que vienen de un archivo o del almacenamiento.
function normalizar(d) {
  const base = datosVacios();
  if (!d || typeof d !== "object") return base;
  const a = d.ajustes || {};
  base.ajustes.kmActual = numero(a.kmActual);
  base.ajustes.es4x4 = !!a.es4x4;
  base.ajustes.aviso = numero(a.aviso) || 1500;
  base.ajustes.diasAntes = a.diasAntes === undefined ? 7 : Math.min(60, numero(a.diasAntes));
  base.bateria = normalizarBateria(d.bateria);
  const docs = d.documentos || {};
  for (const k of Object.keys(base.documentos)) {
    const x = docs[k] || {};
    base.documentos[k] = {
      vence: esFecha(x.vence) ? x.vence : "",
      pagos: (Array.isArray(x.pagos) ? x.pagos : []).filter(p => p && esFecha(p.fecha)).map(p => ({
        fecha: p.fecha, venciaEl: esFecha(p.venciaEl) ? p.venciaEl : "", costo: numero(p.costo), notas: texto(p.notas, 300)
      }))
    };
  }
  base.registros = (Array.isArray(d.registros) ? d.registros : [])
    .filter(r => r && typeof r === "object")
    .map(r => ({
      id: String(r.id || nuevoId()),
      fecha: /^\d{4}-\d{2}-\d{2}$/.test(r.fecha) ? r.fecha : hoyISO(),
      km: numero(r.km),
      tipo: texto(r.tipo, 80),
      arreglo: texto(r.arreglo, 200),
      items: Array.isArray(r.items) ? r.items.map(String).filter(id => PLAN.some(p => p.id === id)) : [],
      costo: numero(r.costo),
      taller: texto(r.taller, 120),
      notas: texto(r.notas, 2000)
    }));
  return base;
}

function esFecha(v) {
  return typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
}
function numero(v) {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= 0 ? n : 0;
}
function texto(v, max) {
  return typeof v === "string" ? v.slice(0, max) : "";
}
function nuevoId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
function hoyISO() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function exportarDatos(d) {
  const blob = new Blob([JSON.stringify(d, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "respaldo-koleos-" + hoyISO() + ".json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function leerArchivo(archivo) {
  return new Promise((ok, mal) => {
    const lector = new FileReader();
    lector.onload = () => {
      try {
        const d = JSON.parse(lector.result);
        if (!d || !Array.isArray(d.registros)) throw new Error("El archivo no es un respaldo de esta app.");
        ok(normalizar(d));
      } catch (e) { mal(e); }
    };
    lector.onerror = () => mal(lector.error);
    lector.readAsText(archivo);
  });
}

// ---- Cálculo de pendientes ----
// Para cada ítem del plan busca el último registro que lo incluya y calcula
// cuándo vuelve a tocar (por km y por meses, lo que ocurra primero).
function calcularEstado(d) {
  const kmActual = kmVigente(d);
  const hoy = new Date(hoyISO());
  return PLAN.filter(p => !p.solo4x4 || d.ajustes.es4x4).map(p => {
    const hechos = d.registros.filter(r => r.items.includes(p.id))
      .sort((a, b) => b.km - a.km || b.fecha.localeCompare(a.fecha));
    const ultimo = hechos[0] || null;
    const baseKm = ultimo ? ultimo.km : 0;
    const proxKm = baseKm + p.km;
    const faltanKm = proxKm - kmActual;
    let proxFecha = null, faltanDias = null;
    if (ultimo && p.meses) {
      const f = new Date(ultimo.fecha);
      f.setMonth(f.getMonth() + p.meses);
      proxFecha = f.toISOString().slice(0, 10);
      faltanDias = Math.round((f - hoy) / 86400000);
    }
    let estado = "ok";
    if (faltanKm <= 0 || (faltanDias !== null && faltanDias <= 0)) estado = "vencido";
    else if (faltanKm <= d.ajustes.aviso || (faltanDias !== null && faltanDias <= 30)) estado = "proximo";
    return { item: p, ultimo, proxKm, faltanKm, proxFecha, faltanDias, estado };
  });
}

function kmVigente(d) {
  const maxReg = d.registros.reduce((m, r) => Math.max(m, r.km), 0);
  return Math.max(d.ajustes.kmActual, maxReg);
}

// Lista de lo que toca en un hito concreto (ej. 100.000 km): todos los ítems
// cuyo intervalo divide exactamente ese kilometraje.
function itemsDelHito(km, es4x4) {
  return PLAN.filter(p => (!p.solo4x4 || es4x4) && km % p.km === 0);
}
