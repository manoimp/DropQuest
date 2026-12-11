// A BUILD UNIFICADA do Drop Builder: uma build só liga as abas Build, Árvore de passivas e Atlas (e o Crafting).
// Cada build de "Minhas builds" (cfg.dropBuilds) continua guardando o código do Path of Building (a base dos Cálculos)
// e ganha as partes do DropQuest:
//   arvore  { a1..a6, eg1: { "<nó>": { ws, e } } }   a árvore 1.0 de cada fase (ws = conjunto de arma, e = atributo s/d/i)
//   atlas   { id, nome } | null                       a estratégia do Drop Atlas escolhida para a build
//   equip   { itens: { slot: item }, joias: [item + no], gemas: [{ hab, sups[], principal }] } | null
//   equipDe 'craft' | 'codigo'                         de onde veio o equipamento
// Funções puras (sem Electron): testadas em scripts/testes/build-unificada.js.
const zlib = require('zlib');

const VERSAO = 2;   // cfg.versaoBuilds: 2 = builds unificadas
const FASES = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'eg1'];
const SLOTS = ['Weapon 1', 'Weapon 2', 'Weapon 1 Swap', 'Weapon 2 Swap', 'Helmet', 'Body Armour', 'Gloves', 'Boots', 'Belt', 'Amulet', 'Ring 1', 'Ring 2', 'Flask 1', 'Flask 2', 'Charm 1', 'Charm 2', 'Charm 3'];

