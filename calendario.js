/* =====================================================================
   CALENDARIO DEL CURSO 2026-27 · IES Luis Braille (Coslada)
   ---------------------------------------------------------------------
   Fuentes: calendario escolar de la Comunidad de Madrid 2026-27 y
   «Calendario de fechas clave» del centro. Formato "AAAA-MM-DD".
   Los rangos incluyen ambos días. Se actualiza una vez al año.
   gmgs = Grado Medio y Grado Superior · gb = Grado Básico
   ===================================================================== */
window.CALENDARIO = {
  curso: "2026-27",

  inicioCurso: "2026-09-08",
  finClases:   "2027-06-18",        // último día lectivo

  // Sin clase (vacaciones y puentes)
  vacaciones: [
    { nombre: "navidad",   desde: "2026-12-23", hasta: "2027-01-10" },
    { nombre: "febrero",   desde: "2027-02-12", hasta: "2027-02-15" },
    { nombre: "primavera", desde: "2027-03-19", hasta: "2027-03-29" },
    { nombre: "verano",    desde: "2027-06-19", hasta: "2027-09-07" }
  ],
  // Festivos sueltos (nacionales, autonómicos y local de Coslada)
  festivos: ["2026-10-12", "2026-11-02", "2026-12-07", "2026-12-08", "2027-06-14"],

  // Exámenes que pone el profe en cada grupo. Alberto los cuenta en «Fechas importantes»
  // (solo los de los próximos 15 días). nivel: "basica" | "medio" | "superior"
  // Ejemplo: { nivel: "medio", grupo: "1.º B", modulo: "Técnicas de almacén", fecha: "2026-12-17" },
  examenesGrupo: [
    { nivel: "superior", grupo: "2.º de Transporte y Logística", modulo: "Logística de Aprovisionamiento (tema de contratos)", fecha: "2026-12-15" }
  ],

  // Otros avisos del centro o de clase (salen en «Fechas importantes» y como recordatorio la víspera y el día).
  // nivel: "basica" | "medio" | "superior" | "todos". Si es un solo día, quita «hasta».
  eventos: [
    { nivel: "medio",  desde: "2026-12-14", hasta: "2026-12-16", txt: "🎄 Mercadillo navideño" },
    { nivel: "medio",  desde: "2026-12-21", txt: "🎤 Presentación del reto" },
    { nivel: "basica", desde: "2026-12-16", hasta: "2026-12-22", txt: "🤝 Recogida solidaria" },
    { nivel: "todos",  desde: "2026-12-21", txt: "⏰ No hay clase a última hora" },
    { nivel: "todos",  desde: "2026-12-22", txt: "🔔 Las clases terminan a la hora del recreo" }
  ],

  porNivel: {
    gmgs: {
      // sesiones de evaluación (2.º y 1.º)
      evaluaciones: [
        { juntas: ["2026-11-26", "2026-11-30"] },
        { juntas: ["2027-03-04", "2027-03-08"] },
        { juntas: ["2027-06-01", "2027-06-07"], final: true }
      ],
      examenes: [
        { desde: "2027-05-24", hasta: "2027-06-04" },                // convocatoria ordinaria (1.º y 2.º)
        { desde: "2027-06-09", hasta: "2027-06-16", extra: true }    // extraordinaria
      ],
      ffe: ["2027-02-01", "2027-03-02", "2027-04-27"],              // inicios de prácticas (FFE)
      proyecto: { inicio: "2026-10-01", fin: ["2027-02-26", "2027-05-21"] }
    },
    gb: {
      evaluaciones: [
        { juntas: ["2026-12-01", "2026-12-02"] },
        { juntas: ["2027-02-23", "2027-02-24"] },
        { juntas: ["2027-06-02", "2027-06-08"], final: true }
      ],
      examenes: [
        { desde: "2027-05-24", hasta: "2027-06-04" },
        { desde: "2027-06-09", hasta: "2027-06-16", extra: true }
      ],
      ffe: ["2027-04-06", "2027-04-13"],
      proyecto: { inicio: "2026-10-01", fin: ["2027-04-02", "2027-04-09"] }
    }
  }
};
