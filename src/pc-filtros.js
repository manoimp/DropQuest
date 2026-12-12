// Filtros do Price check (no estilo do PoE2 Overlay / Exiled Exchange 2): lê do item copiado os valores que viram
// filtro no trade oficial (qualidade, nível do item, nível requerido, soquetes, DPS da arma, defesas da armadura,
// tier da Pedra-guia, nível da gema) e monta a consulta do trade2 (query.filters / query.stats) com o que a pessoa
// marcou na janelinha. Puro (sem Electron): roda no app e no scripts/check.js.
'use strict';

// classe do item (inglês do jogo) → categoria do trade2 (type_filters.category), usada em "qualquer base do mesmo tipo"
const CATEGORIA = {
  Claws: 'weapon.claw', Daggers: 'weapon.dagger', 'One Hand Swords': 'weapon.onesword', 'One Hand Axes': 'weapon.oneaxe', 'One Hand Maces': 'weapon.onemace',
  Spears: 'weapon.spear', Flails: 'weapon.flail', 'Two Hand Swords': 'weapon.twosword', 'Two Hand Axes': 'weapon.twoaxe', 'Two Hand Maces': 'weapon.twomace',
  Quarterstaves: 'weapon.warstaff', Talismans: 'weapon.talisman', Bows: 'weapon.bow', Crossbows: 'weapon.crossbow', Wands: 'weapon.wand', Sceptres: 'weapon.sceptre', Staves: 'weapon.staff',
  Helmets: 'armour.helmet', 'Body Armours': 'armour.chest', Gloves: 'armour.gloves', Boots: 'armour.boots', Quivers: 'armour.quiver', Shields: 'armour.shield', Foci: 'armour.focus', Bucklers: 'armour.buckler',
  Amulets: 'accessory.amulet', Belts: 'accessory.belt', Rings: 'accessory.ring',
  'Skill Gems': 'gem.activegem', 'Support Gems': 'gem.supportgem', 'Meta Gems': 'gem.metagem', Jewels: 'jewel',
  'Life Flasks': 'flask.life', 'Mana Flasks': 'flask.mana', Charms: 'flask.charm',
  Waystones: 'map.waystone', Tablets: 'map.tablet', 'Precursor Tablets': 'map.tablet', Relics: 'sanctum.relic', Omens: 'currency.omen'
};
// em que grupo do trade2 cada filtro mora
const GRUPO = {
  quality: 'type_filters', ilvl: 'type_filters', lvl: 'req_filters', rune_sockets: 'equipment_filters',
  pdps: 'equipment_filters', edps: 'equipment_filters', dps: 'equipment_filters', aps: 'equipment_filters', crit: 'equipment_filters',
  ar: 'equipment_filters', ev: 'equipment_filters', es: 'equipment_filters', block: 'equipment_filters', spirit: 'equipment_filters',
  map_tier: 'map_filters', gem_level: 'misc_filters', gem_sockets: 'misc_filters'
};
// ordem em que aparecem na janelinha (por tipo de item)
const ORDEM = ['map_tier', 'gem_level', 'pdps', 'edps', 'dps', 'aps', 'crit', 'ar', 'ev', 'es', 'block', 'spirit', 'quality', 'ilvl', 'lvl', 'rune_sockets', 'gem_sockets'];

// propriedades do item (inglês e português) → chave
const PROPS = [
  [/^(quality|qualidade)$/i, 'quality'],
  [/^(physical damage|dano f[ií]sico)$/i, 'fis'],
  [/^(elemental damage|dano elemental|fire damage|cold damage|lightning damage|dano de fogo|dano de frio|dano de gelo|dano de raio|dano de rel[aâ]mpago|dano el[eé]trico)$/i, 'ele'],
  [/^(chaos damage|dano de caos)$/i, 'caos'],
  [/^(critical (hit|strike) chance|chance de (golpe|acerto|ataque) cr[ií]tico)$/i, 'crit'],
  [/^(attacks per second|ataques por segundo)$/i, 'aps'],
  [/^(armour|armor|armadura)$/i, 'ar'],
  [/^(evasion rating|evasion|evas[aã]o|taxa de evas[aã]o)$/i, 'ev'],
  [/^(energy shield|escudo de energia)$/i, 'es'],
  [/^(block chance|chance de bloqueio)$/i, 'block'],
  [/^(spirit|esp[ií]rito)$/i, 'spirit'],
  [/^(waystone tier|tier da pedra-guia|grau da pedra-guia|n[ií]vel da pedra-guia)$/i, 'map_tier'],
  [/^(sockets|soquetes|encaixes)$/i, 'soquetes']
];

