const { Router } = require('express');
const router = Router();
const { listarResultadosInicio } = require('../controllers/inicio.controller');

router.get('/', listarResultadosInicio);

module.exports = router;