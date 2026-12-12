// Ajustes → "Atualizar Banco de Dados": o próprio jogador atualiza os dados de itens do app quando sai patch novo
// (ex.: a 1.0), sem esperar uma versão nova do DropQuest.
//
// Fonte única: o banco de itens do POE2WAY (https://www.poe2way.com/db/pt-BR), páginas públicas, um pedido por vez,
// com pausa, User-Agent "DropQuest" e cache:
//  - as listas de cada tipo (armas, armaduras, acessórios, joias, frascos, gemas, currency, presságios, runas/núcleos/
//    ídolos), em PT-BR e em inglês: nome nos dois idiomas, ícone, descrição, modificadores dos únicos e nível;
//  - a ficha de cada gema nova (as tags dela, em PT-BR e inglês);
//  - o simulador de crafting do mesmo site (bases, modificadores, currencies, essences, omens, runas: src/craft-poe2way.js,
//    a rotina do scripts/gerar-craft.js) e os nomes em PT-BR (src/traducao-itens.js, a do botão "Atualizar tradução").
// A tela mostra só uma barrinha ("Atualizando o Banco de Dados do DropQuest"), sem dizer de onde vêm os dados: os
// créditos ficam no GitHub (NOTICE.md).
//
// O resultado vai para a pasta de dados do usuário (<userData>/banco), nunca para dentro do app instalado. Tudo é
// montado numa pasta ".novo" e só troca de uma vez no fim. O que não vier (site fora do ar, página que mudou)
// continua o de antes (o da última atualização ou o que vem com o app), e nada some do catálogo: o item novo entra,
// o que já existia continua. O app lê cada arquivo pelo arq(): o do banco do usuário, se existir, senão o do app (data/).
// Ícones novos (que o app ainda não tinha) são baixados uma vez para <userData>/banco/icones: a política de segurança
// (CSP) das telas só aceita imagens do CDN do poe2db e arquivos locais.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { baixarCraft, montarCraft } = require('./craft-poe2way');
const Molde = require('./renderer/itens-pt-molde');

const espera = ms => new Promise(r => setTimeout(r, ms));
const FONTES = ['poe2way'];
const CATEGORIAS = ['bases', 'unicos', 'gemas', 'runas', 'nucleos', 'idolos', 'currencies', 'essencias', 'pressagios'];
// arquivos de data/ que o banco do usuário pode trocar
const ARQUIVOS = ['craft.json', 'gemas-tags.json', 'unicos-icones.json', 'itens-pt.json', 'descricoes-pt.json', 'descricoes-en.json', 'catalogo.json'];

