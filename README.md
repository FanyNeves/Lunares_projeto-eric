# Lunares

Plataforma para ajudar alunos, professores e a secretaria na organização de horários de aula e salas.

**Equipe:** Ana Laura de Souza França, Maria Helena Oliveira Felix da Silva, Fany Neves da Vera Cruz.

## Tecnologias

HTML, CSS (Bootstrap 5), JavaScript, Node.js, Express, Sequelize, Handlebars, PostgreSQL no Supabase e React (Vite).

## Como rodar

### 1. Servidor (Express)

1. Crie um projeto no [Supabase](https://supabase.com) e copie a *connection string* em
   **Project Settings > Database > Connection string > URI** (prefira o *Session pooler*).
2. Copie `.env.example` para `.env` e preencha `DATABASE_URL` e `SESSION_SECRET`.
3. Instale e inicie:
   ```bash
   npm install
   npm start        # cria as tabelas automaticamente no Supabase
   npm run seed     # (opcional) popula com dados de exemplo
   ```
4. Acesse `http://localhost:3000`.

Usuários criados pelo seed:

| Perfil | E-mail | Senha |
|---|---|---|
| Admin/Gestão | admin@jaboatao.ifpe.edu.br | admin123 |
| Professor/Docente | havana.alves@jaboatao.ifpe.edu.br | havana123 |
| Aluno/Discente | mhofs@discente.ifpe.edu.br | mhofs123 |

Troque essas senhas antes de qualquer uso real. As senhas são gravadas com hash (bcrypt).

### 2. App React (lista de salas)

```bash
cd react-app
cp .env.example .env
npm install
npm run dev      # http://localhost:5173
```

O servidor Express precisa estar rodando. O React consome `GET /api/salas`.

## Models e associações

| Model | Tabela | Descrição |
|---|---|---|
| Usuario | usuarios | Login, perfil e (para alunos) a turma |
| DadosPessoais | dados_pessoais | Telefone, nascimento, endereço |
| Curso | cursos | Cursos da instituição |
| Turma | turmas | Turmas de um curso |
| Sala | salas | Salas de aula e laboratórios |
| Disciplina | disciplinas | Matérias, com professor |
| Horario | horarios | Aula: turma + disciplina + sala + dia/hora |
| TurmaDisciplina | turmas_disciplinas | Tabela da relação N-N |

- **1-1:** Usuario ↔ DadosPessoais
- **1-N:** Curso → Turma, Turma → Usuario (alunos), Usuario (professor) → Disciplina, Turma/Disciplina/Sala → Horario
- **N-N:** Turma ↔ Disciplina (via TurmaDisciplina)

## Autenticação e autorização

- **Login:** e-mail e senha, sessão em cookie (`express-session`), armazenada no próprio banco.
- **Autorização:** matriz perfil × recurso × ação em `config/permissoes.js`, aplicada pelo
  middleware `exigirPermissao`. O menu e os botões também só aparecem para quem tem permissão.

| Perfil | Acesso |
|---|---|
| Admin/Gestão | Tudo (CRUD completo em todos os recursos) |
| Professor/Docente | Vê salas, disciplinas, turmas e cursos; cria e edita horários |
| Aluno/Discente | Apenas consulta; vê só os horários da própria turma |

Quem tenta abrir uma página sem permissão recebe a tela 403.

## Estrutura

```
app.js                  Inicialização do servidor
config/                 Banco, perfis, permissões e descrição dos CRUDs (recursos.js)
models/                 Models Sequelize e associações (index.js)
controllers/            CrudController (genérico), Autenticação, API
middlewares/            Login e autorização
routes/                 Rotas de autenticação, API e dos CRUDs
views/                  Handlebars (layouts, partials, crud/)
seeders/                Dados de exemplo
react-app/              App React extra
```

Para criar um novo CRUD, basta descrever o recurso em `config/recursos.js`, liberar as ações em
`config/permissoes.js` e (se for um model novo) registrá-lo em `models/index.js`.
