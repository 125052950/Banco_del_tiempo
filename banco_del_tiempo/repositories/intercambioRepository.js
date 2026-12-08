import { obtenerConexion } from '../database/database';

export const crearIntercambio = async (intercambio) => {
  const db = await obtenerConexion();

  const resultado = await db.runAsync(
    `INSERT INTO intercambios
     (id_solicitud, horas, creditos_generados, fecha_intercambio)
     VALUES (?, ?, ?, ?)`,
    [
      intercambio.id_solicitud,
      intercambio.horas,
      intercambio.creditos_generados,
      intercambio.fecha_intercambio
    ]
  );

  return resultado.lastInsertRowId;
};

export const obtenerIntercambios = async () => {
  const db = await obtenerConexion();
  return await db.getAllAsync('SELECT * FROM intercambios');
};

export const obtenerIntercambioPorSolicitud = async (idSolicitud) => {
  const db = await obtenerConexion();

  return await db.getFirstAsync(
    'SELECT * FROM intercambios WHERE id_solicitud = ?',
    [idSolicitud]
  );
};
