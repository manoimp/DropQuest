// Completa data/atlas.json e data/genesis.json com a chave "pt": a tradução oficial PT-BR (texto do jogo) da árvore de
// passivas do Atlas, das árvores das mecânicas (Breach, Expedition, Delirium, Ritual, Abyss, Incursion) e da Genesis Tree.
// Fonte: poe2db.tw (dados do jogo em português, uso liberado):
//   - Atlas: poe2db.tw/data/atlas-skill-tree/0.5/data_pt.json e data_us.json (mesmo hash dos nós de data/atlas.json)
//   - Genesis: a página de cada passiva em poe2db.tw/pt/<Nome> e /us/<Nome> (cada cartão traz o PassiveSkillsHash)
//   - nomes das árvores e dos úteros: o título das páginas em poe2db.tw/pt/
// Formato: atlas.json pt = { fonte, gerado, arvores: { Breach: 'Fenda', … }, sem, nos: { <hash>: [nomePT, [linhasPT]] } }
//          genesis.json pt = { fonte, gerado, uteros: { Currency: 'Ventre de Moeda', … }, sem, nos: { <hash>: [nomePT, [linhasPT]] } }
// nomePT vazio = sem nome PT no jogo (a tela mostra o inglês); linhasPT null = sem texto PT que bata com o jogo atual
// (a tela mostra o inglês). Passiva repetida (mesmo texto com outro número) usa o molde da tradução de outra igual.
// Uso: node scripts/gerar-atlas-pt.js [pasta de cache das páginas]   (rodar de novo quando atlas.json/genesis.json mudar)
const fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..'), CACHE = process.argv[2] || null;
const UA = { 'User-Agent': 'DropQuest-gerador (github.com/manoimp/DropQuest)' };
const espera = ms => new Promise(r => setTimeout(r, ms));
const limpa = s => String(s).replace(/\[([^|\]]*\|)?([^\]]*)\]/g, '$2').replace(/\s+/g, ' ').trim();
const linhas = arr => (arr || []).flatMap(s => String(s).split('\n')).map(limpa).filter(Boolean);
const html = s => s.replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '').replace(/&#39;|&#x27;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
// linha "interna" do poe2db (id do jogo sem texto, ex.: "map abyss spawn near boss chance + [20]"): não é texto do jogo
const interna = s => /[a-z]/.test(s) && !/[A-ZÀ-Ú%]/.test(s) && s.split(' ').length > 2 && /^[a-z0-9_ +\-[\]]+$/.test(s);
async function baixar(url, arq) {
  const f = CACHE && arq ? path.join(CACHE, arq) : null;
  if (f && fs.existsSync(f)) return fs.readFileSync(f, 'utf8');
  const r = await fetch(url, { headers: UA }); if (!r.ok) return null;
  const t = await r.text(); if (f) fs.writeFileSync(f, t); await espera(150); return t;
}
const junta = l => l.join(' ').replace(/\s+/g, ' ').trim();
// o mesmo texto do jogo: igual, ou só um ajuste de redação (mesmos números e quase todas as palavras iguais)
const parecidos = (a, b) => {
  if (a === b) return true;
  const nums = s => (s.match(/\d+(\.\d+)?/g) || []).join(','), pal = s => new Set(s.toLowerCase().match(/[a-z']+/g) || []);
  if (nums(a) !== nums(b)) return false;
  const x = pal(a), y = pal(b), com = [...x].filter(w => y.has(w)).length;
  return com / Math.max(1, new Set([...x, ...y]).size) >= 0.75;
};
// moldes: a linha inglesa com # no lugar dos números → a linha PT com # (para passivas repetidas com outro número)
const NUM = /\d+(?:\.\d+)?/g, molde = s => s.replace(NUM, '#'), MOLDES = new Map(), NOMES = new Map();
// cada número do inglês vira {k} na linha PT (procurado na ordem, com o mesmo valor); número que só o PT tem fica fixo
const moldePt = (en, pt) => {
  const ns = en.match(NUM) || []; let k = 0, falta = false;
  const m = pt.replace(NUM, x => { if (k < ns.length && x === ns[k]) return '{' + k++ + '}'; return x; });
  if (k !== ns.length) falta = true; return falta ? null : m;
};
const aprender = (en, pt) => { if (en.length !== pt.length) return; en.forEach((l, i) => { const m = moldePt(l, pt[i]); if (m && !MOLDES.has(molde(l))) MOLDES.set(molde(l), m); }); };
const pelosMoldes = en => { const o = []; for (const l of en) { const m = MOLDES.get(molde(l)); if (!m) return null; const ns = l.match(NUM) || []; o.push(m.replace(/\{(\d+)\}/g, (_, k) => ns[+k])); } return o; };
const cartoes = h => (h || '').split('<div class="newItemPopup').slice(1).map(c => {
  const hm = /PassiveSkillsHash<\/div>\s*<div class="value">(\d+)</.exec(c), nm = /<span class="lc">([\s\S]*?)<\/span>/.exec(c);
  const st = /<div class="Stats">([\s\S]*?)<\/div>\s*<div>\s*([\s\S]*?)\s*<\/div>/.exec(c);
  const imp = st ? [...st[1].matchAll(/<div class="implicitMod">([\s\S]*?)<\/div>/g)].map(x => limpa(html(x[1]).replace(/\n/g, ' '))) : [];
  return { hash: hm ? hm[1] : '', nome: nm ? limpa(html(nm[1])) : '', en: st ? limpa(html(st[2])) : '', linhas: imp };
});
(async () => {
  if (CACHE) fs.mkdirSync(CACHE, { recursive: true });
  const A = JSON.parse(fs.readFileSync(path.join(RAIZ, 'data', 'atlas.json'), 'utf8'));
  const G = JSON.parse(fs.readFileSync(path.join(RAIZ, 'data', 'genesis.json'), 'utf8'));
  // ---------- Atlas ----------
  const pt = JSON.parse(await baixar('https://poe2db.tw/data/atlas-skill-tree/0.5/data_pt.json', 'atlas_pt.json'));
  const us = JSON.parse(await baixar('https://poe2db.tw/data/atlas-skill-tree/0.5/data_us.json', 'atlas_us.json'));
  const atlas = {};
  for (const [h, n] of Object.entries(A.nos)) {
    if (n[2] >= 4) continue;
    const p = pt.nodes[h], u = us.nodes[h]; if (!p) { atlas[h] = ['', null]; continue; }
    const nome = p.name && p.name !== n[3] ? limpa(p.name) : '';
    const en = linhas(n[4]), lu = linhas(u && u.stats).filter(l => !interna(l)), lp = linhas(p.stats).filter(l => !interna(l));
    // o texto em PT só vale se o inglês do poe2db for o mesmo da árvore atual do jogo (as quebras de linha não contam)
    // e se não ficou em inglês no poe2db (linha PT igual à inglesa = sem tradução)
    const ok = parecidos(junta(lu), junta(en)) && lp.length && !lp.some(l => lu.includes(l));
    if (ok) aprender(en, lp); if (nome) NOMES.set(n[3], nome);
    atlas[h] = [nome, !en.length ? [] : ok ? lp : null];
  }
  // ---------- Genesis Tree ----------
  const genesis = {}, nomes = [...new Set(Object.values(G.nos).filter(n => n[2] < 4 && n[3]).map(n => n[3]))];
  const uteros = {};
  for (const u of Object.keys(G.arvores)) {
    const h = await baixar('https://poe2db.tw/pt/' + u + '_Womb', 'gen-utero-' + u + '.html');
    const t = h && /<title>([^<]*?) - PoE2DB/.exec(h); if (t && t[1] !== u + ' Womb') uteros[u] = html(t[1]).trim();
  }
  for (const nome of nomes) {
    const slug = nome.replace(/'/g, '').replace(/[:,]/g, '').replace(/\s+/g, '_'), arq = slug.replace(/[^\w-]/g, '');
    const cp = cartoes(await baixar('https://poe2db.tw/pt/' + encodeURIComponent(slug), 'gen-' + arq + '.html'));
    if (!cp.length) continue;
    for (const c of cp) if (c.nome && c.en && c.nome !== c.en && !NOMES.has(c.en)) NOMES.set(c.en, c.nome);
    // cartões com o hash desta árvore: tradução direta
    for (const c of cp) {
      const n = c.hash && G.nos[c.hash]; if (!n) continue;
      const en = linhas(n[4]), ok = c.linhas.length && !c.linhas.some(l => en.includes(l) && /[a-z]{3}/.test(l));
      if (ok && c.linhas.length === en.length) aprender(en, c.linhas);
      genesis[c.hash] = [c.nome && c.nome !== n[3] ? c.nome : '', !en.length ? [] : ok ? c.linhas : null];
    }
    // passiva repetida que o poe2db mostra com outro hash (outra versão): o inglês da mesma página ensina o molde
    if (Object.entries(G.nos).some(([h, n]) => n[3] === nome && !genesis[h])) {
      const cu = cartoes(await baixar('https://poe2db.tw/us/' + encodeURIComponent(slug), 'gen-us-' + arq + '.html'));
      cp.forEach((c, i) => { if (cu[i] && cu[i].hash === c.hash) aprender(cu[i].linhas, c.linhas); });
    }
  }
  for (const [h, n] of Object.entries(G.nos)) {
    if (n[2] >= 4) continue;
    const g = genesis[h] || (genesis[h] = ['', n[4].length ? null : []]);
    if (!g[0] && NOMES.has(n[3])) g[0] = NOMES.get(n[3]);
    if (g[1] === null) g[1] = pelosMoldes(linhas(n[4]));
  }
  for (const [h, n] of Object.entries(A.nos)) {
    const g = atlas[h]; if (!g) continue;
    if (!g[0] && NOMES.has(n[3])) g[0] = NOMES.get(n[3]);
    if (g[1] === null) g[1] = pelosMoldes(linhas(n[4]));
  }
  // nomes das árvores das mecânicas (títulos das páginas do poe2db em PT; Ritual e Incursion ficam iguais no jogo)
  const arvores = { Atlas: 'Atlas' };
  for (const k of Object.keys(A.arvores)) if (k !== 'Atlas') { const h = await baixar('https://poe2db.tw/pt/' + k, 'arv-' + k + '.html'); const t = h && /<title>([^<]*?) - PoE2DB/.exec(h); if (t && t[1] !== k) arvores[k] = html(t[1]).trim(); }
  const conta = (o, D) => { const s = { nome: [], texto: [] }; for (const [h, g] of Object.entries(o)) { if (!g[0]) s.nome.push(D.nos[h][3]); if (g[1] === null) s.texto.push(D.nos[h][3]); } return s; };
  const sa = conta(atlas, A), sg = conta(genesis, G);
  // a tradução entra no próprio json de cada árvore, na chave "pt" (o app lê atlas.json e genesis.json como já lia)
  const gerado = new Date().toISOString().slice(0, 10);
  A.pt = { fonte: 'poe2db.tw (texto oficial do jogo em português): atlas-skill-tree/0.5 data_pt.json', gerado, arvores, sem: { nome: sa.nome.length, texto: sa.texto.length }, nos: atlas };
  G.pt = { fonte: 'poe2db.tw (texto oficial do jogo em português): páginas pt/us de cada passiva da Genesis Tree', gerado, uteros, sem: { nome: sg.nome.length, texto: sg.texto.length }, nos: genesis };
  fs.writeFileSync(path.join(RAIZ, 'data', 'atlas.json'), JSON.stringify(A));
  fs.writeFileSync(path.join(RAIZ, 'data', 'genesis.json'), JSON.stringify(G));
  const nA = Object.keys(atlas).length, nG = Object.keys(genesis).length;
  console.log('Atlas:', nA, 'nós ·', nA - sa.nome.length, 'nomes PT ·', nA - sa.texto.length, 'textos PT');
  console.log('Genesis:', nG, 'nós ·', nG - sg.nome.length, 'nomes PT ·', nG - sg.texto.length, 'textos PT');
  console.log('árvores', arvores, 'úteros', uteros);
  console.log('sem nome PT (Atlas):', [...new Set(sa.nome)].join(', '));
  console.log('sem texto PT (Atlas):', [...new Set(sa.texto)].join(', '));
  console.log('sem nome PT (Genesis):', [...new Set(sg.nome)].join(', '));
  console.log('sem texto PT (Genesis):', [...new Set(sg.texto)].join(', '));
})().catch(e => { console.error(e); process.exit(1); });
