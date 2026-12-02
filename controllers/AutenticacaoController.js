const { Usuario } = require('../models');

class AutenticacaoController {
    exibirLogin = (req, res) => {
        if (req.session.usuario) return res.redirect('/');
        res.render('login', { layout: 'autenticacao' });
    };

    entrar = async (req, res, next) => {
        const email = String(req.body.email || '').trim().toLowerCase();
        const senha = String(req.body.senha || '');

        try {
            const usuario = await Usuario.findOne({ where: { email } });
            const credenciaisValidas = usuario && (await usuario.verificarSenha(senha));

            if (!credenciaisValidas) {
                return res.status(401).render('login', {
                    layout: 'autenticacao',
                    mensagemDeErro: 'E-mail ou senha inválidos.',
                    email,
                });
            }

            // Gera um novo ID de sessão ao logar (evita fixação de sessão).
            req.session.regenerate((erroDaSessao) => {
                if (erroDaSessao) return next(erroDaSessao);

                req.session.usuario = {
                    id: usuario.id,
                    nome: usuario.nome,
                    perfil: usuario.perfil,
                    turmaId: usuario.turmaId,
                };
                req.session.save((erroAoSalvar) => (erroAoSalvar ? next(erroAoSalvar) : res.redirect('/')));
            });
        } catch (erro) {
            next(erro);
        }
    };

    sair = (req, res, next) => {
        req.session.destroy((erro) => {
            if (erro) return next(erro);
            res.clearCookie('connect.sid');
            res.redirect('/login');
        });
    };
}

module.exports = new AutenticacaoController();
