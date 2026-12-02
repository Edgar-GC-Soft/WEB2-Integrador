const lectorService = require('../services/lector.service');
const lecturaModel = require('../models/lectura.model');
const suscripcionService = require('../services/suscripcion.service');
const { asyncHandler, entero } = require('../middleware/errores');

// Devuelve la parte del libro indicada por :n.
// Llama a obtenerFragmento() en lector.service.js.
exports.fragmento = asyncHandler(async (req, res) => {
  res.json(await lectorService.obtenerFragmento(entero(req.params.id), entero(req.params.n, 'fragmento'), req.usuario));
});

// Registra que el usuario abrió el libro.
// Llama a registrarLectura() en lector.service.js.
exports.registrarLectura = asyncHandler(async (req, res) => {
  await lectorService.registrarLectura(req.usuario.id, entero(req.params.id));
  res.status(201).json({ registrado: true });
});

// Recupera dónde se quedó el suscriptor.
// Usa suscripcion.service.js y lectura.model.js.
exports.obtenerPunto = asyncHandler(async (req, res) => {
  const plan = await suscripcionService.obtenerPlan(req.usuario.id);
  res.json({ punto: plan.esSuscriptor ? await lecturaModel.obtenerPunto(req.usuario.id, entero(req.params.id)) : 0 });
});

// Guarda dónde se quedó el suscriptor.
// Usa suscripcion.service.js y lectura.model.js.
exports.guardarPunto = asyncHandler(async (req, res) => {
  const plan = await suscripcionService.obtenerPlan(req.usuario.id);
  if (!plan.esSuscriptor) return res.json({ guardado: false });
  await lecturaModel.guardarPunto(req.usuario.id, entero(req.params.id), entero(req.body.punto, 'punto'));
  res.json({ guardado: true });
});

// Muestra los ajustes del lector.
// Usa suscripcion.service.js y lector.service.js.
exports.obtenerPreferencias = asyncHandler(async (req, res) => {
  const plan = await suscripcionService.obtenerPlan(req.usuario.id);
  res.json(await lectorService.obtenerPreferencias(req.usuario.id, plan.esSuscriptor));
});

// Guarda los ajustes del lector para un suscriptor.
// Llama a guardarPreferencias() en lector.service.js.
exports.guardarPreferencias = asyncHandler(async (req, res) => {
  res.json(await lectorService.guardarPreferencias(req.usuario.id, req.body));
});
