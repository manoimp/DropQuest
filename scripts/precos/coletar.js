// Coletor de preços do DropQuest: o "servidor" de preços pedido pelas regras do poe.ninja (https://poe.ninja/docs/api).
// Roda de hora em hora no GitHub Actions (.github/workflows/precos.yml), NUNCA no PC do jogador:
//   1. lê as ligas públicas            GET /poe2/api/economy/leagues
//   2. lê cada categoria de câmbio      GET /poe2/api/economy/exchange/current/overview?league=&type=
//   3. lê cada categoria de únicos      GET /poe2/api/economy/stash/current/item/overview?league=&type=
//   4. grava um JSON enxuto por liga + o histórico (1 ponto por dia e por item, 120 dias) + o índice.
// Os apps instalados baixam só esses arquivos (1x por hora). Assim o poe.ninja recebe ~25 pedidos por hora,
// não importa quantos jogadores usem o DropQuest. Só endpoints públicos de ECONOMIA (nada de builds/perfis).
// Uso: node scripts/precos/coletar.js <pasta-saida>
'use strict';
const fs = require('fs');
const path = require('path');

const BASE = 'https://poe.ninja';
const UA = 'DropQuest-precos/1.0 (+https://github.com/manoimp/DropQuest; app gratuito do canal Mano Imp)';
const ESPERA = 1200;          // ms entre pedidos (pouco volume, sem concorrência)
const DIAS_HIST = 120;

// tipos aceitos (lista oficial da página de API do poe.ninja, 09/12/2026)
const CAMBIO = ['Currency', 'Fragments', 'Abyss', 'UncutGems', 'LineageSupportGems', 'Essences', 'SoulCores', 'Idols', 'Runes',
  'Ritual', 'Expedition', 'Delirium', 'Breach', 'Verisium'];
const UNICOS = ['UniqueWeapons', 'UniqueArmours', 'UniqueAccessories', 'UniqueFlasks', 'UniqueCharms', 'UniqueJewels',
  'UniqueSanctumRelics', 'UniqueTablets', 'PrecursorTablets'];

const dormir = ms => new Promise(r => setTimeout(r, ms));
const r4 = x => x == null ? null : Math.round(x * 1e4) / 1e4;

async function pegar(url, etags) {
  const cab = { 'User-Agent': UA, Accept: 'application/json' };
  if (etags[url]) cab['If-None-Match'] = etags[url].etag;
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    try {
      const r = await fetch(BASE + url, { headers: cab });
      if (r.status === 304 && etags[url]) return etags[url].json;
      if (r.status === 429) { await dormir(15000); continue; }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const json = await r.json();
      const etag = r.headers.get('etag');
      if (etag) etags[url] = { etag, json };
      return json;
    } catch (e) {
      if (tentativa === 2) throw e;
      await dormir(4000);
    }
  }
}

// câmbio → { itens: [{ id, nome, icone, det, v, vol, par, parTaxa, d7:[7], d7t }] }
function enxugarCambio(j) {
  const meta = new Map((j.items || []).map(i => [i.id, i]));
  return (j.lines || []).map(l => {
    const m = meta.get(l.id) || {};
    return { id: l.id, nome: m.name || l.id, icone: m.image || '', det: m.detailsId || l.id, v: r4(l.primaryValue),
      vol: r4(l.volumePrimaryValue), par: l.maxVolumeCurrency || null, parTaxa: r4(l.maxVolumeRate),
      d7: l.sparkline ? l.sparkline.data : null, d7t: l.sparkline ? l.sparkline.totalChange : null };
  });
}
// únicos → { itens: [{ id, nome, base, var, icone, v, anuncios, corr, d7, d7t, mods }] }
function enxugarUnicos(j) {
  return (j.lines || []).map(l => ({
    id: 'u' + (l.id ?? l.itemId), nome: l.name, base: l.baseType || '', var: l.variant || '', icone: l.icon || '', det: l.detailsId || '',
    v: r4(l.primaryValue), anuncios: l.listingCount ?? null, corr: !!l.corrupted, nivel: l.levelRequired ?? null,
    d7: l.sparkLine ? l.sparkLine.data : null, d7t: l.sparkLine ? l.sparkLine.totalChange : null,
    mods: [...(l.implicitModifiers || []), ...(l.explicitModifiers || [])].map(m => (m && m.text) || m).filter(x => typeof x === 'string').slice(0, 14),
    texto: l.flavourText || ''
  }));
}

