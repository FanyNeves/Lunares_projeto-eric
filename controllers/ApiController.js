const { Sala } = require('../models');

class ApiController {
    // Lista todas as salas. Consumida pelo app React (react-app).
    listarSalas = async (req, res) => {
        try {
            const salas = await Sala.findAll({
                attributes: ['id', 'nome', 'tipo', 'capacidade', 'disponivel'],
                order: [['nome', 'ASC']],
            });
            res.json(salas);
        } catch (erro) {
            console.error(erro);
            res.status(500).json({ erro: 'Não foi possível carregar as salas.' });
        }
    };
}

module.exports = new ApiController();
