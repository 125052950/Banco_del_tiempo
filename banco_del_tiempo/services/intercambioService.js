import * as intercambioRepo from '../repositories/intercambioRepository';
import * as solicitudRepo from '../repositories/solicitudRepository';
import * as servicioRepo from '../repositories/servicioRepository';
import * as usuarioRepo from '../repositories/usuarioRepository';
import * as calificacionRepo from '../repositories/calificacionRepository';
import * as mensajeRepo from '../repositories/mensajeRepository';
import * as reporteRepo from '../repositories/reporteUsuarioRepository';

// RF-05: solicitar un servicio (RN-02 y RN-03)
export const solicitarServicio = async (idUsuario, idServicio, horas) => {
  if (!idServicio) {
    throw new Error('Selecciona el servicio que quieres solicitar.');
  }
  const servicio = await servicioRepo.obtenerServicioPorId(idServicio);
  if (!servicio || servicio.estado !== 'Disponible') {
    throw new Error('El servicio ya no está disponible.');
  }
  if (servicio.id_usuario === idUsuario) {
    throw new Error('No puedes solicitar tus propios servicios.');
  }
  if (horas > servicio.horas_disponibles) {
    throw new Error(`El servicio solo ofrece ${servicio.horas_disponibles} horas.`);
  }
  const saldo = await usuarioRepo.obtenerDisponibles(idUsuario);
  if (saldo < horas) {
    throw new Error(`Créditos insuficientes: te faltan ${(horas - saldo).toFixed(1)} créditos.`);
  }
  await solicitudRepo.insertarSolicitud(idServicio, idUsuario, horas);
  return 'Solicitud enviada. El oferente debe aceptarla.';
};

// RF-07.1: historial del usuario como prestador y como solicitante
export const listarComoPrestador = async (idUsuario) => {
  await solicitudRepo.expirarSolicitudes();
  return await solicitudRepo.obtenerComoPrestador(idUsuario);
};

export const listarComoSolicitante = async (idUsuario) => {
  await solicitudRepo.expirarSolicitudes();
  return await solicitudRepo.obtenerComoSolicitante(idUsuario);
};

// RF-05.1 / RN-04 / RN-05: el oferente acepta (reserva créditos y crea el intercambio)
export const aceptarSolicitud = async (idSolicitud) => {
  const sol = await solicitudRepo.obtenerSolicitudPorId(idSolicitud);
  if (sol.estado !== 'Pendiente') {
    throw new Error(`La solicitud está ${sol.estado.toLowerCase()}.`);
  }
  const saldo = await usuarioRepo.obtenerDisponibles(sol.id_solicitante);
  if (saldo < sol.horas) {
    throw new Error('El solicitante ya no tiene créditos suficientes.');
  }
  await intercambioRepo.aceptarSolicitud(sol);
  return 'Solicitud aceptada. El intercambio está en proceso.';
};

export const rechazarSolicitud = async (idSolicitud) => {
  await solicitudRepo.actualizarEstadoPendiente(idSolicitud, 'Rechazada');
  return 'Solicitud rechazada.';
};

export const cancelarSolicitud = async (idSolicitud) => {
  await solicitudRepo.actualizarEstadoPendiente(idSolicitud, 'Cancelada');
  return 'Solicitud cancelada.';
};

// RF-05.2 / RN-01 / RN-06 / RN-08: los créditos se transfieren cuando ambos confirman
export const confirmarIntercambio = async (idIntercambio, idUsuario) => {
  const datos = await intercambioRepo.obtenerIntercambioDetalle(idIntercambio);
  if (datos.estado !== 'En proceso') {
    throw new Error(`El intercambio ya está ${datos.estado.toLowerCase()}.`);
  }
  const campo = idUsuario === datos.id_oferente ? 'confirma_oferente' : 'confirma_solicitante';
  const oferente = campo === 'confirma_oferente' ? 1 : datos.confirma_oferente;
  const solicitante = campo === 'confirma_solicitante' ? 1 : datos.confirma_solicitante;

  if (!(oferente && solicitante)) {
    await intercambioRepo.marcarConfirmacion(idIntercambio, campo);
    return 'Confirmación registrada. Falta que la otra persona confirme.';
  }

  const pagador = await usuarioRepo.obtenerUsuarioPorId(datos.id_solicitante);
  if (pagador.creditos - datos.creditos_generados < 0) {
    throw new Error('El movimiento dejaría el saldo en negativo y fue rechazado.');
  }

  await intercambioRepo.completarIntercambio(datos);
  return 'Intercambio completado. Los créditos fueron transferidos.';
};

