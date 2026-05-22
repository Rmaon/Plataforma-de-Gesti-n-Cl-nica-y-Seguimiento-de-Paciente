const express = require('express');
const router = express.Router();
const { faker } = require('@faker-js/faker/locale/es');
const Paciente = require('../modelos/Paciente');
const verificarToken = require('../middlewares/verificarToken');
const verificarRol = require('../middlewares/verificarRol');

// POST /api/pacientes/generar/:cantidad - generar pacientes de prueba (solo admin)
// Esta ruta va ANTES de /:id para que no haya conflicto
router.post('/generar/:cantidad', verificarToken, verificarRol('admin'), async (req, res) => {
  const cantidad = parseInt(req.params.cantidad);

  if (isNaN(cantidad) || cantidad < 1 || cantidad > 200) {
    return res.status(400).json({ mensaje: 'La cantidad debe ser un número entre 1 y 200' });
  }

  try {
    const pacientesCreados = [];

    for (let i = 0; i < cantidad; i++) {
      const nombreGenerado = faker.person.firstName();
      const apellidosGenerados = `${faker.person.lastName()} ${faker.person.lastName()}`;

      const paciente = await Paciente.create({
        nombre: nombreGenerado,
        apellidos: apellidosGenerados,
        dni: faker.string.alphanumeric({ length: 8, casing: 'upper' }) + 'A',
        fechaNacimiento: faker.date.birthdate({ min: 18, max: 85, mode: 'age' }),
        telefono: faker.phone.number('6########'),
        email: faker.internet.email({ firstName: nombreGenerado }).toLowerCase(),
        direccion: faker.location.streetAddress(true)
      });

      pacientesCreados.push(paciente);
    }

    res.status(201).json({
      mensaje: `Se han generado ${cantidad} pacientes correctamente`,
      total: pacientesCreados.length
    });
  } catch (error) {
    console.error('Error al generar pacientes:', error);
    res.status(500).json({ mensaje: 'Error al generar los pacientes' });
  }
});

// GET /api/pacientes - obtener todos los pacientes
router.get('/', verificarToken, async (req, res) => {
  try {
    const listaPacientes = await Paciente.findAll({
      order: [['apellidos', 'ASC'], ['nombre', 'ASC']]
    });
    res.json(listaPacientes);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener los pacientes' });
  }
});

// GET /api/pacientes/:id - obtener un paciente concreto
router.get('/:id', verificarToken, async (req, res) => {
  try {
    const paciente = await Paciente.findByPk(req.params.id);

    if (!paciente) {
      return res.status(404).json({ mensaje: 'Paciente no encontrado' });
    }

    res.json(paciente);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener el paciente' });
  }
});

// POST /api/pacientes - crear paciente (recepcionista o admin)
router.post('/', verificarToken, verificarRol('admin', 'recepcionista'), async (req, res) => {
  const { nombre, apellidos, dni, fechaNacimiento, telefono, email, direccion } = req.body;

  if (!nombre || !apellidos) {
    return res.status(400).json({ mensaje: 'El nombre y apellidos son obligatorios' });
  }

  try {
    const nuevoPaciente = await Paciente.create({
      nombre,
      apellidos,
      dni: dni || null,
      fechaNacimiento: fechaNacimiento || null,
      telefono: telefono || null,
      email: email || null,
      direccion: direccion || null
    });

    res.status(201).json({ mensaje: 'Paciente registrado correctamente', paciente: nuevoPaciente });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ mensaje: 'Ya existe un paciente con ese DNI' });
    }
    console.error('Error al crear paciente:', error);
    res.status(500).json({ mensaje: 'Error al registrar el paciente' });
  }
});

// PUT /api/pacientes/:id - editar paciente (recepcionista o admin)
router.put('/:id', verificarToken, verificarRol('admin', 'recepcionista'), async (req, res) => {
  try {
    const paciente = await Paciente.findByPk(req.params.id);

    if (!paciente) {
      return res.status(404).json({ mensaje: 'Paciente no encontrado' });
    }

    const { nombre, apellidos, dni, fechaNacimiento, telefono, email, direccion } = req.body;
    await paciente.update({ nombre, apellidos, dni, fechaNacimiento, telefono, email, direccion });

    res.json({ mensaje: 'Datos del paciente actualizados', paciente });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar el paciente' });
  }
});

// DELETE /api/pacientes/:id - eliminar paciente (solo admin)
router.delete('/:id', verificarToken, verificarRol('admin'), async (req, res) => {
  try {
    const paciente = await Paciente.findByPk(req.params.id);

    if (!paciente) {
      return res.status(404).json({ mensaje: 'Paciente no encontrado' });
    }

    await paciente.destroy();
    res.json({ mensaje: 'Paciente eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar el paciente' });
  }
});

module.exports = router;
