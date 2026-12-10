// Busca no trade oficial do Path of Exile 2 (pathofexile.com/trade2) para o Price check de itens raros:
// o jogador escolhe os afixos na janelinha e o app pergunta ao trade quanto custam itens parecidos.
// Sai do PC do próprio jogador, só quando ele aperta "Buscar preço", sem login, com o nome do app no
// User-Agent e respeitando o limite do trade (as regras vêm nos cabeçalhos X-Rate-Limit de cada resposta).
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
  const tipoDe = url => url.includes('/search/') ? 'busca' : url.includes('/fetch/') ? 'leitura' : 'outros';
  function esperaPara(tipo) {
    const L = LIMITE[tipo]; if (!L) return 0;
    const agora = Date.now(); let ate = L.castigoAte || 0;
    for (const [max, per] of L.regras) {
      const dentro = L.hist.filter(t => agora - t < per * 1000);
      if (dentro.length >= max) ate = Math.max(ate, dentro[dentro.length - max] + per * 1000 + 250);
    }
    return Math.max(0, ate - agora);
  }

  // op.esperar: quem pede espera a vez (o Custo da build); sem ele, devolve o erro "espera" com os segundos (Price check)
  async function pedir(url, op = {}) {
    const tipo = tipoDe(url);
    let w = esperaPara(tipo);
    if (w > 0) { if (!op.esperar || w > 10 * 60000) { const e = new Error('espera'); e.espera = Math.ceil(w / 1000); throw e; } await new Promise(res => setTimeout(res, w)); }
    const L = LIMITE[tipo] || (LIMITE[tipo] = { regras: [], hist: [], castigoAte: 0 }); L.hist.push(Date.now()); if (L.hist.length > 1200) L.hist.splice(0, L.hist.length - 1200);
    const r = await net.fetch(BASE + url, { method: op.method, body: op.body, headers: { 'User-Agent': UA, Accept: 'application/json', ...(op.headers || {}) } });
    const regras = (r.headers.get('x-rate-limit-ip') || '').split(',').filter(Boolean).map(x => x.split(':').map(Number));
    const estado = (r.headers.get('x-rate-limit-ip-state') || '').split(',').filter(Boolean).map(x => x.split(':').map(Number));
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
    if (r.status === 429) { L.castigoAte = Date.now() + (+(r.headers.get('retry-after') || 60)) * 1000; const e = new Error('espera'); e.espera = Math.ceil((L.castigoAte - Date.now()) / 1000); throw e; }
    const json = await r.json().catch(() => null);
    if (!r.ok) throw new Error((json && json.error && json.error.message) || ('HTTP ' + r.status));
    return json;
  }

  // a lista de "stats" do trade (texto com # → id), guardada no PC e renovada 1x por semana
  async function carregarStats() {
    if (indice) return indice;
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
  async function buscar(q) {
    const filtros = {};
    if (q.raridade === 'Unique') filtros.type_filters = { filters: { rarity: { option: 'unique' } } };
    else filtros.type_filters = { filters: { rarity: { option: 'nonunique' } } };
    if (q.ilvl) filtros.misc_filters = { filters: { ilvl: { min: q.ilvl } } };
    const corpo = { query: { status: { option: 'online' }, type: q.tipo || undefined, name: q.raridade === 'Unique' ? q.nome : undefined,
      stats: [{ type: 'and', filters: (q.stats || []).map(s => ({ id: s.id, value: s.min != null ? { min: s.min } : {} })) }], filters: filtros }, sort: { price: 'asc' } };
    const liga = encodeURIComponent(q.liga || 'Standard');
    const r = await pedir(`/api/trade2/search/poe2/${liga}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo), esperar: q.esperar });
    const link = `${BASE}/trade2/search/poe2/${liga}/${r.id}`;
    const ids = (r.result || []).slice(0, 10);
    let precos = [];
    if (ids.length) {
      const f = await pedir(`/api/trade2/fetch/${ids.join(',')}?query=${r.id}`, { esperar: q.esperar });
      precos = (f.result || []).filter(x => x && x.listing && x.listing.price).map(x => ({ valor: x.listing.price.amount, moeda: x.listing.price.currency, vendedor: (x.listing.account || {}).name || '', ilvl: (x.item || {}).ilvl }));
    }
    return { total: r.total || 0, link, precos };
  }

  // ligas do trade (Standard, Hardcore e a liga temporária da vez), guardadas por 1 dia
  let ligasCache = null;
  async function ligas() {
    if (ligasCache && Date.now() - ligasCache.quando < 24 * 3600 * 1000) return ligasCache.lista;
    const r = await pedir('/api/trade2/data/leagues');
    ligasCache = { quando: Date.now(), lista: (r.result || []).filter(l => !l.realm || l.realm === 'poe2') };
    return ligasCache.lista;
  }

  return { statDe, buscar, carregarStats, ligas };
}

module.exports = { criarTrade };
