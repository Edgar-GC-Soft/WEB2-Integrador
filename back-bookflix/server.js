// Carga el .env antes de leer la configuración.
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const config = require('./config/config');
const pool = require('./config/db');
const logger = require('./services/logger');
const rutas = require('./routes');
const { noEncontrado, manejarErrores } = require('./middleware/errores');

const app = express();

// Agrega inicio_bytes en bases creadas antes de esa columna.
// Llama a query() en db.js.
async function asegurarColumnaInicioBytes() {
  const [columnas] = await pool.query("SHOW COLUMNS FROM libros LIKE 'inicio_bytes'");
  if (columnas.length) return;
  try {
    await pool.query('ALTER TABLE libros ADD COLUMN inicio_bytes BIGINT UNSIGNED NOT NULL DEFAULT 0');
  } catch (e) {
    if (e.code !== 'ER_DUP_FIELDNAME') throw e;
  }
}

app.use(helmet());
// Permite solicitudes del navegador desde la dirección del frontend.
app.use(cors({ origin: config.frontendUrl }));
app.use(express.json({ limit: '1mb' }));

// Devuelve ok para comprobar que la API está funcionando.
app.get('/api/salud', (req, res) => res.json({ ok: true }));
// Monta los grupos de rutas debajo de /api.
app.use('/api', rutas);
// Al final, las rutas sin coincidencia pasan al manejador de errores.
app.use(noEncontrado);
app.use(manejarErrores);

// Prueba la conexión a MySQL y arranca la API.
// Usa db.js y logger.js.
async function iniciar() {
  try {
    await pool.query('SELECT 1');
    await asegurarColumnaInicioBytes();
  } catch (e) {
    logger.error(new Error(`No se pudo preparar la base de datos: ${e.message}. Revisa el .env y ejecuta "node seed.js".`));
    process.exit(1);
  }
  if (!process.env.JWT_SECRET) logger.info('AVISO: define JWT_SECRET en el .env (ahora se usa un secreto de desarrollo).');
  app.listen(config.puerto, () => logger.info(`BookFlix API lista en http://localhost:${config.puerto}/api`));
}

iniciar();
