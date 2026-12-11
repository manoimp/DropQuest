// Busca no trade oficial do Path of Exile 2 (pathofexile.com/trade2) para o Price check de itens raros:
// o jogador escolhe os afixos na janelinha e o app pergunta ao trade quanto custam itens parecidos.
// Sai do PC do próprio jogador, só quando ele aperta "Buscar preço", com o nome do app no User-Agent e respeitando
// o limite do trade (as regras vêm nos cabeçalhos X-Rate-Limit de cada resposta). Sem conta, sem login; com a conta do
// trade conectada (Ajustes → Conta do trade, src/conta-poe.js) a busca vai pela sessão dela e traz o "Ir ao hideout".
'use strict';
const { net } = require('electron');
const fs = require('fs');
const path = require('path');

const BASE = 'https://www.pathofexile.com';
const SEMANA = 7 * 24 * 3600 * 1000;

function criarTrade({ pastaUsuario, versao }) {
  // identificação pedida pela GGG para apps de terceiros: nome/versão e um contato (as Issues do GitHub do projeto)
  const UA = `DropQuest/${versao} (contact: https://github.com/manoimp/DropQuest/issues)`;
  const arqStats = path.join(pastaUsuario, 'trade-stats.json');
  let stats = null, indice = null;
  // Limite do trade, separado por tipo de pedido (a busca e a leitura dos anúncios têm contadores próprios).
  // Cada resposta traz as regras ("5:10:60,15:60:300,30:300:1800" = 5 pedidos em 10 s, 15 em 60 s, 30 em 5 min) e
  // quantos já foram. Antes de cada pedido o app calcula quanto falta para caber de novo e espera SÓ isso (antes ele
  // parava a janela inteira, até 5 minutos, quando chegava perto do limite).
  const LIMITE = {};   // tipo → { regras: [[máx, período s]], hist: [horários dos pedidos], castigoAte }
  const tipoDe = url => url.includes('/search/') ? 'busca' : url.includes('/fetch/') ? 'leitura' : url.includes('/whisper') ? 'viagem' : 'outros';
  // com a conta conectada o trade manda DOIS limites: o do IP e o da conta (X-Rate-Limit-Account); cada um tem o seu histórico
  const limites = tipo => [tipo, tipo + '@conta'].map(k => LIMITE[k]).filter(Boolean);
  function esperaPara(tipo) {
    const agora = Date.now(); let ate = 0;
    for (const L of limites(tipo)) {
      ate = Math.max(ate, L.castigoAte || 0);
      for (const [max, per] of L.regras) {
        const dentro = L.hist.filter(t => agora - t < per * 1000);
        if (dentro.length >= max) ate = Math.max(ate, dentro[dentro.length - max] + per * 1000 + 250);
      }
    }
    return Math.max(0, ate - agora);
  }
  // lê as regras e o estado de um cabeçalho (ip ou account) e acerta o histórico daquele limite
  function anotar(chave, r, qual) {
    const regras = (r.headers.get('x-rate-limit-' + qual) || '').split(',').filter(Boolean).map(x => x.split(':').map(Number));
    const estado = (r.headers.get('x-rate-limit-' + qual + '-state') || '').split(',').filter(Boolean).map(x => x.split(':').map(Number));
    if (!regras.length && !estado.length) return null;
    const L = LIMITE[chave] || (LIMITE[chave] = { regras: [], hist: [Date.now()], castigoAte: 0 });
    if (regras.length) L.regras = regras.map(g => [g[0], g[1]]);
    // o trade conta mais pedidos do que os nossos (outro programa, outra janela): completa o histórico para bater
    // os pedidos que faltam entram no COMEÇO da janela de cada regra (os que vencem primeiro), da janela menor para a
    // maior: assim os 100 pedidos das últimas 6 h não fazem a janela de 10 s ou de 5 min parecer cheia
    estado.slice().sort((a, b) => a[1] - b[1]).forEach(([n, per, castigo]) => {
      const agora = Date.now(), nossos = L.hist.filter(t => agora - t < per * 1000).length;
      for (let i = nossos; i < Math.min(n, 1000); i++) L.hist.push(agora - per * 1000 + 1500);
      if (castigo > 0) L.castigoAte = Math.max(L.castigoAte, agora + castigo * 1000);
    });
    L.hist.sort((a, b) => a - b);
    return L;
  }

  // op.esperar: quem pede espera a vez (o Custo da build); sem ele, devolve o erro "espera" com os segundos (Price check)
  // op.sessao: a sessão da conta do trade (src/conta-poe.js), para os pedidos que precisam de login; sem ela, sem login
  async function pedir(url, op = {}) {
    const tipo = tipoDe(url);
    let w = esperaPara(tipo);
    if (w > 0) { if (!op.esperar || w > 10 * 60000) { const e = new Error('espera'); e.espera = Math.ceil(w / 1000); throw e; } await new Promise(res => setTimeout(res, w)); }
    for (const k of [tipo, tipo + '@conta']) { const L = LIMITE[k]; if (L && (k === tipo || op.sessao)) { L.hist.push(Date.now()); if (L.hist.length > 1200) L.hist.splice(0, L.hist.length - 1200); } }
    const init = { method: op.method, body: op.body, headers: { 'User-Agent': UA, Accept: 'application/json', ...(op.headers || {}) }, signal: AbortSignal.timeout(op.tempo || 20000) };
    let r;
    try { r = op.sessao ? await op.sessao.fetch(BASE + url, { ...init, credentials: 'include' }) : await net.fetch(BASE + url, init); }
    catch (e) { if (e && (e.name === 'TimeoutError' || e.name === 'AbortError')) { const x = new Error('tempo'); x.tempo = true; throw x; } throw e; }
    anotar(tipo, r, 'ip'); anotar(tipo + '@conta', r, 'account');
    if (r.status === 429) {
      const ate = Date.now() + (+(r.headers.get('retry-after') || 60)) * 1000, lst = limites(tipo);
      if (!lst.length) lst.push(LIMITE[tipo] = { regras: [], hist: [], castigoAte: 0 });
      for (const x of lst) x.castigoAte = Math.max(x.castigoAte || 0, ate);
      const e = new Error('espera'); e.espera = Math.ceil((ate - Date.now()) / 1000); throw e;
    }
    const json = await r.json().catch(() => null);
    if (!r.ok) { const e = new Error((json && json.error && json.error.message) || ('HTTP ' + r.status)); e.status = r.status; e.codigo = json && json.error && json.error.code; throw e; }
    return json;
  }

  // a lista de "stats" do trade (texto com # → id), guardada no PC e renovada 1x por semana
  // vários afixos pedem ao mesmo tempo: UM pedido só da lista (antes cada afixo baixava a lista inteira na 1ª vez)
  let carregando = null;
  function carregarStats() {
    if (indice) return Promise.resolve(indice);
    return carregando || (carregando = carregarStats1().finally(() => { carregando = null; }));
  }
  async function carregarStats1() {
    try { const st = fs.statSync(arqStats); if (Date.now() - st.mtimeMs < SEMANA) stats = JSON.parse(fs.readFileSync(arqStats, 'utf8')); } catch {}
    if (!stats) {
      try { stats = await pedir('/api/trade2/data/stats'); fs.writeFileSync(arqStats, JSON.stringify(stats)); }
      catch (e) { try { stats = JSON.parse(fs.readFileSync(arqStats, 'utf8')); } catch { throw e; } }
    }
    indice = {};
    for (const g of stats.result || []) for (const e of g.entries || []) {
      const k = g.id + '|' + e.text.toLowerCase();
      if (!indice[k]) indice[k] = e.id;
    }
    return indice;
  }

  const NUM = /[+-]?\d+(?:\.\d+)?/g;
  // "165% increased Physical Damage" (prefixo) → { id: 'explicit.stat_…', valor: 165 }
  async function statDe(texto, tipo) {
    const ind = await carregarStats();
    const grupo = tipo === 'implicito' ? 'implicit' : 'explicit';
    const nums = (texto.match(NUM) || []).map(Number);
    const chaves = [texto.replace(NUM, m => (m[0] === '+' ? '+#' : m[0] === '-' ? '-#' : '#')), texto.replace(NUM, '#'), texto.replace(/^\+/, '').replace(NUM, '#')];
    for (const c of chaves) { const id = ind[grupo + '|' + c.toLowerCase()]; if (id) return { id, valor: nums.length ? nums.reduce((s, v) => s + v, 0) / nums.length : null }; }
    return null;
  }

  // busca: { liga, tipo, raridade, nome, ilvl, stats: [{ id, min }] } → { total, link, precos: [{ valor, moeda, vendedor }] }
  // q.esperar: espera a vez em vez de devolver "espera" (o Custo da build lê vários itens seguidos)
  // q.corpo: a consulta já montada (src/pc-filtros.js, Price check); q.sessao: a sessão da conta (anúncios com o token do hideout)
  async function buscar(q) {
    let corpo = q.corpo;
    if (!corpo) {
      const filtros = {};
      if (q.raridade === 'Unique') filtros.type_filters = { filters: { rarity: { option: 'unique' } } };
      else filtros.type_filters = { filters: { rarity: { option: 'nonunique' } } };
      if (q.ilvl) filtros.type_filters.filters.ilvl = { min: q.ilvl };
      corpo = { query: { status: { option: 'online' }, type: q.tipo || undefined, name: q.raridade === 'Unique' ? q.nome : undefined,
        stats: [{ type: 'and', filters: (q.stats || []).map(s => ({ id: s.id, value: s.min != null ? { min: s.min } : {} })) }], filters: filtros }, sort: { price: 'asc' } };
    }
    const liga = encodeURIComponent(q.liga || 'Standard');
    const r = await pedir(`/api/trade2/search/poe2/${liga}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo), esperar: q.esperar, sessao: q.sessao });
    const link = `${BASE}/trade2/search/poe2/${liga}/${r.id}`;
    const ids = (r.result || []).slice(0, 10);
    let precos = [];
    if (ids.length) {
      const f = await pedir(`/api/trade2/fetch/${ids.join(',')}?query=${r.id}`, { esperar: q.esperar, sessao: q.sessao });
      precos = (f.result || []).filter(x => x && x.listing && x.listing.price).map(x => {
        const l = x.listing, ac = l.account || {};
        return { id: x.id, valor: l.price.amount, moeda: l.price.currency, vendedor: ac.name || '', personagem: ac.lastCharacterName || '', online: ac.online ? (ac.online.status || 'online') : '',
          indexado: l.indexed || '', instantanea: l.fee != null, taxa: l.fee != null ? l.fee : null, token: l.hideout_token || '', stash: l.stash || null, ilvl: (x.item || {}).ilvl, item: x.item || null };
      });
    }
    return { total: r.total || 0, link, precos };
  }

  // "Ir ao hideout": pede ao trade a viagem até o hideout do vendedor de um anúncio de compra instantânea
  // POST /api/trade2/whisper { token } (o hideout_token do anúncio, que só vem com a conta conectada e vale ~5 min).
  // { success: true } = viajando; { success: false } = item disputado (o site manda de novo com continue: true);
  // { error: { message } } = recusado. Sempre pela sessão da conta, com o Origin/Referer do próprio site.
  async function irHideout({ token, continuar, sessao }) {
    if (!sessao) throw new Error('semConta');
    const corpo = { token }; if (continuar) corpo.continue = true;
    const r = await pedir('/api/trade2/whisper', { method: 'POST', sessao, body: JSON.stringify(corpo), tempo: 15000,
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest', Origin: BASE, Referer: BASE + '/trade2' } });
    if (r && r.error) return { ok: false, msg: String(r.error.message || r.error.code || 'erro') };
    if (r && r.success === true) return { ok: true };
    if (r && r.success === false) return { ok: false, disputado: true };
    return { ok: false, msg: 'resposta inesperada' };
  }
  // validade do token (JWT, campo exp em segundos): passou (com 15 s de folga) → "busque de novo", sem mandar nada
  function tokenVencido(token, agora = Date.now()) {
    try { const b = String(token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); const j = JSON.parse(Buffer.from(b, 'base64').toString('utf8')); return typeof j.exp === 'number' ? agora > j.exp * 1000 - 15000 : false; } catch { return false; }
  }

  // ligas do trade (Standard, Hardcore e a liga temporária da vez), guardadas por 1 dia
  let ligasCache = null;
  async function ligas() {
    if (ligasCache && Date.now() - ligasCache.quando < 24 * 3600 * 1000) return ligasCache.lista;
    const r = await pedir('/api/trade2/data/leagues');
    ligasCache = { quando: Date.now(), lista: (r.result || []).filter(l => !l.realm || l.realm === 'poe2') };
    return ligasCache.lista;
  }

  return { statDe, buscar, carregarStats, ligas, irHideout, tokenVencido, statsProntos: () => !!indice };
}

module.exports = { criarTrade };
