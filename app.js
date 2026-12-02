require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const SequelizeStore = require('connect-session-sequelize')(session.Store);
const { engine } = require('express-handlebars');

const { sequelize } = require('./models');
const recursos = require('./config/recursos');
const helpersDoHandlebars = require('./helpers/handlebars');
const { exigirLogin, prepararVariaveisDaView } = require('./middlewares/autenticacao');
const autenticacaoRoutes = require('./routes/autenticacaoRoutes');
const apiRoutes = require('./routes/apiRoutes');
const criarRotasDoRecurso = require('./routes/recursoRoutes');

if (!process.env.SESSION_SECRET) {
    throw new Error('Variável SESSION_SECRET não definida. Veja o arquivo .env.example.');
}

const app = express();
const PORTA = process.env.PORT || 3000;
const OITO_HORAS_EM_MS = 8 * 60 * 60 * 1000;

// ---------- Handlebars ----------
app.engine('handlebars', engine({ defaultLayout: 'main', helpers: helpersDoHandlebars }));
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

// ---------- Middlewares globais ----------
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Sessões guardadas no próprio banco (Supabase), na tabela "Sessions".
const armazenamentoDeSessoes = new SequelizeStore({ db: sequelize });
app.use(
    session({
        secret: process.env.SESSION_SECRET,
        store: armazenamentoDeSessoes,
        resave: false,
        saveUninitialized: false,
        cookie: { httpOnly: true, sameSite: 'lax', maxAge: OITO_HORAS_EM_MS },
    })
);
app.use(prepararVariaveisDaView);

// ---------- Rotas públicas ----------
app.use('/api', apiRoutes);
app.use(autenticacaoRoutes);

// ---------- Rotas protegidas (exigem login) ----------
app.use(exigirLogin);

app.get('/', (req, res) => res.render('home'));

for (const chaveDoRecurso of Object.keys(recursos)) {
    app.use(`/${chaveDoRecurso}`, criarRotasDoRecurso(chaveDoRecurso));
}

// ---------- Erros ----------
app.use((req, res) => {
    res.status(404).render('erro', { codigo: 404, mensagem: 'Página não encontrada.' });
});

// eslint-disable-next-line no-unused-vars
app.use((erro, req, res, next) => {
    console.error(erro);
    res.status(500).render('erro', { codigo: 500, mensagem: 'Ocorreu um erro inesperado. Tente novamente.' });
});

// ---------- Inicialização ----------
async function iniciarServidor() {
    try {
        await sequelize.authenticate();
        await sequelize.sync(); // cria as tabelas que ainda não existem
        await armazenamentoDeSessoes.sync();

        app.listen(PORTA, () => console.log(`Servidor rodando em http://localhost:${PORTA}`));
    } catch (erro) {
        console.error('Erro ao conectar/inicializar o banco de dados:', erro);
        process.exit(1);
    }
}

iniciarServidor();
