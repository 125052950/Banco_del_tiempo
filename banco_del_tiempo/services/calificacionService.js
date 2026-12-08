import * as calificacionRepo from '../repositories/calificacionRepository';

export const calificarUsuario = async (calificacion) => {
  if (
    !calificacion.id_intercambio ||
    !calificacion.id_usuario_emisor ||
    !calificacion.id_usuario_receptor ||
    calificacion.puntuacion < 1 ||
    calificacion.puntuacion > 5
  ) {
    throw new Error('La calificación debe estar entre 1 y 5.');
  }

  return await calificacionRepo.crearCalificacion({
    ...calificacion,
    fecha: new Date().toISOString()
  });
};

export const listarCalificaciones = async (idUsuario) => {
  return await calificacionRepo.obtenerCalificacionesPorUsuario(idUsuario);
};
