const recursos = require('../config/recursos');
const { ACOES, possuiPermissao } = require('../config/permissoes');

// Bloqueia qualquer rota abaixo dela para quem não estiver logado.
function exigirLogin(req, res, next) {
    if (req.session.usuario) return next();
    res.redirect('/login');
}

// Itens do menu: apenas os recursos que o perfil tem permissão de listar.
function montarMenu(perfil, caminhoAtual) {
    return Object.entries(recursos)
        .filter(([chave]) => possuiPermissao(perfil, chave, ACOES.LISTAR))
        .map(([chave, recurso]) => ({
            titulo: recurso.titulo,
            descricao: recurso.descricao,
            url: `/${chave}`,
            ativo: caminhoAtual === `/${chave}` || caminhoAtual.startsWith(`/${chave}/`),
        }));
}

// Disponibiliza para todas as views: usuário logado, menu e mensagem de aviso (flash).
function prepararVariaveisDaView(req, res, next) {
    res.locals.usuarioLogado = req.session.usuario || null;
    res.locals.menu = req.session.usuario ? montarMenu(req.session.usuario.perfil, req.path) : [];

    res.locals.mensagem = req.session.mensagem || null;
    delete req.session.mensagem;

    next();
}

module.exports = { exigirLogin, prepararVariaveisDaView };
