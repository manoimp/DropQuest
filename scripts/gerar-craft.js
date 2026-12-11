// Gera data/craft.json: tudo o que a tela de Crafting precisa (bases, modificadores, currencies, essences, omens,
// runas, pesos e regras), em inglês e português. Uso: node scripts/gerar-craft.js
//
// Fonte: o simulador de crafting do POE2WAY (https://www.poe2way.com/craft), que monta os dados a partir dos arquivos
// do jogo; os pesos são estimativas da comunidade (poe2db, Krakenbul e Prohibited Library), como o próprio arquivo diz.
// O script lê a página uma vez, acha os 3 arquivos de dados que ela usa e baixa cada um (com pausa entre eles).
// Nada disso é pedido ao site pelo app do jogador: o resultado vai junto com o app.
// Ícones: os mesmos nomes de arte do jogo, servidos pelo poe2db (mapeados pelo RePoE).
const fs = require('fs');
const path = require('path');

const PAGINA = 'https://www.poe2way.com/craft/en';
const SITE = 'https://www.poe2way.com/';
const REPOE = 'https://repoe-fork.github.io/poe2/base_items.min.json';
const espera = ms => new Promise(r => setTimeout(r, ms));
const pegar = async (url, json = true) => {
  const r = await fetch(url, { headers: { 'User-Agent': 'DropQuest-gerador (uso unico, desenvolvimento)' } });
  if (!r.ok) throw new Error(url + ': ' + r.status);
  return json ? r.json() : r.text();
};
// só inglês e português dos textos multilíngues
const L2 = o => o && typeof o === 'object' && 'en' in o ? { en: o.en, pt: o['pt-BR'] ?? o.en } : o;

