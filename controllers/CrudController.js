const modelos = require('../models');
const recursos = require('../config/recursos');
const { montarPermissoesParaView } = require('../config/permissoes');
const { formatarCelula, formatarHora } = require('../utils/formatadores');
const { traduzirErro } = require('../utils/tratamentoDeErros');

function capitalizar(texto) {
    return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// Controller genérico: listar, criar, editar e excluir qualquer recurso descrito em config/recursos.js.
class CrudController {
    constructor(chaveDoRecurso) {
        this.chave = chaveDoRecurso;
        this.recurso = recursos[chaveDoRecurso];
        this.Modelo = modelos[this.recurso.modelo];
        this.associacoesMultiplas = this.recurso.campos
            .filter((campo) => campo.tipo === 'multiselect')
            .map((campo) => campo.associacao);
    }

    // ---------- Ações das rotas ----------

    listar = async (req, res, next) => {
        try {
            const usuarioLogado = req.session.usuario;
            const filtro = this.recurso.filtroListagem ? this.recurso.filtroListagem(usuarioLogado) : {};

            const registros = await this.Modelo.findAll({
                where: filtro,
                include: this.recurso.incluir || [],
                order: this.recurso.ordem || [['id', 'ASC']],
            });

            res.render('crud/lista', {
                chave: this.chave,
                titulo: this.recurso.titulo,
                rotuloNovo: this.recurso.rotuloNovo,
                singular: this.recurso.singular,
                pode: montarPermissoesParaView(usuarioLogado.perfil, this.chave),
                rotulosDasColunas: this.recurso.colunas.map((coluna) => coluna.rotulo),
                linhas: registros.map((registro) => ({
                    id: registro.id,
                    celulas: this.recurso.colunas.map((coluna) => formatarCelula(coluna.valor(registro))),
                })),
            });
        } catch (erro) {
            next(erro);
        }
    };

    exibirFormularioNovo = async (req, res, next) => {
        try {
            await this.renderizarFormulario(res, { registro: null });
        } catch (erro) {
            next(erro);
        }
    };

    criar = async (req, res, next) => {
        const { dados, associacoes } = this.extrairDadosDoFormulario(req.body, false);
        try {
            const registro = await this.Modelo.create(dados);
            await this.sincronizarAssociacoes(registro, associacoes);
            this.avisar(req, 'success', `${this.recurso.singular} cadastrado com sucesso.`);
            res.redirect(`/${this.chave}`);
        } catch (erro) {
            await this.tratarErroDoFormulario(erro, req, res, next, null);
        }
    };

    exibirFormularioEdicao = async (req, res, next) => {
        try {
            const registro = await this.buscarRegistro(req.params.id, true);
            if (!registro) return this.responderNaoEncontrado(res);
            await this.renderizarFormulario(res, { registro });
        } catch (erro) {
            next(erro);
        }
    };

    atualizar = async (req, res, next) => {
        let registro;
        try {
            registro = await this.buscarRegistro(req.params.id, false);
            if (!registro) return this.responderNaoEncontrado(res);

            const { dados, associacoes } = this.extrairDadosDoFormulario(req.body, true);
            await registro.update(dados);
            await this.sincronizarAssociacoes(registro, associacoes);
            this.avisar(req, 'success', `${this.recurso.singular} atualizado com sucesso.`);
            res.redirect(`/${this.chave}`);
        } catch (erro) {
            await this.tratarErroDoFormulario(erro, req, res, next, registro);
        }
    };

    excluir = async (req, res, next) => {
        try {
            const registro = await this.buscarRegistro(req.params.id, false);
            if (!registro) return this.responderNaoEncontrado(res);

            const motivoDoBloqueio = this.recurso.impedirExclusao
                ? this.recurso.impedirExclusao(registro, req.session.usuario)
                : null;
            if (motivoDoBloqueio) {
                this.avisar(req, 'danger', motivoDoBloqueio);
                return res.redirect(`/${this.chave}`);
            }

            await registro.destroy();
            this.avisar(req, 'success', `${this.recurso.singular} excluído com sucesso.`);
            res.redirect(`/${this.chave}`);
        } catch (erro) {
            const erroTraduzido = traduzirErro(erro);
            if (!erroTraduzido.esperado) return next(erro);
            this.avisar(req, 'danger', erroTraduzido.mensagem);
            res.redirect(`/${this.chave}`);
        }
    };

    // ---------- Apoio: busca e gravação ----------

    buscarRegistro(id, comAssociacoesMultiplas) {
        const include = comAssociacoesMultiplas ? this.associacoesMultiplas : [];
        return this.Modelo.findByPk(id, { include });
    }

    // Converte o corpo do formulário em dados do model + listas de ids das associações N-N.
    extrairDadosDoFormulario(corpo, emEdicao) {
        const dados = {};
        const associacoes = {};

        for (const campo of this.recurso.campos) {
            if (campo.tipo === 'multiselect') {
                associacoes[campo.associacao] = [].concat(corpo[campo.nome] || []).map(Number);
                continue;
            }

            if (campo.tipo === 'checkbox') {
                dados[campo.nome] = corpo[campo.nome] === 'on';
                continue;
            }

            let valor = corpo[campo.nome];
            if (typeof valor === 'string' && campo.tipo !== 'password') valor = valor.trim();

            if (valor === undefined || valor === '') {
                if (campo.manterSeVazio && emEdicao) continue; // ex.: senha em branco mantém a atual
                valor = null; // evita gravar '' em colunas únicas, numéricas ou de chave estrangeira
            }
            dados[campo.nome] = valor;
        }

        return { dados, associacoes };
    }

    async sincronizarAssociacoes(registro, associacoes) {
        for (const [alias, ids] of Object.entries(associacoes)) {
            await registro[`set${capitalizar(alias)}`](ids);
        }
    }

    async tratarErroDoFormulario(erro, req, res, next, registro) {
        const erroTraduzido = traduzirErro(erro);
        if (!erroTraduzido.esperado) return next(erro);

        try {
            await this.renderizarFormulario(res, {
                registro,
                valoresEnviados: req.body,
                mensagemDeErro: erroTraduzido.mensagem,
                status: 422,
            });
        } catch (erroDeRenderizacao) {
            next(erroDeRenderizacao);
        }
    }

    // ---------- Apoio: montagem do formulário ----------

    async renderizarFormulario(res, { registro, valoresEnviados = null, mensagemDeErro = null, status = 200 }) {
        const emEdicao = Boolean(registro);
        const campos = await this.montarCampos(registro, valoresEnviados);

        res.status(status).render('crud/formulario', {
            chave: this.chave,
            tituloDoFormulario: emEdicao ? `Editar ${this.recurso.singular}` : this.recurso.rotuloNovo,
            textoDoBotao: emEdicao ? 'Atualizar' : 'Salvar',
            acao: emEdicao ? `/${this.chave}/${registro.id}` : `/${this.chave}`,
            campos,
            mensagemDeErro,
        });
    }

    montarCampos(registro, valoresEnviados) {
        const emEdicao = Boolean(registro);

        return Promise.all(
            this.recurso.campos.map(async (campo) => {
                const valor = valoresEnviados
                    ? this.obterValorEnviado(campo, valoresEnviados)
                    : this.obterValorSalvo(campo, registro);
                const senhaOpcionalNaEdicao = emEdicao && campo.manterSeVazio;

                const campoPronto = {
                    ...campo,
                    valor,
                    obrigatorio: Boolean(campo.obrigatorio) && !senhaOpcionalNaEdicao,
                    ajuda: senhaOpcionalNaEdicao ? 'Deixe em branco para manter a senha atual.' : campo.ajuda,
                };

                if (campo.tipo === 'select' || campo.tipo === 'multiselect') {
                    campoPronto.opcoes = await this.carregarOpcoes(campo, valor);
                }
                return campoPronto;
            })
        );
    }

    obterValorEnviado(campo, corpo) {
        if (campo.tipo === 'multiselect') return [].concat(corpo[campo.nome] || []);
        if (campo.tipo === 'checkbox') return corpo[campo.nome] === 'on';
        if (campo.tipo === 'password') return '';
        return corpo[campo.nome] === undefined ? '' : corpo[campo.nome];
    }

    obterValorSalvo(campo, registro) {
        if (!registro) {
            if (campo.tipo === 'multiselect') return [];
            if (campo.tipo === 'checkbox') return Boolean(campo.padrao);
            return campo.padrao === undefined ? '' : campo.padrao;
        }

        switch (campo.tipo) {
            case 'multiselect':
                return registro[campo.associacao].map((item) => item.id);
            case 'checkbox':
                return Boolean(registro[campo.nome]);
            case 'password':
                return '';
            case 'time':
                return formatarHora(registro[campo.nome]);
            default: {
                const valor = registro[campo.nome];
                return valor === null || valor === undefined ? '' : valor;
            }
        }
    }

    async carregarOpcoes(campo, valorSelecionado) {
        const selecionados = [].concat(valorSelecionado).map(String);
        let opcoes;

        if (campo.valores) {
            opcoes = campo.valores.map((valor) => ({ valor, rotulo: valor }));
        } else {
            const { modelo, rotulo, filtro = {}, ordem = [['id', 'ASC']] } = campo.origem;
            const registros = await modelos[modelo].findAll({ where: filtro, order: ordem });
            opcoes = registros.map((registro) => ({ valor: registro.id, rotulo: rotulo(registro) }));
        }

        return opcoes.map((opcao) => ({ ...opcao, selecionado: selecionados.includes(String(opcao.valor)) }));
    }

    // ---------- Apoio: respostas ----------

    avisar(req, tipo, texto) {
        req.session.mensagem = { tipo, texto };
    }

    responderNaoEncontrado(res) {
        res.status(404).render('erro', { codigo: 404, mensagem: 'Registro não encontrado.' });
    }
}

module.exports = CrudController;
