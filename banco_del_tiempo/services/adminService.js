import * as usuarioRepo from '../repositories/usuarioRepository';
import * as categoriaRepo from '../repositories/categoriaRepository';
import * as normaRepo from '../repositories/normaRepository';
import * as reporteRepo from '../repositories/reporteUsuarioRepository';
import * as intercambioRepo from '../repositories/intercambioRepository';
import * as estadisticaRepo from '../repositories/estadisticaRepository';
import { validarContrasena } from './usuarioService';

// Fecha (AAAA-MM-DD) desde la que empieza el periodo elegido
export const inicioPeriodo = (periodo) => {
  const d = new Date();
  if (periodo === 'Hoy') {
    // hoy
  } else if (periodo === 'Esta Semana' || periodo === 'Semana') {
    d.setDate(d.getDate() - 6);
  } else if (periodo === 'Este Mes' || periodo === 'Mes') {
    d.setDate(1);
  } else if (periodo === 'Cuatrimestre') {
    d.setMonth(d.getMonth() - 4);
  } else {
    d.setFullYear(d.getFullYear() - 1);
  }
  return formatoFecha(d);
};

export const formatoFecha = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// ---------- Dashboard (RF-11, RF-11.2) ----------
export const obtenerIndicadores = async (periodo) => {
  const datos = await estadisticaRepo.obtenerIndicadores(inicioPeriodo(periodo));
  const totalCerrados = datos.completados + datos.cancelados;
  return {
    ...datos,
    tasa: totalCerrados ? Math.round((datos.completados / totalCerrados) * 1000) / 10 : 100,
    actividad: await estadisticaRepo.obtenerActividadReciente(),
  };
};

// ---------- Usuarios (RF-12) ----------
export const listarUsuariosAdmin = async (texto, filtro) => {
  const filas = await usuarioRepo.listarParticipantes(texto.trim(), filtro === 'activos');
  return filtro === 'reportes' ? filas.filter((u) => u.reportes > 0 || u.malas > 0) : filas;
};

// RF-12.2 / RN-13: cambiar estatus con motivo
export const cambiarEstadoUsuario = async (idUsuario, estado, motivo) => {
  if (estado !== 'Activo' && !motivo.trim()) {
    throw new Error('Escribe el motivo del cambio de estatus.');
  }
  if (estado !== 'Activo') {
    const enProceso = await intercambioRepo.contarEnProceso(idUsuario);
    if (enProceso > 0) {
      throw new Error(`El usuario tiene ${enProceso} intercambio(s) en proceso; no se puede ${estado === 'Suspendido' ? 'suspender' : 'desactivar'}.`);
    }
  }
  await usuarioRepo.cambiarEstado(idUsuario, estado, motivo.trim() || null, estado !== 'Activo' ? 'Pausado' : null, true);
  return `Usuario marcado como ${estado.toLowerCase()}.`;
};

// Restablecer contraseña: el administrador le asigna una contraseña nueva
// al usuario que la olvidó y se la comunica.
export const asignarContrasena = async (idUsuario, nueva) => {
  const error = validarContrasena(nueva);
  if (error) {
    throw new Error(error);
  }
  await usuarioRepo.cambiarContrasena(idUsuario, nueva);
  return 'Contraseña asignada. Compártela con el usuario para que pueda ingresar.';
};

// ---------- Categorías (RF-13) ----------
export const listarCategoriasAdmin = async (texto) => {
  return await categoriaRepo.obtenerCategoriasConUso(texto.trim());
};

export const guardarCategoria = async (id, nombre, descripcion) => {
  if (!nombre.trim()) throw new Error('El nombre de la categoría es obligatorio.');
  const repetida = await categoriaRepo.buscarNombreRepetido(nombre.trim(), id);
  if (repetida) throw new Error('Ya existe una categoría con ese nombre.');

  const datos = { nombre: nombre.trim(), descripcion: descripcion.trim() };
  if (id) {
    await categoriaRepo.actualizarCategoria(id, datos);
    return 'Categoría actualizada.';
  }
  await categoriaRepo.crearCategoria(datos);
  return 'Categoría creada.';
};

export const cambiarEstadoCategoria = async (id, estado) => {
  await categoriaRepo.actualizarEstadoCategoria(id, estado);
  return `Categoría ${estado.toLowerCase()}.`;
};

