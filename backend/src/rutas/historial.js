const express = require('express');
const router = express.Router();
const HistorialClinico = require('../modelos/HistorialClinico');
const verificarToken = require('../middlewares/verificarToken');
const verificarRol = require('../middlewares/verificarRol');

// GET /api/historial/:pacienteId - ver el historial completo de un paciente
router.get('/:pacienteId', verificarToken, verificarRol('admin', 'medico'), async (req, res) => {
  try {
    const idPaciente = parseInt(req.params.pacienteId);
    const historial = await HistorialClinico.findOne({ pacienteId: idPaciente });

    if (!historial) {
      return res.json({ pacienteId: idPaciente, entradas: [] });
    }

    res.json(historial);
  } catch (error) {
    console.error('Error al obtener historial:', error);
    res.status(500).json({ mensaje: 'Error al obtener el historial clínico' });
  }
});

// POST /api/historial/:pacienteId - añadir entrada manual al historial (médico o admin)
router.post('/:pacienteId', verificarToken, verificarRol('admin', 'medico'), async (req, res) => {
  const { observaciones, diagnostico, tratamiento } = req.body;
  const idPaciente = parseInt(req.params.pacienteId);

  try {
    let historialDelPaciente = await HistorialClinico.findOne({ pacienteId: idPaciente });

    if (!historialDelPaciente) {
      historialDelPaciente = new HistorialClinico({
        pacienteId: idPaciente,
        entradas: []
      });
    }

    const nuevaEntrada = {
      fecha: new Date(),
      medicoId: req.usuario.id,
      observaciones: observaciones || '',
      diagnostico: diagnostico || '',
      tratamiento: tratamiento || ''
    };

    historialDelPaciente.entradas.push(nuevaEntrada);
    await historialDelPaciente.save();

    res.status(201).json({
      mensaje: 'Entrada añadida al historial clínico',
      historial: historialDelPaciente
    });
  } catch (error) {
    console.error('Error al añadir entrada al historial:', error);
    res.status(500).json({ mensaje: 'Error al guardar la entrada en el historial' });
  }
});

module.exports = router;