// "1.234" (milhar), "1,20" (vírgula decimal), "+20%" → número
function numero(s) {
  let t = String(s == null ? '' : s).trim().replace(/^\+/, '').replace(/%$/, '');
  if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  else if (/,/.test(t) && /\./.test(t)) t = t.replace(/\./g, '').replace(',', '.');
  else t = t.replace(',', '.');
  const v = parseFloat(t);
  return isFinite(v) ? v : null;
}
// "120-210", "13-16, 20-30 (cold)" → soma das médias de cada faixa
function mediaFaixas(s) {
  let soma = 0, achou = false;
  for (const m of String(s || '').matchAll(/(\d+(?:[.,]\d+)?)\s*[-–]\s*(\d+(?:[.,]\d+)?)/g)) { soma += (numero(m[1]) + numero(m[2])) / 2; achou = true; }
  return achou ? soma : null;
}
const r1 = v => Math.round(v * 10) / 10;
// qualidade máxima (20%), como os outros price checks: o DPS físico e as defesas valem o que a peça terá com 20% de
// qualidade. A qualidade soma com o "% increased" local do próprio item (arma: dano físico; armadura: a defesa).
const QMAX = 20;
const INC_FIS = [/(\d+)% increased Physical Damage/i, /dano f[ií]sico aumentado em (\d+)%/i];
const INC_DEF = {
  ar: [/(\d+)% increased Armour\b/i, /armadura(?: e (?:evas[aã]o|escudo de energia))? aumentad[oa]s? em (\d+)%/i],
  ev: [/(\d+)% increased (?:Armour and )?Evasion/i, /(?:armadura e )?evas[aã]o(?: e escudo de energia)? aumentad[oa]s? em (\d+)%/i, /(\d+)% increased Evasion and Energy Shield/i],
  es: [/(\d+)% increased (?:(?:Armour|Evasion) and )?Energy Shield/i, /(?:(?:armadura|evas[aã]o) e )?escudo de energia aumentad[oa]s? em (\d+)%/i]
};
// soma do "% increased" do item que bate com algum dos padrões (cada linha conta uma vez)
function incDe(mods, padroes) {
  let soma = 0;
  for (const m of mods || []) { const t = String(m.texto || m || ''); for (const re of padroes) { const x = re.exec(t); if (x) { soma += +x[1]; break; } } }
  return soma;
}
const fatorQ = (q, inc) => (100 + inc + QMAX) / (100 + inc + q);

// item lido (src/item-texto.js) → { categoria, tipo: 'arma'|'armadura'|'pedra'|'gema'|'outro', valores: { chave: número } }
function lerFiltros(item) {
  const it = item || {}, valores = {}, bruto = {};
  const classe = it.classeEn || it.classe || '';
  const categoria = CATEGORIA[classe] || null;
  for (const p of it.props || []) {
    const k = (PROPS.find(([re]) => re.test(String(p.nome || '').trim())) || [])[1]; if (!k) continue;
    if (k === 'fis' || k === 'ele' || k === 'caos') { const v = mediaFaixas(p.valor); if (v != null) bruto[k] = (bruto[k] || 0) + v; continue; }
    if (k === 'soquetes') { const n = (String(p.valor).match(/\b[A-Z]\b/g) || []).length; if (n) bruto.soquetes = n; continue; }
    const v = numero(String(p.valor).split(/\s/)[0]); if (v != null) valores[k] = v;
  }
  const tipo = /^weapon\./.test(categoria || '') ? 'arma' : /^armour\./.test(categoria || '') ? 'armadura' : categoria === 'map.waystone' ? 'pedra'
    : /^gem\./.test(categoria || '') || it.raridade === 'Gem' ? 'gema' : 'outro';
  // qualidade máxima: sem qualidade ainda vale 0%; item corrompido não muda mais a qualidade
  const q = valores.quality || 0, sobeQ = q < QMAX && !it.corrompido && (tipo === 'arma' || tipo === 'armadura');
  let q20 = false;
  if (sobeQ && tipo === 'arma' && bruto.fis) { bruto.fis *= fatorQ(q, incDe([...(it.mods || []), ...(it.outras || [])], INC_FIS)); q20 = true; }
  if (sobeQ && tipo === 'armadura') for (const k of ['ar', 'ev', 'es']) if (valores[k]) { valores[k] = Math.round(valores[k] * fatorQ(q, incDe([...(it.mods || []), ...(it.outras || [])], INC_DEF[k]))); q20 = true; }
  if (tipo === 'arma' && valores.aps) {
    const aps = valores.aps;
    if (bruto.fis) valores.pdps = r1(bruto.fis * aps);
    if (bruto.ele) valores.edps = r1(bruto.ele * aps);
    const tot = (bruto.fis || 0) + (bruto.ele || 0) + (bruto.caos || 0);
    if (tot) valores.dps = r1(tot * aps);
  }
  if (tipo !== 'arma') { delete valores.aps; delete valores.crit; }
  if (tipo === 'pedra' && valores.map_tier == null) { const m = /\bTier (\d+)\)?$/i.exec(it.baseEn || it.base || ''); if (m) valores.map_tier = +m[1]; }
  if (tipo === 'gema') { if (it.nivelGema) valores.gem_level = it.nivelGema; delete valores.crit; }
  if (bruto.soquetes && tipo !== 'gema') valores.rune_sockets = bruto.soquetes;
  if (it.nivelItem && tipo !== 'gema') valores.ilvl = it.nivelItem;
  const lv = /(?:level|n[ií]vel)\s*(\d+)/i.exec(it.req || ''); if (lv) valores.lvl = +lv[1];
  return { categoria, tipo, valores, q20 };
}

