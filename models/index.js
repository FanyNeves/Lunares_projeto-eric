const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Usuario = require('./Usuario')(sequelize, DataTypes);
const DadosPessoais = require('./DadosPessoais')(sequelize, DataTypes);
const Curso = require('./Curso')(sequelize, DataTypes);
const Turma = require('./Turma')(sequelize, DataTypes);
const Sala = require('./Sala')(sequelize, DataTypes);
const Disciplina = require('./Disciplina')(sequelize, DataTypes);
const Horario = require('./Horario')(sequelize, DataTypes);
const TurmaDisciplina = require('./TurmaDisciplina')(sequelize, DataTypes);

// ---------- Associações 1-1 ----------
// Um usuário possui um único registro de dados pessoais.
Usuario.hasOne(DadosPessoais, { foreignKey: 'usuarioId', as: 'dadosPessoais', onDelete: 'CASCADE' });
DadosPessoais.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'usuario' });

// ---------- Associações 1-N ----------
// Um curso tem várias turmas.
Curso.hasMany(Turma, { foreignKey: { name: 'cursoId', allowNull: false }, as: 'turmas', onDelete: 'RESTRICT' });
Turma.belongsTo(Curso, { foreignKey: { name: 'cursoId', allowNull: false }, as: 'curso' });

// Uma turma tem vários alunos (usuários).
Turma.hasMany(Usuario, { foreignKey: 'turmaId', as: 'alunos', onDelete: 'SET NULL' });
Usuario.belongsTo(Turma, { foreignKey: 'turmaId', as: 'turma' });

// Um professor (usuário) leciona várias disciplinas.
Usuario.hasMany(Disciplina, { foreignKey: 'professorId', as: 'disciplinasLecionadas', onDelete: 'SET NULL' });
Disciplina.belongsTo(Usuario, { foreignKey: 'professorId', as: 'professor' });

// Turma, disciplina e sala têm vários horários.
Turma.hasMany(Horario, { foreignKey: 'turmaId', as: 'horarios', onDelete: 'RESTRICT' });
Horario.belongsTo(Turma, { foreignKey: 'turmaId', as: 'turma' });

Disciplina.hasMany(Horario, { foreignKey: 'disciplinaId', as: 'horarios', onDelete: 'RESTRICT' });
Horario.belongsTo(Disciplina, { foreignKey: 'disciplinaId', as: 'disciplina' });

Sala.hasMany(Horario, { foreignKey: 'salaId', as: 'horarios', onDelete: 'RESTRICT' });
Horario.belongsTo(Sala, { foreignKey: 'salaId', as: 'sala' });

// ---------- Associação N-N ----------
// Uma turma cursa várias disciplinas e uma disciplina é cursada por várias turmas.
Turma.belongsToMany(Disciplina, {
    through: TurmaDisciplina,
    foreignKey: 'turmaId',
    otherKey: 'disciplinaId',
    as: 'disciplinas',
});
Disciplina.belongsToMany(Turma, {
    through: TurmaDisciplina,
    foreignKey: 'disciplinaId',
    otherKey: 'turmaId',
    as: 'turmas',
});

module.exports = {
    sequelize,
    Usuario,
    DadosPessoais,
    Curso,
    Turma,
    Sala,
    Disciplina,
    Horario,
    TurmaDisciplina,
};
