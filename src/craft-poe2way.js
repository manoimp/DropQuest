// Dados do Crafting (data/craft.json) a partir do simulador de crafting do POE2WAY (https://www.poe2way.com/craft):
// bases, modificadores, currencies, essences, omens, runas, pesos e regras, em inglês e português.
// É a mesma rotina do scripts/gerar-craft.js, separada em módulo para o botão "Atualizar Banco de Dados" de Ajustes
// (src/banco-dados.js) montar o arquivo do mesmo jeito, com os pedidos feitos com calma e cache.
// Ícones: os nomes de arte do jogo (RePoE), servidos pelo poe2db.
const PAGINA = 'https://www.poe2way.com/craft/en';
const SITE = 'https://www.poe2way.com/';
const REPOE = 'https://repoe-fork.github.io/poe2/base_items.min.json';

// só inglês e português dos textos multilíngues
const L2 = o => o && typeof o === 'object' && 'en' in o ? { en: o.en, pt: o['pt-BR'] ?? o.en } : o;

// os 3 arquivos de dados que a página do simulador usa
function arquivosDaPagina(html) {
  const arqs = [...new Set(String(html).match(/game-data\/crafting\/[a-z0-9-]+\.json/g) || [])];
  const nomeDe = p => arqs.find(a => p(a.split('/').pop()));
  const r = { cat: nomeDe(n => /^[a-f0-9]{64}\.json$/.test(n)), pes: nomeDe(n => n.startsWith('weights-')), bst: nomeDe(n => n.startsWith('base-stats-')) };
  if (!r.cat || !r.pes || !r.bst) throw new Error('a página do POE2WAY mudou: não achei os 3 arquivos de dados (' + arqs.join(', ') + ')');
  return r;
}

// pegarJson(url) → objeto; quem chama cuida da pausa, do cache e da identificação
// opcoes.repoe === false: sem a arte do RePoE (o botão Atualizar Banco de Dados lê só o POE2WAY e completa os ícones)
async function baixarCraft(pegarTexto, pegarJson, opcoes = {}) {
  const a = arquivosDaPagina(await pegarTexto(PAGINA));
  const cat = await pegarJson(SITE + a.cat);
  const pes = await pegarJson(SITE + a.pes);
  const bst = await pegarJson(SITE + a.bst);
  const repoe = opcoes.repoe === false ? {} : await pegarJson(REPOE);
  return { cat, pes, bst, repoe };
}

