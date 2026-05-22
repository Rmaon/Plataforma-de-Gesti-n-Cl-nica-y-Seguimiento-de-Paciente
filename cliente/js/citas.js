let listaCitasGlobal = [];

document.addEventListener('DOMContentLoaded', async () => {
  const usuarioActual = verificarSesion();
  if (!usuarioActual) return;

  document.getElementById('nombre-usuario').textContent = `${usuarioActual.nombre} ${usuarioActual.apellidos}`;
  document.getElementById('btn-cerrar-sesion').addEventListener('click', cerrarSesion);

  // Ocultar acciones según rol
  if (usuarioActual.rol === 'medico') {
    document.getElementById('seccion-nueva-cita')?.style.setProperty('display', 'none');
  }
  if (usuarioActual.rol !== 'admin') {
    document.querySelectorAll('.solo-admin').forEach(el => el.style.display = 'none');
  }

  await cargarCitas();
  await cargarSelectores();
  configurarFormularioCita(usuarioActual);
  configurarFiltros();
  configurarWebSocket(() => cargarCitas());
});

async function cargarCitas() {
  const respuesta = await llamarAPI('/citas');
  if (!respuesta) return;

  listaCitasGlobal = await respuesta.json();
  renderizarTablaCitas(listaCitasGlobal);
}

async function cargarSelectores() {
  const respuestaMedicos = await llamarAPI('/usuarios/medicos');
  if (!respuestaMedicos) return;

  const medicos = await respuestaMedicos.json();

  const selectMedico = document.getElementById('cita-medico');
  if (selectMedico) {
    selectMedico.innerHTML = '<option value="">-- Selecciona un médico --</option>' +
      medicos.map(m => `<option value="${m.id}">Dr. ${m.nombre} ${m.apellidos} - ${m.especialidad || 'General'}</option>`).join('');
  }

  const respuestaPacientes = await llamarAPI('/pacientes');
  if (!respuestaPacientes) return;

  const pacientes = await respuestaPacientes.json();
  const selectPaciente = document.getElementById('cita-paciente');
  if (selectPaciente) {
    selectPaciente.innerHTML = '<option value="">-- Selecciona un paciente --</option>' +
      pacientes.map(p => `<option value="${p.id}">${p.nombre} ${p.apellidos} ${p.dni ? '- ' + p.dni : ''}</option>`).join('');
  }
}

function renderizarTablaCitas(citas) {
  const cuerpoTabla = document.getElementById('tabla-citas-body');
  const usuarioActual = obtenerUsuario();

  if (citas.length === 0) {
    cuerpoTabla.innerHTML = '<tr><td colspan="7" class="vacio">No hay citas</td></tr>';
    return;
  }

  cuerpoTabla.innerHTML = citas.map(cita => `
    <tr class="fila-${cita.estado}">
      <td>${formatearFecha(cita.fecha)}</td>
      <td>${cita.horaInicio}</td>
      <td>${cita.paciente ? cita.paciente.nombre + ' ' + cita.paciente.apellidos : '-'}</td>
      <td>${cita.medico ? 'Dr. ' + cita.medico.nombre + ' ' + cita.medico.apellidos : '-'}</td>
      <td>${cita.motivo || '-'}</td>
      <td>${etiquetaEstado(cita.estado)}</td>
      <td class="acciones">
        ${generarBotonesCita(cita, usuarioActual)}
      </td>
    </tr>
  `).join('');
}

function generarBotonesCita(cita, usuario) {
  let botones = '';

  if (usuario.rol === 'medico' && cita.medicoId === usuario.id) {
    if (cita.estado === 'pendiente') {
      botones += `<button class="btn btn-pequeno" onclick="cambiarEstado(${cita.id}, 'en_curso')">Iniciar</button>`;
    }
    if (cita.estado === 'en_curso') {
      botones += `<button class="btn btn-pequeno btn-exito" onclick="abrirModalFinalizar(${cita.id})">Finalizar</button>`;
    }
  }

  if ((usuario.rol === 'recepcionista' || usuario.rol === 'admin') && cita.estado !== 'finalizada' && cita.estado !== 'cancelada') {
    botones += `<button class="btn btn-pequeno btn-aviso" onclick="cancelarCita(${cita.id})">Cancelar</button>`;
  }

  if (usuario.rol === 'admin') {
    botones += `<button class="btn btn-pequeno btn-peligro" onclick="eliminarCita(${cita.id})">Eliminar</button>`;
  }

  return botones || '-';
}

