// "07:00:00" -> "07:00"
function formatarHora(valor) {
    return valor ? String(valor).slice(0, 5) : '';
}

// "2005-03-27" -> "27/03/2005"
function formatarData(valor) {
    if (!valor) return '';
    const [ano, mes, dia] = String(valor).split('-');
    return `${dia}/${mes}/${ano}`;
}

// Converte qualquer valor em texto amigável para as células da tabela.
function formatarCelula(valor) {
    if (valor === null || valor === undefined || valor === '') return '—';
    if (typeof valor === 'boolean') return valor ? 'Sim' : 'Não';
    return String(valor);
}

module.exports = { formatarHora, formatarData, formatarCelula };