// RN-12: no se elimina una categoría con habilidades o servicios
export const eliminarCategoria = async (id) => {
  const uso = await categoriaRepo.contarUsoCategoria(id);
  if (uso > 0) {
    throw new Error('La categoría tiene habilidades o servicios. No se puede eliminar; desactívala.');
  }
  await categoriaRepo.eliminarCategoria(id);
  return 'Categoría eliminada.';
};

// ---------- Normas y estatus (RF-16) ----------
export const listarNormas = async () => {
  return await normaRepo.obtenerNormas();
};

export const guardarNorma = async (id, titulo, descripcion) => {
  if (!titulo.trim() || !descripcion.trim()) throw new Error('Título y descripción son obligatorios.');
  if (id) {
    await normaRepo.actualizarNorma(id, titulo.trim(), descripcion.trim());
  } else {
    await normaRepo.insertarNorma(titulo.trim(), descripcion.trim());
  }
  return 'Norma guardada.';
};

export const resumenEstatus = async () => {
  const tablas = [
    ['Cuentas', 'usuarios'],
    ['Servicios', 'servicios'],
    ['Solicitudes', 'solicitudes'],
    ['Intercambios', 'intercambios'],
  ];
  const resultado = [];
  for (const [titulo, tabla] of tablas) {
    resultado.push({ titulo, estados: await estadisticaRepo.contarPorEstado(tabla) });
  }
  return resultado;
};

export const listarReportesUsuarios = async (texto) => {
  return await reporteRepo.obtenerReportesPendientes(texto.trim());
};

export const atenderReporte = async (idReporte) => {
  await reporteRepo.marcarAtendido(idReporte);
};

// ---------- Reportes (RF-14) ----------
export const generarReporte = async (tipo, desde, hasta) => {
  if (tipo === 'balance') return await estadisticaRepo.reporteBalance(desde, hasta);
  // RF-14.2: participantes más activos del periodo
  if (tipo === 'actividad') return await estadisticaRepo.reporteActividad(desde, hasta);
  return await estadisticaRepo.reporteCategorias(desde, hasta);
};

// Convierte el resultado a CSV para exportarlo (RF-14.1)
export const aCSV = (filas) => {
  if (!filas.length) return 'Sin datos';
  const columnas = Object.keys(filas[0]);
  return [columnas.join(','), ...filas.map((f) => columnas.map((c) => f[c] ?? '').join(','))].join('\n');
};

// ---------- Gráficas (RF-15) ----------
export const datosGraficas = async (periodo) => {
  const desde = inicioPeriodo(periodo);
  const ofrecidas = await estadisticaRepo.horasOfrecidas(desde);
  const solicitadas = await estadisticaRepo.horasSolicitadas(desde);

  // Se agrupa en barras: días (semana), semanas (mes) o meses (cuatrimestre/año)
  const grupos = [];
  const hoy = new Date();
  if (periodo === 'Semana') {
    const dias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(hoy);
      d.setDate(hoy.getDate() - i);
      const f = formatoFecha(d);
      grupos.push({ day: dias[d.getDay()], prueba: (x) => x === f });
    }
  } else if (periodo === 'Mes') {
    for (let s = 0; s < 5; s++) {
      grupos.push({ day: `S${s + 1}`, prueba: (x) => Math.floor((parseInt(x.slice(8, 10), 10) - 1) / 7) === s });
    }
  } else {
    const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const total = periodo === 'Cuatrimestre' ? 4 : 12;
    for (let i = total - 1; i >= 0; i--) {
      const d = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
      const clave = formatoFecha(d).slice(0, 7);
      grupos.push({ day: meses[d.getMonth()], prueba: (x) => x.slice(0, 7) === clave });
    }
  }
  const suma = (lista, prueba) => lista.filter((r) => r.fecha && prueba(r.fecha)).reduce((t, r) => t + r.horas, 0);
  const barras = grupos.map((g) => ({ day: g.day, offered: suma(ofrecidas, g.prueba), requested: suma(solicitadas, g.prueba) }));

  const top = await estadisticaRepo.categoriasMasSolicitadas(desde);
  return { barras, top };
};
