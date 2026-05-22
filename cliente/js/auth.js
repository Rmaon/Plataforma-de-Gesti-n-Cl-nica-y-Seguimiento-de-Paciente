document.addEventListener('DOMContentLoaded', () => {
  // Si ya hay sesión activa, redirigir al panel
  if (obtenerToken()) {
    window.location.href = '/panel.html';
    return;
  }

  const formularioLogin = document.getElementById('formulario-login');

  formularioLogin.addEventListener('submit', async (e) => {
    e.preventDefault();

    const emailIntroducido = document.getElementById('email').value.trim();
    const contrasenaIntroducida = document.getElementById('contrasena').value;
    const botonEnviar = formularioLogin.querySelector('button[type="submit"]');

    if (!emailIntroducido || !contrasenaIntroducida) {
      mostrarAlerta('Por favor, rellena todos los campos', 'aviso');
      return;
    }

    botonEnviar.disabled = true;
    botonEnviar.textContent = 'Entrando...';

    try {
      const respuesta = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailIntroducido,
          contrasena: contrasenaIntroducida
        })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        mostrarAlerta(datos.mensaje || 'Error al iniciar sesión', 'error');
        return;
      }

      localStorage.setItem('token', datos.token);
      localStorage.setItem('usuario', JSON.stringify(datos.usuario));

      window.location.href = '/panel.html';
    } catch (error) {
      mostrarAlerta('No se pudo conectar con el servidor', 'error');
    } finally {
      botonEnviar.disabled = false;
      botonEnviar.textContent = 'Entrar';
    }
  });
});
