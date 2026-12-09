// Drop Atlas › Passivas do Atlas: a árvore de passivas do Atlas que vem do planner do Maxroll (link "planner" ou
// "farming-strategy-planner"). À esquerda a lista "Árvores do Atlas" (importar link, escolher, atualizar com um link
// novo, deletar); à direita a árvore desenhada (atlas.js). Tela montada uma vez por visita: ela mesma conversa com o
// app (window.imp.builder('atlas…')) e não é refeita a cada atualização do painel.
(function () {
  const esc = window.esc;
  const T = {
    pt: {
      mapas: 'Mapas', passivas: 'Passivas do Atlas', sub: 'Guarde as árvores do Atlas dos planners do Maxroll e veja cada uma aqui.',
      lista: 'Árvores do Atlas', dica: 'Cole o link do planner do Maxroll (planner ou farming strategy): a árvore do Atlas fica guardada nesta lista.',
      importar: 'Importar link', atualizar: 'Atualizar', atualizarDica: 'Troca a árvore escolhida pela do link colado acima',
      apagar: 'Deletar esta árvore', vazia: 'Nenhuma árvore guardada ainda. Cole um link do Maxroll e clique em Importar link.',
      escolha: 'Escolha uma árvore na lista ou importe um link do Maxroll.', atualizada: 'Árvore atualizada com o link novo.',
      importada: n => `Árvore guardada na lista: ${n}.`, passivasN: 'passivas', variante: 'Variante', abrindo: 'Abrindo…', erro: 'Não deu certo',
      erros: { 'atlas-vazio': 'Esse link não traz árvore do Atlas preenchida.', 'atlas-link': 'Cole um link do planner do Maxroll (maxroll.gg/poe2/planner/… ou maxroll.gg/poe2/farming-strategy-planner/…).', 'link-falhou': 'Não consegui abrir esse link do Maxroll. Confira o link e a internet.' }
    },
    en: {
      mapas: 'Maps', passivas: 'Atlas passives', sub: 'Keep the Atlas trees from Maxroll planners and view each one here.',
      lista: 'Atlas trees', dica: 'Paste the Maxroll planner link (planner or farming strategy): the Atlas tree is kept in this list.',
      importar: 'Import link', atualizar: 'Update', atualizarDica: 'Replaces the selected tree with the one from the link above',
      apagar: 'Delete this tree', vazia: 'No tree saved yet. Paste a Maxroll link and click Import link.',
      escolha: 'Pick a tree from the list or import a Maxroll link.', atualizada: 'Tree updated with the new link.',
      importada: n => `Tree saved to the list: ${n}.`, passivasN: 'passives', variante: 'Variant', abrindo: 'Opening…', erro: 'That did not work',
      erros: { 'atlas-vazio': 'That link has no Atlas tree filled in.', 'atlas-link': 'Paste a Maxroll planner link (maxroll.gg/poe2/planner/… or maxroll.gg/poe2/farming-strategy-planner/…).', 'link-falhou': 'Could not open that Maxroll link. Check the link and your connection.' }
    }
  };
  const tx = (k, ...a) => { const v = (T[window.L] || T.pt)[k]; return typeof v === 'function' ? v(...a) : v; };
  const LIXO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M9.5 7V4.5h5V7"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/></svg>';
  let raiz = null, L = { ativa: null, lista: [] }, atual = null, sel = 0, link = '', msg = '', erro = false, ocupado = false;

  // barra das subcategorias do Drop Atlas (também usada pela tela Mapas, em painel.js)
  window.abasDropAtlas = aba => `<div class="db-abas da-abas">${[['mapas', 'mapas'], ['passivas', 'passivas']].map(([k, r]) => `<button data-da-aba="${k}" class="${aba === k ? 'on' : ''}">${tx(r)}</button>`).join('')}</div>`;

  function desenhar() {
    if (!raiz) return;
    const y = raiz.parentElement ? raiz.parentElement.scrollTop : 0;
    const vs = (atual && atual.variantes) || [], v = vs[Math.min(sel, vs.length - 1)];
    const itens = L.lista.map(a => `<li class="${a.id === L.ativa ? 'on' : ''}" data-at-abrir="${esc(a.id)}" title="${esc(a.link)}"><div><b>${esc(a.nome)}</b><small>${esc([String(a.fonte || '').split(' · ')[0], a.passivas + ' ' + tx('passivasN')].filter(Boolean).join(' · '))}</small></div>
      <button class="db-lixo" data-at-apagar="${esc(a.id)}" title="${esc(tx('apagar'))}" aria-label="${esc(tx('apagar'))}">${LIXO}</button></li>`).join('');
    const escolhida = L.lista.find(a => a.id === L.ativa);
    raiz.innerHTML = `<h1>${esc(window.t ? window.t('navMapas') : 'Drop Atlas')}</h1><p class="sub">${tx('sub')}</p>
      ${window.abasDropAtlas('passivas')}
      <div class="db-corpo ${ocupado ? 'ocupado' : ''}"><div class="db-col"><div class="db-bloco db-minhas"><div class="rot">${tx('lista')}</div>
        <p class="desc">${tx('dica')}</p>
        <input id="da-link" class="db-at-campo" type="text" spellcheck="false" placeholder="https://maxroll.gg/poe2/planner/…" value="${esc(link)}">
        <div class="linha-btn"><button class="btn prim" data-da="importar">${tx('importar')}</button>${escolhida ? `<button class="btn" data-da="atualizar" title="${esc(tx('atualizarDica'))}">↻ ${tx('atualizar')}</button>` : ''}</div>
        ${msg ? `<div class="cf-msg ${erro ? 'erro' : ''}">${esc(msg)}</div>` : ''}
        ${L.lista.length ? `<ul class="db-mb-lista">${itens}</ul>` : `<p class="desc">${tx('vazia')}</p>`}</div></div>
      <div class="db-col">${!window.atlasPronto() ? `<div class="cartao"><p class="desc">◆ ${tx('abrindo')}</p></div>` : !v ? `<div class="cartao"><p class="desc">${tx(L.lista.length ? 'escolha' : 'vazia')}</p></div>` : `
        <div class="db-arv-sel"><span class="rot">${esc(atual.nome || atual.fonte || '')}</span>${vs.length > 1 ? vs.map((x, i) => `<button class="aba-b ${x === v ? 'on' : ''}" data-at-sel="${i}">${esc(x.nome || tx('variante') + ' ' + (i + 1))}</button>`).join('') : `<span class="aba-b on">${esc(v.nome || '')}</span>`}</div>
        <div class="db-arv db-atlas">${window.htmlAtlas(v)}</div>`}</div></div>`;
    if (raiz.parentElement) raiz.parentElement.scrollTop = y;
    const av = raiz.querySelector('.db-atlas .av'); if (av && v) window.ligarAtlas(av, v.nos);
  }
  async function recarregar() { const l = await window.imp.builder('atlasLista'); if (l && !l.erro) L = l; }
  async function pedir(acao, dados, ok) {
    ocupado = true; msg = ''; erro = false; desenhar();
    const r = await window.imp.builder(acao, dados).catch(e => ({ erro: String(e && e.message || e) }));
    ocupado = false;
    if (r && r.erro) { msg = (tx('erros') || {})[r.erro] || tx('erro') + ': ' + r.erro; erro = true; }
    else { atual = r; sel = 0; if (ok) msg = ok(r); }
    await recarregar(); desenhar();
  }
  async function cliques(ev) {
    const q = s => ev.target.closest && ev.target.closest(s); let e;
    if ((e = q('[data-da-aba]'))) { if (e.dataset.daAba !== 'passivas') window.irMapas('mapas'); return; }
    if ((e = q('[data-at-sel]'))) { sel = +e.dataset.atSel; return desenhar(); }
    if ((e = q('[data-at-apagar]'))) { ev.stopPropagation(); atual = await window.imp.builder('atlasApagar', { id: e.dataset.atApagar }); sel = 0; msg = ''; await recarregar(); return desenhar(); }
    if ((e = q('[data-at-abrir]'))) { const id = e.dataset.atAbrir; if (id === L.ativa) return; atual = await window.imp.builder('atlasAbrir', { id }); sel = 0; msg = ''; L.ativa = id; return desenhar(); }
    if ((e = q('[data-da]'))) {
      link = (raiz.querySelector('#da-link') || {}).value || '';
      if (!link.trim()) { msg = tx('erros')['atlas-link']; erro = true; return desenhar(); }
      if (e.dataset.da === 'importar') return pedir('atlasLink', { link: link.trim() }, r => { link = ''; return tx('importada', r.nome || ''); });
      if (e.dataset.da === 'atualizar') return pedir('atlasLink', { link: link.trim(), id: L.ativa }, () => { link = ''; return tx('atualizada'); });
    }
  }
  window.montarAtlasPassivas = async el => {
    raiz = document.createElement('section'); raiz.id = 'atlas-passivas'; raiz.dataset.l = window.L;
    raiz.addEventListener('click', cliques);
    raiz.addEventListener('input', ev => { if (ev.target.id === 'da-link') link = ev.target.value; });
    raiz.addEventListener('keydown', ev => { if (ev.target.id === 'da-link' && ev.key === 'Enter') raiz.querySelector('[data-da="importar"]').click(); });
    el.replaceChildren(raiz); desenhar();
    const [a] = await Promise.all([window.imp.builder('atlasLer'), window.carregarAtlas(), recarregar()]);
    atual = a && !a.erro ? a : null; desenhar();
  };
})();
