import { obtenerConexion } from '../database/database';

export const crearIntercambio = async (intercambio) => {
  const db = await obtenerConexion();

  const resultado = await db.runAsync(
    `INSERT INTO intercambios
     (id_solicitud, horas, creditos_generados, fecha_intercambio)
     VALUES (?, ?, ?, ?)`,
    [
      intercambio.id_solicitud,
      intercambio.horas,
      intercambio.creditos_generados,
      intercambio.fecha_intercambio
    ]
  );

  return resultado.lastInsertRowId;
};

export const obtenerIntercambios = async () => {
  const db = await obtenerConexion();
  return await db.getAllAsync('SELECT * FROM intercambios');
};

export const obtenerIntercambioPorSolicitud = async (idSolicitud) => {
  const db = await obtenerConexion();

  return await db.getFirstAsync(
    'SELECT * FROM intercambios WHERE id_solicitud = ?',
    [idSolicitud]
  );
};

// ---------- Funciones que usan las pantallas ----------

// Intercambio con el solicitante, el oferente y el título del servicio
export const obtenerIntercambioDetalle = async (idIntercambio) => {
  const db = await obtenerConexion();
  return await db.getFirstAsync(
    `SELECT i.*, s.id_solicitante, sv.id_usuario AS id_oferente, sv.titulo
     FROM intercambios i
     INNER JOIN solicitudes s ON i.id_solicitud = s.id_solicitud
     INNER JOIN servicios sv ON s.id_servicio = sv.id_servicio
     WHERE i.id_intercambio = ?`,
    [idIntercambio]
  );
};

export const contarEnProceso = async (idUsuario) => {
  const db = await obtenerConexion();
  const fila = await db.getFirstAsync(
    `SELECT COUNT(*) AS total
     FROM intercambios i
     INNER JOIN solicitudes s ON i.id_solicitud = s.id_solicitud
     INNER JOIN servicios sv ON s.id_servicio = sv.id_servicio
     WHERE i.estado = 'En proceso' AND (s.id_solicitante = ? OR sv.id_usuario = ?)`,
    [idUsuario, idUsuario]
  );
  return fila.total;
};

// RN-05: aceptar = reservar créditos + solicitud aceptada + intercambio en proceso
export const aceptarSolicitud = async (sol) => {
  const db = await obtenerConexion();
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE usuarios SET creditos_reservados = creditos_reservados + ? WHERE id_usuario = ?', [sol.horas, sol.id_solicitante]);
    await db.runAsync(`UPDATE solicitudes SET estado = 'Aceptada' WHERE id_solicitud = ?`, [sol.id_solicitud]);
    await db.runAsync(
      `INSERT INTO intercambios (id_solicitud, horas, creditos_generados, estado) VALUES (?, ?, ?, 'En proceso')`,
      [sol.id_solicitud, sol.horas, sol.horas]
    );
  });
};

export const marcarConfirmacion = async (idIntercambio, campo) => {
  const db = await obtenerConexion();
  const columna = campo === 'confirma_oferente' ? 'confirma_oferente' : 'confirma_solicitante';
  await db.runAsync(`UPDATE intercambios SET ${columna} = 1 WHERE id_intercambio = ?`, [idIntercambio]);
};

