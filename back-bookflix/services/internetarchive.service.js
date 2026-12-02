const config = require('../config/config');
const { USER_AGENT } = require('./openlibrary.service');
const { AppError } = require('../middleware/errores');

// Arma la dirección del texto en Internet Archive
const urlTexto = (ia) => `https://archive.org/download/${encodeURIComponent(ia)}/${encodeURIComponent(ia)}_djvu.txt`;
const MAX_BYTES_VISTA_PREVIA = 24000;
const MAX_PARRAFOS_VISTA_PREVIA = 40;

// Comprueba (pidiendo solo los primeros bytes) que el item tenga texto disponible
// Comprueba si hay texto disponible desde la posición indicada
async function tieneTexto(ia, offset = 0) {
  try {
    const resp = await fetch(urlTexto(ia), {
      headers: { 'User-Agent': USER_AGENT, Range: `bytes=${offset}-${offset + 255}` },
      signal: AbortSignal.timeout(15000)
    });
    if (resp.body) resp.body.cancel().catch(() => {});
    return resp.ok && (offset === 0 || resp.status === 206 || Number(resp.headers.get('content-length')) > offset);
  } catch (e) {
    return false;
  }
}

// Busca el primer libro que tenga texto
async function primerIdConTexto(ids) {
  for (const ia of ids.slice(0, 3)) {
    if (await tieneTexto(ia)) return ia;
  }
  return null;
}

// Salta el primer párrafo del texto
function saltarParrafoInicial(texto) {
  const separador = /\r?\n\r?\n/.exec(texto);
  return separador ? texto.slice(separador.index + separador[0].length) : texto;
}

// Descarga el texto desde la posición indicada
async function descargarTexto(ia, offset = 0) {
  const inicio = Number(offset);
  if (!Number.isSafeInteger(inicio) || inicio < 0) throw new AppError('La posición de lectura no es válida.', 400, 'DATO_INVALIDO');
  const headers = { 'User-Agent': USER_AGENT };
  if (inicio > 0) headers.Range = `bytes=${inicio}-`;
  const resp = await fetch(urlTexto(ia), { headers, signal: AbortSignal.timeout(60000) });
  if (!resp.ok) throw new Error(`Internet Archive respondió ${resp.status}`);
  let texto = await resp.text();
  if (!inicio) return texto;
  if (resp.status !== 206) texto = Buffer.from(texto, 'utf8').subarray(inicio).toString('utf8');
  return saltarParrafoInicial(texto);
}

// Descarga unos párrafos para mostrar una vista previa
async function obtenerVistaPrevia(ia, offset = 0) {
  if (typeof ia !== 'string' || !/^[\w.-]{1,150}$/.test(ia)) {
    throw new AppError('El identificador del libro no es válido.', 400, 'DATO_INVALIDO');
  }
  if (!Number.isSafeInteger(offset) || offset < 0) throw new AppError('La posición de la vista previa no es válida.', 400, 'DATO_INVALIDO');

  let resp;
  try {
    resp = await fetch(urlTexto(ia), {
      headers: { 'User-Agent': USER_AGENT, Range: `bytes=${offset}-${offset + MAX_BYTES_VISTA_PREVIA - 1}` },
      signal: AbortSignal.timeout(20000)
    });
  } catch (e) {
    throw new AppError('No se pudo cargar la vista previa del libro.', 502, 'VISTA_PREVIA_NO_DISPONIBLE');
  }
  if (!resp.ok || !resp.body) throw new AppError('Internet Archive no pudo entregar la vista previa.', 502, 'VISTA_PREVIA_NO_DISPONIBLE');

  const lector = resp.body.getReader();
  const bloques = [];
  let bytesLeidos = 0;
  let bytesDescartados = 0;
  const rango = resp.headers.get('content-range');
  try {
    while (bytesLeidos < MAX_BYTES_VISTA_PREVIA) {
      const { done, value } = await lector.read();
      if (done) break;
      let inicioBloque = 0;
      if (resp.status === 200 && offset > bytesDescartados) {
        const saltar = Math.min(offset - bytesDescartados, value.byteLength);
        inicioBloque = saltar;
        bytesDescartados += saltar;
      }
      if (inicioBloque === value.byteLength) continue;
      const fragmento = value.subarray(inicioBloque, inicioBloque + MAX_BYTES_VISTA_PREVIA - bytesLeidos);
      bloques.push(Buffer.from(fragmento));
      bytesLeidos += fragmento.byteLength;
      if (bytesLeidos >= MAX_BYTES_VISTA_PREVIA) {
        await lector.cancel().catch(() => {});
        break;
      }
    }
  } catch (e) {
    throw new AppError('No se pudo leer la vista previa del libro.', 502, 'VISTA_PREVIA_NO_DISPONIBLE');
  } finally {
    lector.releaseLock();
  }

  const texto = Buffer.concat(bloques);
  const bytesTotales = Number(rango && rango.split('/')[1]) || (resp.status === 200 ? Number(resp.headers.get('content-length')) : 0);
  let siguienteOffset = bytesTotales
    ? (offset + bytesLeidos < bytesTotales ? offset + bytesLeidos : null)
    : (bytesLeidos === MAX_BYTES_VISTA_PREVIA ? offset + bytesLeidos : null);
  const parrafos = extraerParrafosConOffsets(texto, offset, offset > 0);
  if (parrafos.length > MAX_PARRAFOS_VISTA_PREVIA) siguienteOffset = parrafos[MAX_PARRAFOS_VISTA_PREVIA].offset;
  return {
    parrafos: parrafos.slice(0, MAX_PARRAFOS_VISTA_PREVIA),
    offset,
    siguienteOffset
  };
}

