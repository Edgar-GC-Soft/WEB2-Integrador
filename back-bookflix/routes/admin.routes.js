const router = require('express').Router();
const c = require('../controlador/admin.controller');
const { verificarToken, requerirRol } = require('../middleware/auth');

router.use(verificarToken, requerirRol('administrador'));
router.post('/buscar', c.buscar);
router.post('/previsualizar', c.previsualizar);
router.post('/importar', c.importar);
router.get('/libros', c.listar);
router.put('/libros/:id/estado', c.cambiarEstado);
router.delete('/libros/:id', c.eliminar);

module.exports = router;
