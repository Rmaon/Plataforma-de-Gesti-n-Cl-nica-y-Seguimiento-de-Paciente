const express = require('express');
const http = require('http');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const { graphqlHTTP } = require('express-graphql');
require('dotenv').config();

const { conectarMongo } = require('./config/mongo');
const { sequelize } = require('./config/baseDatos');
const { iniciarWebSocket, emitirEvento } = require('./websocket/manejadorWs');
const { esquema } = require('./graphql/esquema');
const resolvers = require('./graphql/resolvers');

const rutasAuth = require('./rutas/auth');
const rutasUsuarios = require('./rutas/usuarios');
const rutasPacientes = require('./rutas/pacientes');
const { router: rutasCitas, setEmitirEvento } = require('./rutas/citas');
const rutasHistorial = require('./rutas/historial');

// Modelos necesarios para las asociaciones y el sync de Sequelize
const Cita = require('./modelos/Cita');
const Paciente = require('./modelos/Paciente');
const Usuario = require('./modelos/Usuario');
require('./modelos/Configuracion');

const { ejecutarSemilla } = require('./seeders/semilla');

// Definir relaciones entre modelos
Cita.belongsTo(Paciente, { foreignKey: 'pacienteId', as: 'paciente' });
Cita.belongsTo(Usuario, { foreignKey: 'medicoId', as: 'medico' });

const app = express();
const servidor = http.createServer(app);

app.use(cors());
app.use(express.json());

// Servir archivos estáticos del cliente
app.use(express.static(path.join(__dirname, '../../cliente')));

// Inyectamos el emisor de eventos en las rutas de citas
setEmitirEvento(emitirEvento);

// Rutas de la API REST
app.use('/api/auth', rutasAuth);
app.use('/api/usuarios', rutasUsuarios);
app.use('/api/pacientes', rutasPacientes);
app.use('/api/citas', rutasCitas);
app.use('/api/historial', rutasHistorial);

// GraphQL con interfaz GraphiQL para pruebas
app.use('/graphql', graphqlHTTP({
  schema: esquema,
  rootValue: resolvers,
  graphiql: true
}));

// WebSocket
iniciarWebSocket(servidor);

const puerto = process.env.PUERTO || 3000;

async function crearAdminInicial() {
  const adminExiste = await Usuario.findOne({ where: { rol: 'admin' } });

  if (!adminExiste) {
    const contrasenaHash = await bcrypt.hash('admin123', 10);
    await Usuario.create({
      nombre: 'Admin',
      apellidos: 'Principal',
      email: 'admin@clinica.com',
      contrasena: contrasenaHash,
      rol: 'admin'
    });
    console.log('--------------------------------------------');
    console.log('Admin inicial creado:');
    console.log('  Email:      admin@clinica.com');
    console.log('  Contraseña: admin123');
    console.log('--------------------------------------------');
  }
}

async function arrancar() {
  try {
    await conectarMongo();
    await sequelize.sync({ alter: true });
    await crearAdminInicial();
    await ejecutarSemilla();

    servidor.listen(puerto, () => {
      console.log(`Servidor corriendo en http://localhost:${puerto}`);
      console.log(`GraphQL disponible en http://localhost:${puerto}/graphql`);
    });
  } catch (error) {
    console.error('Error al arrancar el servidor:', error);
    process.exit(1);
  }
}

arrancar();
