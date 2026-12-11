// Rodapé "Pergunte ao Jarvimp": a faixa padrão no fim de cada tela, com as palavras daquela tela.
// Clicar numa palavra faz o Jarvimp responder (window.guiaResponder), mesmo que a pessoa nunca tenha aberto o guia.
// Nada abre sozinho: a tela só muda se a pessoa clicar em "Me leve lá" na resposta. Cada palavra aponta para um
// assunto do vocabulário do Jarvimp (data/guia.json); scripts/check.js confere que todos existem.
(function (raiz) {
  // tela → [palavra PT, palavra EN, id do assunto no guia.json]
  const PALAVRAS = {
    inicio: [['próximo passo', 'next step', 'campanha'], ['fim de jogo', 'endgame', 'fim-de-jogo'], ['aprender a craftar', 'learn to craft', 'receitas'], ['gemas', 'gems', 'gemas-build'], ['quanto vale', 'price check', 'price-check'], ['comparar item', 'compare item', 'comparar-item'], ['árvore de passivas', 'passive tree', 'arvore-hud'], ['HUD', 'HUD', 'hud']],
    farm: [['top 5', 'top 5', 'top5'], ['Pedras-guia', 'Waystones', 'waystones'], ['regex', 'regex', 'regex'], ['Tábuas', 'Tablets', 'tabuas'], ['Genesis Tree', 'Genesis Tree', 'genesis'], ['Mestres', 'Masters', 'mestres'], ['economia', 'economy', 'economia'], ['price check', 'price check', 'price-check'], ['tempo do mapa', 'map time', 'drop-atlas']],
    receitas: [['como funciona', 'how it works', 'crafting'], ['trazer item do jogo', 'bring an item', 'clonar'], ['inventário', 'inventory', 'inventario'], ['Abismo', 'Abyss', 'abismo'], ['preços', 'prices', 'economia']],
    duvidas: [['importar build', 'import build', 'importar-build'], ['atalhos', 'shortcuts', 'atalhos'], ['é seguro?', 'is it safe?', 'seguranca'], ['ChatGPT', 'ChatGPT', 'guia-ia']],
    campanha: [['próximo passo', 'next step', 'campanha'], ['cronômetro', 'timer', 'cronometro'], ['speedrun', 'speedrun', 'speedrun'], ['marcar gema', 'check gem', 'marcar-gema'], ['HUD', 'HUD', 'hud'], ['o que é o DropQuest', 'what is DropQuest', 'dropquest']],
    builds: [['importar build', 'import build', 'importar-build'], ['gemas', 'gems', 'gemas-build'], ['fase da build', 'build phase', 'fase-build'], ['árvore de passivas', 'passive tree', 'arvore-hud'], ['usar no HUD', 'use on HUD', 'builds']],
    mapas: [['tempo do mapa', 'map time', 'drop-atlas'], ['Pedras-guia', 'Waystones', 'waystones'], ['regex', 'regex', 'regex'], ['Tábuas', 'Tablets', 'tabuas'], ['Genesis Tree', 'Genesis Tree', 'genesis'], ['Mestres do Atlas', 'Atlas masters', 'mestres']],
    builder: [['DPS', 'DPS', 'drop-builder'], ['código do PoB', 'PoB code', 'pob-codigo'], ['levar para o HUD', 'send to HUD', 'builder-hud'], ['itens da build', 'build items', 'builder-itens'], ['comparar item', 'compare item', 'comparar-item'], ['árvore do PoB', 'PoB tree', 'builder-passivas']],
    craft: [['como funciona', 'how it works', 'crafting'], ['trazer item do jogo', 'bring an item', 'clonar'], ['inventário', 'inventory', 'inventario'], ['Abismo', 'Abyss', 'abismo'], ['DPS da arma', 'weapon DPS', 'calc-item']],
    mecanicas: [['o que farmar', 'what to farm', 'top5'], ['economia', 'economy', 'economia'], ['regex', 'regex', 'regex']],
    filtro: [['o que é filtro', 'what is a filter', 'filtro'], ['rigidez', 'strictness', 'filtro-rigidez'], ['baixar ou sincronizar', 'download or sync', 'filtro-exportar'], ['atualizar o filtro', 'update the filter', 'filtro-atualizar']],
    economia: [['preços', 'prices', 'economia'], ['quanto vale (Ctrl+D)', 'price check (Ctrl+D)', 'price-check'], ['o que farmar', 'what to farm', 'top5']],
    ajustes: [['HUD', 'HUD', 'hud'], ['log do jogo', 'game log', 'log'], ['atalhos', 'shortcuts', 'atalhos'], ['controle', 'controller', 'controle'], ['idioma', 'language', 'idioma'], ['atualizar', 'update', 'atualizar'], ['banco de dados', 'database', 'banco-dados'], ['é seguro?', 'is it safe?', 'seguranca'], ['ChatGPT', 'ChatGPT', 'guia-ia']],
    apoio: [['como apoiar', 'how to support', 'apoio']],
    parceiros: [['parceiros', 'partners', 'parceiros'], ['como apoiar', 'how to support', 'apoio']],
    glossario: [['ChatGPT', 'ChatGPT', 'guia-ia'], ['atalhos', 'shortcuts', 'atalhos'], ['é seguro?', 'is it safe?', 'seguranca']]
  };
  const api = { PALAVRAS };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  raiz.RodapePalavras = api;

  const LANT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 3h15A2.5 2.5 0 0 1 22 5.5v10a2.5 2.5 0 0 1-2.5 2.5H11l-5.5 4v-4h-1A2.5 2.5 0 0 1 2 15.5v-10A2.5 2.5 0 0 1 4.5 3z" fill="#FF0037"/><path d="M9.6 8.4a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.2.9-1.2 1.7v.3" fill="none" stroke="#0B0807" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="15.2" r="1.2" fill="#0B0807"/></svg>';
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
  raiz.atualizarRodape = (tela, oculto) => {   // ícone de dúvida (o Jarvimp de verdade é a lanterninha 3D do canto)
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
