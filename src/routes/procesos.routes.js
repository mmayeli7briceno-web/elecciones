const express = require('express');
const router = express.Router();
const { listarProcesosCompletos } = require('../controllers/procesos.controller');

router.get('/', listarProcesosCompletos);

module.exports = router;