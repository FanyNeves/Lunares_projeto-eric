const { PERFIS } = require('./perfis');

const ACOES = Object.freeze({
    LISTAR: 'listar',
    CRIAR: 'criar',
    EDITAR: 'editar',
    EXCLUIR: 'excluir',
});

const TODAS_AS_ACOES = Object.values(ACOES);
const SOMENTE_LEITURA = [ACOES.LISTAR];

// Matriz de autorização: para cada perfil, quais ações são permitidas em cada recurso.
// '*' significa acesso total. Recurso que não aparece = sem acesso.
const PERMISSOES_POR_PERFIL = {
    [PERFIS.ADMIN]: '*',

    [PERFIS.PROFESSOR]: {
        horarios: [ACOES.LISTAR, ACOES.CRIAR, ACOES.EDITAR],
        disciplinas: SOMENTE_LEITURA,
        turmas: SOMENTE_LEITURA,
        cursos: SOMENTE_LEITURA,
        salas: SOMENTE_LEITURA,
    },

    [PERFIS.ALUNO]: {
        horarios: SOMENTE_LEITURA,
        disciplinas: SOMENTE_LEITURA,
        turmas: SOMENTE_LEITURA,
        cursos: SOMENTE_LEITURA,
        salas: SOMENTE_LEITURA,
    },
};

function listarAcoesPermitidas(perfil, recurso) {
    const permissoes = PERMISSOES_POR_PERFIL[perfil];
    if (permissoes === '*') return TODAS_AS_ACOES;
    return (permissoes && permissoes[recurso]) || [];
}

function possuiPermissao(perfil, recurso, acao) {
    return listarAcoesPermitidas(perfil, recurso).includes(acao);
}

// Retorna { listar: true, criar: false, ... } para uso direto nas views.
function montarPermissoesParaView(perfil, recurso) {
    const acoesPermitidas = listarAcoesPermitidas(perfil, recurso);
    return Object.fromEntries(TODAS_AS_ACOES.map((acao) => [acao, acoesPermitidas.includes(acao)]));
}

module.exports = { ACOES, possuiPermissao, montarPermissoesParaView };
