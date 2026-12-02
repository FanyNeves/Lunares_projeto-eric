const express = require('express');
const AutenticacaoController = require('../controllers/AutenticacaoController');

const router = express.Router();

router.get('/login', AutenticacaoController.exibirLogin);
router.post('/login', AutenticacaoController.entrar);
router.post('/logout', AutenticacaoController.sair);

module.exports = router;