function configurarFormularioCita(usuario) {
  if (usuario.rol === 'medico') return;

  const formulario = document.getElementById('formulario-cita');
  if (!formulario) return;

  formulario.addEventListener('submit', async (e) => {
    e.preventDefault();

    const datosCita = {
      pacienteId: document.getElementById('cita-paciente').value,
      medicoId: document.getElementById('cita-medico').value,
      fecha: document.getElementById('cita-fecha').value,
      horaInicio: document.getElementById('cita-hora-inicio').value,
      horaFin: document.getElementById('cita-hora-fin').value || null,
      motivo: document.getElementById('cita-motivo').value
    };

    const respuesta = await llamarAPI('/citas', {
      method: 'POST',
      body: JSON.stringify(datosCita)
    });

    if (respuesta && respuesta.ok) {
      mostrarAlerta('Cita creada correctamente', 'exito');
      formulario.reset();
      await cargarCitas();
    } else if (respuesta) {
      const error = await respuesta.json();
      mostrarAlerta(error.mensaje, 'error');
    }
  });
}

function configurarFiltros() {
  const filtroPorEstado = document.getElementById('filtro-estado');
  if (filtroPorEstado) {
    filtroPorEstado.addEventListener('change', () => {
      const estadoSeleccionado = filtroPorEstado.value;
      const citasFiltradas = estadoSeleccionado
        ? listaCitasGlobal.filter(c => c.estado === estadoSeleccionado)
        : listaCitasGlobal;
      renderizarTablaCitas(citasFiltradas);
    });
  }

  const filtroPorFecha = document.getElementById('filtro-fecha');
  if (filtroPorFecha) {
    filtroPorFecha.addEventListener('change', () => {
      const fechaSeleccionada = filtroPorFecha.value;
      const citasFiltradas = fechaSeleccionada
        ? listaCitasGlobal.filter(c => String(c.fecha).substring(0, 10) === fechaSeleccionada)
        : listaCitasGlobal;
      renderizarTablaCitas(citasFiltradas);
    });
  }
}

async function cambiarEstado(idCita, nuevoEstado) {
  const respuesta = await llamarAPI(`/citas/${idCita}/estado`, {
    method: 'PUT',
    body: JSON.stringify({ estado: nuevoEstado })
  });

  if (respuesta && respuesta.ok) {
    mostrarAlerta('Estado actualizado', 'exito');
    await cargarCitas();
  } else if (respuesta) {
    const error = await respuesta.json();
    mostrarAlerta(error.mensaje, 'error');
  }
}

function abrirModalFinalizar(idCita) {
  const modal = document.getElementById('modal-finalizar');
  if (!modal) return;

  modal.style.display = 'flex';
  document.getElementById('cita-id-finalizar').value = idCita;

  document.getElementById('btn-confirmar-finalizar').onclick = async () => {
    const observaciones = document.getElementById('observaciones').value;
    const diagnostico = document.getElementById('diagnostico').value;
    const tratamiento = document.getElementById('tratamiento').value;

    const respuesta = await llamarAPI(`/citas/${idCita}/estado`, {
      method: 'PUT',
      body: JSON.stringify({
        estado: 'finalizada',
        observaciones,
        diagnostico,
        tratamiento
      })
    });

    if (respuesta && respuesta.ok) {
      mostrarAlerta('Cita finalizada. Historial actualizado.', 'exito');
      cerrarModal();
      await cargarCitas();
    } else if (respuesta) {
      const error = await respuesta.json();
      mostrarAlerta(error.mensaje, 'error');
    }
  };

  document.getElementById('btn-cerrar-modal').onclick = cerrarModal;
  modal.onclick = (e) => { if (e.target === modal) cerrarModal(); };
}

function cerrarModal() {
  const modal = document.getElementById('modal-finalizar');
  if (modal) {
    modal.style.display = 'none';
    document.getElementById('observaciones').value = '';
    document.getElementById('diagnostico').value = '';
    document.getElementById('tratamiento').value = '';
  }
}

async function cancelarCita(idCita) {
  if (!confirm('¿Confirmas que quieres cancelar esta cita?')) return;

  const respuesta = await llamarAPI(`/citas/${idCita}/cancelar`, { method: 'PUT' });

  if (respuesta && respuesta.ok) {
    mostrarAlerta('Cita cancelada', 'exito');
    await cargarCitas();
  } else if (respuesta) {
    const error = await respuesta.json();
    mostrarAlerta(error.mensaje, 'error');
  }
}

async function eliminarCita(idCita) {
  if (!confirm('¿Seguro que quieres eliminar esta cita permanentemente?')) return;

  const respuesta = await llamarAPI(`/citas/${idCita}`, { method: 'DELETE' });

  if (respuesta && respuesta.ok) {
    mostrarAlerta('Cita eliminada', 'exito');
    await cargarCitas();
  } else if (respuesta) {
    const error = await respuesta.json();
    mostrarAlerta(error.mensaje, 'error');
  }
}
