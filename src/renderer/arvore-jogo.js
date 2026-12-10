// Árvore da build por cima da árvore de passivas do jogo (Ctrl+F9). Desenha só o que a build pega no ato escolhido:
// vermelho = a build pega, branco brilhante com nome = novo neste ato. "Ajustar" mostra a árvore inteira apagada para
// casar com a do jogo (arrastar move, rodinha do mouse aproxima). Fora do ajuste o clique vai para o jogo e, quando você
// arrasta a árvore no jogo, o desenho anda junto.
(function () {
  const esc = window.esc;
  const TX = {
    pt: { tit: 'Árvore da build', semBuild: 'Escolha no app uma build importada (Builds Importadas → Usar no HUD).', semArvore: 'Importe a build de novo para ter a árvore.',
      ajustar: 'Ajustar', pronto: 'Pronto', seguir: 'Seguir arrasto', fechar: 'Fechar (Ctrl+F9)',
      dicaAjuste: 'Arraste para casar com a árvore do jogo e use a rodinha do mouse para o tamanho. Os pontinhos apagados são a árvore inteira: encaixe-os nos nós do jogo.',
      dicaSeguir: 'Seguir arrasto: quando você arrasta a árvore no jogo, o desenho anda junto. O zoom do jogo não dá para acompanhar: depois de dar zoom no jogo, use Ajustar.',
      dicaControle: 'Aberta pelo controle: ajuste uma vez e ela abre sempre nesse lugar e nesse tamanho.' },
    en: { tit: 'Build tree', semBuild: 'Pick an imported build in the app (Imported builds → Use on HUD).', semArvore: 'Import the build again to get the tree.',
      ajustar: 'Adjust', pronto: 'Done', seguir: 'Follow drag', fechar: 'Close (Ctrl+F9)',
      dicaAjuste: 'Drag to match the game tree and use the mouse wheel for size. The faint dots are the whole tree: fit them on the game nodes.',
      dicaSeguir: 'Follow drag: when you drag the tree in game, the drawing moves along. Game zoom cannot be followed: after zooming in game, use Adjust.',
      dicaControle: 'Opened with the controller: adjust it once and it always opens at this place and size.' }
  };
  const tx = k => (TX[window.L] || TX.pt)[k];
  const cv = document.getElementById('cv'), ctx = cv.getContext('2d'), barra = document.getElementById('barra'), dica = document.getElementById('dica');
  let E = null, D = null, A = null, cam = null, ajustando = false, W = 0, H = 0, chaveBarra = '', porControle = false, abreAnt = 0;
  const telaId = () => `${screen.width}x${screen.height}`;

  function build() { if (!E || !D) return null; const b = D.builds.find(x => x.id === E.cfg.buildAtiva); return b && b.formato === 'atos' ? b : null; }
  function atoVer(b) { const k = (E.cfg.arvoreJogo || {}).ato; return k && (b.arvore || {})[k] ? k : window.atoBuildAtual(E, b); }
  function analisar(b, ato) {
    const ordem = window.variantesDe(b).filter(k => (b.arvore || {})[k]), ant = /^eg/.test(ato) ? null : ordem[ordem.indexOf(ato) - 1];
    const res = l => new Set((l || []).map(([id]) => A.ids[id]).filter(h => h != null && A.nos[h] && !A.nos[h][6]));
    const pegos = res(b.arvore[ato]), antes = res(ant && b.arvore[ant]);
    return { pegos, novos: new Set([...pegos].filter(h => !antes.has(h))) };
  }
  // alinhamento: tela = árvore * s + (ox, oy). Sem nada guardado, começa no início da classe no meio da tela.
  // Pelo controle a árvore do jogo abre sempre no mesmo zoom e no mesmo lugar: a posição ajustada com o controle
  // fica guardada à parte ("ctrl:") e volta toda vez que o botão abre a árvore. Mouse e teclado ficam livres.
  const chaveCal = () => (porControle ? 'ctrl:' : '') + telaId();
  function camInicial(b) {
    const cal = ((E.cfg.arvoreJogo || {}).cal || {})[chaveCal()];
    if (cal) return { ...cal };
    const { pegos } = analisar(b, atoVer(b)), hs = [...pegos]; let cx = 0, cy = 0;
    if (hs.length) { cx = hs.reduce((s, h) => s + A.nos[h][0], 0) / hs.length; cy = hs.reduce((s, h) => s + A.nos[h][1], 0) / hs.length; }
    const s = 0.11; return { s, ox: W / 2 - cx * s, oy: H / 2 - cy * s };
  }
  let tSalvar = null;
  const salvar = () => { clearTimeout(tSalvar); tSalvar = setTimeout(() => window.imp.arvoreJogo('cal', { tela: chaveCal(), s: cam.s, ox: cam.ox, oy: cam.oy }), 400); };
  const T = (x, y) => [x * cam.s + cam.ox, y * cam.s + cam.oy];

  function desenhar() {
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const b = build(); if (!b || !A || !b.arvore || !cam) return;
    const { pegos, novos } = analisar(b, atoVer(b)), nos = A.nos;
    // ajuste: a árvore inteira em pontinhos apagados, para casar com a do jogo
    if (ajustando) {
      ctx.strokeStyle = 'rgba(242,242,242,.16)'; ctx.lineWidth = 1; ctx.beginPath();
      for (const l of A.lig) { const a = nos[l[0]], c = nos[l[1]]; if (!a || !c || a[6] || c[6]) continue; const p = T(a[0], a[1]), q = T(c[0], c[1]); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
      ctx.stroke();
      ctx.fillStyle = 'rgba(242,242,242,.45)';
      for (const h in nos) { const n = nos[h]; if (n[6]) continue; const [x, y] = T(n[0], n[1]); if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue; ctx.beginPath(); ctx.arc(x, y, Math.max(1.5, [9, 15, 22, 13, 24][n[2]] * cam.s * 0.6), 0, 7); ctx.fill(); }
    }
    // ligações do caminho da build
    const lw = Math.max(2, Math.min(5, cam.s * 30));
    for (const l of A.lig) {
      if (!pegos.has(l[0]) || !pegos.has(l[1])) continue;
      const a = nos[l[0]], c = nos[l[1]], novo = novos.has(l[0]) || novos.has(l[1]);
      ctx.strokeStyle = novo ? 'rgba(242,242,242,.95)' : 'rgba(255,0,55,.85)'; ctx.lineWidth = lw; ctx.beginPath();
      if (l.length > 2) {
        const [cx, cy, r] = [l[2], l[3], l[4]]; let a1 = Math.atan2(a[1] - cy, a[0] - cx), d = Math.atan2(c[1] - cy, c[0] - cx) - a1;
        while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
        const [sx, sy] = T(cx, cy); ctx.arc(sx, sy, r * cam.s, a1, a1 + d, d < 0);
      } else { const p = T(a[0], a[1]), q = T(c[0], c[1]); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
      ctx.stroke();
    }
    // anéis nos nós (vazados: o ícone do jogo continua aparecendo por dentro)
    const rotulos = [];
    for (const h of pegos) {
      const n = nos[h], [x, y] = T(n[0], n[1]); if (x < -40 || y < -40 || x > W + 40 || y > H + 40) continue;
      const r = Math.max(5, [9, 15, 22, 13, 24][n[2]] * cam.s * 1.35), novo = novos.has(h);
      if (novo) { ctx.shadowColor = '#FF0037'; ctx.shadowBlur = 14; }
      ctx.lineWidth = n[2] === 1 || n[2] === 2 ? 3.5 : 2.5; ctx.strokeStyle = novo ? '#F2F2F2' : '#FF0037';
      ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.stroke(); ctx.shadowBlur = 0;
      if (novo && (n[2] === 1 || n[2] === 2 || n[2] === 3)) rotulos.push([x, y + r + 6, window.duploTxt(n[3], ((A.pt || {})[h] || [])[0])]);
    }
    // nomes dos notáveis novos do ato (o que pegar agora)
    ctx.font = '600 12px Poppins, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    const usados = [];   // nomes que ficariam um em cima do outro descem até achar lugar
    for (const [x, y0, t] of rotulos.sort((p, q) => p[1] - q[1])) {
      const w = ctx.measureText(t).width + 12; let y = y0;
      const bate = yy => usados.some(r => x - w / 2 < r[0] + r[2] && x + w / 2 > r[0] && yy < r[1] + 21 && yy + 21 > r[1]);
      for (let k = 0; k < 12 && bate(y); k++) y += 21;
      usados.push([x - w / 2, y, w]);
      ctx.fillStyle = 'rgba(8,6,5,.88)'; ctx.fillRect(x - w / 2, y, w, 19);
      ctx.fillStyle = '#FF0037'; ctx.fillRect(x - w / 2, y, 2, 19);
      ctx.fillStyle = '#F2F2F2'; ctx.fillText(t, x, y + 3);
    }
  }

  function montarBarra() {
    const b = build(), cfgA = E.cfg.arvoreJogo || {};
    const k = JSON.stringify([window.L, b && b.id, b && atoVer(b), ajustando, cfgA.seguir, porControle]);
    if (k === chaveBarra) return; chaveBarra = k;
    const ordem = b ? window.variantesDe(b).filter(x => (b.arvore || {})[x]) : [];
    barra.innerHTML = `<b>◆ ${tx('tit')}</b>` + (!b ? `<span>${tx('semBuild')}</span>` : !ordem.length ? `<span>${tx('semArvore')}</span>` :
      `<span>${esc(b.nome)}</span><span class="sep"></span><button data-a="ant">◀</button><span class="ato">${esc(window.rotAtoBuild(atoVer(b), b))}</span>${porControle ? `<span class="ctl" title="${esc(tx('dicaControle'))}">🎮</span>` : ''}<button data-a="prox">▶</button>
       <span class="sep"></span><button data-a="ajustar" class="${ajustando ? 'on' : ''}">${ajustando ? tx('pronto') : tx('ajustar')}</button>
       <button data-a="seguir" class="${cfgA.seguir !== false ? 'on' : ''}" title="${esc(tx('dicaSeguir'))}">${tx('seguir')}</button>`) +
      `<button data-a="fechar" title="${tx('fechar')}">✕</button>`;
    dica.hidden = !ajustando; dica.textContent = tx('dicaAjuste');
    document.body.classList.toggle('ajustando', ajustando);
    // só a barrinha recebe o clique (fora do ajuste)
    requestAnimationFrame(() => { const r = barra.getBoundingClientRect(); window.imp.janela('arvore', 'zonas', [[Math.floor(r.left) - 2, Math.floor(r.top) - 2, Math.ceil(r.width) + 4, Math.ceil(r.height) + 4]]); });
  }
  barra.addEventListener('click', ev => {
    const bt = ev.target.closest('button'); if (!bt) return;
    const b = build(), a = bt.dataset.a;
    if (a === 'fechar') return window.imp.arvoreJogo('alternar', false);
    if (a === 'ajustar') { ajustando = !ajustando; window.imp.arvoreJogo('ajustar', ajustando); if (!ajustando) salvar(); montarBarra(); desenhar(); return; }
    if (a === 'seguir') return window.imp.arvoreJogo('seguir');
    if ((a === 'ant' || a === 'prox') && b) {
      const ordem = window.variantesDe(b).filter(x => (b.arvore || {})[x]), i = ordem.indexOf(atoVer(b));
      const novo = ordem[Math.max(0, Math.min(ordem.length - 1, i + (a === 'prox' ? 1 : -1)))];
      window.imp.arvoreJogo('ato', novo);
    }
  });

  // ajuste: arrastar move, rodinha aproxima em volta do cursor
  let arr = null;
  cv.addEventListener('pointerdown', ev => { if (!ajustando) return; arr = { x: ev.clientX, y: ev.clientY, ox: cam.ox, oy: cam.oy }; cv.setPointerCapture(ev.pointerId); document.body.classList.add('arrastando'); });
  cv.addEventListener('pointermove', ev => { if (!arr) return; cam.ox = arr.ox + ev.clientX - arr.x; cam.oy = arr.oy + ev.clientY - arr.y; desenhar(); });
  cv.addEventListener('pointerup', () => { if (arr) { arr = null; document.body.classList.remove('arrastando'); salvar(); } });
  cv.addEventListener('wheel', ev => {
    if (!ajustando) return; ev.preventDefault();
    const f = ev.deltaY < 0 ? 1.04 : 1 / 1.04, ns = Math.max(0.01, Math.min(1.5, cam.s * f));
    cam.ox = ev.clientX - (ev.clientX - cam.ox) * ns / cam.s; cam.oy = ev.clientY - (ev.clientY - cam.oy) * ns / cam.s; cam.s = ns;
    desenhar(); salvar();
  }, { passive: false });
  // seguir o arrasto feito no jogo (o app manda quanto o cursor andou com o botão apertado)
  window.imp.aoArrasto((dx, dy) => { if (!cam || ajustando) return; cam.ox += dx; cam.oy += dy; desenhar(); salvar(); });

  function medir() { const dpr = window.devicePixelRatio || 1; W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; desenhar(); }
  window.addEventListener('resize', medir);
  async function receber(e) {
    window.L = e.cfg.idioma || 'pt'; { const lj = e.cfg.idiomaJogo || window.L; if (lj !== window.LJ) { window.LJ = lj; if (window.carregarItensPt) window.carregarItensPt(); } }
    if (!D || D.ver !== e.dadosVer) D = await window.imp.dados();
    E = { ...e, ...D };
    if (!A) A = await window.imp.arvore();
    const b = build();
    // abriu de novo: recentraliza (pelo controle, na posição guardada do controle)
    const ab = e.vivo.arvoreAbre; if (ab && ab.hora !== abreAnt) { abreAnt = ab.hora; porControle = ab.por === 'controle'; cam = null; }
    if (!cam && b && A && W) cam = camInicial(b);
    montarBarra(); desenhar();
  }
  medir();
  window.imp.aoMudar(receber);
  window.imp.estado().then(receber);
})();
