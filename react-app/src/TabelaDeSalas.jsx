export default function TabelaDeSalas({ salas }) {
  if (salas.length === 0) {
    return <p className="aviso">Nenhuma sala encontrada.</p>;
  }

  return (
    <div className="tabela-container">
      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>Tipo</th>
            <th className="coluna-numero">Capacidade</th>
            <th>Situação</th>
          </tr>
        </thead>
        <tbody>
          {salas.map((sala) => (
            <tr key={sala.id}>
              <td className="destaque">{sala.nome}</td>
              <td>{sala.tipo}</td>
              <td className="coluna-numero">{sala.capacidade ?? '—'}</td>
              <td>
                <span className={sala.disponivel ? 'selo selo-disponivel' : 'selo selo-ocupada'}>
                  {sala.disponivel ? 'Disponível' : 'Ocupada'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
