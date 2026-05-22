const jwt = require('jsonwebtoken');
require('dotenv').config();

function verificarToken(req, res, next) {
  const cabecera = req.headers['authorization'];

  if (!cabecera) {
    return res.status(401).json({ mensaje: 'Acceso denegado: token no proporcionado' });
  }

  const partes = cabecera.split(' ');
  if (partes.length !== 2 || partes[0] !== 'Bearer') {
    return res.status(401).json({ mensaje: 'Formato de token inválido' });
  }

  const token = partes[1];

  try {
    const datosUsuario = jwt.verify(token, process.env.JWT_SECRETO);
    req.usuario = datosUsuario;
    next();
  } catch (error) {
    return res.status(401).json({ mensaje: 'Token inválido o expirado' });
  }
}

module.exports = verificarToken;
