import * as usuarioRepo from '../repositories/usuarioRepository';

export const registrarUsuario = async (usuario) => {
  if (!usuario.nombre || !usuario.correo || !usuario.contrasena) {
    throw new Error('Completa los campos obligatorios.');
  }

  const existente = await usuarioRepo.obtenerUsuarioPorCorreo(usuario.correo);

  if (existente) {
    throw new Error('Este correo ya está registrado.');
  }

  return await usuarioRepo.crearUsuario({
    ...usuario,
    fecha_registro: new Date().toISOString(),
    creditos: 0
  });
};

export const iniciarSesion = async (correo, contrasena) => {
  const usuario = await usuarioRepo.obtenerUsuarioPorCorreo(correo);

  if (!usuario || usuario.contrasena !== contrasena) {
    throw new Error('Correo o contraseña incorrectos.');
  }

  return usuario;
};
