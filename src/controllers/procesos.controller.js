const { pool } = require('../config/database');

const listarProcesosCompletos = async (req, res) => {
  try {
    const [procesos] = await pool.query(`
      SELECT idpro, nombre, estado
      FROM procesos
      ORDER BY idpro ASC
    `);

    const [filas] = await pool.query(`
      SELECT
        p.idpro,
        c.idcan,
        c.idtra,
        t.dni,
        CONCAT(t.nombres, ' ', t.apellidos) AS candidato,
        t.tipocontrato,
        c.slogan,
        pr.idprop,
        pr.descripcion AS propuesta
      FROM procesos p
      INNER JOIN candidatos c ON c.idpro = p.idpro
      INNER JOIN trabajadores t ON c.idtra = t.idtra
      LEFT JOIN propuestas pr ON pr.idcan = c.idcan
      ORDER BY p.idpro ASC, c.idcan ASC, pr.idprop ASC
    `);

    const mapaProcesos = new Map();

    procesos.forEach((proc) => {
      mapaProcesos.set(proc.idpro, {
        idpro: proc.idpro,
        nombre: proc.nombre,
        estado: Boolean(proc.estado),
        candidatos: []
      });
    });

    const mapaCandidatos = new Map();

    filas.forEach((fila) => {
      const procesoObj = mapaProcesos.get(fila.idpro);
      if (!procesoObj) return;

      let candObj = mapaCandidatos.get(fila.idcan);
      if (!candObj) {
        candObj = {
          idcan: fila.idcan,
          idtra: fila.idtra,
          dni: fila.dni,
          candidato: fila.candidato,
          tipocontrato: fila.tipocontrato,
          slogan: fila.slogan,
          propuestas: []
        };
        mapaCandidatos.set(fila.idcan, candObj);
        procesoObj.candidatos.push(candObj);
      }

      if (fila.idprop && fila.propuesta) {
        const yaExiste = candObj.propuestas.some((item) => item.idprop === fila.idprop);
        if (!yaExiste) {
          candObj.propuestas.push({
            idprop: fila.idprop,
            descripcion: fila.propuesta
          });
        }
      }
    });

    const resultado = Array.from(mapaProcesos.values()).map((proc) => ({
      ...proc,
      totalCandidatos: proc.candidatos.length,
      excedeMaximoCandidatos: proc.candidatos.length > 5
    }));

    res.json(resultado);
  } catch (error) {
    console.error('Error en listarProcesosCompletos:', error);
    res.status(500).json({
      error: 'Error al obtener los procesos, candidatos y propuestas',
      detalle: error.message
    });
  }
};

module.exports = {
  listarProcesosCompletos
};