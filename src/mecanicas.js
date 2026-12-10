// Top 5 mecânicas lucrativas: lê os preços que o servidor do DropQuest publica (poe.ninja, ver src/precos.js) e
// ordena as mecânicas do endgame pelo mercado dos drops delas. Não existe dado público de "quantos jogadores
// farmam cada mecânica"; o ranking mostra onde o mercado está pagando agora:
//   volume   = quanto se negocia dos drops da mecânica (na moeda principal da liga, ex.: divinas)
//   tendência = variação de preço em 7 dias, pesada pelo volume de cada item
//   nota     = volume × (1 + tendência/200), com a tendência limitada a ±60% para um item só não mandar no ranking
// Puro: recebe os dados da liga e devolve o ranking (roda no app e nos testes).
'use strict';

// cada mecânica: as categorias do poe.ninja onde moram os drops dela e o ícone (assets/mecanicas)
const MECANICAS = [
  { id: 'ritual', icone: 'RitualRune.webp', cats: ['Ritual'] },
  { id: 'abismo', icone: 'Abyss.webp', cats: ['Abyss'] },
  { id: 'breach', icone: 'Breach.webp', cats: ['Breach'], frag: /breach/i },
  { id: 'delirium', icone: 'DeliriumMirror.webp', cats: ['Delirium'], frag: /simulacrum|delirium/i },
  { id: 'expedicao', icone: null, cats: ['Expedition'] },
  { id: 'essencias', icone: 'Essence.webp', cats: ['Essences'] }
];

const limitar = (x, a, b) => Math.max(a, Math.min(b, x));

function rankear(dados, nomesPt) {
  const cats = (dados && dados.categorias) || {};
  const lista = MECANICAS.map(m => {
    const itens = [];
    for (const c of m.cats) for (const it of (cats[c] || {}).itens || []) itens.push(it);
    if (m.frag) for (const it of (cats.Fragments || {}).itens || []) if (m.frag.test(it.nome)) itens.push(it);
    const ok = itens.filter(x => x.v != null && x.vol > 0);
    const volume = ok.reduce((s, x) => s + x.vol, 0);
    const comT = ok.filter(x => x.d7t != null), volT = comT.reduce((s, x) => s + x.vol, 0);
    const tendencia = volT ? comT.reduce((s, x) => s + x.vol * limitar(x.d7t, -100, 300), 0) / volT : 0;
    const nota = volume * (1 + limitar(tendencia, -60, 60) / 200);
    const destaques = ok.slice().sort((a, b) => b.vol - a.vol).slice(0, 3)
      .map(x => ({ nome: x.nome, nomePt: (nomesPt && nomesPt[x.nome]) || null, icone: x.icone || '', v: x.v, d7t: x.d7t }));
    return { id: m.id, icone: m.icone, volume, tendencia, nota, itens: ok.length, destaques };
  }).filter(m => m.itens > 0);
  lista.sort((a, b) => b.nota - a.nota);
  return {
    liga: dados && (dados.nome || dados.liga), gerado: dados && dados.gerado,
    moeda: dados && dados.core ? dados.core.primaria : 'divine',
    top: lista.slice(0, 5), resto: lista.slice(5)
  };
}

// a liga do ranking: a temporada atual (a primeira liga que não é Standard/Hardcore), senão Standard
function ligaDoRanking(indice) {
  const ls = (indice && indice.ligas) || [];
  const temporada = ls.find(l => !/standard|hardcore|\bhc\b|ssf/i.test(l.id));
  return (temporada || ls.find(l => l.id === 'Standard') || ls[0] || { id: 'Standard' }).id;
}

module.exports = { MECANICAS, rankear, ligaDoRanking };
