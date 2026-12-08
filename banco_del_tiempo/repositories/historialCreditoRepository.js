import { obtenerConexion } from '../database/database';

export const registrarMovimiento = async (movimiento) => {
  const db = await obtenerConexion();

  const resultado = await db.runAsync(
    `INSERT INTO historial_creditos
     (id_usuario, tipo_movimiento, cantidad_creditos, descripcion, fecha)
     VALUES (?, ?, ?, ?, ?)`,
    [
      movimiento.id_usuario,
      movimiento.tipo_movimiento,
      movimiento.cantidad_creditos,
      movimiento.descripcion,
      movimiento.fecha
    ]
  );

  return resultado.lastInsertRowId;
};

export const obtenerHistorialPorUsuario = async (idUsuario) => {
  const db = await obtenerConexion();

  return await db.getAllAsync(
    `SELECT * FROM historial_creditos
     WHERE id_usuario = ?
     ORDER BY fecha DESC`,
    [idUsuario]
  );
};
