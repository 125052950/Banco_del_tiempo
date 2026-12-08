import { obtenerConexion } from '../database/database';

export const enviarMensaje = async (mensaje) => {
  const db = await obtenerConexion();

  const resultado = await db.runAsync(
    `INSERT INTO mensajes
     (id_usuario_emisor, id_usuario_receptor, mensaje, fecha_envio)
     VALUES (?, ?, ?, ?)`,
    [
      mensaje.id_usuario_emisor,
      mensaje.id_usuario_receptor,
      mensaje.mensaje,
      mensaje.fecha_envio
    ]
  );

  return resultado.lastInsertRowId;
};

export const obtenerConversacion = async (usuario1, usuario2) => {
  const db = await obtenerConexion();

  return await db.getAllAsync(
    `SELECT * FROM mensajes
     WHERE (id_usuario_emisor = ? AND id_usuario_receptor = ?)
        OR (id_usuario_emisor = ? AND id_usuario_receptor = ?)
     ORDER BY fecha_envio ASC`,
    [usuario1, usuario2, usuario2, usuario1]
  );
};

export const insertarMensaje = async (idEmisor, idReceptor, texto) => {
  const db = await obtenerConexion();
  await db.runAsync(
    `INSERT INTO mensajes (id_usuario_emisor, id_usuario_receptor, mensaje, fecha_envio)
     VALUES (?, ?, ?, datetime('now', 'localtime'))`,
    [idEmisor, idReceptor, texto]
  );
};
