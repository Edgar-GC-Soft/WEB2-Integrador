const router = require('express').Router();
const c = require('../controlador/suscripciones.controller');
const { verificarToken } = require('../middleware/auth');

// /api/suscripciones/planes · Muestra los planes disponibles, incluso sin sesión.
// Llama a planes() en suscripciones.controller.js.
router.get('/planes', c.planes);
// /api/suscripciones/estado · Consulta el plan de la cuenta.
// Llama a estado() en suscripciones.controller.js.
router.get('/estado', verificarToken, c.estado);
// /api/suscripciones/orden · Crea una orden y devuelve el enlace de PayPal.
// Llama a crearOrden() en suscripciones.controller.js.
router.post('/orden', verificarToken, c.crearOrden);
// /api/suscripciones/capturar/:orderId · Confirma el cobro de la orden aprobada.
// Llama a capturarOrden() en suscripciones.controller.js.
router.post('/capturar/:orderId', verificarToken, c.capturarOrden);
// /api/suscripciones/reanudar-pendiente · Recupera una orden de pago pendiente.
// Llama a reanudarPagoPendiente() en suscripciones.controller.js.
router.post('/reanudar-pendiente', verificarToken, c.reanudarPagoPendiente);

module.exports = router;
