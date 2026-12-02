module.exports = (sequelize, DataTypes) =>
    sequelize.define(
        'Disciplina',
        {
            nome: {
                type: DataTypes.STRING(60),
                allowNull: false,
                unique: true,
                validate: { notEmpty: { msg: 'Informe o nome da disciplina.' } },
            },
            qtdAulas: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 0,
                validate: { min: { args: [0], msg: 'A quantidade de aulas não pode ser negativa.' } },
            },
            faltas: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 0,
                validate: { min: { args: [0], msg: 'As faltas não podem ser negativas.' } },
            },
        },
        { tableName: 'disciplinas' }
    );
