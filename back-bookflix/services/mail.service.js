const nodemailer = require('nodemailer');
const config = require('../config/config');
const logger = require('./logger');

let transporte = null;

// Prepara el correo si la configuración está completa
function obtenerTransporte() {
  if (!config.correo.usuario || !config.correo.password) return null;
  if (!transporte) {
    transporte = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user: config.correo.usuario, pass: config.correo.password }
    });
  }
  return transporte;
}

// Escapa caracteres especiales para incluir texto en HTML
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Convierte una fecha al formato que se muestra en los correos
const fecha = (d) => new Date(d).toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' });

// Arma una plantilla sencilla para los correos
const plantilla = (titulo, cuerpo) =>
  `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#222">
     <h2 style="margin:0 0 18px;color:#6f4e37;font-family:Georgia,serif;font-size:28px;font-weight:700;letter-spacing:-.5px">BookFlix</h2><h3>${titulo}</h3>${cuerpo}
     <hr><small>Este es un mensaje automático de BookFlix.</small></div>`;

// Nunca lanza error: si el correo falla, solo se registra en la bitacora y la plataforma sigue funcionando
// Envía el correo y registra el error si falla
async function enviar(para, asunto, html) {
  try {
    const t = obtenerTransporte();
    if (!t) {
      logger.info(`Correo NO enviado (SMTP sin configurar): "${asunto}" para ${para}`);
      return false;
    }
    await t.sendMail({ from: `"BookFlix" <${config.correo.usuario}>`, to: para, subject: asunto, html });
    return true;
  } catch (e) {
    logger.error(e);
    return false;
  }
}

// Envía el mensaje de bienvenida
const enviarBienvenida = (u) =>
  enviar(u.correo, 'Bienvenido a BookFlix', plantilla(`¡Hola, ${esc(u.nombre)}!`,
    '<p>Tu cuenta se creó correctamente. Ya puedes explorar el catálogo y leer libros desde tu navegador.</p>'));

// Envía el comprobante del pago
const enviarComprobante = (u, monto, moneda, fechaPago, fechaFin) =>
  enviar(u.correo, 'Comprobante de pago - BookFlix', plantilla('Pago recibido',
    `<p>Recibimos tu pago único de <b>$${Number(monto).toFixed(2)} ${esc(moneda)}</b> el ${fecha(fechaPago)}.</p>
     <p>Tu acceso a BookFlix vence el ${fecha(fechaFin)}. No se hará ningún cargo automático;
     después de esa fecha puedes volver a pagar cuando quieras.</p>`));

// Envía el enlace para recuperar la contraseña
function enviarRecuperacion(u, enlace) {
  if (!obtenerTransporte()) logger.info(`Enlace de recuperación (modo desarrollo): ${enlace}`);
  return enviar(u.correo, 'Recupera tu contraseña - BookFlix', plantilla('Recuperar contraseña',
    `<p>Hola, ${esc(u.nombre)}. Usa este enlace para crear una nueva contraseña. Vence en 1 hora y solo funciona una vez:</p>
     <p><a href="${enlace}">${enlace}</a></p><p>Si no lo solicitaste, ignora este mensaje.</p>`));
}

module.exports = { enviarBienvenida, enviarComprobante, enviarRecuperacion };
