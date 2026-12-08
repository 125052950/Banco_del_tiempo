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

// ---------- Funciones que usan las pantallas ----------

export const obtenerCategoriasActivas = async () => {
  const db = await obtenerConexion();
  return await db.getAllAsync(`SELECT * FROM categorias WHERE estado = 'Activa' ORDER BY nombre`);
};

export const obtenerCategoriaPorNombre = async (nombre) => {
  const db = await obtenerConexion();
  return await db.getFirstAsync('SELECT id_categoria FROM categorias WHERE nombre = ?', [nombre]);
};

export const buscarNombreRepetido = async (nombre, idCategoria) => {
  const db = await obtenerConexion();
  return await db.getFirstAsync(
    'SELECT id_categoria FROM categorias WHERE LOWER(nombre) = LOWER(?) AND id_categoria <> ?',
    [nombre, idCategoria || 0]
  );
};

// Categorías con cuántos servicios, habilidades y usuarios tiene cada una
export const obtenerCategoriasConUso = async (texto) => {
  const db = await obtenerConexion();
  const categorias = await db.getAllAsync(
    `SELECT c.*,
       (SELECT COUNT(*) FROM servicios WHERE id_categoria = c.id_categoria) AS servicios,
       (SELECT COUNT(*) FROM habilidades WHERE id_categoria = c.id_categoria) AS habilidades,
       (SELECT COUNT(DISTINCT id_usuario) FROM servicios WHERE id_categoria = c.id_categoria) AS usuarios
     FROM categorias c WHERE c.nombre LIKE ? ORDER BY c.nombre`,
    [`%${texto}%`]
  );
  for (const cat of categorias) {
    const titulos = await db.getAllAsync(
      `SELECT titulo FROM servicios WHERE id_categoria = ? AND estado = 'Disponible' LIMIT 4`,
      [cat.id_categoria]
    );
    cat.titulos = titulos.map((t) => t.titulo);
  }
  return categorias;
};

export const contarUsoCategoria = async (id) => {
  const db = await obtenerConexion();
  const fila = await db.getFirstAsync(
    `SELECT (SELECT COUNT(*) FROM habilidades WHERE id_categoria = ?) + (SELECT COUNT(*) FROM servicios WHERE id_categoria = ?) AS total`,
    [id, id]
  );
  return fila.total;
};

export const actualizarEstadoCategoria = async (id, estado) => {
  const db = await obtenerConexion();
  await db.runAsync('UPDATE categorias SET estado = ? WHERE id_categoria = ?', [estado, id]);
};
