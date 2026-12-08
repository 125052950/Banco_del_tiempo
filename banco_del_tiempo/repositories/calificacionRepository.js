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