async function coletarLiga(liga, etags) {
  const out = { liga: liga.id, nome: liga.name, gerado: new Date().toISOString(), core: null, categorias: {} };
  const q = t => `?league=${encodeURIComponent(liga.id)}&type=${t}`;
  for (const t of CAMBIO) {
    try {
      const j = await pegar('/poe2/api/economy/exchange/current/overview' + q(t), etags);
      if (j && j.core && !out.core) out.core = { primaria: j.core.primary, secundaria: j.core.secondary, taxas: j.core.rates,
        moedas: (j.core.items || []).map(i => ({ id: i.id, nome: i.name, icone: i.image })) };
      out.categorias[t] = { tipo: 'cambio', itens: enxugarCambio(j || {}) };
    } catch (e) { out.categorias[t] = { tipo: 'cambio', itens: [], erro: String(e.message || e) }; }
    await dormir(ESPERA);
  }
  for (const t of UNICOS) {
    try {
      const j = await pegar('/poe2/api/economy/stash/current/item/overview' + q(t), etags);
      out.categorias[t] = { tipo: 'unicos', itens: enxugarUnicos(j || {}) };
    } catch (e) { out.categorias[t] = { tipo: 'unicos', itens: [], erro: String(e.message || e) }; }
    await dormir(ESPERA);
  }
  return out;
}

// histórico: 1 ponto por dia (o último da hora mais recente do dia vence) + taxas de hora em hora (72 h)
function juntarHistorico(antigo, liga) {
  const h = antigo && antigo.liga === liga.liga ? antigo : { liga: liga.liga, dias: {}, horas: [] };
  const dia = liga.gerado.slice(0, 10);
  for (const [t, c] of Object.entries(liga.categorias)) {
    for (const it of c.itens) {
      if (it.v == null) continue;
      const k = t + ':' + it.id;
      const serie = h.dias[k] || (h.dias[k] = []);
      const ultimo = serie[serie.length - 1];
      if (ultimo && ultimo[0] === dia) ultimo[1] = it.v; else serie.push([dia, it.v]);
      while (serie.length > DIAS_HIST) serie.shift();
    }
  }
  if (liga.core) {
    h.horas.push([liga.gerado.slice(0, 13), liga.core.taxas]);
    while (h.horas.length > 72) h.horas.shift();
  }
  return h;
}

async function main() {
  const saida = path.resolve(process.argv[2] || 'precos-saida');
  fs.mkdirSync(saida, { recursive: true });
  const arqEtags = path.join(saida, '.etags.json');
  let etags = {}; try { etags = JSON.parse(fs.readFileSync(arqEtags, 'utf8')); } catch {}
  const ligas = await pegar('/poe2/api/economy/leagues', etags);
  const indice = { fonte: 'poe.ninja (https://poe.ninja/poe2/economy)', gerado: new Date().toISOString(), ligas: [] };
  for (const l of ligas) {
    const dados = await coletarLiga(l, etags);
    const arq = 'liga-' + l.id.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.json';
    // ícones do assets.poe.ninja → a mesma arte no poe2db (o app não carrega imagens do poe.ninja; ver src/icones-ninja.js)
    try { const Icones = require('../../src/icones-ninja'); const raizApp = path.join(__dirname, '..', '..', 'data'); Icones.consertar(dados, Icones.criarMapa({ craft: path.join(raizApp, 'craft.json'), catalogo: path.join(raizApp, 'catalogo.json'), gemas: path.join(raizApp, 'gemas.json') })); } catch (e) { console.log('icones:', e.message); }
    fs.writeFileSync(path.join(saida, arq), JSON.stringify(dados));
    const arqH = arq.replace('liga-', 'hist-');
    let antigo = null; try { antigo = JSON.parse(fs.readFileSync(path.join(saida, arqH), 'utf8')); } catch {}
    fs.writeFileSync(path.join(saida, arqH), JSON.stringify(juntarHistorico(antigo, dados)));
    const n = Object.values(dados.categorias).reduce((s, c) => s + c.itens.length, 0);
    indice.ligas.push({ id: l.id, nome: l.name, arquivo: arq, historico: arqH, itens: n, gerado: dados.gerado });
    console.log(`${l.id}: ${n} itens`);
  }
  fs.writeFileSync(path.join(saida, 'indice.json'), JSON.stringify(indice, null, 1));
  // guarda as respostas para o próximo "If-None-Match" (o poe.ninja responde 304 quando nada mudou)
  fs.writeFileSync(arqEtags, JSON.stringify(etags));
}

main().catch(e => { console.error(e); process.exit(1); });
