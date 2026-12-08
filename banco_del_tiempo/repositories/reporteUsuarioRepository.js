import { obtenerConexion } from '../database/database';

export const insertarReporte = async (idReportante, idReportado, motivo) => {
  const db = await obtenerConexion();
  await db.runAsync(
    `INSERT INTO reportes_usuario (id_reportante, id_reportado, motivo, fecha) VALUES (?, ?, ?, date('now', 'localtime'))`,
    [idReportante, idReportado, motivo]
  );
};

export const obtenerReportesPendientes = async (texto) => {
  const db = await obtenerConexion();
  return await db.getAllAsync(
    `SELECT r.*, u.nombre AS reportado, u.estado AS estado_usuario, rep.nombre AS reportante
     FROM reportes_usuario r
     INNER JOIN usuarios u ON r.id_reportado = u.id_usuario
     INNER JOIN usuarios rep ON r.id_reportante = rep.id_usuario
     WHERE r.estado = 'Pendiente' AND (u.nombre LIKE ? OR r.motivo LIKE ?)
     ORDER BY r.id_reporte DESC`,
    [`%${texto}%`, `%${texto}%`]
  );
};

export const marcarAtendido = async (idReporte) => {
  const db = await obtenerConexion();
  await db.runAsync(`UPDATE reportes_usuario SET estado = 'Atendido' WHERE id_reporte = ?`, [idReporte]);
};
