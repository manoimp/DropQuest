// Cartão "Modo Avançado ativado": aparece quando a pessoa sobe para o Avançado (sempre no clique dela, em Ajustes).
// O Jarvimp (o mesmo avatar 3D do guia) faz uma introdução breve em duas falas e fica quieto; o cartão mostra que
// todas as telas ficam liberadas (o Drop Builder é o que entra de novo) e as palavras-chave de cada menu avançado.
// Clicar numa palavra faz o Jarvimp responder no balão do próprio cartão, com o texto do vocabulário dele.
(function (raiz) {
  const esc = raiz.esc, t = (...a) => raiz.t(...a);
  const en = () => raiz.L === 'en';
  // menus avançados e as palavras deles (as mesmas do rodapé "Pergunte ao Jarvimp")
  const MENUS = [['builder', 'navBuilder'], ['mapas', 'navMapas'], ['craft', 'navCraft'], ['campanha', 'navCampanha'], ['ajustes', 'navAjustes']];
  const TELAS = [['campanha', 'navCampanha'], ['builds', 'navBuilds'], ['mapas', 'navMapas'], ['builder', 'navBuilder', true], ['craft', 'navCraft'], ['mecanicas', 'navMecanicas'], ['economia', 'navEconomia']];
  let canvas = null, avatar = null, vocab = null;
  function lanterna(host) {
    if (!canvas) { canvas = document.createElement('canvas'); canvas.setAttribute('aria-label', 'Jarvimp'); }
    host.appendChild(canvas);
    if (!avatar && raiz.LanterninhaAvatar) { try { avatar = raiz.LanterninhaAvatar.criar(canvas); } catch { avatar = null; } }
    if (avatar) { avatar.pausar(false); avatar.mudar('comemorar', 2.6, 'acesa'); }
  }
  raiz.cartaoAvancado = () => {
    const fundo = document.createElement('div'); fundo.className = 'nv-cartao-fundo';
    const pal = raiz.RodapePalavras ? raiz.RodapePalavras.PALAVRAS : {};
    fundo.innerHTML = `<div class="nv-cartao avc-cartao" role="dialog" aria-modal="true" aria-labelledby="avc-tit">
      <div class="avc-esq"><div class="avc-palco"><div class="in-cb avc-cb"><span class="in-ras"><i></i><i></i><i></i></span><div class="in-cb-top"><b>Jarvimp</b><span>· ${esc(t('inAgora'))}</span></div><div class="in-sw"><div class="in-bal"><svg class="in-rabo" viewBox="0 0 34 30" aria-hidden="true"><path d="M30 0 C26 14 16 24 0 30 C16 30 28 26 34 18 Z" fill="currentColor"/></svg><span class="in-txt"></span></div></div></div><div class="avc-lant"></div></div>
        <p class="avc-sub">${esc(t('avcQuieto'))}</p></div>
      <div class="avc-dir"><div class="rot"><span class="los"></span>${esc(t('avcRot'))}</div>
        <h2 id="avc-tit">${esc(t('avcTit'))}<em>${esc(t('avcAtivado'))}</em></h2>
        <p class="avc-txt">${esc(t('avcTxt'))}</p>
        <div class="rot">${esc(t('avcLiberado'))}</div>
        <div class="avc-telas">${TELAS.map(([id, k, novo], i) => `<span style="animation-delay:${(0.2 + i * 0.06).toFixed(2)}s"${novo ? ' class="novo"' : ''} title="${esc(t('glosFaz_' + id))}">${esc(t(k))}${novo ? `<i>${esc(t('avcNovo'))}</i>` : ''}</span>`).join('')}</div>
        <div class="rot">${esc(t('avcPalavras'))}</div>
        <div class="avc-kw">${MENUS.filter(([id]) => pal[id]).map(([id, k]) => `<div><b>${esc(t(k))}</b>${pal[id].map(([pt, ing, iid]) => `<button data-avc-id="${esc(iid)}">${esc(en() ? ing : pt)}</button>`).join('')}</div>`).join('')}</div>
        <div class="linha-btn"><button class="btn prim" data-avc="ir">${esc(t('avcIr'))}</button><button class="btn" data-avc="fechar">${esc(t('nvcFechar'))}</button></div></div></div>`;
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
    // introdução breve: duas falas e pronto (no Avançado o Jarvimp só fala quando chamado)
    dizer(t('avcFala1'));
    const tIntro = setTimeout(() => dizer(t('avcFala2')), 6500);
    if (!vocab) raiz.imp.guia('base').then(b => { vocab = b && b.guia; }).catch(() => {});
    const fechar = () => { clearTimeout(tIntro); clearTimeout(tFala); if (avatar) avatar.pausar(true); fundo.remove(); document.removeEventListener('keydown', tecla); };
    const tecla = ev => { if (ev.key === 'Escape') fechar(); };
    document.addEventListener('keydown', tecla);
    fundo.addEventListener('click', ev => {
      if (ev.target === fundo) return fechar();
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.avc === 'fechar') return fechar();
      if (b.dataset.avc === 'ir') { fechar(); return raiz.irGuia('builder'); }   // clique da pessoa: pode abrir
      if (b.dataset.avcId) {
        clearTimeout(tIntro);
        fundo.querySelectorAll('.avc-kw button.on').forEach(x => x.classList.remove('on')); b.classList.add('on');
        const it = vocab && (vocab.intencoes || []).find(x => x.id === b.dataset.avcId);
        dizer(it ? `"${b.textContent}": ${en() ? it.e : it.p}` : t('avcSemVocab'));
      }
    });
    setTimeout(() => fundo.querySelector('[data-avc="ir"]')?.focus(), 60);
  };
})(window);
