const router = require('express').Router();
const c = require('../controlador/usuarios.controller');
const { verificarToken } = require('../middleware/auth');

// Este grupo pide una sesión iniciada.
router.use(verificarToken);
// /api/usuarios/perfil · Muestra el perfil y el plan de la cuenta.
// Llama a perfil() en usuarios.controller.js.
router.get('/perfil', c.perfil);
// /api/usuarios/perfil · Cambia el nombre del perfil.
// Llama a actualizarPerfil() en usuarios.controller.js.
router.put('/perfil', c.actualizarPerfil);
// /api/usuarios/contrasena · Cambia la contraseña de la cuenta.
// Llama a cambiarContrasena() en usuarios.controller.js.
router.put('/contrasena', c.cambiarContrasena);
// /api/usuarios/cuenta · Da de baja la cuenta.
// Llama a eliminarCuenta() en usuarios.controller.js.
router.delete('/cuenta', c.eliminarCuenta);

module.exports = router;
