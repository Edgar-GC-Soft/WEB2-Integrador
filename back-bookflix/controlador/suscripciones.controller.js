const suscripcionService = require('../services/suscripcion.service');
const { asyncHandler } = require('../middleware/errores');

// Muestra los planes disponibles
exports.planes = (req, res) => res.json(suscripcionService.infoPlanes());

exports.estado = asyncHandler(async (req, res) => {
  res.json(await suscripcionService.obtenerPlan(req.usuario.id));
});

exports.crearOrden = asyncHandler(async (req, res) => {
  res.status(201).json(await suscripcionService.crearOrden(req.usuario.id));
});

exports.capturarOrden = asyncHandler(async (req, res) => {
  res.json(await suscripcionService.capturarOrden(req.usuario.id, req.params.orderId));
});

exports.reanudarPagoPendiente = asyncHandler(async (req, res) => {
  res.json(await suscripcionService.reanudarPagoPendiente(req.usuario.id));
});
