/* =====================================================================
   CALENDARIO DEL CURSO · se actualiza una vez al año
   ---------------------------------------------------------------------
   ⚠️ FECHAS PROVISIONALES (curso 2026-27) hasta tener el calendario
   escolar oficial. Formato: "AAAA-MM-DD". Los rangos incluyen ambos días.
   Si un nivel tiene una fecha distinta, se pone dentro de "porNivel".
   ===================================================================== */
window.CALENDARIO = {
  curso: "2026-27",

  inicioCurso: "2026-09-08",
  finCurso:    "2027-06-23",

  // Vacaciones y puentes (sin clase)
  vacaciones: [
    { nombre: "navidad",   desde: "2026-12-23", hasta: "2027-01-07" },
    { nombre: "primavera", desde: "2027-03-19", hasta: "2027-03-28" },
    { nombre: "verano",    desde: "2027-06-24", hasta: "2027-09-07" }
  ],
  festivos: ["2026-10-12", "2026-11-02", "2026-12-07", "2026-12-08", "2027-05-03"],

  // Evaluaciones: semana de exámenes y día de la junta de evaluación.
  // Los informes se suben normalmente en los 5 días siguientes a la junta.
  evaluaciones: [
    { nombre: "1.ª evaluación", examenes: { desde: "2026-12-09", hasta: "2026-12-16" }, junta: "2026-12-17" },
    { nombre: "2.ª evaluación", examenes: { desde: "2027-03-08", hasta: "2027-03-15" }, junta: "2027-03-16" },
    { nombre: "evaluación final", examenes: { desde: "2027-06-01", hasta: "2027-06-09" }, junta: "2027-06-11" }
  ],

  // Prácticas en empresa (solo los niveles que las tengan)
  practicas: {
    porNivel: {
      medio:    { desde: "2027-03-29" },
      superior: { desde: "2027-03-29" }
    }
  }
};
