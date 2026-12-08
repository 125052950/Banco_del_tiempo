import * as usuarioRepo from '../repositories/usuarioRepository';
import * as intercambioRepo from '../repositories/intercambioRepository';

const MAX_INTENTOS = 5;
const CREDITOS_INICIALES = 5; // créditos de bienvenida para poder hacer el primer intercambio

// RN-09: formato de correo válido
const correoValido = (correo) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);

// RN-10: mínimo 8 caracteres y al menos un número
export const validarContrasena = (contrasena) => {
  const faltan = [];
  if (contrasena.length < 8) faltan.push('mínimo 8 caracteres');
  if (!/[0-9]/.test(contrasena)) faltan.push('al menos un número');
  return faltan.length ? `La contraseña necesita: ${faltan.join(', ')}.` : null;
};

// RF-01 / RF-01.2: inicio de sesión con correo y contraseña. Regresa el usuario.
export const iniciarSesion = async (correo, contrasena) => {
  if (!correo.trim() || !contrasena) {
    throw new Error('Ingresa tu correo y contraseña.');
  }

  const usuario = await usuarioRepo.obtenerUsuarioPorCorreo(correo.trim().toLowerCase());
  if (!usuario) {
    throw new Error('Correo o contraseña incorrectos.');
  }

  const ahora = new Date();
  if (usuario.bloqueado_hasta && new Date(usuario.bloqueado_hasta) > ahora) {
    throw new Error('Cuenta bloqueada por 5 intentos fallidos. Intenta en 15 minutos.');
  }

  if (usuario.contrasena !== contrasena) {
    const intentos = usuario.intentos_fallidos + 1;
    if (intentos >= MAX_INTENTOS) {
      const hasta = new Date(ahora.getTime() + 15 * 60 * 1000).toISOString();
      await usuarioRepo.actualizarIntentos(usuario.id_usuario, 0, hasta);
      throw new Error('Cuenta bloqueada por 5 intentos fallidos. Intenta en 15 minutos.');
    }
    await usuarioRepo.actualizarIntentos(usuario.id_usuario, intentos, usuario.bloqueado_hasta);
    throw new Error(`Correo o contraseña incorrectos. Intentos restantes: ${MAX_INTENTOS - intentos}.`);
  }

  if (usuario.estado !== 'Activo') {
    throw new Error(`Tu cuenta está ${usuario.estado.toLowerCase()}. ${usuario.motivo_estado || ''}`.trim());
  }

  await usuarioRepo.actualizarIntentos(usuario.id_usuario, 0, null);
  return usuario;
};

// RF-02 / RF-02.1: registro de participante
export const registrarUsuario = async (nombre, telefono, correo, contrasena, repetir) => {
  if (!nombre.trim() || !correo.trim() || !contrasena || !repetir) {
    throw new Error('Nombre, correo y contraseña son obligatorios.');
  }
  if (!correoValido(correo.trim())) {
    throw new Error('El correo no tiene un formato válido.');
  }
  const errorContrasena = validarContrasena(contrasena);
  if (errorContrasena) {
    throw new Error(errorContrasena);
  }
  if (contrasena !== repetir) {
    throw new Error('Las contraseñas no coinciden.');
  }

  const existe = await usuarioRepo.obtenerUsuarioPorCorreo(correo.trim().toLowerCase());
  if (existe) {
    throw new Error('Ese correo ya está registrado.');
  }

  // La primera cuenta que se registra es la del administrador; las demás son participantes
  const esAdmin = (await usuarioRepo.contarUsuarios()) === 0;
  await usuarioRepo.registrarParticipante(
    esAdmin ? 1 : 2,
    nombre.trim(),
    correo.trim().toLowerCase(),
    contrasena,
    telefono.trim(),
    esAdmin ? 0 : CREDITOS_INICIALES
  );
  return esAdmin
    ? 'Cuenta de administrador creada. Ingresa desde "Ingresar como administrador".'
    : 'Registro exitoso. Ya puedes iniciar sesión.';
};

// Datos actualizados del usuario (saldo, promedio de calificaciones)
export const obtenerUsuario = async (idUsuario) => {
  return await usuarioRepo.obtenerPerfil(idUsuario);
};

// RF-09.1: editar nombre, teléfono y correo
export const actualizarDatos = async (idUsuario, nombre, telefono, correo) => {
  if (!nombre.trim() || !correo.trim()) {
    throw new Error('Nombre y correo son obligatorios.');
  }
  if (!correoValido(correo.trim())) {
    throw new Error('El correo no tiene un formato válido.');
  }
  const otro = await usuarioRepo.obtenerOtroConCorreo(correo.trim().toLowerCase(), idUsuario);
  if (otro) {
    throw new Error('Ese correo ya pertenece a otra cuenta.');
  }
  await usuarioRepo.actualizarUsuario(idUsuario, {
    nombre: nombre.trim(),
    correo: correo.trim().toLowerCase(),
    telefono: telefono.trim(),
  });
  return 'Datos actualizados.';
};

// RF-09: cambiar contraseña
export const cambiarContrasena = async (idUsuario, actual, nueva) => {
  const usuario = await usuarioRepo.obtenerUsuarioPorId(idUsuario);
  if (usuario.contrasena !== actual) {
    throw new Error('La contraseña actual no es correcta.');
  }
  const error = validarContrasena(nueva);
  if (error) {
    throw new Error(error);
  }
  await usuarioRepo.cambiarContrasena(idUsuario, nueva);
  return 'Contraseña actualizada.';
};

// RF-09.2 / RN-13: baja de cuenta (solo se desactiva)
export const darDeBaja = async (idUsuario) => {
  const enProceso = await intercambioRepo.contarEnProceso(idUsuario);
  if (enProceso > 0) {
    throw new Error(`Tienes ${enProceso} intercambio(s) en proceso. Complétalos o cancélalos antes de darte de baja.`);
  }
  await usuarioRepo.cambiarEstado(idUsuario, 'Inactivo', 'Baja solicitada por el usuario', 'Retirado', false);
  return 'Tu cuenta fue desactivada.';
};
