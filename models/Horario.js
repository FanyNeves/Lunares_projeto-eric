const DIAS_DA_SEMANA = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

module.exports = (sequelize, DataTypes) => {
    const Horario = sequelize.define(
        'Horario',
        {
            diaSemana: {
                type: DataTypes.ENUM(...DIAS_DA_SEMANA),
                allowNull: false,
            },
            horaInicio: {
                type: DataTypes.TIME,
                allowNull: false,
            },
            horaFim: {
                type: DataTypes.TIME,
                allowNull: false,
            },
            turmaId: { type: DataTypes.INTEGER, allowNull: false },
            disciplinaId: { type: DataTypes.INTEGER, allowNull: false },
            salaId: { type: DataTypes.INTEGER, allowNull: false },
        },
        {
            tableName: 'horarios',
            validate: {
                horaFimDepoisDaInicio() {
                    if (this.horaInicio && this.horaFim && this.horaFim <= this.horaInicio) {
                        throw new Error('O horário final deve ser maior que o inicial.');
                    }
                },
            },
            // Impede duas aulas na mesma sala, ou para a mesma turma, no mesmo dia e hora.
            indexes: [
                { unique: true, fields: ['sala_id', 'dia_semana', 'hora_inicio'] },
                { unique: true, fields: ['turma_id', 'dia_semana', 'hora_inicio'] },
            ],
        }
    );

    Horario.DIAS_DA_SEMANA = DIAS_DA_SEMANA;
    return Horario;
};
