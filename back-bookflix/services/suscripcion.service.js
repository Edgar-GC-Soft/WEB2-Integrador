const config = require('../config/config');
const suscripcionModel = require('../models/suscripcion.model');
const usuarioModel = require('../models/usuario.model');
const paypal = require('./paypal.service');
const mail = require('./mail.service');
const { AppError } = require('../middleware/errores');

// Convierte una fecha opcional a una fecha de JavaScript.
const aFecha = (valor) => (valor ? new Date(valor) : null);

// Devuelve el plan y los beneficios que tiene el usuario.
// Llama a buscarPorId() en usuario.model.js.
async function obtenerPlan(idUsuario) {
  const plan = await planSegunSuscripcion(idUsuario);
  const usuario = await usuarioModel.buscarPorId(idUsuario);
  if (usuario && usuario.rol === 'administrador') return { ...plan, esSuscriptor: true, esAdmin: true };
  return plan;
}

// Busca el estado de la suscripción más reciente.
// Lee y actualiza el estado con suscripcion.model.js.
async function planSegunSuscripcion(idUsuario) {
  const sub = await suscripcionModel.buscarActualDeUsuario(idUsuario);
  if (!sub) return { esSuscriptor: false, estado: 'ninguna', fechaFin: null };
  let estado = sub.estado;
  const vigente = sub.fecha_fin && new Date(sub.fecha_fin) > new Date();
  if (estado === 'activa' && !vigente) {
    await suscripcionModel.actualizar(sub.id_suscripcion, { estado: 'expirada' });
    estado = 'expirada';
  }
  return { esSuscriptor: estado === 'activa', estado, fechaFin: sub.fecha_fin };
}

// Actualiza el indicador de suscripción guardado en la cuenta.
// Llama a actualizarIndicadorSuscripcion() en usuario.model.js.
async function sincronizarIndicador(idUsuario) {
  const plan = await obtenerPlan(idUsuario);
  await usuarioModel.actualizarIndicadorSuscripcion(idUsuario, plan.esSuscriptor);
}

// Suma un mes sin pasar del último día del mes.
function sumarUnMes(fecha) {
  const resultado = new Date(fecha);
  const dia = resultado.getDate();
  resultado.setDate(1);
  resultado.setMonth(resultado.getMonth() + 1);
  const ultimoDia = new Date(resultado.getFullYear(), resultado.getMonth() + 1, 0).getDate();
  resultado.setDate(Math.min(dia, ultimoDia));
  return resultado;
}

// Crea una orden de pago en PayPal.
// Pide la orden a paypal.service.js y la guarda con suscripcion.model.js.
async function crearOrden(idUsuario) {
  const plan = await obtenerPlan(idUsuario);
  if (plan.esSuscriptor) throw new AppError('Ya tienes acceso activo a BookFlix', 409, 'SUSCRIPCION_ACTIVA');

  const orden = await paypal.crearOrden({
    intent: 'CAPTURE',
    purchase_units: [{
      custom_id: String(idUsuario),
      description: 'Acceso mensual a BookFlix',
      amount: { currency_code: 'MXN', value: Number(config.precioMxn).toFixed(2) }
    }],
    payment_source: {
      paypal: {
        experience_context: {
          brand_name: 'BookFlix',
          user_action: 'PAY_NOW',
          shipping_preference: 'NO_SHIPPING',
          // PayPal vuelve a /pago-paypal al aprobar y a /planes al cancelar.
          return_url: `${config.frontendUrl}/pago-paypal`,
          cancel_url: `${config.frontendUrl}/planes?paypal=cancel`
        }
      }
    }
  });
  const enlace = orden.links && orden.links.find((link) => ['payer-action', 'approve'].includes(link.rel));
  if (!orden.id || !enlace) {
    throw new AppError('PayPal no devolvió el enlace para completar el pago', 502, 'PAYPAL_ERROR');
  }
  await suscripcionModel.crear(idUsuario, orden.id);
  return { id: orden.id, total: config.precioMxn, urlPago: enlace.href };
}

