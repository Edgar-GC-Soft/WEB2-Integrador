const router = require('express').Router();
const c = require('../controlador/biblioteca.controller');
const { verificarToken, requerirSuscripcion } = require('../middleware/auth');

// Este grupo pide una sesión iniciada.
router.use(verificarToken);

// /api/biblioteca/favoritos · Lista los libros favoritos.
// Llama a listarFavoritos() en biblioteca.controller.js.
router.get('/favoritos', c.listarFavoritos);
// /api/biblioteca/favoritos/:idLibro · Agrega un libro a favoritos.
// Llama a agregarFavorito() en biblioteca.controller.js.
router.post('/favoritos/:idLibro', c.agregarFavorito);
// /api/biblioteca/favoritos/:idLibro · Quita un libro de favoritos.
// Llama a quitarFavorito() en biblioteca.controller.js.
router.delete('/favoritos/:idLibro', c.quitarFavorito);

// /api/biblioteca/colecciones · Lista las colecciones del usuario.
// Llama a listarColecciones() en biblioteca.controller.js.
router.get('/colecciones', c.listarColecciones);
// /api/biblioteca/colecciones · Crea una colección.
// Llama a crearColeccion() en biblioteca.controller.js.
router.post('/colecciones', c.crearColeccion);
// /api/biblioteca/colecciones/:id · Muestra una colección con sus libros.
// Llama a obtenerColeccion() en biblioteca.controller.js.
router.get('/colecciones/:id', c.obtenerColeccion);
// /api/biblioteca/colecciones/:id · Cambia el nombre de una colección.
// Llama a renombrarColeccion() en biblioteca.controller.js.
router.put('/colecciones/:id', c.renombrarColeccion);
// /api/biblioteca/colecciones/:id · Borra una colección.
// Llama a eliminarColeccion() en biblioteca.controller.js.
router.delete('/colecciones/:id', c.eliminarColeccion);
// /api/biblioteca/colecciones/:id/libros/:idLibro · Agrega un libro a la colección.
// Llama a agregarLibroAColeccion() en biblioteca.controller.js.
router.post('/colecciones/:id/libros/:idLibro', c.agregarLibroAColeccion);
// /api/biblioteca/colecciones/:id/libros/:idLibro · Quita un libro de la colección.
// Llama a quitarLibroDeColeccion() en biblioteca.controller.js.
router.delete('/colecciones/:id/libros/:idLibro', c.quitarLibroDeColeccion);

// /api/biblioteca/historial · Muestra las lecturas guardadas del suscriptor.
// Llama a historial() en biblioteca.controller.js.
router.get('/historial', requerirSuscripcion, c.historial);

module.exports = router;
