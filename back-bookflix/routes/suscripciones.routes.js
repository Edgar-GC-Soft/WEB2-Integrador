const router = require('express').Router();
const c = require('../controlador/suscripciones.controller');
const { verificarToken } = require('../middleware/auth');

router.get('/planes', c.planes); // publica: los visitantes tambien pueden ver los planes
router.get('/estado', verificarToken, c.estado);
router.post('/orden', verificarToken, c.crearOrden);
router.post('/capturar/:orderId', verificarToken, c.capturarOrden);
router.post('/reanudar-pendiente', verificarToken, c.reanudarPagoPendiente);

module.exports = router;
