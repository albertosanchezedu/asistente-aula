/* STUB de pruebas: 3 conceptos, 4 encargos. */
(function () {
  var W = typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this);
  W.DUALITO_DATA = W.DUALITO_DATA || {};
  W.DUALITO_DATA.basica = {
    nivel: 'basica',
    conceptos: [
      { id: 'b01', titulo: 'Orden y limpieza', visto: 'Pasillo libre. Cada cosa en su sitio.', icono: 'x', orden: 1 },
      { id: 'b02', titulo: 'FIFO', visto: 'Lo primero que entra, lo primero que sale.', icono: 'x', orden: 2 },
      { id: 'b03', titulo: 'Etiqueta', visto: 'Nombre y codigo en cada bulto.', icono: 'x', orden: 3 }
    ],
    encargos: [
      { id: 'b-e01', concepto: 'b01', situacion: 'Hay cajas en el pasillo.', error: 'Dejarlas ahi.', correcta: 'Apartarlas y dejar el pasillo libre.', distractoras: ['Apilarlas en la puerta.', 'Taparlas con un plastico.'], pista: 'Por donde pasa la gente?', porque: 'Un pasillo libre evita golpes.' },
      { id: 'b-e02', concepto: 'b01', situacion: 'Hay un carro en medio.', error: 'Rodearlo.', correcta: 'Llevarlo a su sitio.', distractoras: ['Dejarlo hasta manana.', 'Taparlo con una tela.'], pista: 'Tiene sitio fijo.', porque: 'Cada cosa en su sitio.' },
      { id: 'b-e03', concepto: 'b02', situacion: 'Llegan {prod} nuevos y quedan {prod} viejos.', error: 'Poner los nuevos delante.', correcta: 'Sacar primero los {prod} viejos.', distractoras: ['Sacar primero los nuevos.', 'Mezclar todos {prod}.'], pista: 'Primero en entrar.', porque: 'Lo mas antiguo sale antes.', vars: { prod: ['yogures', 'leche', 'zumo'] } },
      { id: 'b-e04', concepto: 'b03', situacion: 'Un bulto sin etiqueta.', error: 'Dejarlo asi.', correcta: 'Poner nombre y codigo.', distractoras: ['Poner solo un color.', 'Poner solo la fecha.'], pista: 'Dos datos.', porque: 'Sin etiqueta nadie lo encuentra.' }
    ],
    recuerdo: { b01: 'Orden y limpieza' }
  };
})();
