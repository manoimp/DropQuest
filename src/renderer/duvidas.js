// Tenho uma dúvida (Iniciante e Intermediário): os assuntos que um iniciante costuma perguntar (duvidas-dados.js).
// Clicar num tópico abre a explicação curta ali mesmo; o botão passa para o Jarvimp, que responde no balão do guia.
// Nada abre sozinho: telas do app só abrem pelo "Me leve lá" que a pessoa clicar na resposta do Jarvimp.
(function (raiz) {
  const esc = raiz.esc, t = (...a) => raiz.t(...a);
  const ICO = {
    pp: '<path d="M6 2.5h6v8.3l5.6 2.6c1.8.8 2.9 2.2 2.9 4v1.6H3.5v-2.4L6 13.8z"/><path d="M3.5 20.4h17v1.6h-17z" opacity=".55"/>',
    pers: '<circle cx="12" cy="7.2" r="4.4"/><path d="M3.5 21.5c0-4.7 3.8-7.6 8.5-7.6s8.5 2.9 8.5 7.6z"/>',
    gema: '<path d="M12 1.8 20.8 7v10L12 22.2 3.2 17V7z"/>',
    espada: '<path d="M21.5 2.5v3.6L10.3 17.3l-3.6-3.6L17.9 2.5z"/><path d="M4.2 12.6l7.2 7.2-1.6 1.6-2.3-2.3-3.1 3.1-2.2-2.2 3.1-3.1-2.3-2.3z" opacity=".7"/>',
    moeda: '<circle cx="12" cy="12" r="9.5"/><path d="M12 8.2l3 3.8-3 3.8-3-3.8z" fill="var(--bg,#0B0807)" opacity=".6"/>',
    campanha: '<rect x="4.2" y="2.4" width="1.9" height="19.2" rx=".95"/><path d="M6.9 3.4h12.6l-3.1 4.3 3.1 4.4H6.9z"/>',
    caveira: '<path d="M12 2c5 0 8.5 3.4 8.5 7.8 0 2.6-1.3 4.5-3.2 5.6V19h-2.2v-2h-2v2h-2.2v-2h-2v2H6.7v-3.6C4.8 14.3 3.5 12.4 3.5 9.8 3.5 5.4 7 2 12 2z"/><circle cx="8.6" cy="10" r="2.1" fill="var(--bg,#0B0807)"/><circle cx="15.4" cy="10" r="2.1" fill="var(--bg,#0B0807)"/>',
    tecla: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M5 9h2v2H5zM9 9h2v2H9zM13 9h2v2h-2zM17 9h2v2h-2zM7 14h10v2H7z" fill="var(--bg,#0B0807)" opacity=".7"/>'
  };
  const ico = k => `<svg class="dv-ico" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${ICO[k] || ''}</svg>`;
  let cat = 0, aberto = -1;
  const L = () => raiz.L === 'en' ? 'en' : 'pt';
  function lista() {
    const c = raiz.DUVIDAS[cat]; if (!c) return '';
    return `<div class="dv-cab">${ico(c.ico)}<b>${esc(c[L()])}</b></div>` + c.topicos.map((tp, i) => `
      <div class="dv-top${i === aberto ? ' on' : ''}"><button class="dv-tit" data-dv-top="${i}" aria-expanded="${i === aberto}">${esc(tp[L()])}<span class="dv-seta" aria-hidden="true"></span></button>
      ${i === aberto ? `<div class="dv-txt"><p>${esc(L() === 'en' ? tp.ten : tp.tpt)}</p><button class="btn prim" data-dv-jv="${i}">${esc(tp.id ? t('dvMostra') : t('dvPergunta'))}</button></div>` : ''}</div>`).join('');
  }
  function desenhar(el) {
    el.querySelector('.dv-cats').innerHTML = raiz.DUVIDAS.map((c, i) => `<button class="dv-cat${i === cat ? ' on' : ''}" data-dv-cat="${i}" aria-pressed="${i === cat}">${ico(c.ico)}<span>${esc(c[L()])}</span><small>${c.topicos.length}</small></button>`).join('');
    el.querySelector('.dv-lista').innerHTML = lista();
  }
  raiz.montarDuvidas = m => {
    m.innerHTML = `<section id="duvidas" data-l="${raiz.L}"><h1>${esc(t('navDuvidas'))}</h1><p class="sub">${esc(t('dvSub'))}</p>
      <div class="dv-corpo"><nav class="dv-cats cartao" aria-label="${esc(t('navDuvidas'))}"></nav><div class="dv-lista"></div></div></section>`;
    const el = m.querySelector('#duvidas'); desenhar(el);
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.dvCat) { cat = +b.dataset.dvCat; aberto = -1; return desenhar(el); }
      if (b.dataset.dvTop) { const i = +b.dataset.dvTop; aberto = aberto === i ? -1 : i; return desenhar(el); }
      if (b.dataset.dvJv) {
        const tp = raiz.DUVIDAS[cat].topicos[+b.dataset.dvJv];
        if (tp.id) return raiz.guiaResponder && raiz.guiaResponder(tp.id, tp[L()]);
        return raiz.guiaPerguntar && raiz.guiaPerguntar(L() === 'en' ? tp.en : (tp.q || tp.pt));
      }
    });
  };
})(window);
