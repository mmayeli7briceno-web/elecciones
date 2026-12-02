const { Router } = require('express');
const router = Router();
const {
  obtenerDatosSufragio,
  registrarSufragio
} = require('../controllers/sufragios.controller');

router.get('/datos', obtenerDatosSufragio);
router.post('/', registrarSufragio);

module.exports = router;