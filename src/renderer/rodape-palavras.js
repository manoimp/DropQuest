// Rodapé "Pergunte ao Jarvimp": a faixa padrão no fim de cada tela, com as palavras daquela tela.
// Clicar numa palavra faz o Jarvimp responder (window.guiaResponder), mesmo que a pessoa nunca tenha aberto o guia.
// Nada abre sozinho: a tela só muda se a pessoa clicar em "Me leve lá" na resposta. Cada palavra aponta para um
// assunto do vocabulário do Jarvimp (data/guia.json); scripts/check.js confere que todos existem.
(function (raiz) {
  // tela → [palavra PT, palavra EN, id do assunto no guia.json]
  const PALAVRAS = {
    inicio: [['próximo passo', 'next step', 'campanha'], ['gemas', 'gems', 'gemas-build'], ['quanto vale', 'price check', 'price-check'], ['comparar item', 'compare item', 'comparar-item'], ['árvore de passivas', 'passive tree', 'arvore-hud'], ['HUD', 'HUD', 'hud']],
    farm: [['top 5', 'top 5', 'top5'], ['regex', 'regex', 'regex'], ['Tábuas', 'Tablets', 'tabuas'], ['Genesis Tree', 'Genesis Tree', 'genesis'], ['Mestres', 'Masters', 'mestres'], ['economia', 'economy', 'economia'], ['price check', 'price check', 'price-check'], ['tempo do mapa', 'map time', 'drop-atlas']],
    duvidas: [['importar build', 'import build', 'importar-build'], ['atalhos', 'shortcuts', 'atalhos'], ['é seguro?', 'is it safe?', 'seguranca'], ['ChatGPT', 'ChatGPT', 'guia-ia']],
    campanha: [['próximo passo', 'next step', 'campanha'], ['cronômetro', 'timer', 'cronometro'], ['speedrun', 'speedrun', 'speedrun'], ['marcar gema', 'check gem', 'marcar-gema'], ['HUD', 'HUD', 'hud'], ['o que é o DropQuest', 'what is DropQuest', 'dropquest']],
    builds: [['importar build', 'import build', 'importar-build'], ['gemas', 'gems', 'gemas-build'], ['fase da build', 'build phase', 'fase-build'], ['árvore de passivas', 'passive tree', 'arvore-hud'], ['usar no HUD', 'use on HUD', 'builds']],
    mapas: [['tempo do mapa', 'map time', 'drop-atlas'], ['regex', 'regex', 'regex'], ['Tábuas', 'Tablets', 'tabuas'], ['Genesis Tree', 'Genesis Tree', 'genesis'], ['Mestres do Atlas', 'Atlas masters', 'mestres']],
    builder: [['DPS', 'DPS', 'drop-builder'], ['código do PoB', 'PoB code', 'pob-codigo'], ['levar para o HUD', 'send to HUD', 'builder-hud'], ['itens da build', 'build items', 'builder-itens'], ['comparar item', 'compare item', 'comparar-item'], ['árvore do PoB', 'PoB tree', 'builder-passivas']],
    craft: [['como funciona', 'how it works', 'crafting'], ['trazer item do jogo', 'bring an item', 'clonar'], ['inventário', 'inventory', 'inventario'], ['Abismo', 'Abyss', 'abismo'], ['DPS da arma', 'weapon DPS', 'calc-item']],
    mecanicas: [['o que farmar', 'what to farm', 'top5'], ['economia', 'economy', 'economia'], ['regex', 'regex', 'regex']],
    economia: [['preços', 'prices', 'economia'], ['quanto vale (Ctrl+D)', 'price check (Ctrl+D)', 'price-check'], ['o que farmar', 'what to farm', 'top5']],
    ajustes: [['HUD', 'HUD', 'hud'], ['log do jogo', 'game log', 'log'], ['atalhos', 'shortcuts', 'atalhos'], ['controle', 'controller', 'controle'], ['idioma', 'language', 'idioma'], ['atualizar', 'update', 'atualizar'], ['é seguro?', 'is it safe?', 'seguranca'], ['ChatGPT', 'ChatGPT', 'guia-ia']],
    apoio: [['como apoiar', 'how to support', 'apoio']],
    glossario: [['ChatGPT', 'ChatGPT', 'guia-ia'], ['atalhos', 'shortcuts', 'atalhos'], ['é seguro?', 'is it safe?', 'seguranca']]
  };
  const api = { PALAVRAS };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  raiz.RodapePalavras = api;

  const LANT = '<svg viewBox="0 0 160 200" aria-hidden="true"><rect x="62" y="6" width="36" height="8" fill="#3a2a20"/><rect x="40" y="32" width="80" height="14" fill="#4a3628"/><rect x="34" y="46" width="92" height="8" fill="#2a1e17"/><rect x="40" y="54" width="80" height="98" fill="#ffd36a"/><rect x="48" y="62" width="64" height="82" fill="#ffb347"/><rect x="40" y="54" width="8" height="98" fill="#3a2a20"/><rect x="112" y="54" width="8" height="98" fill="#3a2a20"/><rect x="60" y="82" width="40" height="44" fill="#ff7a2e"/><rect x="66" y="94" width="9" height="11" fill="#050403"/><rect x="85" y="94" width="9" height="11" fill="#050403"/><rect x="34" y="152" width="92" height="10" fill="#2a1e17"/><rect x="44" y="162" width="72" height="12" fill="#4a3628"/></svg>';
  let chave = '';
  // os botões fixos do canto (idioma e redes) ficam por cima da faixa: as palavras param antes deles
  function folga(el) {
    const xs = ['redes', 'idiomas'].map(id => document.getElementById(id)).filter(e => e && e.getClientRects().length).map(e => e.getBoundingClientRect().left);
    if (!xs.length) return;
    const dir = el.getBoundingClientRect().right - Math.min(...xs) + 12;
    el.style.paddingRight = Math.max(16, Math.round(dir)) + 'px';
    const c = el.querySelector('.rp-chips'); if (c) c.classList.toggle('corta', c.scrollWidth > c.clientWidth + 2);   // não coube tudo: some aos poucos (dá para arrastar)
  }
  window.addEventListener('resize', () => { const el = document.getElementById('rodape-palavras'); if (el && !el.hidden) folga(el); });
  // chamado pelo painel a cada desenho: só refaz a faixa quando a tela ou o idioma mudam
  raiz.atualizarRodape = (tela, oculto) => {
    const el = document.getElementById('rodape-palavras'); if (!el) return;
    const lista = !oculto && PALAVRAS[tela];
    if (!lista) { el.hidden = true; chave = ''; return; }
    const k = tela + '|' + raiz.L; el.hidden = false;
    if (k === chave) return folga(el); chave = k;
    const en = raiz.L === 'en';
    el.innerHTML = `<span class="rp-lant">${LANT}</span><span class="rp-t"><b>${raiz.esc(raiz.t('rpTit'))}</b>· ${raiz.esc(raiz.t('rpSub'))}</span>
      <div class="rp-chips">${lista.map(([pt, ing, id]) => `<button data-rp-id="${raiz.esc(id)}">${raiz.esc(en ? ing : pt)}</button>`).join('')}</div>
      ${tela === 'glossario' ? '' : `<button class="rp-glos" data-rp-glos>${raiz.esc(raiz.t('rpGlos'))}</button>`}`;
    folga(el);
  };
  document.addEventListener('click', ev => {
    const b = ev.target.closest('#rodape-palavras button'); if (!b) return;
    if (b.dataset.rpId) { document.querySelectorAll('#rodape-palavras .on').forEach(x => x.classList.remove('on')); b.classList.add('on'); return raiz.guiaResponder && raiz.guiaResponder(b.dataset.rpId, b.textContent); }
    if (b.hasAttribute('data-rp-glos')) return raiz.irGuia('glossario');   // é um clique da pessoa: pode abrir
  });
})(typeof window !== 'undefined' ? window : globalThis);
