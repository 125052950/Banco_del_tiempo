import { obtenerConexion } from '../database/database';

export const obtenerNormas = async () => {
  const db = await obtenerConexion();
  return await db.getAllAsync('SELECT * FROM normas ORDER BY id_norma');
};

export const insertarNorma = async (titulo, descripcion) => {
  const db = await obtenerConexion();
  await db.runAsync(
    `INSERT INTO normas (titulo, descripcion, fecha_actualizacion) VALUES (?, ?, date('now', 'localtime'))`,
    [titulo, descripcion]
  );
};

export const actualizarNorma = async (id, titulo, descripcion) => {
  const db = await obtenerConexion();
  await db.runAsync(
    `UPDATE normas SET titulo = ?, descripcion = ?, fecha_actualizacion = date('now', 'localtime') WHERE id_norma = ?`,
    [titulo, descripcion, id]
  );
};
