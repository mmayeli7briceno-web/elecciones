const { pool } = require('../config/database');

// GET /api/sufragios/datos?dni=12345678
const obtenerDatosSufragio = async (req, res) => {
  try {
    const dni = String(req.query.dni || '').trim();

    if (!dni) {
      return res.status(400).json({ error: 'Ingrese un DNI para continuar.' });
    }

    const [trabajadores] = await pool.query(
      `SELECT idtra, dni, nombres, apellidos, tipocontrato
       FROM trabajadores
       WHERE dni = ?
       LIMIT 1`,
      [dni]
    );

    if (trabajadores.length === 0) {
      return res.status(404).json({ error: 'El DNI ingresado no está registrado.' });
    }

    const trabajador = trabajadores[0];

    const [procesos] = await pool.query(
      `SELECT idpro, nombre, estado
       FROM procesos
       ORDER BY idpro ASC`
    );

    const [candidatos] = await pool.query(
      `SELECT
         c.idcan,
         c.idpro,
         c.slogan,
         t.dni AS candidato_dni,
         CONCAT(t.nombres, ' ', t.apellidos) AS candidato_nombre
       FROM candidatos c
       INNER JOIN trabajadores t ON c.idtra = t.idtra
       ORDER BY c.idpro ASC, c.idcan ASC`
    );

    const [votosPrevios] = await pool.query(
      `SELECT idpro
       FROM sufragios
       WHERE idtra = ?`,
      [trabajador.idtra]
    );

    const procesosYaVotados = new Set(votosPrevios.map((v) => Number(v.idpro)));

    const candidatosPorProceso = new Map();
    candidatos.forEach((cand) => {
      const key = Number(cand.idpro);
      if (!candidatosPorProceso.has(key)) {
        candidatosPorProceso.set(key, []);
      }
      candidatosPorProceso.get(key).push({
        idcan: cand.idcan,
        nombre: cand.candidato_nombre,
        dni: cand.candidato_dni,
        slogan: cand.slogan
      });
    });

    const procesosFormateados = procesos.map((proc) => {
      const habilitado = Boolean(proc.estado);
      const yaSufrego = procesosYaVotados.has(Number(proc.idpro));
      return {
        idpro: proc.idpro,
        nombre: proc.nombre,
        estado: habilitado,
        yaSufrego,
        puedeSufragar: habilitado && !yaSufrego,
        candidatos: candidatosPorProceso.get(Number(proc.idpro)) || []
      };
    });

    res.json({
      trabajador: {
        idtra: trabajador.idtra,
        dni: trabajador.dni,
        nombreCompleto: `${trabajador.nombres} ${trabajador.apellidos}`,
        tipocontrato: trabajador.tipocontrato
      },
      procesos: procesosFormateados
    });
  } catch (error) {
    console.error('Error en obtenerDatosSufragio:', error);
    res.status(500).json({ error: error.message || 'Error al consultar datos de sufragio.' });
  }
};

// POST /api/sufragios
const registrarSufragio = async (req, res) => {
  const conexion = await pool.getConnection();
  try {
    const dni = String(req.body.dni || '').trim();
    const idpro = Number(req.body.idpro);
    const idcan = Number(req.body.idcan);

    if (!dni || !idpro || !idcan) {
      conexion.release();
      return res.status(400).json({ error: 'Faltan datos para registrar el sufragio.' });
    }

    await conexion.beginTransaction();

    const [trabajadores] = await conexion.query(
      `SELECT idtra, nombres, apellidos
       FROM trabajadores
       WHERE dni = ?
       LIMIT 1`,
      [dni]
    );

    if (trabajadores.length === 0) {
      await conexion.rollback();
      conexion.release();
      return res.status(404).json({ error: 'Trabajador no encontrado.' });
    }

    const trabajador = trabajadores[0];

    const [procesos] = await conexion.query(
      `SELECT idpro, nombre, estado
       FROM procesos
       WHERE idpro = ?
       LIMIT 1`,
      [idpro]
    );

    if (procesos.length === 0) {
      await conexion.rollback();
      conexion.release();
      return res.status(404).json({ error: 'Proceso no encontrado.' });
    }

    const proceso = procesos[0];
    if (!Boolean(proceso.estado)) {
      await conexion.rollback();
      conexion.release();
      return res.status(400).json({
        error: `El proceso "${proceso.nombre}" está INHABILITADO. No se puede sufragar.`
      });
    }

    const [candidatos] = await conexion.query(
      `SELECT c.idcan, CONCAT(t.nombres, ' ', t.apellidos) AS candidato_nombre
       FROM candidatos c
       INNER JOIN trabajadores t ON c.idtra = t.idtra
       WHERE c.idcan = ? AND c.idpro = ?
       LIMIT 1`,
      [idcan, idpro]
    );

    if (candidatos.length === 0) {
      await conexion.rollback();
      conexion.release();
      return res.status(400).json({ error: 'Candidato no válido para este proceso.' });
    }

    const [duplicado] = await conexion.query(
      `SELECT idsuf
       FROM sufragios
       WHERE idtra = ? AND idpro = ?
       LIMIT 1`,
      [trabajador.idtra, idpro]
    );

    if (duplicado.length > 0) {
      await conexion.rollback();
      conexion.release();
      return res.status(409).json({
        error: 'Ya sufragaste en este proceso.'
      });
    }

    const [insertResult] = await conexion.query(
      `INSERT INTO sufragios (idtra, idpro, idcan)
       VALUES (?, ?, ?)`,
      [trabajador.idtra, idpro, idcan]
    );

    await conexion.commit();
    conexion.release();

    res.status(201).json({
      mensaje: 'Sufragio registrado con éxito.',
      idsuf: insertResult.insertId,
      votante: `${trabajador.nombres} ${trabajador.apellidos}`,
      proceso: proceso.nombre,
      candidato: candidatos[0].candidato_nombre
    });
  } catch (error) {
    try {
      await conexion.rollback();
    } catch (_) {}
    conexion.release();
    console.error('Error en registrarSufragio:', error);
    res.status(500).json({ error: error.message || 'Error al registrar el sufragio.' });
  }
};

module.exports = {
  obtenerDatosSufragio,
  registrarSufragio
};