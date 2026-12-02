const router = require('express').Router();
const c = require('../controlador/auth.controller');
const { validarRegistro, validarLogin } = require('../middleware/validar');

// /api/auth/registro · Crea una cuenta con los datos del registro.
// validar.js revisa el formulario antes de llamar a registro() en auth.controller.js.
router.post('/registro', validarRegistro, c.registro);
// /api/auth/login · Devuelve el token para iniciar sesión.
// validar.js revisa el formulario antes de llamar a login() en auth.controller.js.
router.post('/login', validarLogin, c.login);
// /api/auth/recuperar · Pide un correo con el enlace de recuperación.
// Llama a recuperar() en auth.controller.js.
router.post('/recuperar', c.recuperar);
// /api/auth/restablecer · Cambia la contraseña con el token del correo.
// Llama a restablecer() en auth.controller.js.
router.post('/restablecer', c.restablecer);

module.exports = router;
