// Lê o texto que o Path of Exile 2 copia de um item (Ctrl+C ou Ctrl+Alt+C, o "avançado") para o Price check.
// Entende o jogo em inglês e em português. Puro (sem Electron): roda no app e nos testes.
// ler(texto) → { classe, raridade: 'Currency'|'Unique'|'Rare'|'Magic'|'Normal'|'Gem'|..., nome, base, pilha, pilhaMax,
//                nivelGema, nivelItem, corrompido, mods: [{ texto, tipo, nomeMod, tier }], avancado } | null
'use strict';

const RARIDADE = [
  [/^(currency|moeda)/i, 'Currency'], [/^(unique|[uú]nic)/i, 'Unique'], [/^(rare|rar)/i, 'Rare'], [/^(magic|m[aá]gic)/i, 'Magic'],
  [/^(gem|gema)/i, 'Gem'], [/^normal/i, 'Normal'], [/^(divination|carta)/i, 'Divination']
];
const CAB_CLASSE = /^(Item Class|Classe do Item|Classe de Item)\s*:\s*(.+)$/i;
const CAB_RARIDADE = /^(Rarity|Raridade)\s*:\s*(.+)$/i;
const PILHA = /^(Stack Size|Tamanho da Pilha|Tamanho do Monte)\s*:\s*([\d.,\s]+)\s*\/\s*([\d.,\s]+)/i;
const NIVEL_GEMA = /^(Level|N[ií]vel)\s*:\s*(\d+)/i;
const NIVEL_ITEM = /^(Item Level|N[ií]vel do Item)\s*:\s*(\d+)/i;
const CORROMPIDO = /^(Corrupted|Corrompid[oa])$/i;
const REQUER = /^(Requires|Requer|Requisitos)\s*:?\s*(.*)$/i;
const PROP = /^([^:{}]{2,40}):\s*(.+)$/;
// linha do avançado (Ctrl+Alt+C): { Prefix Modifier "Tempered" (Tier: 3) — Damage, Physical }, { Crafted Prefix Modifier … },
// { Desecrated Suffix Modifier … }, { Fractured … }, { Implicit Modifier }, { Unique Modifier — Life }, { Rune Modifier }…
// TODA linha { … } é metadado do afixo que vem embaixo (tipo, tier, marcas): nunca vira texto do afixo
const AVANCADO = /^\{(.*)\}$/;
const NOME_MOD = /"([^"]+)"/, TIER = /\((?:Tier|Rank|Grau|N[ií]vel|Classifica[çc][ãa]o)\s*:\s*(\d+)\)/i;
const TIPO_CAB = [
  [/\b(prefix|prefixo)\b/i, 'prefixo'], [/\b(suffix|sufixo)\b/i, 'sufixo'],
  [/\b(implicit|impl[ií]cito|corruption|corrup[çc][ãa]o)\b/i, 'implicito'], [/\b(rune|runa|soul core|n[uú]cleo|augment)\b/i, 'runa'],
  [/\b(enchant|encantamento)\b/i, 'encanto'], [/\b(unique|[uú]nico)\b/i, 'unico']
];
const MARCAS = { crafted: /\b(crafted|criado|fabricado|artesanal)\b/i, desecrated: /\b(desecrated|profanad[oa]|dessacrad[oa])\b/i, fractured: /\b(fractured|fraturad[oa])\b/i };
// sem o avançado (Ctrl+C simples) a linha só traz a marca no fim: "+12% to Fire Resistance (rune)"
const MARCA_FIM = /\((implicit|impl[ií]cito|rune|runa|enchant|encantamento)\)$/i;
function cabecalho(l) {
  const dentro = AVANCADO.exec(l)[1], antes = dentro.split(/[—–]/)[0];
  const t = TIPO_CAB.find(([re]) => re.test(antes)), nm = NOME_MOD.exec(dentro), tr = TIER.exec(dentro);
  const marcas = {}; for (const [k, re] of Object.entries(MARCAS)) if (re.test(antes)) marcas[k] = true;
  const tags = (dentro.split(/[—–]/)[1] || '').split(',').map(s => s.trim()).filter(Boolean);
  return { tipo: t ? t[1] : 'unico', nomeMod: nm ? nm[1] : '', tier: tr ? +tr[1] : null, tags, ...marcas };
}
const num = s => +String(s).replace(/[.\s]/g, '').replace(',', '.');