// RN-07: cancelar mientras no esté completado y liberar los créditos reservados
export const cancelarIntercambio = async (idIntercambio) => {
  const datos = await intercambioRepo.obtenerIntercambioDetalle(idIntercambio);
  if (datos.estado === 'Completado') {
    throw new Error('Un intercambio completado ya no se puede cancelar.');
  }
  if (datos.estado === 'Cancelado') {
    throw new Error('El intercambio ya estaba cancelado.');
  }
  await intercambioRepo.cancelarIntercambio(datos);
  return 'Intercambio cancelado. Los créditos reservados se liberaron.';
};

// ---------- Calificaciones (RF-10, RN-14) ----------
export const intercambiosPorCalificar = async (idUsuario) => {
  return await intercambioRepo.obtenerPorCalificar(idUsuario);
};

export const calificar = async (idUsuario, idIntercambio, idReceptor, puntuacion, comentario) => {
  const inter = await intercambioRepo.obtenerIntercambioDetalle(idIntercambio);
  if (!inter || inter.estado !== 'Completado') {
    throw new Error('Solo se pueden calificar intercambios completados.');
  }
  const previa = await calificacionRepo.obtenerCalificacionDeEmisor(idIntercambio, idUsuario);
  if (previa) {
    throw new Error('Ya calificaste este intercambio.');
  }
  if (puntuacion < 1 || puntuacion > 5) {
    throw new Error('La calificación debe ser de 1 a 5.');
  }
  await calificacionRepo.insertarCalificacion(idIntercambio, idUsuario, idReceptor, puntuacion, comentario.trim());
  return 'Valoración publicada.';
};

export const listarResenas = async (idUsuario, tipo) => {
  return await calificacionRepo.obtenerResenas(idUsuario, tipo === 'recibidas');
};

export const resenasDeUsuario = async (idUsuario) => listarResenas(idUsuario, 'recibidas');

// Comentarios sobre la aplicación: se envían como mensaje al administrador
export const enviarComentarioApp = async (idUsuario, texto) => {
  if (!texto.trim()) throw new Error('Escribe tu comentario.');
  const admin = await usuarioRepo.obtenerAdministrador();
  await mensajeRepo.insertarMensaje(idUsuario, admin.id_usuario, texto.trim());
  return 'Gracias, tu comentario fue enviado.';
};

// RF-10.2: reportar una reseña o comportamiento
export const reportarUsuario = async (idReportante, idReportado, motivo) => {
  await reporteRepo.insertarReporte(idReportante, idReportado, motivo);
  return 'Reporte enviado al administrador.';
};

// Función agregada por el equipo (rama Service y Repositories):
// registra el intercambio y los movimientos de créditos en un solo paso.
export const finalizarIntercambio = async (datos) => {
  const horas = Number(datos.horas);

  if (!datos.id_solicitud || !Number.isFinite(horas) || horas <= 0) {
    throw new Error('Datos de intercambio incorrectos.');
  }

  const solicitud = await solicitudRepo.obtenerSolicitudPorId(datos.id_solicitud);
  if (!solicitud || solicitud.estado !== 'Aceptada') {
    throw new Error('La solicitud debe estar aceptada.');
  }

  const existente = await intercambioRepo.obtenerIntercambioPorSolicitud(datos.id_solicitud);
  if (existente) {
    throw new Error('Esta solicitud ya tiene un intercambio.');
  }

  const servicio = await servicioRepo.obtenerServicioPorId(solicitud.id_servicio);
  if (!servicio || servicio.horas_disponibles < horas) {
    throw new Error('No hay suficientes horas disponibles.');
  }

  // 1 hora = 1 crédito
  await intercambioRepo.registrarIntercambioDirecto(solicitud, servicio, horas, new Date().toISOString());
  return { horas, creditos: horas };
};
