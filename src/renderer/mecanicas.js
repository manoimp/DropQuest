// Tela "Mecânicas": Top 5 mecânicas mais lucrativas agora, pelo mercado (poe.ninja via servidor do DropQuest).
// Clicar numa mecânica abre o guia de como farmar. Montada uma vez por visita (window.montarMecanicas).
(function () {
  const TX = {
    pt: {
      rot: 'Path of Exile 2 · Mercado', tit: 'Top 5 mecânicas', sub: 'As mecânicas do endgame onde o mercado está pagando mais agora: quanto se negocia dos drops de cada uma e se o preço está subindo ou caindo. Clique numa mecânica para ver como farmar.',
      liga: 'Liga', precosDe: 'preços de', amostra: 'amostra que veio com o app (o servidor de preços ainda não respondeu)', atualizar: '⟳ Atualizar',
      volume: 'Volume no mercado', tend: 'Tendência 7 dias', destaques: 'Mais negociados', vender: 'O que vender', comoFarmar: 'Como farmar',
      carregando: 'Lendo os preços…', erro: e => 'Não deu para ler os preços agora: ' + e, outras: 'Fora do Top 5',
      lembrete: 'Lembrete: isto é um rumo, não uma garantia. Os preços mudam o tempo todo, o volume mostra o que se negocia (não quantos jogadores farmam) e o lucro depende da sua build, do seu Atlas e do tempo por mapa.',
      fonte: 'Preços: poe.ninja (economia pública), coletados de hora em hora pelo servidor do DropQuest.'
    },
    en: {
      rot: 'Path of Exile 2 · Market', tit: 'Top 5 mechanics', sub: 'The endgame mechanics where the market pays the most right now: how much of each one’s drops is traded and whether prices are rising or falling. Click a mechanic to see how to farm it.',
      liga: 'League', precosDe: 'prices from', amostra: 'sample bundled with the app (the price server has not answered yet)', atualizar: '⟳ Refresh',
      volume: 'Market volume', tend: '7-day trend', destaques: 'Most traded', vender: 'What to sell', comoFarmar: 'How to farm',
      carregando: 'Reading prices…', erro: e => 'Could not read prices right now: ' + e, outras: 'Outside the Top 5',
      lembrete: 'Reminder: this is a direction, not a guarantee. Prices change all the time, volume shows what is traded (not how many players farm it) and profit depends on your build, your Atlas and your time per map.',
      fonte: 'Prices: poe.ninja (public economy), collected every hour by the DropQuest server.'
    }
  };
  const tx = k => (TX[window.L === 'en' ? 'en' : 'pt'])[k];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const MOEDA = { divine: 'div', exalted: 'ex', chaos: 'c' };
  const num = (v, c = 0) => (v == null ? '—' : Number(v).toLocaleString(window.L === 'en' ? 'en-US' : 'pt-BR', { maximumFractionDigits: c, minimumFractionDigits: 0 }));
  const preco = v => v == null ? '—' : num(v, v < 1 ? 2 : v < 10 ? 1 : 0);
  const ICO_POE = s => !s ? '' : /^https?:/.test(s) ? s : 'https://web.poecdn.com' + s;

  let raiz = null, dados = null, aberto = null, carregando = false;

  function seta(t) {
    if (t == null || Math.abs(t) < 0.5) return `<span class="mc-t igual">= ${num(t || 0, 1)}%</span>`;
    return t > 0 ? `<span class="mc-t sobe">▲ ${num(t, 1)}%</span>` : `<span class="mc-t cai">▼ ${num(Math.abs(t), 1)}%</span>`;
  }
  function guiaDe(id) { const g = dados && dados.guias && dados.guias.mecanicas && dados.guias.mecanicas[id]; return g ? (g[window.L === 'en' ? 'en' : 'pt'] || g.pt) : null; }

  function cartao(m, pos) {
    const g = guiaDe(m.id) || { nome: m.id }, moeda = MOEDA[dados.ranking.moeda] || dados.ranking.moeda, on = aberto === m.id;
    return `<li class="mc-card ${on ? 'on' : ''}" style="--i:${pos}">
      <button class="mc-cab" data-mec="${esc(m.id)}" aria-expanded="${on}">
        <b class="mc-pos">${pos + 1}</b>
        <span class="mc-ico">${m.icone ? `<img src="../../assets/mecanicas/${esc(m.icone)}" alt="">` : '<i></i>'}</span>
        <span class="mc-nome"><b>${esc(g.nome)}</b><small>${esc(g.resumo || '')}</small></span>
        <span class="mc-num"><small>${tx('volume')}</small><b>${num(m.volume)} ${esc(moeda)}</b></span>
        <span class="mc-num"><small>${tx('tend')}</small>${seta(m.tendencia)}</span>
        <span class="mc-mais">${on ? '−' : '+'}</span>
      </button>
      <div class="mc-dest"><small>${tx('destaques')}</small>${m.destaques.map(d => `<span class="mc-chip">${d.icone ? `<img src="${esc(ICO_POE(d.icone))}" alt="">` : ''}<b>${esc(window.L === 'en' ? d.nome : (d.nomePt ? `${d.nome} (${d.nomePt})` : d.nome))}</b><em>${preco(d.v)} ${esc(moeda)}</em>${seta(d.d7t)}</span>`).join('')}</div>
      ${on && g.passos ? `<div class="mc-guia"><div class="rot">${tx('comoFarmar')}</div><ol>${g.passos.map(p => `<li>${esc(p)}</li>`).join('')}</ol>
        <p class="mc-vender"><b>${tx('vender')}:</b> ${esc(g.vender || '')}</p></div>` : ''}
    </li>`;
  }

  function desenhar() {
    if (!raiz || !raiz.isConnected) return;
    raiz.dataset.l = window.L;
    let corpo;
    if (!dados) corpo = `<p class="desc">${tx('carregando')}</p>`;
    else if (dados.erro && !dados.ranking) corpo = `<p class="desc erro">${esc(tx('erro')(dados.erro))}</p>`;
    else {
      const r = dados.ranking, quando = r.gerado ? new Date(r.gerado).toLocaleString(window.L === 'en' ? 'en-US' : 'pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '';
      corpo = `<div class="mc-info"><span>${tx('liga')} <b>${esc(r.liga || '')}</b> · ${tx('precosDe')} ${esc(quando)}${dados.origem === 'amostra' ? ` · <em>${tx('amostra')}</em>` : ''}</span>
          <button class="btn" id="mc-atualizar" ${carregando ? 'disabled' : ''}>${tx('atualizar')}</button></div>
        <p class="mc-lembrete"><b>!</b>${esc(tx('lembrete'))}</p>
        <ol class="mc-lista">${r.top.map(cartao).join('')}</ol>
        ${r.resto.length ? `<p class="desc mc-resto">${tx('outras')}: ${r.resto.map(m => esc((guiaDe(m.id) || { nome: m.id }).nome)).join(', ')}</p>` : ''}
        <p class="cf-fonte">${tx('fonte')}</p>`;
    }
    raiz.innerHTML = `<div class="rot"><span class="los"></span>${tx('rot')}</div><h1>${tx('tit')}</h1><p class="sub">${tx('sub')}</p>${corpo}`;
    raiz.querySelectorAll('[data-mec]').forEach(b => b.onclick = () => { aberto = aberto === b.dataset.mec ? null : b.dataset.mec; desenhar(); });
    const at = raiz.querySelector('#mc-atualizar'); if (at) at.onclick = () => carregar(true);
  }

  async function carregar(forcar) {
    carregando = true; desenhar();
    try { dados = await window.imp.mecanicas(!!forcar); } catch (e) { dados = { erro: String(e.message || e) }; }
    carregando = false; desenhar();
  }

  window.montarMecanicas = function (m) {
    m.innerHTML = '<section id="mecanicas" class="mecanicas"></section>';
    raiz = m.querySelector('#mecanicas');
    if (dados) desenhar(); else carregar(false);
  };
})();
