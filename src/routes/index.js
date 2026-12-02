const { Router } = require('express');
const router = Router();

function cargarRuta(nombreArchivo) {
  const mod = require(nombreArchivo);
  const handler = mod && mod.router ? mod.router : mod;
  if (typeof handler !== 'function') {
    throw new Error(`El archivo de rutas "${nombreArchivo}" no exporta un Router/función válida. Recibido: ${typeof handler}`);
  }
  return handler;
}

router.use('/inicio', cargarRuta('./inicio.routes'));
router.use('/procesos', cargarRuta('./procesos.routes'));
router.use('/trabajadores', cargarRuta('./trabajadores.routes'));
router.use('/sufragios', cargarRuta('./sufragios.routes'));

module.exports = router;