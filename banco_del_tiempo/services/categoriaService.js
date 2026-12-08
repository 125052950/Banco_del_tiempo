import * as categoriaRepo from '../repositories/categoriaRepository';

export const listarCategorias = async () => {
  return await categoriaRepo.obtenerCategorias();
};

export const guardarCategoria = async (categoria) => {
  if (!categoria.nombre?.trim()) {
    throw new Error('Escribe el nombre de la categoría.');
  }

  return await categoriaRepo.crearCategoria(categoria);
};

export const borrarCategoria = async (id) => {
  return await categoriaRepo.eliminarCategoria(id);
};