function montarCraft({ cat, pes, bst, repoe }) {
  const arte = id => { const v = ((repoe[id] || {}).visual_identity || {}).dds_file; return v ? v.replace(/\.dds$/i, '') : ''; };
  const bases = cat.bases.map(b => ({
    id: b.id, cls: b.cls, classe: L2(b.className), nome: L2(b.name), tags: b.tags, eq: b.equipment || null,
    implicitos: b.implicits ? { en: b.implicits.en || [], pt: b.implicits['pt-BR'] || b.implicits.en || [] } : null,
    mods: b.modIds || [], enchants: b.enchantIds || [], icone: arte(b.id),
    stats: (bst.bases[b.id] || {}).props || {}, req: (bst.bases[b.id] || {}).requirements || {}
  }));
  const idx = Object.fromEntries(bases.map((b, i) => [b.id, i]));
  const mods = {};
  for (const [k, m] of Object.entries(cat.mods)) mods[k] = { lado: m.side, nivel: m.level, familia: m.family, tags: m.tags, stats: m.stats, texto: L2(m.text), mostra: L2(m.display), tipo: m.kind, faccao: m.faction || null };
  const enchants = {};
  for (const [k, m] of Object.entries(cat.enchants)) enchants[k] = { stats: m.stats, texto: L2(m.text), mostra: L2(m.display) };
  const garantidos = fm => { if (!fm) return null; const g = {}; for (const [b, ms] of Object.entries(fm)) if (b in idx) (g[ms.join('|')] = g[ms.join('|')] || []).push(idx[b]); return Object.entries(g).map(([ms, bs]) => [ms.split('|'), bs]); };
  const acoes = cat.actions.map(a => ({
    id: a.id, op: a.operation, cat: a.category, grau: a.grade || 'normal', min: a.minimumLevel || 0, max: a.maximumLevel || null,
    nome: L2(a.name), desc: L2(a.description), icone: arte(a.sourceId) || null, garantidos: garantidos(a.forcedMods),
    gear: a.gear || null, alvo: a.targetGroup || null, nota: a.ruleNote ? L2(a.ruleNote) : null
  }));
  const PT_EXTRA = { reveal: { nome: 'Poço das Almas', desc: 'Revela o modificador profano e você escolhe uma opção.' }, 'reroll-reveal': { nome: 'Sortear as opções de novo', desc: 'Usa o sorteio extra dado pelos Ecos Abissais.' } };
  for (const a of acoes) if (PT_EXTRA[a.id]) { if (a.nome.pt === a.nome.en) a.nome.pt = PT_EXTRA[a.id].nome; if (a.desc && a.desc.pt === a.desc.en) a.desc.pt = PT_EXTRA[a.id].desc; }
  const omens = cat.omens.map(o => ({ id: o.id, nome: L2(o.name), desc: L2(o.description), icone: arte(o.sourceId), gatilho: o.trigger, efeito: o.effect, lado: o.side || null, qtd: o.count || null, faccao: o.faction || null }));
  const ACOES_EXTRA = [{ id: 'identify', op: 'identify', cat: 'orb', grau: 'normal', min: 0, max: null, nome: { en: 'Scroll of Wisdom', pt: 'Pergaminho de Sabedoria' }, desc: { en: 'Identifies an item', pt: 'Identifica um item' }, icone: 'Art/2DItems/Currency/CurrencyIdentification', garantidos: null, gear: null, alvo: null, nota: null }];
  for (const a of ACOES_EXTRA) if (!acoes.some(x => x.id === a.id)) acoes.unshift(a);
  const OMENS_EXTRA = [{ id: 'omen-of-putrefaction', nome: { en: 'Omen of Putrefaction', pt: 'Presságio da Putrefação' }, desc: { en: 'While this item is active in your inventory your next Desecration attempt will replace all modifiers on the item creating an item with up to 6 Unrevealed modifiers and Corrupting the item', pt: 'Enquanto este item estiver ativo em seu inventário, sua próxima tentativa de profanação substituirá todos os modificadores do item, criando um item com até 6 modificadores ocultos e corrompendo-o' }, icone: 'Art/2DItems/Currency/Omens/OmenOnAbyssVeilAllAndCorrupt', gatilho: 'desecrate', efeito: 'desecrate-putrefy', lado: null, qtd: null, faccao: null }];
  for (const o of OMENS_EXTRA) if (!omens.some(x => x.id === o.id || x.nome.en === o.nome.en)) omens.push(o);
  const runas = (Array.isArray(cat.socketables) ? cat.socketables : Object.values(cat.socketables)).map(s => ({ id: s.id, nome: L2(s.name), icone: arte(s.sourceId), src: String(s.sourceId || '').split('/').pop(), ...(s.bound ? { vinculada: true } : {}), nivel: s.requiredLevel || 0, limite: s.limit, grupo: s.limitGroup,
    efeitos: (s.effects || []).map(e => ({ classes: e.classes, stats: e.stats, texto: L2(e.text), mostra: L2(e.display) })) }));
  const pools = (Array.isArray(pes.pools) ? pes.pools : Object.values(pes.pools)).map(p => ({ id: p.id, bases: p.baseIds.filter(b => b in idx).map(b => idx[b]), pesos: p.weights, profanos: (p.desecrated || {}).weights || {} }));
  return {
    fonte: 'POE2WAY Crafting Simulator (dados do jogo) · pesos: estimativa da comunidade (poe2db, Krakenbul, Prohibited Library)',
    versaoJogo: cat.gameBuild, extraido: cat.extractedAt, pesosStatus: pes.status,
    rotulos: { en: bst.labels.en, pt: bst.labels['pt-BR'] || bst.labels.en },
    mecanicas: cat.mechanics, qualidades: cat.qualityTypes,
    bases, mods, enchants, acoes, omens, runas, pools
  };
}

module.exports = { baixarCraft, montarCraft, arquivosDaPagina, PAGINA, REPOE };
