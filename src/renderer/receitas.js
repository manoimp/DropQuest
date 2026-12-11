// Receitas de craft (Intermediário e Avançado): métodos passo a passo (receitas-dados.js) ao lado do simulador.
// Lista de receitas à esquerda; no meio, os passos (marcar um passo acende o próximo); à direita, quando usar,
// a dica e o Jarvimp. "O que é?" de um passo pergunta ao Jarvimp (glossário do jogo); "Testar no simulador"
// abre o Crafting — sempre no clique da pessoa. Os passos marcados ficam guardados neste PC (localStorage).
(function (raiz) {
  const esc = raiz.esc, t = (...a) => raiz.t(...a);
  const L = () => raiz.L === 'en' ? 'en' : 'pt';
  let atual = null, faixa = null;
  // a faixa que abre primeiro acompanha o nível do jogador (Iniciante → Básico…)
  const FAIXA_DO_NIVEL = { iniciante: 'basico', intermediario: 'intermediario', avancado: 'avancado' };
  const lerFeitos = id => { try { return new Set(JSON.parse(localStorage.getItem('receita:' + id) || '[]')); } catch { return new Set(); } };
  const gravarFeitos = (id, s) => { try { localStorage.setItem('receita:' + id, JSON.stringify([...s])); } catch {} };
  const custo = n => '◆'.repeat(n) + '<span class="rc-apag">' + '◆'.repeat(3 - n) + '</span>';
  function abas() {
    return (raiz.RECEITAS_FAIXAS || []).map(f => `<button class="rc-aba${f === faixa ? ' on' : ''}" data-rc-faixa="${f}" aria-pressed="${f === faixa}">${esc(t('rcFaixa_' + f))}<small>${raiz.RECEITAS.filter(r => r.nivel === f).length}</small></button>`).join('') + (raiz.ReceitasCriadas ? `<button class="rc-aba rc-aba-criadas${faixa === 'criadas' ? ' on' : ''}" data-rc-faixa="criadas" aria-pressed="${faixa === 'criadas'}">${esc(raiz.ReceitasCriadas.aba())}<small>${raiz.ReceitasCriadas.total()}</small></button>` : '');
  }
  function lista() {
    return raiz.RECEITAS.filter(r => r.nivel === faixa).map(r => { const f = lerFeitos(r.id), tot = r.passos.length, n = r.passos.filter((_, i) => f.has(i)).length;
      return `<button class="rc-item${r.id === atual ? ' on' : ''}" data-rc="${esc(r.id)}" aria-pressed="${r.id === atual}"><b>${esc(r[L()])}</b><small>${esc(t('rcPassos', tot))} · <span class="rc-custo" title="${esc(t('rcCustoDica'))}">${custo(r.custo)}</span>${n ? ` · ${n}/${tot}` : ''}</small></button>`; }).join('');
  }
  const simTrancado = () => { const E = raiz.__E; return !!(E && raiz.Niveis && !raiz.Niveis.podeVer(E.cfg.nivel, 'craft', E.cfg.telasLiberadas)); };
  function detalhe() {
    const r = raiz.RECEITAS.find(x => x.id === atual); if (!r) return '';
    const f = lerFeitos(r.id), prox = r.passos.findIndex((_, i) => !f.has(i)), l = L();
    return `<div class="rc-meio cartao"><div class="rot"><span class="los"></span>${esc(r[l])} · ${esc(prox < 0 ? t('rcPronto') : t('rcPasso', prox + 1, r.passos.length))}</div>
        <ol class="rc-passos">${r.passos.map((p, i) => `<li class="${f.has(i) ? 'rc-feito' : ''}${i === prox ? ' rc-agora' : ''}"><button class="rc-ck" data-rc-passo="${i}" role="checkbox" aria-checked="${f.has(i)}" aria-label="${esc(t('rcMarcar'))}"></button><span class="rc-n">${i + 1}</span><span class="rc-tx">${esc(p[l])}${p.q ? ` <button class="rc-q" data-rc-q="${esc(p.q)}">${esc(t('rcOque'))}</button>` : ''}</span></li>`).join('')}</ol>
        <p class="rc-nota">${esc(prox < 0 ? t('rcFalaPronto') : t('rcFala'))}${simTrancado() ? ' ' + esc(t('rcLibera')) : ''}</p>
        <div class="linha-btn"><button class="btn prim" data-rc-ir="craft">${esc(t('rcTestar'))}</button>${f.size ? `<button class="btn" data-rc-zerar>${esc(t('rcZerar'))}</button>` : ''}</div></div>
      <div class="rc-dir"><div class="cartao"><div class="rot">${esc(t('rcQuando'))}</div><p>${esc(r.quando[l])}</p></div>
        <div class="cartao"><div class="rot">${esc(t('rcDica'))}</div><p>${esc(r.dica[l])}</p></div></div>`;
  }
  function desenhar(el) { el.querySelector('.rc-abas').innerHTML = abas(); el.classList.toggle('rc-criadas', faixa === 'criadas'); if (faixa === 'criadas' && raiz.ReceitasCriadas) return raiz.ReceitasCriadas.desenhar(el); el.querySelector('.rc-lista').innerHTML = lista(); el.querySelector('.rc-det').innerHTML = detalhe(); }
  raiz.montarReceitas = m => {
    if (!faixa) { const E = raiz.__E, n = E && raiz.Niveis ? raiz.Niveis.normalizar(E.cfg.nivel) : 'avancado'; faixa = FAIXA_DO_NIVEL[n] || 'basico'; }
    if (!atual || !raiz.RECEITAS.some(r => r.id === atual && r.nivel === faixa)) atual = (raiz.RECEITAS.find(r => r.nivel === faixa) || {}).id;
    m.innerHTML = `<section id="receitas" data-l="${raiz.L}"><h1>${esc(t('navReceitas'))}</h1><p class="sub">${esc(t('rcSub'))}</p>
      <div class="rc-abas" role="tablist"></div>
      <div class="rc-corpo"><nav class="rc-lista cartao" aria-label="${esc(t('navReceitas'))}"></nav><div class="rc-det"></div></div></section>`;
    const el = m.querySelector('#receitas'); desenhar(el);
    // aba Criadas: a busca do seletor de itens redesenha enquanto digita
    el.addEventListener('input', ev => { if (faixa === 'criadas' && raiz.ReceitasCriadas) raiz.ReceitasCriadas.digitou(el, ev); });
    el.addEventListener('paste', ev => { if (faixa === 'criadas' && raiz.ReceitasCriadas) raiz.ReceitasCriadas.colou(el, ev); });
    el.addEventListener('keydown', ev => { if (faixa === 'criadas' && raiz.ReceitasCriadas) raiz.ReceitasCriadas.tecla(el, ev); });
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.rcFaixa) { faixa = b.dataset.rcFaixa; atual = (raiz.RECEITAS.find(r => r.nivel === faixa) || {}).id; return desenhar(el); }
      if (faixa === 'criadas' && raiz.ReceitasCriadas && !b.dataset.rcIr) { raiz.ReceitasCriadas.clique(el, b); return; }
      if (b.dataset.rc) { atual = b.dataset.rc; return desenhar(el); }
      if (b.dataset.rcPasso) { const f = lerFeitos(atual), i = +b.dataset.rcPasso; f.has(i) ? f.delete(i) : f.add(i); gravarFeitos(atual, f); return desenhar(el); }
      if (b.hasAttribute('data-rc-zerar')) { gravarFeitos(atual, new Set()); return desenhar(el); }
      if (b.dataset.rcQ) return raiz.guiaPerguntar && raiz.guiaPerguntar(b.dataset.rcQ);
      if (b.dataset.rcIr) {   // clique da pessoa. Iniciante: o simulador abre pelas Receitas (fica liberado para ele praticar)
        const E = raiz.__E, ok = !E || !raiz.Niveis || raiz.Niveis.podeVer(E.cfg.nivel, b.dataset.rcIr, E.cfg.telasLiberadas);
        return ok ? raiz.irGuia(b.dataset.rcIr) : raiz.liberarTela(b.dataset.rcIr);
      }
    });
  };
})(window);
