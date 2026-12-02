const adminService = require('../services/admin.service');
const lectorService = require('../services/lector.service');
const libroModel = require('../models/libro.model');
const { AppError, asyncHandler, entero } = require('../middleware/errores');

const POR_PAGINA = 15;

// Importa el libro al catálogo.
// Llama a importar() en admin.service.js.
exports.importar = asyncHandler(async (req, res) => {
  res.json(await adminService.importar(req.body));
});

// Busca libros en fuentes externas.
// Llama a buscar() en admin.service.js.
exports.buscar = asyncHandler(async (req, res) => {
  res.json(await adminService.buscar(req.body));
});

// Muestra el texto antes de importar el libro.
// Llama a previsualizar() en admin.service.js.
exports.previsualizar = asyncHandler(async (req, res) => {
  res.json(await adminService.previsualizar(req.body));
});

// Lista los libros del panel, incluidos los inactivos.
// Llama a listar() en libro.model.js.
exports.listar = asyncHandler(async (req, res) => {
  const pagina = Math.max(parseInt(req.query.pagina, 10) || 1, 1);
  const { libros, total } = await libroModel.listar({
    buscar: String(req.query.buscar || '').trim(),
    categoria: '',
    idioma: '',
    pagina,
    porPagina: POR_PAGINA,
    soloActivos: false
  });
  res.json({ libros, total, pagina, totalPaginas: Math.max(Math.ceil(total / POR_PAGINA), 1) });
});

// Cambia la visibilidad del libro en el catálogo.
// Llama a cambiarEstado() en libro.model.js.
exports.cambiarEstado = asyncHandler(async (req, res) => {
  if (typeof req.body.activo !== 'boolean') throw new AppError('Indica si el libro debe estar activo', 400, 'DATO_INVALIDO');
  const filas = await libroModel.cambiarEstado(entero(req.params.id), req.body.activo);
  if (!filas) throw new AppError('El libro no existe', 404, 'LIBRO_NO_ENCONTRADO');
  res.json({ mensaje: req.body.activo ? 'Libro activado' : 'Libro desactivado' });
});

// Borra el libro y limpia su texto guardado.
// Usa lector.service.js y libro.model.js.
exports.eliminar = asyncHandler(async (req, res) => {
  const id = entero(req.params.id);
  lectorService.eliminarCacheLibro(id);
  const filas = await libroModel.eliminar(id);
  if (!filas) throw new AppError('El libro no existe', 404, 'LIBRO_NO_ENCONTRADO');
  res.json({ mensaje: 'Libro eliminado' });
});
