// Meu farm (tela inicial do Intermediário): o ciclo do farm numa tela só.
//   1 escolher · o Top 5 do mercado, com "Farmar esta"        2 montar · a estratégia ativa, passo a passo (guia da mecânica)
//   3 rodar    · média de 5 mapas, mapas de hoje, mapa atual   4 loot   · o que passou pelo Price Check hoje
//   5 melhorar · o resumo da build do Drop Builder, com avisos
// As contas ficam em src/farm.js (testadas). O Jarvimp fala como lembrete e nada abre sozinho: Atlas, Waystones e
// Drop Builder só abrem no clique da pessoa.
(function (raiz) {
  const esc = raiz.esc, t = (...a) => raiz.t(...a);
  const L = () => raiz.L === 'en' ? 'en' : 'pt';
  let mec = null, pedindo = false, iLem = 0, timerLem = 0;   // mec: resposta do Top 5 ({ ranking, guias } ou { erro, guias })
  const mmss = ms => { if (ms == null) return '–'; const s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const hmin = ms => { const m = Math.round((ms || 0) / 60000); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
  const num = v => v == null ? '–' : v >= 1e6 ? (v / 1e6).toFixed(1).replace('.', L() === 'en' ? '.' : ',') + (L() === 'en' ? 'M' : ' mi') : v >= 1e4 ? Math.round(v / 1e3) + (L() === 'en' ? 'k' : ' mil') : Math.round(v).toLocaleString(L() === 'en' ? 'en-US' : 'pt-BR');
  const guia = id => mec && mec.guias && mec.guias.mecanicas && mec.guias.mecanicas[id] && mec.guias.mecanicas[id][L()];
  const nomeMec = id => (guia(id) || {}).nome || id;
  const MOEDA = { divine: ['div', 'div'], exalted: ['ex', 'ex'], chaos: ['caos', 'chaos'] };
  const preco = p => p ? `${String(p.valor).replace('.', L() === 'en' ? '.' : ',')} ${(MOEDA[p.moeda] || [p.moeda, p.moeda])[L() === 'en' ? 1 : 0]}` : '–';
  function pedirTop() {
    if (pedindo || mec) return; pedindo = true;
    raiz.imp.mecanicas(false).then(r => { mec = r || { erro: '—' }; }).catch(e => { mec = { erro: String(e) }; }).finally(() => { pedindo = false; raiz.atualizarFarm(raiz.__E, true); });
  }
  raiz.montarFarm = m => {
    m.innerHTML = `<section id="farm" data-l="${raiz.L}"><h1>${esc(t('navFarm'))}</h1><p class="sub">${esc(t('fmSub'))}</p>
      <div class="fm-faixa cartao"></div>
      <div class="fm-g4"></div>
      <div class="fm-corpo"><div class="fm-esq"><div class="cartao fm-est"></div><div class="cartao fm-jv"></div></div>
        <div class="fm-dir"><div class="cartao fm-top"></div><div class="cartao fm-loot"></div><div class="cartao fm-build"></div></div></div></section>`;
    const el = m.querySelector('#farm');
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button, [data-fm-passo]'); if (!b) return;
      if (b.dataset.fmMec) return raiz.imp.farm({ mec: b.dataset.fmMec });
      if (b.dataset.fmPasso) return raiz.imp.farm({ marcar: +b.dataset.fmPasso });
      if (b.dataset.fmIr === 'passivas' || b.dataset.fmIr === 'waystones') { raiz.irGuia('mapas'); return raiz.irMapas && raiz.irMapas(b.dataset.fmIr); }
      if (b.dataset.fmIr) return raiz.irGuia(b.dataset.fmIr);
      if (b.dataset.fmJv) return raiz.guiaResponder && raiz.guiaResponder(b.dataset.fmJv, b.textContent);
      if (b.hasAttribute('data-fm-trocar')) return el.querySelector('.fm-top').scrollIntoView({ block: 'center', behavior: 'smooth' });
      if (b.hasAttribute('data-fm-calc')) {
        const E = raiz.__E, bd = E && (E.builds || []).find(x => x.id === E.cfg.buildAtiva); if (!bd || !bd.pob) return;
        b.disabled = true; b.textContent = t('fmCalculando');
        raiz.imp.builder('calcular', { codigo: bd.pob }).then(r => { if (r && r.erro) { b.disabled = false; b.textContent = t('fmCalcErro'); } }).catch(() => { b.disabled = false; b.textContent = t('fmCalcErro'); });
      }
    });
    el.addEventListener('keydown', ev => { const li = ev.target.closest('[data-fm-passo]'); if (li && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); li.click(); } });
    if (mec && mec.erro) mec = null;   // sem preços da última vez: tenta de novo ao voltar à tela
    pedirTop();
    raiz.atualizarFarm(raiz.__E, true);
    clearInterval(timerLem);
    timerLem = setInterval(() => { const el2 = document.getElementById('farm'); if (!el2) return clearInterval(timerLem); if (document.hidden) return; iLem++; raiz.atualizarFarm(raiz.__E, false, true); }, 8000);
  };
  const ks = {};
  const mudou = (k, v, f) => { const s = JSON.stringify(v); if (!f && ks[k] === s) return false; ks[k] = s; return true; };
  raiz.atualizarFarm = (E, forcar, lem) => {
    const el = document.getElementById('farm'); if (!el || !E || !raiz.Farm) return;
    const F = raiz.Farm, en = L() === 'en', est = E.cfg.estrategia, g = est && guia(est.mec), passos = (g && g.passos) || [];
    const feitos = new Set((est && est.feitos) || []), nf = passos.filter((_, i) => feitos.has(i)).length;
    if (mudou('faixa', [raiz.L, est, passos.length, !!mec], forcar)) {
      el.querySelector('.fm-faixa').innerHTML = est
        ? `<span class="fm-n">2</span><span>${esc(t('fmAtiva'))} <b>${esc(nomeMec(est.mec))}</b></span><span class="fm-prog"><i style="width:${passos.length ? Math.round(nf / passos.length * 100) : 0}%"></i></span><span class="fm-dim">${esc(t('fmPasso', Math.min(nf + 1, passos.length || 1), passos.length || 1))}</span><button class="btn" data-fm-trocar>${esc(t('fmTrocar'))}</button>`
        : `<span class="fm-n">1</span><span>${esc(t('fmSemEst'))}</span><button class="btn prim" data-fm-trocar>${esc(t('fmEscolher'))}</button>`;
    }
    const r = F.resumoMapas(E.mapDevice), loot = E.cfg.loot || [];
    if (mudou('g4', [raiz.L, r.media5, r.difAnt, r.hojeN, Math.round(r.hojeMs / 6e4), r.atual && Math.round((r.atual.tempo || 0) / 1000), loot.length], forcar)) {
      el.querySelector('.fm-g4').innerHTML = `
        <div class="cartao fm-st"><span class="fm-n">3</span><div class="rot">${esc(t('fmMedia5'))}</div><b>${mmss(r.media5)}</b>${r.difAnt != null ? `<span class="${r.difAnt <= 0 ? 'fm-bom' : 'fm-ruim'}">${r.difAnt <= 0 ? '▼' : '▲'} ${mmss(Math.abs(r.difAnt))}</span>` : `<span class="fm-dim">${esc(t('fmFaltam', Math.max(0, 5 - r.n5)))}</span>`}</div>
        <div class="cartao fm-st"><div class="rot">${esc(t('fmHoje'))}</div><b>${r.hojeN}</b><span class="fm-dim">${esc(hmin(r.hojeMs))}</span></div>
        <div class="cartao fm-st"><div class="rot">${esc(t('fmAtual'))}</div><b>${r.atual ? mmss(r.atual.tempo) : '–'}</b><span class="fm-dim">${r.atual ? esc(r.atual.nome + (r.atual.nivel ? ' · T' + r.atual.nivel : '')) : esc(t('fmSemMapa'))}</span></div>
        <div class="cartao fm-st"><span class="fm-n">4</span><div class="rot">${esc(t('fmChecados'))}</div><b>${loot.length}</b><span class="fm-dim">Ctrl+D</span></div>`;
    }
    if (mudou('est', [raiz.L, est, !!mec], forcar)) {
      el.querySelector('.fm-est').innerHTML = `<span class="fm-n">2</span><div class="rot">${esc(t('fmMontar'))}${est ? ' · ' + esc(nomeMec(est.mec)) : ''}</div>
        ${est && g ? `<p class="fm-res">${esc(g.resumo || '')}</p><ul class="fm-passos">${passos.map((p, i) => `<li class="${feitos.has(i) ? 'feito' : ''}${i === nf && !feitos.has(i) ? ' agora' : ''}" data-fm-passo="${i}" role="checkbox" aria-checked="${feitos.has(i)}" tabindex="0"><span class="fm-ck"></span><span>${esc(p)}</span></li>`).join('')}</ul>`
          : `<p class="fm-dim">${esc(est ? t('fmCarregando') : t('fmSemEst'))}</p>`}
        <div class="fm-ferr"><button class="btn" data-fm-ir="passivas">${esc(t('fmAbrirAtlas'))}</button><button class="btn" data-fm-ir="waystones">${esc(t('fmTabuas'))}</button><button class="btn leve" data-fm-jv="regex">${esc(t('fmRegex'))}</button></div>`;
    }
    const top = mec && mec.ranking && Array.isArray(mec.ranking.top) ? mec.ranking.top.slice(0, 5) : null;   // { top, resto, moeda } de src/mecanicas.js
    if (mudou('top', [raiz.L, est && est.mec, !!mec, top && top.map(x => [x.id, Math.round(x.tendencia)])], forcar)) {
      const ids = top ? top.map(x => x.id) : ['ritual', 'abismo', 'breach', 'delirium', 'expedicao', 'essencias'];
      el.querySelector('.fm-top').innerHTML = `<span class="fm-n">1</span><div class="rot">${esc(t('fmTop'))}</div>
        ${!mec ? `<p class="fm-dim">${esc(t('fmCarregando'))}</p>` : ''}${mec && mec.erro ? `<p class="fm-dim">${esc(t('fmSemPrecos'))}</p>` : ''}
        ${mec ? `<ul class="fm-lista">${ids.map(id => { const x = top && top.find(y => y.id === id), td = x ? Math.round(x.tendencia) : null, at = est && est.mec === id;
          return `<li><span class="fm-nome">${esc(nomeMec(id))}</span>${td == null ? '' : `<span class="${td >= 0 ? 'fm-bom' : 'fm-ruim'}">${td >= 0 ? '▲' : '▼'} ${Math.abs(td)}%</span>`}${at ? `<span class="fm-ativa">${esc(t('fmAtivaTag'))}</span>` : `<button class="fm-lnk" data-fm-mec="${esc(id)}">${esc(t('fmFarmar'))}</button>`}</li>`; }).join('')}</ul>` : ''}
        <button class="btn leve" data-fm-ir="mecanicas">${esc(t('fmVerTop'))}</button>`;
    }
    if (mudou('loot', [raiz.L, loot.map(x => [x.hora, x.preco && x.preco.valor])], forcar)) {
      el.querySelector('.fm-loot').innerHTML = `<span class="fm-n">4</span><div class="rot">${esc(t('fmLoot'))}</div>
        ${loot.length ? `<ul class="fm-lista">${loot.slice(0, 6).map(x => `<li><span class="fm-nome">${esc(x.nome)}</span><span class="fm-dim">${esc(x.raridade || '')}</span><b>${esc(preco(x.preco))}</b></li>`).join('')}</ul>` : `<p class="fm-dim">${esc(t('fmLootVazio'))}</p>`}
        <p class="fm-nota">${esc(t('fmLootNota'))}</p>`;
    }
    const bd = (E.builds || []).find(x => x.id === E.cfg.buildAtiva), rb = E.cfg.resumoBuild;
    const st = rb && bd && bd.pob && rb.cod === F.hashCodigo(bd.pob) ? rb : null;   // resumo de outra build (ou teste do Drop Builder) não aparece
    if (mudou('build', [raiz.L, st && st.hora, bd && bd.id, !!(bd && bd.pob)], forcar)) {
      const av = F.avisosBuild(st);
      el.querySelector('.fm-build').innerHTML = `<span class="fm-n">5</span><div class="rot">${esc(t('fmBuild'))}</div>
        ${st ? `<ul class="fm-lista"><li><span class="fm-nome">${esc(t('fmDps'))}</span><b>${esc(num(st.CombinedDPS != null ? st.CombinedDPS : st.TotalDPS))}</b></li><li><span class="fm-nome">${esc(t('fmVida'))}</span><b>${esc(num(st.Life))}</b></li>${st.EnergyShield ? `<li><span class="fm-nome">${esc(t('fmEs'))}</span><b>${esc(num(st.EnergyShield))}</b></li>` : ''}
            ${av.map(a => `<li class="fm-aviso"><span>${esc(a[en ? 'en' : 'pt'])}</span></li>`).join('')}</ul>` : `<p class="fm-dim">${esc(bd && bd.pob ? t('fmBuildCalc') : t('fmBuildSem'))}</p>`}
        ${bd && bd.pob ? `<button class="btn" data-fm-calc>${esc(t(st ? 'fmRecalcular' : 'fmCalcular'))}</button>` : `<button class="btn" data-fm-ir="builds">${esc(t('fmVerBuilds'))}</button>`}`;
    }
    const lm = F.lembretes(r, est && est.mec, top, est && nomeMec(est.mec));
    if (lem || mudou('jv', [raiz.L, lm.map(x => x.id)], forcar)) {
      const f = lm[iLem % lm.length];
      el.querySelector('.fm-jv').innerHTML = `<span class="fm-lant"><svg viewBox="0 0 160 200" aria-hidden="true"><rect x="62" y="6" width="36" height="8" fill="#3a2a20"/><rect x="40" y="32" width="80" height="14" fill="#4a3628"/><rect x="34" y="46" width="92" height="8" fill="#2a1e17"/><rect x="40" y="54" width="80" height="98" fill="#ffd36a"/><rect x="48" y="62" width="64" height="82" fill="#ffb347"/><rect x="40" y="54" width="8" height="98" fill="#3a2a20"/><rect x="112" y="54" width="8" height="98" fill="#3a2a20"/><rect x="60" y="82" width="40" height="44" fill="#ff7a2e"/><rect x="66" y="94" width="9" height="11" fill="#050403"/><rect x="85" y="94" width="9" height="11" fill="#050403"/><rect x="34" y="152" width="92" height="10" fill="#2a1e17"/><rect x="44" y="162" width="72" height="12" fill="#4a3628"/></svg></span>
        <div class="fm-bal" key="${esc(f.id)}"><b>Jarvimp</b><span>${esc(f[en ? 'en' : 'pt'])}</span></div>`;
    }
  };
})(window);
