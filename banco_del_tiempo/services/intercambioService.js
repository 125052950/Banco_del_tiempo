import * as intercambioRepo from '../repositories/intercambioRepository';
import * as solicitudRepo from '../repositories/solicitudRepository';
import * as usuarioRepo from '../repositories/usuarioRepository';
import * as historialRepo from '../repositories/historialCreditoRepository';
import { obtenerConexion } from '../database/database';

export const finalizarIntercambio = async (datos) => {
  const horas = Number(datos.horas);

  if (!datos.id_solicitud || !Number.isFinite(horas) || horas <= 0) {
    throw new Error('Datos de intercambio incorrectos.');
  }

  const db = await obtenerConexion();
  const solicitud = await db.getFirstAsync(
    'SELECT * FROM solicitudes WHERE id_solicitud = ?',
    [datos.id_solicitud]
  );

  if (!solicitud || solicitud.estado !== 'Aceptada') {
    throw new Error('La solicitud debe estar aceptada.');
  }

  const existente = await intercambioRepo.obtenerIntercambioPorSolicitud(datos.id_solicitud);

  if (existente) {
    throw new Error('Esta solicitud ya tiene un intercambio.');
  }

  const servicio = await db.getFirstAsync(
    'SELECT * FROM servicios WHERE id_servicio = ?',
    [solicitud.id_servicio]
  );

  if (!servicio || servicio.horas_disponibles < horas) {
    throw new Error('No hay suficientes horas disponibles.');
  }

  const credito = horas; // 1 hora = 1 crédito
  const fecha = new Date().toISOString();

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'UPDATE usuarios SET creditos = creditos + ? WHERE id_usuario = ?',
      [credito, servicio.id_usuario]
    );

    await db.runAsync(
      'UPDATE usuarios SET creditos = creditos - ? WHERE id_usuario = ?',
      [credito, solicitud.id_solicitante]
    );

    await db.runAsync(
      'UPDATE servicios SET horas_disponibles = horas_disponibles - ? WHERE id_servicio = ?',
      [horas, servicio.id_servicio]
    );

    await intercambioRepo.crearIntercambio({
      id_solicitud: datos.id_solicitud,
      horas,
      creditos_generados: credito,
      fecha_intercambio: fecha
    });

    await historialRepo.registrarMovimiento({
      id_usuario: servicio.id_usuario,
      tipo_movimiento: 'Ingreso',
      cantidad_creditos: credito,
      descripcion: `Intercambio de ${horas} horas`,
      fecha
    });

    await historialRepo.registrarMovimiento({
      id_usuario: solicitud.id_solicitante,
      tipo_movimiento: 'Gasto',
      cantidad_creditos: credito,
      descripcion: `Intercambio de ${horas} horas`,
      fecha
    });
  });

  return { horas, creditos: credito };
};
