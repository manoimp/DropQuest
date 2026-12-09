// Árvore do ATLAS da build (Drop Builder): a árvore inteira apagada e o que a build pega aceso em vermelho, com as
// árvores das mecânicas (Ritual, Breach, Delirium, Abyss, Incursion, Expedition). Mesmo desenho e mesmos controles da
// árvore de passivas: roda do mouse aproxima, arrastar move, clique duplo volta, dica no nó.
// Dados: data/atlas.json (ExileData, dados do jogo). A lista de passivas vem do planner do Maxroll ou do Mobalytics.
(function () {
  const esc = window.esc;
  const T = {
    pt: { pontos: 'pontos', dica: 'Roda do mouse aproxima · arraste para mover · clique duplo volta', pedra: 'Pedra angular', notavel: 'Notável', pego: 'pego',
      grandes: 'Notáveis e pedras angulares', nenhum: '—', fonte: f => `Árvore do Atlas: ${f}`, fora: n => `${n} passiva${n === 1 ? '' : 's'} desta build não existe${n === 1 ? '' : 'm'} na árvore atual do jogo (o link foi feito noutra versão do Atlas).` },
    en: { pontos: 'points', dica: 'Mouse wheel zooms · drag to move · double-click resets', pedra: 'Keystone', notavel: 'Notable', pego: 'taken',
      grandes: 'Notables and keystones', nenhum: '—', fonte: f => `Atlas tree: ${f}`, fora: n => `${n} passive${n === 1 ? '' : 's'} of this build ${n === 1 ? 'does' : 'do'} not exist in the current game tree (the link was made for another Atlas version).` }
  };
  const tx = k => (T[window.L] || T.pt)[k];
  let A = null, pedindo = null;
  window.carregarAtlas = () => A ? Promise.resolve(A) : (pedindo = pedindo || window.imp.atlas().then(d => (A = d)));
  window.atlasPronto = () => !!A;

  // painel ao lado: pontos por árvore e os notáveis/pedras angulares pegos
  window.htmlAtlas = v => {
    const pegos = new Set(v.nos), por = {};
    for (const h of pegos) { const n = A.nos[h]; if (!n || n[2] >= 4) continue; (por[n[5]] = por[n[5]] || []).push(h); }
    const ordem = Object.keys(A.arvores).filter(k => por[k]);
    return `<div class="av">
      <div class="av-palco"><canvas class="av-canvas"></canvas><div class="av-dica">${tx('dica')}</div><div class="av-tip" hidden></div></div>
      <div class="av-lado">
        <div class="av-tot"><b>${ordem.reduce((s, k) => s + por[k].length, 0)}</b> ${tx('pontos')}</div>
        ${v.fora ? `<p class="db-at-fora">◆ ${tx('fora')(v.fora)}</p>` : ''}
        ${ordem.map(k => {
          const g = por[k].filter(h => A.nos[h][2] === 1 || A.nos[h][2] === 2);
          return `<div class="rot" style="margin-top:12px">${esc(k)} <span class="av-q">${por[k].length} ${tx('pontos')}</span></div>
            <div class="av-chips">${g.map(h => `<span class="${A.nos[h][2] === 2 ? 'pedra' : ''}" title="${esc(A.nos[h][4].join(' · '))}">${esc(A.nos[h][3])}</span>`).join('') || tx('nenhum')}</div>`;
        }).join('')}
        <p class="av-fonte">${esc(tx('fonte')(A.fonte))}</p>
      </div></div>`;
  };

  window.ligarAtlas = (raiz, lista) => {
    const cv = raiz.querySelector('.av-canvas'); if (!cv || !A) return;
    const palco = cv.parentElement, tip = palco.querySelector('.av-tip'), ctx = cv.getContext('2d');
    const nos = A.nos, todos = Object.keys(nos), pegos = new Set(lista.map(Number));
    const xs = todos.map(h => nos[h][0]), ys = todos.map(h => nos[h][1]);
    const caixa = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    let W = 0, H = 0, esc0 = 1, cam = null;
    const enquadrar = () => { esc0 = Math.min(W / (caixa[2] - caixa[0] + 600), H / (caixa[3] - caixa[1] + 600)); cam = { s: esc0, x: (caixa[0] + caixa[2]) / 2, y: (caixa[1] + caixa[3]) / 2 }; };
    const tela = (x, y) => [(x - cam.x) * cam.s + W / 2, (y - cam.y) * cam.s + H / 2];
    const mundo = (px, py) => [(px - W / 2) / cam.s + cam.x, (py - H / 2) / cam.s + cam.y];
    const RAIO = [34, 52, 72, 0, 64, 72];   // tamanho das passivas no Atlas do jogo
    let pedido = 0; const redesenhar = () => { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; desenhar(); }); };
    function desenhar() {
      const dpr = window.devicePixelRatio || 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const traco = (l, cor, larg) => {
        const a = nos[l[0]], b = nos[l[1]]; if (!a || !b) return;
        ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.beginPath();
        if (l.length > 2) {
          const [cx, cy, r] = [l[2], l[3], l[4]]; const a1 = Math.atan2(a[1] - cy, a[0] - cx), a2 = Math.atan2(b[1] - cy, b[0] - cx);
          let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
          const [sx, sy] = tela(cx, cy); ctx.arc(sx, sy, r * cam.s, a1, a1 + d, d < 0);
        } else { const p = tela(a[0], a[1]), q = tela(b[0], b[1]); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
        ctx.stroke();
      };
      const lg = Math.max(1, Math.min(3, cam.s * 9));
      for (const l of A.lig) if (!(pegos.has(l[0]) && pegos.has(l[1]))) traco(l, 'rgba(120,104,98,.28)', 1);
      for (const l of A.lig) if (pegos.has(l[0]) && pegos.has(l[1])) traco(l, '#F2F2F2', lg);
      for (const h of todos) {
        const n = nos[h], [x, y] = tela(n[0], n[1]); if (x < -30 || y < -30 || x > W + 30 || y > H + 30) continue;
        const pego = pegos.has(+h), raizArv = n[2] >= 4, r = Math.max(pego ? 3 : 1.5, (RAIO[n[2]] || 12) * cam.s);
        ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI);
        if (raizArv) { ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(242,242,242,.45)'; ctx.stroke(); continue; }
        if (r >= 6) { window.desenharNo(ctx, x, y, r, n[7], pego ? '#F2F2F2' : 'rgba(120,104,98,.55)', pego ? (n[2] ? 3 : 2) : 1, pego, redesenhar); continue; }
        if (pego) { ctx.fillStyle = '#F2F2F2'; ctx.fill(); }
        else { ctx.fillStyle = n[2] === 2 ? 'rgba(170,150,140,.55)' : n[2] === 1 ? 'rgba(150,132,124,.45)' : 'rgba(120,104,98,.4)'; ctx.fill(); }
      }
    }
    function medir() {
      const r = palco.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      W = Math.round(r.width); H = Math.round(r.height); if (!W || !H) return;
      cv.width = W * dpr; cv.height = H * dpr; if (!cam) enquadrar(); desenhar();
    }
    new ResizeObserver(medir).observe(palco);
    cv.addEventListener('wheel', ev => {
      ev.preventDefault();
      const r = cv.getBoundingClientRect(), px = ev.clientX - r.left, py = ev.clientY - r.top, [mx, my] = mundo(px, py);
      cam.s = Math.max(esc0 * 0.6, Math.min(esc0 * 16, cam.s * (ev.deltaY < 0 ? 1.18 : 1 / 1.18)));
      cam.x = mx - (px - W / 2) / cam.s; cam.y = my - (py - H / 2) / cam.s; desenhar();
    }, { passive: false });
    let arr = null;
    cv.addEventListener('pointerdown', ev => { arr = { x: ev.clientX, y: ev.clientY, cx: cam.x, cy: cam.y }; cv.setPointerCapture(ev.pointerId); cv.classList.add('arrastando'); });
    cv.addEventListener('pointerup', () => { arr = null; cv.classList.remove('arrastando'); });
    cv.addEventListener('dblclick', () => { enquadrar(); desenhar(); });
    cv.addEventListener('pointerleave', () => { tip.hidden = true; });
    cv.addEventListener('pointermove', ev => {
      if (arr) { cam.x = arr.cx - (ev.clientX - arr.x) / cam.s; cam.y = arr.cy - (ev.clientY - arr.y) / cam.s; desenhar(); tip.hidden = true; return; }
      const r = cv.getBoundingClientRect(), px = ev.clientX - r.left, py = ev.clientY - r.top;
      let melhor = null, dm = 14 * 14;
      for (const h of todos) { const n = nos[h]; if (n[2] >= 4) continue; const [x, y] = tela(n[0], n[1]), d = (x - px) ** 2 + (y - py) ** 2; if (d < dm) { dm = d; melhor = h; } }
      if (!melhor) { tip.hidden = true; return; }
      const n = nos[melhor];
      const icT = window.iconeArvore(n[7]);
      tip.innerHTML = `${icT ? `<img class="av-tip-ic" src="${esc(icT.src)}" alt="">` : ''}<b>${esc(n[3])}</b>${n[2] === 2 ? `<em>${tx('pedra')}</em>` : n[2] === 1 ? `<em>${tx('notavel')}</em>` : ''}${n[4].length ? `<small>${n[4].map(esc).join('<br>')}</small>` : ''}<i>${esc(n[5])}${pegos.has(+melhor) ? ' · ' + tx('pego') : ''}</i>`;
      tip.hidden = false;
      const tw = tip.offsetWidth, th = tip.offsetHeight;
      tip.style.left = Math.min(px + 14, W - tw - 6) + 'px'; tip.style.top = Math.min(py + 14, H - th - 6) + 'px';
    });
  };
})();
