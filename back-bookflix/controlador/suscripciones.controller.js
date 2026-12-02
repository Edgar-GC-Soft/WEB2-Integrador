const suscripcionService = require('../services/suscripcion.service');
const { asyncHandler } = require('../middleware/errores');

// Muestra los planes disponibles, incluso sin sesión.
// Llama a infoPlanes() en suscripcion.service.js.
exports.planes = (req, res) => res.json(suscripcionService.infoPlanes());

// Consulta el plan de la cuenta.
// Llama a obtenerPlan() en suscripcion.service.js.
exports.estado = asyncHandler(async (req, res) => {
  res.json(await suscripcionService.obtenerPlan(req.usuario.id));
});

// Crea una orden y devuelve el enlace de PayPal.
// Llama a crearOrden() en suscripcion.service.js.
exports.crearOrden = asyncHandler(async (req, res) => {
  res.status(201).json(await suscripcionService.crearOrden(req.usuario.id));
});

// Confirma el cobro de la orden aprobada.
// Llama a capturarOrden() en suscripcion.service.js.
exports.capturarOrden = asyncHandler(async (req, res) => {
  res.json(await suscripcionService.capturarOrden(req.usuario.id, req.params.orderId));
});

// Recupera una orden de pago pendiente.
// Llama a reanudarPagoPendiente() en suscripcion.service.js.
exports.reanudarPagoPendiente = asyncHandler(async (req, res) => {
  res.json(await suscripcionService.reanudarPagoPendiente(req.usuario.id));
});
