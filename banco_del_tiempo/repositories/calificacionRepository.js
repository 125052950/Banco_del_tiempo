import { obtenerConexion } from '../database/database';

export const crearCalificacion = async (calificacion) => {
  const db = await obtenerConexion();

  const resultado = await db.runAsync(
    `INSERT INTO calificaciones
     (id_intercambio, id_usuario_emisor, id_usuario_receptor,
      puntuacion, comentario, fecha)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      calificacion.id_intercambio,
      calificacion.id_usuario_emisor,
      calificacion.id_usuario_receptor,
      calificacion.puntuacion,
      calificacion.comentario,
      calificacion.fecha
    ]
  );

  return resultado.lastInsertRowId;
};

export const obtenerCalificacionesPorUsuario = async (idUsuario) => {
  const db = await obtenerConexion();

  return await db.getAllAsync(
    'SELECT * FROM calificaciones WHERE id_usuario_receptor = ?',
    [idUsuario]
  );
};

// ---------- Funciones que usan las pantallas ----------

export const obtenerCalificacionDeEmisor = async (idIntercambio, idEmisor) => {
  const db = await obtenerConexion();
  return await db.getFirstAsync(
    'SELECT id_calificacion FROM calificaciones WHERE id_intercambio = ? AND id_usuario_emisor = ?',
    [idIntercambio, idEmisor]
  );
};

export const insertarCalificacion = async (idIntercambio, idEmisor, idReceptor, puntuacion, comentario) => {
  const db = await obtenerConexion();
  await db.runAsync(
    `INSERT INTO calificaciones (id_intercambio, id_usuario_emisor, id_usuario_receptor, puntuacion, comentario, fecha)
     VALUES (?, ?, ?, ?, ?, date('now', 'localtime'))`,
    [idIntercambio, idEmisor, idReceptor, puntuacion, comentario]
  );
};

// Reseñas recibidas o escritas por el usuario
export const obtenerResenas = async (idUsuario, recibidas) => {
  const db = await obtenerConexion();
  const campo = recibidas ? 'c.id_usuario_receptor' : 'c.id_usuario_emisor';
  const otro = recibidas ? 'c.id_usuario_emisor' : 'c.id_usuario_receptor';
  return await db.getAllAsync(
    `SELECT c.*, u.nombre AS autor, sv.titulo, ${otro} AS id_otro
     FROM calificaciones c
     INNER JOIN usuarios u ON u.id_usuario = ${otro}
     INNER JOIN intercambios i ON c.id_intercambio = i.id_intercambio
     INNER JOIN solicitudes s ON i.id_solicitud = s.id_solicitud
     INNER JOIN servicios sv ON s.id_servicio = sv.id_servicio
     WHERE ${campo} = ? ORDER BY c.id_calificacion DESC`,
    [idUsuario]
  );
};
