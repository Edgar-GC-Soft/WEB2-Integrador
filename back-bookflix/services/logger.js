const fs = require('fs');
const path = require('path');

const carpeta = path.join(__dirname, '..', 'logs');

// Escribe el mensaje en la consola y en el archivo de registro.
function escribir(nivel, mensaje) {
  const linea = `[${new Date().toISOString()}] ${nivel}: ${mensaje}`;
  (nivel === 'ERROR' ? console.error : console.log)(linea);
  try {
    fs.mkdirSync(carpeta, { recursive: true });
    fs.appendFileSync(path.join(carpeta, 'servidor.log'), linea + '\n');
  } catch (e) {  }
}

module.exports = {
  // Registra un mensaje informativo.
  info: (m) => escribir('INFO', m),
  // Registra el error con su ubicación cuando está disponible.
  error: (e) => escribir('ERROR', e && e.stack ? e.stack : String(e))
};
