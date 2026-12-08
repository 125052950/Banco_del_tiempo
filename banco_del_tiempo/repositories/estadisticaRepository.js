import { obtenerConexion } from '../database/database';

// Consultas de conteo y reportes que usa el panel de administración

const valor = async (sql, parametros = []) => {
  const db = await obtenerConexion();
  const fila = await db.getFirstAsync(sql, parametros);
  return fila.v;
};

// Indicadores del dashboard desde la fecha indicada
export const obtenerIndicadores = async (desde) => ({
  activos: await valor(`SELECT COUNT(*) AS v FROM usuarios WHERE estado = 'Activo' AND id_rol = 2`),
  nuevos: await valor(`SELECT COUNT(*) AS v FROM usuarios WHERE fecha_registro >= ?`, [desde]),
  horas: await valor(`SELECT IFNULL(SUM(horas), 0) AS v FROM intercambios WHERE estado = 'Completado' AND fecha_intercambio >= ?`, [desde]),
  resenas: await valor(`SELECT COUNT(*) AS v FROM calificaciones WHERE fecha >= ?`, [desde]),
  habilidades: await valor(`SELECT COUNT(*) AS v FROM habilidades`),
  circulante: await valor(`SELECT IFNULL(SUM(creditos), 0) AS v FROM usuarios`),
  servicios: await valor(`SELECT COUNT(*) AS v FROM servicios WHERE estado = 'Disponible'`),
  completados: await valor(`SELECT COUNT(*) AS v FROM intercambios WHERE estado = 'Completado' AND fecha_intercambio >= ?`, [desde]),
  cancelados: await valor(`SELECT COUNT(*) AS v FROM intercambios WHERE estado = 'Cancelado'`),
  pendientes: await valor(`SELECT COUNT(*) AS v FROM solicitudes WHERE estado = 'Pendiente'`),
  categorias: await valor(`SELECT COUNT(*) AS v FROM categorias`),
  totalUsuarios: await valor(`SELECT COUNT(*) AS v FROM usuarios`),
});

export const obtenerActividadReciente = async () => {
  const db = await obtenerConexion();
  return await db.getAllAsync(
    `SELECT 'Nuevo usuario registrado' AS titulo, nombre || ' • ' || fecha_registro AS detalle, 'person' AS icono, fecha_registro AS fecha
     FROM usuarios
     UNION ALL
     SELECT 'Intercambio ' || LOWER(i.estado), sv.titulo || ' • ' || i.horas || ' hrs', 'checkmark-circle-outline', IFNULL(i.fecha_intercambio, s.fecha_solicitud)
     FROM intercambios i
     INNER JOIN solicitudes s ON i.id_solicitud = s.id_solicitud
     INNER JOIN servicios sv ON s.id_servicio = sv.id_servicio
     ORDER BY fecha DESC LIMIT 3`
  );
};

// Cuántos registros hay en cada estado (la tabla viene de una lista fija del service)
export const contarPorEstado = async (tabla) => {
  const db = await obtenerConexion();
  return await db.getAllAsync(`SELECT estado, COUNT(*) AS total FROM ${tabla} GROUP BY estado`);
};

// RF-14: reportes por periodo
export const reporteBalance = async (desde, hasta) => {
  const db = await obtenerConexion();
  return await db.getAllAsync(
    `SELECT u.nombre AS participante,
       IFNULL(SUM(CASE WHEN h.tipo_movimiento = 'Ingreso' THEN h.cantidad_creditos END), 0) AS ingresos,
       IFNULL(SUM(CASE WHEN h.tipo_movimiento = 'Egreso' THEN h.cantidad_creditos END), 0) AS egresos,
       u.creditos AS saldo
     FROM usuarios u
     LEFT JOIN historial_creditos h ON h.id_usuario = u.id_usuario AND h.fecha BETWEEN ? AND ?
     GROUP BY u.id_usuario ORDER BY ingresos DESC`,
    [desde, hasta]
  );
};

export const reporteActividad = async (desde, hasta) => {
  const db = await obtenerConexion();
  return await db.getAllAsync(
    `SELECT u.nombre AS participante, COUNT(i.id_intercambio) AS intercambios,
       IFNULL(SUM(i.horas), 0) AS horas,
       (SELECT ROUND(AVG(puntuacion), 1) FROM calificaciones WHERE id_usuario_receptor = u.id_usuario) AS promedio
     FROM usuarios u
     LEFT JOIN servicios sv ON sv.id_usuario = u.id_usuario
     LEFT JOIN solicitudes s ON s.id_servicio = sv.id_servicio
     LEFT JOIN intercambios i ON i.id_solicitud = s.id_solicitud AND i.estado = 'Completado' AND i.fecha_intercambio BETWEEN ? AND ?
     GROUP BY u.id_usuario ORDER BY intercambios DESC, horas DESC`,
    [desde, hasta]
  );
};

export const reporteCategorias = async (desde, hasta) => {
  const db = await obtenerConexion();
  return await db.getAllAsync(
    `SELECT c.nombre AS categoria,
       (SELECT COUNT(*) FROM servicios WHERE id_categoria = c.id_categoria) AS oferta,
       (SELECT COUNT(*) FROM solicitudes s INNER JOIN servicios sv ON s.id_servicio = sv.id_servicio
          WHERE sv.id_categoria = c.id_categoria AND s.fecha_solicitud BETWEEN ? AND ?) AS demanda
     FROM categorias c ORDER BY demanda DESC`,
    [desde, hasta]
  );
};

// RF-15: datos para las gráficas
export const horasOfrecidas = async (desde) => {
  const db = await obtenerConexion();
  return await db.getAllAsync(
    'SELECT fecha_publicacion AS fecha, horas_disponibles AS horas FROM servicios WHERE fecha_publicacion >= ?',
    [desde]
  );
};

export const horasSolicitadas = async (desde) => {
  const db = await obtenerConexion();
  return await db.getAllAsync(
    'SELECT fecha_solicitud AS fecha, horas FROM solicitudes WHERE fecha_solicitud >= ?',
    [desde]
  );
};

export const categoriasMasSolicitadas = async (desde) => {
  const db = await obtenerConexion();
  return await db.getAllAsync(
    `SELECT c.nombre AS name, SUM(s.horas) AS horas
     FROM solicitudes s
     INNER JOIN servicios sv ON s.id_servicio = sv.id_servicio
     INNER JOIN categorias c ON sv.id_categoria = c.id_categoria
     WHERE s.fecha_solicitud >= ?
     GROUP BY c.id_categoria ORDER BY horas DESC LIMIT 3`,
    [desde]
  );
};
