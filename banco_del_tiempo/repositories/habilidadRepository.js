import { obtenerConexion } from '../database/database';

export const crearHabilidad = async (habilidad) => {
  const db = await obtenerConexion();

  const resultado = await db.runAsync(
    `INSERT INTO habilidades (id_categoria, nombre, descripcion)
     VALUES (?, ?, ?)`,
    [habilidad.id_categoria, habilidad.nombre, habilidad.descripcion]
  );

  return resultado.lastInsertRowId;
};

export const obtenerHabilidades = async () => {
  const db = await obtenerConexion();

  return await db.getAllAsync(
    `SELECT h.*, c.nombre AS categoria
     FROM habilidades h
     LEFT JOIN categorias c ON h.id_categoria = c.id_categoria`
  );
};

export const obtenerHabilidadesPorCategoria = async (idCategoria) => {
  const db = await obtenerConexion();

  return await db.getAllAsync(
    'SELECT * FROM habilidades WHERE id_categoria = ?',
    [idCategoria]
  );
};

export const eliminarHabilidad = async (id) => {
  const db = await obtenerConexion();

  return await db.runAsync(
    'DELETE FROM habilidades WHERE id_habilidad = ?',
    [id]
  );
};
