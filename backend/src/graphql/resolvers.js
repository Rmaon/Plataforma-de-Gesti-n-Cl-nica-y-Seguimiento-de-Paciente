const { Op } = require('sequelize');
const { sequelize } = require('../config/baseDatos');
const Cita = require('../modelos/Cita');
const Usuario = require('../modelos/Usuario');
const HistorialClinico = require('../modelos/HistorialClinico');

const resolvers = {
  // 1. Número total de citas finalizadas por cada médico
  citasFinalizadasPorMedico: async () => {
    const resultados = await Cita.findAll({
      where: { estado: 'finalizada' },
      attributes: [
        'medicoId',
        [sequelize.fn('COUNT', sequelize.col('Cita.id')), 'totalCitasFinalizadas']
      ],
      include: [{
        model: Usuario,
        as: 'medico',
        attributes: ['nombre', 'apellidos']
      }],
      group: ['medicoId', 'medico.id'],
      raw: false
    });

    return resultados.map(r => ({
      medicoId: r.medicoId,
      nombreMedico: `${r.medico.nombre} ${r.medico.apellidos}`,
      totalCitasFinalizadas: parseInt(r.dataValues.totalCitasFinalizadas)
    }));
  },

  // 2. Citas pendientes del día actual
  citasPendientesHoy: async () => {
    const hoy = new Date();
    const fechaHoy = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;

    const citasPendientes = await Cita.findAll({
      where: {
        fecha: fechaHoy,
        estado: 'pendiente'
      },
      order: [['horaInicio', 'ASC']]
    });

    return citasPendientes.map(c => ({
      id: c.id,
      pacienteId: c.pacienteId,
      medicoId: c.medicoId,
      fecha: c.fecha,
      horaInicio: c.horaInicio,
      motivo: c.motivo
    }));
  },

  // 3. Duración promedio de las citas por médico (en minutos)
  duracionPromedioPorMedico: async () => {
    const resultados = await Cita.findAll({
      where: {
        estado: 'finalizada',
        horaFin: { [Op.not]: null }
      },
      attributes: [
        'medicoId',
        [
          sequelize.fn('AVG',
            sequelize.literal("EXTRACT(EPOCH FROM (hora_fin::time - hora_inicio::time)) / 60")
          ),
          'duracionPromedioMinutos'
        ]
      ],
      include: [{
        model: Usuario,
        as: 'medico',
        attributes: ['nombre', 'apellidos']
      }],
      group: ['medicoId', 'medico.id'],
      raw: false
    });

    return resultados.map(r => ({
      medicoId: r.medicoId,
      nombreMedico: `${r.medico.nombre} ${r.medico.apellidos}`,
      duracionPromedioMinutos: parseFloat(r.dataValues.duracionPromedioMinutos) || 0
    }));
  },

  // 4. Historial completo de un paciente (desde MongoDB)
  historialPaciente: async ({ pacienteId }) => {
    const historial = await HistorialClinico.findOne({ pacienteId });

    if (!historial) {
      return { pacienteId, totalEntradas: 0, entradas: [] };
    }

    return {
      pacienteId: historial.pacienteId,
      totalEntradas: historial.entradas.length,
      entradas: historial.entradas.map(entrada => ({
        fecha: entrada.fecha ? entrada.fecha.toISOString() : null,
        medicoId: entrada.medicoId,
        observaciones: entrada.observaciones,
        diagnostico: entrada.diagnostico,
        tratamiento: entrada.tratamiento
      }))
    };
  }
};

module.exports = resolvers;
