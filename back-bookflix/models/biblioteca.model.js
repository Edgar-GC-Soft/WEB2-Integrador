// db.js presta la conexión que este archivo usa para hablar con MySQL.
const pool = require('../config/db');
const libroModel = require('./libro.model');

const { COLUMNAS, formatear } = libroModel;

// Cuenta los favoritos del usuario.
// Llama a query() en db.js.
async function contarFavoritos(idUsuario) {
  const [[r]] = await pool.query('SELECT COUNT(*) AS total FROM favoritos WHERE id_usuario = ?', [idUsuario]);
  return r.total;
}

// Comprueba si el libro ya está en favoritos.
// Llama a query() en db.js.
async function existeFavorito(idUsuario, idLibro) {
  const [[f]] = await pool.query('SELECT 1 AS existe FROM favoritos WHERE id_usuario = ? AND id_libro = ?', [idUsuario, idLibro]);
  return !!f;
}

// Agrega el libro a favoritos.
// Llama a query() en db.js.
async function agregarFavorito(idUsuario, idLibro) {
  await pool.query('INSERT IGNORE INTO favoritos (id_usuario, id_libro) VALUES (?, ?)', [idUsuario, idLibro]);
}

// Quita el libro de favoritos.
// Llama a query() en db.js.
async function quitarFavorito(idUsuario, idLibro) {
  await pool.query('DELETE FROM favoritos WHERE id_usuario = ? AND id_libro = ?', [idUsuario, idLibro]);
}

// Lista los favoritos activos del usuario.
// Llama a query() en db.js.
async function listarFavoritos(idUsuario) {
  const [filas] = await pool.query(
    `SELECT ${COLUMNAS} FROM favoritos f JOIN libros l ON l.id_libro = f.id_libro
      WHERE f.id_usuario = ? AND l.activo = 1 ORDER BY f.fecha_agregado DESC`,
    [idUsuario]
  );
  return filas.map(formatear);
}

// Cuenta las colecciones del usuario.
// Llama a query() en db.js.
async function contarColecciones(idUsuario) {
  const [[r]] = await pool.query('SELECT COUNT(*) AS total FROM colecciones WHERE id_usuario = ?', [idUsuario]);
  return r.total;
}

// Crea una colección y devuelve su identificador.
// Llama a query() en db.js.
async function crearColeccion(idUsuario, nombre) {
  const [r] = await pool.query('INSERT INTO colecciones (id_usuario, nombre) VALUES (?, ?)', [idUsuario, nombre]);
  return r.insertId;
}

// Lista las colecciones del usuario.
// Llama a query() en db.js.
async function listarColecciones(idUsuario) {
  const [filas] = await pool.query(
    `SELECT c.id_coleccion AS id, c.nombre,
            (SELECT COUNT(*) FROM coleccion_libros cl WHERE cl.id_coleccion = c.id_coleccion) AS totalLibros
       FROM colecciones c WHERE c.id_usuario = ? ORDER BY c.fecha_creacion DESC`,
    [idUsuario]
  );
  return filas.map((f) => ({ id: f.id, nombre: f.nombre, totalLibros: Number(f.totalLibros) }));
}

// Busca una colección que pertenezca al usuario.
// Llama a query() en db.js.
async function obtenerColeccion(idUsuario, idColeccion) {
  const [[c]] = await pool.query('SELECT id_coleccion AS id, nombre FROM colecciones WHERE id_coleccion = ? AND id_usuario = ?', [idColeccion, idUsuario]);
  return c || null;
}

// Cambia el nombre de una colección.
// Llama a query() en db.js.
async function renombrarColeccion(idColeccion, nombre) {
  await pool.query('UPDATE colecciones SET nombre = ? WHERE id_coleccion = ?', [nombre, idColeccion]);
}

// Borra una colección.
// Llama a query() en db.js.
async function eliminarColeccion(idColeccion) {
  await pool.query('DELETE FROM colecciones WHERE id_coleccion = ?', [idColeccion]);
}

// Lista los libros activos de una colección.
// Llama a query() en db.js.
async function listarLibrosColeccion(idColeccion) {
  const [filas] = await pool.query(
    `SELECT ${COLUMNAS} FROM coleccion_libros cl JOIN libros l ON l.id_libro = cl.id_libro
      WHERE cl.id_coleccion = ? AND l.activo = 1 ORDER BY cl.fecha_agregado DESC`,
    [idColeccion]
  );
  return filas.map(formatear);
}

// Agrega un libro a la colección.
// Llama a query() en db.js.
async function agregarLibroColeccion(idColeccion, idLibro) {
  await pool.query('INSERT IGNORE INTO coleccion_libros (id_coleccion, id_libro) VALUES (?, ?)', [idColeccion, idLibro]);
}

// Quita un libro de la colección.
// Llama a query() en db.js.
async function quitarLibroColeccion(idColeccion, idLibro) {
  await pool.query('DELETE FROM coleccion_libros WHERE id_coleccion = ? AND id_libro = ?', [idColeccion, idLibro]);
}

module.exports = {
  contarFavoritos, existeFavorito, agregarFavorito, quitarFavorito, listarFavoritos,
  contarColecciones, crearColeccion, listarColecciones, obtenerColeccion, renombrarColeccion,
  eliminarColeccion, listarLibrosColeccion, agregarLibroColeccion, quitarLibroColeccion
};
