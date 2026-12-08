import { obtenerConexion } from '../database/database';

export const crearCategoria = async (categoria) => {
  const db = await obtenerConexion();

  const resultado = await db.runAsync(
    'INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)',
    [categoria.nombre, categoria.descripcion]
  );

  return resultado.lastInsertRowId;
};

export const obtenerCategorias = async () => {
  const db = await obtenerConexion();
  return await db.getAllAsync('SELECT * FROM categorias');
};

export const actualizarCategoria = async (id, categoria) => {
  const db = await obtenerConexion();

  return await db.runAsync(
    'UPDATE categorias SET nombre = ?, descripcion = ? WHERE id_categoria = ?',
    [categoria.nombre, categoria.descripcion, id]
  );
};

export const eliminarCategoria = async (id) => {
  const db = await obtenerConexion();

  return await db.runAsync(
    'DELETE FROM categorias WHERE id_categoria = ?',
    [id]
  );
};