// ================================================================================================================
// Rede: um pedido por vez em cada site, com pausa, cache em disco e pedido condicional (ETag / Last-Modified)
// ================================================================================================================
// pausas: pausa maior para sites mais sensíveis.
// Um site que responde 429 (muitos pedidos) não recebe mais nenhum pedido nesta atualização: o app usa o cache dele.
function criarRede({ pastaCache, versao = '', pausaMs = 1500, pausas = {}, validadeMs = 6 * 3600e3, cancelado = () => false, aoPedido = () => {} }) {
  const UA = 'DropQuest/' + versao + ' (+https://github.com/manoimp/DropQuest)';
  const ultimo = {}, bloqueado = {};
  const pausaDe = host => pausas[host] ?? pausaMs;
  const esperarVez = async (host, p) => { const falta = (ultimo[host] || 0) + (p ?? pausaDe(host)) - Date.now(); if (falta > 0) await espera(falta); };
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
  // imagem (sem cache de texto): mesma identificação; pausa própria (ícones são arquivos pequenos)
  async function bytes(url, { pausa } = {}) {
    if (cancelado()) throw new Error('cancelado');
    const host = new URL(url).host;
    if (bloqueado[host]) throw new Error(host + ' pediu para esperar (429)');
    await esperarVez(host, pausa);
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
// POE2WAY: leitura das páginas do banco de itens
// ================================================================================================================
const P2W = 'https://www.poe2way.com';
const P2W_DB = P2W + '/db/';
const ICO = 'dq-ico:';
// páginas de equipamento (bases e únicos), com o nome da classe de cada uma
const TIPOS_EQUIP = ['amulets', 'belts', 'body-armours', 'boots', 'bows', 'bucklers', 'charms', 'crossbows', 'daggers', 'flails', 'foci', 'gloves', 'helmets',
  'jewels', 'life-flasks', 'mana-flasks', 'one-hand-axes', 'one-hand-maces', 'one-hand-swords', 'quarterstaves', 'quivers', 'rings', 'sceptres', 'shields',
  'spears', 'staves', 'talismans', 'two-hand-axes', 'two-hand-maces', 'two-hand-swords', 'wands', 'relics', 'waystones', 'tablets'];
// páginas de gema: 0 habilidade, 1 suporte, 2 meta
const PAGINAS_GEMAS = { 'skill-gems': 0, 'support-gems': 1, 'meta-gems': 2 };
const PAGINAS = [...TIPOS_EQUIP, ...Object.keys(PAGINAS_GEMAS), 'currency', 'omens', 'augments'];
const IDIOMAS = ['pt-BR', 'en'];
// "valores dos modificadores únicos serão adicionados após o lançamento": o site ainda não tem os modificadores
const PENDENTE = /pending 1\.0|após o lançamento|valores dos modificadores/i;

// o site é feito em Next.js: os dados de cada tabela vêm no "payload" das páginas (self.__next_f.push([1,"..."]))
function rscDe(html) {
  let s = '';
  for (const m of String(html || '').matchAll(/self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g)) { try { s += JSON.parse('"' + m[1] + '"'); } catch {} }
  return s;
}
// cada linha de tabela é um objeto {"key":…,"href":"/db/item/…" ou "/db/unique/…",…}
function objetosDb(s) {
  const out = [];
  let i = 0;
  while ((i = s.indexOf('{"key":"', i)) >= 0) {
    let d = 0, j = i, q = false;
    for (; j < s.length; j++) {
      const c = s[j];
      if (q) { if (c === '\\') j++; else if (c === '"') q = false; continue; }
      if (c === '"') q = true; else if (c === '{') d++; else if (c === '}') { d--; if (!d) break; }
    }
    const t = s.slice(i, j + 1);
    if (/"href":"\/db\/(item|unique)\//.test(t)) { try { out.push(JSON.parse(t)); } catch {} }
    i = j + 1;
  }
  return out;
}
const txt = v => (typeof v === 'string' && v !== '$undefined' ? ent(v).replace(/\s+/g, ' ').trim() : '');
// linhas de uma página de lista: tipo (i item, u único), chave, ícone, nome, nome pequeno (item: o nome em inglês na
// página PT-BR; único: a base, ou a classe quando o site ainda não tem a base), resumo e nível
function linhasDb(html) {
  return objetosDb(rscDe(html)).map(x => ({ tipo: /\/db\/unique\//.test(x.href) ? 'u' : 'i', key: txt(x.key), icone: /^\/db\/icons\/[\w/.-]+\.webp$/.test(x.icon || '') ? x.icon : '',
    nome: txt(x.name), sub: txt(x.sub), resumo: txt(x.summary), nivel: +x.level || null })).filter(x => x.key && x.nome);
}
// tags de uma gema, na ficha dela (/db/item/<gema>/pt-BR): os links de palavra-chave logo abaixo do nome, antes do "Nível"
function tagsDaGema(html) {
  const s = rscDe(html), ini = s.indexOf('"/db/keyword/');
  if (ini < 0) return [];
  let fim = s.indexOf('"Nível"', ini); if (fim < 0) fim = s.indexOf('Nível', ini); if (fim < 0 || fim - ini > 6000) fim = ini + 6000;
  const out = [];
  for (const m of s.slice(ini - 10, fim).matchAll(/"\/db\/keyword\/([a-z0-9-]+)\/pt-BR"[^{}]*?"children":"([^"]+)"/g)) if (!out.some(t => t.slug === m[1])) out.push({ slug: m[1], pt: ent(m[2]).trim() });
  return out;
}
// ficha completa de uma gema (/db/item/<gema>/<idioma>): tier, propriedades, linhas da skill, qualidade e atributos
function fichaGema(html) {
  let h = String(html || '');
  const i = h.indexOf('<h1'); if (i < 0) return null;
  const fimM = h.search(/Skills can be managed|Habilidades podem ser gerenciadas|Onde obter e usar|Sources &amp; Uses|Sources & Uses/);
  h = h.slice(i, fimM > i ? fimM + 2000 : i + 60000).replace(/<span role="tooltip"[^>]*>[\s\S]*?<\/span><\/span>/g, '');
  // cada <div> vira uma linha marcada com a classe do bloco em que está
  const linhas = []; let cls = '';
  for (const m of h.matchAll(/<div(?:\s+class="([^"]*)")?[^>]*>|<\/div>|([^<]+)|<[^>]+>/g)) {
    if (m[0].startsWith('<div')) { if (m[1] != null) cls = m[1]; linhas.push({ cls, t: '' }); continue; }
    if (m[0] === '</div>') { linhas.push({ cls, t: '' }); continue; }
    if (m[2] != null) { const l = linhas[linhas.length - 1] || (linhas.push({ cls, t: '' }), linhas[0]); l.t += ent(m[2]); }
  }
  const L = linhas.map(l => ({ cls: l.cls, t: l.t.replace(/[\u3164\u00a0]/g, ' ').replace(/\s+/g, ' ').trim() })).filter(l => l.t);
  const r = { t: null, p: [], m: [], q: [], atr: {} };
  let fase = 'cab';
  for (const { cls, t } of L) {
    if (/^(Requires|Requer):?/i.test(t)) { fase = 'req'; continue; }
    if (/^(Additional Effects From Quality|Efeitos adicionais da qualidade):?$/i.test(t)) { fase = 'q'; continue; }
    if (/^(With |Com )/.test(t) && /:$/.test(t)) { fase = 'fim'; continue; }
    if (/Drop level|Nível de obtenção/.test(t)) { for (const a of t.matchAll(/(Str|Dex|Int|For|Des)\s+(\d+)%/g)) r.atr[{ For: 'Str', Des: 'Dex' }[a[1]] || a[1]] = +a[2]; fase = 'fim'; continue; }
    if (/8888ff/.test(cls) && (fase === 'cab' || fase === 'req')) { r.m.push(t); fase = 'req'; continue; }   // linhas da skill (suporte não tem "Requer")
    if (fase === 'cab') {
      const tier = /(?:^|[a-z,\s])(Tier|Nível):\s*(\d+)$/i.exec(t);
      if (tier && r.t == null) { r.t = +tier[2]; continue; }
      if (/^(Level|Nível):\s*\(/i.test(t)) continue;
      if (/:\s/.test(t) && !/^(Skill Gems|Support Gems|Gemas)/.test(t)) r.p.push(t);
      continue;
    }
    if (fase === 'q' && /8888ff/.test(cls)) r.q.push(t);
  }
  return r;
}
const tituloSlug = s => String(s).split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
// texto que ficou em inglês no lugar do PT-BR (palavras que não existem em português)
const pareceIngles = s => /\b(to|of|the|increased|reduced|Gain|Adds|with|your|per|while|has|have|you|are|is|when|which)\b/.test(s || '');
// ficha de um item (/db/item/<item>/pt-BR): o meta og:description traz "Nome — Path of Exile 2: Tipo. Descrição"
function fichaPt(html) {
  const m = /<meta property="og:description" content="([^"]*)"/.exec(html || ''); if (!m) return null;
  const t = ent(m[1]).trim(), r = /^(.+?) — Path of Exile 2: [^.]*\.\s*([\s\S]*)$/.exec(t);
  if (!r) return null;
  const desc = r[2].replace(/\.\.$/, '.').trim();
  return { nome: r[1].trim(), desc: /…$/.test(desc) ? '' : desc };   // descrição cortada (…) não serve
}
// linha de modificador em inglês → PT-BR pelos moldes da tradução (os mesmos do app); "(250)" e "2-3" no jeito do site
function linhaPt(l, moldes) {
  if (!l || !moldes) return '';
  for (const v of [l, l.replace(/\((\d+(?:\.\d+)?)\)/g, '$1').replace(/(\d)-(\d)/g, '$1–$2')]) { const t = Molde.traduzir(v, moldes); if (t && t !== v && !pareceIngles(t)) return t; }
  return '';
}

// junta a página PT-BR e a inglesa de cada tipo: um registro por item, com os dois idiomas
function juntarPaginas(porPagina) {
  const db = [];
  for (const [pagina, l] of Object.entries(porPagina)) {
    const en = new Map((l.en || []).map(x => [x.tipo + x.key, x]));
    for (const x of l['pt-BR'] || []) {
      const e = en.get(x.tipo + x.key) || {};
      const nomeEn = e.nome || (x.tipo === 'i' ? x.sub : '');
      if (!nomeEn) continue;
      db.push({ pagina, tipo: x.tipo, key: x.key, icone: x.icone || e.icone || '', en: nomeEn, pt: x.nome, resumoPt: x.resumo, resumoEn: e.resumo || '', subPt: x.sub, subEn: e.sub || '', nivel: x.nivel || e.nivel || null });
    }
  }
  return db;
}

async function fontePoe2way(rede, ctx, aviso, { anterior, baixarIcone = async () => '', traducao = true }) {
  const arquivos = {}, erros = [];
  const total = 1 + PAGINAS.length * IDIOMAS.length + 1 + 1 + 1;
  let passo = 0;
  const av = (fracao = 0) => aviso({ feito: Math.min(total, passo + fracao), total });
  av();
  // 1. versão do jogo (o selo "jogo 1.0.0" do topo)
  try { const h = await rede.texto(P2W_DB + 'pt-BR'); const v = /jogo\s*([0-9]+(?:\.[0-9]+)+)/.exec(h.replace(/<[^>]+>/g, ' ')); if (v) ctx.versaoJogo = v[1]; } catch (e) { if (e.message === 'cancelado') throw e; }
  passo++; av();
  // 2. as listas, em PT-BR e em inglês
  const porPagina = {};
  for (const p of PAGINAS) for (const lg of IDIOMAS) {
    try { (porPagina[p] = porPagina[p] || {})[lg] = linhasDb(await rede.texto(P2W_DB + p + '/' + lg)); } catch (e) { if (e.message === 'cancelado') throw e; erros.push(p + '/' + lg); }
    passo++; av();
  }
  const lidas = PAGINAS.filter(p => porPagina[p] && (porPagina[p]['pt-BR'] || []).length).length;
  if (lidas < PAGINAS.length / 2) throw new Error('o banco de itens veio incompleto');
  const db = juntarPaginas(porPagina);
  ctx.db = db;
  const iconeDe = new Map(); for (const r of db) if (r.tipo === 'i' && r.icone && !iconeDe.has(r.en)) iconeDe.set(r.en, r.icone);
  // 3. Crafting (simulador do mesmo site). Ícone: o que o app já tinha para o mesmo item; item novo: o da lista
  try {
    const craft = montarCraft(await baixarCraft(u => rede.texto(u), u => rede.json(u), { repoe: false }));
    const antes = anterior('craft.json') || {};
    if (craft.bases.length < 500 || craft.acoes.length < 100 || (antes.bases && craft.bases.length < antes.bases.length * 0.8)) throw new Error('o crafting veio incompleto');
    const lista = o => (Array.isArray(o) ? o : Object.values(o || {}));
    const icAntes = new Map();
    for (const k of ['bases', 'acoes', 'omens', 'runas']) for (const x of lista(antes[k])) if (x && x.id && x.icone) icAntes.set(k + '|' + x.id, x.icone);
    for (const k of ['bases', 'acoes', 'omens', 'runas']) for (const x of lista(craft[k])) {
      if (x.icone) continue;
      x.icone = icAntes.get(k + '|' + x.id) || (await baixarIcone(iconeDe.get(x.nome && x.nome.en))) || (k === 'acoes' ? null : '');
    }
    arquivos['craft.json'] = craft; ctx.craft = craft;
    if (!ctx.versaoJogo && craft.versaoJogo) ctx.versaoJogo = craft.versaoJogo;
  } catch (e) { if (e.message === 'cancelado') throw e; erros.push('crafting: ' + String(e.message || e).slice(0, 80)); }
  if (!ctx.craft) ctx.craft = anterior('craft.json');
  passo++; av();
  // 4. desenho dos únicos (o app baixa cada um quando precisa: main.js icoPoe2way)
  const icones = { ...((anterior('unicos-icones.json') || {}).icones || {}) };
  for (const r of db) if (r.tipo === 'u' && r.icone) { icones[r.en] = r.icone; if (r.subEn) icones[r.en + '|' + r.subEn] = r.icone; }
  arquivos['unicos-icones.json'] = { gerado: new Date().toISOString().slice(0, 10), icones };
  ctx.icones2way = icones;
  // 5. descrições em PT-BR e inglês: gemas, currencies, presságios, runas
  const dPt = { ...(anterior('descricoes-pt.json') || {}) }, dEn = { ...(anterior('descricoes-en.json') || {}) };
  let nd = 0;
  for (const r of db) {
    if (r.tipo !== 'i' || TIPOS_EQUIP.includes(r.pagina) || PENDENTE.test(r.resumoPt)) continue;
    // o texto do site vale sempre (PT-BR e inglês): a tradução do app segue o POE2WAY
    if (r.resumoPt && dPt[r.en] !== r.resumoPt) { dPt[r.en] = r.resumoPt; nd++; }
    if (r.resumoEn && dEn[r.en] !== r.resumoEn) { dEn[r.en] = r.resumoEn; nd++; }
  }
  if (nd) { arquivos['descricoes-pt.json'] = dPt; arquivos['descricoes-en.json'] = dEn; }
  ctx.descPt = dPt;
  // 6. gemas novas: a ficha de cada uma (tags), o ícone e o nome em PT-BR, para a janela de escolher gema do Crafting,
  // o Drop Builder e o Glossário
  const tagsAntes = anterior('gemas-tags.json') || {};
  const ptParaEn = {};
  for (const g of Object.values(tagsAntes)) (g.tp || []).forEach((t, i) => { if (g.tg && g.tg[i] && !ptParaEn[t]) ptParaEn[t] = g.tg[i]; });
  // gema nova ou sem a ficha completa (linhas da skill, qualidade, cor): lê a ficha em PT-BR e em inglês
  const novas = db.filter(r => r.tipo === 'i' && r.pagina in PAGINAS_GEMAS && !/^Coming Soon/i.test(r.en) && !(tagsAntes[r.en] && tagsAntes[r.en].st)).slice(0, 400);
  const tags = { ...tagsAntes };
  for (let i = 0; i < novas.length; i++) {
    const r = novas[i], tipo = PAGINAS_GEMAS[r.pagina];
    av(i / novas.length);
    let lt = [], fPt = null, fEn = null;
    try {
      const hPt = await rede.texto(P2W_DB + 'item/' + r.key + '/pt-BR', { validade: 30 * 86400e3 });
      lt = tagsDaGema(hPt); fPt = fichaGema(hPt);
      fEn = fichaGema(await rede.texto(P2W_DB + 'item/' + r.key + '/en', { validade: 30 * 86400e3 }));
    } catch (e) { if (e.message === 'cancelado') throw e; }
    const velha = tagsAntes[r.en] || {};
    const g = { ...velha, i: velha.i || (await baixarIcone(r.icone)) || '', s: tipo === 1 ? 1 : 0 };
    if (!(velha.tg && velha.tg.length)) { g.tg = lt.map(t => ptParaEn[t.pt] || tituloSlug(t.slug)); g.tp = lt.map(t => t.pt); }
    if (tipo === 1 && !g.tg.includes('Support')) { g.tg = ['Support', ...g.tg]; g.tp = ['Suporte', ...(g.tp || [])]; }
    if (tipo === 2 && !g.tg.includes('Meta')) { g.tg = ['Meta', ...g.tg]; g.tp = ['Meta', ...(g.tp || [])]; }
    if (r.pt && r.pt !== r.en && !g.np) g.np = r.pt;
    // ficha completa: tier, propriedades (custo, dano, tempo…), linhas da skill e efeitos da qualidade, nos dois idiomas
    const fE = fEn || fPt, fP = fPt || fEn;
    if (fE && (fE.p.length || fE.m.length || fE.q.length)) g.st = { en: { p: fE.p, m: fE.m, q: fE.q }, pt: { p: fP.p, m: fP.m, q: fP.q } };
    if (fE && fE.t != null && g.t == null) g.t = fE.t;
    // cor pelo atributo da gema (o maior; empate: o primeiro da ficha)
    const atr = (fE && fE.atr) || {}, maior = Object.entries(atr).sort((a, b) => b[1] - a[1])[0];
    if (!g.c) g.c = maior ? { Str: 'r', Dex: 'g', Int: 'b' }[maior[0]] : 'w';
    tags[r.en] = g;
  }
  if (novas.length) arquivos['gemas-tags.json'] = tags;
  ctx.gemasTags = tags;
  // 6b. nome ou descrição que ainda ficou em inglês: a ficha PT-BR do item no site (também dos itens que não aparecem
  // nas listas, como gemas antigas). Página que não existe (item que saiu do jogo) fica como está.
  ctx.nomesPt = {};
  try {
    const pre = montarCatalogo(ctx), falta = [];
    for (const k of ['gemas', 'currencies', 'essencias', 'pressagios', 'runas', 'nucleos', 'idolos']) for (const x of pre.categorias[k]) {
      if ((x.nome.pt || x.nome.en) === x.nome.en || (x.desc && x.desc.en && (x.desc.pt === x.desc.en || pareceIngles(x.desc.pt)))) falta.push(x.nome.en);
    }
    for (let i = 0; i < falta.length && i < 300; i++) {
      av(0.5 + i / Math.max(1, Math.min(falta.length, 300)) / 2);
      const html = await rede.texto(P2W_DB + 'item/' + slug(falta[i]) + '/pt-BR', { validade: 30 * 86400e3 }).catch(e => { if (e.message === 'cancelado') throw e; return ''; });
      const f = fichaPt(html); if (!f) continue;
      if (f.nome && f.nome !== falta[i]) { ctx.nomesPt[falta[i]] = f.nome; if (tags[falta[i]] && !tags[falta[i]].np) { tags[falta[i]].np = f.nome; arquivos['gemas-tags.json'] = tags; } }
      if (f.desc && !pareceIngles(f.desc)) { dPt[falta[i]] = f.desc; arquivos['descricoes-pt.json'] = dPt; arquivos['descricoes-en.json'] = dEn; }
    }
  } catch (e) { if (e.message === 'cancelado') throw e; erros.push('fichas: ' + String(e.message || e).slice(0, 80)); }
  passo++; av();
  // 7. nomes em PT-BR (só se o site mudou de versão ou a tradução tem mais de 30 dias)
  const { gerarTraducaoItens, versaoDoSite } = require('./traducao-itens');
  const trAntes = anterior('itens-pt.json') || {};
  const versao = await versaoDoSite(u => rede.texto(u)).catch(() => '');
  if (traducao && ctx.craft && !(versao && trAntes.versao === versao && trAntes.arvores && Date.now() - Date.parse(trAntes.gerado || 0) < 30 * 86400e3)) {
    try {
      const r = await gerarTraducaoItens({ craft: ctx.craft, pausa: 0, pegar: u => rede.texto(u), aviso: a => { if (a.feito && a.total) av(a.feito / a.total); } });
      r.versao = versao; arquivos['itens-pt.json'] = r; ctx.itensPt = r;
    } catch (e) { if (e.message === 'cancelado') throw e; erros.push('tradução: ' + e.message); }
  }
  if (!ctx.itensPt) ctx.itensPt = trAntes;
  passo = total; av();
  const itens = db.length + (ctx.craft ? (ctx.craft.acoes || []).length + (ctx.craft.omens || []).length : 0);
  return { arquivos, erros, itens, versaoJogo: ctx.versaoJogo || '' };
}

// ================================================================================================================
// Catálogo: cada item com ícone, descrição completa e tudo o que ele tem, por categoria. Começa com o catálogo que o
// app já tinha (nada some) e cada item do site entra por cima (o campo que veio vazio não apaga o que havia)
// ================================================================================================================
const CLASSE_GEMA = [{ en: 'Skill Gem', pt: 'Gema de habilidade' }, { en: 'Support Gem', pt: 'Gema de suporte' }, { en: 'Meta Skill Gem', pt: 'Gema meta' }];
const vazio = v => v == null || v === '' || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Array.isArray(v) && 'en' in v && (!v.en || (Array.isArray(v.en) && !v.en.length)));
const cheio = o => Object.fromEntries(Object.entries(o).filter(([, v]) => !vazio(v)));
const semFontes = x => { if (x && 'fontes' in x) { const { fontes, ...resto } = x; return resto; } return x; };
function montarCatalogo(ctx) {
  const craft = ctx.craft || {}, tr = (ctx.itensPt || {}).bases || {}, dPt = ctx.descPt || {}, tags = ctx.gemasTags || {};
  const antes = (ctx.catalogoAntes || {}).categorias || {};
  const cat = Object.fromEntries(CATEGORIAS.map(k => [k, new Map()]));
  for (const k of CATEGORIAS) for (const x of antes[k] || []) if (x && x.nome && x.nome.en) cat[k].set(x.nome.en, semFontes(x));
  const por = (k, item) => { if (!item.nome || !item.nome.en) return; const v = cat[k].get(item.nome.en); cat[k].set(item.nome.en, v ? { ...v, ...cheio(item) } : cheio(item)); };
  const tem = (k, n) => cat[k].has(n);
  const nomePt = en => tr[en] || en;
  const moldes = (ctx.itensPt || {}).moldes || {};
  const emPt = ls => ls.map(l => Molde.traduzir(l, moldes));
  const porNome = lista => { const m = new Map(); for (const x of lista || []) { const k = x.nome && x.nome.en; if (k && !m.has(k)) m.set(k, x); } return m; };
  const acoes = porNome(craft.acoes), omens = porNome(craft.omens), runas = porNome(Array.isArray(craft.runas) ? craft.runas : Object.values(craft.runas || {}));
  const basesCraft = new Map((craft.bases || []).map(b => [b.nome && b.nome.en, b]));
  // ícone: arte do jogo (CDN) > ícone já baixado (dq-ico:) > o do site > o que havia (um link da Wiki nunca vence: a tela bloqueia)
  const arte = (velho, ...outros) => { const tudo = [velho && velho.icone, ...outros].filter(Boolean); return tudo.find(ic => /^Art\//.test(ic)) || tudo.find(ic => ic.startsWith(ICO)) || outros.find(ic => ic && !/poe2wiki/.test(ic)) || tudo.find(ic => !/poe2wiki/.test(ic)) || ''; };
  const site = rel => (rel ? P2W + rel : '');
  const efeitosDe = cr => (cr && cr.efeitos ? cr.efeitos.map(ef => ({ grupo: { en: grupoClasses(ef.classes || [], 'en'), pt: grupoClasses(ef.classes || [], 'pt') }, en: linhasEfeito(ef, 'en'), pt: linhasEfeito(ef, 'pt') })).filter(ef => ef.en.length) : null);

  // bases (simulador de crafting)
  for (const b of craft.bases || []) {
    if (b.soUnico) continue;
    por('bases', { id: slug(b.nome.en), nome: b.nome, classe: b.classe, icone: b.icone || '', linhas: { en: (b.implicitos || {}).en || [], pt: (b.implicitos || {}).pt || [] }, stats: b.stats || {}, req: b.req || {}, tags: b.tags || [] });
  }
  for (const r of ctx.db || []) {
    const velhoDe = k => cat[k].get(r.en);
    if (r.tipo === 'u') {
      // únicos: base (quando o site já tem), modificadores (" · " entre eles) e o desenho
      const pend = PENDENTE.test(r.resumoEn) || PENDENTE.test(r.resumoPt);
      const base = basesCraft.get(r.subEn);
      const v = velhoDe('unicos');
      por('unicos', { id: slug(r.en + '-' + (base ? r.subEn : (v && v.base && v.base.en) || '')), nome: { en: r.en, pt: r.pt }, base: base ? { en: r.subEn, pt: r.subPt || nomePt(r.subEn) } : null,
        classe: v ? null : { en: r.subEn, pt: r.subPt }, icone: arte(v, site(r.icone)),
        linhas: pend ? null : { en: r.resumoEn ? r.resumoEn.split(' · ') : [], pt: r.resumoPt ? r.resumoPt.split(' · ') : [] }, nivel: r.nivel });
      continue;
    }
    if (r.pagina in PAGINAS_GEMAS) {
      const tipo = PAGINAS_GEMAS[r.pagina], v = velhoDe('gemas'), t = tags[r.en] || {};
      por('gemas', { id: slug(r.en), nome: { en: r.en, pt: r.pt || nomePt(r.en) }, classe: CLASSE_GEMA[tipo], icone: arte(v, t.i, site(r.icone)),
        desc: { en: r.resumoEn || r.resumoPt, pt: dPt[r.en] || r.resumoPt || r.resumoEn }, tags: t.tg || null });
      continue;
    }
    if (TIPOS_EQUIP.includes(r.pagina)) continue;   // bases de equipamento: vêm do crafting (com implícitos e atributos)
    let k;
    if (r.pagina === 'omens') k = 'pressagios';
    else if (r.pagina === 'augments') k = /\bIdol\b/.test(r.en) ? 'idolos' : /Soul Core|Thesis|Gaze/.test(r.en) ? 'nucleos' : 'runas';
    else k = /\bEssence\b/.test(r.en) ? 'essencias' : 'currencies';
    const cr = k === 'pressagios' ? omens.get(r.en) : /runas|nucleos|idolos/.test(k) ? runas.get(r.en) : acoes.get(r.en);
    const v = velhoDe(k);
    const item = { id: slug(r.en), nome: { en: r.en, pt: r.pt || (cr && cr.nome && cr.nome.pt) || nomePt(r.en) }, icone: arte(v, cr && cr.icone, site(r.icone)),
      desc: { en: r.resumoEn || (cr && cr.desc && cr.desc.en) || '', pt: dPt[r.en] || r.resumoPt || (cr && cr.desc && cr.desc.pt) || '' }, efeitos: efeitosDe(cr), nivel: (cr && cr.nivel) || r.nivel || null };
    if (cr && cr.garantidos) item.garantidos = true;
    por(k, item);
  }
  // o que o Crafting tem e o site ainda não lista (itens bem novos): entra com os dados do Crafting
  for (const o of craft.omens || []) if (!tem('pressagios', o.nome.en)) por('pressagios', { id: slug(o.nome.en), nome: o.nome, icone: o.icone || '', desc: o.desc });
  for (const a of craft.acoes || []) {
    const n = a.nome && a.nome.en; if (!n || !a.icone || tem('currencies', n) || tem('essencias', n)) continue;
    if (/\bEssence\b/.test(n) || a.cat === 'essence') por('essencias', { id: slug(n), nome: a.nome, icone: a.icone, desc: a.desc || null });
  }
  for (const r of Array.isArray(craft.runas) ? craft.runas : Object.values(craft.runas || {})) {
    if (tem('runas', r.nome.en) || tem('nucleos', r.nome.en) || tem('idolos', r.nome.en)) continue;
    const k = /Idol/.test(r.nome.en) ? 'idolos' : /Soul Core|Thesis|Gaze/.test(r.nome.en) ? 'nucleos' : 'runas';
    por(k, { id: slug(r.nome.en), nome: r.nome, icone: r.icone || '', nivel: r.nivel || null, efeitos: efeitosDe(r) });
  }
  // PT-BR por cima de tudo (também dos itens que vieram do catálogo antigo): nome e descrição das fichas do site, e cada
  // linha de modificador que ficou em inglês traduzida pelos moldes
  const nomesPt = ctx.nomesPt || {};
  const linhasPt = o => { if (!o || !Array.isArray(o.en)) return o; const pt = o.en.map((l, i) => { const a = (o.pt || [])[i]; return a && a !== l && !pareceIngles(a) ? a : linhaPt(l, moldes) || a || l; }); return { ...o, pt }; };
  for (const k of CATEGORIAS) for (const [n, x] of cat[k]) {
    const y = { ...x };
    if (nomesPt[n] && (!y.nome.pt || y.nome.pt === n)) y.nome = { ...y.nome, pt: nomesPt[n] };
    if (y.desc && dPt[n] && !pareceIngles(dPt[n]) && (!y.desc.pt || y.desc.pt === y.desc.en || pareceIngles(y.desc.pt))) y.desc = { ...y.desc, pt: dPt[n] };
    if (y.linhas) y.linhas = linhasPt(y.linhas);
    if (y.implicitos) y.implicitos = linhasPt(y.implicitos);
    if (Array.isArray(y.efeitos)) y.efeitos = y.efeitos.map(linhasPt);
    cat[k].set(n, y);
  }
  const categorias = Object.fromEntries(CATEGORIAS.map(k => [k, [...cat[k].values()].sort((a, b) => a.nome.en.localeCompare(b.nome.en))]));
  return { versaoJogo: ctx.versaoJogo || '', gerado: new Date().toISOString(), categorias };
}

// nomes que o app já conhecia (catálogo anterior ou, na primeira vez, os dados que vêm com o app), por categoria
function nomesConhecidos(anterior) {
  const cat = anterior('catalogo.json');
  if (cat && cat.categorias) return { porCat: Object.fromEntries(CATEGORIAS.map(k => [k, new Map((cat.categorias[k] || []).map(x => [x.nome.en, JSON.stringify(x)]))])), primeira: false };
  const c = anterior('craft.json') || {}, g = anterior('gemas-tags.json') || {}, u = (anterior('unicos-icones.json') || {}).icones || {};
  const todos = new Set([...(c.bases || []), ...(c.acoes || []), ...(c.omens || []), ...(c.runas || [])].map(x => x.nome && x.nome.en).filter(Boolean));
  for (const n of Object.keys(g)) todos.add(n);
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

  async function atualizar({ aviso = () => {}, fontes = FONTES, traducao = true } = {}) {
    if (estado.rodando) return estado;
    cancelar = false;
    Object.assign(estado, { rodando: true, fonte: '', feito: 0, total: 0, nome: '', erro: '', resumo: null, fontes: Object.fromEntries(FONTES.map(f => [f, { estado: fontes.includes(f) ? 'espera' : 'pulou', feito: 0, total: 0, itens: 0, msg: '' }])) });
    aviso({ ...estado });
    const rede = criarRede({ pastaCache: CACHE, versao, pausaMs, cancelado: () => cancelar });
    const memo = {};
    const anterior = nome => (nome in memo ? memo[nome] : (memo[nome] = lerJson(arq(nome))));
    const ctx = { catalogoAntes: anterior('catalogo.json') };
    const novos = {};
    const conhecidos = nomesConhecidos(anterior);
    const FN = { poe2way: fontePoe2way };
    const NOVO = PASTA + '.novo', VELHO = PASTA + '.velho';
    fs.rmSync(NOVO, { recursive: true, force: true });
    // ícones: os já baixados antes continuam; um ícone novo é baixado uma vez (pausa curta: são arquivos pequenos)
    const ICO_NOVO = path.join(NOVO, 'icones');
    fs.mkdirSync(ICO_NOVO, { recursive: true });
    try { if (fs.existsSync(path.join(PASTA, 'icones'))) fs.cpSync(path.join(PASTA, 'icones'), ICO_NOVO, { recursive: true }); } catch {}
    const icoFeitos = new Map();
    let nIcones = 0;
    async function baixarIcone(rel) {
      if (!rel || !/^\/db\/icons\/[\w/.-]+\.webp$/.test(rel)) return '';
      if (icoFeitos.has(rel)) return icoFeitos.get(rel);
      const nome = crypto.createHash('sha1').update(rel).digest('hex').slice(0, 16) + '.webp';
      const destino = path.join(ICO_NOVO, nome);
      let url = '';
      try {
        if (!fs.existsSync(destino)) {
          const r = await rede.bytes(P2W + rel, { pausa: Math.min(pausaMs, 250) });
          if (!/^image\//.test(r.tipo) || r.dados.length > 2e6) throw new Error('não é imagem');
          fs.writeFileSync(destino, r.dados); nIcones++;
        }
        url = ICO + nome;   // "dq-ico:<arquivo>": o app acha o arquivo (banco do usuário ou o que vem com o app)
      } catch (e) { if (e.message === 'cancelado') throw e; }
      icoFeitos.set(rel, url);
      return url;
    }
    try {
      for (const f of FONTES) {
        if (!fontes.includes(f)) continue;
        const st = estado.fontes[f];
        st.estado = 'rodando'; estado.fonte = f;
        const av = a => { Object.assign(st, { feito: a.feito ?? st.feito, total: a.total ?? st.total }); estado.feito = st.feito; estado.total = st.total; estado.nome = ''; aviso({ ...estado }); };
        av({ feito: 0, total: 1 });
        try {
          const r = await FN[f](rede, ctx, av, { anterior, baixarIcone, traducao });
          Object.assign(novos, r.arquivos || {});
          st.estado = (r.erros || []).length ? 'parcial' : 'ok'; st.itens = r.itens || 0; st.msg = (r.erros || []).slice(0, 4).join(' · ');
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
      if (!ctx.gemasTags) ctx.gemasTags = anterior('gemas-tags.json') || {};
      let resumoCat = null;
      if (ctx.db) {
        const catalogo = montarCatalogo(ctx);
        // ícone de item novo que só existe no site: baixado para a pasta do banco
        for (const k of CATEGORIAS) for (const x of catalogo.categorias[k]) {
          if (!/^https?:/.test(x.icone || '')) continue;
          x.icone = x.icone.startsWith(P2W + '/db/icons/') ? await baixarIcone(x.icone.slice(P2W.length)) : '';   // link da Wiki: a tela bloqueia
        }
        novos['catalogo.json'] = catalogo;
        resumoCat = compararCatalogo(conhecidos, catalogo);
        for (const k of CATEGORIAS) for (const x of resumoCat.novos[k]) if ((x.icone || '').startsWith(ICO)) x.icone = require('url').pathToFileURL(path.join(PASTA, 'icones', x.icone.slice(ICO.length))).href;
        resumoCat.totais = Object.fromEntries(CATEGORIAS.map(k => [k, catalogo.categorias[k].length]));
        resumoCat.icones = nIcones;
      }
      if (!Object.keys(novos).length) throw new Error('sem conexão com o banco de itens; os dados de antes continuam valendo');
      // grava numa pasta nova (com o que já havia e não mudou) e troca de uma vez
      fs.mkdirSync(NOVO, { recursive: true });
      if (fs.existsSync(PASTA)) for (const f of fs.readdirSync(PASTA)) if (!(f in novos) && fs.statSync(path.join(PASTA, f)).isFile() && f !== 'banco-meta.json' && vale(f)) fs.copyFileSync(path.join(PASTA, f), path.join(NOVO, f));
      for (const [f, obj] of Object.entries(novos)) fs.writeFileSync(path.join(NOVO, f), JSON.stringify(obj));
      const resumo = {
        quando: Date.now(), app: versao, versaoJogo: ctx.versaoJogo || '', arquivos: Object.keys(novos),
        fontes: Object.fromEntries(Object.entries(estado.fontes).map(([k, v]) => [k, { estado: v.estado, itens: v.itens, msg: v.msg }])),
        catalogo: resumoCat, primeira: !!conhecidos.primeira, rede: { ...rede.stats }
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
      try { fs.rmSync(NOVO, { recursive: true, force: true }); } catch {}
    }
    estado.rodando = false; estado.fonte = ''; estado.nome = '';
    aviso({ ...estado });
    return { ...estado };
  }
  // volta para os dados que vêm com o app (apaga só a pasta do banco do usuário)
  function restaurar() { if (estado.rodando) return false; fs.rmSync(PASTA, { recursive: true, force: true }); metaMemo = undefined; estado.resumo = null; estado.erro = ''; return true; }
  // arquivo de dados com os ícones "dq-ico:<arquivo>" trocados pelo endereço do arquivo: o baixado pelo usuário
  // (<userData>/banco/icones) ou o que vem com o app (data/icones-banco). Sem o arquivo, fica sem ícone.
  const icoMemo = new Map();
  const icoUrl = nome => {
    if (!icoMemo.has(nome)) { const u = [path.join(PASTA, 'icones', nome), path.join(pastaApp, 'data', 'icones-banco', nome)].find(f => fs.existsSync(f)); icoMemo.set(nome, u ? require('url').pathToFileURL(u).href : ''); }
    return icoMemo.get(nome);
  };
  function lerDado(nome) {
    try { return JSON.parse(fs.readFileSync(arq(nome), 'utf8').replace(/"dq-ico:([0-9a-f]{16}\.webp)"/g, (m, n) => JSON.stringify(icoUrl(n)))); } catch { return null; }
  }
  const restaurar2 = () => { icoMemo.clear(); return restaurar(); };
  return { atualizar: async op => { const r = await atualizar(op); icoMemo.clear(); return r; }, cancelar: () => { cancelar = true; }, estado: () => ({ ...estado, meta: meta() }), arq, meta, restaurar: restaurar2, catalogo: () => lerDado('catalogo.json'), lerDado, icoUrl, PASTA };
}

module.exports = { criarBancoDados, criarRede, montarCatalogo, fichaGema, fichaPt, linhaPt, pareceIngles, compararCatalogo, nomesConhecidos, linhasDb, tagsDaGema, juntarPaginas, rscDe, linhasEfeito, FONTES, CATEGORIAS, ARQUIVOS, PAGINAS };
