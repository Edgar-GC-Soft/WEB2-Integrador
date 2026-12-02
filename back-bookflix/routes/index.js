const router = require('express').Router();

// /api/auth reúne las rutas de registro y acceso.
// Este grupo se define en auth.routes.js.
router.use('/auth', require('./auth.routes'));
// /api/usuarios reúne las rutas de cuenta del usuario.
// Este grupo se define en usuarios.routes.js.
router.use('/usuarios', require('./usuarios.routes'));
// /api/suscripciones reúne las rutas de planes y pagos.
// Este grupo se define en suscripciones.routes.js.
router.use('/suscripciones', require('./suscripciones.routes'));
// /api/libros reúne las rutas de catálogo de libros.
// Este grupo se define en libros.routes.js.
router.use('/libros', require('./libros.routes'));
// /api/lector reúne las rutas de lectura y preferencias.
// Este grupo se define en lector.routes.js.
router.use('/lector', require('./lector.routes'));
// /api/biblioteca reúne las rutas de favoritos y colecciones.
// Este grupo se define en biblioteca.routes.js.
router.use('/biblioteca', require('./biblioteca.routes'));
// /api/recomendaciones reúne las rutas de libros recomendados.
// Este grupo se define en recomendaciones.routes.js.
router.use('/recomendaciones', require('./recomendaciones.routes'));
// /api/admin reúne las rutas de administración del catálogo.
// Este grupo se define en admin.routes.js.
router.use('/admin', require('./admin.routes'));

module.exports = router;
