// Popula o banco com dados de exemplo do projeto Lunares. Pode ser executado várias vezes.
// Uso: npm run seed
const {
    sequelize,
    Usuario,
    DadosPessoais,
    Curso,
    Turma,
    Sala,
    Disciplina,
    Horario,
} = require('../models');
const { PERFIS } = require('../config/perfis');

const SALAS = [
    { nome: 'Lab 3', tipo: 'Laboratório', capacidade: 11, disponivel: true },
    { nome: 'Sala 9', tipo: 'Sala de aula', capacidade: 71, disponivel: true },
    { nome: 'Lab 2', tipo: 'Laboratório', capacidade: 39, disponivel: true },
    { nome: 'Sala 5', tipo: 'Sala de aula', capacidade: 54, disponivel: true },
    { nome: 'Lab 5', tipo: 'Laboratório', capacidade: 33, disponivel: false },
    { nome: 'Sala 6', tipo: 'Sala de aula', capacidade: 93, disponivel: true },
    { nome: 'Lab 12', tipo: 'Laboratório', capacidade: 27, disponivel: false },
    { nome: 'Lab 13', tipo: 'Laboratório', capacidade: 37, disponivel: true },
    { nome: 'Sala 12', tipo: 'Sala de aula', capacidade: 89, disponivel: true },
    { nome: 'Sala 2', tipo: 'Sala de aula', capacidade: 89, disponivel: false },
];

const USUARIOS = [
    { nome: 'Administrador', email: 'admin@jaboatao.ifpe.edu.br', senha: 'admin123', perfil: PERFIS.ADMIN },
    { nome: 'DAE', email: 'daee@jaboatao.ifpe.edu.br', senha: 'daee321', perfil: PERFIS.ADMIN },
    { nome: 'Havana Alves', email: 'havana.alves@jaboatao.ifpe.edu.br', senha: 'havana123', perfil: PERFIS.PROFESSOR },
    { nome: 'Eric Sales', email: 'eric.sales@jaboatao.ifpe.edu.br', senha: 'eric123', perfil: PERFIS.PROFESSOR },
    { nome: 'Carol Torres', email: 'carolina.torres@jaboatao.ifpe.edu.br', senha: 'carol123', perfil: PERFIS.PROFESSOR },
    { nome: 'Helena Felix', email: 'mhofs@discente.ifpe.edu.br', matricula: '20251TDS-JG0269', senha: 'mhofs123', perfil: PERFIS.ALUNO, nomeDaTurma: 'TDS 2025.1' },
    { nome: 'Ana Laura', email: 'alsf4@discente.ifpe.edu.br', matricula: '20251TDS-JG0277', senha: 'lala03', perfil: PERFIS.ALUNO, nomeDaTurma: 'TDS 2025.1' },
    { nome: 'Fany Neves', email: 'fnvc@discente.ifpe.edu.br', senha: 'fnvc123', perfil: PERFIS.ALUNO, nomeDaTurma: 'TDS 2025.1' },
];

const DISCIPLINAS = [
    { nome: 'História', qtdAulas: 61, faltas: 9 },
    { nome: 'Biologia', qtdAulas: 63, faltas: 14 },
    { nome: 'Química', qtdAulas: 43, faltas: 3 },
    { nome: 'Português', qtdAulas: 72, faltas: 3 },
    { nome: 'Geografia', qtdAulas: 54, faltas: 3 },
    { nome: 'Matemática', qtdAulas: 49, faltas: 13 },
    { nome: 'Programação', qtdAulas: 62, faltas: 6, emailDoProfessor: 'havana.alves@jaboatao.ifpe.edu.br' },
    { nome: 'Projeto e Prática', qtdAulas: 63, faltas: 12, emailDoProfessor: 'havana.alves@jaboatao.ifpe.edu.br' },
    { nome: 'Banco de Dados', qtdAulas: 59, faltas: 0, emailDoProfessor: 'carolina.torres@jaboatao.ifpe.edu.br' },
    { nome: 'Artes', qtdAulas: 75, faltas: 0 },
];

const HORARIOS = [
    { horaInicio: '07:00', horaFim: '07:50', disciplina: 'Matemática', sala: 'Sala 9' },
    { horaInicio: '07:50', horaFim: '08:40', disciplina: 'Português', sala: 'Sala 5' },
    { horaInicio: '08:40', horaFim: '09:30', disciplina: 'História', sala: 'Sala 6' },
    { horaInicio: '09:30', horaFim: '10:20', disciplina: 'Geografia', sala: 'Sala 12' },
    { horaInicio: '10:20', horaFim: '11:10', disciplina: 'Biologia', sala: 'Lab 2' },
    { horaInicio: '11:10', horaFim: '12:00', disciplina: 'Química', sala: 'Lab 3' },
    { horaInicio: '13:00', horaFim: '13:50', disciplina: 'Programação', sala: 'Lab 13' },
];

async function popularBanco() {
    await sequelize.sync();

    const [curso] = await Curso.findOrCreate({
        where: { nome: 'Tecnologia em Desenvolvimento de Sistemas' },
        defaults: { sigla: 'TDS' },
    });
    const [turma] = await Turma.findOrCreate({
        where: { nome: 'TDS 2025.1' },
        defaults: { periodo: '2025.1', cursoId: curso.id },
    });

    for (const dadosDaSala of SALAS) {
        await Sala.findOrCreate({ where: { nome: dadosDaSala.nome }, defaults: dadosDaSala });
    }

    for (const { nomeDaTurma, ...dadosDoUsuario } of USUARIOS) {
        const [usuario] = await Usuario.findOrCreate({
            where: { email: dadosDoUsuario.email },
            defaults: { ...dadosDoUsuario, turmaId: nomeDaTurma ? turma.id : null },
        });
        await DadosPessoais.findOrCreate({
            where: { usuarioId: usuario.id },
            defaults: { telefone: '(81) 90000-0000' },
        });
    }

    const disciplinasCriadas = [];
    for (const { emailDoProfessor, ...dadosDaDisciplina } of DISCIPLINAS) {
        const professor = emailDoProfessor ? await Usuario.findOne({ where: { email: emailDoProfessor } }) : null;
        const [disciplina] = await Disciplina.findOrCreate({
            where: { nome: dadosDaDisciplina.nome },
            defaults: { ...dadosDaDisciplina, professorId: professor ? professor.id : null },
        });
        disciplinasCriadas.push(disciplina);
    }
    await turma.setDisciplinas(disciplinasCriadas);

    for (const dadosDoHorario of HORARIOS) {
        const disciplina = await Disciplina.findOne({ where: { nome: dadosDoHorario.disciplina } });
        const sala = await Sala.findOne({ where: { nome: dadosDoHorario.sala } });
        await Horario.findOrCreate({
            where: { turmaId: turma.id, diaSemana: 'Segunda', horaInicio: dadosDoHorario.horaInicio },
            defaults: {
                horaFim: dadosDoHorario.horaFim,
                disciplinaId: disciplina.id,
                salaId: sala.id,
            },
        });
    }

    console.log('Banco populado com sucesso.');
}

popularBanco()
    .catch((erro) => {
        console.error('Erro ao popular o banco:', erro);
        process.exitCode = 1;
    })
    .finally(() => sequelize.close());
