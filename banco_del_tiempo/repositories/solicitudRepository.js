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

// ---------- Funciones que usan las pantallas ----------

export const obtenerSolicitudPorId = async (idSolicitud) => {
  const db = await obtenerConexion();
  return await db.getFirstAsync('SELECT * FROM solicitudes WHERE id_solicitud = ?', [idSolicitud]);
};

export const insertarSolicitud = async (idServicio, idSolicitante, horas) => {
  const db = await obtenerConexion();
  await db.runAsync(
    `INSERT INTO solicitudes (id_servicio, id_solicitante, fecha_solicitud, horas, estado)
     VALUES (?, ?, date('now', 'localtime'), ?, 'Pendiente')`,
    [idServicio, idSolicitante, horas]
  );
};

// Cambia el estado solo si la solicitud sigue pendiente
export const actualizarEstadoPendiente = async (idSolicitud, estado) => {
  const db = await obtenerConexion();
  await db.runAsync(
    `UPDATE solicitudes SET estado = ? WHERE id_solicitud = ? AND estado = 'Pendiente'`,
    [estado, idSolicitud]
  );
};

// RN-04: las solicitudes sin respuesta en 7 días pasan a Expirada
export const expirarSolicitudes = async () => {
  const db = await obtenerConexion();
  await db.runAsync(
    `UPDATE solicitudes SET estado = 'Expirada'
     WHERE estado = 'Pendiente' AND julianday('now', 'localtime') - julianday(fecha_solicitud) > 7`
  );
};

// Historial del usuario como prestador o como solicitante
const SELECT_MOVIMIENTO = `
  SELECT s.id_solicitud, s.estado AS estado_solicitud, s.horas, s.fecha_solicitud,
    sv.titulo, sv.id_usuario AS id_oferente, c.nombre AS categoria,
    s.id_solicitante, sol.nombre AS solicitante, ofe.nombre AS oferente,
    i.id_intercambio, i.estado AS estado_intercambio, i.confirma_oferente, i.confirma_solicitante,
    (SELECT COUNT(*) FROM calificaciones cal WHERE cal.id_intercambio = i.id_intercambio AND cal.id_usuario_emisor = ?) AS ya_califico
  FROM solicitudes s
  INNER JOIN servicios sv ON s.id_servicio = sv.id_servicio
  INNER JOIN categorias c ON sv.id_categoria = c.id_categoria
  INNER JOIN usuarios sol ON s.id_solicitante = sol.id_usuario
  INNER JOIN usuarios ofe ON sv.id_usuario = ofe.id_usuario
  LEFT JOIN intercambios i ON i.id_solicitud = s.id_solicitud`;

export const obtenerComoPrestador = async (idUsuario) => {
  const db = await obtenerConexion();
  return await db.getAllAsync(`${SELECT_MOVIMIENTO} WHERE sv.id_usuario = ? ORDER BY s.id_solicitud DESC`, [idUsuario, idUsuario]);
};

export const obtenerComoSolicitante = async (idUsuario) => {
  const db = await obtenerConexion();
  return await db.getAllAsync(`${SELECT_MOVIMIENTO} WHERE s.id_solicitante = ? ORDER BY s.id_solicitud DESC`, [idUsuario, idUsuario]);
};
