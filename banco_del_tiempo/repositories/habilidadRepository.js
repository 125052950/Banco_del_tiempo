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

// ---------- Funciones que usan las pantallas ----------

const SELECT_HABILIDAD = `
  SELECT h.*, c.nombre AS categoria, u.nombre AS propietario
  FROM habilidades h
  INNER JOIN categorias c ON h.id_categoria = c.id_categoria
  LEFT JOIN usuarios u ON h.id_usuario = u.id_usuario`;

export const obtenerHabilidadesDeUsuario = async (idUsuario) => {
  const db = await obtenerConexion();
  return await db.getAllAsync(`${SELECT_HABILIDAD} WHERE h.id_usuario = ? ORDER BY h.id_habilidad DESC`, [idUsuario]);
};

export const obtenerTodasHabilidades = async () => {
  const db = await obtenerConexion();
  return await db.getAllAsync(`${SELECT_HABILIDAD} ORDER BY h.id_habilidad DESC`);
};

// Alta de una habilidad con todos sus campos
export const insertarHabilidad = async (h) => {
  const db = await obtenerConexion();
  await db.runAsync(
    `INSERT INTO habilidades (id_categoria, id_usuario, nombre, descripcion, nivel, modalidad, estado, nota_admin, fecha_registro)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, date('now', 'localtime'))`,
    [h.id_categoria, h.id_usuario, h.nombre, h.descripcion, h.nivel, h.modalidad, h.estado, h.nota_admin ?? null]
  );
};

// Edición desde el participante (vuelve a quedar Pendiente)
export const actualizarHabilidadDeUsuario = async (id, idUsuario, h) => {
  const db = await obtenerConexion();
  await db.runAsync(
    `UPDATE habilidades SET nombre = ?, id_categoria = ?, nivel = ?, modalidad = ?, descripcion = ?, estado = 'Pendiente'
     WHERE id_habilidad = ? AND id_usuario = ?`,
    [h.nombre, h.id_categoria, h.nivel, h.modalidad, h.descripcion, id, idUsuario]
  );
};

// Edición desde administración
export const actualizarHabilidadAdmin = async (id, h) => {
  const db = await obtenerConexion();
  await db.runAsync(
    `UPDATE habilidades SET nombre = ?, id_usuario = ?, id_categoria = ?, nivel = ?, estado = ?, descripcion = ?, nota_admin = ?
     WHERE id_habilidad = ?`,
    [h.nombre, h.id_usuario, h.id_categoria, h.nivel, h.estado, h.descripcion, h.nota_admin, id]
  );
};

export const actualizarEstadoHabilidad = async (id, estado, nota) => {
  const db = await obtenerConexion();
  await db.runAsync('UPDATE habilidades SET estado = ?, nota_admin = ? WHERE id_habilidad = ?', [estado, nota, id]);
};

export const obtenerHabilidadDeUsuarioEnCategoria = async (idUsuario, idCategoria) => {
  const db = await obtenerConexion();
  return await db.getFirstAsync(
    'SELECT id_habilidad FROM habilidades WHERE id_usuario = ? AND id_categoria = ? LIMIT 1',
    [idUsuario, idCategoria]
  );
};
