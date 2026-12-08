import { obtenerConexion } from '../database/database';

export const crearRol = async (nombre) => {
  const db = await obtenerConexion();

  const resultado = await db.runAsync(
    'INSERT INTO roles (nombre_rol) VALUES (?)',
    [nombre]
  );

  return resultado.lastInsertRowId;
};

export const obtenerRoles = async () => {
  const db = await obtenerConexion();
  return await db.getAllAsync('SELECT * FROM roles');
};

export const obtenerRolPorId = async (id) => {
  const db = await obtenerConexion();

  return await db.getFirstAsync(
    'SELECT * FROM roles WHERE id_rol = ?',
    [id]
  );
};
