// Drop Atlas › Passivas do Atlas: estratégias de farm do Atlas, no mesmo formato do planner de estratégia (importadas
// do Maxroll — link "planner" ou "farming-strategy-planner" — ou criadas aqui clicando nas passivas).
// Esquerda: a lista "Árvores do Atlas" (importar link, nova estratégia, escolher, atualizar com link novo, deletar).
// Direita: a estratégia aberta — cabeçalho (nome, autor, versão, categoria), dificuldade, aviso de raridade e a ÁRVORE
// DO ATLAS com variantes, o passo a passo (ordem em que as passivas foram pegas, barra para ver a evolução) e o
// caminho de evolução (cada notável com os pontos gastos até ele). No modo Editar, clicar na árvore pega/solta passivas.
// Tela montada uma vez por visita: ela mesma conversa com o app (window.imp.builder('atlas…')).
(function () {
  const esc = window.esc;
  const T = {
    pt: {
      mapas: 'Mapas', passivas: 'Passivas do Atlas', sub: 'Estratégias de farm do Atlas: importe do Maxroll ou monte a sua clicando nas passivas.',
      lista: 'Árvores do Atlas', dica: 'Cole o link do planner do Maxroll (planner ou farming strategy) ou um código do DropQuest, ou crie a sua estratégia do zero.', codigo: 'Copiar código', codigoDica: 'Copia um código desta estratégia: cole no DropQuest de outro PC (campo de link) para importar igualzinha.', codigoCopiado: 'Código copiado. No outro PC, cole no campo de link de Passivas do Atlas e clique em Importar.',
      importar: 'Importar link', nova: '＋ Nova estratégia', atualizar: 'Atualizar', atualizarDica: 'Troca a árvore escolhida pela do link colado acima',
      apagar: 'Deletar esta estratégia', vazia: 'Nenhuma estratégia guardada ainda. Cole um link do Maxroll ou clique em Nova estratégia.',
      escolha: 'Escolha uma estratégia na lista, importe um link do Maxroll ou crie uma nova.', atualizada: 'Árvore atualizada com o link novo.',
      importada: n => `Estratégia guardada na lista: ${n}.`, salva: n => `Estratégia salva: ${n}.`, passivasN: 'passivas', variante: 'Variante', abrindo: 'Abrindo…', erro: 'Não deu certo',
      erros: { 'atlas-vazio': 'Esse link não traz árvore do Atlas preenchida.', 'atlas-link': 'Cole um link do planner do Maxroll (maxroll.gg/poe2/planner/… ou maxroll.gg/poe2/farming-strategy-planner/…).', 'link-falhou': 'Não consegui abrir esse link do Maxroll. Confira o link e a internet.', 'codigo-invalido': 'Esse código do DropQuest está incompleto ou foi copiado errado. Copie de novo no outro PC.' },
      rotulo: 'Path of Exile 2 · Estratégia de farm', por: 'por', atualizadaEm: 'Atualizada', atlasV: v => `Atlas ${v}`, propria: 'Feita no DropQuest', doMaxroll: 'Importada do Maxroll',
      editar: '✎ Editar', salvar: 'Salvar estratégia', cancelar: 'Cancelar', dif: 'Dificuldade', difs: ['Sem nota', 'Tranquila', 'Acima da média', 'Difícil', 'Muito difícil', 'Extrema'],
      raridadeTit: 'Aviso de raridade', raridade: 'O retorno de uma estratégia depende muito da Raridade de Itens Encontrados do personagem: o ideal é algo perto de 100% somando os equipamentos. Com menos raridade, os drops valiosos aparecem menos. A economia da liga e cada mapa também mudam o resultado.',
      arvore: 'Árvore do Atlas', variantes: 'Variantes', passo: 'Passo', caminho: 'Caminho de evolução', arvVazia: 'Árvore vazia', pontosTot: (p, t) => `${p} ponto${p === 1 ? '' : 's'} · ${t} no total`,
      pts: 'pts', mostrarCaminho: 'Caminho de evolução', notas: 'Notas', semNotas: 'Sem notas.',
      editando: 'Editando: clique numa passiva com anel vermelho para pegar; clique numa pega para soltar (o que ficar solto sai junto).', nome: 'Nome da estratégia', categoria: 'Categoria',
      cats: { endgame: 'Endgame', campanha: 'Campanha', pinaculo: 'Pináculo', boss: 'Chefes', farm: 'Farm geral' }, novaVar: '＋ Variante', notasPh: 'Explique a estratégia: mapas, tábuas, mecânicas, o que vender…',
      fonteDados: 'Árvore do jogo (ExileData) · desenho e cálculo do DropQuest'
    },
    en: {
      mapas: 'Maps', passivas: 'Atlas passives', sub: 'Atlas farming strategies: import from Maxroll or build your own by clicking the passives.',
      lista: 'Atlas trees', dica: 'Paste the Maxroll planner link (planner or farming strategy) or a DropQuest code, or create your own strategy from scratch.', codigo: 'Copy code', codigoDica: 'Copies a code for this strategy: paste it into DropQuest on another PC (link field) to import it exactly.', codigoCopiado: 'Code copied. On the other PC, paste it into the Atlas passives link field and click Import.',
      importar: 'Import link', nova: '＋ New strategy', atualizar: 'Update', atualizarDica: 'Replaces the selected tree with the one from the link above',
      apagar: 'Delete this strategy', vazia: 'No strategy saved yet. Paste a Maxroll link or click New strategy.',
      escolha: 'Pick a strategy from the list, import a Maxroll link or create a new one.', atualizada: 'Tree updated with the new link.',
      importada: n => `Strategy saved to the list: ${n}.`, salva: n => `Strategy saved: ${n}.`, passivasN: 'passives', variante: 'Variant', abrindo: 'Opening…', erro: 'That did not work',
      erros: { 'atlas-vazio': 'That link has no Atlas tree filled in.', 'atlas-link': 'Paste a Maxroll planner link (maxroll.gg/poe2/planner/… or maxroll.gg/poe2/farming-strategy-planner/…).', 'link-falhou': 'Could not open that Maxroll link. Check the link and your connection.', 'codigo-invalido': 'That DropQuest code is incomplete or was copied wrong. Copy it again on the other PC.' },
      rotulo: 'Path of Exile 2 · Farming strategy', por: 'by', atualizadaEm: 'Updated', atlasV: v => `Atlas ${v}`, propria: 'Made in DropQuest', doMaxroll: 'Imported from Maxroll',
      editar: '✎ Edit', salvar: 'Save strategy', cancelar: 'Cancel', dif: 'Difficulty', difs: ['Not rated', 'Easy', 'Above average', 'Hard', 'Very hard', 'Extreme'],
      raridadeTit: 'Rarity notice', raridade: 'What a strategy returns depends a lot on your character’s Increased Rarity of Items Found: around 100% across your gear is the target. With less rarity, valuable drops show up less. The league economy and each map also change the result.',
      arvore: 'Atlas tree', variantes: 'Variants', passo: 'Step', caminho: 'Progression path', arvVazia: 'Empty tree', pontosTot: (p, t) => `${p} point${p === 1 ? '' : 's'} · ${t} total`,
      pts: 'pts', mostrarCaminho: 'Progression path', notas: 'Notes', semNotas: 'No notes.',
      editando: 'Editing: click a passive with a red ring to take it; click a taken one to drop it (anything left disconnected goes too).', nome: 'Strategy name', categoria: 'Category',
      cats: { endgame: 'Endgame', campanha: 'Campaign', pinaculo: 'Pinnacle', boss: 'Bosses', farm: 'General farming' }, novaVar: '＋ Variant', notasPh: 'Explain the strategy: maps, tablets, mechanics, what to sell…',
      fonteDados: 'Game tree (ExileData) · drawing and math by DropQuest'
    }
  };
  const tx = (k, ...a) => { const v = (T[window.L] || T.pt)[k]; return typeof v === 'function' ? v(...a) : v; };
  const LIXO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M9.5 7V4.5h5V7"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/></svg>';
  let raiz = null, L = { ativa: null, lista: [] }, atual = null, sel = 0, link = '', msg = '', erro = false, ocupado = false;
  let passo = null, mostrarCaminho = true, rasc = null;   // rasc = rascunho no modo Editar
  const DIF = n => Math.max(0, Math.min(5, +n || 0));

  // barra das subcategorias do Drop Atlas (também usada pela tela Mapas, em painel.js)
  window.abasDropAtlas = aba => `<div class="db-abas da-abas">${[['mapas', 'mapas'], ['passivas', 'passivas']].map(([k, r]) => `<button data-da-aba="${k}" class="${aba === k ? 'on' : ''}">${tx(r)}</button>`).join('')}</div>`;

  const dados = () => rasc || atual;
  const variante = () => { const vs = (dados() && dados().variantes) || []; return vs[Math.min(sel, Math.max(0, vs.length - 1))] || null; };
  const ordemAte = v => !v ? [] : passo == null ? v.nos : v.nos.slice(0, passo);
  const icoNo = ic => { const i = ic && window.iconeArvore && window.iconeArvore(ic); return i ? `<img src="${esc(i.src)}" alt="">` : '<i class="da-sem-ic">◆</i>'; };

  function htmlCaminho(v) {
    const lista = window.atlasCaminho(v ? v.nos : []), feito = passo == null ? Infinity : passo;
    return `<div class="da-cam-cab"><b>${tx('caminho')}</b><span>${(v ? v.nos.length : 0)} ${tx('pts')}</span></div>
      <ul class="da-cam"><li class="da-cam-zero ${passo === 0 ? 'on' : ''}" data-da-passo="0"><small>${tx('arvVazia')}</small></li>
      ${lista.map((c, k) => `<li class="${c.i <= feito ? 'feito' : ''} ${passo === c.i ? 'on' : ''} ${c.pedra ? 'pedra' : ''}" data-da-passo="${c.i}" title="${esc(c.bonus.join(' · '))}"><span class="da-cam-n">${k + 1}</span>${icoNo(c.icone)}<div><b>${esc(c.nome)}</b><small>${esc(c.arvore !== 'Atlas' ? c.arvore + ' · ' : '')}${esc(tx('pontosTot', c.pontos, c.total))}</small></div></li>`).join('')}</ul>`;
  }
  function htmlEstrategia() {
    const a = dados(), v = variante(), vs = a.variantes || [], dif = DIF(a.dificuldade), total = v ? v.nos.length : 0, agora = passo == null ? total : passo;
    const data = new Date(a.quando || Date.now()).toLocaleDateString(window.L === 'en' ? 'en-US' : 'pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
    const cat = a.tag ? ((tx('cats') || {})[a.tag] || a.tag) : '';
    const cab = rasc ? `
      <div class="cartao da-cab editando"><div class="rot"><span class="los"></span>${tx('rotulo')}</div>
        <label class="da-campo">${tx('nome')}<input id="da-nome" type="text" maxlength="80" spellcheck="false" value="${esc(rasc.nome || '')}"></label>
        <div class="da-linha-ed"><label class="da-campo">${tx('categoria')}<select id="da-tag">${Object.entries(tx('cats')).map(([k, n]) => `<option value="${k}" ${rasc.tag === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
          <div class="da-campo">${tx('dif')}<div class="da-difs">${[1, 2, 3, 4, 5].map(n => `<button class="${dif === n ? 'on' : ''}" data-da-dif="${n}" title="${esc(tx('difs')[n])}">${n}</button>`).join('')}</div></div></div>
        <div class="linha-btn"><button class="btn prim" data-da="salvar">${tx('salvar')}</button><button class="btn" data-da="cancelar">${tx('cancelar')}</button></div></div>`
      : `
      <div class="cartao da-cab"><div class="da-cab-ic">${icoNo((window.atlasCaminho(v ? v.nos : []).find(c => c.pedra) || window.atlasCaminho(v ? v.nos : [])[0] || {}).icone)}</div>
        <div class="da-cab-txt"><div class="rot"><span class="los"></span>${tx('rotulo')}</div><h2>${esc(a.nome || '')}</h2>
          <div class="da-cab-por">${a.autor ? `${tx('por')} <b>${esc(a.autor)}</b> · ` : ''}${esc(a.propria ? tx('propria') : tx('doMaxroll'))}</div>
          <div class="da-cab-meta"><span class="da-ponto"></span>${tx('atualizadaEm')} <b>${esc(data)}</b> · ${esc(tx('atlasV', (window.__atlasV || '0.5')))}${cat ? ` <span class="da-tag">${esc(cat)}</span>` : ''}</div></div>
        <div class="da-cab-bts">${a.link ? `<button class="btn" data-da="abrirLink" title="${esc(a.link)}">↗ Maxroll</button>` : ''}<button class="btn" data-da="codigo" title="${esc(tx('codigoDica'))}">⧉ ${tx('codigo')}</button><button class="btn" data-da="editar">${tx('editar')}</button></div></div>`;
    const nota = `<div class="da-duo"><div class="cartao da-dif"><div class="rot">${tx('dif')}</div><div class="da-dif-c"><b>${dif || '—'}</b></div><small>${esc(tx('difs')[dif])}</small></div>
      <div class="cartao da-rar"><div class="rot">⚠ ${tx('raridadeTit')}</div><p>${tx('raridade')}</p></div></div>`;
    const varBar = `<div class="da-arv-top"><div class="rot">${tx('arvore')}</div><span class="da-q">${tx('variantes')} <b>${vs.length}</b></span>
      ${vs.map((x, i) => `<button class="aba-b ${i === Math.min(sel, vs.length - 1) ? 'on' : ''}" data-da-var="${i}">${esc(x.nome || tx('variante') + ' ' + (i + 1))}</button>`).join('')}
      ${rasc ? `<button class="aba-b" data-da="novaVar">${tx('novaVar')}</button>` : ''}
      <label class="da-tg"><input type="checkbox" id="da-mostrar" ${mostrarCaminho ? 'checked' : ''}><span></span>${tx('mostrarCaminho')}</label></div>`;
    const barra = `<div class="da-passo"><span class="rot">${tx('passo')}</span><button class="cf-mini" data-da="ant" title="◀">◀</button>
      <input type="range" id="da-passo" min="0" max="${total}" value="${agora}"><button class="cf-mini" data-da="prox" title="▶">▶</button><b id="da-passo-n">${agora}/${total}</b></div>`;
    const corpo = `<div class="da-arv ${mostrarCaminho ? '' : 'sem-cam'}">${mostrarCaminho ? `<div class="da-cam-col">${htmlCaminho(v)}</div>` : ''}<div class="db-arv db-atlas">${window.htmlAtlas({ nos: ordemAte(v), fora: v ? v.fora : 0 })}</div></div>`;
    const notas = rasc ? `<div class="cartao da-notas"><div class="rot">${tx('notas')}</div><textarea id="da-notas" rows="4" placeholder="${esc(tx('notasPh'))}">${esc(rasc.notas || '')}</textarea></div>`
      : `<div class="cartao da-notas"><div class="rot">${tx('notas')}</div><p class="desc">${a.notas ? esc(a.notas) : tx('semNotas')}</p></div>`;
    return `${cab}${nota}<div class="cartao da-arv-c">${varBar}${rasc ? `<p class="da-ed-dica">◆ ${tx('editando')}</p>` : barra}${corpo}<p class="av-fonte">${tx('fonteDados')}</p></div>${notas}`;
  }

  function desenhar() {
    if (!raiz) return;
    const y = raiz.parentElement ? raiz.parentElement.scrollTop : 0;
    const itens = L.lista.map(a => `<li class="${a.id === L.ativa ? 'on' : ''}" data-at-abrir="${esc(a.id)}" title="${esc(a.link)}"><div><b>${esc(a.nome)}</b><small>${esc([a.propria ? 'DropQuest' : String(a.fonte || '').split(' · ')[0], a.passivas + ' ' + tx('passivasN')].filter(Boolean).join(' · '))}</small></div>
      <button class="db-lixo" data-at-apagar="${esc(a.id)}" title="${esc(tx('apagar'))}" aria-label="${esc(tx('apagar'))}">${LIXO}</button></li>`).join('');
    const escolhida = L.lista.find(a => a.id === L.ativa);
    raiz.innerHTML = `<h1>${esc(window.t ? window.t('navMapas') : 'Drop Atlas')}</h1><p class="sub">${tx('sub')}</p>
      ${window.abasDropAtlas('passivas')}
      <div class="da-corpo ${ocupado ? 'ocupado' : ''}"><div class="db-col"><div class="db-bloco db-minhas"><div class="rot">${tx('lista')}</div>
        <p class="desc">${tx('dica')}</p>
        <input id="da-link" class="db-at-campo" type="text" spellcheck="false" placeholder="https://maxroll.gg/poe2/planner/… ou DQA1-…" value="${esc(link)}">
        <div class="linha-btn"><button class="btn prim" data-da="importar">${tx('importar')}</button>${escolhida && !escolhida.propria ? `<button class="btn" data-da="atualizar" title="${esc(tx('atualizarDica'))}">↻ ${tx('atualizar')}</button>` : ''}</div>
        <button class="btn da-nova" data-da="nova">${tx('nova')}</button>
        ${msg ? `<div class="cf-msg ${erro ? 'erro' : ''}">${esc(msg)}</div>` : ''}
        ${L.lista.length ? `<ul class="db-mb-lista">${itens}</ul>` : `<p class="desc">${tx('vazia')}</p>`}</div></div>
      <div class="db-col da-direita">${!window.atlasPronto() ? `<div class="cartao"><p class="desc">◆ ${tx('abrindo')}</p></div>` : !dados() ? `<div class="cartao"><p class="desc">${tx(L.lista.length ? 'escolha' : 'vazia')}</p></div>` : htmlEstrategia()}</div></div>`;
    if (raiz.parentElement) raiz.parentElement.scrollTop = y;
    ligarArvore();
  }
  // a árvore: no modo Editar, clicar pega/solta e o caminho ao lado acompanha sem redesenhar a tela toda
  function ligarArvore() {
    const av = raiz.querySelector('.db-atlas .av'), v = variante(); if (!av || !v) return;
    window.ligarAtlas(av, v.nos, { ate: rasc ? null : passo, editar: !!rasc, aoMudar: ordem => {
      v.nos = ordem;
      const col = raiz.querySelector('.da-cam-col'); if (col) col.innerHTML = htmlCaminho(v);
      const tot = raiz.querySelector('.av-tot b'); if (tot) tot.textContent = ordem.length;
    } });
  }
  // barra do passo: mexer só redesenha a árvore e marca o caminho (rápido, a câmera fica onde está)
  function irPasso(n, focar) {
    const v = variante(); if (!v) return;
    passo = Math.max(0, Math.min(v.nos.length, n)); if (passo === v.nos.length) passo = null;
    const agora = passo == null ? v.nos.length : passo;
    const av = raiz.querySelector('.db-atlas .av'); if (av && av.atlas) { av.atlas.ate(passo); av.atlas.focar(focar ? v.nos[agora - 1] : null); }
    const rg = raiz.querySelector('#da-passo'); if (rg) rg.value = agora;
    const nb = raiz.querySelector('#da-passo-n'); if (nb) nb.textContent = `${agora}/${v.nos.length}`;
    const col = raiz.querySelector('.da-cam-col'); if (col) { col.innerHTML = htmlCaminho(v); const on = col.querySelector('li.on'); if (on) on.scrollIntoView({ block: 'nearest' }); }
    const tot = raiz.querySelector('.av-tot b'); if (tot) tot.textContent = agora;
  }
  async function recarregar() { const l = await window.imp.builder('atlasLista'); if (l && !l.erro) L = l; }
  async function pedir(acao, dadosP, ok) {
    ocupado = true; msg = ''; erro = false; desenhar();
    const r = await window.imp.builder(acao, dadosP).catch(e => ({ erro: String(e && e.message || e) }));
    ocupado = false;
    if (r && r.erro) { msg = (tx('erros') || {})[r.erro] || tx('erro') + ': ' + r.erro; erro = true; }
    else { atual = r; sel = 0; passo = null; rasc = null; if (ok) msg = ok(r); }
    await recarregar(); desenhar();
  }
  const copia = a => JSON.parse(JSON.stringify(a));
  async function cliques(ev) {
    const q = s => ev.target.closest && ev.target.closest(s); let e;
    if ((e = q('[data-da-aba]'))) { if (e.dataset.daAba !== 'passivas') window.irMapas('mapas'); return; }
    if ((e = q('[data-da-var]'))) { sel = +e.dataset.daVar; passo = null; return desenhar(); }
    if ((e = q('[data-da-passo]'))) { if (!rasc) irPasso(+e.dataset.daPasso, true); return; }
    if ((e = q('[data-da-dif]'))) { if (rasc) { rasc.dificuldade = +e.dataset.daDif; raiz.querySelectorAll('[data-da-dif]').forEach(b => b.classList.toggle('on', b === e)); } return; }
    if ((e = q('[data-at-apagar]'))) { ev.stopPropagation(); atual = await window.imp.builder('atlasApagar', { id: e.dataset.atApagar }); sel = 0; passo = null; rasc = null; msg = ''; await recarregar(); return desenhar(); }
    if ((e = q('[data-at-abrir]'))) { const id = e.dataset.atAbrir; if (id === L.ativa && !rasc) return; atual = await window.imp.builder('atlasAbrir', { id }); sel = 0; passo = null; rasc = null; msg = ''; L.ativa = id; return desenhar(); }
    if ((e = q('[data-da]'))) {
      const a = e.dataset.da;
      if (a === 'ant' || a === 'prox') { const v = variante(); const agora = passo == null ? (v ? v.nos.length : 0) : passo; return irPasso(agora + (a === 'ant' ? -1 : 1), true); }
      if (a === 'nova') { rasc = { nome: '', dificuldade: 0, tag: 'endgame', notas: '', variantes: [{ nome: tx('variante') + ' 1', nos: [] }] }; sel = 0; passo = null; msg = ''; return desenhar(); }
      if (a === 'editar') { rasc = copia(atual); rasc.variantes = (rasc.variantes || []).map(v => ({ nome: v.nome, nos: v.nos.slice() })); if (!rasc.variantes.length) rasc.variantes.push({ nome: tx('variante') + ' 1', nos: [] }); passo = null; return desenhar(); }
      if (a === 'cancelar') { rasc = null; return desenhar(); }
      if (a === 'novaVar') { rasc.variantes.push({ nome: tx('variante') + ' ' + (rasc.variantes.length + 1), nos: (variante() || { nos: [] }).nos.slice() }); sel = rasc.variantes.length - 1; return desenhar(); }
      if (a === 'salvar') { const nome = rasc.nome || tx('nova').replace(/^＋\s*/, ''); return pedir('atlasSalvar', { ...rasc, nome }, r => tx('salva', r.nome || nome)); }
      if (a === 'codigo') {
        const r = await window.imp.builder('atlasCodigo', { id: L.ativa });
        if (r && r.codigo) { window.imp.copiarTexto(r.codigo); msg = tx('codigoCopiado'); erro = false; } else { msg = tx('erro'); erro = true; }
        return desenhar();
      }
      if (a === 'abrirLink') { const d = dados(); if (d && d.link) window.open(d.link, '_blank'); return; }
      link = (raiz.querySelector('#da-link') || {}).value || '';
      if (!link.trim()) { msg = tx('erros')['atlas-link']; erro = true; return desenhar(); }
      if (a === 'importar') return pedir('atlasLink', { link: link.trim() }, r => { link = ''; return tx('importada', r.nome || ''); });
      if (a === 'atualizar') return pedir('atlasLink', { link: link.trim(), id: L.ativa }, () => { link = ''; return tx('atualizada'); });
    }
  }
  window.montarAtlasPassivas = async el => {
    raiz = document.createElement('section'); raiz.id = 'atlas-passivas'; raiz.dataset.l = window.L;
    raiz.addEventListener('click', cliques);
    raiz.addEventListener('input', ev => {
      const t = ev.target;
      if (t.id === 'da-link') link = t.value;
      else if (t.id === 'da-passo') irPasso(+t.value, false);
      else if (rasc && t.id === 'da-nome') rasc.nome = t.value;
      else if (rasc && t.id === 'da-notas') rasc.notas = t.value;
    });
    raiz.addEventListener('change', ev => {
      const t = ev.target;
      if (t.id === 'da-mostrar') { mostrarCaminho = t.checked; desenhar(); }
      else if (rasc && t.id === 'da-tag') rasc.tag = t.value;
    });
    raiz.addEventListener('keydown', ev => { if (ev.target.id === 'da-link' && ev.key === 'Enter') raiz.querySelector('[data-da="importar"]').click(); });
    el.replaceChildren(raiz); desenhar();
    const [a, A] = await Promise.all([window.imp.builder('atlasLer'), window.carregarAtlas(), recarregar()]);
    window.__atlasV = A && A.v ? String(A.v).split('.').slice(0, 3).join('.') : '0.5';
    atual = a && !a.erro ? a : null; desenhar();
  };
})();
