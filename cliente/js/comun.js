const URL_API = '/api';
const URL_WS = `ws://${location.host}`;

function obtenerToken() {
  return localStorage.getItem('token');
}

function obtenerUsuario() {
  const datos = localStorage.getItem('usuario');
  return datos ? JSON.parse(datos) : null;
}

function cerrarSesion() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  window.location.href = '/index.html';
}

function verificarSesion() {
  const token = obtenerToken();
  if (!token) {
    window.location.href = '/index.html';
    return null;
  }
  return obtenerUsuario();
}

async function llamarAPI(endpoint, opciones = {}) {
  const token = obtenerToken();

  const cabeceras = {
    'Content-Type': 'application/json',
    ...(opciones.headers || {})
  };

  if (token) {
    cabeceras['Authorization'] = `Bearer ${token}`;
  }

  try {
    const respuesta = await fetch(`${URL_API}${endpoint}`, {
      ...opciones,
      headers: cabeceras
    });

    if (respuesta.status === 401) {
      cerrarSesion();
      return null;
    }

    return respuesta;
  } catch (error) {
    console.error('Error de red:', error);
    mostrarAlerta('Error de conexión con el servidor', 'error');
    return null;
  }
}

function mostrarAlerta(mensaje, tipo = 'info') {
  const colores = {
    error: '#f44336',
    exito: '#4caf50',
    info: '#2196f3',
    aviso: '#ff9800'
  };

  const alerta = document.createElement('div');
  alerta.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${colores[tipo] || colores.info};
    color: white;
    padding: 12px 20px;
    border-radius: 6px;
    font-size: 14px;
    z-index: 9999;
    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    max-width: 350px;
  `;
  alerta.textContent = mensaje;
  document.body.appendChild(alerta);

  setTimeout(() => alerta.remove(), 4000);
}

function formatearFecha(fecha) {
  if (!fecha) return '-';
  const [year, month, day] = String(fecha).substring(0, 10).split('-');
  return `${day}/${month}/${year}`;
}

function formatearFechaHora(fecha) {
  if (!fecha) return '-';
  return new Date(fecha).toLocaleString('es-ES');
}

function etiquetaEstado(estado) {
  const etiquetas = {
    pendiente: '<span class="estado pendiente">Pendiente</span>',
    en_curso: '<span class="estado en-curso">En curso</span>',
    finalizada: '<span class="estado finalizada">Finalizada</span>',
    cancelada: '<span class="estado cancelada">Cancelada</span>'
  };
  return etiquetas[estado] || estado;
}
