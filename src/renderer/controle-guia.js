// Guia do controle nos Ajustes, no mesmo modelo da Steam:
//  - controles conectados (o que está em uso fica aceso) com o botão ↻ para atualizar sem fechar o app;
//  - desenho do controle com o comando de cada botão (clique num botão do desenho para trocar o comando);
//  - lista de comandos por grupo (Botões, Direcional, Ombros e gatilhos, Centro, Analógicos);
//  - Mapeamento automático = "Definir layout" da Steam: cada botão acende no desenho e você aperta o mesmo.
(function () {
  const ESTILOS = {
    ps5:      { nome: 'PlayStation 5 (DualSense)', mod: 'Create', menu: 'Options', baixo: '✕', dir: '○', esq: '□', cima: '△', lb: 'L1', rb: 'R1', lt: 'L2', rt: 'R2', home: 'PS', simetrico: true },
    xbox:     { nome: 'Xbox Series X|S', mod: 'View', menu: 'Menu', baixo: 'A', dir: 'B', esq: 'X', cima: 'Y', lb: 'LB', rb: 'RB', lt: 'LT', rt: 'RT', home: 'Xbox', simetrico: false },
    switch:   { nome: 'Switch 2 Pro', mod: '− (Minus)', menu: '+', baixo: 'B', dir: 'A', esq: 'Y', cima: 'X', lb: 'L', rb: 'R', lt: 'ZL', rt: 'ZR', home: 'Home', simetrico: false },
    '8bitdo': { nome: '8BitDo (Pro 2 / Ultimate)', mod: 'Select', menu: 'Start', baixo: 'B', dir: 'A', esq: 'Y', cima: 'X', lb: 'L1', rb: 'R1', lt: 'L2', rt: 'R2', home: 'Home', simetrico: true },
    generico: { nome: 'Genérico', mod: 'Select', menu: 'Start', baixo: '1', dir: '2', esq: '3', cima: '4', lb: 'L', rb: 'R', lt: 'LT', rt: 'RT', home: 'Guia', simetrico: false }
  };
  const NOMES_B = e => ({ 0: e.baixo, 1: e.dir, 2: e.esq, 3: e.cima, 4: e.lb, 5: e.rb, 6: e.lt, 7: e.rt, 8: e.mod, 9: e.menu, 10: 'LS', 11: 'RS', 12: '↑', 13: '↓', 14: '←', 15: '→', 16: e.home });
  const ACOES = [['mod', 'cModificador'], ['avancar', 'cAvancar'], ['voltar', 'cVoltar'], ['marcar', 'cMarcar'], ['corridaIniciar', 'cCorIniciar'], ['corridaPausar', 'cCorPausar'], ['corridaParar', 'cCorParar'], ['corridaResetar', 'cCorResetar'], ['mapaIniciar', 'cMapIniciar'], ['mapaPausar', 'cMapPausar'], ['mapaParar', 'cMapParar'], ['mapaZerar', 'cMapZerar'], ['girar', 'cGirar'], ['arvore', 'cArvore'], ['mapa', 'cMapa'], ['hud', 'cHud'], ['posProxima', 'cPosProx'], ['posAnterior', 'cPosAnt'], ['modo', 'cModo']];
  window.__ACOES_CONTROLE = ACOES;
  const GRUPOS = [['cgBotoes', [0, 1, 2, 3]], ['cgDirecional', [12, 13, 14, 15]], ['cgOmbros', [4, 5, 6, 7]], ['cgCentro', [8, 9, 16]], ['cgAnalogicos', [10, 11]]];
  // ordem do "Definir layout" da Steam
  const ORDEM_STEAM = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 16, 10, 11, 12, 13, 14, 15];
  window.__ORDEM_STEAM = ORDEM_STEAM;

  function desenho(e, v, t, esc) {
    const NEON = '#FF0037', APAG = '#5A4A46', GELO = '#F2F2F2', TINTA = '#050403', LINHA = '#8A817D';
    const bt = window.botoesCfg ? window.botoesCfg(window.__cfgControle) : {};
    const apertados = new Set((v && v.slots) || []);
    const ident = window.__ident, alvo = ident ? ORDEM_STEAM[ident.passo] : null, sel = window.__slotSel;
    const usa = new Set(Object.keys(bt).filter(k => bt[k]).map(Number));
    const tr = i => i === alvo || apertados.has(i) ? GELO : (i === sel || usa.has(i)) ? NEON : APAG;
    const fd = i => apertados.has(i) ? GELO : i === alvo ? 'rgba(255,0,55,.55)' : '#0B0807';
    const tx = i => apertados.has(i) ? TINTA : usa.has(i) || i === alvo ? GELO : '#8A817D';
    const cls = i => `class="bt${i === alvo ? ' alvo' : ''}${i === sel ? ' sel' : ''}" data-slot="${i}"`;
    const X = 190, sim = e.simetrico;
    const dp = sim ? [195 + X, 232] : [255 + X, 292], ls = sim ? [255 + X, 292] : [195 + X, 228];
    const rs = [385 + X, 292], fc = [445 + X, 230];
    const b = (cx, cy, r, i, rot, fs = 12) => `<g ${cls(i)}><circle cx="${cx}" cy="${cy}" r="${r}" fill="${fd(i)}" stroke="${tr(i)}" stroke-width="2.5"/>` +
      (rot ? `<text x="${cx}" y="${cy + fs * 0.36}" fill="${tx(i)}" font-size="${fs}" font-weight="700" text-anchor="middle">${esc(rot)}</text>` : '') + '</g>';
    const d = { 12: [dp[0], dp[1] - 25, '▲'], 13: [dp[0], dp[1] + 25, '▼'], 14: [dp[0] - 25, dp[1], '◀'], 15: [dp[0] + 25, dp[1], '▶'] };
    const f = { 3: [fc[0], fc[1] - 25, e.cima], 1: [fc[0] + 25, fc[1], e.dir], 2: [fc[0] - 25, fc[1], e.esq], 0: [fc[0], fc[1] + 25, e.baixo] };
    const mod = [290 + X, 212], menu = [350 + X, 212], home = [320 + X, 186];
    const pos = { ...Object.fromEntries(Object.entries({ ...d, ...f }).map(([i, p]) => [i, [p[0], p[1]]])),
      4: [214 + X, 164], 5: [426 + X, 164], 6: [217 + X, 100], 7: [423 + X, 100], 8: mod, 9: menu, 16: home, 10: ls, 11: rs };
    // legendas (o comando de cada botão), nos dois lados, sem se encostar
    const nomeAcao = a => t((ACOES.find(x => x[0] === a) || [0, a])[1]);
    const legs = Object.keys(bt).map(Number).filter(i => bt[i] && pos[i]);
    const lado = i => pos[i][0] < 320 + X ? 'e' : 'd';
    let svgLeg = '';
    for (const l of ['e', 'd']) {
      const lista = legs.filter(i => lado(i) === l).sort((a, b) => pos[a][1] - pos[b][1]);
      let yAnt = 34;
      for (const i of lista) {
        const y = Math.min(420, Math.max(yAnt + 26, pos[i][1])); yAnt = y;
        const xt = l === 'e' ? 236 : 788, xl = l === 'e' ? 244 : 780, xm = l === 'e' ? 262 : 762;
        const forte = bt[i] === 'mod', txt = forte ? t('cSegure').toUpperCase() + ' (' + t('cModCurto') + ')' : nomeAcao(bt[i]);
        const p = pos[i], r = d[i] || f[i] ? 13 : 0, ponta = [p[0] + (l === 'e' ? -r : r), p[1]];
        svgLeg += `<polyline points="${xl},${y} ${xm},${y} ${ponta[0]},${ponta[1]}" fill="none" stroke="${forte ? NEON : LINHA}" stroke-width="1.5"/>` +
          `<text x="${xt}" y="${y + 4}" fill="${forte ? NEON : GELO}" font-size="13" font-weight="${forte ? 700 : 600}" text-anchor="${l === 'e' ? 'end' : 'start'}">${esc(txt)}</text>`;
      }
    }
    return `<svg viewBox="0 0 1000 440" class="ctl" style="filter:drop-shadow(0 0 6px rgba(255,0,55,.35))">
      <g ${cls(6)}><rect x="${188 + X}" y="92" width="58" height="74" rx="26" fill="${fd(6)}" stroke="${tr(6)}" stroke-width="3"/>
      <text x="${217 + X}" y="128" fill="${tx(6)}" font-size="15" font-weight="700" text-anchor="middle">${esc(e.lt)}</text></g>
      <g ${cls(7)}><rect x="${394 + X}" y="92" width="58" height="74" rx="26" fill="${fd(7)}" stroke="${tr(7)}" stroke-width="3"/>
      <text x="${423 + X}" y="128" fill="${tx(7)}" font-size="15" font-weight="700" text-anchor="middle">${esc(e.rt)}</text></g>
      <path d="M${200 + X} 170 Q${320 + X} 152 ${440 + X} 170 Q${502 + X} 178 ${522 + X} 236 L${560 + X} 360 Q${572 + X} 412 ${530 + X} 414 Q${500 + X} 416 ${470 + X} 372 L${442 + X} 334 Q${432 + X} 322 ${414 + X} 322 L${226 + X} 322 Q${208 + X} 322 ${198 + X} 334 L${170 + X} 372 Q${140 + X} 416 ${110 + X} 414 Q${68 + X} 412 ${80 + X} 360 L${118 + X} 236 Q${138 + X} 178 ${200 + X} 170 Z"
        fill="#0B0807" stroke="${NEON}" stroke-width="4" stroke-linejoin="round"/>
      <g ${cls(4)}><rect x="${168 + X}" y="152" width="92" height="24" rx="12" transform="rotate(-9 ${214 + X} 164)" fill="${fd(4)}" stroke="${tr(4)}" stroke-width="3"/>
      <text x="${214 + X}" y="169" fill="${tx(4)}" font-size="11" font-weight="700" text-anchor="middle" transform="rotate(-9 ${214 + X} 164)">${esc(e.lb)}</text></g>
      <g ${cls(5)}><rect x="${380 + X}" y="152" width="92" height="24" rx="12" transform="rotate(9 ${426 + X} 164)" fill="${fd(5)}" stroke="${tr(5)}" stroke-width="3"/>
      <text x="${426 + X}" y="169" fill="${tx(5)}" font-size="11" font-weight="700" text-anchor="middle" transform="rotate(9 ${426 + X} 164)">${esc(e.rb)}</text></g>
      <g ${cls(10)}><circle cx="${ls[0]}" cy="${ls[1]}" r="30" fill="${fd(10)}" stroke="${tr(10)}" stroke-width="2.5"/><circle cx="${ls[0]}" cy="${ls[1]}" r="20" fill="none" stroke="${tr(10)}" stroke-width="2"/>
      <text x="${ls[0]}" y="${ls[1] + 4}" fill="${tx(10)}" font-size="11" font-weight="700" text-anchor="middle">LS</text></g>
      <g ${cls(11)}><circle cx="${rs[0]}" cy="${rs[1]}" r="30" fill="${fd(11)}" stroke="${tr(11)}" stroke-width="2.5"/><circle cx="${rs[0]}" cy="${rs[1]}" r="20" fill="none" stroke="${tr(11)}" stroke-width="2"/>
      <text x="${rs[0]}" y="${rs[1] + 4}" fill="${tx(11)}" font-size="11" font-weight="700" text-anchor="middle">RS</text></g>
      ${Object.entries(d).map(([i, [x, y, r]]) => b(x, y, 12, +i, r, 9)).join('')}
      ${Object.entries(f).map(([i, [x, y, r]]) => b(x, y, 13, +i, r, 12)).join('')}
      ${b(mod[0], mod[1], 11, 8, '')}${b(menu[0], menu[1], 11, 9, '')}${b(home[0], home[1], 9, 16, '')}
      ${svgLeg}
    </svg>`;
  }

  // controles conectados: a caixinha do que está em uso fica acesa; ↻ atualiza sem fechar o app
  function conectados(E, t, esc) {
    const c = E.cfg.controle || {}, v = E.vivo.controle;
    const lista = v && v.lista ? v.lista : [];
    const caixas = lista.length ? lista.map(p => {
      const on = p.id === v.id, e = ESTILOS[p.tipo] || ESTILOS.generico;
      return `<button class="pad ${on ? 'on' : ''}" data-pad="${esc(p.id)}" title="${esc(p.id)}">
        <span class="pad-luz"></span><b>${esc(e.nome.split(' (')[0])}</b><small>${esc(p.id.split('(')[0].trim().slice(0, 34))}</small>
        <em>${on ? t('cEmUso') : t('cUsarEste')}${p.padrao ? '' : ' · ' + t('cForaPadraoCurto')}</em></button>`;
    }).join('') : `<div class="pad vazio"><b>${t('cNenhum')}</b><small>${t('cNenhumDica')}</small></div>`;
    return `<div class="pads"><div class="pads-topo"><div class="rot">${t('cConectados')}</div>
        <button class="btn ico-btn" id="c-refresh" title="${t('cRefreshDica')}"><span class="ref">↻</span>${t('cRefresh')}</button></div>
      <div class="pads-lista">${caixas}</div><p class="desc">${t('cConexoes')}</p></div>`;
  }

  // comandos por botão, como na Steam
  function comandos(E, e, t, esc) {
    const bt = window.botoesCfg ? window.botoesCfg(E.cfg.controle) : {}, sel = window.__slotSel, NB = NOMES_B(e);
    const temMod = Object.values(bt).includes('mod');
    const opc = slot => `<select class="sel-c" data-botao="${slot}"><option value="">${t('cNada')}</option>${ACOES.map(([k, n]) =>
      `<option value="${k}" ${bt[slot] === k ? 'selected' : ''}>${t(n)}</option>`).join('')}</select>`;
    return `<div class="cmds">${temMod ? '' : `<p class="aviso-c">${t('cSemMod')}</p>`}
      ${GRUPOS.map(([g, slots]) => `<div class="cmd-g"><div class="rot">${t(g)}</div>${slots.map(s =>
        `<div class="cmd ${s === sel ? 'sel' : ''} ${bt[s] ? 'usado' : ''}" data-linha="${s}"><span class="cmd-b">${esc(NB[s])}</span>${opc(s)}</div>`).join('')}</div>`).join('')}</div>`;
  }

  function identificar(e, t, esc) {
    const id = window.__ident; if (!id) return '';
    const NB = NOMES_B(e), alvo = ORDEM_STEAM[id.passo];
    return `<div class="auto-c"><div class="rot">${t('cAutoTit')} · ${id.passo + 1}/${ORDEM_STEAM.length}</div>
      <div class="auto-pede">${t('cAutoAperte')} <b>${esc(NB[alvo])}</b></div>
      <div class="desc">${t('cAutoAceso')}</div>
      <div class="auto-barra"><i style="width:${id.passo / ORDEM_STEAM.length * 100}%"></i></div>
      <div class="linha-btn"><button class="btn" id="c-pular">${t('cPular')}</button><button class="btn" id="c-auto-cancelar">${t('cCancelar')}</button></div></div>`;
  }

  window.nomeBotaoControle = (E, slot) => {
    const c = E.cfg.controle || {}, v = E.vivo.controle;
    const e = ESTILOS[c.estilo && c.estilo !== 'auto' ? c.estilo : v ? v.tipo : 'xbox'] || ESTILOS.generico;
    return NOMES_B(e)[slot];
  };
  window.guiaControle = function (E, t, esc) {
    window.__cfgControle = E.cfg.controle || {};
    const c = E.cfg.controle || {}, v = E.vivo.controle;
    const estilo = c.estilo && c.estilo !== 'auto' ? c.estilo : v ? v.tipo : 'xbox';
    const e = ESTILOS[estilo] || ESTILOS.generico;
    const abas = ['auto', 'ps5', 'xbox', 'switch', '8bitdo', 'generico'].map(k =>
      `<button class="aba-c ${(c.estilo || 'auto') === k ? 'on' : ''} ${k !== 'auto' && v && v.tipo === k ? 'detectado' : ''}" data-estilo="${k}">${k === 'auto' ? t('cAuto') + (v ? ' · ' + ESTILOS[v.tipo].nome.split(' (')[0] : '') : ESTILOS[k].nome.split(' (')[0]}</button>`).join('');
    const aviso = v && !v.padrao && !v.temLayout ? `<p class="aviso-c">${t('cForaPadrao')}</p>` : '';
    const bt = window.botoesCfg(c), modSlot = Object.keys(bt).find(k => bt[k] === 'mod');
    const fim = window.__autoFim ? `<p class="ok-c">${t('cAutoPronto', NOMES_B(e)[modSlot] || e.mod)}</p>` : '';
    return `<div class="secao cartao" id="sec-controle"><h2>${t('cTit')}</h2>
      <div class="campo"><div>${t('cUsar')}<div class="desc">${t('cUsarDica')}</div></div><button class="chave ${c.ativo !== false ? 'on' : ''}" id="c-ativo"></button></div>
      ${conectados(E, t, esc)}
      <div class="abas-c">${abas}</div>
      ${aviso}${fim}
      <div class="guia-c">${desenho(e, v, t, esc)}</div>
      ${identificar(e, t, esc)}
      <p class="desc" style="text-align:center">${t('cDica')}</p>
      <div class="linha-btn" style="margin:14px 0 6px">
        <button class="btn prim" id="c-auto" ${window.__ident || !v ? 'disabled' : ''}>${t('cAutoBtn')}</button>
        <button class="btn" id="c-padrao">${t('cPadrao')}</button>
        <button class="btn" id="c-calibrar">${t('cCalibrar')}</button>
        <button class="btn" id="c-steam">${t('cSteam')}</button></div>
      <p class="desc">${t('cAutoDica')}</p>
      <div class="rot" style="margin-top:16px">${t('cComandos')}</div><p class="desc">${t('cComandosDica')}</p>
      ${comandos(E, e, t, esc)}
      <p class="desc" style="margin-top:10px">${t('cSteamDica')}</p></div>`;
  };
})();
