// db.js presta la conexión que este archivo usa para hablar con MySQL.
const pool = require('../config/db');

const BASE = `SELECT u.id_usuario, u.nombre, u.correo, u.contrasena_hash, r.nombre AS rol
              FROM usuarios u JOIN roles r ON r.id_rol = u.id_rol`;

// Crea una cuenta nueva y devuelve su identificador.
// Llama a query() en db.js.
async function crear({ nombre, correo, hash }) {
  const [[rol]] = await pool.query("SELECT id_rol FROM roles WHERE nombre = 'usuario'");
  const [r] = await pool.query(
    'INSERT INTO usuarios (id_rol, nombre, correo, contrasena_hash, fecha_aceptacion_terminos) VALUES (?, ?, ?, ?, NOW())',
    [rol.id_rol, nombre, correo, hash]
  );
  return r.insertId;
}

// Busca una cuenta por su correo.
// Llama a query() en db.js.
async function buscarPorCorreo(correo) {
  const [[u]] = await pool.query(`${BASE} WHERE u.correo = ?`, [correo]);
  return u || null;
}

// Busca una cuenta por su identificador.
// Llama a query() en db.js.
async function buscarPorId(id) {
  const [[u]] = await pool.query(`${BASE} WHERE u.id_usuario = ?`, [id]);
  return u || null;
}

// Cambia el nombre de la cuenta.
// Llama a query() en db.js.
async function actualizarNombre(id, nombre) {
  await pool.query('UPDATE usuarios SET nombre = ? WHERE id_usuario = ?', [nombre, id]);
}

// Cambia la contraseña guardada.
// Llama a query() en db.js.
async function actualizarContrasena(id, hash) {
  await pool.query('UPDATE usuarios SET contrasena_hash = ? WHERE id_usuario = ?', [hash, id]);
}

// Actualiza si la cuenta tiene una suscripción activa.
// Llama a query() en db.js.
async function actualizarIndicadorSuscripcion(id, activo) {
  await pool.query('UPDATE usuarios SET suscripcion_activa = ? WHERE id_usuario = ?', [activo ? 1 : 0, id]);
}

// Guarda el token de recuperación con su fecha de vencimiento.
// Llama a query() en db.js.
async function crearToken(idUsuario, tokenHash) {
  await pool.query(
    'INSERT INTO tokens_recuperacion (id_usuario, token_hash, fecha_expiracion) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))',
    [idUsuario, tokenHash]
  );
}

// Busca un token que todavía se pueda usar.
// Llama a query() en db.js.
async function buscarTokenVigente(tokenHash) {
  const [[t]] = await pool.query(
    'SELECT * FROM tokens_recuperacion WHERE token_hash = ? AND usado = 0 AND fecha_expiracion > NOW()',
    [tokenHash]
  );
  return t || null;
}

// Marca el token como usado.
// Llama a query() en db.js.
async function marcarTokenUsado(idToken) {
  await pool.query('UPDATE tokens_recuperacion SET usado = 1 WHERE id_token = ?', [idToken]);
}

// Elimina la cuenta del usuario.
// Llama a query() en db.js.
async function eliminar(id) {
  await pool.query('DELETE FROM usuarios WHERE id_usuario = ?', [id]);
}

// Limpia los datos de la cuenta y conserva su ID para los pagos.
async function anonimizar(id) {
  const conexion = await pool.getConnection();
  try {
    await conexion.beginTransaction();
    await conexion.query('DELETE FROM favoritos WHERE id_usuario = ?', [id]);
    await conexion.query('DELETE FROM colecciones WHERE id_usuario = ?', [id]);
    await conexion.query('DELETE FROM historial_lectura WHERE id_usuario = ?', [id]);
    await conexion.query('DELETE FROM preferencias_lector WHERE id_usuario = ?', [id]);
    await conexion.query('DELETE FROM tokens_recuperacion WHERE id_usuario = ?', [id]);
    await conexion.query(
      "UPDATE usuarios SET nombre = 'Usuario eliminado', correo = ?, contrasena_hash = ?, suscripcion_activa = 0, id_rol = (SELECT id_rol FROM roles WHERE nombre = 'usuario') WHERE id_usuario = ?",
      [`eliminado_${id}@bookflix.invalid`, 'cuenta-eliminada', id]
    );
    await conexion.commit();
  } catch (e) {
    await conexion.rollback();
    throw e;
  } finally {
    conexion.release();
  }
}

// Cuenta cuántas cuentas administradoras hay.
// Llama a query() en db.js.
async function contarAdministradores() {
  const [[r]] = await pool.query("SELECT COUNT(*) AS total FROM usuarios u JOIN roles r ON r.id_rol = u.id_rol WHERE r.nombre = 'administrador'");
  return r.total;
}

module.exports = {
  crear, buscarPorCorreo, buscarPorId, actualizarNombre, actualizarContrasena, actualizarIndicadorSuscripcion,
  crearToken, buscarTokenVigente, marcarTokenUsado, eliminar, anonimizar, contarAdministradores
};
