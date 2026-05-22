document.addEventListener('DOMContentLoaded', async () => {
  const usuarioActual = verificarSesion();
  if (!usuarioActual) return;

  // Nombre y rol en la cabecera
  document.getElementById('nombre-usuario').textContent = `${usuarioActual.nombre} ${usuarioActual.apellidos}`;
  document.getElementById('rol-usuario').textContent = usuarioActual.rol.charAt(0).toUpperCase() + usuarioActual.rol.slice(1);

  // Mostrar secciones según el rol
  document.querySelectorAll('[data-rol]').forEach(elemento => {
    const rolesPermitidos = elemento.dataset.rol.split(',');
    if (!rolesPermitidos.includes(usuarioActual.rol)) {
      elemento.style.display = 'none';
    }
  });

  document.getElementById('btn-cerrar-sesion').addEventListener('click', cerrarSesion);

  await cargarResumen();
  configurarWebSocket();
  configurarFormulariosAdmin(usuarioActual);

  if (usuarioActual.rol === 'admin') {
    await cargarListaUsuarios();
    document.getElementById('btn-guardar-usuario').addEventListener('click', guardarUsuario);
    document.getElementById('btn-cancelar-editar').addEventListener('click', cerrarModalEditar);
    document.getElementById('modal-editar-usuario').addEventListener('click', (e) => {
      if (e.target === document.getElementById('modal-editar-usuario')) cerrarModalEditar();
    });
  }
});

async function cargarResumen() {
  await actualizarContadorCitas();
}

// ── Gestión de usuarios (solo admin) ──────────────────────────────────────

