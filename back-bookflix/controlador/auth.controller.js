const authService = require('../services/auth.service');
const { asyncHandler } = require('../middleware/errores');

// Crea una cuenta con los datos del registro.
// Llama a registrar() en auth.service.js.
exports.registro = asyncHandler(async (req, res) => {
  await authService.registrar(req.body);
  res.status(201).json({ mensaje: 'Cuenta creada. Ya puedes iniciar sesión.' });
});

// Devuelve el token para iniciar sesión.
// Llama a iniciarSesion() en auth.service.js.
exports.login = asyncHandler(async (req, res) => {
  res.json({ token: await authService.iniciarSesion(req.body) });
});

// Pide un correo con el enlace de recuperación.
// Llama a solicitarRecuperacion() en auth.service.js.
exports.recuperar = asyncHandler(async (req, res) => {
  await authService.solicitarRecuperacion(req.body.correo);
  // Usa la misma respuesta para todos los correos.
  res.json({ mensaje: 'Si el correo está registrado, te enviamos un enlace para crear una nueva contraseña.' });
});

// Cambia la contraseña con el token del correo.
// Llama a restablecerContrasena() en auth.service.js.
exports.restablecer = asyncHandler(async (req, res) => {
  await authService.restablecerContrasena(req.body.token, req.body.contrasena);
  res.json({ mensaje: 'Tu contraseña se actualizó. Ya puedes iniciar sesión.' });
});
