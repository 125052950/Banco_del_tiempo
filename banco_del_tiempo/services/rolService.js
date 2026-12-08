import * as rolRepo from '../repositories/rolRepository';

export const listarRoles = async () => {
  return await rolRepo.obtenerRoles();
};

export const registrarRol = async (nombre) => {
  if (!nombre?.trim()) {
    throw new Error('El nombre del rol es obligatorio.');
  }

  return await rolRepo.crearRol(nombre.trim());
};
