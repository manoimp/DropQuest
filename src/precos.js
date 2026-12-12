// Preços da economia (Economia e Price check). O app NUNCA chama o poe.ninja direto: lê os arquivos que o
// "servidor de preços" do DropQuest publica de hora em hora (GitHub Actions → ramo "precos", ver
// scripts/precos/coletar.js). Ordem: arquivo baixado na última hora → baixa de novo → cópia guardada no PC →
// amostra que veio com o app (data/precos). Preço sempre com a hora em que foi coletado.
'use strict';
const fs = require('fs');
const path = require('path');

const SERVIDOR = 'https://raw.githubusercontent.com/manoimp/DropQuest/precos/';
const VALIDADE = 60 * 60 * 1000;   // o PoE2 no poe.ninja só muda de hora em hora

function criarPrecos({ pastaUsuario, pastaApp, arqDado }) {
  const dado = arqDado || (nome => path.join(pastaApp, 'data', nome));
  const cache = path.join(pastaUsuario, 'precos');
  const amostra = path.join(pastaApp, 'data', 'precos');
  const mem = {};             // arquivo → { json, quando, origem }
  let nomesPt = null;

  const lerJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
  // ícones que vêm do assets.poe.ninja viram a mesma arte no poe2db (ver src/icones-ninja.js)
  const Icones = require('./icones-ninja');
  let mapaIcones = null;
  const comIcones = r => { if (r && r.json) { if (!mapaIcones) mapaIcones = Icones.criarMapa({ craft: dado('craft.json'), catalogo: dado('catalogo.json'), gemas: dado('gemas.json') }); Icones.consertar(r.json, mapaIcones); } return r; };

  async function baixar(arq) {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(SERVIDOR + arq + '?t=' + Math.floor(Date.now() / VALIDADE), { signal: ctl.signal, headers: { 'User-Agent': 'DropQuest' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const json = await r.json();
      fs.mkdirSync(cache, { recursive: true });
      fs.writeFileSync(path.join(cache, arq), JSON.stringify(json));
      return json;
    } finally { clearTimeout(t); }
  }

  // forcar = botão "Atualizar agora" (ainda respeita 5 min, para não martelar o servidor)
  async function arquivo(arq, forcar) { return comIcones(await arquivoBruto(arq, forcar)); }
  async function arquivoBruto(arq, forcar) {
    const m = mem[arq], agora = Date.now();
    if (m && agora - m.quando < (forcar ? 5 * 60 * 1000 : VALIDADE)) return m;
    const noPc = path.join(cache, arq);
    let st = null; try { st = fs.statSync(noPc); } catch {}
    if (!forcar && st && agora - st.mtimeMs < VALIDADE) {
      const json = lerJson(noPc); if (json) return (mem[arq] = { json, quando: st.mtimeMs, origem: 'cache' });
    }
    try { const json = await baixar(arq); return (mem[arq] = { json, quando: agora, origem: 'servidor' }); }
    catch (e) {
      const json = lerJson(noPc); if (json) return (mem[arq] = { json, quando: st ? st.mtimeMs : agora, origem: 'cache', erro: String(e.message || e) });
      const a = lerJson(path.join(amostra, arq)); if (a) return (mem[arq] = { json: a, quando: agora, origem: 'amostra', erro: String(e.message || e) });
      throw e;
    }
  }

  async function ligas(forcar) {
    const r = await arquivo('indice.json', forcar);
    return { ...r.json, origem: r.origem, erro: r.erro };
  }

  async function liga(id, forcar) {
    const ind = await ligas(forcar);
    const l = (ind.ligas || []).find(x => x.id === id) || (ind.ligas || [])[0];
    if (!l) throw new Error('sem ligas');
    const [d, h] = await Promise.all([arquivo(l.arquivo, forcar), arquivo(l.historico, forcar).catch(() => null)]);
    return { dados: d.json, historico: h ? h.json : null, origem: d.origem, erro: d.erro, ligas: ind.ligas };
  }

  function nomes() {
    // nomes da economia (POE2WAY) + bases dos itens (POE2WAY, a mesma tradução do Crafting)
    if (!nomesPt) nomesPt = { ...((lerJson(dado('itens-pt.json')) || {}).bases || {}), ...((lerJson(path.join(pastaApp, 'data', 'economia-nomes-pt.json')) || {}).nomes || {}) };
    return nomesPt;
  }

  // Price check: acha o preço de um item lido pelo Ctrl+C do jogo. Moedas e afins pelo nome; únicos pelo nome +
  // base (+ variante). Devolve null quando o poe.ninja não tem o item (raros, mágicos, bases).
  async function precoDe(item, ligaId) {
    const { dados } = await liga(ligaId);
    const nome = (item.nome || '').trim(), base = (item.base || '').trim(), unico = item.raridade === 'Unique';
    const achados = [];
    for (const [tipo, c] of Object.entries(dados.categorias || {})) {
      for (const it of c.itens) {
        if (c.tipo === 'unicos') { if (unico && it.nome === nome && (!base || !it.base || it.base === base)) achados.push({ tipo, c, it }); }
        else if (!unico && (it.nome === nome || it.nome === base || it.nome === nome + ' (Level ' + item.nivelGema + ')')) achados.push({ tipo, c, it });
      }
    }
    if (!achados.length) return { dados, achado: null };
    // único com várias variantes: a de mais anúncios vem primeiro
    achados.sort((a, b) => (b.it.anuncios || 0) - (a.it.anuncios || 0));
    return { dados, achado: achados[0], outros: achados.slice(1, 4) };
  }

  return { ligas, liga, nomes, precoDe };
}

module.exports = { criarPrecos };
