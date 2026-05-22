const bcrypt = require('bcryptjs');
const Usuario = require('../modelos/Usuario');
const Paciente = require('../modelos/Paciente');
const Cita = require('../modelos/Cita');
const Configuracion = require('../modelos/Configuracion');

const CLAVE_SEED = 'seed_inicial_v1';

async function ejecutarSemilla() {
  const yaRealizada = await Configuracion.findByPk(CLAVE_SEED);
  if (yaRealizada) return;

  console.log('Cargando datos iniciales...');

  const hash = await bcrypt.hash('password123', 10);

  // -- Usuarios de ejemplo --
  const [medico] = await Usuario.findOrCreate({
    where: { email: 'carlos.martinez@clinica.com' },
    defaults: {
      nombre: 'Carlos',
      apellidos: 'Martínez López',
      contrasena: hash,
      rol: 'medico',
      especialidad: 'Medicina General'
    }
  });

  await Usuario.findOrCreate({
    where: { email: 'laura.fernandez@clinica.com' },
    defaults: {
      nombre: 'Laura',
      apellidos: 'Fernández Díaz',
      contrasena: hash,
      rol: 'recepcionista',
      especialidad: null
    }
  });

  // -- Pacientes de ejemplo --
  const [p1] = await Paciente.findOrCreate({
    where: { dni: '12345678A' },
    defaults: {
      nombre: 'Manuel',
      apellidos: 'Rodríguez García',
      fechaNacimiento: '1975-03-22',
      telefono: '612345678',
      email: 'manuel.rodriguez@email.com',
      direccion: 'Calle Mayor 12, Madrid'
    }
  });

  const [p2] = await Paciente.findOrCreate({
    where: { dni: '23456789B' },
    defaults: {
      nombre: 'Pilar',
      apellidos: 'López Sánchez',
      fechaNacimiento: '1982-07-11',
      telefono: '623456789',
      email: 'pilar.lopez@email.com',
      direccion: 'Av. Constitución 5, Sevilla'
    }
  });

  // -- Citas de ejemplo --
  const hoy = new Date().toISOString().split('T')[0];
  const manana = new Date(Date.now() + 86_400_000).toISOString().split('T')[0];

  await Cita.create({
    pacienteId: p1.id,
    medicoId: medico.id,
    fecha: hoy,
    horaInicio: '09:00:00',
    horaFin: '09:30:00',
    estado: 'pendiente',
    motivo: 'Revisión anual'
  });

  await Cita.create({
    pacienteId: p2.id,
    medicoId: medico.id,
    fecha: manana,
    horaInicio: '10:00:00',
    horaFin: '10:30:00',
    estado: 'pendiente',
    motivo: 'Primera consulta'
  });

  // Marcar el seed como realizado para no volver a ejecutarlo
  await Configuracion.create({ clave: CLAVE_SEED, valor: new Date().toISOString() });

  console.log('--------------------------------------------');
  console.log('Datos iniciales cargados:');
  console.log('  Médico:          carlos.martinez@clinica.com');
  console.log('  Recepcionista:   laura.fernandez@clinica.com');
  console.log('  Contraseña:      password123');
  console.log('  Pacientes:       2  |  Citas: 2');
  console.log('--------------------------------------------');
}

module.exports = { ejecutarSemilla };
