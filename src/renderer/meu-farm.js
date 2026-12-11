// Meu farm (tela inicial do Intermediário): o ciclo do farm numa tela só, na ordem em que se joga.
//   topo     · o ciclo (1 → 5, a etapa de agora acesa) com o atalho da etapa, e o Jarvimp 3D falando pelo balão
//   1 escolher · o Top 5 do mercado, com "Farmar esta"          2 montar · a estratégia ativa, passo a passo, e a árvore do Atlas
//   3 rodar    · média de 5 mapas, mapas de hoje e mapa atual   4 loot   · o que passou pelo Price Check hoje (com ícone)
//   5 melhorar · o resumo da build do Drop Builder, com avisos
// 1 e 2 andam juntos (lado a lado): "Farmar esta" no Top 5 monta a estratégia do lado. As contas ficam em src/farm.js.
// O Jarvimp é a lanterninha 3D (guia-avatar.js), uma só na tela: a do canto some aqui (body.tela-farm). Ele fala como
// lembrete e nada abre sozinho: Drop Atlas, Pedras-guia e Drop Builder só abrem no clique da pessoa.
(function (raiz) {
  const esc = raiz.esc, t = (...a) => raiz.t(...a);
  const L = () => raiz.L === 'en' ? 'en' : 'pt';
  let mec = null, pedindo = false, iLem = 0, timerLem = 0;   // mec: resposta do Top 5 ({ ranking, guias } ou { erro, guias })
  let atlas = null;                                          // lista das árvores do Atlas (Drop Atlas › Passivas do Atlas)
  let icLoot = null, pedindoIc = false;                      // nome do item (EN ou PT, minúsculo) → ícone do poe.ninja
  let palco = null, avatar = null, falaFixa = 0;             // o Jarvimp: criado uma vez, sai e volta para a tela sem recriar o WebGL
  const mmss = ms => { if (ms == null) return '–'; const s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const hmin = ms => { const m = Math.round((ms || 0) / 60000); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
  const num = v => v == null ? '–' : v >= 1e6 ? (v / 1e6).toFixed(1).replace('.', L() === 'en' ? '.' : ',') + (L() === 'en' ? 'M' : ' mi') : v >= 1e4 ? Math.round(v / 1e3) + (L() === 'en' ? 'k' : ' mil') : Math.round(v).toLocaleString(L() === 'en' ? 'en-US' : 'pt-BR');
  const guia = id => mec && mec.guias && mec.guias.mecanicas && mec.guias.mecanicas[id] && mec.guias.mecanicas[id][L()];
  const nomeMec = id => (guia(id) || {}).nome || id;
  const MOEDA = { divine: ['div', 'div'], exalted: ['ex', 'ex'], chaos: ['caos', 'chaos'] };
  const preco = p => p ? `${String(p.valor).replace('.', L() === 'en' ? '.' : ',')} ${(MOEDA[p.moeda] || [p.moeda, p.moeda])[L() === 'en' ? 1 : 0]}` : '–';
  const CDN = s => !s ? '' : /^https?:/.test(s) ? s : 'https://web.poecdn.com' + s;
  // ícone de cada mecânica: o mesmo da tela Top 5 (assets/mecanicas); sem arte própria, o item mais negociado dela
  const ICO_MEC = { ritual: 'RitualRune.webp', abismo: 'Abyss.webp', breach: 'Breach.webp', delirium: 'DeliriumMirror.webp', essencias: 'Essence.webp' };
  function icoMec(id) {
    const x = mec && mec.ranking && [...(mec.ranking.top || []), ...(mec.ranking.resto || [])].find(y => y.id === id);
    const arq = (x && x.icone) || ICO_MEC[id];
    if (arq) return `<img class="fm-mi" src="../../assets/mecanicas/${esc(arq)}" alt="">`;
    const d = x && (x.destaques || []).find(y => y.icone);
    return d ? `<img class="fm-mi" src="${esc(CDN(d.icone))}" alt="">` : `<span class="fm-mi fm-mi-vazio">${SVG.mapa}</span>`;
  }
  // ícones pequenos dos rótulos (os do menu lateral quando a seção é de uma tela; os outros desenhados aqui)
  const SVG = {
    tempo: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8.5V13l3 2M9.5 2.5h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    hoje: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.5 10h17M8 2.8v4M16 2.8v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M8.5 15l2.4 2.2 4.6-4.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    mapa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 4v13.5M15 6.5V20" stroke="currentColor" stroke-width="2"/></svg>',
    item: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 20 8v8l-8 5.5L4 16V8z" fill="currentColor" opacity=".85"/><path d="M12 2.5V21.5M4 8l16 8M20 8 4 16" stroke="var(--bg,#0B0807)" stroke-width="1" opacity=".5"/></svg>',
    raro: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 20 12 12 21 4 12z" fill="currentColor"/></svg>'
  };
  const icoNav = g => { const s = document.querySelector(`.nav[data-guia="${g}"] .ico-svg`); return s ? s.outerHTML : ''; };
  const rot = (ico, txt) => `<div class="rot fm-rot"><span class="fm-ri">${ico}</span><span>${txt}</span></div>`;
  function pedirTop() {
    if (pedindo || mec) return; pedindo = true;
    raiz.imp.mecanicas(false).then(r => { mec = r || { erro: '—' }; }).catch(e => { mec = { erro: String(e) }; }).finally(() => { pedindo = false; raiz.atualizarFarm(raiz.__E, true); });
  }
  function pedirAtlas() {
    raiz.imp.builder('atlasLista').then(l => { atlas = l && !l.erro && Array.isArray(l.lista) ? l : { lista: [] }; }).catch(() => { atlas = { lista: [] }; }).finally(() => raiz.atualizarFarm(raiz.__E, true));
  }
  // os ícones do loot: os mesmos da Economia (preços do poe.ninja pelo servidor do DropQuest), achados pelo nome
  function pedirIcones() {
    if (icLoot || pedindoIc) return; pedindoIc = true;
    Promise.all([raiz.imp.precos('liga', null), raiz.imp.precos('nomes').catch(() => ({}))]).then(([r, nomes]) => {
      const m = new Map(), cats = (r && r.dados && r.dados.categorias) || {};
      for (const c of Object.values(cats)) for (const it of (c && c.itens) || []) if (it && it.nome && it.icone) {
        const k = String(it.nome).toLowerCase(); if (!m.has(k)) m.set(k, it.icone);
        const pt = nomes && nomes[it.nome]; if (pt && !m.has(String(pt).toLowerCase())) m.set(String(pt).toLowerCase(), it.icone);
      }
      icLoot = m;
    }).catch(() => { icLoot = new Map(); }).finally(() => { pedindoIc = false; raiz.atualizarFarm(raiz.__E, true); });
  }
  const RAR = r => /uni/i.test(r || '') ? 'uni' : /rar|rare/i.test(r || '') ? 'rar' : /m[aá]g|magic/i.test(r || '') ? 'mag' : 'nor';
  function icoLoot(x) {
    const ic = icLoot && icLoot.get(String(x.nome || '').toLowerCase());
    return ic ? `<img class="fm-li" src="${esc(CDN(ic))}" alt="" loading="lazy">` : `<span class="fm-li fm-li-${RAR(x.raridade)}">${SVG.raro}</span>`;
  }
  // ---------- o Jarvimp (lanterninha 3D + balão, o mesmo do Meu próximo passo) ----------
  function criarPalco() {
    palco = document.createElement('div'); palco.className = 'fm-palco';
    palco.innerHTML = `<div class="in-cb fm-cb"><span class="in-ras"><i></i><i></i><i></i></span><div class="in-cb-top"><b>Jarvimp</b><span></span></div><div class="in-sw"><div class="in-bal"><svg class="in-rabo" viewBox="0 0 34 30" aria-hidden="true"><path d="M30 0 C26 14 16 24 0 30 C16 30 28 26 34 18 Z" fill="currentColor"/></svg><span class="in-txt"></span></div></div></div>
      <div class="fm-lant"><canvas aria-label="Jarvimp"></canvas></div>`;
    palco.querySelector('canvas').addEventListener('click', () => { if (avatar) avatar.mudar('comemorar', 1.6, 'acesa'); if (raiz.abrirGuia) raiz.abrirGuia(); });   // clique da pessoa: abre a conversa
  }
  function ligarAvatar() {
    if (avatar || !raiz.LanterninhaAvatar || !palco) return;
    try { avatar = raiz.LanterninhaAvatar.criar(palco.querySelector('canvas')); avatar.mudar('acesa'); } catch { avatar = null; }
  }
  raiz.addEventListener && raiz.addEventListener('lanterninha-pronta', () => { if (palco && palco.isConnected) ligarAvatar(); });
  function dizer(txt) {
    const cb = palco && palco.isConnected && palco.querySelector('.in-cb'); if (!cb) return;
    cb.classList.add('sai');
    setTimeout(() => {
      const w = String(txt).split(' ');
      cb.querySelector('.in-txt').innerHTML = w.map((p, k) => `<span style="animation-delay:${(0.25 + k * 0.05).toFixed(2)}s">${esc(p)}</span>`).join(' ');
      cb.classList.toggle('longo', w.length > 18);
      cb.classList.remove('sai', 'on'); void cb.offsetWidth; cb.classList.add('on');
      if (avatar) avatar.mudar('falar', Math.min(3.2, 0.6 + w.length * 0.08), 'acesa');
    }, cb.classList.contains('on') ? 280 : 0);
  }
  // fala de resposta a um clique: segura o rodízio dos lembretes por um tempo
  const responder = txt => { falaFixa = Date.now(); dizer(txt); };
  // rola até a seção e acende o contorno com um neon rápido
  function destacar(sel) {
    const el = document.querySelector('#farm ' + sel); if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el.classList.remove('fm-neon'); void el.offsetWidth; el.classList.add('fm-neon');
    setTimeout(() => el.classList.remove('fm-neon'), 1700);
  }
  // "Criar estratégia": abre o Drop Atlas › Passivas do Atlas e clica em "+ Nova estratégia" (tudo no clique da pessoa)
  function criarEstrategia() {
    raiz.irGuia('mapas'); if (raiz.irMapas) raiz.irMapas('passivas');
    let n = 0;
    const tenta = () => { const b = document.querySelector('#atlas-passivas [data-da="nova"]'); if (b) { b.click(); return; } if (++n < 40) setTimeout(tenta, 150); };
    setTimeout(tenta, 120);
  }
  raiz.montarFarm = m => {
    if (!palco) criarPalco();
    m.innerHTML = `<section id="farm" data-l="${raiz.L}"><h1>${esc(t('navFarm'))}</h1><p class="sub">${esc(t('fmSub'))}</p>
      <div class="fm-topo"><div class="cartao fm-ciclo"></div><div class="fm-jv"></div></div>
      <div class="fm-g2"><div class="cartao fm-top" id="fm-s1"></div><div class="cartao fm-est" id="fm-s2"></div></div>
      <div class="cartao fm-rodar" id="fm-s3"></div>
      <div class="fm-g2"><div class="cartao fm-loot" id="fm-s4"></div><div class="cartao fm-build" id="fm-s5"></div></div></section>`;
    m.querySelector('.fm-jv').append(palco);
    palco.querySelector('.in-cb-top span').textContent = '· ' + t('inAgora');
    ligarAvatar(); if (avatar) avatar.pausar(false);
    const el = m.querySelector('#farm');
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button, [data-fm-passo]'); if (!b) return;
      if (b.dataset.fmMec) {
        const id = b.dataset.fmMec;
        raiz.imp.farm({ mec: id }).then(() => setTimeout(() => destacar('#fm-s2'), 150));
        return responder(t('fmJvMontou', nomeMec(id)));
      }
      if (b.dataset.fmPasso) { const marcando = !b.classList.contains('fm-feito'); if (marcando) responder(t('fmJvPasso')); return raiz.imp.farm({ marcar: +b.dataset.fmPasso }); }
      if (b.dataset.fmEtapa) return destacar('#fm-s' + b.dataset.fmEtapa);
      if (b.hasAttribute('data-fm-escolher')) { destacar('#fm-s1'); return responder(t('fmJvEscolher')); }
      if (b.hasAttribute('data-fm-criar')) return criarEstrategia();
      if (b.dataset.fmIr === 'passivas' || b.dataset.fmIr === 'waystones') { raiz.irGuia('mapas'); return raiz.irMapas && raiz.irMapas(b.dataset.fmIr); }
      if (b.dataset.fmIr) return raiz.irGuia(b.dataset.fmIr);
      if (b.dataset.fmJv) return raiz.guiaResponder && raiz.guiaResponder(b.dataset.fmJv, b.textContent);
      if (b.hasAttribute('data-fm-calc')) {
        const E = raiz.__E, bd = E && (E.builds || []).find(x => x.id === E.cfg.buildAtiva); if (!bd || !bd.pob) return;
        b.disabled = true; b.textContent = t('fmCalculando');
        raiz.imp.builder('calcular', { codigo: bd.pob }).then(r => { if (r && r.erro) { b.disabled = false; b.textContent = t('fmCalcErro'); } }).catch(() => { b.disabled = false; b.textContent = t('fmCalcErro'); });
      }
    });
    el.addEventListener('keydown', ev => { const li = ev.target.closest('[data-fm-passo]'); if (li && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); li.click(); } });
    if (mec && mec.erro) mec = null;   // sem preços da última vez: tenta de novo ao voltar à tela
    if (icLoot && !icLoot.size) icLoot = null;
    pedirTop(); pedirAtlas(); pedirIcones();
    for (const k in ks) delete ks[k];
    raiz.atualizarFarm(raiz.__E, true);
    clearInterval(timerLem);
    timerLem = setInterval(() => {
      if (!document.getElementById('farm')) { clearInterval(timerLem); if (avatar) avatar.pausar(true); return; }
      if (document.hidden || Date.now() - falaFixa < 12000) return;
      iLem++; raiz.atualizarFarm(raiz.__E, false, true);
    }, 8000);
  };
  const ks = {};
  const mudou = (k, v, f) => { const s = JSON.stringify(v); if (!f && ks[k] === s) return false; ks[k] = s; return true; };
  raiz.atualizarFarm = (E, forcar, lem) => {
    const el = document.getElementById('farm');
    if (!el || !E || !raiz.Farm) { if (avatar && palco && !palco.isConnected) avatar.pausar(true); return; }
    const F = raiz.Farm, en = L() === 'en', est = E.cfg.estrategia, g = est && guia(est.mec), passos = (g && g.passos) || [];
    const feitos = new Set((est && est.feitos) || []), nf = passos.filter((_, i) => feitos.has(i)).length;
    const r = F.resumoMapas(E.mapDevice), loot = E.cfg.loot || [];
    const bd = (E.builds || []).find(x => x.id === E.cfg.buildAtiva), rb = E.cfg.resumoBuild;
    const st = rb && bd && bd.pob && rb.cod === F.hashCodigo(bd.pob) ? rb : null;   // resumo de outra build (ou teste do Drop Builder) não aparece
    const arv = atlas ? (atlas.lista.find(a => a.id === atlas.ativa) || atlas.lista[0] || null) : undefined;
    const top = mec && mec.ranking && Array.isArray(mec.ranking.top) ? mec.ranking.top.slice(0, 5) : null;   // { top, resto, moeda } de src/mecanicas.js
    // ---------- o ciclo: 1 escolher · 2 montar · 3 rodar · 4 loot · 5 melhorar (a primeira etapa que falta fica acesa) ----------
    const feito = [!!est, !!(est && passos.length && nf >= passos.length), r.hojeN > 0, loot.length > 0, !!st];
    const agora = feito.indexOf(false) + 1;
    if (mudou('ciclo', [raiz.L, feito, agora, est, passos.length, !!mec], forcar)) {
      const ICO = ['mecanicas', 'mapas', 'farm', 'economia', 'builder'];
      el.querySelector('.fm-ciclo').innerHTML = `${rot(icoNav('farm'), esc(t('fmCiclo')))}
        <ol class="fm-etapas">${[1, 2, 3, 4, 5].map(n => `<li><button class="fm-et${feito[n - 1] ? ' fm-et-ok' : ''}${n === agora ? ' fm-et-on' : ''}" data-fm-etapa="${n}"><span class="fm-et-n">${feito[n - 1] ? '✓' : n}</span><span class="fm-et-i">${icoNav(ICO[n - 1])}</span><span class="fm-et-t">${esc(t('fmEtapa' + n))}</span></button></li>`).join('')}</ol>
        <p class="fm-et-txt"><b>${esc(t('fmAgoraRot'))}${agora ? ' · ' + agora : ''}</b>${esc(t('fmEtTxt' + agora))}</p>
        <div class="fm-st-linha">${est
          ? `<span>${esc(t('fmAtiva'))} <b>${esc(nomeMec(est.mec))}</b></span><span class="fm-prog"><i style="width:${passos.length ? Math.round(nf / passos.length * 100) : 0}%"></i></span><span class="fm-dim">${esc(t('fmPasso', Math.min(nf + 1, passos.length || 1), passos.length || 1))}</span>
             <span class="fm-bts"><button class="btn prim" data-fm-etapa="2">${esc(t('fmVerPassos'))}</button><button class="btn" data-fm-escolher>${esc(t('fmTrocar'))}</button></span>`
          : `<span>${esc(t('fmSemEst'))}</span><span class="fm-bts"><button class="btn prim" data-fm-escolher>${esc(t('fmEscolher'))}</button><button class="btn" data-fm-criar>${esc(t('fmCriarEst'))}</button></span>`}</div>`;
    }
    // ---------- 1 · escolher no Top 5 ----------
    if (mudou('top', [raiz.L, est && est.mec, !!mec, top && top.map(x => [x.id, Math.round(x.tendencia)])], forcar)) {
      const ids = top ? top.map(x => x.id) : ['ritual', 'abismo', 'breach', 'delirium', 'expedicao'];
      el.querySelector('.fm-top').innerHTML = `<span class="fm-n">1</span>${rot(icoNav('mecanicas'), esc(t('fmTop')))}
        ${!mec ? `<p class="fm-dim">${esc(t('fmCarregando'))}</p>` : ''}${mec && mec.erro ? `<p class="fm-dim">${esc(t('fmSemPrecos'))}</p>` : ''}
        ${mec ? `<ul class="fm-lista fm-mecs">${ids.map((id, i) => { const x = top && top.find(y => y.id === id), td = x ? Math.round(x.tendencia) : null, at = est && est.mec === id;
          return `<li class="${at ? 'fm-li-ativa' : ''}"><span class="fm-pos">${top ? i + 1 : ''}</span>${icoMec(id)}<span class="fm-nome">${esc(nomeMec(id))}</span>${td == null ? '' : `<span class="${td >= 0 ? 'fm-bom' : 'fm-ruim'}">${td >= 0 ? '▲' : '▼'} ${Math.abs(td)}%</span>`}${at ? `<span class="fm-ativa">${esc(t('fmAtivaTag'))}</span>` : `<button class="btn fm-farmar" data-fm-mec="${esc(id)}">${esc(t('fmFarmar'))}</button>`}</li>`; }).join('')}</ul>` : ''}
        <div class="fm-ferr"><button class="btn leve" data-fm-ir="mecanicas">${esc(t('fmVerTop'))}</button></div>`;
    }
    // ---------- 2 · montar a estratégia (passo a passo da mecânica + árvore do Atlas) ----------
    if (mudou('est', [raiz.L, est, !!mec, arv === undefined ? 0 : arv ? arv.id + arv.nome : 1], forcar)) {
      const blocoAtlas = `<div class="fm-arv"><div class="fm-arv-t">${icoNav('mapas')}<b>${esc(t('fmArvAtlas'))}</b>${arv ? `<span class="fm-nome">${esc(arv.nome || '')}</span>` : ''}</div>
          ${arv === undefined ? `<p class="fm-dim">${esc(t('fmCarregando'))}</p>` : arv ? `<div class="fm-ferr"><button class="btn" data-fm-ir="passivas">${esc(t('fmAbrirAtlas'))}</button><button class="btn leve" data-fm-criar>${esc(t('fmCriarEst'))}</button></div>`
            : `<p class="fm-dim">${esc(t('fmArvSem'))}</p><div class="fm-ferr"><button class="btn prim" data-fm-criar>${esc(t('fmCriarEst'))}</button></div>`}</div>`;
      el.querySelector('.fm-est').innerHTML = `<span class="fm-n">2</span>${rot(est ? icoMec(est.mec) : icoNav('mapas'), esc(t('fmMontar')) + (est ? ' · ' + esc(nomeMec(est.mec)) : ''))}
        ${est && g ? `<p class="fm-res">${esc(g.resumo || '')}</p><ul class="fm-passos">${passos.map((p, i) => `<li class="${feitos.has(i) ? 'fm-feito' : ''}${i === passos.findIndex((_, j) => !feitos.has(j)) ? ' fm-agora' : ''}" data-fm-passo="${i}" role="checkbox" aria-checked="${feitos.has(i)}" tabindex="0"><span class="fm-ck"></span><span class="fm-pn">${i + 1}</span><span>${esc(p)}</span></li>`).join('')}</ul>
            ${passos.length && nf >= passos.length ? `<p class="fm-ok">✓ ${esc(t('fmTudoFeito'))}</p>` : ''}`
          : est ? `<p class="fm-dim">${esc(t('fmCarregando'))}</p>`
          : `<p class="fm-res">${esc(t('fmSemEstTxt'))}</p><div class="fm-ferr"><button class="btn prim" data-fm-escolher>${esc(t('fmEscolher'))}</button></div>`}
        ${blocoAtlas}
        <div class="fm-ferr fm-ferr-pe"><button class="btn" data-fm-ir="waystones">${esc(t('fmTabuas'))}</button><button class="btn leve" data-fm-jv="regex">${esc(t('fmRegex'))}</button></div>`;
    }
    // ---------- 3 · rodar mapas ----------
    if (mudou('rodar', [raiz.L, r.media5, r.difAnt, r.n5, r.hojeN, Math.round(r.hojeMs / 6e4), r.atual && [r.atual.nome, Math.round((r.atual.tempo || 0) / 1000)]], forcar)) {
      el.querySelector('.fm-rodar').innerHTML = `<span class="fm-n">3</span>${rot(icoNav('farm'), esc(t('fmRodar')))}
        <div class="fm-g3">
          <div class="fm-st"><div class="fm-st-r">${SVG.tempo}${esc(t('fmMedia5'))}</div><b>${mmss(r.media5)}</b>${r.difAnt != null ? `<span class="${r.difAnt <= 0 ? 'fm-bom' : 'fm-ruim'}">${r.difAnt <= 0 ? '▼' : '▲'} ${mmss(Math.abs(r.difAnt))}</span>` : `<span class="fm-dim">${esc(t('fmFaltam', Math.max(0, 5 - r.n5)))}</span>`}</div>
          <div class="fm-st"><div class="fm-st-r">${SVG.hoje}${esc(t('fmHoje'))}</div><b>${r.hojeN}</b><span class="fm-dim">${esc(hmin(r.hojeMs))}</span></div>
          <div class="fm-st"><div class="fm-st-r">${SVG.mapa}${esc(t('fmAtual'))}</div><b>${r.atual ? mmss(r.atual.tempo) : '–'}</b><span class="fm-dim">${r.atual ? esc(r.atual.nome + (r.atual.nivel ? ' · T' + r.atual.nivel : '')) : esc(t('fmSemMapa'))}</span></div>
        </div>
        <div class="fm-ferr"><button class="btn leve" data-fm-ir="mapas">${esc(t('fmVerTempos'))}</button></div>`;
    }
    // ---------- 4 · loot checado hoje ----------
    if (mudou('loot', [raiz.L, loot.map(x => [x.nome, x.hora, x.preco && x.preco.valor]), !!icLoot], forcar)) {
      el.querySelector('.fm-loot').innerHTML = `<span class="fm-n">4</span>${rot(icoNav('economia'), esc(t('fmLoot')))}<span class="fm-conta" title="${esc(t('fmChecados'))}">${loot.length}</span>
        ${loot.length ? `<ul class="fm-lista">${loot.slice(0, 6).map(x => `<li>${icoLoot(x)}<span class="fm-nome">${esc(x.nome)}</span><span class="fm-dim">${esc(x.raridade || '')}</span><b>${esc(preco(x.preco))}</b></li>`).join('')}</ul>` : `<p class="fm-dim">${esc(t('fmLootVazio'))}</p>`}
        <p class="fm-nota">${esc(t('fmLootNota'))}</p>`;
    }
    // ---------- 5 · melhorar a build ----------
    if (mudou('build', [raiz.L, st && st.hora, bd && bd.id, !!(bd && bd.pob)], forcar)) {
      const av = F.avisosBuild(st);
      el.querySelector('.fm-build').innerHTML = `<span class="fm-n">5</span>${rot(icoNav('builder') || icoNav('builds'), esc(t('fmBuild')))}
        ${st ? `<ul class="fm-lista"><li><span class="fm-nome">${esc(t('fmDps'))}</span><b>${esc(num(st.CombinedDPS != null ? st.CombinedDPS : st.TotalDPS))}</b></li><li><span class="fm-nome">${esc(t('fmVida'))}</span><b>${esc(num(st.Life))}</b></li>${st.EnergyShield ? `<li><span class="fm-nome">${esc(t('fmEs'))}</span><b>${esc(num(st.EnergyShield))}</b></li>` : ''}
            ${av.map(a => `<li class="fm-aviso"><span>${esc(a[en ? 'en' : 'pt'])}</span></li>`).join('')}</ul>` : `<p class="fm-dim">${esc(bd && bd.pob ? t('fmBuildCalc') : t('fmBuildSem'))}</p>`}
        <div class="fm-ferr">${bd && bd.pob ? `<button class="btn" data-fm-calc>${esc(t(st ? 'fmRecalcular' : 'fmCalcular'))}</button>` : `<button class="btn" data-fm-ir="builds">${esc(t('fmVerBuilds'))}</button>`}</div>`;
    }
    // ---------- o Jarvimp: lembretes no balão (src/farm.js), em rodízio ----------
    const lm = F.lembretes(r, est && est.mec, top, est && nomeMec(est.mec), arv === undefined ? undefined : !!arv);
    if (lem || mudou('jv', [raiz.L, lm.map(x => x.id)], forcar)) {
      if (!lem && Date.now() - falaFixa < 12000) return;
      const f = lm[iLem % lm.length];
      if (f) dizer(f[en ? 'en' : 'pt']);
    }
  };
})(window);
