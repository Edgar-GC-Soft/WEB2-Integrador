const router = require('express').Router();
const c = require('../controlador/lector.controller');
const { verificarToken, requerirSuscripcion } = require('../middleware/auth');

// Este grupo pide una sesión iniciada.
router.use(verificarToken);
// /api/lector/preferencias · Muestra los ajustes del lector.
// Llama a obtenerPreferencias() en lector.controller.js.
router.get('/preferencias', c.obtenerPreferencias);
// /api/lector/preferencias · Guarda los ajustes del lector para un suscriptor.
// Llama a guardarPreferencias() en lector.controller.js.
router.put('/preferencias', requerirSuscripcion, c.guardarPreferencias);
// /api/lector/:id/fragmento/:n · Devuelve la parte del libro indicada por :n.
// Llama a fragmento() en lector.controller.js.
router.get('/:id/fragmento/:n', c.fragmento);
// /api/lector/:id/lectura · Registra que el usuario abrió el libro.
// Llama a registrarLectura() en lector.controller.js.
router.post('/:id/lectura', c.registrarLectura);
// /api/lector/:id/punto · Recupera dónde se quedó el suscriptor.
// Llama a obtenerPunto() en lector.controller.js.
router.get('/:id/punto', c.obtenerPunto);
// /api/lector/:id/punto · Guarda dónde se quedó el suscriptor.
// Llama a guardarPunto() en lector.controller.js.
router.put('/:id/punto', c.guardarPunto);

module.exports = router;
