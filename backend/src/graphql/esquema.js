const { buildSchema } = require('graphql');

const esquema = buildSchema(`
  type CitasFinalizadasPorMedico {
    medicoId: Int
    nombreMedico: String
    totalCitasFinalizadas: Int
  }

  type DuracionPromedioPorMedico {
    medicoId: Int
    nombreMedico: String
    duracionPromedioMinutos: Float
  }

  type CitaPendiente {
    id: Int
    pacienteId: Int
    medicoId: Int
    fecha: String
    horaInicio: String
    motivo: String
  }

  type EntradaHistorial {
    fecha: String
    medicoId: Int
    observaciones: String
    diagnostico: String
    tratamiento: String
  }

  type HistorialCompleto {
    pacienteId: Int
    totalEntradas: Int
    entradas: [EntradaHistorial]
  }

  type Query {
    citasFinalizadasPorMedico: [CitasFinalizadasPorMedico]
    citasPendientesHoy: [CitaPendiente]
    duracionPromedioPorMedico: [DuracionPromedioPorMedico]
    historialPaciente(pacienteId: Int!): HistorialCompleto
  }
`);

module.exports = { esquema };
