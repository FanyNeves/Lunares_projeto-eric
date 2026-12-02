require('dotenv').config();
const { Sequelize } = require('sequelize');

if (!process.env.DATABASE_URL) {
    throw new Error(
        'Variável DATABASE_URL não definida. Copie .env.example para .env e preencha com a string de conexão do Supabase.'
    );
}

// Banco remoto: PostgreSQL hospedado no Supabase (exige SSL).
const sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    logging: false,
    define: { underscored: true },
    dialectOptions: {
        ssl: { require: true, rejectUnauthorized: false },
    },
});

module.exports = sequelize;
