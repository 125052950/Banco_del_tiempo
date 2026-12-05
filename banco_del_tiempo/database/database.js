import * as SQLite from 'expo-sqlite';

let conexion = null;

const inicializarBaseDatos = async () => {
  const db = await SQLite.openDatabaseAsync('usuarios.db');
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS roles (
      id_rol INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre_rol TEXT NOT NULL,
    );

    CREATE TABLE IF NOT EXISTS usuarios (
      id_usuario INTEGER PRIMARY KEY AUTOINCREMENT,
      id_rol INTEGER,
      nombre TEXT,
      correo TEXT,
      contrasena TEXT,
      telefono TEXT,
      fecha_registro DATE,
      creditos INTEGER, 
      FOREIGN KEY (id_rol) REFERENCES roles(id_rol),
    );

    CREATE TABLE IF NOT EXISTS categorias (
      id_categoria INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT,
      descripcion TEXT,
    );

    CREATE TABLE IF NOT EXISTS habilidades (
      id_habilidad INTEGER PRIMARY KEY AUTOINCREMENT,
      id_categoria INTEGER,
      nombre TEXT,
      descripcion TEXT, 
      FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria)
    );

    CREATE TABLE IF NOT EXISTS servicios (
      id_servicio INTEGER PRIMARY KEY AUTOINCREMENT,
      id_usuario INTEGER,
      id_habilidad INTEGER,
      titulo TEXT,
      descripicion TEXT,
      horas_disponibles INTEGER,
      estado TEXT,
      FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
      FOREIGN KEY (id_habilidad) REFERENCES habilidades(id_habilidad)
    );

    CREATE TABLE IF NOT EXISTS solicitudes (
      id_solicitud INTEGER PRIMARY KEY AUTOINCREMENT,
      id_servicio INTEGER,
      id_solicitante INTEGER,
      fecha_solicitud TEXT,
      estado TEXT,
      FOREIGN KEY (id_servicio) REFERENCES servicios(id_servicio)
      FOREIGN KEY (id_solicitante) REFERENCES usuarios(id_usuario)
    );

    CREATE TABLE IF NOT EXISTS intercambios (
      id_intercambio INTEGER PRIMARY KEY AUTOINCREMENT,
      id_solicitud INTEGER UNIQUE,
      horas INTEGER,
      creditos_generados INTEGER,
      fecha_intercambio DATE,
      FOREIGN KEY (id_solicitud) REFERENCES solicitudes(id_solicitud)
    );

    CREATE TABLE historial_creditos (
        id_historial INTEGER AUTO_INCREMENT PRIMARY KEY,
        id_usuario INTEGER,
        tipo_movimiento TEXT,
        cantidad_creditos INTEGER,
        descripcion TEXT,
        fecha DATE,
        FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
    );

    CREATE TABLE mensajes (
        id_mensaje INTEGER AUTO_INCREMENT PRIMARY KEY,
        id_usuario_emisor INTEGER,
        id_usuario_receptor INTEGER,
        mensaje TEXT,
        fecha_envio DATETIME,
        FOREIGN KEY (id_usuario_emisor) REFERENCES usuarios(id_usuario),
        FOREIGN KEY (id_usuario_receptor) REFERENCES usuarios(id_usuario)
    );

    CREATE TABLE calificaciones (
        id_calificacion INTEGER AUTO_INCREMENT PRIMARY KEY,
        id_intercambio INTEGER,
        id_usuario_emisor INTEGER,
        id_usuario_receptor INTEGER,
        puntuacion INTEGER,
        comentario TEXT,
        fecha DATE,
        FOREIGN KEY (id_intercambio) REFERENCES intercambios(id_intercambio),
        FOREIGN KEY (id_usuario_emisor) REFERENCES usuarios(id_usuario),
        FOREIGN KEY (id_usuario_receptor) REFERENCES usuarios(id_usuario)
    );

    

  `);
  return db;
};

export const obtenerConexion = () => {
    if (!conexion) {
        conexion = inicializarBaseDatos();
    }
    return conexion;
    };