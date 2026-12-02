import { useEffect, useMemo, useState } from 'react';
import TabelaDeSalas from './TabelaDeSalas.jsx';

const URL_DA_API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export default function App() {
  const [salas, setSalas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [mensagemDeErro, setMensagemDeErro] = useState('');
  const [termoDeBusca, setTermoDeBusca] = useState('');

  useEffect(() => {
    async function carregarSalas() {
      try {
        const resposta = await fetch(`${URL_DA_API}/api/salas`);
        if (!resposta.ok) throw new Error(`Falha na requisição (${resposta.status}).`);
        setSalas(await resposta.json());
      } catch (erro) {
        setMensagemDeErro(`Não foi possível carregar as salas. ${erro.message}`);
      } finally {
        setCarregando(false);
      }
    }

    carregarSalas();
  }, []);

  const salasFiltradas = useMemo(() => {
    const termo = termoDeBusca.trim().toLowerCase();
    if (!termo) return salas;
    return salas.filter(
      (sala) => sala.nome.toLowerCase().includes(termo) || sala.tipo.toLowerCase().includes(termo)
    );
  }, [salas, termoDeBusca]);

  return (
    <div className="pagina">
      <header className="cabecalho">
        <h1>&#9790; Lunares</h1>
        <p>Salas e laboratórios</p>
      </header>

      <main className="cartao">
        <input
          type="search"
          className="campo-busca"
          placeholder="Buscar por nome ou tipo..."
          value={termoDeBusca}
          onChange={(evento) => setTermoDeBusca(evento.target.value)}
        />

        {carregando && <p className="aviso">Carregando...</p>}
        {mensagemDeErro && <p className="aviso aviso-erro">{mensagemDeErro}</p>}
        {!carregando && !mensagemDeErro && <TabelaDeSalas salas={salasFiltradas} />}
      </main>
    </div>
  );
}
