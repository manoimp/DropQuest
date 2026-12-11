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
    generico: { get nome() { return window.L === 'en' ? 'Generic' : 'Genérico'; }, mod: 'Select', menu: 'Start', baixo: '1', dir: '2', esq: '3', cima: '4', lb: 'L', rb: 'R', lt: 'LT', rt: 'RT', home: 'Guia', simetrico: false }
  };
  const NOMES_B = e => ({ 0: e.baixo, 1: e.dir, 2: e.esq, 3: e.cima, 4: e.lb, 5: e.rb, 6: e.lt, 7: e.rt, 8: e.mod, 9: e.menu, 10: 'LS', 11: 'RS', 12: '↑', 13: '↓', 14: '←', 15: '→', 16: e.home });
  const ACOES = [['mod', 'cModificador'], ['avancar', 'cAvancar'], ['voltar', 'cVoltar'], ['marcar', 'cMarcar'], ['corridaIniciar', 'cCorIniciar'], ['corridaPausar', 'cCorPausar'], ['corridaParar', 'cCorParar'], ['corridaResetar', 'cCorResetar'], ['mapaIniciar', 'cMapIniciar'], ['mapaPausar', 'cMapPausar'], ['mapaParar', 'cMapParar'], ['mapaZerar', 'cMapZerar'], ['gemas', 'cGemas'], ['gemaProxima', 'cGemaProx'], ['gemaDesfazer', 'cGemaDesf'], ['hud', 'cHud'], ['painel', 'cPainel'], ['posProxima', 'cPosProx'], ['posAnterior', 'cPosAnt'], ['modo', 'cModo']];
  // comandos do price check no controle (telinha "Price Check" dos Ajustes → Mapeamentos)
  const ACOES_PC = [['precoItem', 'cPrecoItem'], ['compararItem', 'cCompararItem'], ['pcBuscar', 'pcBuscar'], ['pcTrade', 'pcTrade'], ['pcEconomia', 'pcEconomia'], ['pcFechar', 'pcFechar']];
  const TODAS = [...ACOES, ...ACOES_PC];
  window.__ACOES_CONTROLE = TODAS;
  window.nomeAcaoControle = (a, t) => t((TODAS.find(x => x[0] === a) || [0, a])[1]);
  const estiloDe = E => { const c = E.cfg.controle || {}, v = E.vivo.controle; return ESTILOS[c.estilo && c.estilo !== 'auto' ? c.estilo : v ? v.tipo : 'xbox'] || ESTILOS.generico; };
  window.nomeBotaoControle = (E, i) => NOMES_B(estiloDe(E))[i] || i;
  const GRUPOS = [['cgBotoes', [0, 1, 2, 3]], ['cgDirecional', [12, 13, 14, 15]], ['cgOmbros', [4, 5, 6, 7]], ['cgCentro', [8, 9, 16]], ['cgAnalogicos', [10, 11]]];
  // ordem do "Definir layout" da Steam
  const ORDEM_STEAM = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 16, 10, 11, 12, 13, 14, 15];
  window.__ORDEM_STEAM = ORDEM_STEAM;

  // Desenho do controle no modelo de "mapa de botões" (referência: diagrama Wardogs): o controle no meio, os comandos em
  // duas colunas (esquerda e direita) numa linha fixa por botão, ligados por linhas com cotovelo; gatilhos no alto e os
  // analógicos embaixo com o ◉ (clique do analógico). Cada linha é clicável como o próprio botão. Botão livre = "—";
  // botão usado na outra telinha (Aplicativo / Price Check) aparece apagado com o nome de lá.
  function desenho(e, v, t, esc) {
    const NEON = '#FF0037', APAG = '#5A4A46', GELO = '#F2F2F2', TINTA = '#050403', LINHA = '#6E6461', CORPO = '#0B0807';
    const bt = window.botoesCfg ? window.botoesCfg(window.__cfgControle) : {};
    const apertados = new Set((v && v.slots) || []);
    const ident = window.__ident, alvo = ident ? ORDEM_STEAM[ident.passo] : null, sel = window.__slotSel;
    const pcAba = window.__mapAba === 'pc', daAba = new Set((pcAba ? ACOES_PC : ACOES).map(x => x[0]).concat('mod'));
    const usa = new Set(Object.keys(bt).filter(k => bt[k] && daAba.has(bt[k])).map(Number));   // aceso = usado nesta telinha
    const tr = i => i === alvo || apertados.has(i) ? GELO : (i === sel || usa.has(i)) ? NEON : APAG;
    const fd = i => apertados.has(i) ? GELO : i === alvo ? 'rgba(255,0,55,.55)' : '#140F0E';
    const tx = i => apertados.has(i) ? TINTA : usa.has(i) || i === alvo ? GELO : '#8A817D';
    const cls = i => `class="bt${i === alvo ? ' alvo' : ''}${i === sel ? ' sel' : ''}" data-slot="${i}"`;
    // nomes curtos do price check (os inteiros não cabem na coluna)
    const CURTO = window.L === 'en' ? { precoItem: 'Price check', compararItem: 'Compare item', pcBuscar: 'Search price', pcTrade: 'Open trade', pcEconomia: 'See in Economy', pcFechar: 'Close window' }
      : { precoItem: 'Price check', compararItem: 'Comparar item', pcBuscar: 'Buscar preço', pcTrade: 'Abrir no trade', pcEconomia: 'Ver na Economia', pcFechar: 'Fechar janelinha' };
    const nomeAcao = a => CURTO[a] || t((TODAS.find(x => x[0] === a) || [0, a])[1]);
    // posições (viewBox 1000 x 470, controle centrado em x = 500). PlayStation e 8BitDo: direcional em cima à esquerda
    // e analógicos embaixo, simétricos; Xbox, Switch e genérico: analógico esquerdo em cima.
    const sim = e.simetrico;
    const dp = sim ? [372, 232] : [428, 300], ls = sim ? [428, 300] : [372, 232], rs = [572, 300], fc = [628, 232];
    const pos = {
      12: [dp[0], dp[1] - 22], 13: [dp[0], dp[1] + 22], 14: [dp[0] - 22, dp[1]], 15: [dp[0] + 22, dp[1]],
      3: [fc[0], fc[1] - 24], 0: [fc[0], fc[1] + 24], 2: [fc[0] - 24, fc[1]], 1: [fc[0] + 24, fc[1]],
      8: [466, 214], 9: [534, 214], 16: [500, 248], 10: ls, 11: rs, 4: [392, 154], 5: [608, 154], 6: [375, 96], 7: [625, 96]
    };
    const raio = { 12: 11, 13: 11, 14: 11, 15: 11, 0: 13, 1: 13, 2: 13, 3: 13, 8: 10, 9: 10, 16: 9, 10: 27, 11: 27, 4: 0, 5: 0, 6: 0, 7: 0 };
    // uma linha fixa por botão em cada coluna (de cima para baixo)
    // PlayStation/8BitDo: direcional em cima e LS embaixo; Xbox/Switch/genérico: LS em cima e o direcional embaixo
    const COL_E = sim ? [[6, 70], [4, 112], [8, 162], [12, 196], [14, 226], [15, 256], [13, 286], [10, 376]]
      : [[6, 70], [4, 112], [8, 162], [10, 226], [12, 292], [14, 318], [15, 344], [13, 370]];
    const COL_D = [[7, 70], [5, 112], [9, 162], [3, 196], [2, 226], [1, 256], [0, 286], [16, 330], [11, 376]];
    const outraNome = a => { const o = (pcAba ? ACOES : ACOES_PC).find(x => x[0] === a); return o ? t('usadoEm', pcAba ? t('abaApp') : t('abaPc'), CURTO[a] || t(o[1])) : ''; };
    const rotulo = i => {
      const a = bt[i];
      if (a === 'mod') return { txt: t('cSegure').toUpperCase() + ' (' + t('cModCurto') + ')', cor: NEON, peso: 700 };
      if (a && daAba.has(a)) return { txt: nomeAcao(a).toUpperCase(), cor: GELO, peso: 700 };
      if (a) return { txt: outraNome(a), cor: '#6E6461', peso: 500 };
      return { txt: '—', cor: '#4A403D', peso: 500 };
    };
    const STICK = { 10: 'LS', 11: 'RS' };
    let linhas = '';
    for (const [lado, col] of [['e', COL_E], ['d', COL_D]]) {
      for (const [i, y] of col) {
        const p = pos[i]; if (!p) continue;
        const r = rotulo(i), ativo = usa.has(i) || bt[i] === 'mod';
        const xt = lado === 'e' ? 248 : 752, x0 = lado === 'e' ? 256 : 744;
        // ponto de chegada: na borda do botão, do lado da coluna; gatilhos e ombros chegam por cima
        let alvoX = p[0] + (lado === 'e' ? -(raio[i] || 0) : (raio[i] || 0)), alvoY = p[1];
        if (i === 6 || i === 7) { alvoX = p[0]; alvoY = 66; }
        if (i === 4 || i === 5) { alvoX = p[0] + (lado === 'e' ? -34 : 34); alvoY = p[1] + 2; }
        const cotov = lado === 'e' ? Math.min(alvoX - 14, 300 + (y % 3) * 0) : Math.max(alvoX + 14, 700);
        const pts = (i === 6 || i === 7) ? `${x0},${y} ${alvoX},${y} ${alvoX},${alvoY}` : `${x0},${y} ${cotov},${y} ${alvoX},${alvoY}`;
        const ico = STICK[i] ? (lado === 'e' ? ' ◉' : '◉ ') : '';
        const txt = lado === 'e' ? r.txt + ico : ico + r.txt;
        linhas += `<g ${cls(i)}><rect class="leg" x="${lado === 'e' ? 20 : 744}" y="${y - 12}" width="236" height="22" fill="transparent"/>` +
          `<polyline points="${pts}" fill="none" stroke="${ativo ? (bt[i] === 'mod' ? NEON : '#8A817D') : LINHA}" stroke-width="1.4" stroke-linejoin="round" opacity="${ativo ? 1 : .55}"/>` +
          `<text x="${xt}" y="${y + 4}" fill="${r.cor}" font-size="12" font-weight="${r.peso}" letter-spacing=".04em" text-anchor="${lado === 'e' ? 'end' : 'start'}">${esc(txt)}</text></g>`;
      }
    }
    // colchete dos analógicos (como na referência): barra vertical ao lado do nome
    for (const [col, x, i] of [[COL_E, 262, 10], [COL_D, 738, 11]]) { const y = (col.find(c => c[0] === i) || [0, 0])[1]; if (y) linhas += `<line x1="${x}" y1="${y - 12}" x2="${x}" y2="${y + 12}" stroke="${LINHA}" stroke-width="1.4"/>`; }
    const b = (cx, cy, r, i, rot, fs = 12) => `<g ${cls(i)}><circle cx="${cx}" cy="${cy}" r="${r}" fill="${fd(i)}" stroke="${tr(i)}" stroke-width="2.5"/>` +
      (rot ? `<text x="${cx}" y="${cy + fs * 0.36}" fill="${tx(i)}" font-size="${fs}" font-weight="700" text-anchor="middle">${esc(rot)}</text>` : '') + '</g>';
    const seta = { 12: '▲', 13: '▼', 14: '◀', 15: '▶' }, face = { 3: e.cima, 1: e.dir, 2: e.esq, 0: e.baixo };
    const gat = (i, x, rot) => `<g ${cls(i)}><path d="M${x - 24} 158 L${x - 24} 92 Q${x - 24} 66 ${x} 66 Q${x + 24} 66 ${x + 24} 92 L${x + 24} 158 Z" fill="${fd(i)}" stroke="${tr(i)}" stroke-width="3"/>` +
      `<text x="${x}" y="138" fill="${tx(i)}" font-size="13" font-weight="700" text-anchor="middle">${esc(rot)}</text></g>`;
    const omb = (i, x, ang, rot) => `<g ${cls(i)}><rect x="${x - 40}" y="${143}" width="80" height="22" rx="11" transform="rotate(${ang} ${x} 154)" fill="${fd(i)}" stroke="${tr(i)}" stroke-width="3"/>` +
      `<text x="${x}" y="158" fill="${tx(i)}" font-size="11" font-weight="700" text-anchor="middle" transform="rotate(${ang} ${x} 154)">${esc(rot)}</text></g>`;
    const stick = (i, c, rot) => `<g ${cls(i)}><circle cx="${c[0]}" cy="${c[1]}" r="27" fill="${fd(i)}" stroke="${tr(i)}" stroke-width="2.5"/><circle cx="${c[0]}" cy="${c[1]}" r="18" fill="none" stroke="${tr(i)}" stroke-width="2"/>` +
      `<text x="${c[0]}" y="${c[1] + 4}" fill="${tx(i)}" font-size="11" font-weight="700" text-anchor="middle">${rot}</text></g>`;
    // viewBox com 150 de folga dos dois lados: as legendas longas (ex.: "Price Check: Ver na Economia") cabem inteiras
    // e o controle fica no centro (x = 500 no meio do desenho)
    return `<svg viewBox="-150 0 1300 470" class="ctl ctl-mapa" style="filter:drop-shadow(0 0 6px rgba(255,0,55,.3))">
      ${gat(6, 375, e.lt)}${gat(7, 625, e.rt)}
      <path d="M338 172 C380 150 620 150 662 172 C700 192 728 290 742 380 C752 446 700 462 672 430 L628 378 C616 364 602 360 588 360 L412 360 C398 360 384 364 372 378 L328 430 C300 462 248 446 258 380 C272 290 300 192 338 172 Z"
        fill="${CORPO}" stroke="${NEON}" stroke-width="4" stroke-linejoin="round"/>
      ${omb(4, 392, -8, e.lb)}${omb(5, 608, 8, e.rb)}
      ${Object.entries(seta).map(([i, r]) => b(pos[i][0], pos[i][1], 11, +i, r, 8)).join('')}
      ${Object.entries(face).map(([i, r]) => b(pos[i][0], pos[i][1], 13, +i, r, 12)).join('')}
      ${b(pos[8][0], pos[8][1], 10, 8, '')}${b(pos[9][0], pos[9][1], 10, 9, '')}${b(pos[16][0], pos[16][1], 9, 16, '')}
      ${stick(10, ls, 'LS')}${stick(11, rs, 'RS')}
      ${linhas}
    </svg>`;
  }

  // controles conectados: a caixinha do que está em uso fica acesa; ↻ atualiza sem fechar o app
  function conectados(E, t, esc) {
    const v = E.vivo.controle;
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
    const pc = window.__mapAba === 'pc', lista = pc ? ACOES_PC : ACOES, outra = pc ? ACOES : ACOES_PC;
    const daOutra = slot => outra.find(x => x[0] === bt[slot]);
    const opc = slot => `<select class="sel-c" data-botao="${slot}"><option value="">${t('cNada')}</option>${daOutra(slot) ? `<option value="${bt[slot]}" selected>${esc(t('usadoEm', pc ? t('abaApp') : t('abaPc'), t(daOutra(slot)[1])))}</option>` : ''}${lista.map(([k, n]) =>
      `<option value="${k}" ${bt[slot] === k ? 'selected' : ''}>${t(n)}</option>`).join('')}</select>`;
    return `<div class="cmds">${temMod ? '' : `<p class="aviso-c">${t('cSemMod')}</p>`}
      ${GRUPOS.map(([g, slots]) => `<div class="cmd-g"><div class="rot">${t(g)}</div>${slots.map(s =>
        `<div class="cmd ${s === sel ? 'sel' : ''} ${bt[s] ? 'usado' : ''} ${daOutra(s) ? 'outra' : ''}" data-linha="${s}"><span class="cmd-b">${esc(NB[s])}</span>${opc(s)}</div>`).join('')}</div>`).join('')}</div>`;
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
    const pc = window.__mapAba === 'pc';
    const abasMap = `<div class="map-abas">${[['app', t('abaApp')], ['pc', t('abaPc')]].map(([k, n]) => `<button class="${(pc ? 'pc' : 'app') === k ? 'on' : ''}" data-map-aba="${k}">${n}</button>`).join('')}</div><p class="desc">${t('ctlAbaDica')}</p>`;
    const aviso2 = window.__mapAvisoOnde === 'controle' && window.__mapAviso ? `<p class="map-aviso">${esc(window.__mapAviso)}</p>` : '';
    return `<div class="secao cartao" id="sec-controle"><h2>${t('uiControle')}</h2>${abasMap}${aviso2}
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
