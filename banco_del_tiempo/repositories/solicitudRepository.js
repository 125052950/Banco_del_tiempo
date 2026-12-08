import { obtenerConexion } from '../database/database';

export const crearSolicitud = async (solicitud) => {
  const db = await obtenerConexion();

  const resultado = await db.runAsync(
    `INSERT INTO solicitudes
     (id_servicio, id_solicitante, fecha_solicitud, estado)
     VALUES (?, ?, ?, ?)`,
    [
      solicitud.id_servicio,
      solicitud.id_solicitante,
      solicitud.fecha_solicitud,
      solicitud.estado ?? 'Pendiente'
    ]
  );

  return resultado.lastInsertRowId;
};

export const obtenerSolicitudes = async () => {
  const db = await obtenerConexion();

  return await db.getAllAsync(
    `SELECT so.*, s.titulo, u.nombre AS solicitante
     FROM solicitudes so
     JOIN servicios s ON so.id_servicio = s.id_servicio
     JOIN usuarios u ON so.id_solicitante = u.id_usuario`
  );
};

export const actualizarEstadoSolicitud = async (id, estado) => {
  const db = await obtenerConexion();

  return await db.runAsync(
    'UPDATE solicitudes SET estado = ? WHERE id_solicitud = ?',
    [estado, id]
  );
};
