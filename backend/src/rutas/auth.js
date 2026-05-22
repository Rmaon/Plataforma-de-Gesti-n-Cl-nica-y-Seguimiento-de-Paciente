const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../modelos/Usuario');
const verificarToken = require('../middlewares/verificarToken');
const verificarRol = require('../middlewares/verificarRol');
require('dotenv').config();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, contrasena } = req.body;

  if (!email || !contrasena) {
    return res.status(400).json({ mensaje: 'El email y la contraseña son obligatorios' });
  }

  try {
    const usuario = await Usuario.findOne({ where: { email } });

    if (!usuario) {
      return res.status(401).json({ mensaje: 'Credenciales incorrectas' });
    }

    const contrasenaCorrecta = await bcrypt.compare(contrasena, usuario.contrasena);

    if (!contrasenaCorrecta) {
      return res.status(401).json({ mensaje: 'Credenciales incorrectas' });
    }

    const token = jwt.sign(
      {
        id: usuario.id,
        nombre: usuario.nombre,
        apellidos: usuario.apellidos,
        email: usuario.email,
        rol: usuario.rol
      },
      process.env.JWT_SECRETO,
      { expiresIn: '8h' }
    );

    res.json({
      token,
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
    console.error('Error en login:', error);
    res.status(500).json({ mensaje: 'Error interno al iniciar sesión' });
  }
});

// POST /api/auth/registro - registrar un nuevo usuario (solo admin)
router.post('/registro', verificarToken, verificarRol('admin'), async (req, res) => {
  const { nombre, apellidos, email, contrasena, rol, especialidad } = req.body;

  if (!nombre || !apellidos || !email || !contrasena || !rol) {
    return res.status(400).json({ mensaje: 'Nombre, apellidos, email, contraseña y rol son obligatorios' });
  }

  const rolesValidos = ['admin', 'medico', 'recepcionista'];
  if (!rolesValidos.includes(rol)) {
    return res.status(400).json({ mensaje: `Rol no válido. Usa: ${rolesValidos.join(', ')}` });
  }

  try {
    const yaExiste = await Usuario.findOne({ where: { email } });
    if (yaExiste) {
      return res.status(400).json({ mensaje: 'Ya existe un usuario registrado con ese email' });
    }

    const contrasenaHasheada = await bcrypt.hash(contrasena, 10);

    const nuevoUsuario = await Usuario.create({
      nombre,
      apellidos,
      email,
      contrasena: contrasenaHasheada,
      rol,
      especialidad: especialidad || null
    });

    res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      usuario: {
        id: nuevoUsuario.id,
        nombre: nuevoUsuario.nombre,
        apellidos: nuevoUsuario.apellidos,
        email: nuevoUsuario.email,
        rol: nuevoUsuario.rol,
        especialidad: nuevoUsuario.especialidad
      }
    });
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ mensaje: 'Error interno al registrar el usuario' });
  }
});

module.exports = router;
