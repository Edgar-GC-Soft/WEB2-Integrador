const libroModel = require('../models/libro.model');
const openLibrary = require('./openlibrary.service');
const internetArchive = require('./internetarchive.service');
const { AppError } = require('../middleware/errores');

const CODIGOS_IDIOMA = { es: 'spa', en: 'eng' };
const SUBTEMAS_A_IGNORAR = /accessible|protected|daisy|in library|large type|lending|open library|overdrive|internet archive|fiction, general/i;

// Elige las categorías útiles del libro.
function elegirCategorias(doc, categoriaForzada) {
  if (categoriaForzada) return [categoriaForzada];
  return (doc.subject || [])
    .filter((s) => typeof s === 'string' && s.length >= 3 && s.length <= 40 && !SUBTEMAS_A_IGNORAR.test(s))
    .slice(0, 2)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1));
}

// Limpia la búsqueda y revisa que tenga texto suficiente.
function normalizarConsulta(consulta) {
  const texto = String(consulta || '').trim();
  if (texto.length < 2) throw new AppError('Escribe qué quieres buscar (título, autor o tema)', 400, 'DATO_INVALIDO');
  return texto;
}

// Convierte el idioma de la aplicación al código de Open Library.
function codigoIdioma(idioma) {
  return CODIGOS_IDIOMA[idioma] || '';
}

// Prepara los datos del libro para mostrar en los resultados.
function formatearCandidato(doc, iaId) {
  return {
    olKey: doc.key,
    iaId,
    titulo: String(doc.title).slice(0, 255),
    autor: String((doc.author_name || ['Autor desconocido'])[0]).slice(0, 255),
    anio: doc.first_publish_year || null,
    portada: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg` : null
  };
}

// Busca libros que se puedan importar.
// Usa openlibrary.service.js, libro.model.js y internetarchive.service.js.
async function buscar({ consulta, idioma, limite }) {
  const texto = normalizarConsulta(consulta);
  const cantidad = Math.min(Math.max(parseInt(limite, 10) || 20, 1), 50);
  const docs = await openLibrary.buscar({
    consulta: texto,
    idioma: codigoIdioma(idioma),
    limite: Math.min(cantidad * 3, 100)
  });
  const resultados = [];
  for (const doc of docs) {
    if (resultados.length >= cantidad) break;
    if (await libroModel.existePorOlKey(doc.key)) continue;
    const iaId = await internetArchive.primerIdConTexto(doc.ia);
    if (iaId) resultados.push(formatearCandidato(doc, iaId));
  }
  return resultados;
}

// Comprueba que el libro elegido siga disponible.
// Usa openlibrary.service.js y libro.model.js.
async function obtenerDocCandidato({ consulta, idioma, olKey, iaId }) {
  const texto = normalizarConsulta(consulta);
  const key = String(olKey || '');
  const idArchivo = String(iaId || '');
  if (!key || !idArchivo) throw new AppError('Selecciona un libro válido', 400, 'DATO_INVALIDO');

  const docs = await openLibrary.buscar({ consulta: texto, idioma: codigoIdioma(idioma), limite: 100 });
  const doc = docs.find((candidato) => candidato.key === key && candidato.ia.includes(idArchivo));
  if (!doc) throw new AppError('El libro ya no está disponible en los resultados de búsqueda', 404, 'LIBRO_NO_ENCONTRADO');
  if (await libroModel.existePorOlKey(key)) throw new AppError('Este libro ya fue importado', 409, 'LIBRO_YA_IMPORTADO');
  return doc;
}

// Carga un fragmento de texto para revisar antes de importar.
// Llama a obtenerVistaPrevia() en internetarchive.service.js.
async function previsualizar({ iaId, offset }) {
  return internetArchive.obtenerVistaPrevia(String(iaId || ''), offset === undefined ? 0 : offset);
}

// Importa el libro y sus categorías.
// Usa internetarchive.service.js y libro.model.js.
async function importar({ consulta, idioma, olKey, iaId, inicioBytes = 0, categoria }) {
  if (!Number.isSafeInteger(inicioBytes) || inicioBytes < 0) {
    throw new AppError('El inicio seleccionado para el libro no es válido', 400, 'DATO_INVALIDO');
  }
  const doc = await obtenerDocCandidato({ consulta, idioma, olKey, iaId });
  if (!await internetArchive.tieneTexto(iaId, inicioBytes)) {
    throw new AppError('No hay texto disponible desde el inicio seleccionado', 409, 'TEXTO_NO_DISPONIBLE');
  }

  const idiomaLibro = idioma || ((doc.language || []).includes('spa') ? 'es' : 'en');
  const idLibro = await libroModel.crear({
    olKey: doc.key,
    iaId,
    inicioBytes,
    titulo: String(doc.title).slice(0, 255),
    autor: String((doc.author_name || ['Autor desconocido'])[0]).slice(0, 255),
    idioma: idiomaLibro,
    anio: doc.first_publish_year,
    coverId: doc.cover_i
  });
  for (const nombre of elegirCategorias(doc, categoria && categoria.trim())) {
    await libroModel.asignarCategoria(idLibro, nombre.slice(0, 80));
  }
  return { mensaje: 'Libro importado como inactivo' };
}

module.exports = { buscar, previsualizar, importar };
