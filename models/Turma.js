module.exports = (sequelize, DataTypes) =>
    sequelize.define(
        'Turma',
        {
            nome: {
                type: DataTypes.STRING(60),
                allowNull: false,
                unique: true,
                validate: { notEmpty: { msg: 'Informe o nome da turma.' } },
            },
            periodo: {
                type: DataTypes.STRING(10),
                allowNull: true,
            },
        },
        { tableName: 'turmas' }
    );
