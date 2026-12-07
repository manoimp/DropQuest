// Mapa com os nomes por cima: cada nome vira um bloco branco com o texto preto (Poppins), no lugar e com as
// quebras de linha de como está escrito no mapa. O bloco é desenhado pela janela (não fica pintado na imagem),
// então nunca encolhe a ponto de ficar ilegível: tem um tamanho mínimo e cresce junto com o mapa.
// O mapa gira de 45° em 45° (e espelha); os nomes continuam sempre em pé.
(function () {
  const escH = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const chave = src => (String(src).split(/[\\/]/).pop() || '').replace(/\.png.*$/i, '');
  window.chaveMapa = chave;

  // m = mapaP(passo, E); cls = classe da imagem/caixa naquela janela
  window.htmlMapa = (m, E, cls) => {
    const k = chave(m.src), info = (E.nomesMapas || {})[k];
    if (!m.contorno || !info) return `<img class="${cls} ${m.pronto ? '' : 'neutro'}" src="${escH(m.src)}" alt="">`;
    const g = (E.cfg.giros || {})[k] || { g: 0, e: false };
    const [W, H] = info.tamanho, th = g.g * Math.PI / 4, c = Math.abs(Math.cos(th)), s = Math.abs(Math.sin(th));
    const bw = W * c + H * s, bh = W * s + H * c;
    // tamanho da letra no mapa: a altura típica de uma linha dos nomes daquele mapa
    const alts = info.nomes.map(n => (n.caixa[3] - n.caixa[1]) / n.texto.split('\n').length).sort((a, b) => a - b);
    const T = Math.round((alts.length ? alts[alts.length >> 1] : 26) * 0.72);
    const espelho = g.e ? -1 : 1;
    const nomes = info.nomes.map(n => {
      const [x0, y0, x1, y1] = n.caixa, cx = (x0 + x1) / 2 / W * 100, cy = (y0 + y1) / 2 / H * 100;
      const linhas = n.texto.split('\n').map(escH).join('<br>');
      // desfaz o giro do mapa no bloco (fica em pé) e centraliza no lugar do nome original
      return `<div class="mv-n ${n.alinhar === 'd' ? 'mv-d' : ''}" style="left:${cx.toFixed(2)}%;top:${cy.toFixed(2)}%;transform:scaleX(${espelho}) rotate(${-g.g * 45}deg) translate(-50%,-50%)">` +
        `${n.selo ? `<b class="mv-s">${escH(n.selo)}</b>` : ''}<span>${linhas}</span></div>`;
    }).join('');
    return `<div class="mapa-vivo ${cls}" data-bw="${bw.toFixed(1)}" data-chave="${escH(k)}" style="aspect-ratio:${bw.toFixed(1)}/${bh.toFixed(1)};--mvT:${T}px">` +
      `<div class="mv-giro" style="width:${(W / bw * 100).toFixed(3)}%;height:${(H / bh * 100).toFixed(3)}%;left:${((1 - W / bw) / 2 * 100).toFixed(3)}%;top:${((1 - H / bh) / 2 * 100).toFixed(3)}%;transform:rotate(${g.g * 45}deg) scaleX(${espelho})">` +
      `<img src="${escH(m.src)}" alt="">${nomes}</div></div>`;
  };

  // escala dos blocos: acompanha a largura em que o mapa está sendo mostrado
  const ro = new ResizeObserver(es => es.forEach(e => e.target.style.setProperty('--mvesc', (e.contentRect.width / +e.target.dataset.bw).toFixed(4))));
  const vigiar = () => document.querySelectorAll('.mapa-vivo').forEach(el => { if (!el.__mv) { el.__mv = 1; ro.observe(el); } });
  window.vigiarMapas = vigiar;
  new MutationObserver(vigiar).observe(document.documentElement, { childList: true, subtree: true });
})();
