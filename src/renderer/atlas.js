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
  // tradução oficial PT-BR (dados do jogo pelo poe2db, chave "pt" de atlas.json/genesis.json, scripts/gerar-atlas-pt.js):
  // em PT o nome sai "Nome PT (Name EN)" e o texto em português; sem tradução no jogo, fica o inglês. Em EN, só o inglês.
  const emPt = () => window.L !== 'en';
  const trNo = (D, h) => (emPt() && D && D.pt && D.pt.nos && D.pt.nos[h]) || null;
  window.atlasNomeNo = (D, h, curto) => { const n = D && D.nos[h]; if (!n) return ''; const t = trNo(D, h); return t && t[0] ? (curto ? t[0] : `${t[0]} (${n[3]})`) : n[3]; };
  window.atlasTextoNo = (D, h) => { const n = D && D.nos[h]; if (!n) return []; const t = trNo(D, h); return t && t[1] ? t[1] : n[4]; };
  window.atlasNomeArv = (D, k, curto) => {
    const ut = !!(D && D.pt && D.pt.uteros), en = ut ? k + ' Womb' : k;   // Genesis Tree: os úteros (Currency Womb…)
    const m = emPt() && D && D.pt && (D.pt.arvores || D.pt.uteros), p = m && m[k];
    return p && p !== en ? (curto ? p : `${p} (${en})`) : en;
  };
  // barra das mecânicas da liga (as árvores do Atlas): ícone, pontos pegos / total; o clique leva a câmera até ela
  const MEC_ICO = { Atlas: 'art/2ditems/maps/endgamemaps/endgamemap1', Breach: 'art/2dart/uiimages/ingame/atlasscreen/atlasiconcontent/atlasiconcontentbreach', Expedition: 'art/2dart/uiimages/ingame/atlasscreen/atlasiconcontent/atlasiconcontentexpedition',
    Delirium: 'art/2dart/uiimages/ingame/atlasscreen/atlasiconcontent/atlasiconcontentdelirium', Ritual: 'art/2dart/uiimages/ingame/atlasscreen/atlasiconcontent/atlasiconcontentritual',
    Abyss: 'art/textures/interface/2d/2dart/uiimages/ingame/worldmap/mapbuttonabysshub', Incursion: 'Art/2DArt/minimap/player/IncursionAtziriActive' };
  const MEC_ORDEM = ['Atlas', 'Breach', 'Expedition', 'Delirium', 'Ritual', 'Abyss', 'Incursion'];
  const contaMec = (D, pegos) => { const c = {}; for (const [h, n] of Object.entries(D.nos)) { if (n[2] >= 3) continue; const k = n[5], o = c[k] || (c[k] = [0, 0]); o[1]++; if (pegos.has(+h)) o[0]++; } return c; };
  const htmlMec = (D, pegos) => { const c = contaMec(D, pegos); return `<div class="av-mec">${MEC_ORDEM.filter(k => c[k]).map(k => `<button class="av-mec-b ${c[k][0] ? 'tem' : ''}" data-av-mec="${k}" title="${esc(window.atlasNomeArv(D, k))}">${MEC_ICO[k] ? `<img src="https://cdn.poe2db.tw/image/${MEC_ICO[k]}.webp" alt="">` : ''}<b>${esc(window.atlasNomeArv(D, k, true))}</b><span>${c[k][0]}/${c[k][1]}</span></button>`).join('')}<button class="av-mec-b av-mec-tudo" data-av-mec="*">${window.L === 'en' ? 'Whole tree' : 'Árvore inteira'}</button></div>`; };
  let A = null, pedindo = null;
  window.carregarAtlas = () => A ? Promise.resolve(A) : (pedindo = pedindo || window.imp.atlas().then(d => (A = d)));
  window.atlasPronto = () => !!A;
  // ---------- regras do planner ----------
  // vizinhos de cada nó, por árvore (Atlas ou Genesis Tree): os dados entram como parâmetro, o padrão é o Atlas
  const VIZ = new WeakMap();
  const vizinhos = (D = A) => {
    let viz = VIZ.get(D); if (viz) return viz; viz = new Map();
    for (const l of D.lig) { const a = +l[0], b = +l[1]; if (!viz.has(a)) viz.set(a, new Set()); if (!viz.has(b)) viz.set(b, new Set()); viz.get(a).add(b); viz.get(b).add(a); }
    VIZ.set(D, viz); return viz;
  };
  const ehRaiz = (h, D = A) => D.nos[h] && D.nos[h][2] >= 4;
  // pode pegar: ainda não pego, não é o início da árvore, e encosta num pego ou num início
  window.atlasPodePegar = (h, pegos, D = A) => { h = +h; if (pegos.has(h) || ehRaiz(h, D) || !D.nos[h]) return false; for (const v of vizinhos(D).get(h) || []) if (pegos.has(v) || ehRaiz(v, D)) return true; return false; };
  // soltar uma passiva: ela sai e tudo o que ficou sem ligação com um início sai junto (como no jogo)
  window.atlasSoltar = (h, ordem, D = A) => {
    const resta = new Set(ordem.map(Number)); resta.delete(+h);
    const ok = new Set(), fila = [];
    for (const x of resta) for (const v of vizinhos(D).get(x) || []) if (ehRaiz(v, D)) { if (!ok.has(x)) { ok.add(x); fila.push(x); } break; }
    while (fila.length) { const x = fila.shift(); for (const v of vizinhos(D).get(x) || []) if (resta.has(v) && !ok.has(v)) { ok.add(v); fila.push(v); } }
    return ordem.map(Number).filter(x => ok.has(x));
  };
  // caminho de evolução: cada notável/pedra angular na ordem em que foi pego, com os pontos gastos até ele
  window.atlasCaminho = ordem => {
    const o = []; let desde = 0, total = 0;
    ordem.forEach((h, i) => { const n = A.nos[h]; if (!n) return; total++; desde++; if (n[2] === 1 || n[2] === 2) { o.push({ h: +h, i: i + 1, pontos: desde, total, nome: n[3], nomePt: window.atlasNomeNo(A, h, true), arvore: n[5], arvoreNome: window.atlasNomeArv(A, n[5], true), icone: n[7], pedra: n[2] === 2, bonus: window.atlasTextoNo(A, h) }); desde = 0; } });
    return o;
  };

  // painel ao lado: pontos por árvore e os notáveis/pedras angulares pegos
  window.htmlAtlas = (v, D = A, nomeArv = k => window.atlasNomeArv(D, k)) => {
    const pegos = new Set(v.nos), por = {};
    for (const h of pegos) { const n = D.nos[h]; if (!n || n[2] >= 4) continue; (por[n[5]] = por[n[5]] || []).push(h); }
    const ordem = Object.keys(D.arvores).filter(k => por[k]);
    return `<div class="av">
      ${D === A ? htmlMec(D, pegos) : ''}<div class="av-palco"><canvas class="av-canvas"></canvas><div class="av-dica">${tx('dica')}</div><div class="av-tip" hidden></div></div>
      <div class="av-lado">
        <div class="av-tot"><b>${ordem.reduce((s, k) => s + por[k].length, 0)}</b> ${tx('pontos')}</div>
        ${v.fora ? `<p class="db-at-fora">◆ ${tx('fora')(v.fora)}</p>` : ''}
        ${ordem.map(k => {
          const g = por[k].filter(h => D.nos[h][2] === 1 || D.nos[h][2] === 2);
          return `<div class="rot" style="margin-top:12px">${esc(nomeArv(k))} <span class="av-q">${por[k].length} ${tx('pontos')}</span></div>
            <div class="av-chips">${g.map(h => `<span class="${D.nos[h][2] === 2 ? 'pedra' : ''}" title="${esc(window.atlasTextoNo(D, h).join(' · '))}">${esc(window.atlasNomeNo(D, h))}</span>`).join('') || tx('nenhum')}</div>`;
        }).join('')}
        
      </div></div>`;
  };

  window.ligarAtlas = (raiz, lista, op = {}) => {
    const D = op.dados || A, cv = raiz.querySelector('.av-canvas'); if (!cv || !D) return;
    const palco = cv.parentElement, tip = palco.querySelector('.av-tip'), ctx = cv.getContext('2d');
    const nos = D.nos, todos = Object.keys(nos); let ordem = lista.map(Number), pegos = new Set(op.ate != null ? ordem.slice(0, op.ate) : ordem), foco = op.foco || null;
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
      for (const l of D.lig) if (!(pegos.has(l[0]) && pegos.has(l[1]))) traco(l, 'rgba(120,104,98,.28)', 1);
      for (const l of D.lig) if (pegos.has(l[0]) && pegos.has(l[1])) traco(l, '#F2F2F2', lg);
      for (const h of todos) {
        const n = nos[h], [x, y] = tela(n[0], n[1]); if (x < -30 || y < -30 || x > W + 30 || y > H + 30) continue;
        if (op.editar && window.atlasPodePegar(h, pegos, D)) { ctx.beginPath(); ctx.arc(x, y, Math.max(5, (RAIO[n[2]] || 12) * cam.s * 1.35), 0, 2 * Math.PI); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,0,55,.55)'; ctx.stroke(); }
        if (op.marcados && op.marcados.includes(+h)) { ctx.save(); ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(x, y, Math.max(7, (RAIO[n[2]] || 12) * cam.s * 1.55), 0, 2 * Math.PI); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(242,242,242,.85)'; ctx.stroke(); ctx.restore(); }
        if (foco && +h === foco) { ctx.beginPath(); ctx.arc(x, y, Math.max(9, (RAIO[n[2]] || 12) * cam.s * 1.7), 0, 2 * Math.PI); ctx.lineWidth = 2.5; ctx.strokeStyle = '#FF0037'; ctx.shadowColor = '#FF0037'; ctx.shadowBlur = 12; ctx.stroke(); ctx.shadowBlur = 0; }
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
    const ro = new ResizeObserver(() => { if (!palco.isConnected) return ro.disconnect(); medir(); }); ro.observe(palco);
    cv.addEventListener('wheel', ev => {
      ev.preventDefault();
      const r = cv.getBoundingClientRect(), px = ev.clientX - r.left, py = ev.clientY - r.top, [mx, my] = mundo(px, py);
      cam.s = Math.max(esc0 * 0.6, Math.min(esc0 * 16, cam.s * (ev.deltaY < 0 ? 1.18 : 1 / 1.18)));
      cam.x = mx - (px - W / 2) / cam.s; cam.y = my - (py - H / 2) / cam.s; desenhar();
    }, { passive: false });
    let arr = null;
    cv.addEventListener('pointerdown', ev => { arr = { x: ev.clientX, y: ev.clientY, cx: cam.x, cy: cam.y }; try { cv.setPointerCapture(ev.pointerId); } catch {} cv.classList.add('arrastando'); });   // caneta/toque sem ponteiro ativo não quebra o arrasto
    const noPerto = (px, py) => { let melhor = null, dm = 16 * 16; for (const h of todos) { const n = nos[h]; if (n[2] >= 4) continue; const [x, y] = tela(n[0], n[1]), d = (x - px) ** 2 + (y - py) ** 2; if (d < dm) { dm = d; melhor = +h; } } return melhor; };
    cv.addEventListener('pointerup', ev => {
      const clique = arr && Math.hypot(ev.clientX - arr.x, ev.clientY - arr.y) < 5; arr = null; cv.classList.remove('arrastando');
      if (!clique || !op.editar) return;
      const r0 = cv.getBoundingClientRect(), h = noPerto(ev.clientX - r0.left, ev.clientY - r0.top); if (h == null) return;
      if (pegos.has(h)) ordem = window.atlasSoltar(h, ordem, D); else if (window.atlasPodePegar(h, pegos, D)) ordem = [...ordem, h]; else return;
      pegos = new Set(ordem); desenhar(); contarMec(); if (op.aoMudar) op.aoMudar(ordem.slice());
    });
    cv.classList.toggle('editando', !!op.editar);
    const irMec = k => {
      const hs = todos.filter(h => k === '*' || nos[h][5] === k); if (!hs.length || !W) return;
      const xs2 = hs.map(h => nos[h][0]), ys2 = hs.map(h => nos[h][1]), c0 = [Math.min(...xs2), Math.min(...ys2), Math.max(...xs2), Math.max(...ys2)];
      if (k === '*') enquadrar(); else cam = { s: Math.min(W / (c0[2] - c0[0] + 500), H / (c0[3] - c0[1] + 500)), x: (c0[0] + c0[2]) / 2, y: (c0[1] + c0[3]) / 2 };
      raiz.querySelectorAll('[data-av-mec]').forEach(b => b.classList.toggle('on', b.dataset.avMec === k)); desenhar();
    };
    const contarMec = () => { if (D !== A) return; const c = contaMec(D, pegos); raiz.querySelectorAll('[data-av-mec]').forEach(b => { const x = c[b.dataset.avMec]; if (!x) return; b.querySelector('span').textContent = x[0] + '/' + x[1]; b.classList.toggle('tem', x[0] > 0); }); };
    raiz.querySelectorAll('[data-av-mec]').forEach(b => b.addEventListener('click', () => irMec(b.dataset.avMec)));
    // controle de fora: mostrar só até o passo N, destacar um nó, trocar a lista
    raiz.atlas = { pos: h => { const n = nos[h]; if (!n || !cam) return null; const [x, y] = tela(n[0], n[1]), r0 = cv.getBoundingClientRect(); return [r0.left + x, r0.top + y]; }, ate: n => { pegos = new Set(n == null ? ordem : ordem.slice(0, n)); desenhar(); contarMec(); }, focar: h => { foco = h; if (h != null && cam) { const n = nos[h]; if (n) { cam.x = n[0]; cam.y = n[1]; cam.s = Math.max(cam.s, esc0 * 3); } } desenhar(); } };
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
      const nPt = window.atlasNomeNo(D, melhor, true), linhasT = window.atlasTextoNo(D, melhor);
      tip.innerHTML = `${icT ? `<img class="av-tip-ic" src="${esc(icT.src)}" alt="">` : ''}<b>${esc(nPt)}${nPt !== n[3] ? ` <span class="av-tip-en">(${esc(n[3])})</span>` : ''}</b>${n[2] === 2 ? `<em>${tx('pedra')}</em>` : n[2] === 1 ? `<em>${tx('notavel')}</em>` : ''}${linhasT.length ? `<small>${linhasT.map(esc).join('<br>')}</small>` : ''}<i>${esc(window.atlasNomeArv(D, n[5], true))}${pegos.has(+melhor) ? ' · ' + tx('pego') : ''}</i>`;
      tip.hidden = false;
      const tw = tip.offsetWidth, th = tip.offsetHeight;
      tip.style.left = Math.min(px + 14, W - tw - 6) + 'px'; tip.style.top = Math.min(py + 14, H - th - 6) + 'px';
    });
  };
})();
