import * as servicioRepo from '../repositories/servicioRepository';

export const publicarServicio = async (servicio) => {
  if (
    !servicio.titulo?.trim() ||
    !servicio.descripcion?.trim() ||
    !servicio.id_usuario ||
    !servicio.id_habilidad ||
    !servicio.horas_disponibles
  ) {
    throw new Error('Completa todos los datos del servicio.');
  }

  if (servicio.horas_disponibles <= 0) {
    throw new Error('Las horas disponibles deben ser mayores a cero.');
  }

  return await servicioRepo.crearServicio(servicio);
};

export const listarServicios = async () => {
  return await servicioRepo.obtenerServicios();
};

export const consultarServicio = async (id) => {
  return await servicioRepo.obtenerServicioPorId(id);
};

export const cancelarServicio = async (id) => {
  return await servicioRepo.actualizarEstadoServicio(id, 'Cancelado');
};
