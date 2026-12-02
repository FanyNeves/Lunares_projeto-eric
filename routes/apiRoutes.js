const express = require('express');
const ApiController = require('../controllers/ApiController');

const router = express.Router();

// CORS simples para o app React (somente leitura).
router.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || '*');
    res.header('Access-Control-Allow-Methods', 'GET');
    next();
});

router.get('/salas', ApiController.listarSalas);

module.exports = router;
