const router = require('express').Router();
const c = require('../controlador/libros.controller');
const { verificarToken } = require('../middleware/auth');

// Este grupo pide una sesión iniciada.
router.use(verificarToken);
// /api/libros/categorias · Lista las categorías. Va antes de /:id para que Express reconozca la palabra categorias.
// Llama a categorias() en libros.controller.js.
router.get('/categorias', c.categorias);
// /api/libros · Devuelve el catálogo de libros activos con filtros.
// Llama a listar() en libros.controller.js.
router.get('/', c.listar);
// /api/libros/:id · Muestra el detalle de un libro activo.
// Llama a obtener() en libros.controller.js.
router.get('/:id', c.obtener);

module.exports = router;
