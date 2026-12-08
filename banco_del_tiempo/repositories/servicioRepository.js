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

// ---------- Funciones que usan las pantallas ----------

const SELECT_SERVICIO = `
  SELECT s.*, c.nombre AS categoria, u.nombre AS oferente, u.estado AS estado_oferente,
    (SELECT ROUND(AVG(puntuacion), 1) FROM calificaciones WHERE id_usuario_receptor = s.id_usuario) AS promedio,
    (SELECT COUNT(*) FROM calificaciones WHERE id_usuario_receptor = s.id_usuario) AS total_resenas
  FROM servicios s
  INNER JOIN categorias c ON s.id_categoria = c.id_categoria
  INNER JOIN usuarios u ON s.id_usuario = u.id_usuario`;

const ORDENES = {
  'Mejor calificados': 'promedio DESC',
  'Más recientes': 's.fecha_publicacion DESC',
  'Menor duración': 's.horas_disponibles ASC',
};

// Servicios disponibles de otros participantes con búsqueda, categoría y orden
export const buscarServicios = async (idUsuario, texto, categoria, orden) => {
  const db = await obtenerConexion();
  const condiciones = [`s.estado = 'Disponible'`, `u.estado = 'Activo'`, 's.id_usuario <> ?'];
  const parametros = [idUsuario];
  if (texto) {
    condiciones.push('(s.titulo LIKE ? OR c.nombre LIKE ?)');
    parametros.push(`%${texto}%`, `%${texto}%`);
  }
  if (categoria) {
    condiciones.push('c.nombre = ?');
    parametros.push(categoria);
  }
  return await db.getAllAsync(
    `${SELECT_SERVICIO} WHERE ${condiciones.join(' AND ')} ORDER BY ${ORDENES[orden] || 's.id_servicio DESC'}`,
    parametros
  );
};

export const obtenerServicioDetalle = async (idServicio) => {
  const db = await obtenerConexion();
  return await db.getFirstAsync(`${SELECT_SERVICIO} WHERE s.id_servicio = ?`, [idServicio]);
};

export const obtenerServiciosDeUsuario = async (idUsuario) => {
  const db = await obtenerConexion();
  return await db.getAllAsync(
    `SELECT s.*, c.nombre AS categoria,
       (SELECT COUNT(*) FROM solicitudes WHERE id_servicio = s.id_servicio) AS solicitudes
     FROM servicios s INNER JOIN categorias c ON s.id_categoria = c.id_categoria
     WHERE s.id_usuario = ? ORDER BY s.id_servicio DESC`,
    [idUsuario]
  );
};

export const insertarServicio = async (s) => {
  const db = await obtenerConexion();
  await db.runAsync(
    `INSERT INTO servicios (id_usuario, id_habilidad, id_categoria, titulo, descripcion, horas_disponibles, estado, fecha_publicacion)
     VALUES (?, ?, ?, ?, ?, ?, 'Disponible', date('now', 'localtime'))`,
    [s.id_usuario, s.id_habilidad, s.id_categoria, s.titulo, s.descripcion, s.horas_disponibles]
  );
};

export const actualizarServicio = async (idServicio, s) => {
  const db = await obtenerConexion();
  await db.runAsync(
    `UPDATE servicios SET titulo = ?, id_categoria = ?, id_habilidad = ?, descripcion = ?, horas_disponibles = ?
     WHERE id_servicio = ? AND id_usuario = ?`,
    [s.titulo, s.id_categoria, s.id_habilidad, s.descripcion, s.horas_disponibles, idServicio, s.id_usuario]
  );
};

export const contarServiciosDeHabilidad = async (idHabilidad) => {
  const db = await obtenerConexion();
  const fila = await db.getFirstAsync('SELECT COUNT(*) AS total FROM servicios WHERE id_habilidad = ?', [idHabilidad]);
  return fila.total;
};

// ---------- Favoritos ----------
export const obtenerFavoritos = async (idUsuario) => {
  const db = await obtenerConexion();
  return await db.getAllAsync(
    `${SELECT_SERVICIO} INNER JOIN favoritos f ON f.id_servicio = s.id_servicio
     WHERE f.id_usuario = ? ORDER BY f.id_favorito DESC`,
    [idUsuario]
  );
};

export const obtenerIdsFavoritos = async (idUsuario) => {
  const db = await obtenerConexion();
  const filas = await db.getAllAsync('SELECT id_servicio FROM favoritos WHERE id_usuario = ?', [idUsuario]);
  return filas.map((f) => f.id_servicio);
};

export const obtenerFavorito = async (idUsuario, idServicio) => {
  const db = await obtenerConexion();
  return await db.getFirstAsync(
    'SELECT id_favorito FROM favoritos WHERE id_usuario = ? AND id_servicio = ?',
    [idUsuario, idServicio]
  );
};

export const agregarFavorito = async (idUsuario, idServicio) => {
  const db = await obtenerConexion();
  await db.runAsync(
    `INSERT INTO favoritos (id_usuario, id_servicio, fecha) VALUES (?, ?, date('now', 'localtime'))`,
    [idUsuario, idServicio]
  );
};

export const quitarFavorito = async (idFavorito) => {
  const db = await obtenerConexion();
  await db.runAsync('DELETE FROM favoritos WHERE id_favorito = ?', [idFavorito]);
};
