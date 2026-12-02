const { pool } = require('../config/database');

const listarResultadosInicio = async (req, res) => {
  try {
    const procesoId = req.query.procesoId || req.query.idpro;

    let sql = `
      SELECT
        c.idcan,
        p.idpro,
        p.nombre AS proceso,
        p.estado AS proceso_habilitado,
        t.dni,
        CONCAT(t.nombres, ' ', t.apellidos) AS candidato,
        c.slogan,
        COUNT(s.idsuf) AS total_votos
      FROM candidatos c
      INNER JOIN procesos p ON c.idpro = p.idpro
      INNER JOIN trabajadores t ON c.idtra = t.idtra
      LEFT JOIN sufragios s ON s.idcan = c.idcan AND s.idpro = c.idpro
    `;

    const params = [];

    if (procesoId) {
      sql += ' WHERE c.idpro = ?';
      params.push(procesoId);
    }

    sql += `
      GROUP BY c.idcan, p.idpro, p.nombre, p.estado, t.dni, t.nombres, t.apellidos, c.slogan
      ORDER BY p.idpro ASC, total_votos DESC, candidato ASC
    `;

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (error) {
    console.error('Error en listarResultadosInicio:', error);
    res.status(500).json({ error: 'Error al consultar los resultados' });
  }
};

module.exports = {
  listarResultadosInicio
};