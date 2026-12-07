// Guia do controle nos Ajustes: desenho do controle com os botões do atalho acesos em vermelho.
// Os números são os do mapeamento padrão (o mesmo para todos os controles, pela posição do botão).
(function () {
  const ESTILOS = {
    ps5:      { nome: 'PlayStation 5 (DualSense)', mod: 'Create', menu: 'Options', baixo: '✕', dir: '○', esq: '□', cima: '△', lb: 'L1', rb: 'R1', lt: 'L2', rt: 'R2', home: 'PS', simetrico: true },
    xbox:     { nome: 'Xbox Series X|S', mod: 'View', menu: 'Menu', baixo: 'A', dir: 'B', esq: 'X', cima: 'Y', lb: 'LB', rb: 'RB', lt: 'LT', rt: 'RT', home: '⊗', simetrico: false },
    switch:   { nome: 'Switch 2 Pro', mod: '− (Minus)', menu: '+', baixo: 'B', dir: 'A', esq: 'Y', cima: 'X', lb: 'L', rb: 'R', lt: 'ZL', rt: 'ZR', home: '⌂', simetrico: false },
    '8bitdo': { nome: '8BitDo (Pro 2 / Ultimate)', mod: 'Select', menu: 'Start', baixo: 'B', dir: 'A', esq: 'Y', cima: 'X', lb: 'L1', rb: 'R1', lt: 'L2', rt: 'R2', home: '★', simetrico: true },
    generico: { nome: 'Genérico', mod: 'Select', menu: 'Start', baixo: '1', dir: '2', esq: '3', cima: '4', lb: 'L', rb: 'R', lt: 'LT', rt: 'RT', home: '●', simetrico: false }
  };
  // botões do atalho (índices do mapeamento padrão)
  const ATALHOS = [
    { b: 15, chave: 'cAvancar', rot: 'dir' }, { b: 14, chave: 'cVoltar', rot: 'esq' },
    { b: 12, chave: 'cMapa', rot: 'cima' }, { b: 13, chave: 'cHud', rot: 'baixo' },
    { b: 5, chave: 'cPosProx', rot: 'rb' }, { b: 4, chave: 'cPosAnt', rot: 'lb' }, { b: 3, chave: 'cModo', rot: 'faceCima' }
  ];
  const nomeBotao = (e, a) => a.rot === 'faceCima' ? e.cima : a.rot === 'rb' ? e.rb : a.rot === 'lb' ? e.lb : ({ dir: '→', esq: '←', cima: '↑', baixo: '↓' })[a.rot];

  // desenho em contorno neon (vermelho do canal) com legendas puxadas por linhas, como um mapa de botões
  function desenho(e, apertados, t, esc) {
    const NEON = '#FF0037', APAG = '#5A4A46', GELO = '#F2F2F2', TINTA = '#050403', LINHA = '#8A817D';
    const mp = { ...(window.MAPA_PADRAO || {}), ...((window.__cfgControle || {}).mapa || {}) };
    const usa = new Set(Object.values(mp).filter(v => /^b\d+$/.test(v || '')).map(v => +v.slice(1)));
    const tr = i => apertados.has(i) ? GELO : usa.has(i) ? NEON : APAG;           // contorno
    const fd = i => apertados.has(i) ? GELO : '#0B0807';                            // miolo
    const tx = i => apertados.has(i) ? TINTA : usa.has(i) ? GELO : '#8A817D';       // texto
    const X = 190; // desloca o controle para caber as legendas dos lados
    const sim = e.simetrico;
    const dp = sim ? [195 + X, 232] : [255 + X, 292], ls = sim ? [255 + X, 292] : [195 + X, 228];
    const rs = [385 + X, 292], fc = [445 + X, 230];
    const b = (cx, cy, r, i, rot, fs = 12) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fd(i)}" stroke="${tr(i)}" stroke-width="2.5"/>` +
      (rot ? `<text x="${cx}" y="${cy + fs * 0.36}" fill="${tx(i)}" font-size="${fs}" font-weight="700" text-anchor="middle">${esc(rot)}</text>` : '');
    const d = { 12: [dp[0], dp[1] - 25, '▲'], 13: [dp[0], dp[1] + 25, '▼'], 14: [dp[0] - 25, dp[1], '◀'], 15: [dp[0] + 25, dp[1], '▶'] };
    const f = { 3: [fc[0], fc[1] - 25, e.cima], 1: [fc[0] + 25, fc[1], e.dir], 2: [fc[0] - 25, fc[1], e.esq], 0: [fc[0], fc[1] + 25, e.baixo] };
    const mod = [290 + X, 212], menu = [350 + X, 212], home = [320 + X, 186];
    // legenda: texto, ponto do botão, lado
    const leg = (txt, y, alvo, lado, forte) => {
      const xt = lado === 'e' ? 236 : 788, xl = lado === 'e' ? 244 : 780, xm = lado === 'e' ? 262 : 762;
      const cor = forte ? NEON : GELO;
      return `<polyline points="${xl},${y} ${xm},${y} ${alvo[0]},${alvo[1]}" fill="none" stroke="${LINHA}" stroke-width="1.5"/>` +
        `<text x="${xt}" y="${y + 4}" fill="${cor}" font-size="13" font-weight="600" text-anchor="${lado === 'e' ? 'end' : 'start'}">${esc(txt)}</text>`;
    };
    const ponta = (i, lado) => { const p = d[i] || f[i]; return [p[0] + (lado === 'e' ? -13 : 13), p[1]]; };
    return `<svg viewBox="0 0 1000 440" class="ctl" style="filter:drop-shadow(0 0 6px rgba(255,0,55,.35))">
      <!-- gatilhos e ombros -->
      <rect x="${188 + X}" y="92" width="58" height="74" rx="26" fill="${fd(6)}" stroke="${tr(6)}" stroke-width="3"/>
      <text x="${217 + X}" y="128" fill="${tx(6)}" font-size="15" font-weight="700" text-anchor="middle">${esc(e.lt)}</text>
      <rect x="${394 + X}" y="92" width="58" height="74" rx="26" fill="${fd(7)}" stroke="${tr(7)}" stroke-width="3"/>
      <text x="${423 + X}" y="128" fill="${tx(7)}" font-size="15" font-weight="700" text-anchor="middle">${esc(e.rt)}</text>
      <!-- corpo -->
      <path d="M${200 + X} 170 Q${320 + X} 152 ${440 + X} 170 Q${502 + X} 178 ${522 + X} 236 L${560 + X} 360 Q${572 + X} 412 ${530 + X} 414 Q${500 + X} 416 ${470 + X} 372 L${442 + X} 334 Q${432 + X} 322 ${414 + X} 322 L${226 + X} 322 Q${208 + X} 322 ${198 + X} 334 L${170 + X} 372 Q${140 + X} 416 ${110 + X} 414 Q${68 + X} 412 ${80 + X} 360 L${118 + X} 236 Q${138 + X} 178 ${200 + X} 170 Z"
        fill="#0B0807" stroke="${NEON}" stroke-width="4" stroke-linejoin="round"/>
      <rect x="${168 + X}" y="152" width="92" height="24" rx="12" transform="rotate(-9 ${214 + X} 164)" fill="${fd(4)}" stroke="${tr(4)}" stroke-width="3"/>
      <text x="${214 + X}" y="169" fill="${tx(4)}" font-size="11" font-weight="700" text-anchor="middle" transform="rotate(-9 ${214 + X} 164)">${esc(e.lb)}</text>
      <rect x="${380 + X}" y="152" width="92" height="24" rx="12" transform="rotate(9 ${426 + X} 164)" fill="${fd(5)}" stroke="${tr(5)}" stroke-width="3"/>
      <text x="${426 + X}" y="169" fill="${tx(5)}" font-size="11" font-weight="700" text-anchor="middle" transform="rotate(9 ${426 + X} 164)">${esc(e.rb)}</text>
      <!-- analógicos -->
      <circle cx="${ls[0]}" cy="${ls[1]}" r="30" fill="#0B0807" stroke="${tr(10)}" stroke-width="2.5"/><circle cx="${ls[0]}" cy="${ls[1]}" r="20" fill="none" stroke="${tr(10)}" stroke-width="2"/>
      <text x="${ls[0]}" y="${ls[1] + 4}" fill="${tx(10)}" font-size="11" font-weight="700" text-anchor="middle">LS</text>
      <circle cx="${rs[0]}" cy="${rs[1]}" r="30" fill="#0B0807" stroke="${tr(11)}" stroke-width="2.5"/><circle cx="${rs[0]}" cy="${rs[1]}" r="20" fill="none" stroke="${tr(11)}" stroke-width="2"/>
      <text x="${rs[0]}" y="${rs[1] + 4}" fill="${tx(11)}" font-size="11" font-weight="700" text-anchor="middle">RS</text>
      <!-- direcional, botões de face e do meio -->
      ${Object.entries(d).map(([i, [x, y, r]]) => b(x, y, 12, +i, r, 9)).join('')}
      ${Object.entries(f).map(([i, [x, y, r]]) => b(x, y, 13, +i, r, 12)).join('')}
      ${b(mod[0], mod[1], 11, 8, '')}${b(menu[0], menu[1], 11, 9, '')}${b(home[0], home[1], 9, 16, '')}
      <!-- legendas -->
      <polyline points="${mod[0]},${mod[1] - 12} ${mod[0]},120 ${mod[0] + 30},80" fill="none" stroke="${NEON}" stroke-width="1.5"/>
      <text x="${mod[0] + 34}" y="76" fill="${NEON}" font-size="14" font-weight="700">${esc(t('cSegure').toUpperCase() + ' ' + e.mod)}</text>
      ${leg(t('cPosAnt'), 150, [170 + X, 162], 'e')}
      ${leg(t('cMapa'), dp[1] - 39, ponta(12, 'e'), 'e')}
      ${leg(t('cVoltar'), dp[1] - 13, ponta(14, 'e'), 'e')}
      ${leg(t('cAvancar'), dp[1] + 13, [d[15][0] - 6, d[15][1] + 11], 'e')}
      ${leg(t('cHud'), dp[1] + 39, ponta(13, 'e'), 'e')}
      ${leg(t('cPosProx'), 150, [470 + X, 162], 'd')}
      ${leg(t('cModo'), fc[1] - 25, ponta(3, 'd'), 'd')}
    </svg>`;
  }

  // nome de uma entrada no controle escolhido (pela posição do mapeamento padrão) ou genérico
  const NOMES_B = e => ({ 0: e.baixo, 1: e.dir, 2: e.esq, 3: e.cima, 4: e.lb, 5: e.rb, 6: e.lt, 7: e.rt, 8: e.mod, 9: e.menu, 10: 'LS', 11: 'RS', 12: '↑', 13: '↓', 14: '←', 15: '→', 16: e.home });
  function rotuloEntrada(ent, e, t) {
    if (!ent) return '—';
    const m = /^b(\d+)$/.exec(ent); if (m) { const n = NOMES_B(e)[+m[1]]; return n ? n + ' (' + t('cBotao') + ' ' + m[1] + ')' : t('cBotao') + ' ' + m[1]; }
    const a = /^a(\d+)([+-])$/.exec(ent); if (a) return t('cEixo') + ' ' + a[1] + ' ' + a[2];
    const h = /^a(\d+)=(-?[\d.]+)$/.exec(ent); if (h) return t('cDirecional') + ' ' + h[1] + ' (' + h[2] + ')';
    return ent;
  }
  const ACOES_MAPA = [['mod', 'cModificador'], ['avancar', 'cAvancar'], ['voltar', 'cVoltar'], ['mapa', 'cMapa'], ['hud', 'cHud'], ['posProxima', 'cPosProx'], ['posAnterior', 'cPosAnt'], ['modo', 'cModo']];
  function secaoMapa(E, e, t, esc) {
    const c = E.cfg.controle || {}, mp = { ...(window.MAPA_PADRAO || {}), ...(c.mapa || {}) }, v = E.vivo.controle, cap = window.__capturando;
    const lista = v && v.lista && v.lista.length > 1 ? `<div class="campo"><div>${t('cQual')}<div class="desc">${t('cQualDica')}</div></div><div class="abas-c">${v.lista.map(p =>
      `<button class="aba-c ${(c.padId || v.id) === p.id ? 'on' : ''}" data-pad="${esc(p.id)}">${esc(p.id.split('(')[0].trim().slice(0, 28))}</button>`).join('')}</div></div>` : '';
    // mapeamento automático: pede um botão de cada vez
    const au = window.__auto;
    const PASSOS = [['mod', e.mod], ['mapa', '↑'], ['hud', '↓'], ['voltar', '←'], ['avancar', '→'], ['posProxima', e.rb], ['posAnterior', e.lb], ['modo', e.cima]];
    window.__PASSOS_AUTO = PASSOS.map(p => p[0]);
    const nomeAcao = k => t((ACOES_MAPA.find(x => x[0] === k) || [0, 'cAvancar'])[1]);
    const caixaAuto = au ? `<div class="auto-c"><div class="rot">${t('cAutoTit')} · ${Math.min(au.passo + 1, PASSOS.length)}/${PASSOS.length}</div>
      <div class="auto-pede">${t('cAutoAperte')} <b>${esc(PASSOS[au.passo] ? PASSOS[au.passo][1] : '')}</b></div>
      <div class="desc">${PASSOS[au.passo] ? nomeAcao(PASSOS[au.passo][0]) : ''}</div>
      <div class="auto-barra"><i style="width:${au.passo / PASSOS.length * 100}%"></i></div>
      <button class="btn" id="c-auto-cancelar">${t('cCancelar')}</button></div>` : '';
    const aviso = v && v.padrao === false && !Object.keys(c.mapa || {}).length ? `<p class="aviso-c">${t('cForaPadrao')}</p>` : '';
    const fim = window.__autoFim ? `<p class="ok-c">${t('cAutoPronto', e.mod)}</p>` : '';
    return `<div class="mapa-c">
      <div class="rot">${t('cSeuMapa')}</div><p class="desc">${t('cSeuMapaDica')}</p>
      ${aviso}${caixaAuto}${fim}
      <div class="linha-btn" style="margin:10px 0 4px"><button class="btn prim" id="c-auto" ${au || !v ? 'disabled' : ''}>${t('cAutoBtn')}</button></div>
      ${lista}
      ${ACOES_MAPA.map(([k, n]) => `<div class="campo"><div>${t(n)}${k === 'mod' ? `<div class="desc">${t('cModDica')}</div>` : ''}</div>
        <div class="linha-btn"><kbd class="${cap === k ? 'gravando' : ''}">${cap === k ? t('cAperte') : esc(rotuloEntrada(mp[k], e, t))}</kbd>
        <button class="btn" data-mapear="${k}">${cap === k ? t('cCancelar') : t('cMapear')}</button></div></div>`).join('')}
      <div class="linha-btn" style="margin-top:14px">
        <button class="btn" id="c-padrao">${t('cPadrao')}</button>
        <button class="btn" id="c-calibrar">${t('cCalibrar')}</button>
        <button class="btn" id="c-steam">${t('cSteam')}</button></div>
      <p class="desc" style="margin-top:10px">${t('cSteamDica')}</p></div>`;
  }

  window.guiaControle = function (E, t, esc) {
    window.__cfgControle = E.cfg.controle || {};
    const c = E.cfg.controle || {}, v = E.vivo.controle;
    const auto = v ? v.tipo : 'xbox';
    const estilo = c.estilo && c.estilo !== 'auto' ? c.estilo : auto;
    const e = ESTILOS[estilo] || ESTILOS.generico;
    const apertados = new Set(v ? v.botoes : []);
    const abas = ['auto', 'ps5', 'xbox', 'switch', '8bitdo', 'generico'].map(k =>
      `<button class="aba-c ${(c.estilo || 'auto') === k ? 'on' : ''}" data-estilo="${k}">${k === 'auto' ? t('cAuto') : ESTILOS[k].nome.split(' (')[0]}</button>`).join('');
    return `<div class="secao cartao" id="sec-controle"><h2>${t('cTit')}</h2>
      <div class="campo"><div>${t('cUsar')}<div class="desc">${t('cUsarDica')}</div></div><button class="chave ${c.ativo !== false ? 'on' : ''}" id="c-ativo"></button></div>
      <div class="campo"><div><div>${v ? t('cConectado') : t('cNenhum')}</div><div class="desc">${v ? esc(v.id) : t('cNenhumDica')}</div></div></div>
      <div class="abas-c">${abas}</div>
      <div class="guia-c">${desenho(e, apertados, t, esc)}</div>
      ${secaoMapa(E, e, t, esc)}
      <p class="desc">${t('cDica')}</p></div>`;
  };
})();
