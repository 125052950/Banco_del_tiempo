import * as habilidadRepo from '../repositories/habilidadRepository';

export const listarHabilidades = async () => {
  return await habilidadRepo.obtenerHabilidades();
};

export const listarHabilidadesPorCategoria = async (idCategoria) => {
  return await habilidadRepo.obtenerHabilidadesPorCategoria(idCategoria);
};

export const guardarHabilidad = async (habilidad) => {
  if (!habilidad.nombre?.trim() || !habilidad.id_categoria) {
    throw new Error('Completa el nombre y la categoría.');
  }

  return await habilidadRepo.crearHabilidad(habilidad);
};
