// Drop Atlas › Waystones: código de compartilhar (DQW1-…) e conversão do SET-UP do planner do Maxroll.
// Puro (sem Electron), para testar em scripts/check.js. Usado pelo main.js (pedido 'waystones').
//
// Código DropQuest ("DQW1-…"): as variantes do set-up (tier, mods, mapas, biomas, tábuas) em JSON comprimido
// (deflate) em base64 de URL. Ler aceita o código com espaços ou quebras de linha no meio.
//
// Maxroll: cada perfil do planner de estratégia é uma variante do SET-UP, em profile.farming =
//   { waystones: { tier, minMods, rolls, layouts, avoidLayouts, biomes, areaMods }, tablets: { types, must, optional, avoid } }
// Os códigos do jogo (ex.: "MapMonsterDamageAsFire", "Metadata/Items/TowerAugment/BreachAugment") viram os itens do
// data/waystones.json pela tabela "maxroll" (gerada por scripts/gerar-ids-maxroll.js). Roll escrito à mão ({ text })
// vira roll personalizado; o que não tiver par fica com o código/texto original.
const zlib = require('zlib');
const DQW = 'DQW1-';
const curto = (x, n) => String(x == null ? '' : x).slice(0, n);
const lista = (l, n = 60) => (Array.isArray(l) ? l : []).map(x => curto(x, 300)).filter(Boolean).slice(0, n);
const CAMPOS_LISTA = ['rolls', 'rollsEvitar', 'custom', 'mapasPref', 'mapasEvitar', 'biomas', 'area', 'tabObrig', 'tabRec', 'tabEvitar'];

// variante vinda de fora (código ou site): só os campos conhecidos, com limite de tamanho
function limpar(vs) {
  return (Array.isArray(vs) ? vs : []).slice(0, 20).map((v, i) => {
    v = v && typeof v === 'object' ? v : {};
    return { nome: curto(v.nome, 32), tier: Math.max(0, Math.min(16, Math.round(+v.tier || 0))), minMods: Math.max(1, Math.min(6, Math.round(+v.minMods || 1))),
      rolls: lista(v.rolls), rollsEvitar: lista(v.rollsEvitar), rxTodos: !!v.rxTodos, custom: lista(v.custom, 30), mapasPref: lista(v.mapasPref, 120), mapasEvitar: lista(v.mapasEvitar, 120),
      biomas: lista(v.biomas, 20), area: lista(v.area, 80), slots: [0, 1, 2].map(k => curto((v.slots || [])[k], 60)),
      tabObrig: lista(v.tabObrig), tabRec: lista(v.tabRec), tabEvitar: lista(v.tabEvitar), n: i + 1 };
  });
}
const temAlgo = v => v.tier || v.minMods > 1 || v.slots.some(Boolean) || CAMPOS_LISTA.some(c => v[c].length);

function paraCodigo(S) {
  const vs = limpar((S || {}).variantes);
  if (!vs.length) return null;
  return DQW + zlib.deflateRawSync(Buffer.from(JSON.stringify({ v: vs.map(({ n, ...x }) => x) }))).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function doCodigo(txt) {
  const c = String(txt || '').replace(/\s+/g, '');
  if (!c.startsWith(DQW)) return { erro: 'codigo-invalido' };
  let j; try { j = JSON.parse(zlib.inflateRawSync(Buffer.from(c.slice(DQW.length).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString('utf8')); } catch { return { erro: 'codigo-invalido' }; }
  const variantes = limpar(j && j.v);
  return variantes.length ? { variantes, fonte: 'codigo' } : { erro: 'codigo-invalido' };
}
// d = o JSON "data" do perfil do Maxroll (já lido); M = data/waystones.json → maxroll; nome = nome da estratégia
function doMaxroll(d, M, nome) {
  M = M || {};
  const por = (tab, l) => (Array.isArray(l) ? l : []).map(x => typeof x === 'string' ? ((tab || {})[x] || x) : null).filter(Boolean);
  const variantes = [];
  for (const p of (d && d.profiles) || []) {
    const f = p && p.farming; if (!f || typeof f !== 'object') continue;
    const w = f.waystones || {}, t = f.tablets || {}, rolls = Array.isArray(w.rolls) ? w.rolls : [];
    variantes.push({ nome: p.name, tier: w.tier, minMods: w.minMods,
      rolls: por(M.rolls, rolls), custom: rolls.filter(x => x && typeof x === 'object' && x.text).map(x => String(x.text)),
      mapasPref: por(M.mapas, w.layouts), mapasEvitar: por(M.mapas, w.avoidLayouts), biomas: por(M.biomas, w.biomes), area: por(M.area, w.areaMods),
      slots: [0, 1, 2].map(k => { const x = (t.types || [])[k]; return x ? ((M.tipos || {})[x] || '') : ''; }),
      tabObrig: por(M.tab, t.must), tabRec: por(M.tab, t.optional), tabEvitar: por(M.tab, t.avoid) });
  }
  const limpas = limpar(variantes).filter(temAlgo);
  if (!limpas.length) return { erro: 'sem-setup', nome: nome || '' };
  if (limpas.length === 1 && !limpas[0].nome) limpas[0].nome = curto(nome, 32);
  return { variantes: limpas, fonte: 'maxroll', nome: nome || '' };
}

module.exports = { DQW, limpar, paraCodigo, doCodigo, doMaxroll };
