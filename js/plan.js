// Plan de mantenimiento preventivo — Renault Koleos 1ª generación (2008-2016),
// motor 2.5 gasolina (código Renault 2TR, derivado del Nissan QR25), caja mecánica 6 vel.
//
// IMPORTANTE: no se encontró en internet la tabla oficial completa de Renault para
// esta versión. Cada ítem dice de dónde sale su intervalo y qué tan confirmado está.
// Verifíquelo con el carnet de mantenimiento del vehículo o un concesionario Renault.
//
// Campos: km = cada cuántos km; meses = o cada cuántos meses (lo que ocurra primero);
// accion = "Cambiar" | "Revisar"; solo4x4 = aplica solo a versiones 4x4;
// confianza = "alta" | "media" | "baja".

const FUENTES = {
  renaultCo: {
    nombre: "Talleres especializados en Renault en Colombia (C3 Care Car Center): mantenimiento cada 10.000 km o 1 año",
    url: "https://www.c3carecarcenter.com/blog/mantenimiento-renault-koleos-2-5-gasolina/"
  },
  autoabc: {
    nombre: "Ficha técnica Koleos 2.5 (2TR, caja manual 6 vel.): capacidad de aceite 5,1 litros; cadena de distribución",
    url: "https://www.auto-abc.eu/Renault-Koleos/v8714-2008"
  },
  autodoc: {
    nombre: "Autodoc (Koleos I, HY): líquido de frenos cada 50.000 km o 24 meses",
    url: "https://club.autodoc.co.uk/manuals/oils-and-fluids/brake-fluid/renault/koleos"
  },
  renaultKorea: {
    nombre: "Renault Samsung QM5 (el mismo vehículo vendido en Corea): frenos cada 2 años/40.000 km; bujías 100.000-160.000 km",
    url: "https://tilnote.io/pages/6a9ee09e8a847deea17e3599"
  },
  motorsift: {
    nombre: "Guía Koleos 2.5 2008-2011 (MotorSift NZ): líquido de frenos y correa a los 40.000 km; bujías y refrigerante a los 100.000 km",
    url: "https://www.motorsift.co.nz/vehicle/renault-koleos-2008-2011-6888"
  },
  propietario: {
    nombre: "Viscosidad 10W-40 indicada por el propietario (la ficha técnica consultada dice 5W-30; confírmela con su taller o el manual)",
    url: ""
  },
  practica: {
    nombre: "Práctica general de mantenimiento (no es un dato oficial de Renault para este modelo)",
    url: ""
  }
};

const PLAN = [
  // ---- Cada 10.000 km (mantenimiento básico) ----
  { id: "aceite", nombre: "Aceite de motor 10W-40 (5,1 L) y filtro de aceite", accion: "Cambiar",
    km: 10000, meses: 12, grupo: "basico", confianza: "alta", fuentes: ["renaultCo", "autoabc", "propietario"] },
  { id: "insp-frenos", nombre: "Pastillas, discos y bandas de freno", accion: "Revisar",
    km: 10000, meses: 12, grupo: "basico", confianza: "alta", fuentes: ["renaultCo"] },
  { id: "insp-niveles", nombre: "Niveles: refrigerante, líquido de frenos/embrague, dirección, limpiabrisas", accion: "Revisar",
    km: 10000, meses: 12, grupo: "basico", confianza: "alta", fuentes: ["renaultCo"] },
  { id: "filtro-aire-insp", nombre: "Filtro de aire del motor (limpiar)", accion: "Revisar",
    km: 10000, meses: 12, grupo: "basico", confianza: "media", fuentes: ["renaultCo", "practica"] },
  { id: "llantas", nombre: "Llantas: presión, desgaste, rotación y alineación/balanceo si hace falta", accion: "Revisar",
    km: 10000, meses: 12, grupo: "basico", confianza: "media", fuentes: ["practica"] },
  { id: "insp-general", nombre: "Suspensión, dirección, escape, luces, batería y escaneo de fallas", accion: "Revisar",
    km: 10000, meses: 12, grupo: "basico", confianza: "media", fuentes: ["renaultCo", "practica"] },

  // ---- Adicionales cada 20.000 / 40.000 km ----
  { id: "filtro-cabina", nombre: "Filtro de aire acondicionado (habitáculo / polen)", accion: "Cambiar",
    km: 20000, meses: 24, grupo: "adicional", confianza: "media", fuentes: ["practica"] },
  { id: "filtro-aire", nombre: "Filtro de aire del motor", accion: "Cambiar",
    km: 20000, meses: 24, grupo: "adicional", confianza: "media", fuentes: ["practica"] },
  { id: "liquido-frenos", nombre: "Líquido de frenos y embrague (DOT 4)", accion: "Cambiar",
    km: 40000, meses: 24, grupo: "adicional", confianza: "media", fuentes: ["renaultKorea", "autodoc", "motorsift"] },
  { id: "correa-insp", nombre: "Correa de accesorios (tensión y grietas)", accion: "Revisar",
    km: 40000, meses: 24, grupo: "adicional", confianza: "media", fuentes: ["motorsift"] },
  { id: "caja-insp", nombre: "Nivel de aceite de la caja mecánica y estado del embrague", accion: "Revisar",
    km: 40000, meses: 24, grupo: "adicional", confianza: "baja", fuentes: ["practica"] },
  { id: "4x4-insp", nombre: "Aceite de diferencial trasero y caja de transferencia (4x4)", accion: "Revisar",
    km: 40000, meses: 24, grupo: "adicional", solo4x4: true, confianza: "baja", fuentes: ["practica"] },

  // ---- Hitos mayores ----
  { id: "amortiguadores", nombre: "Amortiguadores, rótulas, bujes y terminales", accion: "Revisar",
    km: 80000, meses: 0, grupo: "hito", confianza: "baja", fuentes: ["practica"] },
  { id: "4x4-aceite", nombre: "Aceite de diferencial trasero y caja de transferencia (4x4)", accion: "Cambiar",
    km: 80000, meses: 0, grupo: "hito", solo4x4: true, confianza: "baja", fuentes: ["practica"] },
  { id: "bujias", nombre: "Bujías (iridio)", accion: "Cambiar",
    km: 100000, meses: 0, grupo: "hito", confianza: "media", fuentes: ["motorsift", "renaultKorea"] },
  { id: "refrigerante", nombre: "Líquido refrigerante (vaciar y llenar)", accion: "Cambiar",
    km: 100000, meses: 60, grupo: "hito", confianza: "media", fuentes: ["motorsift"] },
  { id: "correa", nombre: "Correa de accesorios y tensor", accion: "Cambiar",
    km: 100000, meses: 0, grupo: "hito", confianza: "baja", fuentes: ["practica"] },
  { id: "caja-aceite", nombre: "Aceite de la caja mecánica", accion: "Cambiar",
    km: 100000, meses: 0, grupo: "hito", confianza: "baja", fuentes: ["practica"] },
  { id: "cadena", nombre: "Cadena de distribución (ruidos al encender; no tiene cambio programado)", accion: "Revisar",
    km: 100000, meses: 0, grupo: "hito", confianza: "media", fuentes: ["autoabc"] }
];

