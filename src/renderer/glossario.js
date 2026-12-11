// Glossário · todas as palavras que o Jarvimp entende, separadas pela tela para onde cada uma leva, com o que cada
// tela faz. Lê o mesmo vocabulário do Jarvimp (data/guia.json): um assunto novo no guia aparece aqui sozinho.
// Clicar numa palavra faz o Jarvimp responder (window.guiaResponder); a tela só abre se a pessoa clicar em
// "Me leve lá" no Jarvimp. A parte pura (agrupar e buscar) também roda nos testes (scripts/check.js).
(function (raiz) {
  const B = (typeof module !== 'undefined' && module.exports) ? require('./guia-busca') : raiz.GuiaBusca;
  // ordem das telas no Glossário; 'topo' = assuntos sem tela (o seletor de idioma no canto do painel)
  const ORDEM = ['campanha', 'builds', 'mapas', 'builder', 'craft', 'mecanicas', 'receitas', 'economia', 'filtro', 'inicio', 'farm', 'duvidas', 'ajustes', 'parceiros', 'apoio', 'topo'];
  // o Glossário é separado por jogo: as telas de cada jogo e as do app (valem para todos os jogos).
  // Tela que não está em nenhum jogo cai no "app". Diablo IV ainda não tem telas (em breve).
  const JOGOS = [
    { id: 'poe2', nome: 'Path of Exile 2', img: '../../assets/jogos/poe2.png', telas: ['campanha', 'builds', 'mapas', 'builder', 'craft', 'mecanicas', 'receitas', 'economia', 'filtro', 'inicio', 'farm', 'duvidas'] },
    { id: 'd4', nome: 'Diablo IV', img: '../../assets/jogos/d4.png', breve: true, telas: [] },
    { id: 'app', nome: 'DropQuest', telas: ['ajustes', 'parceiros', 'apoio', 'topo'] }
  ];
  const jogoDaTela = tl => (JOGOS.find(j => j.telas.includes(tl)) || JOGOS[JOGOS.length - 1]).id;
  // os assuntos do vocabulário agrupados pela tela de destino, na ordem do menu (jogo: só as telas daquele jogo)
  function agrupar(base, jogo) {
    const g = {};
    for (const it of (base && base.intencoes) || []) { const t = it.tela || 'topo'; if (jogo && jogoDaTela(t) !== jogo) continue; (g[t] = g[t] || []).push(it); }
    return [...ORDEM.filter(t => g[t]), ...Object.keys(g).filter(t => !ORDEM.includes(t))].map(t => ({ tela: t, itens: g[t], palavras: g[t].reduce((n, it) => n + (it.k || []).length, 0) }));
  }
  // a palavra bate com a busca? sem acento, pedaço da palavra ou erro de digitação (o mesmo critério do Jarvimp)
  function bate(palavra, q) {
    const a = B.norm(palavra); if (!q) return false;
    if (a.includes(q)) return true;
    return q.length >= 4 && a.split(' ').some(w => w.length >= 4 && B.casa(w, q) >= 1);
  }
  function buscar(base, texto, jogo) {
    const q = B.norm(texto); if (!q) return [];
    return ((base && base.intencoes) || []).filter(it => (!jogo || jogoDaTela(it.tela || 'topo') === jogo) && ((it.k || []).some(k => bate(k, q)) || [...(it.s || []), ...(it.se || [])].some(s => bate(s, q))));
  }
  const api = { ORDEM, JOGOS, jogoDaTela, agrupar, buscar, bate };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  raiz.Glossario = api;

  // ---------- a tela ----------
  const esc = raiz.esc, t = (...a) => raiz.t(...a);
  let base = null, tela = 'campanha', q = '', jogo = null;
  const ICO = '<svg class="ico-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2.5h13a2 2 0 0 1 2 2v17H6a2 2 0 0 1-2-2z" fill="currentColor"/><path d="M19 4.5h1.5v17H19z" fill="currentColor" opacity=".55"/><path d="M8.2 14.5l2.6-7h1.4l2.6 7h-1.6l-.6-1.7h-2.6l-.6 1.7zm2.6-3h1.8l-.9-2.6z" fill="var(--bg,#0B0807)"/></svg>';
  const ou = (k, padrao) => { const v = t(k); return v === k ? padrao : v; };   // texto que falta não aparece como chave
  const nomeTela = tl => ou('glosNome_' + tl, tl);
  const pergunta = it => ((raiz.L === 'en' ? it.se : it.s) || [])[0] || '';
  const resposta = it => (raiz.L === 'en' ? it.e : it.p) || '';
  const chips = (it, busca) => `<div class="gl-chips">${(it.k || []).map(k => `<button class="gl-chip${busca && bate(k, busca) ? ' on' : ''}" data-gl-id="${esc(it.id)}" data-gl-k="${esc(k)}" title="${esc(k)}"><span>${esc(k)}</span></button>`).join('')}</div>`;
  const cartao = (it, busca) => `<div class="gl-as"><h3>${esc(pergunta(it))}</h3><p>${esc(resposta(it))}</p>${chips(it, busca)}</div>`;
  function semResultado() {
    return `<div class="gl-vazio"><p>${esc(t('glosNada'))}</p><div class="cartao gl-ia"><h2>${esc(t('glosIaTit'))}</h2><p class="desc">${esc(t('glosIaTxt'))}</p><button class="btn prim" data-gl-ia>${esc(t('glosIaBt'))}</button></div></div>`;
  }
  const jogoAtual = () => JOGOS.find(j => j.id === jogo) || JOGOS[0];
  // Diablo IV: ainda sem telas no app
  const emBreve = j => `<div class="gl-breve cartao">${j.img ? `<img src="${j.img}" alt="">` : ''}<div><div class="gl-cab">${esc(j.nome)} <em>${esc(t('glosJogoBreve'))}</em></div><p class="gl-faz">${esc(t('glosJogoBreveTx'))}</p></div></div>`;
  const ICO_APP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8 21 7v10l-9 5.2L3 17V7z" fill="currentColor" opacity=".25"/><path d="M12 1.8 21 7v10l-9 5.2L3 17V7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 7.2l2.9 4.8L12 16.8 9.1 12z" fill="var(--acento,#FF0037)"/></svg>';
  // listinha de jogos: um botão compacto com o jogo escolhido; clicar abre a lista e a escolha troca o conteúdo
  const icoJogo = j => j.img ? `<img src="${j.img}" alt="">` : `<span class="gl-jogo-ic">${ICO_APP}</span>`;
  const nomeJogo = j => j.id === 'app' ? t('glosJogoApp') : j.nome;
  const SETA = '<svg class="gl-seta" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.4 6 7.8l3.5-3.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  let listaAberta = false, foraLigado = false, elAtual = null;
  function abasJogos() {
    const J = jogoAtual();
    const opcoes = JOGOS.map(j => {
      const n = agrupar(base, j.id).reduce((s, g) => s + g.palavras, 0);
      return `<button class="gl-jopc${j.id === J.id ? ' on' : ''}${j.breve ? ' breve' : ''}" role="option" aria-selected="${j.id === J.id}" data-gl-jogo="${j.id}">${icoJogo(j)}<b>${esc(nomeJogo(j))}</b><small>${j.breve ? esc(t('glosJogoBreve')) : esc(t('glosJogoN', n))}</small></button>`;
    }).join('');
    return `<button class="gl-jsel${listaAberta ? ' aberta' : ''}" data-gl-lista aria-haspopup="listbox" aria-expanded="${listaAberta}" title="${esc(t('glosJogoRot'))}">${icoJogo(J)}<b>${esc(nomeJogo(J))}</b>${J.breve ? `<em>${esc(t('glosJogoBreve'))}</em>` : ''}${SETA}</button>
      <div class="gl-jlista" role="listbox"${listaAberta ? '' : ' hidden'}>${opcoes}</div>`;
  }
  function direita() {
    const nb = raiz.GuiaBusca.norm(q), J = jogoAtual();
    if (J.breve) return emBreve(J);
    if (nb) {
      const r = buscar(base, q, J.id);
      if (!r.length) return semResultado();
      return r.map(it => `<div class="gl-cab gl-cab-p">${esc(nomeTela(it.tela || 'topo'))}</div>${cartao(it, nb)}`).join('');
    }
    const gs = agrupar(base, J.id), g = gs.find(x => x.tela === tela) || gs[0];
    if (!g) return '';
    return `<div class="gl-cab">${esc(nomeTela(g.tela))}</div><p class="gl-faz">${esc(ou('glosFaz_' + g.tela, ''))}</p>${g.itens.map(it => cartao(it)).join('')}`;
  }
  function desenhar(raizEl) {
    const el = raizEl || document.getElementById('glossario'); if (!el || !base) return;
    if (!jogo) jogo = ((raiz.__E && raiz.__E.cfg && raiz.__E.cfg.jogo) === 'd4') ? 'd4' : 'poe2';   // começa no jogo escolhido no app
    const J = jogoAtual(), grupos = agrupar(base, J.id), total = grupos.reduce((n, g) => n + g.palavras, 0);
    if (!grupos.some(g => g.tela === tela) && grupos[0]) tela = grupos[0].tela;
    el.querySelector('.gl-jogos').innerHTML = abasJogos();
    el.querySelector('.gl-n').textContent = J.breve ? '' : t('glosTotal', total, grupos.length);
    el.querySelector('.gl-corpo').classList.toggle('so-breve', !!J.breve);
    el.querySelector('#gl-q').disabled = !!J.breve;
    el.querySelector('.gl-telas').innerHTML = grupos.map(g => `<button class="gl-tela${!raiz.GuiaBusca.norm(q) && g.tela === tela ? ' on' : ''}" data-gl-tela="${esc(g.tela)}"><span>${esc(nomeTela(g.tela))}</span><small>${g.palavras}</small></button>`).join('');
    el.querySelector('.gl-dir').innerHTML = direita();
  }
  raiz.montarGlossario = async m => {
    m.innerHTML = `<section id="glossario" data-l="${raiz.L}"><h1><span class="gl-ico">${ICO}</span>${esc(t('navGlossario'))}</h1><p class="sub">${esc(t('glosSub'))}</p>
      <div class="gl-topo"><div class="gl-jogos" aria-label="${esc(t('glosJogoRot'))}"></div><label class="gl-busca"><input type="search" id="gl-q" maxlength="60" autocomplete="off" spellcheck="false" placeholder="${esc(t('glosPh'))}" value="${esc(q)}"></label><span class="gl-n"></span></div>
      <div class="gl-corpo"><nav class="gl-telas cartao" aria-label="${esc(t('navGlossario'))}"></nav><div class="gl-dir"><p class="gl-faz">…</p></div></div></section>`;
    try { if (!base) { const r = await raiz.imp.guia('base'); base = r && r.guia; } } catch { base = null; }
    if (!base) { const d = m.querySelector('.gl-dir'); if (d) d.innerHTML = `<p class="gl-faz">${esc(t('glosErro'))}</p>`; return; }
    const el = m.querySelector('#glossario'); if (!el) return;   // a pessoa já trocou de tela enquanto carregava
    listaAberta = false;
    // clicar fora ou apertar Esc fecha a listinha
    elAtual = el;
    if (!foraLigado) { foraLigado = true; document.addEventListener('mousedown', ev => { if (listaAberta && elAtual && elAtual.isConnected && !ev.target.closest('.gl-jogos')) { listaAberta = false; desenhar(elAtual); } }); }
    el.addEventListener('keydown', ev => { if (ev.key === 'Escape' && listaAberta) { listaAberta = false; desenhar(el); } });
    desenhar(el);
    el.querySelector('#gl-q').addEventListener('input', ev => { q = ev.target.value; desenhar(el); });
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-gl-lista')) { listaAberta = !listaAberta; return desenhar(el); }
      if (b.dataset.glJogo) { jogo = b.dataset.glJogo; listaAberta = false; q = ''; el.querySelector('#gl-q').value = ''; return desenhar(el); }
      if (b.dataset.glTela) { tela = b.dataset.glTela; q = ''; el.querySelector('#gl-q').value = ''; return desenhar(el); }
      if (b.dataset.glId) { el.querySelectorAll('.gl-chip.sel').forEach(c => c.classList.remove('sel')); b.classList.add('sel'); return raiz.guiaResponder && raiz.guiaResponder(b.dataset.glId, b.dataset.glK); }
      if (b.hasAttribute('data-gl-ia')) return raiz.irGuia('ajustes', 'sec-guia');
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
