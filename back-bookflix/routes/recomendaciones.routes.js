const router = require('express').Router();
const c = require('../controlador/recomendaciones.controller');
const { verificarToken } = require('../middleware/auth');

// /api/recomendaciones · Devuelve recomendaciones para la cuenta que inició sesión.
// Llama a obtener() en recomendaciones.controller.js.
router.get('/', verificarToken, c.obtener);

module.exports = router;