async function cargarListaUsuarios() {
  const respuesta = await llamarAPI('/usuarios');
  if (!respuesta || !respuesta.ok) return;

  const usuarios = await respuesta.json();
  const personal = usuarios.filter(u => u.rol !== 'admin');
  const contenedor = document.getElementById('lista-personal');
  const contador = document.getElementById('contador-personal');
  if (!contenedor) return;

  if (contador) contador.textContent = `${personal.length} usuario${personal.length !== 1 ? 's' : ''}`;

  if (personal.length === 0) {
    contenedor.innerHTML = '<p class="vacio">No hay personal registrado</p>';
    return;
  }

  contenedor.innerHTML = personal.map(u => {
    const iniciales = (u.nombre[0] + u.apellidos[0]).toUpperCase();
    const especialidad = u.especialidad || null;
    return `
      <div class="tarjeta-personal">
        <div class="personal-avatar rol-${u.rol}">${iniciales}</div>
        <div class="personal-info">
          <div class="personal-nombre">${u.nombre} ${u.apellidos}</div>
          <div class="personal-email">${u.email}</div>
          ${especialidad ? `<div class="personal-especialidad">${especialidad}</div>` : ''}
        </div>
        <div class="personal-lateral">
          <span class="badge-rol badge-${u.rol}">${u.rol}</span>
          <div class="personal-acciones">
            <button class="btn-icono btn-icono-editar" title="Editar" onclick="abrirModalEditar(${u.id}, '${u.nombre}', '${u.apellidos}', '${u.email}', '${u.especialidad || ''}')">✏️</button>
            <button class="btn-icono btn-icono-eliminar" title="Eliminar" onclick="eliminarUsuario(${u.id})">🗑️</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function abrirModalEditar(id, nombre, apellidos, email, especialidad) {
  document.getElementById('editar-usuario-id').value = id;
  document.getElementById('editar-nombre').value = nombre;
  document.getElementById('editar-apellidos').value = apellidos;
  document.getElementById('editar-email').value = email;
  document.getElementById('editar-especialidad').value = especialidad;
  document.getElementById('editar-contrasena').value = '';
  document.getElementById('modal-editar-usuario').style.display = 'flex';
}

function cerrarModalEditar() {
  document.getElementById('modal-editar-usuario').style.display = 'none';
}

async function guardarUsuario() {
  const id = document.getElementById('editar-usuario-id').value;
  const datos = {
    nombre: document.getElementById('editar-nombre').value,
    apellidos: document.getElementById('editar-apellidos').value,
    email: document.getElementById('editar-email').value,
    especialidad: document.getElementById('editar-especialidad').value
  };
  const contrasena = document.getElementById('editar-contrasena').value;
  if (contrasena) datos.contrasena = contrasena;

  const respuesta = await llamarAPI(`/usuarios/${id}`, {
    method: 'PUT',
    body: JSON.stringify(datos)
  });

  if (respuesta && respuesta.ok) {
    mostrarAlerta('Usuario actualizado correctamente', 'exito');
    cerrarModalEditar();
    await cargarListaUsuarios();
  } else if (respuesta) {
    const error = await respuesta.json();
    mostrarAlerta(error.mensaje, 'error');
  }
}

async function eliminarUsuario(id) {
  if (!confirm('¿Seguro que quieres eliminar este usuario?')) return;

  const respuesta = await llamarAPI(`/usuarios/${id}`, { method: 'DELETE' });

  if (respuesta && respuesta.ok) {
    mostrarAlerta('Usuario eliminado', 'exito');
    await cargarListaUsuarios();
  } else if (respuesta) {
    const error = await respuesta.json();
    mostrarAlerta(error.mensaje, 'error');
  }
}

async function actualizarContadorCitas() {
  try {
    // Contadores: total real de pendientes y en_curso sin importar la fecha
    const respuestaResumen = await llamarAPI('/citas/resumen');
    if (respuestaResumen && respuestaResumen.ok) {
      const { pendientes, enCurso } = await respuestaResumen.json();
      const contadorEl = document.getElementById('contador-pendientes');
      if (contadorEl) contadorEl.textContent = pendientes;
      const contadorEnCurso = document.getElementById('contador-en-curso');
      if (contadorEnCurso) contadorEnCurso.textContent = enCurso;
    }

    // Agenda: solo las citas de hoy
    const respuestaHoy = await llamarAPI('/citas/hoy');
    if (respuestaHoy && respuestaHoy.ok) {
      renderizarAgendaHoy(await respuestaHoy.json());
    } else {
      renderizarAgendaHoy([]);
    }
  } catch (error) {
    console.error('Error al cargar resumen:', error);
    renderizarAgendaHoy([]);
  }
}

function renderizarAgendaHoy(citas) {
  const contenedor = document.getElementById('agenda-hoy');
  if (!contenedor) return;

  if (citas.length === 0) {
    contenedor.innerHTML = '<p class="vacio">No hay citas para hoy</p>';
    return;
  }

  contenedor.innerHTML = citas.map(cita => `
    <div class="tarjeta-cita estado-${cita.estado}">
      <div class="cita-hora">${cita.horaInicio}</div>
      <div class="cita-info">
        <strong>${cita.paciente ? cita.paciente.nombre + ' ' + cita.paciente.apellidos : 'Paciente'}</strong>
        <span class="cita-medico">${cita.medico ? 'Dr. ' + cita.medico.nombre + ' ' + cita.medico.apellidos : ''}</span>
        ${cita.motivo ? `<span class="cita-motivo">${cita.motivo}</span>` : ''}
      </div>
      ${etiquetaEstado(cita.estado)}
    </div>
  `).join('');
}

function configurarWebSocket() {
  conectarWebSocket((mensaje) => {
    const { tipo } = mensaje;

    if (['nueva_cita', 'cita_actualizada', 'cita_eliminada'].includes(tipo)) {
      actualizarContadorCitas();

      const textos = {
        nueva_cita: 'Se ha creado una nueva cita',
        cita_actualizada: 'Una cita ha cambiado de estado',
        cita_eliminada: 'Una cita ha sido eliminada'
      };

      mostrarAlerta(textos[tipo] || 'Actualización recibida', 'info');
    }
  });
}

function configurarFormulariosAdmin(usuario) {
  if (usuario.rol !== 'admin') return;

  // Formulario crear médico
  const formMedico = document.getElementById('form-crear-medico');
  if (formMedico) {
    formMedico.addEventListener('submit', async (e) => {
      e.preventDefault();
      const datos = {
        nombre: document.getElementById('medico-nombre').value,
        apellidos: document.getElementById('medico-apellidos').value,
        email: document.getElementById('medico-email').value,
        contrasena: document.getElementById('medico-contrasena').value,
        especialidad: document.getElementById('medico-especialidad').value
      };

      const respuesta = await llamarAPI('/usuarios/medico', {
        method: 'POST',
        body: JSON.stringify(datos)
      });

      if (respuesta && respuesta.ok) {
        mostrarAlerta('Médico creado correctamente', 'exito');
        formMedico.reset();
      } else if (respuesta) {
        const error = await respuesta.json();
        mostrarAlerta(error.mensaje, 'error');
      }
    });
  }

  // Formulario crear recepcionista
  const formRecep = document.getElementById('form-crear-recepcionista');
  if (formRecep) {
    formRecep.addEventListener('submit', async (e) => {
      e.preventDefault();
      const datos = {
        nombre: document.getElementById('recep-nombre').value,
        apellidos: document.getElementById('recep-apellidos').value,
        email: document.getElementById('recep-email').value,
        contrasena: document.getElementById('recep-contrasena').value
      };

      const respuesta = await llamarAPI('/usuarios/recepcionista', {
        method: 'POST',
        body: JSON.stringify(datos)
      });

      if (respuesta && respuesta.ok) {
        mostrarAlerta('Recepcionista creada correctamente', 'exito');
        formRecep.reset();
      } else if (respuesta) {
        const error = await respuesta.json();
        mostrarAlerta(error.mensaje, 'error');
      }
    });
  }

  // Generar pacientes de prueba
  const btnGenerar = document.getElementById('btn-generar-pacientes');
  if (btnGenerar) {
    btnGenerar.addEventListener('click', async () => {
      const cantidad = parseInt(document.getElementById('cantidad-pacientes').value);
      if (!cantidad || cantidad < 1) {
        mostrarAlerta('Introduce una cantidad válida', 'aviso');
        return;
      }

      btnGenerar.disabled = true;
      btnGenerar.textContent = 'Generando...';

      const respuesta = await llamarAPI(`/pacientes/generar/${cantidad}`, { method: 'POST' });

      if (respuesta && respuesta.ok) {
        const datos = await respuesta.json();
        mostrarAlerta(datos.mensaje, 'exito');
      } else if (respuesta) {
        const error = await respuesta.json();
        mostrarAlerta(error.mensaje, 'error');
      }

      btnGenerar.disabled = false;
      btnGenerar.textContent = 'Generar';
    });
  }
}
