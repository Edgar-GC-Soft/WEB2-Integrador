const bibliotecaModel = require('../models/biblioteca.model');
const lecturaModel = require('../models/lectura.model');
const bibliotecaService = require('../services/biblioteca.service');
const { asyncHandler, entero } = require('../middleware/errores');

// Lista los libros favoritos.
// Llama a listarFavoritos() en biblioteca.model.js.
exports.listarFavoritos = asyncHandler(async (req, res) => res.json(await bibliotecaModel.listarFavoritos(req.usuario.id)));

// Agrega un libro a favoritos.
// Llama a agregarFavorito() en biblioteca.service.js.
exports.agregarFavorito = asyncHandler(async (req, res) => {
  await bibliotecaService.agregarFavorito(req.usuario.id, entero(req.params.idLibro, 'idLibro'));
  res.status(201).json({ mensaje: 'Agregado a favoritos' });
});

// Quita un libro de favoritos.
// Llama a quitarFavorito() en biblioteca.model.js.
exports.quitarFavorito = asyncHandler(async (req, res) => {
  await bibliotecaModel.quitarFavorito(req.usuario.id, entero(req.params.idLibro, 'idLibro'));
  res.json({ mensaje: 'Quitado de favoritos' });
});

// Lista las colecciones del usuario.
// Llama a listarColecciones() en biblioteca.model.js.
exports.listarColecciones = asyncHandler(async (req, res) => res.json(await bibliotecaModel.listarColecciones(req.usuario.id)));

// Crea una colección.
// Llama a crearColeccion() en biblioteca.service.js.
exports.crearColeccion = asyncHandler(async (req, res) => {
  res.status(201).json(await bibliotecaService.crearColeccion(req.usuario.id, req.body.nombre));
});

// Muestra una colección con sus libros.
// Llama a obtenerColeccion() en biblioteca.service.js.
exports.obtenerColeccion = asyncHandler(async (req, res) => {
  res.json(await bibliotecaService.obtenerColeccion(req.usuario.id, entero(req.params.id)));
});

// Cambia el nombre de una colección.
// Llama a renombrarColeccion() en biblioteca.service.js.
exports.renombrarColeccion = asyncHandler(async (req, res) => {
  await bibliotecaService.renombrarColeccion(req.usuario.id, entero(req.params.id), req.body.nombre);
  res.json({ mensaje: 'Colección renombrada' });
});

// Borra una colección.
// Llama a eliminarColeccion() en biblioteca.service.js.
exports.eliminarColeccion = asyncHandler(async (req, res) => {
  await bibliotecaService.eliminarColeccion(req.usuario.id, entero(req.params.id));
  res.json({ mensaje: 'Colección eliminada' });
});

// Agrega un libro a la colección.
// Llama a agregarLibroAColeccion() en biblioteca.service.js.
exports.agregarLibroAColeccion = asyncHandler(async (req, res) => {
  await bibliotecaService.agregarLibroAColeccion(req.usuario.id, entero(req.params.id), entero(req.params.idLibro, 'idLibro'));
  res.status(201).json({ mensaje: 'Libro agregado a la colección' });
});

// Quita un libro de la colección.
// Llama a quitarLibroDeColeccion() en biblioteca.service.js.
exports.quitarLibroDeColeccion = asyncHandler(async (req, res) => {
  await bibliotecaService.quitarLibroDeColeccion(req.usuario.id, entero(req.params.id), entero(req.params.idLibro, 'idLibro'));
  res.json({ mensaje: 'Libro quitado de la colección' });
});

// Muestra las lecturas guardadas del suscriptor.
// Llama a listarHistorial() en lectura.model.js.
exports.historial = asyncHandler(async (req, res) => res.json(await lecturaModel.listarHistorial(req.usuario.id)));
