const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const Usuario = require('../modelos/Usuario');
const verificarToken = require('../middlewares/verificarToken');
const verificarRol = require('../middlewares/verificarRol');

// GET /api/usuarios/medicos - listar médicos (admin y recepcionista lo necesitan para asignar citas)
router.get('/medicos', verificarToken, verificarRol('admin', 'recepcionista', 'medico'), async (req, res) => {
  try {
    const listaMedicos = await Usuario.findAll({
      where: { rol: 'medico' },
      attributes: ['id', 'nombre', 'apellidos', 'email', 'especialidad']
    });
    res.json(listaMedicos);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener la lista de médicos' });
  }
});

// GET /api/usuarios - listar todos los usuarios (solo admin)
router.get('/', verificarToken, verificarRol('admin'), async (req, res) => {
  try {
    const todosLosUsuarios = await Usuario.findAll({
      attributes: ['id', 'nombre', 'apellidos', 'email', 'rol', 'especialidad']
    });
    res.json(todosLosUsuarios);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener usuarios' });
  }
});

// POST /api/usuarios/medico - crear un médico (solo admin)
router.post('/medico', verificarToken, verificarRol('admin'), async (req, res) => {
  const { nombre, apellidos, email, contrasena, especialidad } = req.body;

  if (!nombre || !apellidos || !email || !contrasena) {
    return res.status(400).json({ mensaje: 'Nombre, apellidos, email y contraseña son obligatorios' });
  }

  try {
    const yaExiste = await Usuario.findOne({ where: { email } });
    if (yaExiste) {
      return res.status(400).json({ mensaje: 'Ya existe un usuario registrado con ese email' });
    }

    const contrasenaHasheada = await bcrypt.hash(contrasena, 10);

    const nuevoMedico = await Usuario.create({
      nombre,
      apellidos,
      email,
      contrasena: contrasenaHasheada,
      rol: 'medico',
      especialidad: especialidad || null
    });

    res.status(201).json({
      mensaje: 'Médico creado correctamente',
      medico: {
        id: nuevoMedico.id,
        nombre: nuevoMedico.nombre,
        apellidos: nuevoMedico.apellidos,
        email: nuevoMedico.email,
        especialidad: nuevoMedico.especialidad
      }
    });
  } catch (error) {
    console.error('Error al crear médico:', error);
    res.status(500).json({ mensaje: 'Error al crear el médico' });
  }
});

// POST /api/usuarios/recepcionista - crear recepcionista (solo admin)
router.post('/recepcionista', verificarToken, verificarRol('admin'), async (req, res) => {
  const { nombre, apellidos, email, contrasena } = req.body;

  if (!nombre || !apellidos || !email || !contrasena) {
    return res.status(400).json({ mensaje: 'Todos los campos son obligatorios' });
  }

  try {
    const yaExiste = await Usuario.findOne({ where: { email } });
    if (yaExiste) {
      return res.status(400).json({ mensaje: 'Ya existe un usuario con ese email' });
    }

    const contrasenaHasheada = await bcrypt.hash(contrasena, 10);

    const nuevaRecepcionista = await Usuario.create({
      nombre,
      apellidos,
      email,
      contrasena: contrasenaHasheada,
      rol: 'recepcionista'
    });

    res.status(201).json({
      mensaje: 'Recepcionista creada correctamente',
      recepcionista: {
        id: nuevaRecepcionista.id,
        nombre: nuevaRecepcionista.nombre,
        apellidos: nuevaRecepcionista.apellidos,
        email: nuevaRecepcionista.email
      }
    });
  } catch (error) {
    console.error('Error al crear recepcionista:', error);
    res.status(500).json({ mensaje: 'Error al crear la recepcionista' });
  }
});

// PUT /api/usuarios/:id - editar usuario (solo admin)
router.put('/:id', verificarToken, verificarRol('admin'), async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id);

    if (!usuario) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }

    const { nombre, apellidos, email, especialidad, contrasena } = req.body;
    const campos = { nombre, apellidos, email, especialidad: especialidad || null };

    if (contrasena) {
      campos.contrasena = await bcrypt.hash(contrasena, 10);
    }

    await usuario.update(campos);

    res.json({
      mensaje: 'Usuario actualizado correctamente',
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        apellidos: usuario.apellidos,
        email: usuario.email,
        rol: usuario.rol,
        especialidad: usuario.especialidad
      }
    });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ mensaje: 'Ya existe un usuario con ese email' });
    }
    console.error('Error al actualizar usuario:', error);
    res.status(500).json({ mensaje: 'Error al actualizar el usuario' });
  }
});

// DELETE /api/usuarios/:id - eliminar usuario (solo admin)
router.delete('/:id', verificarToken, verificarRol('admin'), async (req, res) => {
  try {
    if (parseInt(req.params.id) === req.usuario.id) {
      return res.status(400).json({ mensaje: 'No puedes eliminar tu propia cuenta' });
    }

    const usuario = await Usuario.findByPk(req.params.id);

    if (!usuario) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }

    await usuario.destroy();
    res.json({ mensaje: 'Usuario eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    res.status(500).json({ mensaje: 'Error al eliminar el usuario' });
  }
});

module.exports = router;
