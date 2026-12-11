// Barra do DropQuest dentro do jogo (ao lado do minimapa): o ícone do app e as funções do jogo que está na frente.
// Clicar abre a tela certa do app por cima do jogo; o Drop Atlas abre um painelzinho aqui mesmo.
// O clique só é aceito em cima da barra e do painel (zonas); no resto, o mouse atravessa para o jogo.
(function () {
  const ICONES = {"campanha":"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"4.2\" y=\"2.4\" width=\"1.9\" height=\"19.2\" rx=\".95\" fill=\"currentColor\"/><path d=\"M6.9 3.4h12.6l-3.1 4.3 3.1 4.4H6.9z\" fill=\"currentColor\"/><ellipse cx=\"5.15\" cy=\"21.4\" rx=\"3.6\" ry=\"1.1\" fill=\"currentColor\" opacity=\".55\"/></svg>","builds":"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M7.6 2.8h8.8l3.9 5H3.7z\" fill=\"currentColor\"/><path d=\"M3.7 9.4h16.6L12 21.6z\" fill=\"currentColor\"/><path d=\"M9.4 9.4 12 21.6l2.6-12.2\" fill=\"none\" stroke=\"var(--bg,#0B0807)\" stroke-width=\"1\" opacity=\".55\"/></svg>","mapas":"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M12 3.2c5.3 0 9.2 3.1 9.2 6.9S17.3 17 12 17s-9.2-3.1-9.2-6.9S6.7 3.2 12 3.2zm0 2.4c-3.9 0-6.7 2-6.7 4.5s2.8 4.5 6.7 4.5 6.7-2 6.7-4.5-2.8-4.5-6.7-4.5z\"/><path fill=\"currentColor\" d=\"M12 6.9l2.6 3.2-2.6 3.2-2.6-3.2z\"/><path fill=\"currentColor\" d=\"M5.2 16.6l1.9.9-1.2 3.9H3.6zM18.8 16.6l-1.9.9 1.2 3.9h2.3zM10.7 17.7h2.6l.6 3.7h-3.8z\" opacity=\".6\"/></svg>","builder":"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M12 1.8 21 7v10l-9 5.2L3 17V7z\" opacity=\".22\"/><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linejoin=\"round\" d=\"M12 1.8 21 7v10l-9 5.2L3 17V7z\"/><path fill=\"currentColor\" d=\"M7.2 14.6h2.6v2.6H7.2zM10.7 11.2h2.6v6h-2.6zM14.2 7.8h2.6v9.4h-2.6z\"/></svg>","craft":"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M1.5 7.2h16.8l3.9-.9v3.9h-4.6c-1.5 0-2.4 1-2.4 2.4v1.7l2.9 2.3v1.9H6.9v-1.9l2.9-2.3v-1.7c0-1.4-.9-2.4-2.4-2.4H5.6c-2.2 0-3.6-1.2-4.1-3z\" fill=\"currentColor\"/><path d=\"M19.6 2.2l.5 1.6M22.6 3.4l-1.3 1.1M16.7 3.1l1.2 1\" stroke=\"currentColor\" stroke-width=\"1.3\" stroke-linecap=\"round\" fill=\"none\"/></svg>","ajustes":"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"10.4\" y=\"1.4\" width=\"3.2\" height=\"4.6\" rx=\".7\" fill=\"currentColor\" transform=\"rotate(0 12 12)\"/><rect x=\"10.4\" y=\"1.4\" width=\"3.2\" height=\"4.6\" rx=\".7\" fill=\"currentColor\" transform=\"rotate(45 12 12)\"/><rect x=\"10.4\" y=\"1.4\" width=\"3.2\" height=\"4.6\" rx=\".7\" fill=\"currentColor\" transform=\"rotate(90 12 12)\"/><rect x=\"10.4\" y=\"1.4\" width=\"3.2\" height=\"4.6\" rx=\".7\" fill=\"currentColor\" transform=\"rotate(135 12 12)\"/><rect x=\"10.4\" y=\"1.4\" width=\"3.2\" height=\"4.6\" rx=\".7\" fill=\"currentColor\" transform=\"rotate(180 12 12)\"/><rect x=\"10.4\" y=\"1.4\" width=\"3.2\" height=\"4.6\" rx=\".7\" fill=\"currentColor\" transform=\"rotate(225 12 12)\"/><rect x=\"10.4\" y=\"1.4\" width=\"3.2\" height=\"4.6\" rx=\".7\" fill=\"currentColor\" transform=\"rotate(270 12 12)\"/><rect x=\"10.4\" y=\"1.4\" width=\"3.2\" height=\"4.6\" rx=\".7\" fill=\"currentColor\" transform=\"rotate(315 12 12)\"/><path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M12 4.6a7.4 7.4 0 1 0 0 14.8a7.4 7.4 0 1 0 0-14.8zM12 8.9a3.1 3.1 0 1 1 0 6.2a3.1 3.1 0 1 1 0-6.2z\"/></svg>","jarvimp":"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"9\" y=\"2\" width=\"6\" height=\"2.4\" fill=\"currentColor\"/><path d=\"M7 5.5h10v13H7z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"/><path d=\"M12 9c1.6 1.6 2 2.8 2 3.8a2 2 0 0 1-4 0c0-1 .4-2.2 2-3.8z\" fill=\"#ff9a3d\"/><rect x=\"6\" y=\"19\" width=\"12\" height=\"2.4\" fill=\"currentColor\"/></svg>","hud":"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" d=\"M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3.2\" fill=\"currentColor\"/></svg>"};
  const T = {
    pt: { campanha: ['Campanha', 'O roteiro do ato em que você está'], builds: ['Builds Importadas', 'Gemas e passivas da build por ato'], mapas: ['Drop Atlas', 'Tempo dos mapas do endgame'],
      builder: ['Drop Builder', 'DPS, vida e resistências da build'], craft: ['Crafting', 'Teste currencies num item sem gastar'], jarvimp: ['Jarvimp', 'Pergunte qualquer coisa do app ou do jogo'],
      hud: ['HUD', 'Mostrar ou esconder o HUD'], ajustes: ['Ajustes', 'Configurações do DropQuest'], app: ['DropQuest', 'Clique: abrir o app · segure e arraste: mover a barra'],
      breve: 'Em breve', atlas: 'Drop Atlas', mapa: n => n + 'º mapa', media: v => 'média ' + v, semMapa: 'Nenhum mapa rodando agora. Abra um mapa no Map Device do jogo: o tempo começa sozinho.',
      ultimo: 'Último mapa', melhor: 'Melhor da sessão', naSessao: 'Mapas na sessão', nova: 'Nova sessão', abrir: 'Abrir no app' },
    en: { campanha: ['Campaign', 'The route of the act you are in'], builds: ['Imported builds', 'Build gems and passives per act'], mapas: ['Drop Atlas', 'Endgame map times'],
      builder: ['Drop Builder', 'Build DPS, life and resistances'], craft: ['Crafting', 'Try currencies on an item for free'], jarvimp: ['Jarvimp', 'Ask anything about the app or the game'],
      hud: ['HUD', 'Show or hide the HUD'], ajustes: ['Settings', 'DropQuest settings'], app: ['DropQuest', 'Click: open the app · hold and drag: move the bar'],
      breve: 'Coming soon', atlas: 'Drop Atlas', mapa: n => 'map ' + n, media: v => 'average ' + v, semMapa: 'No map running now. Open a map in the game\u2019s Map Device: the timer starts by itself.',
      ultimo: 'Last map', melhor: 'Best this session', naSessao: 'Maps this session', nova: 'New session', abrir: 'Open in app' } };
  // as funções de cada jogo (as telas do app); Diablo IV ainda não tem
  const FUNCS = { poe2: ['campanha', 'builds', 'mapas', 'builder', 'craft'], d4: [] };
  const JOGO_IMG = { poe2: '../../assets/jogos/poe2.png', d4: '../../assets/jogos/d4.png' };
  const JOGO_TXT = { poe2: 'POE2', d4: 'D4' };   // o jogo da vez em contorno branco fino (no lugar do logo do jogo)
  const raiz = document.getElementById('raiz'), esc = window.esc;
  let E = null, aberto = '', hover = '', chaveAnt = '', zonasAnt = '';
  const tx = k => (T[window.L] || T.pt)[k];
  const tempo = ms => window.tempo(ms);
  function jogoDe(E) { const f = E.vivo && E.vivo.jogoFrente; return f && FUNCS[f] ? f : (E.cfg.perfilAtivo || 'poe2'); }
  const telaAberta = id => (E.vivo && E.vivo.telaApp) === id;
  function botao(id, extra = '') { const aceso = aberto === id || telaAberta(id); return `<button class="bt ${aceso ? 'on' : ''} ${extra || (id !== 'hud' && !aceso ? 'apagado' : '')}" data-f="${id}" aria-label="${esc(tx(id)[0])}">${ICONES[id]}${id === 'mapas' ? chip() : ''}</button>`; }
  function chip() { const a = E.mapDevice && E.mapDevice.atual; return a && a.rodando ? `<span class="chip ${a.cor === 'vermelho' ? 'verm' : ''}" id="chip">${tempo(a.tempo)}</span>` : ''; }
  function painelAtlas() {
    const md = E.mapDevice || {}, a = md.atual, s = md.sessao || [], ult = s[0], melhor = s.slice().sort((x, y) => x.tempo - y.tempo)[0];
    const med = (md.medias || []).filter(m => m.valor != null).pop();
    return `<div class="painel" id="painel"><div class="p-cab"><span>◆ ${esc(tx('atlas'))}${a ? ' · ' + esc(a.nome) : ''}</span>${a ? `<em>${esc(tx('mapa')((md.feitos || 0) + 1))}</em>` : ''}<button class="p-x" data-acao="fechar" title="${window.L === 'en' ? 'Close' : 'Fechar'}" aria-label="${window.L === 'en' ? 'Close' : 'Fechar'}">✕</button></div>
      ${a ? `<div class="p-tempo"><b id="p-t" class="${a.cor === 'vermelho' ? 'verm' : ''}">${tempo(a.tempo)}</b>${med ? `<span>${esc(tx('media')(tempo(med.valor)))}</span>` : ''}</div>` : `<p class="p-vazio">${esc(tx('semMapa'))}</p>`}
      ${ult ? `<div class="p-l"><span>${esc(tx('ultimo'))}</span><b>${esc(ult.nome || '')} · ${tempo(ult.tempo)}</b></div>` : ''}
      ${melhor ? `<div class="p-l"><span>${esc(tx('melhor'))}</span><b>${esc(melhor.nome || '')} · ${tempo(melhor.tempo)}</b></div>` : ''}
      <div class="p-l"><span>${esc(tx('naSessao'))}</span><b>${md.feitos || 0}</b></div>
      <div class="p-bts"><button data-acao="sessao">${esc(tx('nova'))}</button><button class="prim" data-acao="abrir-mapas">${esc(tx('abrir'))}</button></div></div>`;
  }
  function desenhar() {
    if (!E) return;
    window.L = E.cfg.idioma || 'pt'; { const lj = E.cfg.idiomaJogo || window.L; if (lj !== window.LJ) { window.LJ = lj; if (window.carregarItensPt) window.carregarItensPt(); } }
    const jogo = jogoDe(E), b = E.cfg.barra || {};
    const fs = (FUNCS[jogo] || []).filter(g => jogo !== 'poe2' || !window.Niveis || window.Niveis.podeVer(E.cfg.nivel, g, E.cfg.telasLiberadas));   // só as telas do nível do jogador
    document.body.style.setProperty('--op', b.opacidade ?? 1);
    const md = E.mapDevice || {}, a = md.atual;
    const chave = JSON.stringify([window.L, jogo, fs.join(), aberto, E.cfg.hud.visivel, (E.vivo || {}).telaApp, a && [a.nome, a.rodando, a.cor], md.feitos, aberto === 'mapas' && (md.sessao || []).length]);
    if (chave !== chaveAnt) {
      chaveAnt = chave;
      raiz.innerHTML = `<div class="barra" id="barra"><div class="app neon" data-f="app" aria-label="DropQuest"><span class="dq-neon">DQ</span></div><span class="jogo-neon" title="${esc(jogo === 'd4' ? 'Diablo IV' : 'Path of Exile 2')}">${JOGO_TXT[jogo] || ''}</span>
        ${fs.length ? fs.map(id => botao(id)).join('') : `<span class="breve">${esc(tx('breve'))}</span>`}<i class="sep"></i>${botao('jarvimp')}${botao('hud', E.cfg.hud.visivel ? '' : 'apagado')}${botao('ajustes')}</div>
        ${aberto === 'mapas' ? painelAtlas() : ''}`;
      zonas();
    }
    mostrarDica();
    // a cada segundo, só os números
    const c = document.getElementById('chip'); if (c && a) c.textContent = tempo(a.tempo);
    const pt = document.getElementById('p-t'); if (pt && a) pt.textContent = tempo(a.tempo);
  }
  // a descrição do ícone é um elemento fixo: passar o mouse ou clicar só troca o texto e a posição (antes a barra inteira
  // era redesenhada e a dica nascia à esquerda e depois pulava para baixo do ícone, piscando de um lado para o outro)
  const dicaEl = document.createElement('div'); dicaEl.className = 'dica'; dicaEl.id = 'dica'; dicaEl.hidden = true; document.body.appendChild(dicaEl);
  let dicaDe = '';
  function mostrarDica() {
    const id = aberto === 'mapas' ? '' : hover, el = id && document.querySelector(`.barra [data-f="${id}"]`);
    if (!id || !el || !E) { dicaEl.hidden = true; dicaDe = ''; return; }
    const nova = dicaEl.hidden;
    if (id !== dicaDe) { const [n, d] = tx(id); dicaEl.innerHTML = `${esc(n)}<small>${esc(d)}</small>`; dicaDe = id; }
    dicaEl.style.visibility = 'hidden'; dicaEl.hidden = false;
    const r = el.getBoundingClientRect(), w = dicaEl.offsetWidth;
    const x = Math.min(window.innerWidth - 8 - w / 2, Math.max(8 + w / 2, r.left + r.width / 2));
    dicaEl.style.left = x + 'px'; dicaEl.style.visibility = '';
    if (nova) { dicaEl.classList.remove('entra'); void dicaEl.offsetWidth; dicaEl.classList.add('entra'); }   // anima só quando aparece
  }
  function posicionarDica() { if (!dicaEl.hidden) mostrarDica(); }
  // onde o clique vale: a barra e o painel aberto
  function zonas() {
    posicionarDica();
    const z = ['#barra', '#painel'].map(s => document.querySelector(s)).filter(Boolean).map(e => e.getBoundingClientRect())
      .map(r => [Math.floor(r.left) - 2, Math.floor(r.top) - 8, Math.ceil(r.width) + 4, Math.ceil(r.height) + 10]);
    const k = JSON.stringify(z); if (k === zonasAnt) return; zonasAnt = k; window.imp.janela('barra', 'zonas', z);
  }
  raiz.addEventListener('mouseover', ev => { const b = ev.target.closest('[data-f]'); const id = b ? b.dataset.f : ''; if (id !== hover) { hover = id; mostrarDica(); } });
  // segurar o ícone DQ e arrastar move a barra (um clique simples abre o app)
  raiz.addEventListener('mousedown', ev => { if (ev.button === 0 && ev.target.closest('.app')) { ev.preventDefault(); window.imp.barra('mover-inicio'); } });
  raiz.addEventListener('mouseleave', () => { if (hover) { hover = ''; mostrarDica(); } });
  document.addEventListener('mouseleave', () => { if (hover) { hover = ''; mostrarDica(); } });
  raiz.addEventListener('click', ev => {
    const ac = ev.target.closest('[data-acao]');
    if (ac) { const a = ac.dataset.acao; if (a === 'fechar') aberto = ''; else if (a === 'sessao') window.imp.barra('sessao'); else if (a === 'abrir-mapas') { aberto = ''; window.imp.barra('abrir', 'mapas'); } desenhar(); return; }
    const b = ev.target.closest('[data-f]'); if (!b) return;
    const id = b.dataset.f;
    if (id === 'mapas') { aberto = aberto === 'mapas' ? '' : 'mapas'; hover = ''; return desenhar(); }
    aberto = ''; hover = '';
    if (id === 'hud') window.imp.barra('hud');
    else if (id === 'jarvimp') window.imp.barra('jarvimp');
    else if (id === 'app') { /* o clique no ícone é tratado ao soltar (arrastar ou abrir o app) */ }
    else window.imp.barra('abrir', id);
    desenhar();
  });
  window.imp.aoMudar(e => { E = e; desenhar(); });
  window.imp.estado().then(e => { E = e; desenhar(); });
})();
