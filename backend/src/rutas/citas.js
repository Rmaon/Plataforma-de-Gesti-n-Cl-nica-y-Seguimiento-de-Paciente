const express = require('express');
const router = express.Router();
const Cita = require('../modelos/Cita');
const Paciente = require('../modelos/Paciente');
const Usuario = require('../modelos/Usuario');
const HistorialClinico = require('../modelos/HistorialClinico');
const verificarToken = require('../middlewares/verificarToken');
const verificarRol = require('../middlewares/verificarRol');

// El emisor de eventos se inyecta desde index.js para no crear dependencia circular
let emitirEvento = null;

function setEmitirEvento(fn) {
  emitirEvento = fn;
}

function notificar(tipo, datos) {
  if (emitirEvento) {
    emitirEvento(tipo, datos);
  }
}

// GET /api/citas - obtener citas (médico solo ve las suyas)
router.get('/', verificarToken, async (req, res) => {
  try {
    const condiciones = {};

    if (req.usuario.rol === 'medico') {
      condiciones.medicoId = req.usuario.id;
    }

    const listaCitas = await Cita.findAll({
      where: condiciones,
      include: [
        {
          model: Paciente,
          as: 'paciente',
          attributes: ['id', 'nombre', 'apellidos', 'telefono']
        },
        {
          model: Usuario,
          as: 'medico',
          attributes: ['id', 'nombre', 'apellidos', 'especialidad']
        }
      ],
      order: [['fecha', 'ASC'], ['horaInicio', 'ASC']]
    });

    res.json(listaCitas);
  } catch (error) {
    console.error('Error al obtener citas:', error);
    res.status(500).json({ mensaje: 'Error al obtener las citas' });
  }
});

// GET /api/citas/resumen - contadores globales de pendientes y en_curso (todas las fechas)
router.get('/resumen', verificarToken, async (req, res) => {
  try {
    const condiciones = {};
    if (req.usuario.rol === 'medico') condiciones.medicoId = req.usuario.id;

    const [pendientes, enCurso] = await Promise.all([
      Cita.count({ where: { ...condiciones, estado: 'pendiente' } }),
      Cita.count({ where: { ...condiciones, estado: 'en_curso' } })
    ]);

    res.json({ pendientes, enCurso });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener el resumen' });
  }
});

// GET /api/citas/hoy - agenda del día de hoy
router.get('/hoy', verificarToken, async (req, res) => {
  try {
    const condiciones = {};
    if (req.usuario.rol === 'medico') condiciones.medicoId = req.usuario.id;

    const hoy = new Date();
    const fechaHoy = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
    condiciones.fecha = fechaHoy;

    const citasDeHoy = await Cita.findAll({
      where: condiciones,
      include: [
        { model: Paciente, as: 'paciente', attributes: ['id', 'nombre', 'apellidos'] },
        { model: Usuario, as: 'medico', attributes: ['id', 'nombre', 'apellidos'] }
      ],
      order: [['horaInicio', 'ASC']]
    });

    res.json(citasDeHoy);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener las citas de hoy' });
  }
});

// POST /api/citas - crear una cita (recepcionista o admin)
router.post('/', verificarToken, verificarRol('admin', 'recepcionista'), async (req, res) => {
  const { pacienteId, medicoId, fecha, horaInicio, horaFin, motivo } = req.body;

  if (!pacienteId || !medicoId || !fecha || !horaInicio) {
    return res.status(400).json({ mensaje: 'Paciente, médico, fecha y hora de inicio son obligatorios' });
  }

  try {
    const nuevaCita = await Cita.create({
      pacienteId,
      medicoId,
      fecha,
      horaInicio,
      horaFin: horaFin || null,
      motivo: motivo || null,
      estado: 'pendiente'
    });

    notificar('nueva_cita', { cita: nuevaCita });

    res.status(201).json({ mensaje: 'Cita creada correctamente', cita: nuevaCita });
  } catch (error) {
    console.error('Error al crear cita:', error);
    res.status(500).json({ mensaje: 'Error al crear la cita' });
  }
});

// PUT /api/citas/:id/estado - cambiar estado de una cita (médico o admin)
router.put('/:id/estado', verificarToken, verificarRol('admin', 'medico'), async (req, res) => {
  const { estado, observaciones, diagnostico, tratamiento } = req.body;
  const estadosValidos = ['pendiente', 'en_curso', 'finalizada', 'cancelada'];

  if (!estado || !estadosValidos.includes(estado)) {
    return res.status(400).json({ mensaje: 'Estado no válido. Usa: pendiente, en_curso, finalizada o cancelada' });
  }

  try {
    const cita = await Cita.findByPk(req.params.id);

    if (!cita) {
      return res.status(404).json({ mensaje: 'Cita no encontrada' });
    }

    if (req.usuario.rol === 'medico' && cita.medicoId !== req.usuario.id) {
      return res.status(403).json({ mensaje: 'Solo puedes modificar tus propias citas' });
    }

    await cita.update({ estado });

    // Al finalizar la cita, se guarda automáticamente una entrada en el historial
    if (estado === 'finalizada') {
      let historialDelPaciente = await HistorialClinico.findOne({ pacienteId: cita.pacienteId });

      if (!historialDelPaciente) {
        historialDelPaciente = new HistorialClinico({
          pacienteId: cita.pacienteId,
          entradas: []
        });
      }

      historialDelPaciente.entradas.push({
        fecha: new Date(),
        medicoId: cita.medicoId,
        observaciones: observaciones || '',
        diagnostico: diagnostico || '',
        tratamiento: tratamiento || ''
      });

      await historialDelPaciente.save();
    }

    notificar('cita_actualizada', { citaId: cita.id, estado });

    res.json({ mensaje: 'Estado de la cita actualizado correctamente', cita });
  } catch (error) {
    console.error('Error al actualizar estado:', error);
    res.status(500).json({ mensaje: 'Error al actualizar el estado de la cita' });
  }
});

// PUT /api/citas/:id/cancelar - cancelar una cita (recepcionista o admin)
router.put('/:id/cancelar', verificarToken, verificarRol('admin', 'recepcionista'), async (req, res) => {
  try {
    const cita = await Cita.findByPk(req.params.id);

    if (!cita) {
      return res.status(404).json({ mensaje: 'Cita no encontrada' });
    }

    if (cita.estado === 'finalizada') {
      return res.status(400).json({ mensaje: 'No se puede cancelar una cita ya finalizada' });
    }

    await cita.update({ estado: 'cancelada' });

    notificar('cita_actualizada', { citaId: cita.id, estado: 'cancelada' });

    res.json({ mensaje: 'Cita cancelada correctamente', cita });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al cancelar la cita' });
  }
});

// DELETE /api/citas/:id - eliminar cita (solo admin)
router.delete('/:id', verificarToken, verificarRol('admin'), async (req, res) => {
  try {
    const cita = await Cita.findByPk(req.params.id);

    if (!cita) {
      return res.status(404).json({ mensaje: 'Cita no encontrada' });
    }

    const idCita = cita.id;
    await cita.destroy();

    notificar('cita_eliminada', { citaId: idCita });

    res.json({ mensaje: 'Cita eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar la cita' });
  }
});

module.exports = { router, setEmitirEvento };
