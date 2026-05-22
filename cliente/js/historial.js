document.addEventListener('DOMContentLoaded', async () => {
  const usuarioActual = verificarSesion();
  if (!usuarioActual) return;

  document.getElementById('nombre-usuario').textContent = `${usuarioActual.nombre} ${usuarioActual.apellidos}`;
  document.getElementById('btn-cerrar-sesion').addEventListener('click', cerrarSesion);

  // Recepcionista no puede ver historiales
  if (usuarioActual.rol === 'recepcionista') {
    document.getElementById('contenido-historial').innerHTML =
      '<p class="error-permiso">No tienes permisos para ver historiales clínicos.</p>';
    return;
  }

  // Obtener el id del paciente desde la URL
  const parametrosURL = new URLSearchParams(window.location.search);
  const idPaciente = parametrosURL.get('pacienteId');

  if (!idPaciente) {
    await cargarSelectorPaciente();
  } else {
    await cargarHistorialPaciente(idPaciente);
  }

  // Mostrar formulario de nueva entrada solo para médico y admin
  configurarFormularioEntrada(usuarioActual, idPaciente);
});

async function cargarSelectorPaciente() {
  const respuesta = await llamarAPI('/pacientes');
  if (!respuesta) return;

  const pacientes = await respuesta.json();
  const contenedor = document.getElementById('contenido-historial');

  contenedor.innerHTML = `
    <div class="selector-paciente">
      <h3>Selecciona un paciente para ver su historial</h3>
      <input type="text" id="buscar-para-historial" placeholder="Buscar por nombre o DNI..." class="input-busqueda">
      <div id="lista-pacientes-historial" class="lista-pacientes"></div>
    </div>
  `;

  const listaPacientes = document.getElementById('lista-pacientes-historial');
  const renderizarLista = (pacientesFiltrados) => {
    listaPacientes.innerHTML = pacientesFiltrados.map(p => `
      <div class="item-paciente" onclick="window.location.href='/historial.html?pacienteId=${p.id}'">
        <strong>${p.nombre} ${p.apellidos}</strong>
        <span>${p.dni || 'Sin DNI'} · ${formatearFecha(p.fechaNacimiento)}</span>
      </div>
    `).join('');
  };

  renderizarLista(pacientes);

  document.getElementById('buscar-para-historial').addEventListener('input', (e) => {
    const texto = e.target.value.toLowerCase();
    const filtrados = pacientes.filter(p =>
      `${p.nombre} ${p.apellidos}`.toLowerCase().includes(texto) ||
      (p.dni && p.dni.toLowerCase().includes(texto))
    );
    renderizarLista(filtrados);
  });
}

async function cargarHistorialPaciente(idPaciente) {
  const [respuestaPaciente, respuestaHistorial] = await Promise.all([
    llamarAPI(`/pacientes/${idPaciente}`),
    llamarAPI(`/historial/${idPaciente}`)
  ]);

  if (!respuestaPaciente || !respuestaHistorial) return;

  const paciente = await respuestaPaciente.json();
  const historial = await respuestaHistorial.json();

  document.getElementById('titulo-paciente').textContent =
    `Historial de ${paciente.nombre} ${paciente.apellidos}`;

  const contenedor = document.getElementById('contenido-historial');

  if (!historial.entradas || historial.entradas.length === 0) {
    contenedor.innerHTML = `
      <p class="vacio">Este paciente todavía no tiene entradas en su historial clínico.</p>
    `;
    return;
  }

  // Mostrar de más reciente a más antiguo
  const entradasOrdenadas = [...historial.entradas].reverse();

  contenedor.innerHTML = entradasOrdenadas.map((entrada, indice) => `
    <div class="entrada-historial">
      <div class="entrada-cabecera">
        <span class="entrada-fecha">${formatearFechaHora(entrada.fecha)}</span>
        <span class="entrada-numero">Entrada #${historial.entradas.length - indice}</span>
      </div>
      <div class="entrada-cuerpo">
        ${entrada.observaciones ? `
          <div class="campo-historial">
            <label>Observaciones</label>
            <p>${entrada.observaciones}</p>
          </div>` : ''}
        ${entrada.diagnostico ? `
          <div class="campo-historial">
            <label>Diagnóstico</label>
            <p>${entrada.diagnostico}</p>
          </div>` : ''}
        ${entrada.tratamiento ? `
          <div class="campo-historial">
            <label>Tratamiento</label>
            <p>${entrada.tratamiento}</p>
          </div>` : ''}
      </div>
    </div>
  `).join('');
}

function configurarFormularioEntrada(usuario, idPaciente) {
  if (!idPaciente) return;

  const formulario = document.getElementById('formulario-nueva-entrada');
  if (!formulario) return;

  formulario.style.display = 'block';

  formulario.addEventListener('submit', async (e) => {
    e.preventDefault();

    const datos = {
      observaciones: document.getElementById('entrada-observaciones').value,
      diagnostico: document.getElementById('entrada-diagnostico').value,
      tratamiento: document.getElementById('entrada-tratamiento').value
    };

    const respuesta = await llamarAPI(`/historial/${idPaciente}`, {
      method: 'POST',
      body: JSON.stringify(datos)
    });

    if (respuesta && respuesta.ok) {
      mostrarAlerta('Entrada añadida al historial', 'exito');
      formulario.reset();
      await cargarHistorialPaciente(idPaciente);
    } else if (respuesta) {
      const error = await respuesta.json();
      mostrarAlerta(error.mensaje, 'error');
    }
  });
}
