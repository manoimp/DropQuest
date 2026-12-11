// Cartões de nível novo: "Modo Intermediário liberado" e "Modo Avançado ativado". Aparecem quando a pessoa sobe de
// nível (sempre no clique dela: Ajustes, "Terminei a campanha" ou a oferta do Jarvimp no Meu próximo passo).
// Os dois têm o mesmo desenho: o Jarvimp (o mesmo avatar 3D do guia) à esquerda dando parabéns pelo balão em duas
// falas, e à direita o que entra no painel (com o ícone de cada menu, o mesmo do menu lateral) e as palavras-chave
// de cada menu. Clicar numa palavra faz o Jarvimp responder no balão do próprio cartão, com o texto do vocabulário dele.
(function (raiz) {
  const esc = raiz.esc, t = (...a) => raiz.t(...a);
  const en = () => raiz.L === 'en';
  // o ícone do menu lateral (o mesmo desenho); Price Check não é menu: lupa desenhada aqui
  const LUPA = '<svg class="ico-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 15l6 6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M10 6.8v6.4M7.6 8.4h3.6a1.3 1.3 0 0 1 0 2.6H8.8a1.3 1.3 0 0 0 0 2.6h3.6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
  const icoNav = g => { if (g === 'preco') return LUPA; const s = document.querySelector(`.nav[data-guia="${g}"] .ico-svg`); return s ? s.outerHTML : ''; };
  const ico = g => `<span class="avc-ico">${icoNav(g)}</span>`;
  // cada nível: menus com as palavras do rodapé, telas que entram, falas e botão principal
  const NIVEIS = {
    avancado: {
      cls: '', rot: 'avcRot', tit: 'avcTit', em: 'avcAtivado', txt: 'avcTxt', lib: 'avcLiberado', pal: 'avcPalavras', sub: 'avcQuieto', fala1: 'avcFala1', fala2: 'avcFala2', ir: ['builder', 'avcIr'],
      menus: [['builder', 'navBuilder'], ['mapas', 'navMapas'], ['craft', 'navCraft'], ['campanha', 'navCampanha'], ['ajustes', 'navAjustes']],
      telas: [['campanha', 'navCampanha'], ['builds', 'navBuilds'], ['mapas', 'navMapas'], ['builder', 'navBuilder', true], ['craft', 'navCraft'], ['mecanicas', 'navMecanicas'], ['economia', 'navEconomia']]
    },
    intermediario: {
      cls: 'nvc-cartao', rot: 'nvcRot', tit: 'nvcTit', em: 'nvcLiberado', txt: 'nvcTxt', lib: 'nvcEntram', pal: 'nvcPalavras', sub: 'nvcQuieto', fala1: 'nvcFala1', fala2: 'nvcFala2', ir: ['farm', 'nvcIr'],
      menus: [['farm', 'navFarm'], ['mapas', 'navMapas'], ['craft', 'navCraft'], ['mecanicas', 'navMecanicas'], ['economia', 'navEconomia']],
      novos: [['farm', 'navFarm', 'nvcFarm'], ['mapas', 'navMapas', 'nvcAtlas'], ['craft', 'navCraft', 'nvcCraft'], ['mecanicas', 'navMecanicas', 'nvcTop'], ['economia', 'navEconomia', 'nvcEco'], ['preco', 'nvcPrecoT', 'nvcPreco']],
      muda: ['nvcM1', 'nvcM2', 'nvcM3']
    }
  };
  let canvas = null, avatar = null, vocab = null;
  function lanterna(host) {
    if (!canvas) { canvas = document.createElement('canvas'); canvas.setAttribute('aria-label', 'Jarvimp'); }
    host.appendChild(canvas);
    if (!avatar && raiz.LanterninhaAvatar) { try { avatar = raiz.LanterninhaAvatar.criar(canvas); } catch { avatar = null; } }
    if (avatar) { avatar.pausar(false); avatar.mudar('comemorar', 2.6, 'acesa'); }
  }
  function abrir(nivel) {
    const N = NIVEIS[nivel]; if (!N) return;
    document.querySelectorAll('.nv-cartao-fundo').forEach(x => x.remove());   // um cartão por vez
    const fundo = document.createElement('div'); fundo.className = 'nv-cartao-fundo';
    const pal = raiz.RodapePalavras ? raiz.RodapePalavras.PALAVRAS : {};
    const entram = N.novos
      ? `<div class="avc-novos">${N.novos.map(([id, k, d], i) => `<div style="animation-delay:${(0.2 + i * 0.06).toFixed(2)}s">${ico(id)}<span><b>${esc(t(k))}</b>${esc(t(d))}</span></div>`).join('')}</div>`
      : `<div class="avc-telas">${N.telas.map(([id, k, novo], i) => `<span style="animation-delay:${(0.2 + i * 0.06).toFixed(2)}s"${novo ? ' class="novo"' : ''} title="${esc(t('glosFaz_' + id))}">${ico(id)}${esc(t(k))}${novo ? `<i>${esc(t('avcNovo'))}</i>` : ''}</span>`).join('')}</div>`;
    fundo.innerHTML = `<div class="nv-cartao avc-cartao ${N.cls}" role="dialog" aria-modal="true" aria-labelledby="avc-tit" data-nivel="${nivel}">
      <div class="avc-esq"><div class="avc-palco"><div class="in-cb avc-cb"><span class="in-ras"><i></i><i></i><i></i></span><div class="in-cb-top"><b>Jarvimp</b><span>· ${esc(t('inAgora'))}</span></div><div class="in-sw"><div class="in-bal"><svg class="in-rabo" viewBox="0 0 34 30" aria-hidden="true"><path d="M30 0 C26 14 16 24 0 30 C16 30 28 26 34 18 Z" fill="currentColor"/></svg><span class="in-txt"></span></div></div></div><div class="avc-lant"></div></div>
        <p class="avc-sub">${esc(t(N.sub))}</p></div>
      <div class="avc-dir"><div class="rot"><span class="los"></span>${esc(t(N.rot))}</div>
        <h2 id="avc-tit">${esc(t(N.tit))}<em>${esc(t(N.em))}</em></h2>
        <p class="avc-txt">${esc(t(N.txt))}</p>
        <div class="rot">${esc(t(N.lib))}</div>
        ${entram}
        ${N.muda ? `<div class="rot">${esc(t('nvcMuda'))}</div><div class="nv-muda">${N.muda.map(k => `<span>${esc(t(k))}</span>`).join('')}</div>` : ''}
        <div class="rot">${esc(t(N.pal))}</div>
        <div class="avc-kw">${N.menus.filter(([id]) => pal[id]).map(([id, k]) => `<div><b>${ico(id)}${esc(t(k))}</b>${pal[id].map(([pt, ing, iid]) => `<button data-avc-id="${esc(iid)}">${esc(en() ? ing : pt)}</button>`).join('')}</div>`).join('')}</div>
        <div class="linha-btn"><button class="btn prim" data-avc="ir">${esc(t(N.ir[1]))}</button><button class="btn" data-avc="fechar">${esc(t('nvcFechar'))}</button></div></div></div>`;
    document.body.appendChild(fundo);
    const cb = fundo.querySelector('.avc-cb');
    // o balão: o mesmo do Meu próximo passo (estoura do rabicho, palavra por palavra, balança)
    let tFala = 0;
    const dizer = txt => {
      cb.classList.add('sai'); clearTimeout(tFala);
      tFala = setTimeout(() => {
        const w = String(txt).split(' ');
        cb.querySelector('.in-txt').innerHTML = w.map((p, k) => `<span style="animation-delay:${(0.25 + k * 0.045).toFixed(2)}s">${esc(p)}</span>`).join(' ');
        cb.classList.toggle('longo', w.length > 22);
        cb.classList.remove('sai', 'on'); void cb.offsetWidth; cb.classList.add('on');
        if (avatar) avatar.mudar('falar', Math.min(3.2, 0.6 + w.length * 0.08), 'acesa');
      }, cb.classList.contains('on') ? 280 : 0);
    };
    lanterna(fundo.querySelector('.avc-lant'));
    if (raiz.LanterninhaAvatar && raiz.LanterninhaAvatar.prenderBalao) raiz.LanterninhaAvatar.prenderBalao(cb, canvas, avatar);   // o balão sai do foguinho
    // introdução breve: parabéns e a dica das palavras, e pronto (depois ele só fala quando chamado)
    dizer(t(N.fala1));
    const tIntro = setTimeout(() => dizer(t(N.fala2)), 6500);
    if (!vocab) raiz.imp.guia('base').then(b => { vocab = b && b.guia; }).catch(() => {});
    const fechar = () => { clearTimeout(tIntro); clearTimeout(tFala); if (avatar) avatar.pausar(true); fundo.remove(); document.removeEventListener('keydown', tecla); };
    const tecla = ev => { if (ev.key === 'Escape') fechar(); };
    document.addEventListener('keydown', tecla);
    fundo.addEventListener('click', ev => {
      if (ev.target === fundo) return fechar();
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.avc === 'fechar') return fechar();
      if (b.dataset.avc === 'ir') { fechar(); return raiz.irGuia(N.ir[0]); }   // clique da pessoa: pode abrir
      if (b.dataset.avcId) {
        clearTimeout(tIntro);
        fundo.querySelectorAll('.avc-kw button.on').forEach(x => x.classList.remove('on')); b.classList.add('on');
        const it = vocab && (vocab.intencoes || []).find(x => x.id === b.dataset.avcId);
        dizer(it ? `"${b.textContent}": ${en() ? it.e : it.p}` : t('avcSemVocab'));
      }
    });
    setTimeout(() => fundo.querySelector('[data-avc="ir"]')?.focus({ preventScroll: true }), 60);   // sem rolar: o título fica à vista
  }
  raiz.cartaoAvancado = () => abrir('avancado');
  raiz.cartaoIntermediario = () => abrir('intermediario');
})(window);
