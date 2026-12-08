import * as historialRepo from '../repositories/historialCreditoRepository';

export const consultarHistorial = async (idUsuario) => {
  if (!idUsuario) {
    throw new Error('Se necesita el usuario.');
  }

  return await historialRepo.obtenerHistorialPorUsuario(idUsuario);
};
