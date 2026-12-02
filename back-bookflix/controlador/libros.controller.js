const libroModel = require('../models/libro.model');
const { AppError, asyncHandler, entero } = require('../middleware/errores');

const POR_PAGINA = 12;

// Devuelve el catálogo de libros activos con filtros.
// Llama a listar() en libro.model.js.
exports.listar = asyncHandler(async (req, res) => {
  const pagina = Math.max(parseInt(req.query.pagina, 10) || 1, 1);
  const { libros, total } = await libroModel.listar({
    buscar: String(req.query.buscar || '').trim(),
    categoria: String(req.query.categoria || '').trim(),
    idioma: ['es', 'en'].includes(req.query.idioma) ? req.query.idioma : '',
    pagina,
    porPagina: POR_PAGINA,
    soloActivos: true
  });
  res.json({ libros, total, pagina, totalPaginas: Math.max(Math.ceil(total / POR_PAGINA), 1) });
});

// Devuelve las categorías que se pueden usar como filtro.
// Llama a listarCategorias() en libro.model.js.
exports.categorias = asyncHandler(async (req, res) => {
  res.json(await libroModel.listarCategorias());
});

// Muestra el detalle de un libro activo.
// Llama a obtenerPorId() en libro.model.js.
exports.obtener = asyncHandler(async (req, res) => {
  const libro = await libroModel.obtenerPorId(entero(req.params.id));
  if (!libro || !libro.activo) throw new AppError('El libro no existe o no está disponible', 404, 'LIBRO_NO_ENCONTRADO');
  res.json(libro);
});
