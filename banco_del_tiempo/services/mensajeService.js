import * as mensajeRepo from '../repositories/mensajeRepository';

export const enviarMensaje = async (mensaje) => {
  if (
    !mensaje.id_usuario_emisor ||
    !mensaje.id_usuario_receptor ||
    !mensaje.mensaje?.trim()
  ) {
    throw new Error('El mensaje no puede estar vacío.');
  }

  return await mensajeRepo.enviarMensaje({
    ...mensaje,
    fecha_envio: new Date().toISOString()
  });
};

export const consultarConversacion = async (usuario1, usuario2) => {
  return await mensajeRepo.obtenerConversacion(usuario1, usuario2);
};
