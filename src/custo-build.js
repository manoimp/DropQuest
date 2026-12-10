// Drop Builder · Custo Total Estimado da Build: o mesmo caminho do Price check, só que para todos os itens da build e
// sem abrir janela nenhuma. O jogador clica em "Calcular custo" e vê só o ícone de carregando até sair o valor.
//   únicos  → preço do servidor de preços do DropQuest (poe.ninja); sem ele, busca no trade pelo nome
//   raros e mágicos → busca no trade oficial pela base + os principais afixos (valor mínimo 80% do item), e se não
//                     houver anúncio parecido, de novo com só os 2 primeiros afixos
//   brancos, gemas e frascos/patuás normais ou mágicos não entram (valem quase nada e só gastariam pedidos do trade)
// Velocidade: o trade deixa 5 buscas em 10 s, 15 em 1 min e 30 em 5 min; o trade.js espera só o necessário entre
// elas, a busca com 2 afixos só acontece se a primeira não achar nada, e a tela mostra "Lendo N de M".
// Valor de cada item = mediana dos anúncios mais baratos, convertida para Divine pela cotação do dia.
// É um rumo, não o preço exato: o trade muda toda hora e itens raros quase nunca têm um igual à venda.
'use strict';

const HORA = 3600 * 1000;
const esperar = ms => new Promise(r => setTimeout(r, ms));
const EXPLICITOS = new Set(['explicito', 'fraturado', 'prof', 'mutado', 'criado']);

function criarCustoBuild({ precos, trade, ligaDoTrade, ligaDePreco }) {
  const memoria = new Map();      // chave do item → { quando, r } (1 hora)
  let rodando = null;

  // o trade limita os pedidos: quando pede para esperar, espera (até 2 min por vez) e tenta de novo
  async function buscarComCalma(q) {
    for (let i = 0; i < 6; i++) {
      try { return await trade.buscar({ ...q, esperar: true }); }
      catch (e) { if (!e.espera) throw e; await esperar(Math.min(120, e.espera + 1) * 1000); }
    }
    throw new Error('trade ocupado');
  }

  function mediana(lista) {
    if (!lista.length) return null;
    const v = [...lista].sort((a, b) => a - b), m = Math.floor(v.length / 2);
    return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
  }
  // anúncios do trade → Divine (só os em moedas com cotação)
  function emDivine(anuncios, taxas) {
    const vals = [];
    for (const a of anuncios) {
      const t = a.moeda === 'divine' ? 1 : taxas[a.moeda];
      if (t && a.valor > 0) vals.push(a.valor / t);
    }
    return mediana(vals.slice(0, 10));
  }

  async function statsDoItem(it) {
    const out = [];
    for (const l of it.linhas || []) {
      if (!(l.k === 'implicito' || EXPLICITOS.has(l.k)) || l.sem) continue;
      try {
        const s = await trade.statDe(l.t, l.k === 'implicito' ? 'implicito' : 'explicito');
        if (s) out.push({ id: s.id, min: s.valor != null && s.valor > 0 ? Math.floor(s.valor * 0.8) : undefined, imp: l.k === 'implicito' });
      } catch {}
    }
    // os explícitos mandam no preço; o implícito só entra se sobrar espaço
    return [...out.filter(s => !s.imp), ...out.filter(s => s.imp)].slice(0, 4).map(({ id, min }) => ({ id, min }));
  }

  async function precoDoItem(it, ctx) {
    const rar = String(it.raridade || '').toUpperCase();
    const chave = ctx.liga + '|' + JSON.stringify([it.nome, it.base, rar, (it.linhas || []).map(l => l.t)]);
    const m = memoria.get(chave); if (m && Date.now() - m.quando < HORA) return m.r;
    let r = { valor: null, fonte: null, anuncios: 0 };
    if (rar === 'UNIQUE' || rar === 'RELIC') {
      try {
        const p = await precos.precoDe({ nome: it.nome, base: it.base, raridade: 'Unique' }, ctx.ligaPreco);
        if (p && p.achado && p.achado.it.v != null) r = { valor: p.achado.it.v, fonte: 'ninja', anuncios: p.achado.it.anuncios || 0 };
      } catch {}
      if (r.valor == null) {
        // a base do PoB às vezes tem outro nome no trade: aí busca só pelo nome do único
        const b = await buscarComCalma({ liga: ctx.liga, tipo: it.base, raridade: 'Unique', nome: it.nome, stats: [] })
          .catch(() => buscarComCalma({ liga: ctx.liga, raridade: 'Unique', nome: it.nome, stats: [] }));
        r = { valor: emDivine(b.precos, ctx.taxas), fonte: 'trade', anuncios: b.total };
      }
    } else if ((rar === 'RARE' || rar === 'MAGIC') && !(rar === 'MAGIC' && /Flask|Charm/i.test(it.base || ''))) {
      const stats = await statsDoItem(it);
      let b = await buscarComCalma({ liga: ctx.liga, tipo: it.base, raridade: 'Rare', stats });
      if (b.total === 0 && stats.length > 2) b = await buscarComCalma({ liga: ctx.liga, tipo: it.base, raridade: 'Rare', stats: stats.slice(0, 2) });
      r = { valor: emDivine(b.precos, ctx.taxas), fonte: 'trade', anuncios: b.total };
    } else return null;
    memoria.set(chave, { quando: Date.now(), r });
    return r;
  }

  // itens: [{ slot, nome, base, raridade, linhas }] → { total, itens, semPreco, liga, quando }
  // aoAndar(feitos, total, parcial): avisa a tela a cada item lido
  async function estimar(itens, aoAndar) {
    if (rodando) return rodando;
    rodando = (async () => {
      const ligaPreco = ligaDePreco(), { dados } = await precos.liga(ligaPreco);
      const ctx = { liga: ligaDoTrade(), ligaPreco, taxas: (dados.core && dados.core.taxas) || {} };
      const out = []; let total = 0, semPreco = 0, erro = '';
      let feitos = 0; const lista = itens || [];
      for (const it of lista) {
        if (aoAndar) try { aoAndar(feitos, lista.length, total); } catch {}
        let r = null;
        try { r = await precoDoItem(it, ctx); } catch (e) { erro = String(e.message || e); if (process.env.MIP_DEBUG) process.stderr.write('[custo] ' + it.slot + ': ' + erro + String.fromCharCode(10)); r = { valor: null, fonte: null, anuncios: 0 }; }
        feitos++;
        if (!r) continue;
        if (r.valor != null) total += r.valor; else semPreco++;
        out.push({ slot: it.slot, nome: it.nome || it.base, valor: r.valor, fonte: r.fonte, anuncios: r.anuncios });
      }
      const dv = ((dados.core && dados.core.moedas) || []).find(m => m.id === 'divine');
      return { total, itens: out, semPreco, liga: ctx.liga, quando: Date.now(), icone: dv ? dv.icone : '', erro: out.length && out.every(x => x.valor == null) ? erro : '' };
    })().finally(() => { rodando = null; });
    return rodando;
  }

  return { estimar };
}

module.exports = { criarCustoBuild };