// Ícono de cada ítem del plan (se muestra en "Pendientes y próximos").
const ICONOS = {
  "aceite": "🛢️", "insp-frenos": "🛑", "insp-niveles": "🧪", "filtro-aire-insp": "🌬️",
  "llantas": "🛞", "insp-general": "🔍", "filtro-cabina": "❄️", "filtro-aire": "🌬️",
  "liquido-frenos": "💧", "correa-insp": "➰", "caja-insp": "⚙️", "4x4-insp": "🚙",
  "amortiguadores": "🔩", "4x4-aceite": "🚙", "bujias": "⚡", "refrigerante": "🌡️",
  "correa": "➰", "caja-aceite": "⚙️", "cadena": "⛓️"
};

const GRUPOS = {
  basico: "Cada 10.000 km (mantenimiento básico)",
  adicional: "Adicionales cada 20.000 / 40.000 km",
  hito: "Hitos mayores (80.000 / 100.000 km)"
};

const TIPOS_MANTENIMIENTO = [
  "Mantenimiento de 10.000 km",
  "Cambio de aceite y filtro",
  "Afinación",
  "Cambio de pastillas de freno",
  "Cambio de discos de freno",
  "Cambio de líquido de frenos",
  "Cambio de filtro de aire",
  "Cambio de filtro de aire acondicionado",
  "Cambio de bujías",
  "Cambio de refrigerante",
  "Cambio de correa de accesorios",
  "Cambio de aceite de caja",
  "Alineación y balanceo",
  "Cambio de llantas",
  "Cambio de batería",
  "Suspensión",
  "Embrague",
  "Reparación (correctivo)",
  "Otro"
];

// Qué ítems del plan se marcan por defecto según el tipo de mantenimiento elegido.
const TIPO_A_ITEMS = {
  "Mantenimiento de 10.000 km": ["aceite", "insp-frenos", "insp-niveles", "filtro-aire-insp", "llantas", "insp-general"],
  "Cambio de aceite y filtro": ["aceite"],
  "Afinación": ["aceite", "filtro-aire", "filtro-aire-insp", "bujias", "insp-niveles", "insp-general"],
  "Cambio de pastillas de freno": ["insp-frenos"],
  "Cambio de discos de freno": ["insp-frenos"],
  "Cambio de líquido de frenos": ["liquido-frenos"],
  "Cambio de filtro de aire": ["filtro-aire", "filtro-aire-insp"],
  "Cambio de filtro de aire acondicionado": ["filtro-cabina"],
  "Cambio de bujías": ["bujias"],
  "Cambio de refrigerante": ["refrigerante"],
  "Cambio de correa de accesorios": ["correa", "correa-insp"],
  "Cambio de aceite de caja": ["caja-aceite", "caja-insp"],
  "Alineación y balanceo": ["llantas"],
  "Cambio de llantas": ["llantas"],
  "Suspensión": ["amortiguadores"],
  "Embrague": ["caja-insp"]
};

const TIPOS_ARREGLO = [
  "Cambio de ventilador", "Mangueras", "Bomba de agua", "Radiador", "Termostato",
  "Batería", "Alternador", "Motor de arranque", "Amortiguadores", "Rótulas / terminales",
  "Kit de embrague", "Sensores", "Luces / bombillos", "Plumillas", "Aire acondicionado"
];