// mínimo sugerido: 90% (parecido) ou o próprio valor (igual); inteiro a partir de 10
const minDe = (v, modo) => v == null ? null : modo === 'igual' ? v : v >= 10 ? Math.floor(v * 0.9) : Math.floor(v * 0.9 * 10) / 10;

// escolha inicial da janelinha: { modo, venda, online, moeda, base, raridade, corrompido, f: { chave: { on, min, max } } }
function escolhaPadrao(item, lidos, modo = 'parecido') {
  const it = item || {}, L = lidos || lerFiltros(it), f = {};
  for (const k of ORDEM) {
    const v = L.valores[k]; if (v == null) continue;
    let on = modo === 'igual' && k !== 'lvl', min = minDe(v, modo), max = null;
    if (k === 'map_tier') { on = true; min = v; max = v; }                 // Pedra-guia: o mesmo tier
    if (k === 'gem_level') { on = true; min = v; }                           // gema: o mesmo nível ou mais
    if (k === 'lvl') { min = null; max = v; }                                // nível requerido: até o do item
    if (k === 'rune_sockets') min = v;
    f[k] = { on, min, max };
  }
  const unico = it.raridade === 'Unique';
  return {
    modo, venda: 'qualquer', online: true, moeda: '', base: 'exata',
    raridade: unico ? 'unique' : it.raridade === 'Gem' ? '' : 'nonunique',
    corrompido: unico ? (it.corrompido ? 'true' : 'false') : (modo === 'igual' && it.corrompido ? 'true' : ''),
    f
  };
}

const faixa = (min, max) => { const v = {}; if (min != null && min !== '' && isFinite(+min)) v.min = +min; if (max != null && max !== '' && isFinite(+max)) v.max = +max; return v; };
const statusDe = esc => esc.venda === 'instantanea' ? 'securable' : esc.online === false ? 'any' : 'available';

// item + escolha + stats marcados → corpo do POST /api/trade2/search/poe2/<liga>
// stats: [{ id, min, max }] (afixo de várias linhas: um por linha, só o primeiro com valor)
function montarConsulta(item, escolha, stats) {
  const it = item || {}, esc = escolha || {}, L = lerFiltros(it), filtros = {};
  const porF = (grupo, chave, valor) => { (filtros[grupo] = filtros[grupo] || { filters: {} }).filters[chave] = valor; };
  const query = { status: { option: statusDe(esc) }, stats: [{ type: 'and', filters: (stats || []).filter(s => s && s.id).map(s => ({ id: s.id, value: faixa(s.min, s.max) })) }], filters: filtros };
  const unico = it.raridade === 'Unique';
  if (unico) { query.name = it.nomeEn || it.nome || undefined; query.type = it.baseEn || it.base || undefined; }
  else if (esc.base === 'tipo' && L.categoria) porF('type_filters', 'category', { option: L.categoria });
  else query.type = it.baseEn || it.base || undefined;
  if (esc.raridade) porF('type_filters', 'rarity', { option: esc.raridade });
  if (esc.corrompido === 'true' || esc.corrompido === 'false') porF('misc_filters', 'corrupted', { option: esc.corrompido });
  for (const [k, v] of Object.entries(esc.f || {})) {
    if (!v || !v.on || !GRUPO[k]) continue;
    const fx = faixa(v.min, v.max); if (!Object.keys(fx).length) continue;
    porF(GRUPO[k], k, fx);
  }
  if (esc.moeda) porF('trade_filters', 'price', { option: esc.moeda });
  if (!query.type) delete query.type; if (!query.name) delete query.name;
  return { query, sort: { price: 'asc' } };
}

// no app (src/renderer/preco.html) vira window.PcFiltros; no Node, module.exports
const api = { QMAX, lerFiltros, escolhaPadrao, montarConsulta, minDe, CATEGORIA, GRUPO, ORDEM, numero, mediaFaixas };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else window.PcFiltros = api;
