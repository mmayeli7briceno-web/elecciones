const { Router } = require('express');
const router = Router();
const {
  listarTrabajadores,
  crearTrabajador
} = require('../controllers/trabajadores.controller');

router.get('/', listarTrabajadores);
router.post('/', crearTrabajador);

module.exports = router;