// RNF-03: la transferencia de créditos se guarda completa o no se guarda
export const completarIntercambio = async (datos) => {
  const db = await obtenerConexion();
  const creditos = datos.creditos_generados;
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE usuarios SET creditos = creditos - ?, creditos_reservados = MAX(creditos_reservados - ?, 0) WHERE id_usuario = ?`,
      [creditos, creditos, datos.id_solicitante]
    );
    await db.runAsync('UPDATE usuarios SET creditos = creditos + ? WHERE id_usuario = ?', [creditos, datos.id_oferente]);
    await db.runAsync(
      `UPDATE intercambios SET confirma_oferente = 1, confirma_solicitante = 1, estado = 'Completado', fecha_intercambio = date('now', 'localtime')
       WHERE id_intercambio = ?`,
      [datos.id_intercambio]
    );
    await db.runAsync(`UPDATE solicitudes SET estado = 'Completada' WHERE id_solicitud = ?`, [datos.id_solicitud]);
    await db.runAsync(
      `INSERT INTO historial_creditos (id_usuario, tipo_movimiento, cantidad_creditos, descripcion, fecha)
       VALUES (?, 'Egreso', ?, ?, date('now', 'localtime')), (?, 'Ingreso', ?, ?, date('now', 'localtime'))`,
      [datos.id_solicitante, creditos, `Solicitud de ${datos.titulo}`, datos.id_oferente, creditos, `Servicio de ${datos.titulo}`]
    );
  });
};

// RN-07: cancelar y liberar los créditos reservados
export const cancelarIntercambio = async (datos) => {
  const db = await obtenerConexion();
  await db.withTransactionAsync(async () => {
    await db.runAsync(`UPDATE intercambios SET estado = 'Cancelado' WHERE id_intercambio = ?`, [datos.id_intercambio]);
    await db.runAsync(`UPDATE solicitudes SET estado = 'Cancelada' WHERE id_solicitud = ?`, [datos.id_solicitud]);
    await db.runAsync(
      'UPDATE usuarios SET creditos_reservados = MAX(creditos_reservados - ?, 0) WHERE id_usuario = ?',
      [datos.horas, datos.id_solicitante]
    );
  });
};

// Intercambios completados que el usuario todavía no califica
export const obtenerPorCalificar = async (idUsuario) => {
  const db = await obtenerConexion();
  return await db.getAllAsync(
    `SELECT i.id_intercambio, sv.titulo, i.horas,
       CASE WHEN s.id_solicitante = ? THEN sv.id_usuario ELSE s.id_solicitante END AS id_receptor,
       CASE WHEN s.id_solicitante = ? THEN ofe.nombre ELSE sol.nombre END AS receptor
     FROM intercambios i
     INNER JOIN solicitudes s ON i.id_solicitud = s.id_solicitud
     INNER JOIN servicios sv ON s.id_servicio = sv.id_servicio
     INNER JOIN usuarios sol ON s.id_solicitante = sol.id_usuario
     INNER JOIN usuarios ofe ON sv.id_usuario = ofe.id_usuario
     WHERE i.estado = 'Completado' AND (s.id_solicitante = ? OR sv.id_usuario = ?)
       AND NOT EXISTS (SELECT 1 FROM calificaciones c WHERE c.id_intercambio = i.id_intercambio AND c.id_usuario_emisor = ?)`,
    [idUsuario, idUsuario, idUsuario, idUsuario, idUsuario]
  );
};

// Usada por finalizarIntercambio (función del equipo)
export const registrarIntercambioDirecto = async (solicitud, servicio, horas, fecha) => {
  const db = await obtenerConexion();
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE usuarios SET creditos = creditos + ? WHERE id_usuario = ?', [horas, servicio.id_usuario]);
    await db.runAsync('UPDATE usuarios SET creditos = creditos - ? WHERE id_usuario = ?', [horas, solicitud.id_solicitante]);
    await db.runAsync('UPDATE servicios SET horas_disponibles = horas_disponibles - ? WHERE id_servicio = ?', [horas, servicio.id_servicio]);
    await db.runAsync(
      'INSERT INTO intercambios (id_solicitud, horas, creditos_generados, fecha_intercambio) VALUES (?, ?, ?, ?)',
      [solicitud.id_solicitud, horas, horas, fecha]
    );
    await db.runAsync(
      `INSERT INTO historial_creditos (id_usuario, tipo_movimiento, cantidad_creditos, descripcion, fecha)
       VALUES (?, 'Ingreso', ?, ?, ?), (?, 'Gasto', ?, ?, ?)`,
      [servicio.id_usuario, horas, `Intercambio de ${horas} horas`, fecha,
        solicitud.id_solicitante, horas, `Intercambio de ${horas} horas`, fecha]
    );
  });
};
