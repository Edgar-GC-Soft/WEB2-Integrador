// db.js presta la conexión que este archivo usa para hablar con MySQL.
const pool = require('../config/db');

const CAMPOS_EDITABLES = ['estado', 'fecha_inicio', 'fecha_fin'];

// Crea una suscripción pendiente para la orden.
// Llama a query() en db.js.
async function crear(idUsuario, orderId) {
  const [r] = await pool.query(
    "INSERT INTO suscripciones (id_usuario, paypal_order_id, estado) VALUES (?, ?, 'pendiente')",
    [idUsuario, orderId]
  );
  return r.insertId;
}

// Busca una suscripción por su orden de PayPal.
// Llama a query() en db.js.
async function buscarPorOrderId(orderId) {
  const [[s]] = await pool.query('SELECT * FROM suscripciones WHERE paypal_order_id = ?', [orderId]);
  return s || null;
}

// Busca la suscripción más reciente del usuario.
// Llama a query() en db.js.
async function buscarActualDeUsuario(idUsuario) {
  const [[s]] = await pool.query('SELECT * FROM suscripciones WHERE id_usuario = ? ORDER BY id_suscripcion DESC LIMIT 1', [idUsuario]);
  return s || null;
}

// Actualiza los campos permitidos de la suscripción.
// Llama a query() en db.js.
async function actualizar(idSuscripcion, campos) {
  const claves = Object.keys(campos).filter((k) => CAMPOS_EDITABLES.includes(k));
  if (!claves.length) return;
  const sql = `UPDATE suscripciones SET ${claves.map((k) => `${k} = ?`).join(', ')} WHERE id_suscripcion = ?`;
  await pool.query(sql, [...claves.map((k) => campos[k]), idSuscripcion]);
}

// Registra el pago si todavía no existe.
// Llama a query() en db.js.
async function registrarPago({ idSuscripcion, paypalPaymentId, monto, moneda, fecha }) {
  const [r] = await pool.query(
    "INSERT IGNORE INTO pagos (id_suscripcion, paypal_payment_id, monto, moneda, estado, fecha_pago) VALUES (?, ?, ?, ?, 'completado', ?)",
    [idSuscripcion, paypalPaymentId, monto, moneda, fecha]
  );
  return r.affectedRows;
}

module.exports = { crear, buscarPorOrderId, buscarActualDeUsuario, actualizar, registrarPago };
