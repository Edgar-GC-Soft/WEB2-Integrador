const recomendacionService = require('../services/recomendacion.service');
const { asyncHandler } = require('../middleware/errores');

// Devuelve recomendaciones para la cuenta que inició sesión.
// Llama a obtenerParaUsuario() en recomendacion.service.js.
exports.obtener = asyncHandler(async (req, res) => {
  res.json(await recomendacionService.obtenerParaUsuario(req.usuario.id));
});
