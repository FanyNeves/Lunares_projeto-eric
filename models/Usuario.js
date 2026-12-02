const bcrypt = require('bcryptjs');
const { LISTA_DE_PERFIS } = require('../config/perfis');

const RODADAS_DO_HASH = 10;

module.exports = (sequelize, DataTypes) => {
    const Usuario = sequelize.define(
        'Usuario',
        {
            nome: {
                type: DataTypes.STRING(100),
                allowNull: false,
                validate: { notEmpty: { msg: 'Informe o nome.' } },
            },
            email: {
                type: DataTypes.STRING(100),
                allowNull: false,
                unique: true,
                validate: { isEmail: { msg: 'Informe um e-mail válido.' } },
                set(valor) {
                    this.setDataValue('email', typeof valor === 'string' ? valor.trim().toLowerCase() : valor);
                },
            },
            matricula: {
                type: DataTypes.STRING(30),
                allowNull: true,
                unique: true,
            },
            senha: {
                type: DataTypes.STRING(100),
                allowNull: false,
            },
            perfil: {
                type: DataTypes.ENUM(...LISTA_DE_PERFIS),
                allowNull: false,
            },
        },
        {
            tableName: 'usuarios',
            hooks: {
                // A senha nunca é gravada em texto puro.
                beforeSave: async (usuario) => {
                    if (usuario.changed('senha')) {
                        usuario.senha = await bcrypt.hash(usuario.senha, RODADAS_DO_HASH);
                    }
                },
            },
        }
    );

    Usuario.prototype.verificarSenha = function verificarSenha(senhaDigitada) {
        return bcrypt.compare(senhaDigitada, this.senha);
    };

    return Usuario;
};
