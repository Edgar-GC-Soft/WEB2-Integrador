const router = require('express').Router();
const c = require('../controlador/admin.controller');
const { verificarToken, requerirRol } = require('../middleware/auth');

// Este grupo pide sesión y rol de administrador.
router.use(verificarToken, requerirRol('administrador'));
// /api/admin/buscar · Busca libros en fuentes externas.
// Llama a buscar() en admin.controller.js.
router.post('/buscar', c.buscar);
// /api/admin/previsualizar · Muestra el texto antes de importar el libro.
// Llama a previsualizar() en admin.controller.js.
router.post('/previsualizar', c.previsualizar);
// /api/admin/importar · Importa el libro al catálogo.
// Llama a importar() en admin.controller.js.
router.post('/importar', c.importar);
// /api/admin/libros · Lista los libros del panel, incluidos los inactivos.
// Llama a listar() en admin.controller.js.
router.get('/libros', c.listar);
// /api/admin/libros/:id/estado · Cambia la visibilidad del libro en el catálogo.
// Llama a cambiarEstado() en admin.controller.js.
router.put('/libros/:id/estado', c.cambiarEstado);
// /api/admin/libros/:id · Borra el libro y limpia su texto guardado.
// Llama a eliminar() en admin.controller.js.
router.delete('/libros/:id', c.eliminar);

module.exports = router;
