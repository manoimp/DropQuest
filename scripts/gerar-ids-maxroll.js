// Liga os códigos internos do jogo que o planner de estratégia do Maxroll grava (ex.: "MapMonsterDamageAsFire",
// "TowerPackSizeIncrease1", "Metadata/Items/TowerAugment/BreachAugment") aos itens de data/waystones.json, para o
// botão "Importar do Maxroll" da aba Waystones montar o set-up igual ao do site.
// Grava o resultado em data/waystones.json, no campo "maxroll". Rodar depois de gerar-waystones.js (patch novo):
//   node scripts/gerar-ids-maxroll.js
// Fontes: scripts/maxroll-waystones-ids.json (código do jogo → texto em inglês de cada modificador de Waystone e de
// Tábua, como o planner mostra; conferido no planner em 10/12/2026) e a lista pública de mapas, biomas e conteúdos de
// área do planner (assets-ng.maxroll.gg/poe2planner/game/endgame.json). O que não casar fica com o texto em inglês.
const fs = require('fs'), path = require('path');
const ARQ = path.join(__dirname, '..', 'data', 'waystones.json');
const ENDGAME = 'https://assets-ng.maxroll.gg/poe2planner/game/endgame.json';

// mesmo texto com números diferentes ("an additional" = "1 additional", "(5–24)%" = "#", plural) vira a mesma chave
const normal = (s, semNumero) => {
  let t = String(s).toLowerCase().replace(/[–—]/g, '-').replace(/\ban\b/g, '1').replace(/(\w)s\b/g, '$1');
  if (semNumero) t = t.replace(/\(?[-+]?\d+(\.\d+)?(\s*-\s*[-+]?\d+(\.\d+)?)?\)?%?/g, '#').replace(/-#/g, '#');
  return t.replace(/[+()]/g, '').replace(/\s+/g, ' ').trim();
};
// o modificador do Maxroll ("linha 1 / linha 2") casa com o nosso que tem todas as linhas; primeiro com os números
// iguais, depois só pelo texto. Cada modificador nosso é usado uma vez só.
function casar(lista, nossos, chave) {
  const saida = {}, usados = new Set(); let semPar = 0;
  for (const semNumero of [false, true]) {
    for (const [id, txt] of Object.entries(lista)) {
      if (id in saida) continue;
      const linhas = txt.split(' / ').map(l => normal(l, semNumero));
      const m = nossos.find(x => !usados.has(chave(x)) && linhas.every(l => x.en.some(e => normal(e, semNumero) === l)));
      if (m) { saida[id] = chave(m); usados.add(chave(m)); }
    }
  }
  for (const [id, txt] of Object.entries(lista)) if (!(id in saida)) { saida[id] = txt.replace(/ \/ /g, ' | '); semPar++; }
  return { saida, semPar };
}

(async () => {
  const d = JSON.parse(fs.readFileSync(ARQ, 'utf8'));
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'maxroll-waystones-ids.json'), 'utf8'));
  const r = await fetch(ENDGAME, { headers: { 'User-Agent': 'DropQuest (github.com/manoimp/DropQuest)' } });
  if (!r.ok) throw new Error('endgame.json: ' + r.status);
  const eg = await r.json();
  const chaveMod = m => m.en.join(' | ');
  const rolls = casar(ids.rolls, d.mods, chaveMod), tab = casar(ids.tab, d.tabuas.mods, chaveMod);
  const tipos = {}; for (const [meta, nome] of Object.entries(ids.tipos)) { const t = d.tabuas.tipos.find(x => x.en === nome); if (t) tipos[meta] = t.id; }
  const area = {}; for (const a of eg.areaModifiers || []) { const n = d.area.find(x => x.en.toLowerCase() === String(a.name).toLowerCase()); area[a.id] = n ? n.en : a.name; }
  const biomas = {}; for (const b of eg.biomes || []) biomas[b.id] = d.biomas.find(x => x.toLowerCase() === String(b.name).toLowerCase()) || b.name;
  const mapas = {}; for (const m of eg.maps || []) { const n = d.mapas.find(x => x.id === m.id || x.en === m.name); if (n) mapas[m.id] = n.id; }
  d.maxroll = { rolls: rolls.saida, tab: tab.saida, tipos, area, biomas, mapas };
  fs.writeFileSync(ARQ, JSON.stringify(d));
  console.log(`Waystones: ${Object.keys(rolls.saida).length} (${rolls.semPar} só com texto) · Tábuas: ${Object.keys(tab.saida).length} (${tab.semPar} só com texto) · tipos ${Object.keys(tipos).length} · áreas ${Object.keys(area).length} · biomas ${Object.keys(biomas).length} · mapas ${Object.keys(mapas).length}/${(eg.maps || []).length}`);
})().catch(e => { console.error(e.message); process.exit(1); });
