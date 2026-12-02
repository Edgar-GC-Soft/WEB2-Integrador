const jwt = require('jsonwebtoken');
const config = require('../config/config');
const usuarioModel = require('../models/usuario.model');
const { AppError, asyncHandler } = require('./errores');
const suscripcionService = require('../services/suscripcion.service');

// Valida el token y consulta el rol actual en usuario.model.js.
async function verificarToken(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) {
    return next(new AppError('Debes iniciar sesión', 401, 'NO_AUTENTICADO'));
  }
  try {
    const datos = jwt.verify(token, config.jwt.secreto);
    const usuario = await usuarioModel.buscarPorId(datos.id);
    // Las cuentas eliminadas llevan este dominio y sus tokens dejan de servir.
    if (!usuario || usuario.correo.endsWith('@bookflix.invalid')) {
      throw new Error('cuenta inexistente o eliminada');
    }
    req.usuario = { id: usuario.id_usuario, rol: usuario.rol };
    next();
  } catch (e) {
    next(new AppError('Tu sesión expiró. Inicia sesión de nuevo.', 401, 'TOKEN_INVALIDO'));
  }
}

// Permite el acceso a los roles indicados.
const requerirRol = (...roles) => (req, res, next) =>
  roles.includes(req.usuario.rol)
    ? next()
    : next(new AppError('No tienes permiso para esta acción', 403, 'SIN_PERMISO'));

// Consulta el plan vigente antes de permitir el acceso.
const requerirSuscripcion = asyncHandler(async (req, res, next) => {
  const plan = await suscripcionService.obtenerPlan(req.usuario.id);
  if (!plan.esSuscriptor) {
    throw new AppError('Esta función es solo para suscriptores', 403, 'REQUIERE_SUSCRIPCION');
  }
  next();
});

module.exports = { verificarToken, requerirRol, requerirSuscripcion };
