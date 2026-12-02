
-- Roles disponibles al crear una cuenta.
CREATE TABLE IF NOT EXISTS roles (
  id_rol TINYINT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE
);

INSERT IGNORE INTO roles (nombre) VALUES ('usuario'), ('administrador');

-- Cuentas con el hash de la contraseña y su rol.
CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  id_rol TINYINT NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  correo VARCHAR(150) NOT NULL UNIQUE,
  contrasena_hash VARCHAR(255) NOT NULL,
  suscripcion_activa BOOLEAN NOT NULL DEFAULT 0,
  fecha_aceptacion_terminos DATETIME NULL,
  fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_rol) REFERENCES roles(id_rol)
);

-- Estado y vigencia de cada orden de PayPal.
CREATE TABLE IF NOT EXISTS suscripciones (
  id_suscripcion INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  paypal_order_id VARCHAR(100) NOT NULL UNIQUE,
  estado ENUM('pendiente','activa','pago_fallido','expirada') NOT NULL DEFAULT 'pendiente',
  fecha_inicio DATETIME NULL,
  fecha_fin DATETIME NULL,
  creada_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
);

-- Cobros confirmados. El ID de PayPal evita registros duplicados.
CREATE TABLE IF NOT EXISTS pagos (
  id_pago INT AUTO_INCREMENT PRIMARY KEY,
  id_suscripcion INT NOT NULL,
  paypal_payment_id VARCHAR(100) NOT NULL UNIQUE,
  monto DECIMAL(10,2) NOT NULL,
  moneda CHAR(3) NOT NULL,
  estado VARCHAR(20) NOT NULL,
  fecha_pago DATETIME NOT NULL,
  FOREIGN KEY (id_suscripcion) REFERENCES suscripciones(id_suscripcion) ON DELETE CASCADE
);

-- Enlaces de recuperación con vencimiento y marca de uso.
CREATE TABLE IF NOT EXISTS tokens_recuperacion (
  id_token INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  token_hash CHAR(64) NOT NULL,
  fecha_expiracion DATETIME NOT NULL,
  usado BOOLEAN NOT NULL DEFAULT 0,
  INDEX idx_token_hash (token_hash),
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
);

-- Catálogo y referencias al texto en Internet Archive.
CREATE TABLE IF NOT EXISTS libros (
  id_libro INT AUTO_INCREMENT PRIMARY KEY,
  ol_key VARCHAR(50) NOT NULL UNIQUE,
  ia_id VARCHAR(150) NOT NULL,
  inicio_bytes BIGINT UNSIGNED NOT NULL DEFAULT 0,
  titulo VARCHAR(255) NOT NULL,
  autor VARCHAR(255) NOT NULL,
  idioma VARCHAR(5) NOT NULL,
  anio_publicacion SMALLINT NULL,
  cover_id INT NULL,
  activo BOOLEAN NOT NULL DEFAULT 0,
  fecha_importacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_libros_titulo (titulo),
  INDEX idx_libros_autor (autor)
);

-- Géneros que se usan para filtrar el catálogo.
CREATE TABLE IF NOT EXISTS categorias (
  id_categoria INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL UNIQUE
);

-- Relaciona los libros con sus géneros.
CREATE TABLE IF NOT EXISTS libro_categoria (
  id_libro INT NOT NULL,
  id_categoria INT NOT NULL,
  PRIMARY KEY (id_libro, id_categoria),
  FOREIGN KEY (id_libro) REFERENCES libros(id_libro) ON DELETE CASCADE,
  FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria) ON DELETE CASCADE
);

-- Libros que cada usuario marcó como favoritos.
CREATE TABLE IF NOT EXISTS favoritos (
  id_usuario INT NOT NULL,
  id_libro INT NOT NULL,
  fecha_agregado DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_usuario, id_libro),
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
  FOREIGN KEY (id_libro) REFERENCES libros(id_libro) ON DELETE CASCADE
);

-- Listas de libros creadas por cada usuario.
CREATE TABLE IF NOT EXISTS colecciones (
  id_coleccion INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
);

-- Libros incluidos en cada colección.
CREATE TABLE IF NOT EXISTS coleccion_libros (
  id_coleccion INT NOT NULL,
  id_libro INT NOT NULL,
  fecha_agregado DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_coleccion, id_libro),
  FOREIGN KEY (id_coleccion) REFERENCES colecciones(id_coleccion) ON DELETE CASCADE,
  FOREIGN KEY (id_libro) REFERENCES libros(id_libro) ON DELETE CASCADE
);

-- Último fragmento guardado de cada libro por usuario.
CREATE TABLE IF NOT EXISTS historial_lectura (
  id_usuario INT NOT NULL,
  id_libro INT NOT NULL,
  ultimo_punto INT NOT NULL DEFAULT 0,
  fecha_ultima_lectura DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_usuario, id_libro),
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
  FOREIGN KEY (id_libro) REFERENCES libros(id_libro) ON DELETE CASCADE
);

-- Aperturas de libros que ayudan a elegir recomendaciones.
CREATE TABLE IF NOT EXISTS registro_lecturas (
  id_registro INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  id_libro INT NOT NULL,
  fecha_lectura DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_registro_libro (id_libro),
  INDEX idx_registro_usuario (id_usuario),
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
  FOREIGN KEY (id_libro) REFERENCES libros(id_libro) ON DELETE CASCADE
);

-- Ajustes de lectura guardados por cuenta.
CREATE TABLE IF NOT EXISTS preferencias_lector (
  id_usuario INT PRIMARY KEY,
  modo_oscuro BOOLEAN NOT NULL DEFAULT 0,
  tamano_letra TINYINT NOT NULL DEFAULT 18,
  tipografia VARCHAR(20) NOT NULL DEFAULT 'serif',
  interlineado DECIMAL(3,1) NOT NULL DEFAULT 1.7,
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
);
