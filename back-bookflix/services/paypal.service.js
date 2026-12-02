const config = require('../config/config');
const logger = require('./logger');
const { AppError } = require('../middleware/errores');

const base = config.paypal.urlBase;
let cache = { token: null, expira: 0 };

// Envía una solicitud a PayPal y convierte los errores de conexión.
// Llama a error() en logger.js.
async function peticion(url, opciones) {
  try {
    return await fetch(url, { ...opciones, signal: AbortSignal.timeout(15000) });
  } catch (e) {
    logger.error(e);
    throw new AppError('PayPal no está disponible por ahora. Intenta más tarde.', 503, 'PAYPAL_NO_DISPONIBLE');
  }
}

// Obtiene y guarda temporalmente un token de PayPal.
// Llama a error() en logger.js.
async function obtenerToken() {
  if (cache.token && Date.now() < cache.expira) return cache.token;
  if (!config.paypal.clientId || !config.paypal.clientSecret) {
    throw new AppError('PayPal no está configurado en el servidor', 503, 'PAYPAL_NO_CONFIGURADO');
  }
  const credenciales = Buffer.from(`${config.paypal.clientId}:${config.paypal.clientSecret}`).toString('base64');
  const resp = await peticion(`${base}/v1/oauth2/token`, {
    method: 'POST',
    headers: { Authorization: `Basic ${credenciales}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials'
  });
  const datos = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    logger.error(new Error(`PayPal token: ${resp.status} ${JSON.stringify(datos)}`));
    throw new AppError('No se pudo autenticar con PayPal', 503, 'PAYPAL_NO_DISPONIBLE');
  }
  cache = { token: datos.access_token, expira: Date.now() + (datos.expires_in - 60) * 1000 };
  return cache.token;
}

// Llama a un endpoint de PayPal con el token de acceso.
// Llama a error() en logger.js.
async function api(metodo, ruta, cuerpo) {
  const token = await obtenerToken();
  const resp = await peticion(`${base}${ruta}`, {
    method: metodo,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined
  });
  const texto = await resp.text();
  let datos = null;
  try { datos = texto ? JSON.parse(texto) : null; } catch (e) { datos = null; }
  if (!resp.ok) {
    logger.error(new Error(`PayPal ${metodo} ${ruta} -> ${resp.status} ${texto}`));
    throw new AppError('PayPal rechazó la operación', resp.status >= 500 ? 503 : 400, 'PAYPAL_ERROR');
  }
  return datos;
}

// Crea una orden de pago.
const crearOrden = (cuerpo) => api('POST', '/v2/checkout/orders', cuerpo);
// Consulta una orden de pago.
const obtenerOrden = (id) => api('GET', `/v2/checkout/orders/${encodeURIComponent(id)}`);
// Captura el pago de una orden.
const capturarOrden = (id) => api('POST', `/v2/checkout/orders/${encodeURIComponent(id)}/capture`);

module.exports = { obtenerToken, api, crearOrden, obtenerOrden, capturarOrden };