(async () => {
  const html = await pegar(PAGINA, false);
  const arqs = [...new Set(html.match(/game-data\/crafting\/[a-z0-9-]+\.json/g) || [])];
  const nomeDe = p => arqs.find(a => p(a.split('/').pop()));
  const aCat = nomeDe(n => /^[a-f0-9]{64}\.json$/.test(n)), aPes = nomeDe(n => n.startsWith('weights-')), aBst = nomeDe(n => n.startsWith('base-stats-'));
  if (!aCat || !aPes || !aBst) throw new Error('a página do POE2WAY mudou: não achei os 3 arquivos de dados (' + arqs.join(', ') + ')');
  const cat = await pegar(SITE + aCat); await espera(3000);
  const pes = await pegar(SITE + aPes); await espera(3000);
  const bst = await pegar(SITE + aBst); await espera(1000);
  const repoe = await pegar(REPOE);
  const arte = id => { const v = ((repoe[id] || {}).visual_identity || {}).dds_file; return v ? v.replace(/\.dds$/i, '') : ''; };

  // bases (com o índice de cada uma, para as listas ficarem curtas)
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
  // mods garantidos (essences, alloys, liquid emotions): agrupados por "mesmos mods" → lista de bases
  const garantidos = fm => { if (!fm) return null; const g = {}; for (const [b, ms] of Object.entries(fm)) if (b in idx) (g[ms.join('|')] = g[ms.join('|')] || []).push(idx[b]); return Object.entries(g).map(([ms, bs]) => [ms.split('|'), bs]); };
  const acoes = cat.actions.map(a => ({
    id: a.id, op: a.operation, cat: a.category, grau: a.grade || 'normal', min: a.minimumLevel || 0, max: a.maximumLevel || null,
    nome: L2(a.name), desc: L2(a.description), icone: arte(a.sourceId) || null, garantidos: garantidos(a.forcedMods),
    gear: a.gear || null, alvo: a.targetGroup || null, nota: a.ruleNote ? L2(a.ruleNote) : null
  }));
  // ações sem tradução no arquivo
  const PT_EXTRA = { reveal: { nome: 'Poço das Almas', desc: 'Revela o modificador profano e você escolhe uma opção.' }, 'reroll-reveal': { nome: 'Sortear as opções de novo', desc: 'Usa o sorteio extra dado pelos Ecos Abissais.' } };
  for (const a of acoes) if (PT_EXTRA[a.id]) { if (a.nome.pt === a.nome.en) a.nome.pt = PT_EXTRA[a.id].nome; if (a.desc && a.desc.pt === a.desc.en) a.desc.pt = PT_EXTRA[a.id].desc; }
  const omens = cat.omens.map(o => ({ id: o.id, nome: L2(o.name), desc: L2(o.description), icone: arte(o.sourceId), gatilho: o.trigger, efeito: o.effect, lado: o.side || null, qtd: o.count || null, faccao: o.faction || null }));
  // presságios que o simulador de origem ainda não tem (texto oficial do jogo; ícone do RePoE)
  // ações que o simulador de origem não tem: identificar (as joias únicas caem não identificadas)
  const ACOES_EXTRA = [{"id":"identify","op":"identify","cat":"orb","grau":"normal","min":0,"max":null,"nome":{"en":"Scroll of Wisdom","pt":"Pergaminho de Sabedoria"},"desc":{"en":"Identifies an item","pt":"Identifica um item"},"icone":"Art/2DItems/Currency/CurrencyIdentification","garantidos":null,"gear":null,"alvo":null,"nota":null}];
  for (const a of ACOES_EXTRA) if (!acoes.some(x => x.id === a.id)) acoes.unshift(a);
  const OMENS_EXTRA = [{"id":"omen-of-putrefaction","nome":{"en":"Omen of Putrefaction","pt":"Presságio da Putrefação"},"desc":{"en":"While this item is active in your inventory your next Desecration attempt will replace all modifiers on the item creating an item with up to 6 Unrevealed modifiers and Corrupting the item","pt":"Enquanto este item estiver ativo em seu inventário, sua próxima tentativa de profanação substituirá todos os modificadores do item, criando um item com até 6 modificadores ocultos e corrompendo-o"},"icone":"Art/2DItems/Currency/Omens/OmenOnAbyssVeilAllAndCorrupt","gatilho":"desecrate","efeito":"desecrate-putrefy","lado":null,"qtd":null,"faccao":null}];
  for (const o of OMENS_EXTRA) if (!omens.some(x => x.id === o.id || x.nome.en === o.nome.en)) omens.push(o);
  const runas = (Array.isArray(cat.socketables) ? cat.socketables : Object.values(cat.socketables)).map(s => ({ id: s.id, nome: L2(s.name), icone: arte(s.sourceId), src: String(s.sourceId || '').split('/').pop(), ...(s.bound ? { vinculada: true } : {}), nivel: s.requiredLevel || 0, limite: s.limit, grupo: s.limitGroup,
    efeitos: (s.effects || []).map(e => ({ classes: e.classes, stats: e.stats, texto: L2(e.text), mostra: L2(e.display) })) }));
  const pools = (Array.isArray(pes.pools) ? pes.pools : Object.values(pes.pools)).map(p => ({ id: p.id, bases: p.baseIds.filter(b => b in idx).map(b => idx[b]), pesos: p.weights, profanos: (p.desecrated || {}).weights || {} }));
  const saida = {
    fonte: 'POE2WAY Crafting Simulator (dados do jogo) · pesos: estimativa da comunidade (poe2db, Krakenbul, Prohibited Library)',
    versaoJogo: cat.gameBuild, extraido: cat.extractedAt, pesosStatus: pes.status,
    rotulos: { en: bst.labels.en, pt: bst.labels['pt-BR'] || bst.labels.en },
    mecanicas: cat.mechanics, qualidades: cat.qualityTypes,
    bases, mods, enchants, acoes, omens, runas, pools
  };
  const arq = path.join(__dirname, '..', 'data', 'craft.json');
  fs.writeFileSync(arq, JSON.stringify(saida));
  console.log(`craft (jogo ${cat.gameBuild}): ${bases.length} bases, ${Object.keys(mods).length} mods, ${acoes.length} ações, ${omens.length} omens, ${runas.length} runas, ${pools.length} grupos de pesos`);
  console.log(`sem ícone: bases ${bases.filter(b => !b.icone).length}, ações ${acoes.filter(a => !a.icone).length}, omens ${omens.filter(o => !o.icone).length} -> ${path.normalize(arq)} (${(fs.statSync(arq).size / 1048576).toFixed(1)} MB)`);
})().catch(e => { console.error('erro:', e.message); process.exit(1); });
