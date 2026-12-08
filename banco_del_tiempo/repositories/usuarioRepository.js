import { obtenerConexion } from '../database/database';

export const crearUsuario = async (usuario) => {
  const db = await obtenerConexion();

  const resultado = await db.runAsync(
    `INSERT INTO usuarios
    (id_rol, nombre, correo, contrasena, telefono, fecha_registro, creditos)
    VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      usuario.id_rol,
      usuario.nombre,
      usuario.correo,
      usuario.contrasena,
      usuario.telefono,
      usuario.fecha_registro,
      usuario.creditos ?? 0
    ]
  );

  return resultado.lastInsertRowId;
};

export const obtenerUsuarios = async () => {
  const db = await obtenerConexion();
  return await db.getAllAsync('SELECT * FROM usuarios');
};

export const obtenerUsuarioPorId = async (id) => {
  const db = await obtenerConexion();

  return await db.getFirstAsync(
    'SELECT * FROM usuarios WHERE id_usuario = ?',
    [id]
  );
};

export const obtenerUsuarioPorCorreo = async (correo) => {
  const db = await obtenerConexion();

  return await db.getFirstAsync(
    'SELECT * FROM usuarios WHERE correo = ?',
    [correo]
  );
};

export const actualizarUsuario = async (id, usuario) => {
  const db = await obtenerConexion();

  return await db.runAsync(
    `UPDATE usuarios
     SET nombre = ?, correo = ?, telefono = ?
     WHERE id_usuario = ?`,
    [usuario.nombre, usuario.correo, usuario.telefono, id]
  );
};

export const eliminarUsuario = async (id) => {
  const db = await obtenerConexion();

  return await db.runAsync(
    'DELETE FROM usuarios WHERE id_usuario = ?',
    [id]
  );
};

// ---------- Funciones que usan las pantallas (services/usuarioService y adminService) ----------

export const contarUsuarios = async () => {
  const db = await obtenerConexion();
  const fila = await db.getFirstAsync('SELECT COUNT(*) AS total FROM usuarios');
  return fila.total;
};

export const registrarParticipante = async (idRol, nombre, correo, contrasena, telefono, creditos) => {
  const db = await obtenerConexion();
  await db.runAsync(
    `INSERT INTO usuarios (id_rol, nombre, correo, contrasena, telefono, fecha_registro, creditos)
     VALUES (?, ?, ?, ?, ?, date('now', 'localtime'), ?)`,
    [idRol, nombre, correo, contrasena, telefono, creditos]
  );
};

export const actualizarIntentos = async (idUsuario, intentos, bloqueadoHasta) => {
  const db = await obtenerConexion();
  await db.runAsync(
    'UPDATE usuarios SET intentos_fallidos = ?, bloqueado_hasta = ? WHERE id_usuario = ?',
    [intentos, bloqueadoHasta, idUsuario]
  );
};

// Saldo, rol y promedio de calificaciones del usuario
export const obtenerPerfil = async (idUsuario) => {
  const db = await obtenerConexion();
  return await db.getFirstAsync(
    `SELECT u.*, r.nombre_rol,
       (u.creditos - u.creditos_reservados) AS disponibles,
       (SELECT ROUND(AVG(puntuacion), 1) FROM calificaciones WHERE id_usuario_receptor = u.id_usuario) AS promedio,
       (SELECT COUNT(*) FROM calificaciones WHERE id_usuario_receptor = u.id_usuario) AS total_resenas
     FROM usuarios u INNER JOIN roles r ON u.id_rol = r.id_rol
     WHERE u.id_usuario = ?`,
    [idUsuario]
  );
};

export const obtenerOtroConCorreo = async (correo, idUsuario) => {
  const db = await obtenerConexion();
  return await db.getFirstAsync(
    'SELECT id_usuario FROM usuarios WHERE correo = ? AND id_usuario <> ?',
    [correo, idUsuario]
  );
};

export const cambiarContrasena = async (idUsuario, contrasena) => {
  const db = await obtenerConexion();
  await db.runAsync(
    'UPDATE usuarios SET contrasena = ?, intentos_fallidos = 0, bloqueado_hasta = NULL WHERE id_usuario = ?',
    [contrasena, idUsuario]
  );
};

export const obtenerDisponibles = async (idUsuario) => {
  const db = await obtenerConexion();
  const fila = await db.getFirstAsync(
    'SELECT creditos - creditos_reservados AS disponibles FROM usuarios WHERE id_usuario = ?',
    [idUsuario]
  );
  return fila.disponibles;
};

export const obtenerAdministrador = async () => {
  const db = await obtenerConexion();
  return await db.getFirstAsync('SELECT id_usuario FROM usuarios WHERE id_rol = 1 LIMIT 1');
};

export const obtenerUsuarioPorNombre = async (nombre) => {
  const db = await obtenerConexion();
  return await db.getFirstAsync('SELECT id_usuario FROM usuarios WHERE nombre = ?', [nombre]);
};

// Baja o cambio de estatus: el usuario y sus servicios cambian juntos
export const cambiarEstado = async (idUsuario, estado, motivo, estadoServicios, soloDisponibles) => {
  const db = await obtenerConexion();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'UPDATE usuarios SET estado = ?, motivo_estado = ? WHERE id_usuario = ?',
      [estado, motivo, idUsuario]
    );
    if (estadoServicios) {
      await db.runAsync(
        `UPDATE servicios SET estado = ? WHERE id_usuario = ?${soloDisponibles ? ` AND estado = 'Disponible'` : ''}`,
        [estadoServicios, idUsuario]
      );
    }
  });
};

export const listarParticipantes = async (texto, soloActivos) => {
  const db = await obtenerConexion();
  const condiciones = ['u.id_rol = 2'];
  const parametros = [];
  if (texto) {
    condiciones.push('(u.nombre LIKE ? OR u.correo LIKE ?)');
    parametros.push(`%${texto}%`, `%${texto}%`);
  }
  if (soloActivos) condiciones.push(`u.estado = 'Activo'`);
  return await db.getAllAsync(
    `SELECT u.*,
       (SELECT COUNT(*) FROM servicios WHERE id_usuario = u.id_usuario) AS publicados,
       (SELECT COUNT(*) FROM solicitudes WHERE id_solicitante = u.id_usuario) AS solicitados,
       (SELECT COUNT(*) FROM reportes_usuario WHERE id_reportado = u.id_usuario AND estado = 'Pendiente') AS reportes,
       (SELECT COUNT(*) FROM calificaciones WHERE id_usuario_receptor = u.id_usuario AND puntuacion <= 2) AS malas,
       (SELECT ROUND(AVG(puntuacion), 1) FROM calificaciones WHERE id_usuario_receptor = u.id_usuario) AS promedio,
       (SELECT COUNT(*) FROM intercambios i INNER JOIN solicitudes s ON i.id_solicitud = s.id_solicitud
          INNER JOIN servicios sv ON s.id_servicio = sv.id_servicio
          WHERE i.estado = 'Completado' AND (s.id_solicitante = u.id_usuario OR sv.id_usuario = u.id_usuario)) AS intercambios
     FROM usuarios u WHERE ${condiciones.join(' AND ')} ORDER BY u.nombre`,
    parametros
  );
};
