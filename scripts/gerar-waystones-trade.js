// Gera data/waystones-trade.json: para cada mod de Waystone e de Tábua (data/waystones.json), o filtro do trade
// oficial do PoE2 (o "stat id" da lista pública /api/trade2/data/stats). Com ele, o botão "Abrir no trade" da aba
// Waystones monta o link do site com os filtros prontos (?q=), sem o app fazer busca nenhuma.
//
// Uso: node scripts/gerar-waystones-trade.js <stats.json>
//   <stats.json>: a lista de stats do trade (a mesma que o app guarda em trade-stats.json nos dados do usuário).
//
// O trade escreve os mods no singular e com o número genérico ("Area contains an additional Essence"), e onde o mod
// diz "reduced/less/slower" o trade usa "increased/more/faster" com valor negativo. A comparação ignora isso.
'use strict';
const fs = require('fs');
const path = require('path');

const arqStats = process.argv[2];
if (!arqStats) { console.error('uso: node scripts/gerar-waystones-trade.js <stats.json>'); process.exit(1); }
const stats = JSON.parse(fs.readFileSync(arqStats, 'utf8'));
const W = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'waystones.json'), 'utf8'));

const TROCA = { less: 'more', reduced: 'increased', slower: 'faster', fewer: 'more', an: '#', a: '#', one: '#' };
function chave(t) {
  return String(t).toLowerCase()
    .replace(/\([^)]*[a-z][^)]*\)/g, ' ')   // observação entre parênteses no trade, ex.: "(Gold Piles)"
    .replace(/\([^)]*\)/g, '#').replace(/[+-]?\d+(?:\.\d+)?/g, '#').replace(/[+-]#/g, '#')
    .replace(/[^a-z#%' ]+/g, ' ').split(/\s+/).filter(Boolean)
    .map(w => TROCA[w] || w).map(w => w.length >= 4 ? w.replace(/ies$/, 'y').replace(/(ss|x)es$/, '$1').replace(/(?<!s)s$/, '') : w)
    .join(' ').replace(/\barea\b/g, 'map').replace(/\bin this map\b/g, 'in map').trim();
}
// índice: só os explícitos (é como os mods de Waystone e de Tábua aparecem no trade)
const indice = new Map();
for (const g of stats.result || []) {
  if (g.id !== 'explicit') continue;
  for (const e of g.entries || []) { const k = chave(e.text); if (!indice.has(k)) indice.set(k, e.id); }
}
function achar(m) {
  const t = m.en[0];
  for (const k of [chave(t), chave(t).replace(/\bin map\b/, '').trim(), chave(t) + ' in map']) if (indice.has(k)) return indice.get(k);
  return null;
}
const out = { fonte: 'Lista de filtros do trade oficial do Path of Exile 2 (/api/trade2/data/stats), cruzada com data/waystones.json', gerado: new Date().toISOString().slice(0, 10), mods: {}, tabuas: {}, faltam: [] };
for (const [campo, mods] of [['mods', W.mods], ['tabuas', W.tabuas.mods]]) {
  for (const m of mods) {
    const id = achar(m), k = m.en.join(' | ');
    if (id) out[campo][k] = id; else out.faltam.push(campo + ': ' + m.en[0]);
  }
}
fs.writeFileSync(path.join(__dirname, '..', 'data', 'waystones-trade.json'), JSON.stringify(out, null, 1));
console.log(`Waystones: ${Object.keys(out.mods).length}/${W.mods.length} · Tábuas: ${Object.keys(out.tabuas).length}/${W.tabuas.mods.length}`);
for (const f of out.faltam) console.log('  sem filtro:', f);
