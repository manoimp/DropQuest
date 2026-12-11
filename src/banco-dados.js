// Ajustes → "Atualizar Banco de Dados": o próprio jogador atualiza os dados de itens do app quando sai patch novo
// (ex.: a 1.0), sem esperar uma versão nova do DropQuest.
//
// Fontes (páginas e arquivos públicos, um pedido por vez, com pausa entre eles, User-Agent "DropQuest" e cache):
//  - RePoE (dados extraídos do jogo): a arte de cada item e a lista de gemas (mesma rotina do scripts/gemas.js);
//  - POE2WAY: o simulador de crafting (bases, modificadores, currencies, essences, omens, runas: src/craft-poe2way.js,
//    a rotina do scripts/gerar-craft.js), o desenho dos únicos (scripts/gerar-icones-unicos.js) e os nomes em PT-BR
//    (src/traducao-itens.js, a mesma do botão "Atualizar tradução");
//  - poe2db (com permissão do autor): a descrição oficial em PT-BR (scripts/baixar-descricoes-pt.js) e as tags das
//    gemas em PT-BR (scripts/baixar-tags-pt.js);
//  - Path of Exile 2 Wiki (API pública Cargo): ficha completa de cada item (texto, implícitos, explícitos, frase do
//    item, versão em que entrou), para únicos, gemas, runas, núcleos de alma, ídolos, currencies, essências e presságios;
//  - vaal.tools: a versão do jogo e a lista do que é novo, mudou ou saiu no patch.
//
// O resultado vai para a pasta de dados do usuário (<userData>/banco), nunca para dentro do app instalado. Tudo é
// montado numa pasta ".novo" e só troca de uma vez no fim. Se uma fonte falhar, os arquivos dela continuam os de
// antes (os da última atualização ou os que vêm com o app). O app lê cada arquivo pelo arq(): o do banco do usuário,
// se existir, senão o do app (data/).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { baixarCraft, montarCraft } = require('./craft-poe2way');
const Molde = require('./renderer/itens-pt-molde');

const espera = ms => new Promise(r => setTimeout(r, ms));
const FONTES = ['repoe', 'poe2way', 'poe2db', 'wiki', 'vaal'];
const CATEGORIAS = ['bases', 'unicos', 'gemas', 'runas', 'nucleos', 'idolos', 'currencies', 'essencias', 'pressagios'];
// arquivos de data/ que o banco do usuário pode trocar
const ARQUIVOS = ['craft.json', 'gemas.json', 'unicos-icones.json', 'itens-pt.json', 'descricoes-pt.json', 'tags-pt.json', 'catalogo.json', 'novidades-patch.json'];

// ================================================================================================================
// Rede: um pedido por vez em cada site, com pausa, cache em disco e pedido condicional (ETag / Last-Modified)
// ================================================================================================================
// pausas: pausa maior para sites mais sensíveis (a Wiki pede calma: com pressa ela responde 429).
// Um site que responde 429 (muitos pedidos) não recebe mais nenhum pedido nesta atualização: o app usa o cache dele.
function criarRede({ pastaCache, versao = '', pausaMs = 1500, pausas = {}, validadeMs = 6 * 3600e3, cancelado = () => false, aoPedido = () => {} }) {
  const UA = 'DropQuest/' + versao + ' (+https://github.com/manoimp/DropQuest)';
  const ultimo = {}, bloqueado = {};
  const pausaDe = host => pausas[host] ?? pausaMs;
  const esperarVez = async host => { const falta = (ultimo[host] || 0) + pausaDe(host) - Date.now(); if (falta > 0) await espera(falta); };
  fs.mkdirSync(pastaCache, { recursive: true });
  const chave = url => crypto.createHash('sha1').update(url).digest('hex');
  const lerCache = url => {
    const k = chave(url);
    try { const meta = JSON.parse(fs.readFileSync(path.join(pastaCache, k + '.json'), 'utf8')); return { meta, corpo: fs.readFileSync(path.join(pastaCache, k + '.txt'), 'utf8') }; } catch { return null; }
  };
  const gravarCache = (url, corpo, h) => {
    const k = chave(url);
    try {
      fs.writeFileSync(path.join(pastaCache, k + '.txt'), corpo);
      fs.writeFileSync(path.join(pastaCache, k + '.json'), JSON.stringify({ url, quando: Date.now(), etag: h.get('etag') || '', lm: h.get('last-modified') || '' }));
    } catch {}
  };
  const stats = { pedidos: 0, cache: 0, antigos: 0 };
  async function texto(url, { validade = validadeMs } = {}) {
    if (cancelado()) throw new Error('cancelado');
    const c = lerCache(url);
    if (c && Date.now() - c.meta.quando < validade) { stats.cache++; return c.corpo; }
    const host = new URL(url).host;
    let erro;
    if (bloqueado[host]) { if (c) { stats.antigos++; return c.corpo; } throw new Error(host + ' pediu para esperar (429)'); }
    await esperarVez(host);
    for (let t = 0; t < 3; t++) {
      if (cancelado()) throw new Error('cancelado');
      const ctl = new AbortController(), tempo = setTimeout(() => ctl.abort(), 45000);
      try {
        const h = { 'User-Agent': UA, 'Accept-Language': 'en' };
        if (c && c.meta.etag) h['If-None-Match'] = c.meta.etag;
        if (c && c.meta.lm) h['If-Modified-Since'] = c.meta.lm;
        ultimo[host] = Date.now(); stats.pedidos++; aoPedido(url);
        const r = await fetch(url, { headers: h, signal: ctl.signal });
        if (r.status === 304 && c) { gravarCache(url, c.corpo, r.headers); return c.corpo; }
        if (r.status === 429) { bloqueado[host] = true; const e = new Error(host + ' pediu para esperar (429)'); e.final = true; throw e; }
        if (r.status >= 500) throw new Error('HTTP ' + r.status);
        if (!r.ok) { const e = new Error('HTTP ' + r.status + ' em ' + url); e.final = true; throw e; }
        const corpo = await r.text();
        gravarCache(url, corpo, r.headers);
        return corpo;
      } catch (e) {
        erro = e;
        if (e.final) break;
        await espera(pausaDe(host) * (t + 2));
      } finally { clearTimeout(tempo); ultimo[host] = Date.now(); }
    }
    // sem resposta: o que estava no cache ainda serve (marcado como antigo)
    if (c) { stats.antigos++; return c.corpo; }
    throw erro;
  }
  const json = async (url, op) => JSON.parse(await texto(url, op));
  // imagem (sem cache de texto): mesma pausa e identificação
  async function bytes(url) {
    if (cancelado()) throw new Error('cancelado');
    const host = new URL(url).host;
    if (bloqueado[host]) throw new Error(host + ' pediu para esperar (429)');
    await esperarVez(host);
    const ctl = new AbortController(), tempo = setTimeout(() => ctl.abort(), 30000);
    try {
      ultimo[host] = Date.now(); stats.pedidos++; aoPedido(url);
      const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: ctl.signal });
      if (r.status === 429) bloqueado[host] = true;
      if (!r.ok) throw new Error('HTTP ' + r.status + ' em ' + url);
      return { tipo: String((r.headers.get && r.headers.get('content-type')) || ''), dados: Buffer.from(await r.arrayBuffer()) };
    } finally { clearTimeout(tempo); ultimo[host] = Date.now(); }
  }
  return { texto, json, bytes, stats, UA };
}