// Une las lineas partidas por el OCR y agrupa los parrafos en fragmentos de tamaño parecido.
// Devuelve un arreglo de fragmentos; cada fragmento es un arreglo de parrafos.
// Limpia el texto y lo separa en fragmentos
function aFragmentos(texto, tamano = config.fragmentoCaracteres) {
  const limpio = texto
    .replace(/\r/g, '')
    .replace(/-\n(?=\p{L})/gu, '')
    .replace(/([^\n])\n(?!\n)/g, '$1 ');
  const parrafos = filtrarRuidoInicial(limpio.split(/\n{2,}/).map((p) => p.replace(/\s+/g, ' ').trim()).filter(Boolean));

  const fragmentos = [];
  let actual = [];
  let largo = 0;
  for (const p of parrafos) {
    actual.push(p);
    largo += p.length;
    if (largo >= tamano) {
      fragmentos.push(actual);
      actual = [];
      largo = 0;
    }
  }
  if (actual.length) fragmentos.push(actual);
  return fragmentos;
}

// Detecta texto que parece ruido del OCR
function pareceRuido(texto) {
  const caracteres = [...texto].filter((c) => !/\s/u.test(c));
  const letras = texto.match(/\p{L}/gu) || [];
  const simbolosRaros = texto.match(/[^\p{L}\p{N}\s.,;:!?'"()\-—…]/gu) || [];
  if (/(.)\1{2,}/iu.test(texto)) return true;
  if (!letras.length) return true;
  if (letras.length < 3) return simbolosRaros.length > 0;
  if (simbolosRaros.length / caracteres.length > 0.16 || letras.length / caracteres.length < 0.55) return true;

  const palabras = texto.match(/\p{L}+/gu) || [];
  if (palabras.length >= 3) {
    const palabrasConVocal = palabras.filter((palabra) => /[aeiouyáéíóúü]/iu.test(palabra)).length;
    if (palabrasConVocal / palabras.length < 0.45) return true;
  }
  return false;
}

// Separa los párrafos y conserva sus posiciones en el texto
function extraerParrafosConOffsets(buffer, offsetBase, descartarParcial) {
  const parrafos = [];
  let inicio = 0;
  let offsetParrafo = offsetBase;
  if (descartarParcial) {
    const separador = encontrarSeparadorParrafo(buffer, 0);
    if (!separador) return [];
    inicio = avanzarSeparador(buffer, separador);
    offsetParrafo += separador.indice;
  }

  while (inicio <= buffer.length) {
    const separador = encontrarSeparadorParrafo(buffer, inicio);
    const fin = separador ? separador.indice : buffer.length;
    const texto = normalizarParrafo(buffer.subarray(inicio, fin).toString('utf8'));
    if (texto) parrafos.push({ texto, offset: offsetParrafo });
    if (!separador) break;
    inicio = avanzarSeparador(buffer, separador);
    offsetParrafo = offsetBase + separador.indice;
  }

  return filtrarRuidoInicial(parrafos, (parrafo) => parrafo.texto);
}

// Encuentra dónde termina un párrafo en el texto
function encontrarSeparadorParrafo(buffer, desde) {
  for (let i = desde; i < buffer.length - 1; i++) {
    if (buffer[i] === 10 && buffer[i + 1] === 10) return { indice: i, largo: 2 };
    if (buffer[i] === 10 && buffer[i + 1] === 13 && buffer[i + 2] === 10) return { indice: i, largo: 3 };
    if (buffer[i] === 13 && buffer[i + 1] === 10 && buffer[i + 2] === 13 && buffer[i + 3] === 10) {
      return { indice: i, largo: 4 };
    }
  }
  return null;
}

// Avanza más allá del separador entre párrafos
function avanzarSeparador(buffer, separador) {
  let siguiente = separador.indice + separador.largo;
  while (buffer[siguiente] === 10 || buffer[siguiente] === 13) siguiente++;
  return siguiente;
}

// Limpia un párrafo reconocido por OCR
function normalizarParrafo(texto) {
  return texto
    .replace(/\r/g, '')
    .replace(/-\n(?=\p{L})/gu, '')
    .replace(/([^\n])\n(?!\n)/g, '$1 ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Quita el ruido del inicio del texto
function filtrarRuidoInicial(parrafos, obtenerTexto = (parrafo) => parrafo) {
  const resultado = [];
  let inicio = true;
  let parrafosLegibles = 0;
  for (const parrafo of parrafos) {
    if (!inicio || !pareceRuido(obtenerTexto(parrafo))) {
      resultado.push(parrafo);
      if (inicio && ++parrafosLegibles === 2) inicio = false;
    }
  }
  return resultado;
}

module.exports = { primerIdConTexto, tieneTexto, descargarTexto, obtenerVistaPrevia, aFragmentos };