// Verifica y procesa el pago de una orden.
// Usa suscripcion.model.js, paypal.service.js, usuario.model.js y mail.service.js.
async function capturarOrden(idUsuario, orderId) {
  if (!orderId) throw new AppError('Falta el identificador de la orden', 400, 'DATO_INVALIDO');
  const sub = await suscripcionModel.buscarPorOrderId(orderId);
  if (!sub) throw new AppError('No se encontró la orden de pago', 404, 'ORDEN_NO_ENCONTRADA');
  if (String(sub.id_usuario) !== String(idUsuario)) {
    throw new AppError('La orden no pertenece a tu cuenta', 403, 'SIN_PERMISO');
  }
  if (sub.estado === 'activa') return obtenerPlan(idUsuario);
  if (sub.estado !== 'pendiente') throw new AppError('La orden ya no se puede procesar', 409, 'ORDEN_NO_PROCESABLE');

  const orden = await paypal.obtenerOrden(orderId);
  const unidadOrden = (orden.purchase_units || [])[0];
  if (orden.id !== orderId || String(unidadOrden && unidadOrden.custom_id) !== String(idUsuario)) {
    throw new AppError('La orden de PayPal no corresponde a tu cuenta', 409, 'PAGO_NO_VERIFICADO');
  }

  let resultado = orden;
  if (orden.status !== 'COMPLETED') {
    if (orden.status !== 'APPROVED') {
      throw new AppError('PayPal todavía no ha aprobado el pago', 409, 'PAGO_NO_APROBADO');
    }
    try {
      resultado = await paypal.capturarOrden(orderId);
    } catch (error) {
      const actualizado = await paypal.obtenerOrden(orderId);
      if (actualizado.status !== 'COMPLETED') throw error;
      resultado = actualizado;
    }
  }

  let unidad = (resultado.purchase_units || [])[0];
  let captura = (unidad && unidad.payments && unidad.payments.captures || [])
    .find((pago) => pago.status === 'COMPLETED');
  if (!captura && resultado.status === 'COMPLETED') {
    resultado = await paypal.obtenerOrden(orderId);
    unidad = (resultado.purchase_units || [])[0];
    captura = (unidad && unidad.payments && unidad.payments.captures || [])
      .find((pago) => pago.status === 'COMPLETED');
  }
  // Compara el importe en centavos y comprueba que esté en pesos mexicanos.
  const montoValido = captura && captura.amount &&
    captura.amount.currency_code === 'MXN' &&
    Math.round(Number(captura.amount.value) * 100) === Math.round(Number(config.precioMxn) * 100);
  if (resultado.id !== orderId || resultado.status !== 'COMPLETED' || !montoValido) {
    throw new AppError('No se pudo verificar el monto y el estado del pago', 409, 'PAGO_NO_VERIFICADO');
  }

  const fechaInicio = aFecha(captura.create_time) || new Date();
  const pagoRegistrado = await suscripcionModel.registrarPago({
    idSuscripcion: sub.id_suscripcion,
    paypalPaymentId: captura.id,
    monto: captura.amount.value,
    moneda: captura.amount.currency_code,
    fecha: fechaInicio
  });
  // El pago da acceso durante un mes desde la fecha del cobro.
  const fechaFin = sumarUnMes(fechaInicio);
  await suscripcionModel.actualizar(sub.id_suscripcion, {
    estado: 'activa',
    fecha_inicio: fechaInicio,
    fecha_fin: fechaFin
  });
  await sincronizarIndicador(idUsuario);
  // Envía el comprobante cuando el pago se registra por primera vez.
  if (pagoRegistrado) {
    const usuario = await usuarioModel.buscarPorId(idUsuario);
    await mail.enviarComprobante(usuario, captura.amount.value, captura.amount.currency_code, fechaInicio, fechaFin);
  }
  return obtenerPlan(idUsuario);
}

// Recupera el enlace o el resultado de un pago pendiente.
// Usa suscripcion.model.js y paypal.service.js.
async function reanudarPagoPendiente(idUsuario) {
  const sub = await suscripcionModel.buscarActualDeUsuario(idUsuario);
  if (!sub || sub.estado !== 'pendiente') {
    return { plan: await obtenerPlan(idUsuario) };
  }

  const orden = await paypal.obtenerOrden(sub.paypal_order_id);
  if (['CREATED', 'PAYER_ACTION_REQUIRED'].includes(orden.status)) {
    const enlace = (orden.links || []).find((link) => ['payer-action', 'approve'].includes(link.rel));
    if (!enlace || !enlace.href) {
      throw new AppError('PayPal no devolvió el enlace para continuar el pago', 502, 'PAYPAL_ERROR');
    }
    return { urlPago: enlace.href };
  }
  if (orden.status === 'VOIDED') {
    await suscripcionModel.actualizar(sub.id_suscripcion, { estado: 'pago_fallido' });
    await sincronizarIndicador(idUsuario);
    return { plan: await obtenerPlan(idUsuario) };
  }
  return { plan: await capturarOrden(idUsuario, sub.paypal_order_id) };
}

// Devuelve la información pública de los planes.
function infoPlanes() {
  return {
    precio: config.precioMxn,
    moneda: 'MXN',
    paypal: { disponible: Boolean(config.paypal.clientId && config.paypal.clientSecret) }
  };
}

module.exports = {
  obtenerPlan, crearOrden, capturarOrden, reanudarPagoPendiente, infoPlanes
};
