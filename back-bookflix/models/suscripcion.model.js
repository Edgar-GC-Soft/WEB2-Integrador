const pool = require('../config/db');

const CAMPOS_EDITABLES = ['estado', 'fecha_inicio', 'fecha_fin'];

async function crear(idUsuario, orderId) {
  const [r] = await pool.query(
    "INSERT INTO suscripciones (id_usuario, paypal_order_id, estado) VALUES (?, ?, 'pendiente')",
    [idUsuario, orderId]
  );
  return r.insertId;
}

async function buscarPorOrderId(orderId) {
  const [[s]] = await pool.query('SELECT * FROM suscripciones WHERE paypal_order_id = ?', [orderId]);
  return s || null;
}

async function buscarActualDeUsuario(idUsuario) {
  const [[s]] = await pool.query('SELECT * FROM suscripciones WHERE id_usuario = ? ORDER BY id_suscripcion DESC LIMIT 1', [idUsuario]);
  return s || null;
}

async function actualizar(idSuscripcion, campos) {
  const claves = Object.keys(campos).filter((k) => CAMPOS_EDITABLES.includes(k));
  if (!claves.length) return;
  const sql = `UPDATE suscripciones SET ${claves.map((k) => `${k} = ?`).join(', ')} WHERE id_suscripcion = ?`;
  await pool.query(sql, [...claves.map((k) => campos[k]), idSuscripcion]);
}

// Devuelve cuantas filas se insertaron (0 = el pago ya estaba registrado)
async function registrarPago({ idSuscripcion, paypalPaymentId, monto, moneda, fecha }) {
  const [r] = await pool.query(
    "INSERT IGNORE INTO pagos (id_suscripcion, paypal_payment_id, monto, moneda, estado, fecha_pago) VALUES (?, ?, ?, ?, 'completado', ?)",
    [idSuscripcion, paypalPaymentId, monto, moneda, fecha]
  );
  return r.affectedRows;
}

module.exports = { crear, buscarPorOrderId, buscarActualDeUsuario, actualizar, registrarPago };
