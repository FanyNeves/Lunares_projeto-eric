// Relação 1-1 com Usuario: cada usuário tem no máximo um registro de dados pessoais.
module.exports = (sequelize, DataTypes) =>
    sequelize.define(
        'DadosPessoais',
        {
            usuarioId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                unique: true,
            },
            telefone: {
                type: DataTypes.STRING(20),
                allowNull: true,
            },
            dataNascimento: {
                type: DataTypes.DATEONLY,
                allowNull: true,
            },
            endereco: {
                type: DataTypes.STRING(200),
                allowNull: true,
            },
        },
        { tableName: 'dados_pessoais' }
    );
