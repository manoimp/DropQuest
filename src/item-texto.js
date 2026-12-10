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
// linha do avançado: { Prefix Modifier "Tempered" (Tier: 3) — Damage, Physical }
const AVANCADO = /^\{\s*(Prefix|Suffix|Implicit|Unique|Prefixo|Sufixo|Impl[ií]cito)[^}]*\}/i;
const NOME_MOD = /"([^"]+)"/, TIER = /\((?:Tier|Grau|N[ií]vel)\s*:\s*(\d+)\)/i;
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
    if ((m = AVANCADO.exec(l))) {
      item.avancado = true;
      const t = m[1].toLowerCase();
      const nm = NOME_MOD.exec(l), tr = TIER.exec(l);
      pendente = { tipo: /^pre/.test(t) ? 'prefixo' : /^suf/.test(t) ? 'sufixo' : /^imp/.test(t) ? 'implicito' : 'unico', nomeMod: nm ? nm[1] : '', tier: tr ? +tr[1] : null };
      continue;
    }
    if (pendente) {   // linha(s) do modificador logo depois do cabeçalho do avançado
      const ult = item.mods[item.mods.length - 1];
      if (ult && ult._de === pendente) { ult.texto += ' / ' + limpar(l); continue; }
      item.mods.push({ texto: limpar(l), tipo: pendente.tipo, nomeMod: pendente.nomeMod, tier: pendente.tier, _de: pendente });
      continue;
    }
  } }
  item.mods.forEach(x => delete x._de);
  return item;
}
// "Adds 5(4-6) to 9(8-10) Physical Damage" → "Adds 5 to 9 Physical Damage"; tira os marcadores do avançado
const limpar = l => l.replace(/\((\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)\)/g, '').replace(/\s+\((implicit|crafted|rune|enchant|desecrated|fractured)\)$/i, '').replace(/\s{2,}/g, ' ').trim();

module.exports = { ler };
