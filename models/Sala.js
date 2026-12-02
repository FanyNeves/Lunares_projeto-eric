module.exports = (sequelize, DataTypes) =>
    sequelize.define(
        'Sala',
        {
            nome: {
                type: DataTypes.STRING(30),
                allowNull: false,
                unique: true,
                validate: { notEmpty: { msg: 'Informe o nome da sala.' } },
            },
            tipo: {
                type: DataTypes.ENUM('Sala de aula', 'Laboratório'),
                allowNull: false,
                defaultValue: 'Sala de aula',
            },
            capacidade: {
                type: DataTypes.INTEGER,
                allowNull: true,
                validate: { min: { args: [1], msg: 'A capacidade deve ser maior que zero.' } },
            },
            disponivel: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: true,
            },
        },
        { tableName: 'salas' }
    );
