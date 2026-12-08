import * as solicitudRepo from '../repositories/solicitudRepository';

export const solicitarServicio = async (solicitud) => {
  if (!solicitud.id_servicio || !solicitud.id_solicitante) {
    throw new Error('Faltan datos para generar la solicitud.');
  }

  return await solicitudRepo.crearSolicitud({
    ...solicitud,
    fecha_solicitud: new Date().toISOString(),
    estado: 'Pendiente'
  });
};

export const listarSolicitudes = async () => {
  return await solicitudRepo.obtenerSolicitudes();
};

export const responderSolicitud = async (id, estado) => {
  const estadosPermitidos = ['Aceptada', 'Rechazada'];

  if (!estadosPermitidos.includes(estado)) {
    throw new Error('Estado de solicitud no válido.');
  }

  return await solicitudRepo.actualizarEstadoSolicitud(id, estado);
};
