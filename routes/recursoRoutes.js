const express = require('express');
const CrudController = require('../controllers/CrudController');
const { ACOES } = require('../config/permissoes');
const { exigirPermissao } = require('../middlewares/autorizacao');

// Cria as rotas de CRUD de um recurso, cada uma protegida pela permissão da ação correspondente.
function criarRotasDoRecurso(chaveDoRecurso) {
    const controller = new CrudController(chaveDoRecurso);
    const router = express.Router();

    router.get('/', exigirPermissao(chaveDoRecurso, ACOES.LISTAR), controller.listar);
    router.get('/novo', exigirPermissao(chaveDoRecurso, ACOES.CRIAR), controller.exibirFormularioNovo);
    router.post('/', exigirPermissao(chaveDoRecurso, ACOES.CRIAR), controller.criar);
    router.get('/:id/editar', exigirPermissao(chaveDoRecurso, ACOES.EDITAR), controller.exibirFormularioEdicao);
    router.post('/:id', exigirPermissao(chaveDoRecurso, ACOES.EDITAR), controller.atualizar);
    router.post('/:id/excluir', exigirPermissao(chaveDoRecurso, ACOES.EXCLUIR), controller.excluir);

    return router;
}

module.exports = criarRotasDoRecurso;