const b64 = t => Buffer.from(String(t).replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/'), 'base64');
const b64url = buf => buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const semNone = a => a && a !== 'None' ? String(a) : '';   // o PoB escreve "None" quando a build ainda não tem ascendência
const attr = (tag, nome) => { const m = new RegExp('\\s' + nome + '="([^"]*)"').exec(tag); return m ? m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>') : null; };
const ent = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

// um item no texto do PoB ("Rarity: RARE / nome / base / Implicits: 1 / ...") → { nome, base, rar, linhas[{t, imp}] }
const CHAVES = /^(Unique ID|Item Level|LevelReq|Limited to|Radius|Quality|Sockets|Rune|Requires|Corrupted|Selected Variant|Variant|Prefix|Suffix|Has Alt Variant|League|Evasion|Armour|Energy Shield|Ward|Spirit|Catalyst|Talisman Tier|Crafted|Note|Item Class)\s*:/i;
function lerItem(txt) {
  const ls = ent(txt).split('\n').map(l => l.trim()).filter(l => l && !/^<ModRange/.test(l)); let i = 0;
  const rar = ((ls[i] || '').match(/^Rarity:\s*(\w+)/) || [])[1]; if (rar) i++;
  const nome = ls[i++] || '', base = /RARE|UNIQUE|RELIC/i.test(rar || '') ? (ls[i++] || nome) : nome;
  let imp = 0; const linhas = [];
  for (; i < ls.length; i++) {
    const l = ls[i], m = l.match(/^Implicits:\s*(\d+)/); if (m) { imp = +m[1]; continue; }
    if (CHAVES.test(l)) continue;
    const t = l.replace(/\{[^}]*\}/g, '').trim(); if (t) linhas.push({ t, imp: imp > 0 }); if (imp > 0) imp--;
  }
  return { nome, base, rar: String(rar || 'NORMAL').toLowerCase(), linhas };
}

// o XML do Path of Building → classe, ascendência, nível, nós da árvore e o equipamento (itens, joias, gemas)
function lerXmlPob(xml) {
  const tagBuild = (xml.match(/<Build\s[^>]*>/) || [''])[0];
  const itens = {}; for (const m of xml.matchAll(/<Item\s[^>]*id="(\d+)"[^>]*>([\s\S]*?)<\/Item>/g)) itens[m[1]] = lerItem(m[2]);
  const equip = { itens: {}, joias: [], gemas: [] };
  const set = (xml.match(/<ItemSet\b[\s\S]*?<\/ItemSet>/) || xml.match(/<Items\b[\s\S]*?<\/Items>/) || [''])[0];
  for (const t of set.match(/<Slot\s[^>]*\/?>/g) || []) { const id = attr(t, 'itemId'), n = attr(t, 'name'); if (id && id !== '0' && itens[id] && SLOTS.includes(n)) equip.itens[n] = itens[id]; }
  const spec = (xml.match(/<Spec\b[\s\S]*?<\/Spec>/) || [''])[0], tagSpec = (spec.match(/<Spec\s[^>]*>/) || [''])[0];
  for (const t of spec.match(/<Socket\s[^>]*\/?>/g) || []) { const id = attr(t, 'itemId'); if (id && id !== '0' && itens[id]) equip.joias.push({ ...itens[id], no: attr(t, 'nodeId') }); }
  const principal = +(attr(tagBuild, 'mainSocketGroup') || 1);
  const skills = (xml.match(/<Skills\b[\s\S]*?<\/Skills>/) || [''])[0];
  [...skills.matchAll(/<Skill\s[^>]*>([\s\S]*?)<\/Skill>/g)].forEach((sk, i) => {
    const gs = (sk[1].match(/<Gem\s[^>]*\/?>/g) || []).map(g => ({ n: attr(g, 'nameSpec'), sup: /Support/i.test(attr(g, 'gemId') || attr(g, 'skillId') || '') })).filter(g => g.n);
    const hab = gs.find(g => !g.sup); if (!hab) return;
    equip.gemas.push({ hab: hab.n, sups: gs.filter(g => g.sup).map(g => g.n).slice(0, 5), principal: i + 1 === principal });
  });
  return { classe: attr(tagBuild, 'className') || '', asc: semNone(attr(tagBuild, 'ascendClassName')), nivel: +attr(tagBuild, 'level') || 1, nos: (attr(tagSpec, 'nodes') || '').split(',').filter(Boolean), equip };
}
const xmlDoCodigo = codigo => zlib.inflateSync(b64(codigo)).toString('utf8');
const nomeAuto = p => { const g = p.equip.gemas.find(x => x.principal) || p.equip.gemas[0]; return [p.asc || p.classe, g ? g.hab : ''].filter(Boolean).join(' · ') || 'Build do PoB'; };

// lê um código do Path of Building (o texto de Importar/Exportar do PoB) → { nome, codigo, classe, asc, nivel, nos, equip }
function lerCodigoPob(codigo) { const c = String(codigo).replace(/\s+/g, ''); const p = lerXmlPob(xmlDoCodigo(c)); return { nome: nomeAuto(p), codigo: c, ...p }; }

// DQB1 (o código antigo do Drop Builder: nome + código do PoB)
function lerDQB1(txt) {
  const c = String(txt || '').replace(/\s+/g, ''); if (!/^DQB1-/.test(c)) throw new Error('nao-dqb');
  const j = JSON.parse(zlib.inflateRawSync(b64(c.slice(5))).toString('utf8')); if (!j || typeof j.c !== 'string') throw new Error('codigo-invalido');
  const p = lerCodigoPob(j.c); return { ...p, nome: String(j.n || p.nome).slice(0, 80) };
}

// DQB2: a BUILD GERAL inteira (nome, classe, ascendência, nível, árvore de cada fase, Atlas, equipamento e o código do PoB)
function codigoDQB2(b) {
  const t = {}; for (const [k, m] of Object.entries(b.arvore || {})) { const l = Object.entries(m || {}).map(([h, v]) => [+h, (v && v.ws) || 0, (v && v.e) || 0]); if (l.length) t[k] = l; }
  const j = { v: 2, n: b.nome, c: b.classe, a: b.ascendencia || '', l: b.nivel || 1, t, at: b.atlas || null, eq: b.equip || null, p: b.codigo || '' };
  return 'DQB2-' + b64url(zlib.deflateRawSync(Buffer.from(JSON.stringify(j))));
}
function lerDQB2(txt) {
  const c = String(txt || '').replace(/\s+/g, ''); if (!/^DQB2-/.test(c)) throw new Error('nao-dqb');
  let j; try { j = JSON.parse(zlib.inflateRawSync(b64(c.slice(5))).toString('utf8')); } catch { throw new Error('codigo-invalido'); }
  const arvore = {}; for (const [k, l] of Object.entries(j.t || {})) if (FASES.includes(k) && Array.isArray(l)) arvore[k] = Object.fromEntries(l.filter(Array.isArray).map(x => [String(x[0]), { ws: x[1] || 0, e: x[2] || null }]));
  return normalizar({ nome: String(j.n || 'Build').slice(0, 80), classe: j.c || '', ascendencia: semNone(j.a), nivel: j.l || 1, arvore, atlas: j.at || null, equip: j.eq || null, equipDe: j.eq ? 'codigo' : undefined, codigo: j.p || '' });
}

// a árvore da fase Endgame a partir dos nós do PoB (só os que existem na árvore atual do jogo)
function arvoreDosNos(nos, existe) { const m = {}; for (const h of nos || []) if (!existe || existe(String(h))) m[String(h)] = { ws: 0, e: null }; return { eg1: m }; }

// equipamento sempre no formato certo (dados de fora: DQB2, Crafting, IPC)
function normalizarEquip(e) {
  if (!e || typeof e !== 'object') return null;
  const itens = {}; if (e.itens && typeof e.itens === 'object' && !Array.isArray(e.itens)) for (const [k, v] of Object.entries(e.itens)) if (v && typeof v === 'object') itens[String(k)] = v;
  const joias = Array.isArray(e.joias) ? e.joias.filter(j => j && typeof j === 'object') : [];
  const gemas = (Array.isArray(e.gemas) ? e.gemas : []).filter(g => g && typeof g.hab === 'string' && g.hab).map(g => ({ hab: g.hab, sups: (Array.isArray(g.sups) ? g.sups : []).filter(x => typeof x === 'string' && x).slice(0, 5), principal: !!g.principal }));
  return { itens, joias, gemas };
}
// cada passiva: ws (conjunto de arma), e (atributo escolhido) e o (ordem do clique, para o Caminho de leveling)
function normalizarArvore(a) {
  const r = {}; if (!a || typeof a !== 'object') return r;
  for (const [k, m] of Object.entries(a)) { if (!FASES.includes(k) || !m || typeof m !== 'object') continue; const f = {}; for (const [h, v] of Object.entries(m)) if (/^\d+$/.test(h)) f[h] = { ws: v && +v.ws || 0, e: (v && v.e) || null, ...(v && +v.o > 0 ? { o: Math.floor(+v.o) } : {}) }; r[k] = f; }
  return r;
}

// garante os campos novos numa build (as antigas, de antes da 2, ganham partes vazias)
function normalizar(b) {
  const x = { ...b };
  x.ascendencia = semNone(x.ascendencia);
  x.arvore = normalizarArvore(x.arvore);
  x.atlas = x.atlas && x.atlas.id ? { id: String(x.atlas.id), nome: String(x.atlas.nome || x.atlas.id).slice(0, 80) } : null;
  x.equip = normalizarEquip(x.equip);
  if (/^None · /.test(x.nome || '')) x.nome = x.nome.replace(/^None/, x.classe || 'Build');
  return x;
}

// migração para as builds unificadas: devolve { cfg novo, mudou }. Quem chama guarda o backup ANTES (backupAntes).
// Cada build antiga ganha a árvore Endgame e o equipamento lidos do próprio código do PoB.
function migrar(cfg, existe) {
  if ((cfg.versaoBuilds || 0) >= VERSAO) return { cfg, mudou: false };
  const lista = (cfg.dropBuilds || []).map(b => {
    const x = normalizar(b);
    if (x.codigo && !Object.keys(x.arvore).length) { try { const p = lerXmlPob(xmlDoCodigo(x.codigo)); x.arvore = arvoreDosNos(p.nos, existe); if (!x.equip) { x.equip = p.equip; x.equipDe = 'codigo'; } if (!x.ascendencia) x.ascendencia = p.asc; } catch {} }
    return x;
  });
  return { cfg: { ...cfg, dropBuilds: lista, versaoBuilds: VERSAO }, mudou: true };
}

// a build no formato que Builds Importadas e o HUD já leem (formato 'atos'): árvore de cada fase e as gemas
// (as mesmas gemas em todas as fases que têm árvore, até existir a etapa de gemas por ato)
function paraAtos(b, idDeHash, gemaInfo = () => ({})) {
  const arvore = {}, atos = {};
  const grupos = (b.equip && b.equip.gemas || []).map(g => ({ ...gemaInfo(g.hab), nome: g.hab, nivel: null, principal: !!g.principal, suportes: (g.sups || []).map(s => ({ ...gemaInfo(s), nome: s })) }));
  for (const k of FASES) {
    const m = b.arvore && b.arvore[k]; if (!m || !Object.keys(m).length) continue;
    arvore[k] = Object.entries(m).map(([h, v]) => [idDeHash(h), (v && v.ws) || 0, (v && v.e) || null]).filter(x => x[0]);
    atos[k] = grupos;
  }
  if (!Object.keys(atos).length && grupos.length) atos.eg1 = grupos;
  return { formato: 'atos', origem: 'dropbuilder', id: 'db-' + b.id, nome: b.nome, classe: b.classe, ascendencia: b.ascendencia || '', atos, arvore, endgame: [], atlas: b.atlas || null, fonte: 'Drop Builder', ...(b.codigo ? { pob: b.codigo } : {}) };
}

// hash curto de um texto (para não importar o mesmo código duas vezes)
function hashTxt(t) { let h = 5381; const s = String(t).replace(/\s+/g, ''); for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }

module.exports = { VERSAO, FASES, SLOTS, lerItem, lerXmlPob, lerCodigoPob, lerDQB1, codigoDQB2, lerDQB2, arvoreDosNos, normalizar, normalizarEquip, migrar, paraAtos, hashTxt, semNone };