function ler(texto) {
  const linhas = String(texto || '').replace(/\r/g, '').split('\n').map(l => l.trim());
  if (!linhas.some(l => CAB_RARIDADE.test(l))) return null;
  const blocos = []; let atual = [];
  for (const l of linhas) { if (/^-{4,}$/.test(l)) { blocos.push(atual); atual = []; } else if (l) atual.push(l); }
  blocos.push(atual);
  const item = { classe: '', raridade: '', nome: '', base: '', pilha: null, pilhaMax: null, nivelGema: null, nivelItem: null, corrompido: false, mods: [], props: [], req: '', avancado: false };
  // 1º bloco: classe, raridade, nome e base
  const cab = blocos[0] || [];
  let i = 0;
  for (; i < cab.length; i++) {
    let m = CAB_CLASSE.exec(cab[i]); if (m) { item.classe = m[2]; continue; }
    m = CAB_RARIDADE.exec(cab[i]); if (m) { const r = RARIDADE.find(([re]) => re.test(m[2])); item.raridade = r ? r[1] : m[2]; i++; break; }
  }
  const resto = cab.slice(i);
  item.nome = resto[0] || '';
  item.base = resto[1] || (item.raridade === 'Rare' || item.raridade === 'Unique' ? '' : resto[0] || '');
  // demais blocos: pilha, nível, corrompido e os modificadores (com o tier, se for o avançado)
  let pendente = null;
  for (const b of blocos.slice(1)) { pendente = null; for (const l of b) {
    let m;
    if ((m = PILHA.exec(l))) { item.pilha = num(m[2]); item.pilhaMax = num(m[3]); continue; }
    if ((m = NIVEL_ITEM.exec(l))) { item.nivelItem = +m[2]; continue; }
    if ((m = NIVEL_GEMA.exec(l)) && item.nivelGema == null) { item.nivelGema = +m[2]; continue; }
    if (CORROMPIDO.test(l)) { item.corrompido = true; continue; }
    if ((m = REQUER.exec(l))) { item.req = m[2].replace(/\s*\(.*?\)/g, '').trim(); continue; }
    if (!pendente && !item.mods.length && (m = PROP.exec(l)) && !/^(Item Class|Rarity|Note|Nota)/i.test(m[1])) { item.props.push({ nome: m[1].trim(), valor: m[2].replace(/\s*\((augmented|aumentad[oa])\)/i, '').trim(), aum: /augmented|aumentad/i.test(m[2]) }); continue; }
    if (AVANCADO.test(l)) { item.avancado = true; pendente = cabecalho(l); continue; }
    if (/^\(.*\)$/.test(l)) continue;   // texto de lembrete do jogo, "(Bleeding deals …)": não é afixo
    if (pendente) {   // linha(s) do modificador logo depois do cabeçalho do avançado
      const ult = item.mods[item.mods.length - 1];
      if (ult && ult._de === pendente) { ult.texto += ' / ' + limpar(l); continue; }
      const { tipo, nomeMod, tier, tags, crafted, desecrated, fractured } = pendente;
      const mod = { texto: limpar(l), tipo, nomeMod, tier, _de: pendente };
      if (tags.length) mod.tags = tags;
      if (crafted) mod.crafted = true; if (desecrated) mod.desecrated = true; if (fractured) mod.fractured = true;
      item.mods.push(mod);
      continue;
    }
    if ((m = MARCA_FIM.exec(l))) {   // sem cabeçalho: runa/núcleo do soquete, encantamento ou implícito do Ctrl+C simples
      const k = m[1].toLowerCase(), tipo = /^imp/.test(k) ? 'implicito' : /^(rune|runa)/.test(k) ? 'runa' : 'encanto';
      item.mods.push({ texto: limpar(l), tipo, nomeMod: '', tier: null });
      continue;
    }
    if (!(m = PROP.exec(l))) (item.outras = item.outras || []).push(limpar(l));   // linha solta do Ctrl+C simples (afixo sem cabeçalho): o cálculo de qualidade 20% lê
  } }
  item.mods.forEach(x => delete x._de);
  // mágico: o jogo junta prefixo + base + sufixo num nome só ("Thawing Ruby Charm of the Owl"); com o avançado, os nomes
  // dos afixos saem do nome e sobra a base ("Ruby Charm"), que é o que o trade entende
  if (item.raridade === 'Magic' && item.avancado && item.base === item.nome) {
    let b = item.nome;
    for (const m of item.mods) if (m.nomeMod) {
      if (m.tipo === 'prefixo' && b.startsWith(m.nomeMod + ' ')) b = b.slice(m.nomeMod.length + 1);
      if (m.tipo === 'sufixo' && b.endsWith(' ' + m.nomeMod)) b = b.slice(0, -m.nomeMod.length - 1);
    }
    item.base = b.trim() || item.base;
  }
  return item;
}
// "Adds 5(4-6) to 9(8-10) Physical Damage" → "Adds 5 to 9 Physical Damage"; tira os marcadores do avançado
const FAIXA = /\((-?\d+(?:[.,]\d+)?)[–-](-?\d+(?:[.,]\d+)?)\)/g;
const limpar = l => l.replace(FAIXA, '').replace(/\s+\((implicit|impl[ií]cito|crafted|rune|runa|enchant|encantamento|desecrated|fractured|augmented|aumentad[oa])\)$/i, '').replace(/\s{2,}/g, ' ').trim();

module.exports = { ler };
