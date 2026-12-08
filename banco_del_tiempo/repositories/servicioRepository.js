import { obtenerConexion } from '../database/database';

export const crearServicio = async (servicio) => {
  const db = await obtenerConexion();

  const resultado = await db.runAsync(
    `INSERT INTO servicios
     (id_usuario, id_habilidad, titulo, descripcion,
      horas_disponibles, estado)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      servicio.id_usuario,
      servicio.id_habilidad,
      servicio.titulo,
      servicio.descripcion,
      servicio.horas_disponibles,
      servicio.estado ?? 'Disponible'
    ]
  );

  return resultado.lastInsertRowId;
};

export const obtenerServicios = async () => {
  const db = await obtenerConexion();

  return await db.getAllAsync(
    `SELECT s.*, u.nombre AS proveedor,
            h.nombre AS habilidad
     FROM servicios s
     LEFT JOIN usuarios u ON s.id_usuario = u.id_usuario
     LEFT JOIN habilidades h ON s.id_habilidad = h.id_habilidad`
  );
};

export const obtenerServicioPorId = async (id) => {
  const db = await obtenerConexion();

  return await db.getFirstAsync(
    'SELECT * FROM servicios WHERE id_servicio = ?',
    [id]
  );
};

export const actualizarEstadoServicio = async (id, estado) => {
  const db = await obtenerConexion();

  return await db.runAsync(
    'UPDATE servicios SET estado = ? WHERE id_servicio = ?',
    [estado, id]
  );
};

export const eliminarServicio = async (id) => {
  const db = await obtenerConexion();

  return await db.runAsync(
    'DELETE FROM servicios WHERE id_servicio = ?',
    [id]
  );
};
