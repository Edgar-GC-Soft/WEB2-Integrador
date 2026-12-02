const fs = require('fs');
const path = require('path');
const libroModel = require('../models/libro.model');
const lecturaModel = require('../models/lectura.model');
const ia = require('./internetarchive.service');
const logger = require('./logger');
const { AppError } = require('../middleware/errores');

const CARPETA_CACHE = path.join(__dirname, '..', 'cache', 'textos');
const MAX_EN_MEMORIA = 5;
const memoria = new Map();

const PREFERENCIAS_POR_DEFECTO = { modoOscuro: false, tamanoLetra: 18, tipografia: 'serif', interlineado: 1.7 };
const TIPOGRAFIAS = ['serif', 'sans', 'mono'];

// Carga los fragmentos desde la memoria, el disco o Internet Archive.
// Usa internetarchive.service.js y logger.js.
async function cargarFragmentos(libro) {
  if (memoria.has(libro.id_libro)) return memoria.get(libro.id_libro);

  fs.mkdirSync(CARPETA_CACHE, { recursive: true });
  const archivo = path.join(CARPETA_CACHE, `${libro.id_libro}.json`);
  let fragmentos = null;

  if (fs.existsSync(archivo)) {
    try {
      const cache = JSON.parse(fs.readFileSync(archivo, 'utf8'));
      if (Array.isArray(cache)) {
        fragmentos = ia.aFragmentos(cache.flat().join('\n\n'));
        if (!fragmentos.length) fragmentos = null;
      }
    } catch (e) { fragmentos = null; }
  }
  if (!fragmentos) {
    try {
      // Descarga el texto si no hay una copia local que se pueda leer.
      fragmentos = ia.aFragmentos(await ia.descargarTexto(libro.ia_id, Number(libro.inicio_bytes) || 0));
    } catch (e) {
      logger.error(e);
      throw new AppError('No se pudo cargar el texto del libro. Intenta de nuevo.', 502, 'TEXTO_NO_DISPONIBLE');
    }
  }
  if (!fragmentos.length) throw new AppError('Este libro no tiene texto disponible.', 502, 'TEXTO_NO_DISPONIBLE');
  fs.writeFileSync(archivo, JSON.stringify(fragmentos));

  if (memoria.size >= MAX_EN_MEMORIA) memoria.delete(memoria.keys().next().value);
  memoria.set(libro.id_libro, fragmentos);
  return fragmentos;
}

// Borra el texto guardado para un libro.
function eliminarCacheLibro(idLibro) {
  memoria.delete(idLibro);
  const archivo = path.join(CARPETA_CACHE, `${idLibro}.json`);
  try {
    fs.unlinkSync(archivo);
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
}

// Devuelve el fragmento solicitado al usuario.
// Llama a obtenerFila() en libro.model.js.
async function obtenerFragmento(idLibro, indice, usuario) {
  const libro = await libroModel.obtenerFila(idLibro);
  if (!libro || (!libro.activo && usuario.rol !== 'administrador')) {
    throw new AppError('El libro no existe o no está disponible', 404, 'LIBRO_NO_ENCONTRADO');
  }
  const fragmentos = await cargarFragmentos(libro);
  const i = Math.min(Math.max(indice, 0), fragmentos.length - 1);
  return { titulo: libro.titulo, indice: i, total: fragmentos.length, parrafos: fragmentos[i] };
}

// Registra que el usuario abrió el libro.
// Usa libro.model.js y lectura.model.js.
async function registrarLectura(idUsuario, idLibro) {
  const libro = await libroModel.obtenerFila(idLibro);
  if (!libro) throw new AppError('El libro no existe', 404, 'LIBRO_NO_ENCONTRADO');
  await lecturaModel.registrarLectura(idUsuario, idLibro);
}

// Devuelve las preferencias guardadas o las predeterminadas.
// Llama a obtenerPreferencias() en lectura.model.js.
async function obtenerPreferencias(idUsuario, esSuscriptor) {
  if (!esSuscriptor) return PREFERENCIAS_POR_DEFECTO;
  return (await lecturaModel.obtenerPreferencias(idUsuario)) || PREFERENCIAS_POR_DEFECTO;
}

// Limpia, guarda y devuelve las preferencias del lector.
// Llama a guardarPreferencias() en lectura.model.js.
async function guardarPreferencias(idUsuario, datos) {
  const p = {
    modoOscuro: datos.modoOscuro === true,
    tamanoLetra: Math.min(Math.max(parseInt(datos.tamanoLetra, 10) || 18, 14), 32),
    tipografia: TIPOGRAFIAS.includes(datos.tipografia) ? datos.tipografia : 'serif',
    interlineado: Math.min(Math.max(Number(datos.interlineado) || 1.7, 1.2), 2.4)
  };
  p.interlineado = Math.round(p.interlineado * 10) / 10;
  await lecturaModel.guardarPreferencias(idUsuario, p);
  return p;
}

module.exports = { obtenerFragmento, registrarLectura, obtenerPreferencias, guardarPreferencias, eliminarCacheLibro };
