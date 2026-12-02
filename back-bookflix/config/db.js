const mysql = require('mysql2/promise');
const config = require('./config');

// Comparte hasta diez conexiones de MySQL entre las consultas.
const pool = mysql.createPool({
  ...config.db,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4'
});

module.exports = pool;
