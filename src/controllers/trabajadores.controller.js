const { pool } = require('../config/database');

let columnaFechaCache = null;

async function obtenerColumnaFecha(conexion = pool) {
  if (columnaFechaCache !== null) return columnaFechaCache;

  const [columnas] = await conexion.query('SHOW COLUMNS FROM trabajadores');
  const nombres = columnas.map((c) => String(c.Field).toLowerCase());

  const candidatos = [
    'fechanacimiento',
    'fecha_nacimiento',
    'fechanac',
    'fecha_nac',
    'nacimiento',
    'f_nacimiento'
  ];

  const encontrada = candidatos.find((col) => nombres.includes(col));
  columnaFechaCache = encontrada || '';
  return columnaFechaCache;
}

const listarTrabajadores = async (req, res) => {
  try {
    const colFecha = await obtenerColumnaFecha();
    const selectFecha = colFecha ? `, \`${colFecha}\` AS fechanacimiento` : `, NULL AS fechanacimiento`;

    const [rows] = await pool.query(`
      SELECT
        idtra,
        dni,
        apellidos,
        nombres,
        genero${selectFecha},
        tipocontrato
      FROM trabajadores
      ORDER BY idtra ASC
    `);

    res.json(rows);
  } catch (error) {
    console.error('Error en listarTrabajadores:', error);
    res.status(500).json({ error: error.message || 'Error al listar los trabajadores.' });
  }
};

const crearTrabajador = async (req, res) => {
  try {
    const dni = String(req.body.dni || '').trim();
    const apellidos = String(req.body.apellidos || '').trim();
    const nombres = String(req.body.nombres || '').trim();
    const genero = String(req.body.genero || '').trim();
    const fechanacimiento = String(req.body.fechanacimiento || '').trim();
    const tipocontrato = String(req.body.tipocontrato || '')
      .trim()
      .toLowerCase();

    if (!dni || !apellidos || !nombres || !genero || !tipocontrato) {
      return res.status(400).json({
        error: 'Complete DNI, apellidos, nombres, género y tipo de contrato.'
      });
    }

    if (!['directo', 'tercero'].includes(tipocontrato)) {
      return res.status(400).json({
        error: 'El tipo de contrato debe ser "directo" o "tercero".'
      });
    }

    const [existente] = await pool.query(
      'SELECT idtra FROM trabajadores WHERE dni = ? LIMIT 1',
      [dni]
    );

    if (existente.length > 0) {
      return res.status(409).json({
        error: 'Ya existe un trabajador registrado con ese DNI.'
      });
    }

    const colFecha = await obtenerColumnaFecha();

    let sql;
    let params;

    if (colFecha) {
      sql = `
        INSERT INTO trabajadores (dni, apellidos, nombres, genero, \`${colFecha}\`, tipocontrato)
        VALUES (?, ?, ?, ?, ?, ?)
      `;
      params = [dni, apellidos, nombres, genero, fechanacimiento || null, tipocontrato];
    } else {
      sql = `
        INSERT INTO trabajadores (dni, apellidos, nombres, genero, tipocontrato)
        VALUES (?, ?, ?, ?, ?)
      `;
      params = [dni, apellidos, nombres, genero, tipocontrato];
    }

    const [result] = await pool.query(sql, params);

    res.status(201).json({
      mensaje: 'Trabajador registrado correctamente.',
      idtra: result.insertId
    });
  } catch (error) {
    console.error('Error en crearTrabajador:', error);
    res.status(500).json({ error: error.message || 'Error al registrar el trabajador.' });
  }
};

module.exports = {
  listarTrabajadores,
  crearTrabajador
};