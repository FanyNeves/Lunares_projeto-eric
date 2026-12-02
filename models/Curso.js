module.exports = (sequelize, DataTypes) =>
    sequelize.define(
        'Curso',
        {
            nome: {
                type: DataTypes.STRING(100),
                allowNull: false,
                unique: true,
                validate: { notEmpty: { msg: 'Informe o nome do curso.' } },
            },
            sigla: {
                type: DataTypes.STRING(10),
                allowNull: false,
            },
        },
        { tableName: 'cursos' }
    );
