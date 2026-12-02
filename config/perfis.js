const PERFIS = Object.freeze({
    ADMIN: 'Admin/Gestão',
    PROFESSOR: 'Professor/Docente',
    ALUNO: 'Aluno/Discente',
});

const LISTA_DE_PERFIS = Object.values(PERFIS);

module.exports = { PERFIS, LISTA_DE_PERFIS };
