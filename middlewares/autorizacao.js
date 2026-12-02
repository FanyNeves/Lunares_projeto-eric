const { possuiPermissao } = require('../config/permissoes');

// Permite a rota apenas se o perfil do usuário logado puder executar a ação no recurso.
function exigirPermissao(recurso, acao) {
    return (req, res, next) => {
        if (possuiPermissao(req.session.usuario.perfil, recurso, acao)) return next();

        res.status(403).render('erro', {
            codigo: 403,
            mensagem: 'Você não tem permissão para acessar esta página.',
        });
    };
}

module.exports = { exigirPermissao };
