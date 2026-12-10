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
  const UA = `DropQuest/${versao} (+https://github.com/manoimp/DropQuest)`;
  const arqStats = path.join(pastaUsuario, 'trade-stats.json');
  let stats = null, indice = null;
  let bloqueadoAte = 0;                 // o trade pediu para esperar (429 ou limite cheio)
  const pedidos = [];                   // horários das buscas, para não passar do limite

  async function pedir(url, op = {}) {
    if (Date.now() < bloqueadoAte) { const e = new Error('espera'); e.espera = Math.ceil((bloqueadoAte - Date.now()) / 1000); throw e; }
    const r = await net.fetch(BASE + url, { ...op, headers: { 'User-Agent': UA, Accept: 'application/json', ...(op.headers || {}) } });
    // limite: "5:10:60,15:60:300" = 5 pedidos em 10 s (castigo de 60 s); o estado diz quantos já foram
    const regras = (r.headers.get('x-rate-limit-ip') || '').split(',').map(x => x.split(':').map(Number));
    const estado = (r.headers.get('x-rate-limit-ip-state') || '').split(',').map(x => x.split(':').map(Number));
    estado.forEach((e, i) => { const g = regras[i]; if (g && e[0] >= g[0] - 1) bloqueadoAte = Math.max(bloqueadoAte, Date.now() + g[1] * 1000); if (e[2] > 0) bloqueadoAte = Math.max(bloqueadoAte, Date.now() + e[2] * 1000); });
    if (r.status === 429) { bloqueadoAte = Date.now() + (+(r.headers.get('retry-after') || 60)) * 1000; const e = new Error('espera'); e.espera = Math.ceil((bloqueadoAte - Date.now()) / 1000); throw e; }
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
  async function buscar(q) {
    const agora = Date.now();
    while (pedidos.length && agora - pedidos[0] > 60000) pedidos.shift();
    if (pedidos.length >= 6) { const e = new Error('espera'); e.espera = Math.ceil((60000 - (agora - pedidos[0])) / 1000); throw e; }
    pedidos.push(agora);
    const filtros = {};
    if (q.raridade === 'Unique') filtros.type_filters = { filters: { rarity: { option: 'unique' } } };
    else filtros.type_filters = { filters: { rarity: { option: 'nonunique' } } };
    if (q.ilvl) filtros.misc_filters = { filters: { ilvl: { min: q.ilvl } } };
    const corpo = { query: { status: { option: 'online' }, type: q.tipo || undefined, name: q.raridade === 'Unique' ? q.nome : undefined,
      stats: [{ type: 'and', filters: (q.stats || []).map(s => ({ id: s.id, value: s.min != null ? { min: s.min } : {} })) }], filters: filtros }, sort: { price: 'asc' } };
    const liga = encodeURIComponent(q.liga || 'Standard');
    const r = await pedir(`/api/trade2/search/poe2/${liga}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
    const link = `${BASE}/trade2/search/poe2/${liga}/${r.id}`;
    const ids = (r.result || []).slice(0, 10);
    let precos = [];
    if (ids.length) {
      const f = await pedir(`/api/trade2/fetch/${ids.join(',')}?query=${r.id}`);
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
