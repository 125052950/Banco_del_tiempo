import { obtenerConexion } from '../database/database';

export const crearUsuario = async (usuario) => {
  const db = await obtenerConexion();

  const resultado = await db.runAsync(
    `INSERT INTO usuarios
    (id_rol, nombre, correo, contrasena, telefono, fecha_registro, creditos)
    VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      usuario.id_rol,
      usuario.nombre,
      usuario.correo,
      usuario.contrasena,
      usuario.telefono,
      usuario.fecha_registro,
      usuario.creditos ?? 0
    ]
  );

  return resultado.lastInsertRowId;
};

export const obtenerUsuarios = async () => {
  const db = await obtenerConexion();
  return await db.getAllAsync('SELECT * FROM usuarios');
};

export const obtenerUsuarioPorId = async (id) => {
  const db = await obtenerConexion();

  return await db.getFirstAsync(
    'SELECT * FROM usuarios WHERE id_usuario = ?',
    [id]
  );
};

export const obtenerUsuarioPorCorreo = async (correo) => {
  const db = await obtenerConexion();

  return await db.getFirstAsync(
    'SELECT * FROM usuarios WHERE correo = ?',
    [correo]
  );
};

export const actualizarUsuario = async (id, usuario) => {
  const db = await obtenerConexion();

  return await db.runAsync(
    `UPDATE usuarios
     SET nombre = ?, correo = ?, telefono = ?
     WHERE id_usuario = ?`,
    [usuario.nombre, usuario.correo, usuario.telefono, id]
  );
};

export const eliminarUsuario = async (id) => {
  const db = await obtenerConexion();

  return await db.runAsync(
    'DELETE FROM usuarios WHERE id_usuario = ?',
    [id]
  );
};
