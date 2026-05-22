const WebSocket = require('ws');

let servidorWs;
const clientesConectados = new Set();

function iniciarWebSocket(servidorHttp) {
  servidorWs = new WebSocket.Server({ server: servidorHttp });

  servidorWs.on('connection', (socket, req) => {
    console.log('Cliente WebSocket conectado');
    clientesConectados.add(socket);

    socket.on('close', () => {
      clientesConectados.delete(socket);
      console.log('Cliente WebSocket desconectado');
    });

    socket.on('error', (error) => {
      console.error('Error WebSocket:', error.message);
      clientesConectados.delete(socket);
    });
  });

  console.log('WebSocket iniciado correctamente');
}

function emitirEvento(tipo, datos) {
  const mensaje = JSON.stringify({
    tipo,
    datos,
    timestamp: new Date().toISOString()
  });

  let clientesActivos = 0;
  clientesConectados.forEach(cliente => {
    if (cliente.readyState === WebSocket.OPEN) {
      cliente.send(mensaje);
      clientesActivos++;
    }
  });

  console.log(`Evento '${tipo}' enviado a ${clientesActivos} cliente(s)`);
}

module.exports = { iniciarWebSocket, emitirEvento };
