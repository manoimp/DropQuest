// Gera data/unicos.json: as joias únicas de Path of Exile 2 para o Crafting (nome, base, modificadores e arte).
// Uso: node scripts/gerar-unicos.js <caminho do Data/Uniques/jewel.lua do Path of Building PoE2>
//
// Fontes (uma vez, no desenvolvimento):
//  - Path of Building PoE2 (MIT): os modificadores de cada joia única (variante atual), com as faixas de valores;
//  - POE2WAY (https://www.poe2way.com/db/jewels): nome e modificadores em português, quando o site tem a joia;
//  - RePoE (https://repoe-fork.github.io/poe2/uniques.min.json): a arte do item no jogo.
// No jogo, a joia única cai NÃO identificada: os valores só aparecem (sorteados) ao identificar.
// As joias "geradas" do PoB (Megalomaniac, From Nothing, Prism of Belief, Against the Darkness, Flesh Crucible,
// Heart of the Well) sorteiam o modificador de uma lista (notáveis, pedras angulares, gemas, modificadores especiais):
// aqui elas vão com a lista ("sorteios"), e o Crafting sorteia ao identificar, como no jogo.
const fs = require('fs');
const path = require('path');

const LUA = process.argv[2];
const ent = t => t.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/<[^>]+>/g, '').trim();
const norm = t => t.replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim().toLowerCase();
const pegar = async url => { const r = await fetch(url, { headers: { 'User-Agent': 'DropQuest-gerador (uso unico, desenvolvimento)' } }); if (!r.ok) throw new Error(url + ': ' + r.status); return r; };

function lerPob(txt) {
  const blocos = txt.split(/\[\[|\]\]/).map(b => b.trim()).filter(b => b && !b.startsWith('--') && !b.startsWith('return') && !/^[,\s{}]*$/.test(b));
  const out = [];
  for (const b of blocos) {
    const L = b.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (L.length < 2 || /^(-|,)/.test(L[0])) continue;
    const nome = L[0], base = L[1];
    const vars = L.filter(l => /^Variant:/.test(l)), sel = L.find(l => /^Selected Variant:/.test(l));
    const atual = sel ? +sel.split(':')[1] : vars.length ? (vars.findIndex(v => /Current/i.test(v)) + 1 || vars.length) : 0;
    const linhas = [];
    for (let l of L.slice(2)) {
      if (/^(Source|Variant|Selected Variant|Version|Limited to|Radius|Implicits|LevelReq|Requires|League|Has Alt Variant|Upgrade)\b/i.test(l)) continue;
      const tags = [...l.matchAll(/\{([^}]*)\}/g)].map(m => m[1]);
      const v = tags.find(t => t.startsWith('variant:')), ver = tags.find(t => t.startsWith('version:'));
      if (v && !v.slice(8).split(',').map(Number).includes(atual)) continue;
      if (ver) continue;   // linhas de versões antigas
      l = l.replace(/\{[^}]*\}/g, '').trim(); if (l) linhas.push(l);
    }
    const lim = L.find(l => /^Limited to:/.test(l));
    out.push({ nome, base, linhas, limite: lim ? +lim.split(':')[1] : null });
  }
  return out;
}

