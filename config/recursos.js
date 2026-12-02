const { PERFIS, LISTA_DE_PERFIS } = require('./perfis');
const { formatarHora, formatarData } = require('../utils/formatadores');

const DIAS_DA_SEMANA = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const TIPOS_DE_SALA = ['Sala de aula', 'Laboratório'];

// Descreve cada CRUD do sistema. O CrudController genérico usa estas informações
// para montar listagem, formulários, validação de permissão e gravação.
//
// Tipos de campo: text, email, password, number, date, time, checkbox, select, multiselect.
const recursos = {
    usuarios: {
        modelo: 'Usuario',
        titulo: 'Usuários',
        singular: 'Usuário',
        rotuloNovo: 'Novo Usuário',
        descricao: 'Alunos, professores e gestão.',
        incluir: ['turma'],
        ordem: [['nome', 'ASC']],
        colunas: [
            { rotulo: 'Nome', valor: (usuario) => usuario.nome },
            { rotulo: 'E-mail', valor: (usuario) => usuario.email },
            { rotulo: 'Matrícula', valor: (usuario) => usuario.matricula },
            { rotulo: 'Perfil', valor: (usuario) => usuario.perfil },
            { rotulo: 'Turma', valor: (usuario) => usuario.turma && usuario.turma.nome },
        ],
        campos: [
            { nome: 'nome', rotulo: 'Nome completo', tipo: 'text', obrigatorio: true, placeholder: 'Ex: Helena Felix' },
            { nome: 'email', rotulo: 'E-mail institucional', tipo: 'email', obrigatorio: true, placeholder: 'exemplo@ifpe.edu.br' },
            { nome: 'matricula', rotulo: 'Matrícula', tipo: 'text', placeholder: '20251TDS...', ajuda: 'Opcional. Usada por alunos.' },
            { nome: 'senha', rotulo: 'Senha de acesso', tipo: 'password', obrigatorio: true, manterSeVazio: true },
            { nome: 'perfil', rotulo: 'Perfil do usuário', tipo: 'select', obrigatorio: true, valores: LISTA_DE_PERFIS },
            {
                nome: 'turmaId',
                rotulo: 'Turma',
                tipo: 'select',
                ajuda: 'Opcional. Alunos veem apenas os horários da própria turma.',
                origem: { modelo: 'Turma', rotulo: (turma) => turma.nome, ordem: [['nome', 'ASC']] },
            },
        ],
        impedirExclusao: (usuario, usuarioLogado) =>
            usuario.id === usuarioLogado.id ? 'Você não pode excluir o próprio usuário.' : null,
    },

    'dados-pessoais': {
        modelo: 'DadosPessoais',
        titulo: 'Dados Pessoais',
        singular: 'Dados pessoais',
        rotuloNovo: 'Novos Dados Pessoais',
        descricao: 'Contato e informações complementares dos usuários.',
        incluir: ['usuario'],
        colunas: [
            { rotulo: 'Usuário', valor: (dados) => dados.usuario && dados.usuario.nome },
            { rotulo: 'Telefone', valor: (dados) => dados.telefone },
            { rotulo: 'Nascimento', valor: (dados) => formatarData(dados.dataNascimento) },
            { rotulo: 'Endereço', valor: (dados) => dados.endereco },
        ],
        campos: [
            {
                nome: 'usuarioId',
                rotulo: 'Usuário',
                tipo: 'select',
                obrigatorio: true,
                ajuda: 'Cada usuário pode ter apenas um registro de dados pessoais.',
                origem: {
                    modelo: 'Usuario',
                    rotulo: (usuario) => `${usuario.nome} (${usuario.perfil})`,
                    ordem: [['nome', 'ASC']],
                },
            },
            { nome: 'telefone', rotulo: 'Telefone', tipo: 'text', placeholder: '(81) 99999-9999' },
            { nome: 'dataNascimento', rotulo: 'Data de nascimento', tipo: 'date' },
            { nome: 'endereco', rotulo: 'Endereço', tipo: 'text' },
        ],
    },

    cursos: {
        modelo: 'Curso',
        titulo: 'Cursos',
        singular: 'Curso',
        rotuloNovo: 'Novo Curso',
        descricao: 'Cursos oferecidos pela instituição.',
        ordem: [['nome', 'ASC']],
        colunas: [
            { rotulo: 'Nome', valor: (curso) => curso.nome },
            { rotulo: 'Sigla', valor: (curso) => curso.sigla },
        ],
        campos: [
            { nome: 'nome', rotulo: 'Nome do curso', tipo: 'text', obrigatorio: true },
            { nome: 'sigla', rotulo: 'Sigla', tipo: 'text', obrigatorio: true, placeholder: 'Ex: TDS' },
        ],
    },

    turmas: {
        modelo: 'Turma',
        titulo: 'Turmas',
        singular: 'Turma',
        rotuloNovo: 'Nova Turma',
        descricao: 'Turmas, seus cursos e disciplinas.',
        incluir: ['curso', 'disciplinas'],
        ordem: [['nome', 'ASC']],
        colunas: [
            { rotulo: 'Turma', valor: (turma) => turma.nome },
            { rotulo: 'Período', valor: (turma) => turma.periodo },
            { rotulo: 'Curso', valor: (turma) => turma.curso && turma.curso.nome },
            {
                rotulo: 'Disciplinas',
                valor: (turma) => turma.disciplinas.map((disciplina) => disciplina.nome).join(', '),
            },
        ],
        campos: [
            { nome: 'nome', rotulo: 'Nome da turma', tipo: 'text', obrigatorio: true, placeholder: 'Ex: TDS 2025.1' },
            { nome: 'periodo', rotulo: 'Período', tipo: 'text', placeholder: 'Ex: 2025.1' },
            {
                nome: 'cursoId',
                rotulo: 'Curso',
                tipo: 'select',
                obrigatorio: true,
                origem: { modelo: 'Curso', rotulo: (curso) => curso.nome, ordem: [['nome', 'ASC']] },
            },
            {
                nome: 'disciplinaIds',
                rotulo: 'Disciplinas cursadas',
                tipo: 'multiselect',
                associacao: 'disciplinas',
                ajuda: 'Segure Ctrl (ou Cmd) para selecionar mais de uma.',
                origem: { modelo: 'Disciplina', rotulo: (disciplina) => disciplina.nome, ordem: [['nome', 'ASC']] },
            },
        ],
    },

    salas: {
        modelo: 'Sala',
        titulo: 'Salas',
        singular: 'Sala',
        rotuloNovo: 'Nova Sala',
        descricao: 'Salas de aula e laboratórios.',
        ordem: [['nome', 'ASC']],
        colunas: [
            { rotulo: 'Nome', valor: (sala) => sala.nome },
            { rotulo: 'Tipo', valor: (sala) => sala.tipo },
            { rotulo: 'Capacidade', valor: (sala) => sala.capacidade },
            { rotulo: 'Disponível', valor: (sala) => sala.disponivel },
        ],
        campos: [
            { nome: 'nome', rotulo: 'Nome da sala', tipo: 'text', obrigatorio: true, placeholder: 'Ex: Sala 10' },
            { nome: 'tipo', rotulo: 'Tipo', tipo: 'select', obrigatorio: true, valores: TIPOS_DE_SALA },
            { nome: 'capacidade', rotulo: 'Capacidade máxima', tipo: 'number' },
            { nome: 'disponivel', rotulo: 'Sala disponível', tipo: 'checkbox', padrao: true },
        ],
    },

    disciplinas: {
        modelo: 'Disciplina',
        titulo: 'Disciplinas',
        singular: 'Disciplina',
        rotuloNovo: 'Nova Disciplina',
        descricao: 'Matérias, professores e carga de aulas.',
        incluir: ['professor'],
        ordem: [['nome', 'ASC']],
        colunas: [
            { rotulo: 'Disciplina', valor: (disciplina) => disciplina.nome },
            { rotulo: 'Professor', valor: (disciplina) => disciplina.professor && disciplina.professor.nome },
            { rotulo: 'Qtd. aulas', valor: (disciplina) => disciplina.qtdAulas },
            { rotulo: 'Faltas', valor: (disciplina) => disciplina.faltas },
        ],
        campos: [
            { nome: 'nome', rotulo: 'Nome da matéria', tipo: 'text', obrigatorio: true, placeholder: 'Ex: Matemática' },
            {
                nome: 'professorId',
                rotulo: 'Professor',
                tipo: 'select',
                origem: {
                    modelo: 'Usuario',
                    filtro: { perfil: PERFIS.PROFESSOR },
                    rotulo: (usuario) => usuario.nome,
                    ordem: [['nome', 'ASC']],
                },
            },
            { nome: 'qtdAulas', rotulo: 'Quantidade de aulas', tipo: 'number', obrigatorio: true, padrao: 0 },
            { nome: 'faltas', rotulo: 'Faltas', tipo: 'number', obrigatorio: true, padrao: 0 },
        ],
    },

    horarios: {
        modelo: 'Horario',
        titulo: 'Horários',
        singular: 'Horário',
        rotuloNovo: 'Novo Horário',
        descricao: 'Consulte a alocação das aulas.',
        incluir: ['turma', 'disciplina', 'sala'],
        ordem: [['diaSemana', 'ASC'], ['horaInicio', 'ASC']],
        // Alunos com turma definida enxergam apenas os horários da própria turma.
        filtroListagem: (usuarioLogado) =>
            usuarioLogado.perfil === PERFIS.ALUNO && usuarioLogado.turmaId
                ? { turmaId: usuarioLogado.turmaId }
                : {},
        colunas: [
            { rotulo: 'Dia', valor: (horario) => horario.diaSemana },
            { rotulo: 'Horário', valor: (horario) => `${formatarHora(horario.horaInicio)} às ${formatarHora(horario.horaFim)}` },
            { rotulo: 'Disciplina', valor: (horario) => horario.disciplina && horario.disciplina.nome },
            { rotulo: 'Sala', valor: (horario) => horario.sala && horario.sala.nome },
            { rotulo: 'Turma', valor: (horario) => horario.turma && horario.turma.nome },
        ],
        campos: [
            {
                nome: 'turmaId',
                rotulo: 'Turma',
                tipo: 'select',
                obrigatorio: true,
                origem: { modelo: 'Turma', rotulo: (turma) => turma.nome, ordem: [['nome', 'ASC']] },
            },
            { nome: 'diaSemana', rotulo: 'Dia da semana', tipo: 'select', obrigatorio: true, valores: DIAS_DA_SEMANA },
            { nome: 'horaInicio', rotulo: 'Início', tipo: 'time', obrigatorio: true },
            { nome: 'horaFim', rotulo: 'Fim', tipo: 'time', obrigatorio: true },
            {
                nome: 'disciplinaId',
                rotulo: 'Disciplina',
                tipo: 'select',
                obrigatorio: true,
                origem: { modelo: 'Disciplina', rotulo: (disciplina) => disciplina.nome, ordem: [['nome', 'ASC']] },
            },
            {
                nome: 'salaId',
                rotulo: 'Sala / Laboratório',
                tipo: 'select',
                obrigatorio: true,
                origem: { modelo: 'Sala', rotulo: (sala) => sala.nome, ordem: [['nome', 'ASC']] },
            },
        ],
    },
};

module.exports = recursos;
