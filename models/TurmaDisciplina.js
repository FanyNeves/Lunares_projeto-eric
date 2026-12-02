// Tabela associativa da relação N-N entre Turma e Disciplina.
module.exports = (sequelize, DataTypes) =>
    sequelize.define(
        'TurmaDisciplina',
        {
            turmaId: { type: DataTypes.INTEGER, primaryKey: true },
            disciplinaId: { type: DataTypes.INTEGER, primaryKey: true },
        },
        { tableName: 'turmas_disciplinas', timestamps: false }
    );