(async () => {
  if (!LUA || !fs.existsSync(LUA)) throw new Error('passe o caminho do jewel.lua do Path of Building');
  const pob = lerPob(fs.readFileSync(LUA, 'utf8'));
  const craft = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'craft.json'), 'utf8'));
  const repoe = await (await pegar('https://repoe-fork.github.io/poe2/uniques.min.json')).json();
  const arte = {}; for (const u of Object.values(repoe)) if (u.name && u.visual_identity && !u.is_alternate_art) (arte[u.name] = arte[u.name] || []).push(u.visual_identity.dds_file.replace(/\.dds$/i, ''));
  // POE2WAY: a mesma joia (pelo link) em inglês e em português
  const linhasSite = async lang => {
    const html = await (await pegar('https://www.poe2way.com/db/jewels/' + lang)).text(); const m = new Map();
    for (const r of html.matchAll(/<tr class="border-t[^"]*">([\s\S]*?)<\/tr>/g)) {
      const h = /href="\/db\/unique\/([^/"]+)\//.exec(r[1]); if (!h) continue;
      const nm = /font-bold text-fg">([\s\S]*?)<\/span><span class="block text-\[11px\] text-fg-3">([\s\S]*?)<\/span>/.exec(r[1]);
      const md = /line-clamp-2">([\s\S]*?)<\/span>/.exec(r[1]);
      m.set(h[1], { nome: nm ? ent(nm[1]) : '', base: nm ? ent(nm[2]) : '', mods: md ? ent(md[1]).split(' · ') : [] });
    }
    return m;
  };
  const en = await linhasSite('en'); await new Promise(r => setTimeout(r, 2000)); const pt = await linhasSite('pt-BR');
  const sitePt = new Map();   // "nome|base" em inglês → { nome PT, linha EN normalizada → linha PT }
  for (const [id, a] of en) { const b = pt.get(id); if (!b) continue; const mp = new Map(); a.mods.forEach((l, i) => b.mods[i] && mp.set(norm(l), b.mods[i])); sitePt.set(a.nome + '|' + a.base, { nome: b.nome, mods: mp }); }
  const baseIdx = new Map(craft.bases.map((b, i) => [b.nome.en, i]));
  const unicos = [], cont = {};
  for (const u of pob) {
    const bi = baseIdx.get(u.base); if (bi == null) { console.log('sem base no Crafting:', u.nome, '·', u.base); continue; }
    const s = sitePt.get(u.nome + '|' + u.base) || null;
    const k = u.nome; cont[k] = (cont[k] || 0) + 1;
    const ics = arte[u.nome] || [];
    const icone = ics.find(p => new RegExp(u.base.replace(/\W/g, ''), 'i').test(p.replace(/\W/g, ''))) || ics[cont[k] - 1] || ics[0] || craft.bases[bi].icone;
    unicos.push({
      id: (u.nome + ' ' + u.base).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      nome: { en: u.nome, pt: s && s.nome ? s.nome : u.nome }, base: craft.bases[bi].id, icone, limite: u.limite,
      linhas: u.linhas.map(l => { const p = s && s.mods.get(norm(l)); return p ? { en: l, pt: p } : { en: l }; })
    });
  }
  // ---- as joias geradas: listas de sorteio ----
  const SRC = path.resolve(path.dirname(LUA), '..', '..');   // src do PoB (o jewel.lua fica em src/Data/Uniques)
  const modsDe = (arq, re) => fs.readFileSync(path.join(SRC, arq), 'utf8').split(/\r?\n/).map(l => { const m = /^\s*\["(\w+)"\] = \{ affix = "[^"]*", "([^"]+)"/.exec(l); if (!m || !re.test(m[1])) return null; const t = /nodeType = (\d)/.exec(l); return { id: m[1], linhas: [m[2]], tipo: t ? +t[1] : 0 }; }).filter(Boolean);
  const arv = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'arvore.json'), 'utf8')).nos, trd = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'traducoes-pt.json'), 'utf8'));
  const nosDe = tipo => Object.entries(arv).filter(([, n]) => n[2] === tipo && !n[6]).map(([id, n]) => ({ en: n[3], pt: (trd.nos[id] || [])[0] || n[3] })).filter((x, i, a) => a.findIndex(y => y.en === x.en) === i).sort((a, b) => a.en.localeCompare(b.en));
  const keystones = nosDe(2).filter(k => !['Acrobatics', 'Walker of the Wilds'].includes(k.en)), notaveis = nosDe(1);
  const gemasJ = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'gemas.json'), 'utf8'));
  const gemas = [...new Set(Object.values(gemasJ).filter(g => !g.s && g.n && !/Coming Soon|Detonate Minion|Rhoa Mount/.test(g.n)).map(g => g.n))].sort().map(n => ({ en: n, pt: (trd.gemas || {})[n] || n }));
  const raio = modsDe('Data/ModItemExclusive.lua', /^UniqueJewelRadius/), preco = modsDe('Data/ModItemExclusive.lua', /^UniqueVivisectionPrice/), heart = modsDe('Data/ModVeiled.lua', /^UniqueHeart/);
  const L = x => ({ en: x });
  const pools = {
    keystones, notaveis, gemas,
    darkPequeno: raio.filter(m => m.tipo === 1).map(m => L(m.linhas[0])), darkNotavel: raio.filter(m => m.tipo === 2).map(m => L(m.linhas[0])),
    crucible: [...keystones, ...preco.map(m => L(m.linhas[0]))], cruciblePreco: preco.map(m => L(m.linhas[0])),
    heartPre: heart.filter(m => /Prefix/.test(m.id)).map(m => L(m.linhas[0])), heartSuf: heart.filter(m => /Suffix/.test(m.id)).map(m => L(m.linhas[0]))
  };
  const ART = n => (arte[n] || [])[0];
  const base = n => craft.bases[baseIdx.get(n)].id;
  const GER = [
    { en: 'Megalomaniac', base: 'Diamond', sorteios: [{ en: 'Allocates {x}', pt: 'Atribui {x}', pool: 'notaveis', qtd: 3, encanto: true }], corrompido: true },
    { en: 'From Nothing', base: 'Diamond', sorteios: [{ en: 'Passives in radius of {x} can be Allocated without being connected to your tree', pt: 'Passivas no raio de alcance de {x} podem ser atribuídas sem estarem conectadas à sua árvore', pool: 'keystones', qtd: 1 }], corrompido: true },
    { en: 'Prism of Belief', base: 'Diamond', sorteios: [{ en: '+(1-3) to Level of all {x} Skills', pt: '+(1–3) ao nível de todas as habilidades {x}', pool: 'gemas', qtd: 1 }], corrompido: true },
    { en: 'Against the Darkness', base: 'Time-Lost Diamond', sorteios: [{ en: 'Small Passive Skills in Radius also grant {x}', pt: 'Habilidades passivas pequenas no raio de alcance também concedem {x}', pool: 'darkPequeno', qtd: 1 }, { en: 'Notable Passive Skills in Radius also grant {x}', pt: 'Habilidades passivas notáveis no raio de alcance também concedem {x}', pool: 'darkNotavel', qtd: 1 }] },
    { en: 'Flesh Crucible', base: 'Diamond', sorteios: [{ en: '{x}', pt: '{x}', pool: 'keystones', qtd: 1 }, { en: '{x}', pt: '{x}', pool: 'cruciblePreco', qtd: 1 }], corrompido: true },
    { en: 'Heart of the Well', base: 'Diamond', sorteios: [{ en: '{x}', pt: '{x}', pool: 'heartPre', qtd: 2, profano: true }, { en: '{x}', pt: '{x}', pool: 'heartSuf', qtd: 2, profano: true }] },
  ];
  for (const g of GER) {
    if (!baseIdx.has(g.base)) { console.log('sem base:', g.en); continue; }
    unicos.push({ id: (g.en + ' ' + g.base).toLowerCase().replace(/[^a-z0-9]+/g, '-'), nome: { en: g.en, pt: g.en }, base: base(g.base), icone: ART(g.en) || craft.bases[baseIdx.get(g.base)].icone, limite: 1, linhas: [], sorteios: g.sorteios, corrompido: !!g.corrompido });
  }
  for (const [k, v] of Object.entries(pools)) console.log('lista', k, v.length);
  // Joias Atemporais (base "Timeless Jewel", criada pelo app): a linhagem/o senhor sorteado e o número (100–8000) ao identificar
  const antigo = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'unicos.json'), 'utf8')); } catch { return { unicos: [], pools: {} }; } })();
  for (const u of antigo.unicos.filter(x => /-timeless$/.test(x.id))) if (!unicos.some(x => x.id === u.id)) unicos.push(u);
  for (const k of ['linhagensKalguur', 'senhoresAbismo']) if (antigo.pools[k]) pools[k] = antigo.pools[k];
  fs.writeFileSync(path.join(__dirname, '..', 'data', 'unicos.json'), JSON.stringify({ fonte: 'Path of Building PoE2 (MIT) · POE2WAY (pt-BR) · RePoE (arte)', unicos, pools }));
  console.log('joias únicas:', unicos.length, '· com PT do site:', unicos.filter(u => u.nome.pt !== u.nome.en).length);
  for (const u of unicos) console.log(' ', u.nome.pt, '·', u.base.split('/').pop(), '·', u.linhas.length, 'linhas ·', u.icone);
})().catch(e => { console.error(e); process.exit(1); });