// ================================================================================================================
// Ajudantes de texto
// ================================================================================================================
const ent = s => String(s == null ? '' : s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&#x27;/g, "'").replace(/&amp;/g, '&');
// texto da wiki: [[Página|texto]] → texto, <br> → quebra de linha, sem marcações
function limparWiki(s) {
  if (s == null || s === '') return '';
  return ent(s).replace(/<br\s*\/?>/gi, '\n').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\{\{[^}]*\}\}/g, '')
    .replace(/'''?/g, '').replace(/<[^>]+>/g, '').split('\n').map(l => l.trim()).filter(Boolean).join('\n');
}
const linhas = s => limparWiki(s).split('\n').filter(Boolean);
const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const semDds = s => String(s || '').replace(/\.dds$/i, '').replace('/4k/', '/');

// efeito de runa/núcleo: as linhas com os valores ({0} → 10 ou (10–15)), como o Crafting mostra
function linhasEfeito(ef, l) {
  return ((ef.mostra || {})[l] || []).map(x => String(x.text || '').replace(/\{(\d+)(:\+[^}]*)?\}/g, (m, i, sn) => {
    const st = (ef.stats || [])[(x.stats || [])[+i]] || (ef.stats || [])[+i];
    const v = st ? (st[1] === st[2] ? st[1] : `(${st[1]}–${st[2]})`) : m;
    return sn && st && !(st[1] < 0) ? '+' + v : v;
  }));
}
const ARMAS = /swords|axes|maces|spears|daggers|quarterstaves|flails|bows|crossbows|talismans/;
function grupoClasses(cls, l) {
  if (cls.some(c => /wands|staves/.test(c) && !/quarterstaves/.test(c))) return l === 'pt' ? 'Cajados e varinhas' : 'Wands and staves';
  if (cls.some(c => ARMAS.test(c))) return l === 'pt' ? 'Armas' : 'Weapons';
  return cls.length ? (l === 'pt' ? 'Armaduras' : 'Armour') : '';
}

// classe do item em PT-BR (a Wiki só tem em inglês)
const CLASSES_PT = { 'Currency Item': 'Currency', Omen: 'Presságio', Augment: 'Encaixe', 'Skill Gem': 'Gema de habilidade', 'Support Gem': 'Gema de suporte', 'Meta Skill Gem': 'Gema meta',
  Amulet: 'Amuleto', Belt: 'Cinto', 'Body Armour': 'Armadura', Boots: 'Botas', Bow: 'Arco', Buckler: 'Broquel', Charm: 'Talismã', Crossbow: 'Besta', Dagger: 'Adaga', Flail: 'Mangual',
  Focus: 'Foco', Gloves: 'Luvas', Helmet: 'Elmo', Jewel: 'Joia', 'Life Flask': 'Frasco de vida', 'Mana Flask': 'Frasco de mana', 'One Hand Axe': 'Machado de uma mão', 'One Hand Mace': 'Maça de uma mão',
  'One Hand Sword': 'Espada de uma mão', Quarterstaff: 'Bordão', Quiver: 'Aljava', Relic: 'Relíquia', Ring: 'Anel', Sceptre: 'Cetro', Shield: 'Escudo', Spear: 'Lança', Staff: 'Cajado', Talisman: 'Talismã',
  'Two Hand Axe': 'Machado de duas mãos', 'Two Hand Mace': 'Maça de duas mãos', 'Two Hand Sword': 'Espada de duas mãos', Wand: 'Varinha', Waystone: 'Pedra de Caminho', Tablet: 'Tábua', Claw: 'Garra', Trap: 'Armadilha' };
const classe = c => ({ en: ent(c), pt: CLASSES_PT[ent(c)] || ent(c) });

// ================================================================================================================
// Fontes
// ================================================================================================================
const REPOE = 'https://repoe-fork.github.io/poe2/';
async function fonteRepoe(rede, ctx, aviso) {
  aviso({ feito: 0, total: 3, nome: 'base_items' });
  const itens = await rede.json(REPOE + 'base_items.min.json');
  aviso({ feito: 1, total: 3, nome: 'skill_gems' });
  const gemasRepoe = await rede.json(REPOE + 'skill_gems.min.json');
  aviso({ feito: 2, total: 3, nome: 'uniques' });
  let uniques = {}; try { uniques = await rede.json(REPOE + 'uniques.min.json'); } catch {}
  // gemas.json: mesma montagem do scripts/gemas.js
  const gemas = {};
  for (const [id, g] of Object.entries(gemasRepoe)) {
    const nome = g.base_item && g.base_item.display_name; if (!nome) continue;
    const sup = g.gem_type === 'support';
    const dds = sup ? ((itens[id] || {}).visual_identity || {}).dds_file : g.icon_dds_file;
    gemas[id.split('/').pop()] = { n: nome, i: semDds(dds), s: sup ? 1 : 0 };
  }
  if (Object.keys(gemas).length < 200) throw new Error('RePoE veio com poucas gemas');
  ctx.repoeItens = itens;
  ctx.arteUnicos = {};
  for (const u of Object.values(uniques)) if (u && u.name && u.visual_identity && !u.is_alternate_art && !ctx.arteUnicos[u.name]) ctx.arteUnicos[u.name] = semDds(u.visual_identity.dds_file);
  ctx.gemasArte = {};
  for (const g of Object.values(gemas)) if (g.n && g.i && !ctx.gemasArte[g.n]) ctx.gemasArte[g.n] = g.i;
  const ordenado = Object.fromEntries(Object.keys(gemas).sort().map(k => [k, gemas[k]]));
  return { arquivos: { 'gemas.json': ordenado }, itens: Object.keys(gemas).length };
}

const P2W_DB = 'https://www.poe2way.com/db/';
const TIPOS_UNICOS = ['amulets', 'belts', 'body-armours', 'boots', 'bows', 'bucklers', 'charms', 'crossbows', 'daggers', 'flails', 'foci', 'gloves', 'helmets',
  'jewels', 'life-flasks', 'mana-flasks', 'one-hand-axes', 'one-hand-maces', 'one-hand-swords', 'quarterstaves', 'quivers', 'rings', 'sceptres', 'shields',
  'spears', 'staves', 'talismans', 'two-hand-axes', 'two-hand-maces', 'two-hand-swords', 'wands', 'relics', 'waystones', 'tablets'];
// desenho de cada único na lista do POE2WAY (mesma leitura do scripts/gerar-icones-unicos.js)
function icones2way(html, icones) {
  for (const m of html.matchAll(/<tr class="border-t[^"]*">([\s\S]*?)<\/tr>/g)) {
    const row = m[1]; if (!/href="\/db\/unique\//.test(row)) continue;
    const img = /<img src="(\/db\/icons\/[^"]+\.webp)"/.exec(row), nm = /font-bold text-fg">([\s\S]*?)<\/span><span class="block text-\[11px\] text-fg-3">([\s\S]*?)<\/span>/.exec(row);
    if (!img || !nm) continue;
    const nome = ent(nm[1].replace(/<[^>]+>/g, '')).trim(), base = ent(nm[2].replace(/<[^>]+>/g, '')).trim();
    icones[nome + '|' + base] = img[1]; if (!icones[nome]) icones[nome] = img[1];
  }
}
async function fontePoe2way(rede, ctx, aviso, { anterior }) {
  const arquivos = {}, erros = [];
  const total = 2 + TIPOS_UNICOS.length + 1;
  aviso({ feito: 0, total, nome: 'Crafting' });
  // 1. Crafting
  const brutos = await baixarCraft(u => rede.texto(u), u => rede.json(u));
  const craft = montarCraft(brutos);
  const antes = anterior('craft.json');
  if (craft.bases.length < 500 || craft.acoes.length < 100 || (antes && craft.bases.length < antes.bases.length * 0.8)) throw new Error('o simulador do POE2WAY veio incompleto');
  arquivos['craft.json'] = craft; ctx.craft = craft;
  // 2. desenho dos únicos
  const icones = { ...((anterior('unicos-icones.json') || {}).icones || {}) };
  let lidas = 0;
  for (let i = 0; i < TIPOS_UNICOS.length; i++) {
    aviso({ feito: 1 + i, total, nome: TIPOS_UNICOS[i] });
    try { icones2way(await rede.texto(P2W_DB + TIPOS_UNICOS[i] + '/en'), icones); lidas++; } catch (e) { if (e.message === 'cancelado') throw e; erros.push('únicos: ' + TIPOS_UNICOS[i]); }
  }
  if (lidas >= TIPOS_UNICOS.length / 2) arquivos['unicos-icones.json'] = { fonte: 'POE2WAY (poe2way.com/db)', gerado: new Date().toISOString().slice(0, 10), icones };
  ctx.icones2way = icones;
  // 3. nomes em PT-BR (só se o site mudou de versão ou a tradução tem mais de 30 dias)
  aviso({ feito: 1 + TIPOS_UNICOS.length, total, nome: 'PT-BR' });
  const { gerarTraducaoItens, versaoDoSite } = require('./traducao-itens');
  const trAntes = anterior('itens-pt.json') || {};
  const versao = await versaoDoSite(u => rede.texto(u)).catch(() => '');
  if (!(versao && trAntes.versao === versao && trAntes.arvores && Date.now() - Date.parse(trAntes.gerado || 0) < 30 * 86400e3)) {
    try {
      const r = await gerarTraducaoItens({ craft, pausa: 0, pegar: u => rede.texto(u), aviso: a => { if (a.feito) aviso({ feito: 1 + TIPOS_UNICOS.length, total, nome: 'PT-BR ' + a.feito + '/' + a.total }); } });
      r.versao = versao; arquivos['itens-pt.json'] = r; ctx.itensPt = r;
    } catch (e) { if (e.message === 'cancelado') throw e; erros.push('tradução: ' + e.message); }
  }
  if (!ctx.itensPt) ctx.itensPt = trAntes;
  aviso({ feito: total, total });
  return { arquivos, erros, itens: craft.bases.length + craft.acoes.length + craft.omens.length + craft.runas.length, versaoJogo: craft.versaoJogo };
}

const P2DB = 'https://poe2db.tw/';
const desfaz = s => ent(s).replace(/\s+/g, ' ').trim();
async function fontePoe2db(rede, ctx, aviso, { anterior, limiteDescricoes = 300 }) {
  const arquivos = {}, erros = [];
  // tags das gemas em PT-BR (mesma comparação do scripts/baixar-tags-pt.js)
  const gemasDaLista = html => { const out = new Map(); for (const m of html.matchAll(/href="\/\w\w\/([^"]+)">[^<]+<\/a>[^<]*<div class="gem_tags small">([\s\S]*?)<\/div>/g)) out.set(m[1], [...m[2].matchAll(/<span[^>]*>([^<]+)<\/span>/g)].map(x => x[1].trim())); return out; };
  const LISTAS = ['Skill_Gems', 'Support_Gems', 'Spirit_Gems'];
  const tags = { ...(anterior('tags-pt.json') || {}) };
  let tagsOk = 0;
  for (let i = 0; i < LISTAS.length; i++) {
    aviso({ feito: i, total: LISTAS.length + 1, nome: 'tags: ' + LISTAS[i] });
    try {
      const en = gemasDaLista(await rede.texto(P2DB + 'us/' + LISTAS[i])), pt = gemasDaLista(await rede.texto(P2DB + 'pt/' + LISTAS[i]));
      for (const [k, tEn] of en) { const tPt = pt.get(k); if (tPt && tPt.length === tEn.length) tEn.forEach((t, j) => { if (!tags[t]) tags[t] = tPt[j]; }); }
      tagsOk++;
    } catch (e) { if (e.message === 'cancelado') throw e; erros.push('tags: ' + LISTAS[i]); }
  }
  if (tagsOk) arquivos['tags-pt.json'] = Object.fromEntries(Object.entries(tags).sort());
  // descrição oficial em PT-BR: só o que ainda falta (itens novos), no máximo limiteDescricoes por vez
  const desc = { ...(anterior('descricoes-pt.json') || {}) };
  const nomes = new Set();
  const gemas = ctx.gemasLista || [];
  for (const n of gemas) if (n && !/^Coming Soon/.test(n)) nomes.add(n);
  const C = ctx.craft || anterior('craft.json') || {};
  for (const a of [...(C.acoes || []), ...(C.omens || []), ...(C.runas || [])]) if (a.nome && a.nome.en) nomes.add(a.nome.en);
  const fila = [...nomes].filter(n => !(n in desc));
  const vez = fila.slice(0, limiteDescricoes);
  const nomeUrl = n => encodeURIComponent(n.replace(/'/g, '').replace(/ /g, '_'));
  let novas = 0;
  for (let i = 0; i < vez.length; i++) {
    aviso({ feito: LISTAS.length + i / Math.max(1, vez.length), total: LISTAS.length + 1, nome: vez[i] });
    try {
      const html = await rede.texto(P2DB + 'pt/' + nomeUrl(vez[i]), { validade: 30 * 86400e3 });
      const m = /<meta property="og:description" content="([^"]*)"/.exec(html);
      desc[vez[i]] = m && m[1].trim() ? desfaz(m[1]) : null; novas++;
    } catch (e) { if (e.message === 'cancelado') throw e; if (/HTTP 404/.test(e.message)) desc[vez[i]] = null; }
  }
  if (novas) arquivos['descricoes-pt.json'] = desc;
  ctx.descPt = desc;
  aviso({ feito: LISTAS.length + 1, total: LISTAS.length + 1 });
  return { arquivos, erros, itens: novas, faltam: Math.max(0, fila.length - vez.length) };
}

// ---------- Path of Exile 2 Wiki (Cargo) ----------
const WIKI = 'https://www.poe2wiki.net/w/api.php';
const CAMPOS = ['name', 'class', 'class_id', 'base_item', 'inventory_icon', 'description', 'flavour_text', 'explicit_stat_text', 'implicit_stat_text', 'help_text', 'metadata_id', 'release_version', 'drop_level', 'required_level', 'rarity'];
const CONSULTAS = [
  { id: 'unicos', where: 'items.rarity="Unique" AND items.is_in_game=1' },
  { id: 'currency', where: 'items.class IN ("Currency Item","Omen","Augment") AND items.is_in_game=1' },
  { id: 'gemas', where: 'items.class IN ("Skill Gem","Support Gem","Meta Skill Gem") AND items.is_in_game=1', gemas: true }
];
function urlWiki(c, offset) {
  const p = new URLSearchParams({ action: 'cargoquery', format: 'json', limit: '500', offset: String(offset), where: c.where, order_by: 'items.name' });
  if (c.gemas) {
    p.set('tables', 'items,skill_gems'); p.set('join_on', 'items._pageID=skill_gems._pageID');
    p.set('fields', [...CAMPOS.map(f => 'items.' + f + '=' + f), 'skill_gems.gem_tags=gem_tags', 'skill_gems.gem_description=gem_description'].join(','));
  } else { p.set('tables', 'items'); p.set('fields', CAMPOS.map(f => 'items.' + f + '=' + f).join(',')); }
  return WIKI + '?' + p.toString();
}
async function fonteWiki(rede, ctx, aviso) {
  const linhasWiki = {}, erros = [];
  let passo = 0;
  for (const c of CONSULTAS) {
    const lista = [];
    for (let off = 0; off < 5000; off += 500) {
      aviso({ feito: passo, total: CONSULTAS.length, nome: c.id + (off ? ' ' + off : '') });
      const r = await rede.json(urlWiki(c, off));
      if (r.error) throw new Error('Wiki: ' + (r.error.info || r.error.code));
      const pg = (r.cargoquery || []).map(x => x.title);
      lista.push(...pg);
      if (pg.length < 500) break;
    }
    linhasWiki[c.id] = lista; passo++;
  }
  if ((linhasWiki.unicos || []).length < 200 || (linhasWiki.currency || []).length < 200) throw new Error('a Wiki respondeu poucos itens');
  ctx.wiki = linhasWiki;
  aviso({ feito: CONSULTAS.length, total: CONSULTAS.length });
  return { arquivos: {}, erros, itens: Object.values(linhasWiki).reduce((s, l) => s + l.length, 0) };
}

// ---------- vaal.tools ----------
const VAAL = 'https://vaal.tools/';
function lerNovidades(lista) {
  const out = { novo: [], alterado: [], removido: [] };
  for (const x of lista || []) {
    const ctxTxt = String(x.context || '');
    const m = /^(New|Changed|Removed)\s*·\s*(.+)$/.exec(ctxTxt);
    if (!m || !x.title) continue;
    const k = m[1] === 'New' ? 'novo' : m[1] === 'Changed' ? 'alterado' : 'removido';
    out[k].push({ nome: ent(x.title), tipo: m[2].trim(), url: x.nav_url ? VAAL.replace(/\/$/, '') + x.nav_url : '' });
  }
  return out;
}
async function fonteVaal(rede, ctx, aviso) {
  aviso({ feito: 0, total: 3, nome: 'version' });
  let jogo = '';
  try { jogo = String((await rede.json(VAAL + 'version.json', { validade: 3600e3 })).game_version || ''); } catch (e) { if (e.message === 'cancelado') throw e; }
  aviso({ feito: 1, total: 3, nome: 'índice' });
  const home = await rede.texto(VAAL, { validade: 3600e3 });
  const arq = (/"(\/release-[\w-]+\/search\/[\w]+\.json)"/.exec(home) || [])[1];
  let nov = { novo: [], alterado: [], removido: [] }, release = '';
  if (arq) {
    release = arq.split('/')[1];
    aviso({ feito: 2, total: 3, nome: release });
    nov = lerNovidades(await rede.json(VAAL.replace(/\/$/, '') + arq));
  }
  ctx.versaoJogo = jogo || ctx.versaoJogo;
  aviso({ feito: 3, total: 3 });
  return { arquivos: { 'novidades-patch.json': { fonte: 'vaal.tools', release, versaoJogo: jogo, gerado: new Date().toISOString(), ...nov } }, itens: nov.novo.length + nov.alterado.length + nov.removido.length, versaoJogo: jogo };
}

// ================================================================================================================
// Catálogo: cada item com ícone, descrição completa e tudo o que ele tem, por categoria
// ================================================================================================================
function montarCatalogo(ctx) {
  const craft = ctx.craft || {}, wiki = ctx.wiki || {}, tr = (ctx.itensPt || {}).bases || {}, dPt = ctx.descPt || {}, gPt = ctx.gemasPt || {};
  const cat = Object.fromEntries(CATEGORIAS.map(k => [k, []]));
  const arteMeta = id => { const v = (((ctx.repoeItens || {})[id] || {}).visual_identity || {}).dds_file; return v ? semDds(v) : ''; };
  const iconeWiki = f => f ? 'https://www.poe2wiki.net/wiki/Special:FilePath/' + encodeURIComponent(ent(f).replace(/^File:/, '').replace(/ /g, '_')) : '';
  const nomePt = en => tr[en] || en;
  const moldes = (ctx.itensPt || {}).moldes || {};
  const emPt = ls => ls.map(l => Molde.traduzir(l, moldes));
  const porNome = (lista, chave = x => x.nome && x.nome.en) => { const m = new Map(); for (const x of lista || []) { const k = chave(x); if (k && !m.has(k)) m.set(k, x); } return m; };
  const acoes = porNome(craft.acoes), omens = porNome(craft.omens), runas = porNome(craft.runas);
  const vistos = Object.fromEntries(CATEGORIAS.map(k => [k, new Set()]));
  const por = (k, item) => { if (!item.nome.en || vistos[k].has(item.nome.en)) return; vistos[k].add(item.nome.en); cat[k].push(item); };

  // bases (simulador do POE2WAY)
  for (const b of craft.bases || []) {
    if (b.soUnico) continue;
    por('bases', { id: slug(b.nome.en), nome: b.nome, classe: b.classe, icone: b.icone || '', desc: null,
      linhas: { en: (b.implicitos || {}).en || [], pt: (b.implicitos || {}).pt || [] }, stats: b.stats || {}, req: b.req || {}, tags: b.tags || [], fontes: ['POE2WAY'] });
  }
  // únicos (Wiki + desenho do POE2WAY ou do RePoE)
  for (const w of wiki.unicos || []) {
    const nome = ent(w.name), base = ent(w.base_item || '');
    const rel = (ctx.icones2way || {})[nome + '|' + base] || (ctx.icones2way || {})[nome];
    const icone = (ctx.arteUnicos || {})[nome] || (rel ? 'https://www.poe2way.com' + rel : '') || iconeWiki(w.inventory_icon);
    por('unicos', { id: slug(nome + '-' + base), nome: { en: nome, pt: nome }, base: { en: base, pt: nomePt(base) }, classe: classe(w.class), icone,
      desc: w.description ? { en: limparWiki(w.description), pt: limparWiki(w.description) } : null,
      implicitos: { en: linhas(w.implicit_stat_text), pt: emPt(linhas(w.implicit_stat_text)) }, linhas: { en: linhas(w.explicit_stat_text), pt: emPt(linhas(w.explicit_stat_text)) }, sabor: limparWiki(w.flavour_text),
      nivel: +w.required_level || null, versao: w.release_version || '', fontes: ['Wiki', (ctx.arteUnicos || {})[nome] ? 'RePoE' : rel ? 'POE2WAY' : 'Wiki'] });
  }
  // gemas (Wiki + ícone do RePoE + nome e descrição em PT-BR)
  for (const w of wiki.gemas || []) {
    const nome = ent(w.name);
    const descEn = limparWiki(w.gem_description || w.description);
    por('gemas', { id: slug(nome), nome: { en: nome, pt: gPt[nome] || nomePt(nome) }, classe: classe(w.class),
      icone: (ctx.gemasArte || {})[nome] || arteMeta(w.metadata_id) || iconeWiki(w.inventory_icon),
      desc: { en: descEn, pt: dPt[nome] || descEn }, tags: String(w.gem_tags || '').split(',').map(s => s.trim()).filter(Boolean),
      nivel: +w.required_level || null, versao: w.release_version || '', fontes: ['Wiki', 'RePoE'].concat(dPt[nome] ? ['poe2db'] : []) });
  }
  // currencies, essências, presságios, runas, núcleos de alma e ídolos (Wiki + Crafting do POE2WAY)
  for (const w of wiki.currency || []) {
    const nome = ent(w.name), cls = ent(w.class), meta = w.metadata_id || '';
    let k;
    if (cls === 'Omen') k = 'pressagios';
    else if (cls === 'Augment') k = /Idol/.test(nome) ? 'idolos' : (/Soul Core|Thesis|Gaze/.test(nome) || /SoulCores\/(SoulCore|Thesis|\w+Gaze)/.test(meta)) ? 'nucleos' : 'runas';
    else k = /\bEssence\b/.test(nome) ? 'essencias' : 'currencies';
    const cr = k === 'pressagios' ? omens.get(nome) : /runas|nucleos|idolos/.test(k) ? runas.get(nome) : acoes.get(nome);
    const icone = (cr && cr.icone) || arteMeta(meta) || iconeWiki(w.inventory_icon);
    const descEn = limparWiki(w.description) || (cr && cr.desc && cr.desc.en) || '';
    const descPt = dPt[nome] || (cr && cr.desc && cr.desc.pt !== cr.desc.en ? cr.desc.pt : '') || descEn;
    const item = { id: slug(nome), nome: { en: nome, pt: (cr && cr.nome && cr.nome.pt) || nomePt(nome) }, classe: classe(w.class), icone,
      desc: descEn || descPt ? { en: descEn, pt: descPt } : null, ajuda: limparWiki(w.help_text), sabor: limparWiki(w.flavour_text),
      nivel: +w.required_level || null, versao: w.release_version || '', fontes: ['Wiki'].concat(cr ? ['POE2WAY'] : []).concat(dPt[nome] ? ['poe2db'] : []) };
    if (cr && cr.efeitos) item.efeitos = cr.efeitos.map(ef => ({ grupo: { en: grupoClasses(ef.classes || [], 'en'), pt: grupoClasses(ef.classes || [], 'pt') }, en: linhasEfeito(ef, 'en'), pt: linhasEfeito(ef, 'pt') })).filter(ef => ef.en.length);
    if (cr && cr.garantidos) item.garantidos = true;
    por(k, item);
  }
  // o que o Crafting tem e a Wiki ainda não (itens bem novos): entra com os dados do POE2WAY
  for (const o of craft.omens || []) if (!vistos.pressagios.has(o.nome.en)) por('pressagios', { id: slug(o.nome.en), nome: o.nome, icone: o.icone || '', desc: o.desc, fontes: ['POE2WAY'] });
  for (const r of craft.runas || []) {
    if (vistos.runas.has(r.nome.en) || vistos.nucleos.has(r.nome.en) || vistos.idolos.has(r.nome.en)) continue;
    const k = /Idol/.test(r.nome.en) ? 'idolos' : /Soul Core|Thesis|Gaze/.test(r.nome.en) ? 'nucleos' : 'runas';
    por(k, { id: slug(r.nome.en), nome: r.nome, icone: r.icone || '', desc: null, nivel: r.nivel || null,
      efeitos: (r.efeitos || []).map(ef => ({ grupo: { en: grupoClasses(ef.classes || [], 'en'), pt: grupoClasses(ef.classes || [], 'pt') }, en: linhasEfeito(ef, 'en'), pt: linhasEfeito(ef, 'pt') })).filter(ef => ef.en.length), fontes: ['POE2WAY'] });
  }
  for (const k of CATEGORIAS) cat[k].sort((a, b) => a.nome.en.localeCompare(b.nome.en));
  return { fonte: 'RePoE · POE2WAY · poe2db · Path of Exile 2 Wiki · vaal.tools', versaoJogo: ctx.versaoJogo || '', gerado: new Date().toISOString(), categorias: cat };
}

// nomes que o app já conhecia (catálogo anterior ou, na primeira vez, os dados que vêm com o app), por categoria
function nomesConhecidos(anterior) {
  const cat = anterior('catalogo.json');
  if (cat && cat.categorias) return { porCat: Object.fromEntries(CATEGORIAS.map(k => [k, new Map((cat.categorias[k] || []).map(x => [x.nome.en, JSON.stringify(x)]))])), primeira: false };
  const c = anterior('craft.json') || {}, g = anterior('gemas.json') || {}, u = (anterior('unicos-icones.json') || {}).icones || {};
  const todos = new Set([...(c.bases || []), ...(c.acoes || []), ...(c.omens || []), ...(c.runas || [])].map(x => x.nome && x.nome.en).filter(Boolean));
  for (const x of Object.values(g)) if (x.n) todos.add(x.n);
  for (const k of Object.keys(u)) if (!k.includes('|')) todos.add(k);
  return { todos, primeira: true };
}
function compararCatalogo(conhecidos, catalogo) {
  const novos = {}, contagem = {}, alterados = {};
  for (const k of CATEGORIAS) {
    const lista = catalogo.categorias[k] || [];
    const antes = conhecidos.porCat ? conhecidos.porCat[k] : null;
    const n = lista.filter(x => antes ? !antes.has(x.nome.en) : !conhecidos.todos.has(x.nome.en));
    contagem[k] = n.length;
    novos[k] = n.slice(0, 40).map(x => ({ nome: x.nome, icone: x.icone || '' }));
    alterados[k] = antes ? lista.filter(x => antes.has(x.nome.en) && antes.get(x.nome.en) !== JSON.stringify(x)).length : 0;
  }
  return { novos, contagem, alterados };
}

// ================================================================================================================
// Atualização completa
// ================================================================================================================
function criarBancoDados({ pastaApp, pastaUsuario, versao = '', pausaMs = 1500 }) {
  const PASTA = path.join(pastaUsuario, 'banco');
  const CACHE = path.join(pastaUsuario, 'banco-cache');
  const lerJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
  const meta = () => lerJson(path.join(PASTA, 'banco-meta.json'));
  // qual vale, arquivo por arquivo: o do banco baixado, quando é MAIS NOVO que o que vem com o app (a data da última
  // atualização do banco contra a data em que o arquivo do app foi gerado). Assim a atualização do banco continua
  // valendo depois de atualizar o app, e um banco velho não esconde os dados mais novos de uma versão nova do app.
  let metaMemo, baseMemo = {}, baseGeral = null;
  const quandoBanco = () => { if (metaMemo === undefined) { const m = meta(); metaMemo = m ? +m.quando || 0 : 0; } return metaMemo; };
  const DATA_RE = /"(gerado|extraido|quando)"\s*:\s*"(\d{4}-\d{2}-\d{2}[^"]*)"/;
  const dataNoArquivo = f => { try { const fd = fs.openSync(f, 'r'), b = Buffer.alloc(4096), n = fs.readSync(fd, b, 0, 4096, 0); fs.closeSync(fd); const r = DATA_RE.exec(b.toString('utf8', 0, n)); return r ? Date.parse(r[2]) || 0 : 0; } catch { return 0; } };
  const dataBase = nome => {
    if (nome in baseMemo) return baseMemo[nome];
    if (baseGeral == null) baseGeral = Math.max(0, ...['craft.json', 'itens-pt.json', 'catalogo.json'].map(f => dataNoArquivo(path.join(pastaApp, 'data', f))));
    return (baseMemo[nome] = dataNoArquivo(path.join(pastaApp, 'data', nome)) || baseGeral);
  };
  const vale = nome => { const app = path.join(pastaApp, 'data', nome); return !fs.existsSync(app) || quandoBanco() > dataBase(nome); };
  const arq = nome => { const u = path.join(PASTA, nome); return fs.existsSync(u) && vale(nome) ? u : path.join(pastaApp, 'data', nome); };
  let cancelar = false;
  const estado = { rodando: false, fonte: '', feito: 0, total: 0, nome: '', fontes: {}, erro: '', resumo: null };

  async function atualizar({ aviso = () => {}, limiteDescricoes = 300, fontes = FONTES } = {}) {
    if (estado.rodando) return estado;
    cancelar = false;
    Object.assign(estado, { rodando: true, fonte: '', feito: 0, total: 0, nome: '', erro: '', resumo: null, fontes: Object.fromEntries(FONTES.map(f => [f, { estado: fontes.includes(f) ? 'espera' : 'pulou', feito: 0, total: 0, itens: 0, msg: '' }])) });
    aviso({ ...estado });
    const rede = criarRede({ pastaCache: CACHE, versao, pausaMs, pausas: { 'www.poe2wiki.net': pausaMs * 3 }, cancelado: () => cancelar });
    const memo = {};
    const anterior = nome => (nome in memo ? memo[nome] : (memo[nome] = lerJson(arq(nome))));
    const ctx = { gemasPt: (lerJson(path.join(pastaApp, 'data', 'traducoes-pt.json')) || {}).gemas || {} };
    const novos = {};
    const conhecidos = nomesConhecidos(anterior);
    const FN = { repoe: fonteRepoe, poe2way: fontePoe2way, poe2db: fontePoe2db, wiki: fonteWiki, vaal: fonteVaal };
    const NOVO = PASTA + '.novo', VELHO = PASTA + '.velho';
    fs.rmSync(NOVO, { recursive: true, force: true });
    // ícones dos itens novos que só existem na Wiki/POE2WAY: baixados uma vez para a pasta do banco (as telas só
    // carregam imagens do CDN do poe2db ou de arquivos locais). Os que já estavam baixados são reaproveitados.
    async function baixarIcones(rede, resumoCat, aviso) {
      const fila = [];
      let daWiki = 0;
      for (const k of CATEGORIAS) for (const x of resumoCat.novos[k]) if (/^https?:/.test(x.icone)) { if (/poe2wiki/.test(x.icone) && ++daWiki > 30) { x.icone = ''; continue; } fila.push(x); }
      if (!fila.length) return 0;
      fs.mkdirSync(path.join(NOVO, 'icones'), { recursive: true });
      let n = 0;
      for (let i = 0; i < fila.length; i++) {
        const x = fila[i], base = crypto.createHash('sha1').update(x.icone).digest('hex').slice(0, 16);
        estado.nome = x.nome.en; aviso({ ...estado });
        try {
          const velho = fs.existsSync(path.join(PASTA, 'icones')) ? fs.readdirSync(path.join(PASTA, 'icones')).find(f => f.startsWith(base + '.')) : null;
          let arqIco;
          if (velho) { arqIco = velho; fs.copyFileSync(path.join(PASTA, 'icones', velho), path.join(NOVO, 'icones', velho)); }
          else {
            const r = await rede.bytes(x.icone);
            if (!/^image\//.test(r.tipo) || r.dados.length > 2e6) throw new Error('não é imagem');
            arqIco = base + (/webp/.test(r.tipo) ? '.webp' : /jpe?g/.test(r.tipo) ? '.jpg' : '.png');
            fs.writeFileSync(path.join(NOVO, 'icones', arqIco), r.dados);
          }
          x.icone = require('url').pathToFileURL(path.join(PASTA, 'icones', arqIco)).href; n++;
        } catch (e) { if (e.message === 'cancelado') throw e; x.icone = ''; }
      }
      return n;
    }
    try {
      for (const f of FONTES) {
        if (!fontes.includes(f)) continue;
        const st = estado.fontes[f];
        st.estado = 'rodando'; estado.fonte = f;
        const av = a => { Object.assign(st, { feito: a.feito ?? st.feito, total: a.total ?? st.total }); estado.feito = st.feito; estado.total = st.total; estado.nome = a.nome || ''; aviso({ ...estado }); };
        av({ feito: 0, total: 1 });
        if (f === 'poe2db') ctx.gemasLista = Object.values(novos['gemas.json'] || anterior('gemas.json') || {}).map(g => g.n);
        try {
          const r = await FN[f](rede, ctx, av, { anterior, limiteDescricoes });
          Object.assign(novos, r.arquivos || {});
          st.estado = (r.erros || []).length ? 'parcial' : 'ok'; st.itens = r.itens || 0; st.msg = (r.erros || []).slice(0, 4).join(' · ');
          if (r.faltam) st.faltam = r.faltam;
          if (r.versaoJogo) ctx.versaoJogo = ctx.versaoJogo || r.versaoJogo;
        } catch (e) {
          if (e.message === 'cancelado') throw e;
          st.estado = 'falhou'; st.msg = String(e.message || e).slice(0, 200);
        }
        av({ feito: st.total, total: st.total });
      }
      // o que não veio agora continua o de antes (para o catálogo também)
      if (!ctx.craft) ctx.craft = anterior('craft.json');
      if (!ctx.itensPt) ctx.itensPt = anterior('itens-pt.json');
      if (!ctx.descPt) ctx.descPt = anterior('descricoes-pt.json');
      if (!ctx.icones2way) ctx.icones2way = (anterior('unicos-icones.json') || {}).icones || {};
      if (!ctx.gemasArte) { ctx.gemasArte = {}; for (const g of Object.values(anterior('gemas.json') || {})) if (g.n && g.i && !ctx.gemasArte[g.n]) ctx.gemasArte[g.n] = g.i; }
      let resumoCat = null;
      if (ctx.wiki) {
        const catalogo = montarCatalogo(ctx);
        novos['catalogo.json'] = catalogo;
        resumoCat = compararCatalogo(conhecidos, catalogo);
        resumoCat.totais = Object.fromEntries(CATEGORIAS.map(k => [k, catalogo.categorias[k].length]));
        resumoCat.icones = await baixarIcones(rede, resumoCat, aviso);
      }
      if (!Object.keys(novos).length) throw new Error('nenhuma fonte respondeu; os dados de antes continuam valendo');
      // grava numa pasta nova (com o que já havia e não mudou) e troca de uma vez
      fs.mkdirSync(NOVO, { recursive: true });
      if (fs.existsSync(PASTA)) for (const f of fs.readdirSync(PASTA)) if (!(f in novos) && fs.statSync(path.join(PASTA, f)).isFile() && vale(f)) fs.copyFileSync(path.join(PASTA, f), path.join(NOVO, f));
      for (const [f, obj] of Object.entries(novos)) fs.writeFileSync(path.join(NOVO, f), JSON.stringify(obj));
      const pat = novos['novidades-patch.json'] || anterior('novidades-patch.json');
      const resumo = {
        quando: Date.now(), app: versao, versaoJogo: ctx.versaoJogo || '', arquivos: Object.keys(novos),
        fontes: Object.fromEntries(Object.entries(estado.fontes).map(([k, v]) => [k, { estado: v.estado, itens: v.itens, msg: v.msg, faltam: v.faltam || 0 }])),
        catalogo: resumoCat, primeira: !!conhecidos.primeira,
        patch: pat ? { release: pat.release, novo: pat.novo.length, alterado: pat.alterado.length, removido: pat.removido.length, exemplos: pat.novo.slice(0, 12) } : null,
        rede: { ...rede.stats }
      };
      fs.writeFileSync(path.join(NOVO, 'banco-meta.json'), JSON.stringify(resumo, null, 1));
      fs.rmSync(VELHO, { recursive: true, force: true });
      if (fs.existsSync(PASTA)) fs.renameSync(PASTA, VELHO);
      fs.renameSync(NOVO, PASTA);
      fs.rmSync(VELHO, { recursive: true, force: true });
      metaMemo = undefined;
      estado.resumo = resumo;
    } catch (e) {
      estado.erro = e.message === 'cancelado' ? 'cancelado' : String(e.message || e).slice(0, 300);
      try { fs.rmSync(PASTA + '.novo', { recursive: true, force: true }); } catch {}
    }
    estado.rodando = false; estado.fonte = ''; estado.nome = '';
    aviso({ ...estado });
    return { ...estado };
  }
  // volta para os dados que vêm com o app (apaga só a pasta do banco do usuário)
  function restaurar() { if (estado.rodando) return false; fs.rmSync(PASTA, { recursive: true, force: true }); metaMemo = undefined; estado.resumo = null; estado.erro = ''; return true; }
  return { atualizar, cancelar: () => { cancelar = true; }, estado: () => ({ ...estado, meta: meta() }), arq, meta, restaurar, catalogo: () => lerJson(arq('catalogo.json')), PASTA };
}

module.exports = { criarBancoDados, criarRede, montarCatalogo, compararCatalogo, nomesConhecidos, lerNovidades, limparWiki, icones2way, linhasEfeito, FONTES, CATEGORIAS, ARQUIVOS };
