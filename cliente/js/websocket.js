let conexionWs = null;
let intentosReconexion = 0;
const MAX_INTENTOS = 5;

function conectarWebSocket(callbackMensaje) {
  if (conexionWs && conexionWs.readyState === WebSocket.OPEN) return;

  conexionWs = new WebSocket(URL_WS);

  conexionWs.onopen = () => {
    console.log('WebSocket conectado');
    intentosReconexion = 0;
  };

  conexionWs.onmessage = (evento) => {
    try {
      const mensaje = JSON.parse(evento.data);
      if (typeof callbackMensaje === 'function') {
        callbackMensaje(mensaje);
      }
    } catch (e) {
      console.error('Error al parsear mensaje WebSocket:', e);
    }
  };

  conexionWs.onclose = () => {
    console.log('WebSocket desconectado');
    if (intentosReconexion < MAX_INTENTOS) {
      intentosReconexion++;
      setTimeout(() => conectarWebSocket(callbackMensaje), 3000);
    }
  };

  conexionWs.onerror = (error) => {
    console.error('Error WebSocket:', error);
  };
}
