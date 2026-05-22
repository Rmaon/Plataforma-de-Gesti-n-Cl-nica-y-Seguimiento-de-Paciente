let listaPacientesGlobal = [];

document.addEventListener('DOMContentLoaded', async () => {
  const usuarioActual = verificarSesion();
  if (!usuarioActual) return;

  document.getElementById('nombre-usuario').textContent = `${usuarioActual.nombre} ${usuarioActual.apellidos}`;
  document.getElementById('btn-cerrar-sesion').addEventListener('click', cerrarSesion);

  // El médico no puede crear ni eliminar pacientes
  if (usuarioActual.rol === 'medico') {
    const seccionFormulario = document.getElementById('seccion-nuevo-paciente');
    if (seccionFormulario) seccionFormulario.style.display = 'none';
  }

  if (usuarioActual.rol !== 'admin') {
    document.querySelectorAll('.solo-admin').forEach(el => el.style.display = 'none');
  }

  await cargarPacientes();
  configurarBusqueda();
  configurarFormulario(usuarioActual);
});

async function cargarPacientes() {
  const respuesta = await llamarAPI('/pacientes');
  if (!respuesta) return;

  listaPacientesGlobal = await respuesta.json();
  renderizarTablaPacientes(listaPacientesGlobal);
}

function renderizarTablaPacientes(pacientes) {
  const cuerpoTabla = document.getElementById('tabla-pacientes-body');

  if (pacientes.length === 0) {
    cuerpoTabla.innerHTML = '<tr><td colspan="6" class="vacio">No hay pacientes registrados</td></tr>';
    return;
  }

  const usuarioActual = obtenerUsuario();

  cuerpoTabla.innerHTML = pacientes.map(p => `
    <tr>
      <td>${p.nombre} ${p.apellidos}</td>
      <td>${p.dni || '-'}</td>
      <td>${formatearFecha(p.fechaNacimiento)}</td>
      <td>${p.telefono || '-'}</td>
      <td>${p.email || '-'}</td>
      <td class="acciones">
        ${usuarioActual.rol === 'medico'
          ? `<a href="/historial.html?pacienteId=${p.id}" class="btn btn-pequeno">Ver historial</a>`
          : `
            <button class="btn btn-pequeno" onclick="abrirEdicion(${p.id})">Editar</button>
            <a href="/historial.html?pacienteId=${p.id}" class="btn btn-pequeno btn-secundario">Historial</a>
            ${usuarioActual.rol === 'admin'
              ? `<button class="btn btn-pequeno btn-peligro" onclick="eliminarPaciente(${p.id})">Eliminar</button>`
              : ''}
          `
        }
      </td>
    </tr>
  `).join('');
}

function configurarBusqueda() {
  const inputBusqueda = document.getElementById('buscar-paciente');
  if (!inputBusqueda) return;

  inputBusqueda.addEventListener('input', () => {
    const textoBusqueda = inputBusqueda.value.toLowerCase();
    const pacientesFiltrados = listaPacientesGlobal.filter(p =>
      `${p.nombre} ${p.apellidos}`.toLowerCase().includes(textoBusqueda) ||
      (p.dni && p.dni.toLowerCase().includes(textoBusqueda))
    );
    renderizarTablaPacientes(pacientesFiltrados);
  });
}

function configurarFormulario(usuario) {
  if (usuario.rol === 'medico') return;

  const formulario = document.getElementById('formulario-paciente');
  if (!formulario) return;

  formulario.addEventListener('submit', async (e) => {
    e.preventDefault();

    const idEditando = document.getElementById('paciente-id').value;
    const datosPaciente = {
      nombre: document.getElementById('paciente-nombre').value,
      apellidos: document.getElementById('paciente-apellidos').value,
      dni: document.getElementById('paciente-dni').value,
      fechaNacimiento: document.getElementById('paciente-nacimiento').value,
      telefono: document.getElementById('paciente-telefono').value,
      email: document.getElementById('paciente-email').value,
      direccion: document.getElementById('paciente-direccion').value
    };

    let respuesta;
    if (idEditando) {
      respuesta = await llamarAPI(`/pacientes/${idEditando}`, {
        method: 'PUT',
        body: JSON.stringify(datosPaciente)
      });
    } else {
      respuesta = await llamarAPI('/pacientes', {
        method: 'POST',
        body: JSON.stringify(datosPaciente)
      });
    }

    if (respuesta && respuesta.ok) {
      mostrarAlerta(idEditando ? 'Paciente actualizado' : 'Paciente registrado correctamente', 'exito');
      formulario.reset();
      document.getElementById('paciente-id').value = '';
      document.getElementById('titulo-formulario').textContent = 'Nuevo paciente';
      await cargarPacientes();
    } else if (respuesta) {
      const error = await respuesta.json();
      mostrarAlerta(error.mensaje, 'error');
    }
  });

  document.getElementById('btn-cancelar-edicion')?.addEventListener('click', () => {
    formulario.reset();
    document.getElementById('paciente-id').value = '';
    document.getElementById('titulo-formulario').textContent = 'Nuevo paciente';
  });
}

async function abrirEdicion(idPaciente) {
  const respuesta = await llamarAPI(`/pacientes/${idPaciente}`);
  if (!respuesta) return;

  const paciente = await respuesta.json();

  document.getElementById('paciente-id').value = paciente.id;
  document.getElementById('paciente-nombre').value = paciente.nombre;
  document.getElementById('paciente-apellidos').value = paciente.apellidos;
  document.getElementById('paciente-dni').value = paciente.dni || '';
  document.getElementById('paciente-nacimiento').value = paciente.fechaNacimiento || '';
  document.getElementById('paciente-telefono').value = paciente.telefono || '';
  document.getElementById('paciente-email').value = paciente.email || '';
  document.getElementById('paciente-direccion').value = paciente.direccion || '';
  document.getElementById('titulo-formulario').textContent = 'Editar paciente';

  document.getElementById('seccion-nuevo-paciente').scrollIntoView({ behavior: 'smooth' });
}

async function eliminarPaciente(idPaciente) {
  if (!confirm('¿Seguro que quieres eliminar este paciente? Esta acción no se puede deshacer.')) return;

  const respuesta = await llamarAPI(`/pacientes/${idPaciente}`, { method: 'DELETE' });

  if (respuesta && respuesta.ok) {
    mostrarAlerta('Paciente eliminado', 'exito');
    await cargarPacientes();
  } else if (respuesta) {
    const error = await respuesta.json();
    mostrarAlerta(error.mensaje, 'error');
  }
}
