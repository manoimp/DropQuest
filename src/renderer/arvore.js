// Árvore de passivas de cada ato da build importada (lista de passivas que vem no .build do planejador do jogo).
// Desenha a árvore inteira apagada e acende o que a build pega: vermelho = já pego, branco = novo neste ato.
// Anel azul/âmbar = vale só no conjunto de arma 1/2. Roda do mouse aproxima, arrastar move, clique duplo volta.
// Dados: data/arvore.json (Path of Building, MIT, + nomes internos do RePoE), pedido uma vez ao app.
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = {
    pt: { pontos: 'pontos', neste: 'neste ato', novos: 'Novos neste ato', nenhumNovo: 'Nada novo: mesma árvore do ato anterior.', pequenas: n => `+ ${n} passiva${n === 1 ? '' : 's'} pequena${n === 1 ? '' : 's'}`,
      notaveis: 'Notáveis da build neste ato', asc: 'Ascendência', semArvore: 'Esta build foi importada antes da árvore existir no app: importe o arquivo de novo para ver a árvore.',
      carregando: 'Carregando a árvore…', legPego: 'pego', legNovo: 'novo neste ato', legArma: n => `só arma ${n}`, dica: 'Roda do mouse aproxima · arraste para mover · clique duplo volta', pedra: 'Pedra angular', notavel: 'Notável', joia: 'Encaixe de joia', fonte: 'Árvore: Path of Building (MIT) · dados do jogo: RePoE' },
    en: { pontos: 'points', neste: 'this act', novos: 'New this act', nenhumNovo: 'Nothing new: same tree as the previous act.', pequenas: n => `+ ${n} small passive${n === 1 ? '' : 's'}`,
      notaveis: 'Build notables this act', asc: 'Ascendancy', semArvore: 'This build was imported before the app had the tree: import the file again to see it.',
      carregando: 'Loading the tree…', legPego: 'taken', legNovo: 'new this act', legArma: n => `weapon set ${n} only`, dica: 'Mouse wheel zooms · drag to move · double-click resets', pedra: 'Keystone', notavel: 'Notable', joia: 'Jewel socket', fonte: 'Tree: Path of Building (MIT) · game data: RePoE' }
  };
  const tx = k => (T[window.L] || T.pt)[k];
  let A = null, pedindo = null;
  const carregar = () => A ? Promise.resolve(A) : (pedindo = pedindo || window.imp.arvore().then(d => (A = d)));

  // o que a build pega no ato `ato` e o que é novo em relação ao ato anterior que a build tem
  function analisar(b, ato) {
    const ordem = window.ATOS_BUILD.filter(k => (b.arvore || {})[k]);
    const lista = (b.arvore || {})[ato] || [], ant = ordem[ordem.indexOf(ato) - 1];
    const res = l => new Map(l.map(([id, ws]) => [A.ids[id], ws]).filter(([h]) => h != null && A.nos[h]));
    const pegos = res(lista), antes = ant ? res(b.arvore[ant]) : new Map();
    const novos = new Set([...pegos.keys()].filter(h => !antes.has(h)));
    return { pegos, novos, ant };
  }
  // nome e bônus no idioma do app (PT do POE2WAY; sem tradução, inglês)
  const ptNo = h => ((A.pt || {})[h] || [])[0] || (A.nos[h][2] === 3 ? 'Encaixe de Joia' : null);
  const nomeNo = h => window.duplo(A.nos[h][3], ptNo(h), esc);
  const bonus = h => (window.L !== 'en' && ((A.pt || {})[h] || [])[1]) || A.nos[h][4];
  const icone = (E, ic) => ic ? E.pastaBuildsUrl + '/icones/' + ic.split('/').pop() + '.webp' : '';
  const tipoTxt = t => t === 2 ? tx('pedra') : t === 1 || t === 6 ? tx('notavel') : t === 3 ? tx('joia') : '';
  const cartaoNo = (E, h, novo) => {
    const n = A.nos[h];
    return `<div class="av-n ${novo ? 'novo' : ''}"><span class="av-ic">${n[2] === 3 ? '<i class="av-joia"></i>' : n[5] ? `<img src="${esc(icone(E, n[5]))}" alt="">` : ''}</span>
      <div><b>${nomeNo(h)}</b>${n[2] === 2 ? `<em>${tx('pedra')}</em>` : ''}<small>${bonus(h).map(esc).join('<br>')}</small></div></div>`;
  };

  // HTML da aba "Árvore" de um ato (o desenho é ligado depois, por ligarArvore)
  window.htmlArvore = (E, b, ato) => {
    if (!b.arvore || !Object.keys(b.arvore).length) return `<div class="cartao"><p class="desc">${tx('semArvore')}</p></div>`;
    if (!A) { carregar().then(() => window.redesenharBuild && window.redesenharBuild()); return `<div class="cartao"><p class="desc">${tx('carregando')}</p></div>`; }
    const { pegos, novos, ant } = analisar(b, ato);
    const normais = [...pegos.keys()].filter(h => !A.nos[h][6]), asc = [...pegos.keys()].filter(h => A.nos[h][6]);
    const grandes = hs => hs.filter(h => [1, 2, 3].includes(A.nos[h][2]));
    const novosN = normais.filter(h => novos.has(h)), novosG = grandes(novosN), novosP = novosN.length - novosG.length;
    const ascG = asc.filter(h => A.nos[h][2] === 6), nomeAsc = asc.length ? A.nos[asc[0]][6] : '';
    return `<div class="av">
      <div class="av-palco"><canvas class="av-canvas"></canvas><div class="av-dica">${tx('dica')}</div><div class="av-tip" hidden></div>
        <div class="av-leg"><span><i class="l-pego"></i>${tx('legPego')}</span><span><i class="l-novo"></i>${tx('legNovo')}</span><span><i class="l-a1"></i>${tx('legArma')(1)}</span><span><i class="l-a2"></i>${tx('legArma')(2)}</span></div></div>
      <div class="av-lado">
        <div class="av-tot"><b>${normais.length}</b> ${tx('pontos')}${ant ? ` <span class="av-mais">+${novosN.length} ${tx('neste')}</span>` : ''}
          <button class="btn prim av-jogo" data-arvore-jogo="${esc(ato)}" title="${esc(t('arvoreJogoDica') + ' ' + (E.cfg.atalhos.arvore || 'Ctrl+F9'))}">${t('arvoreJogoBtn')} · ${esc(E.cfg.atalhos.arvore || 'Ctrl+F9')}</button></div>
        <div class="rot">${tx('novos')}</div>
        ${novosG.length ? novosG.map(h => cartaoNo(E, h, true)).join('') : novosP ? '' : `<p class="desc">${tx('nenhumNovo')}</p>`}
        ${novosP ? `<p class="av-peq">${tx('pequenas')(novosP)}</p>` : ''}
        ${ascG.length ? `<div class="rot" style="margin-top:14px">${tx('asc')} · ${window.duplo(nomeAsc, (A.ascPt || {})[nomeAsc], esc)} <span class="av-q">${asc.filter(h => A.nos[h][2] !== 7).length} ${tx('pontos')}</span></div>${ascG.map(h => cartaoNo(E, h, novos.has(h))).join('')}` : ''}
        <div class="rot" style="margin-top:14px">${tx('notaveis')}</div>
        <div class="av-chips">${grandes(normais).filter(h => !novos.has(h)).map(h => `<span title="${esc(bonus(h).join(' · '))}">${nomeNo(h)}</span>`).join('') || '—'}</div>
        <p class="av-fonte">${tx('fonte')}</p>
      </div></div>`;
  };

  // liga o desenho no <canvas> que htmlArvore criou
  window.ligarArvore = (raiz, b, ato) => {
    // ícone que não carregou some (sem o quadradinho de imagem quebrada)
    raiz.querySelectorAll('.av-ic img').forEach(i => { if (i.complete && !i.naturalWidth) i.remove(); else i.addEventListener('error', () => i.remove()); });
    const cv = raiz.querySelector('.av-canvas'); if (!cv || !A) return;
    const palco = cv.parentElement, tip = palco.querySelector('.av-tip'), ctx = cv.getContext('2d');
    const { pegos, novos } = analisar(b, ato);
    const nos = A.nos, normais = Object.keys(nos).filter(h => !nos[h][6]);
    // enquadra a parte da árvore que a build usa (com folga); sem nada, a árvore inteira
    const alvo = [...pegos.keys()].filter(h => !nos[h][6]); const base = alvo.length ? alvo : normais;
    const xs = base.map(h => nos[h][0]), ys = base.map(h => nos[h][1]);
    const caixa = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    let W = 0, H = 0, esc0 = 1, cam = null;
    const enquadrar = () => {
      const fx = caixa[2] - caixa[0] + 1400, fy = caixa[3] - caixa[1] + 1400;
      esc0 = Math.min(W / fx, H / fy);
      cam = { s: esc0, x: (caixa[0] + caixa[2]) / 2, y: (caixa[1] + caixa[3]) / 2 };
    };
    const tela = (x, y) => [(x - cam.x) * cam.s + W / 2, (y - cam.y) * cam.s + H / 2];
    const mundo = (px, py) => [(px - W / 2) / cam.s + cam.x, (py - H / 2) / cam.s + cam.y];
    const RAIO = [9, 15, 22, 13, 24];
    const COR_A = { 1: '#4FC3F7', 2: '#FFB300' };
    function desenhar() {
      const dpr = window.devicePixelRatio || 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const traco = (l, cor, larg) => {
        const [a, b2] = [nos[l[0]], nos[l[1]]]; ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.beginPath();
        if (l.length > 2) {
          const [cx, cy, r] = [l[2], l[3], l[4]]; let a1 = Math.atan2(a[1] - cy, a[0] - cx), a2 = Math.atan2(b2[1] - cy, b2[0] - cx);
          let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
          const [sx, sy] = tela(cx, cy); ctx.arc(sx, sy, r * cam.s, a1, a1 + d, d < 0);
        } else { const p = tela(a[0], a[1]), q = tela(b2[0], b2[1]); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
        ctx.stroke();
      };
      const lg = Math.max(1, Math.min(3, cam.s * 9));
      for (const l of A.lig) if (!(pegos.has(l[0]) && pegos.has(l[1]))) traco(l, 'rgba(120,104,98,.28)', 1);
      for (const l of A.lig) if (pegos.has(l[0]) && pegos.has(l[1])) traco(l, novos.has(l[0]) || novos.has(l[1]) ? '#F2F2F2' : '#FF0037', lg);
      for (const h of normais) {
        const n = nos[h], [x, y] = tela(n[0], n[1]); if (x < -30 || y < -30 || x > W + 30 || y > H + 30) continue;
        const pego = pegos.has(+h), r = Math.max(pego ? 3 : 1.5, RAIO[n[2]] * cam.s);
        ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI);
        if (pego) {
          const novo = novos.has(+h);
          if (novo) { ctx.shadowColor = '#FF0037'; ctx.shadowBlur = 12; }
          ctx.fillStyle = novo ? '#F2F2F2' : '#FF0037'; ctx.fill(); ctx.shadowBlur = 0;
          const ws = pegos.get(+h); if (ws) { ctx.lineWidth = 2; ctx.strokeStyle = COR_A[ws]; ctx.beginPath(); ctx.arc(x, y, r + 3, 0, 2 * Math.PI); ctx.stroke(); }
          if (n[2] === 1 || n[2] === 2) { ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(5,4,3,.9)'; ctx.beginPath(); ctx.arc(x, y, r * .45, 0, 2 * Math.PI); ctx.stroke(); }
        } else { ctx.fillStyle = n[2] === 2 ? 'rgba(170,150,140,.55)' : n[2] === 1 ? 'rgba(150,132,124,.45)' : n[2] === 4 ? 'rgba(242,242,242,.5)' : 'rgba(120,104,98,.4)'; ctx.fill(); }
      }
    }
    function medir() {
      const r = palco.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      W = Math.round(r.width); H = Math.round(r.height); cv.width = W * dpr; cv.height = H * dpr;
      if (!cam) enquadrar(); desenhar();
    }
    new ResizeObserver(medir).observe(palco);
    cv.addEventListener('wheel', ev => {
      ev.preventDefault();
      const r = cv.getBoundingClientRect(), px = ev.clientX - r.left, py = ev.clientY - r.top, [mx, my] = mundo(px, py);
      cam.s = Math.max(esc0 * 0.35, Math.min(esc0 * 14, cam.s * (ev.deltaY < 0 ? 1.18 : 1 / 1.18)));
      cam.x = mx - (px - W / 2) / cam.s; cam.y = my - (py - H / 2) / cam.s; desenhar();
    }, { passive: false });
    let arr = null;
    cv.addEventListener('pointerdown', ev => { arr = { x: ev.clientX, y: ev.clientY, cx: cam.x, cy: cam.y }; cv.setPointerCapture(ev.pointerId); cv.classList.add('arrastando'); });
    cv.addEventListener('pointerup', () => { arr = null; cv.classList.remove('arrastando'); });
    cv.addEventListener('dblclick', () => { enquadrar(); desenhar(); });
    cv.addEventListener('pointermove', ev => {
      if (arr) { cam.x = arr.cx - (ev.clientX - arr.x) / cam.s; cam.y = arr.cy - (ev.clientY - arr.y) / cam.s; desenhar(); tip.hidden = true; return; }
      // dica do nó mais perto do cursor
      const r = cv.getBoundingClientRect(), px = ev.clientX - r.left, py = ev.clientY - r.top;
      let melhor = null, dm = 14 * 14;
      for (const h of normais) { const n = nos[h], [x, y] = tela(n[0], n[1]), d = (x - px) ** 2 + (y - py) ** 2; if (d < dm) { dm = d; melhor = h; } }
      if (!melhor) { tip.hidden = true; return; }
      const n = nos[melhor], pego = pegos.has(+melhor);
      tip.innerHTML = `<b>${nomeNo(melhor)}</b>${tipoTxt(n[2]) ? `<em>${tipoTxt(n[2])}</em>` : ''}${n[4].length ? `<small>${bonus(melhor).map(esc).join('<br>')}</small>` : ''}${pego ? `<i>${novos.has(+melhor) ? tx('legNovo') : tx('legPego')}${pegos.get(+melhor) ? ' · ' + tx('legArma')(pegos.get(+melhor)) : ''}</i>` : ''}`;
      tip.hidden = false;
      const tw = tip.offsetWidth, th = tip.offsetHeight;
      tip.style.left = Math.min(W - tw - 8, px + 16) + 'px'; tip.style.top = Math.min(H - th - 8, py + 16) + 'px';
    });
    cv.addEventListener('pointerleave', () => { tip.hidden = true; });
  };
})();
