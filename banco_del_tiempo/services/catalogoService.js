import * as categoriaRepo from '../repositories/categoriaRepository';
import * as habilidadRepo from '../repositories/habilidadRepository';
import * as servicioRepo from '../repositories/servicioRepository';
import * as usuarioRepo from '../repositories/usuarioRepository';

// ---------- Categorías ----------
export const listarCategoriasActivas = async () => {
  return await categoriaRepo.obtenerCategoriasActivas();
};

const buscarCategoria = async (nombre) => {
  const cat = await categoriaRepo.obtenerCategoriaPorNombre(nombre);
  if (!cat) throw new Error('Selecciona una categoría válida.');
  return cat;
};

// ---------- Habilidades ----------

// Convierte la fila de la BD a la forma que ya usaban las pantallas de Habilidades
const aHabilidad = (h) => ({
  id: h.id_habilidad,
  name: h.nombre,
  category: h.categoria,
  level: h.nivel,
  modality: h.modalidad,
  experience: h.descripcion,
  status: h.estado,
  createdAt: h.fecha_registro,
  ownerName: h.propietario || 'Sin usuario',
  ownerCareer: 'Miembro de la comunidad',
  adminNote: h.nota_admin || '',
});

export const listarMisHabilidades = async (idUsuario) => {
  const filas = await habilidadRepo.obtenerHabilidadesDeUsuario(idUsuario);
  return filas.map(aHabilidad);
};

export const listarTodasHabilidades = async () => {
  const filas = await habilidadRepo.obtenerTodasHabilidades();
  return filas.map(aHabilidad);
};

// Alta o edición de una habilidad del participante (queda pendiente de validación)
export const guardarHabilidad = async (idUsuario, id, nombre, categoria, nivel, modalidad, descripcion) => {
  const cat = await buscarCategoria(categoria);
  const datos = { nombre, id_categoria: cat.id_categoria, nivel, modalidad, descripcion };
  if (id) {
    await habilidadRepo.actualizarHabilidadDeUsuario(id, idUsuario, datos);
  } else {
    await habilidadRepo.insertarHabilidad({ ...datos, id_usuario: idUsuario, estado: 'Pendiente' });
  }
};

// Alta o edición desde administración
export const guardarHabilidadAdmin = async (id, nombre, propietario, categoria, nivel, estado, descripcion, nota) => {
  const cat = await buscarCategoria(categoria);
  const usuario = await usuarioRepo.obtenerUsuarioPorNombre(propietario);
  if (!usuario) throw new Error('No existe un usuario con ese nombre.');

  const datos = {
    nombre,
    id_usuario: usuario.id_usuario,
    id_categoria: cat.id_categoria,
    nivel,
    estado,
    descripcion,
    nota_admin: nota,
  };
  if (id) {
    await habilidadRepo.actualizarHabilidadAdmin(id, datos);
  } else {
    await habilidadRepo.insertarHabilidad({ ...datos, modalidad: 'En línea' });
  }
};

export const cambiarEstadoHabilidad = async (id, estado, nota) => {
  await habilidadRepo.actualizarEstadoHabilidad(id, estado, nota);
};

// RN-12: no se elimina si tiene servicios asociados
export const eliminarHabilidad = async (id) => {
  const usados = await servicioRepo.contarServiciosDeHabilidad(id);
  if (usados > 0) {
    throw new Error('La habilidad tiene servicios publicados y no se puede eliminar.');
  }
  await habilidadRepo.eliminarHabilidad(id);
};

// ---------- Servicios ----------

// RF-03 / RF-03.1: servicios disponibles de otros participantes, búsqueda, filtro y orden
export const explorarServicios = async (idUsuario, texto, categoria, orden) => {
  const filtro = categoria && categoria !== 'Todos' ? categoria : null;
  return await servicioRepo.buscarServicios(idUsuario, texto.trim(), filtro, orden);
};

export const obtenerServicio = async (idServicio) => {
  return await servicioRepo.obtenerServicioDetalle(idServicio);
};

export const listarServiciosPorCategoria = async (idUsuario, categoria) => {
  return await servicioRepo.buscarServicios(idUsuario, '', categoria, null);
};

// RF-04.1: mis servicios con su estado y número de solicitudes
export const listarMisServicios = async (idUsuario) => {
  return await servicioRepo.obtenerServiciosDeUsuario(idUsuario);
};

// RF-04 / RN-11: publicar o modificar un servicio
export const guardarServicio = async (idUsuario, idServicio, titulo, categoria, descripcion, horas) => {
  const faltan = [];
  if (!titulo.trim()) faltan.push('nombre');
  if (!categoria) faltan.push('categoría');
  if (!descripcion.trim()) faltan.push('descripción');
  const duracion = parseFloat(horas);
  if (!(duracion > 0)) faltan.push('duración mayor a 0 horas');
  if (faltan.length) {
    throw new Error(`Revisa los campos: ${faltan.join(', ')}.`);
  }

  const cat = await buscarCategoria(categoria);
  const habilidad = await habilidadRepo.obtenerHabilidadDeUsuarioEnCategoria(idUsuario, cat.id_categoria);
  const datos = {
    id_usuario: idUsuario,
    id_habilidad: habilidad ? habilidad.id_habilidad : null,
    id_categoria: cat.id_categoria,
    titulo: titulo.trim(),
    descripcion: descripcion.trim(),
    horas_disponibles: duracion,
  };

  if (idServicio) {
    await servicioRepo.actualizarServicio(idServicio, datos);
    return 'Servicio actualizado.';
  }
  await servicioRepo.insertarServicio(datos);
  return 'Servicio publicado.';
};

// RF-04.2: pausar, reactivar o retirar
export const cambiarEstadoServicio = async (idServicio, estado) => {
  await servicioRepo.actualizarEstadoServicio(idServicio, estado);
};

// ---------- Favoritos (RF-06) ----------
export const listarFavoritos = async (idUsuario) => {
  return await servicioRepo.obtenerFavoritos(idUsuario);
};

export const idsFavoritos = async (idUsuario) => {
  return await servicioRepo.obtenerIdsFavoritos(idUsuario);
};

// Regresa true si quedó como favorito y false si se quitó
export const alternarFavorito = async (idUsuario, idServicio) => {
  const existe = await servicioRepo.obtenerFavorito(idUsuario, idServicio);
  if (existe) {
    await servicioRepo.quitarFavorito(existe.id_favorito);
    return false;
  }
  await servicioRepo.agregarFavorito(idUsuario, idServicio);
  return true;
};
