const pool = require('../config/db');

const BASE = `SELECT u.id_usuario, u.nombre, u.correo, u.contrasena_hash, r.nombre AS rol
              FROM usuarios u JOIN roles r ON r.id_rol = u.id_rol`;

// Crea una cuenta nueva y devuelve su identificador
async function crear({ nombre, correo, hash }) {
  const [[rol]] = await pool.query("SELECT id_rol FROM roles WHERE nombre = 'usuario'");
  const [r] = await pool.query(
    'INSERT INTO usuarios (id_rol, nombre, correo, contrasena_hash, fecha_aceptacion_terminos) VALUES (?, ?, ?, ?, NOW())',
    [rol.id_rol, nombre, correo, hash]
  );
  return r.insertId;
}

// Busca una cuenta por su correo
async function buscarPorCorreo(correo) {
  const [[u]] = await pool.query(`${BASE} WHERE u.correo = ?`, [correo]);
  return u || null;
}

// Busca una cuenta por su identificador
async function buscarPorId(id) {
  const [[u]] = await pool.query(`${BASE} WHERE u.id_usuario = ?`, [id]);
  return u || null;
}

// Cambia el nombre de la cuenta
async function actualizarNombre(id, nombre) {
  await pool.query('UPDATE usuarios SET nombre = ? WHERE id_usuario = ?', [nombre, id]);
}

// Cambia la contraseña guardada
async function actualizarContrasena(id, hash) {
  await pool.query('UPDATE usuarios SET contrasena_hash = ? WHERE id_usuario = ?', [hash, id]);
}

// Actualiza si la cuenta tiene una suscripción activa
async function actualizarIndicadorSuscripcion(id, activo) {
  await pool.query('UPDATE usuarios SET suscripcion_activa = ? WHERE id_usuario = ?', [activo ? 1 : 0, id]);
}

// --- Recuperacion de contrasena (el token vence en 1 hora y es de un solo uso) ---
// Guarda el token de recuperación con su fecha de vencimiento
async function crearToken(idUsuario, tokenHash) {
  await pool.query(
    'INSERT INTO tokens_recuperacion (id_usuario, token_hash, fecha_expiracion) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))',
    [idUsuario, tokenHash]
  );
}

// Busca un token que todavía se pueda usar
async function buscarTokenVigente(tokenHash) {
  const [[t]] = await pool.query(
    'SELECT * FROM tokens_recuperacion WHERE token_hash = ? AND usado = 0 AND fecha_expiracion > NOW()',
    [tokenHash]
  );
  return t || null;
}

// Marca el token como usado
async function marcarTokenUsado(idToken) {
  await pool.query('UPDATE tokens_recuperacion SET usado = 1 WHERE id_token = ?', [idToken]);
}

// Borra al usuario; sus favoritos, colecciones, historial, suscripciones y pagos se borran en cascada
// Elimina la cuenta del usuario
async function eliminar(id) {
  await pool.query('DELETE FROM usuarios WHERE id_usuario = ?', [id]);
}

// Cuenta cuántas cuentas administradoras hay
async function contarAdministradores() {
  const [[r]] = await pool.query("SELECT COUNT(*) AS total FROM usuarios u JOIN roles r ON r.id_rol = u.id_rol WHERE r.nombre = 'administrador'");
  return r.total;
}

module.exports = {
  crear, buscarPorCorreo, buscarPorId, actualizarNombre, actualizarContrasena, actualizarIndicadorSuscripcion,
  crearToken, buscarTokenVigente, marcarTokenUsado, eliminar, contarAdministradores
};
