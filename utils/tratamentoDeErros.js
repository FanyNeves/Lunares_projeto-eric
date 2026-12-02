// Traduz erros do Sequelize em mensagens para o usuário.
// "esperado: false" significa erro inesperado (vai para o handler global, status 500).
function traduzirErro(erro) {
    switch (erro.name) {
        case 'SequelizeUniqueConstraintError': {
            const campo = erro.errors && erro.errors[0] ? erro.errors[0].path : null;
            const complemento = campo ? ` (campo: ${campo})` : '';
            return { esperado: true, mensagem: `Já existe um registro com esse valor${complemento}.` };
        }
        case 'SequelizeValidationError':
            return { esperado: true, mensagem: erro.errors.map((e) => e.message).join(' ') };
        case 'SequelizeForeignKeyConstraintError':
            return {
                esperado: true,
                mensagem: 'Operação não permitida: este registro está relacionado a outros cadastros.',
            };
        default:
            return { esperado: false };
    }
}

module.exports = { traduzirErro };
