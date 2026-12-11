// Barrinha da janela do HUD. Aparece quando o mouse passa por cima, dentro do jogo:
//  ◀ ▶ (e ⚑ com o speedrun ligado)  voltar / avançar / marcar a quest — só no HUD
//  PIN          trava a janela no lugar; com ele ligado o clique atravessa para o jogo
//  opacidade    a barrinha de transparência (liga junto com o PIN)
//  engrenagem   abre os Ajustes do DropQuest na parte desta janela
//  ✕            fecha esta janelinha
// Com o PIN solto: arrasta pela janela e muda o tamanho pelo canto de baixo à direita.
(function () {
  const QUAL = document.body.dataset.janela || 'hud';
  const ICO = {
    pin: '<svg viewBox="0 0 24 24"><path d="M9 3h6l-1 6 4 4H6l4-4zM12 13v8" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    eng: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'
  };
  const barra = document.createElement('div');
  barra.className = 'barra-j';
  barra.innerHTML = `${QUAL === 'hud' ? `<button class="bj" data-q="voltar" title="">◀</button><button class="bj" data-q="avancar" title="">▶</button><button class="bj marcar" data-q="marcar" title="">⚑</button><span class="bj-sep"></span>` : ''}
    <span class="bj-esp"></span>
    ${QUAL === 'hud' ? '<button class="bj bj-larg" data-a="largura">↔</button>' : ''}
    <button class="bj" data-a="pin">${ICO.pin}</button>
    <input class="bj-op" type="range" min="0.3" max="1" step="0.02">
    <button class="bj" data-a="ajustes">${ICO.eng}</button>
    <button class="bj fechar" data-a="fechar">${ICO.x}</button>`;
  const canto = document.createElement('div'); canto.className = 'canto-j';
  // HUD do meio: alças nas duas laterais (estica para os dois lados a partir do centro)
  const lados = ['esq', 'dir'].map(l => { const d = document.createElement('div'); d.className = 'lado-j ' + l; return d; });
  document.body.append(barra, canto, ...lados);
  const op = barra.querySelector('.bj-op');
  let E = null, tSome = null, sobreBarra = false;

  const T = {
    pt: { voltar: 'Voltar a quest', avancar: 'Avançar a quest', marcar: 'Marcar quest concluída (avança; com a corrida rodando, grava o tempo do passo)', iniciar: 'Iniciar a corrida do speedrun (a primeira marcação começa o tempo)', pin: 'PIN: travar no lugar (o clique passa para o jogo)', pinOff: 'PIN ligado: clique para soltar e poder arrastar', op: 'Opacidade (liga com o PIN)', ajustes: 'Configurações desta janela', fechar: 'Fechar esta janela', canto: 'Arraste para mudar o tamanho (tudo cresce junto)', lado: 'Arraste para aumentar ou diminuir (pelos dois lados)', largura: 'Trocar o tamanho do HUD (tudo cresce junto)' },
    en: { voltar: 'Previous quest', avancar: 'Next quest', marcar: 'Mark quest done (advances; with the run going, records the step time)', iniciar: 'Start the speedrun (the first mark starts the clock)', pin: 'PIN: lock in place (clicks go to the game)', pinOff: 'PIN on: click to unlock and drag', op: 'Opacity (on with the PIN)', ajustes: 'Settings for this window', fechar: 'Close this window', canto: 'Drag to resize (everything scales together)', lado: 'Drag to grow or shrink (both sides)', largura: 'Change the HUD size (everything scales together)' }
  };
  function aplicar() {
    if (!E) return;
    const tx = T[E.cfg.idioma] || T.pt;
    const fixo = !!E.cfg.hud.travado;
    document.body.classList.toggle('fixa', fixo);
    barra.querySelector('[data-a="pin"]').classList.toggle('on', fixo);
    barra.querySelector('[data-a="pin"]').title = fixo ? tx.pinOff : tx.pin;
    op.disabled = !fixo; op.title = tx.op;
    if (document.activeElement !== op) op.value = E.cfg.hud.opacidade;
    barra.querySelectorAll('[data-q]').forEach(b => b.title = tx[b.dataset.q]);
    const mk = barra.querySelector('.marcar'); if (mk) mk.hidden = !(E.cfg.speedrun && E.cfg.speedrun.ativo);
    barra.querySelector('[data-a="ajustes"]').title = tx.ajustes;
    barra.querySelector('[data-a="fechar"]').title = tx.fechar;
    canto.title = tx.canto;
    const meio = QUAL === 'hud' && E.cfg.hud.posicao === 'meio';
    document.body.classList.toggle('pos-meio', meio);
    lados.forEach(l => l.title = tx.lado);
    // ↔ em qualquer posição: passa pelos tamanhos prontos (tudo cresce junto: texto, ícones e caixa)
    const bl = barra.querySelector('.bj-larg'); if (bl) { bl.hidden = fixo; bl.title = tx.largura; }
    document.body.classList.toggle('oculta', QUAL === 'hud' && !E.cfg.hud.visivel);
  }
  window.imp.aoMudar(e => { E = e; aplicar(); });
  window.imp.estado().then(e => { E = e; aplicar(); });

  // aparece com o mouse por cima (o jogo continua recebendo o clique fora da barrinha quando o PIN está ligado)
  const visivel = () => !E || QUAL !== 'hud' || E.cfg.hud.visivel;
  document.addEventListener('mousemove', () => {
    if (!visivel()) return;
    document.body.classList.add('sobre');
    clearTimeout(tSome); tSome = setTimeout(() => { if (!sobreBarra) document.body.classList.remove('sobre'); }, 1800);
  });
  document.addEventListener('mouseleave', () => { if (!sobreBarra) document.body.classList.remove('sobre'); });
  for (const el of [barra, canto, ...lados]) {
    el.addEventListener('mouseenter', () => { sobreBarra = true; window.imp.janela(QUAL, 'mouse', true); });
    el.addEventListener('mouseleave', () => { sobreBarra = false; window.imp.janela(QUAL, 'mouse', false); });
  }
  // o app avisa onde está o cursor (0 fora, 1 na janela, 2 na barrinha), mesmo com o clique atravessando para o jogo
  window.imp.aoMouse(v => {
    clearTimeout(tSome);
    if (v > 0 && visivel()) document.body.classList.add('sobre');
    else tSome = setTimeout(() => document.body.classList.remove('sobre'), 400);
  });
  barra.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.q === 'voltar') window.imp.voltar();
    else if (b.dataset.q === 'avancar') window.imp.avancar();
    else if (b.dataset.q === 'marcar') window.imp.marcar();
    else if (b.dataset.a === 'ajustes') window.imp.janela(QUAL, 'ajustes', 'sec-hud');
    else if (b.dataset.a) window.imp.janela(QUAL, b.dataset.a);
  });
  let opT = 0;
  op.addEventListener('input', () => {
    if (QUAL === 'hud') document.getElementById('hud').style.setProperty('--op', op.value);
    const agora = Date.now(); if (agora - opT > 60) { opT = agora; window.imp.janela(QUAL, 'opacidade', +op.value); }
  });
  op.addEventListener('change', () => window.imp.janela(QUAL, 'opacidade', +op.value));
  // segurou na barrinha: a janela aceita o mouse até soltar (o PIN e a opacidade não "travam" no meio)
  barra.addEventListener('pointerdown', () => window.imp.janela(QUAL, 'mouse', true));
  // arrastar pelo espaço vazio da barrinha (PIN solto): o app move a janela seguindo o cursor até soltar
  // (o app acompanha o botão do mouse e solta sozinho)
  barra.addEventListener('pointerdown', ev => { if (ev.button !== 0 || document.body.classList.contains('fixa') || ev.target.closest('button,input')) return; ev.preventDefault(); window.imp.janela(QUAL, 'mover-inicio'); });
  // canto: redimensiona seguindo o mouse (o processo principal acompanha o cursor até soltar)
  canto.addEventListener('pointerdown', ev => { if (document.body.classList.contains('fixa')) return; canto.setPointerCapture(ev.pointerId); window.imp.janela(QUAL, 'redim-inicio'); });
  canto.addEventListener('pointerup', () => window.imp.janela(QUAL, 'redim-fim'));
  canto.addEventListener('lostpointercapture', () => window.imp.janela(QUAL, 'redim-fim'));
  for (const l of lados) {
    l.addEventListener('pointerdown', ev => { if (document.body.classList.contains('fixa')) return; l.setPointerCapture(ev.pointerId); window.imp.janela(QUAL, 'redim-lados-inicio'); });
    l.addEventListener('pointerup', () => window.imp.janela(QUAL, 'redim-fim'));
    l.addEventListener('lostpointercapture', () => window.imp.janela(QUAL, 'redim-fim'));
  }
})();
