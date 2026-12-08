import * as SQLite from 'expo-sqlite';

let conexion = null;

const inicializarBaseDatos = async () => {
  const db = await SQLite.openDatabaseAsync('banco_tiempo.db');
  await db.execAsync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS roles (
      id_rol INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre_rol TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS usuarios (
      id_usuario INTEGER PRIMARY KEY AUTOINCREMENT,
      id_rol INTEGER NOT NULL,
      nombre TEXT NOT NULL,
      correo TEXT NOT NULL UNIQUE,
      contrasena TEXT NOT NULL,
      telefono TEXT,
      fecha_registro DATE,
      creditos REAL NOT NULL DEFAULT 0,
      creditos_reservados REAL NOT NULL DEFAULT 0,
      estado TEXT NOT NULL DEFAULT 'Activo',
      motivo_estado TEXT,
      intentos_fallidos INTEGER NOT NULL DEFAULT 0,
      bloqueado_hasta TEXT,
      FOREIGN KEY (id_rol) REFERENCES roles(id_rol)
    );

    CREATE TABLE IF NOT EXISTS categorias (
      id_categoria INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL UNIQUE,
      descripcion TEXT,
      estado TEXT NOT NULL DEFAULT 'Activa'
    );

    CREATE TABLE IF NOT EXISTS habilidades (
      id_habilidad INTEGER PRIMARY KEY AUTOINCREMENT,
      id_categoria INTEGER NOT NULL,
      id_usuario INTEGER,
      nombre TEXT NOT NULL,
      descripcion TEXT,
      nivel TEXT DEFAULT 'Intermedio',
      modalidad TEXT DEFAULT 'En línea',
      estado TEXT NOT NULL DEFAULT 'Pendiente',
      nota_admin TEXT,
      fecha_registro DATE,
      FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria),
      FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
    );

    CREATE TABLE IF NOT EXISTS servicios (
      id_servicio INTEGER PRIMARY KEY AUTOINCREMENT,
      id_usuario INTEGER NOT NULL,
      id_habilidad INTEGER,
      id_categoria INTEGER NOT NULL,
      titulo TEXT NOT NULL,
      descripcion TEXT NOT NULL,
      horas_disponibles REAL NOT NULL CHECK (horas_disponibles > 0),
      estado TEXT NOT NULL DEFAULT 'Disponible',
      fecha_publicacion DATE,
      FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
      FOREIGN KEY (id_habilidad) REFERENCES habilidades(id_habilidad),
      FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria)
    );

    CREATE TABLE IF NOT EXISTS solicitudes (
      id_solicitud INTEGER PRIMARY KEY AUTOINCREMENT,
      id_servicio INTEGER NOT NULL,
      id_solicitante INTEGER NOT NULL,
      fecha_solicitud DATE,
      horas REAL NOT NULL DEFAULT 1,
      estado TEXT NOT NULL DEFAULT 'Pendiente',
      FOREIGN KEY (id_servicio) REFERENCES servicios(id_servicio),
      FOREIGN KEY (id_solicitante) REFERENCES usuarios(id_usuario)
    );

    CREATE TABLE IF NOT EXISTS intercambios (
      id_intercambio INTEGER PRIMARY KEY AUTOINCREMENT,
      id_solicitud INTEGER UNIQUE NOT NULL,
      horas REAL NOT NULL,
      creditos_generados REAL NOT NULL,
      fecha_intercambio DATE,
      estado TEXT NOT NULL DEFAULT 'En proceso',
      confirma_oferente INTEGER NOT NULL DEFAULT 0,
      confirma_solicitante INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (id_solicitud) REFERENCES solicitudes(id_solicitud)
    );

    CREATE TABLE IF NOT EXISTS historial_creditos (
      id_historial INTEGER PRIMARY KEY AUTOINCREMENT,
      id_usuario INTEGER NOT NULL,
      tipo_movimiento TEXT NOT NULL,
      cantidad_creditos REAL NOT NULL,
      descripcion TEXT,
      fecha DATE,
      FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
    );

    CREATE TABLE IF NOT EXISTS mensajes (
      id_mensaje INTEGER PRIMARY KEY AUTOINCREMENT,
      id_usuario_emisor INTEGER NOT NULL,
      id_usuario_receptor INTEGER NOT NULL,
      mensaje TEXT NOT NULL,
      fecha_envio DATETIME,
      FOREIGN KEY (id_usuario_emisor) REFERENCES usuarios(id_usuario),
      FOREIGN KEY (id_usuario_receptor) REFERENCES usuarios(id_usuario)
    );

    CREATE TABLE IF NOT EXISTS calificaciones (
      id_calificacion INTEGER PRIMARY KEY AUTOINCREMENT,
      id_intercambio INTEGER NOT NULL,
      id_usuario_emisor INTEGER NOT NULL,
      id_usuario_receptor INTEGER NOT NULL,
      puntuacion INTEGER NOT NULL CHECK (puntuacion BETWEEN 1 AND 5),
      comentario TEXT,
      fecha DATE,
      UNIQUE (id_intercambio, id_usuario_emisor),
      FOREIGN KEY (id_intercambio) REFERENCES intercambios(id_intercambio),
      FOREIGN KEY (id_usuario_emisor) REFERENCES usuarios(id_usuario),
      FOREIGN KEY (id_usuario_receptor) REFERENCES usuarios(id_usuario)
    );

    CREATE TABLE IF NOT EXISTS favoritos (
      id_favorito INTEGER PRIMARY KEY AUTOINCREMENT,
      id_usuario INTEGER NOT NULL,
      id_servicio INTEGER NOT NULL,
      fecha DATE,
      UNIQUE (id_usuario, id_servicio),
      FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
      FOREIGN KEY (id_servicio) REFERENCES servicios(id_servicio)
    );

    CREATE TABLE IF NOT EXISTS normas (
      id_norma INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      descripcion TEXT NOT NULL,
      fecha_actualizacion DATE
    );

    CREATE TABLE IF NOT EXISTS reportes_usuario (
      id_reporte INTEGER PRIMARY KEY AUTOINCREMENT,
      id_reportante INTEGER NOT NULL,
      id_reportado INTEGER NOT NULL,
      motivo TEXT NOT NULL,
      fecha DATE,
      estado TEXT NOT NULL DEFAULT 'Pendiente',
      FOREIGN KEY (id_reportante) REFERENCES usuarios(id_usuario),
      FOREIGN KEY (id_reportado) REFERENCES usuarios(id_usuario)
    );
  `);

  // Catálogos iniciales: solo se insertan la primera vez que se abre la app
  const total = await db.getFirstAsync('SELECT COUNT(*) AS total FROM roles');
  if (total.total === 0) {
    await insertarDatosIniciales(db);
  }
  return db;
};

const insertarDatosIniciales = async (db) => {
  await db.withTransactionAsync(async () => {
    await db.runAsync(`INSERT INTO roles (nombre_rol) VALUES ('Administrador'), ('Usuario')`);

    await db.execAsync(`
      INSERT INTO categorias (nombre, descripcion) VALUES
      ('Tecnologia', 'Servicios tecnologicos'),
      ('Idiomas', 'Ensenanza de idiomas'),
      ('Hogar', 'Servicios para el hogar');

      INSERT INTO normas (titulo, descripcion, fecha_actualizacion) VALUES
      ('1 hora = 1 crédito', 'Cada hora de servicio realizada equivale a un crédito de tiempo.', '2026-01-10'),
      ('Respeto y puntualidad', 'Los participantes deben asistir puntualmente a los intercambios acordados.', '2026-01-10'),
      ('Sin cobros externos', 'Está prohibido pedir dinero o pagos fuera de la plataforma.', '2026-01-10'),
      ('Reseñas honestas', 'Las calificaciones deben reflejar la experiencia real del intercambio.', '2026-01-10');
    `);
  });
};

export const obtenerConexion = () => {
    if (!conexion) {
        conexion = inicializarBaseDatos();
    }
    return conexion;
    };
