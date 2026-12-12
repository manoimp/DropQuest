// Drop Builder › ÁRVORE DE PASSIVAS (CRIAR): o editor de árvore da build aberta, no estilo do Path of Building
// (prévia aprovada pelo Imp em 11/12/2026: previas/editor-arvore). Árvore 1.0 da GGG (data/arvore.json) com a arte do jogo.
//   · fichas de fase: Ato 1 a 6 e Endgame; cada ato começa com a árvore do anterior
//   · clique pega o menor caminho até a passiva; clique numa pega tira ela e o que depender dela; botão direito no
//     "+5 a qualquer atributo" escolhe Força › Destreza › Inteligência; Arma I / Arma II marcam o conjunto de arma
//   · ascendência: lista com o retrato de cada uma e o quadro no layout do jogo (arte redonda + ícones)
//   · só muda com a build em Editar (window.DQB); "Salvar árvore" grava só esta parte; "Salvar tudo" grava tudo
(function () {
  const esc = window.esc;
  const T = {
    pt: { fases: [['a1', 'Ato 1'], ['a2', 'Ato 2'], ['a3', 'Ato 3'], ['a4', 'Ato 4'], ['a5', 'Ato 5'], ['a6', 'Ato 6'], ['eg1', 'Endgame']], pontos: 'pontos', vazio: 'vazio', dicaFase: 'Cada ato começa com a árvore do ato anterior: é só continuar clicando.',
      pontosArv: 'pontos na árvore', maisAto: n => `+${n} neste ato`, forca: 'Força', destreza: 'Destreza', intel: 'Inteligência', livre: n => `+${n} em "qualquer atributo" sem escolha: clique no nó para escolher Força, Destreza ou Inteligência.`, atrTit: 'Escolha o atributo', atrQual: 'Qualquer (sem escolha)', atrTirar: 'Tirar esta passiva', atrDica: 'Clique para escolher Força, Destreza ou Inteligência',
      escolhaAsc: 'Escolha a ascendência', ascMeio: 'As passivas da ascendência ficam no meio da árvore, como no jogo.', ascSkills: 'Habilidades que a ascendência dá', semAsc: c => `${c} ainda não tem ascendência lançada na 1.0.`, asc: 'Ascendência', novos: 'Notáveis novos neste ato', nenhumNovo: 'Nenhum notável novo neste ato ainda.',
      salvarNa: 'Salvar na build', daBuild: n => `Esta árvore é da build ${n}.`, paraMudar: ' Para mudar, clique em ✎ Editar em Minhas builds.', salvarArv: 'Salvar árvore', editarBuild: '✎ Editar build', naoSalva: '● árvore não salva', semBuild: 'Nenhuma build aberta. Crie ou abra uma em Build › Minhas builds.',
      desfazer: '↶ Desfazer', limpar: 'Limpar este ato', todas: 'Todas', arma: n => `Arma ${n === 1 ? 'I' : 'II'}`, busca: 'Buscar passiva (ex.: Crítico, Life)', pega: 'pega', novaAto: 'nova neste ato',
      ajuda: 'Clique: pega o caminho até a passiva · clique numa pega: tira<br>Botão direito no "+5 atributo": Força › Destreza › Inteligência · roda: zoom · arraste: mover',
      pegar: n => `Clique para pegar · ${n} ponto${n > 1 ? 's' : ''}`, tirar: 'Clique para tirar (e o que depender dela)', tirarAsc: 'Clique para tirar', pegarAsc: 'Clique para pegar', escolhaOp: 'Escolha uma opção (não gasta ponto)', pegarOp: 'Clique para pegar e escolher a opção', opEscolha: 'Clique para escolher a opção', opEscolhida: o => `Escolhida: ${o} · clique para trocar ou tirar`, limiteAsc: 'A ascendência tem 8 pontos (4 Provações).',
      salva: n => `Árvore salva na build ${n}.`, encaixe: 'no encaixe de joia', carregando: 'Carregando a árvore…',
      jTit: 'Joia neste encaixe', jDoCraft: 'Suas joias do Crafting', jNenhuma: 'Nenhuma joia no Crafting ainda: crie uma joia lá (tipo Joias) e ela aparece aqui.', jTirar: 'Tirar a joia do encaixe', jTirarNo: 'Tirar a passiva (e o que depender dela)', jAqui: 'neste encaixe', jPosta: n => `${n} encaixada. Clique em Salvar tudo para guardar na build.`, jFechar: 'Fechar', jSoBuild: 'Abra uma build no Drop Builder para encaixar joias.', jClique: 'Clique para escolher a joia',
      lev: 'Caminho de leveling', levLigar: 'Ligar', levDesligar: 'Desligar', levDica: 'Mostra em que ordem pegar cada passiva, ponto a ponto, com o número em cima de cada uma (estilo Maxroll).', levPonto: (n, t) => `Ponto ${n} de ${t}`, levProx: 'Próxima', levFim: 'Árvore completa neste ato.', levTodos: 'Ver tudo', levSem: 'Pegue passivas para montar o caminho.', levDeduz: 'Ordem deduzida pela árvore de cada ato (a build não guardou a ordem dos cliques); os cliques novos já ficam na ordem certa.', levPeq: n => `+${n} passiva${n > 1 ? 's' : ''} pequena${n > 1 ? 's' : ''}` },
    en: { fases: [['a1', 'Act 1'], ['a2', 'Act 2'], ['a3', 'Act 3'], ['a4', 'Act 4'], ['a5', 'Act 5'], ['a6', 'Act 6'], ['eg1', 'Endgame']], pontos: 'points', vazio: 'empty', dicaFase: 'Each act starts with the previous act’s tree: just keep clicking.',
      pontosArv: 'points in the tree', maisAto: n => `+${n} this act`, forca: 'Strength', destreza: 'Dexterity', intel: 'Intelligence', livre: n => `+${n} in "any attribute" not chosen: click the node to pick Strength, Dexterity or Intelligence.`, atrTit: 'Pick the attribute', atrQual: 'Any (not chosen)', atrTirar: 'Remove this passive', atrDica: 'Click to pick Strength, Dexterity or Intelligence',
      escolhaAsc: 'Pick the ascendancy', ascMeio: 'The ascendancy passives sit in the middle of the tree, like in the game.', ascSkills: 'Skills granted by the ascendancy', semAsc: c => `${c} has no ascendancy released in 1.0 yet.`, asc: 'Ascendancy', novos: 'New notables this act', nenhumNovo: 'No new notable this act yet.',
      salvarNa: 'Save to the build', daBuild: n => `This tree belongs to the build ${n}.`, paraMudar: ' To change it, click ✎ Edit in My builds.', salvarArv: 'Save tree', editarBuild: '✎ Edit build', naoSalva: '● tree not saved', semBuild: 'No build open. Create or open one in Build › My builds.',
      desfazer: '↶ Undo', limpar: 'Clear this act', todas: 'All', arma: n => `Weapon ${n === 1 ? 'I' : 'II'}`, busca: 'Search passive (e.g. Critical, Life)', pega: 'taken', novaAto: 'new this act',
      ajuda: 'Click: takes the path to the passive · click a taken one: removes it<br>Right-click "+5 attribute": Str › Dex › Int · wheel: zoom · drag: move',
      pegar: n => `Click to take · ${n} point${n > 1 ? 's' : ''}`, tirar: 'Click to remove (and what depends on it)', tirarAsc: 'Click to remove', pegarAsc: 'Click to take', escolhaOp: 'Pick one option (costs no point)', pegarOp: 'Click to take and pick the option', opEscolha: 'Click to pick the option', opEscolhida: o => `Picked: ${o} · click to change or remove`, limiteAsc: 'The ascendancy has 8 points (4 Trials).',
      salva: n => `Tree saved to the build ${n}.`, encaixe: 'in the jewel socket', carregando: 'Loading the tree…',
      jTit: 'Jewel in this socket', jDoCraft: 'Your Crafting jewels', jNenhuma: 'No jewel in Crafting yet: create one there (Jewels type) and it shows up here.', jTirar: 'Remove the jewel from the socket', jTirarNo: 'Remove the passive (and what depends on it)', jAqui: 'in this socket', jPosta: n => `${n} socketed. Click Save all to keep it in the build.`, jFechar: 'Close', jSoBuild: 'Open a build in Drop Builder to socket jewels.', jClique: 'Click to choose the jewel',
      lev: 'Leveling path', levLigar: 'Turn on', levDesligar: 'Turn off', levDica: 'Shows the order to take each passive, point by point, with the number on top of each one (Maxroll style).', levPonto: (n, t) => `Point ${n} of ${t}`, levProx: 'Next', levFim: 'Tree complete for this act.', levTodos: 'Show all', levSem: 'Take passives to build the path.', levDeduz: 'Order worked out from each act’s tree (the build did not keep the click order); new clicks are kept in the right order.', levPeq: n => `+${n} small passive${n > 1 ? 's' : ''}` }
  };
  const tx = (k, ...a) => { const v = (T[window.L] || T.pt)[k]; return typeof v === 'function' ? v(...a) : v; };
  const CLS = window.CLASSES_PT || {};
  // "+5 to any Attribute" escolhido: a passiva mostra o ícone OFICIAL do atributo (o mesmo das passivas +Força,
  // +Destreza e +Inteligência do jogo), no lugar do ícone de atributo livre
  const ICO_ATR = { s: 'Art/2DArt/SkillIcons/passives/plusstrength', d: 'Art/2DArt/SkillIcons/passives/plusdexterity', i: 'Art/2DArt/SkillIcons/passives/plusintelligence' };
  const TAM = { 0: [37, 54], 1: [54, 80, 380], 2: [82, 120, 380], 3: [0, 76], 4: [0, 0], 5: [37, 80], 6: [54, 100], 7: [0, 50] };
  const RAIO = { 0: 30, 1: 46, 2: 70, 3: 42, 4: 80, 5: 30, 6: 46, 7: 30 };
  const COR_WS = ['#E9C46A', '#FF0037', '#2ecc71'];
  let D = null, viz = {}, vizA = {}, idDe = {};
  // passivas de ESCOLHA da ascendência (como no jogo): Lessons in War / Manifold Master (Master at Arms), Smith's
  // Masterwork (Smith of Kitava)… A passiva-mãe gasta 1 ponto e abre a lista; a opção escolhida não gasta ponto e não
  // aparece no círculo (antes as opções ficavam empilhadas no mesmo lugar e travavam o clique)
  let OPC = {}, EH_OPC = new Set(), prontoPara = null;
  function acharOpcoes() {
    OPC = {}; EH_OPC = new Set();
    for (const [h, n] of Object.entries(D.nos)) {
      if (!n[6] || n[2] !== 6) continue;
      const folhas = (vizA[h] || []).filter(k => D.nos[k] && D.nos[k][6] === n[6] && D.nos[k][2] === 6 && (vizA[k] || []).length === 1);
      if (folhas.length >= 3) { OPC[h] = folhas; for (const k of folhas) EH_OPC.add(k); }
    }
  }
  const opcaoDe = (m, h) => (OPC[h] || []).find(k => m[k]);
  let st = { classe: 'Duelist', asc: '', ato: 'a1', ws: 0, atos: {} };
  let cam = { x: 0, y: 0, s: 0.11 }, hover = null, caminho = [], desfazer = [], busca = '', raiz = null, aviso = '';
  const fases = () => tx('fases');
  const mapaAto = k => st.atos[k] || (st.atos[k] = {});
  const atual = () => mapaAto(st.ato);
  const anterior = () => { const F = fases(), i = F.findIndex(a => a[0] === st.ato); for (let j = i - 1; j >= 0; j--) { const m = st.atos[F[j][0]]; if (m && Object.keys(m).length) return m; } return {}; };
  const inicio = () => (D.classes[st.classe] || {}).inicio;
  const ascsDa = c => ((D.classes || {})[c] || {}).asc || [];
  // PT-BR: nome principal em português e o inglês entre parênteses; bônus em português (poe2db, árvore oficial)
  const ptDe = h => window.L !== 'en' && D.pt && D.pt[h] || null;
  const nomeNo = h => { const n = D.nos[h], pt = (ptDe(h) || [])[0]; return pt && pt !== n[3] ? `${pt} (${n[3]})` : n[3]; };
  const bonusNo = h => ((ptDe(h) || [])[1]) || D.nos[h][4];
  const ascNome = (a, AP) => window.L !== 'en' && AP[a] && AP[a] !== a ? `${AP[a]} (${a})` : a;
  const limpo = t => Object.fromEntries(Object.entries(t || {}).filter(([, m]) => m && Object.keys(m).length).sort());
  const joiaNo = h => { const v = window.dqJoiaNaArvore && window.dqJoiaNaArvore(h); if (v) return v; if (joiaTirada.has(String(h))) return null; const s = window.DQB && DQB.salva; return s && s.equip && (s.equip.joias || []).find(j => String(j.no) === String(h)) || null; };
  const joiaTirada = new Set();

  // ---------- caminho (o menor, a partir do que já está pego) e soltar ----------
  function menorCaminho(alvo, mapa, vz, raizNo, bloqueio) {
    const pegos = new Set(Object.keys(mapa).concat(String(raizNo))); if (pegos.has(alvo)) return [];
    const pai = {}, fila = [...pegos]; for (const p of pegos) pai[p] = null;
    while (fila.length) { const x = fila.shift(); if (x === alvo) break; for (const y of vz[x] || []) if (!(y in pai) && !(bloqueio && bloqueio(y))) { pai[y] = x; fila.push(y); } }
    if (!(alvo in pai)) return null; const c = []; let x = alvo; while (x != null && !pegos.has(x)) { c.push(x); x = pai[x]; } return c;
  }
  function semSoltos(mapa, vz, raizNo) {
    const vis = new Set([String(raizNo)]), fila = [String(raizNo)];
    while (fila.length) { const x = fila.shift(); for (const y of vz[x] || []) if (mapa[y] && !vis.has(y)) { vis.add(y); fila.push(y); } }
    for (const h of Object.keys(mapa)) if (!vis.has(h) && !(vz === viz && D.nos[h] && D.nos[h][6])) delete mapa[h];
  }
  const outroInicio = h => D.nos[h] && D.nos[h][2] === 4 && +h !== inicio();
  const pode = () => !window.DQB || DQB.podeEditar();
  const guardar = () => { desfazer.push(JSON.stringify(st.atos)); if (desfazer.length > 60) desfazer.shift(); };
  function clicar(h, direito) {
    const m = atual(), n = D.nos[h]; if (!n || n[2] === 4 || !pode()) return;
    if (n[6]) return clicarAsc(h);
    // "+5 to any Attribute": o clique pega a passiva (se ainda não estiver) e abre a escolha Força / Destreza / Inteligência
    if (!direito && ehAtr(n) && ultimoClique) {
      const ev = ultimoClique;
      if (!m[h]) { const c = menorCaminho(h, m, viz, inicio(), outroInicio); if (!c) return; guardar(); let o = maxOrdem(); for (const x of c.slice().reverse()) m[x] = { ws: st.ws, o: ++o }; lev.ate = null; caminho = []; tudo(); }
      return abrirAtr(h, ev);
    }
    if (direito) { if (m[h] && /any Attribute/.test(n[4].join(' '))) { guardar(); const ord = [null, 's', 'd', 'i']; m[h].e = ord[(ord.indexOf(m[h].e || null) + 1) % 4]; tudo(); } return; }
    // encaixe de joia: pega o caminho (se ainda não está pego) e abre a lista das joias do Crafting para pôr nele
    if (n[2] === 3 && !direito && ultimoClique) { const ev = ultimoClique; if (!m[h]) { const c = menorCaminho(h, m, viz, inicio(), outroInicio); if (!c) return; guardar(); let o = maxOrdem(); for (const x of c.slice().reverse()) m[x] = { ws: st.ws, o: ++o }; lev.ate = null; caminho = []; tudo(); } escolherJoia(h, ev); return; }
    guardar();
    if (m[h]) { delete m[h]; semSoltos(m, viz, inicio()); }
    else { const c = menorCaminho(h, m, viz, inicio(), outroInicio); if (!c) { desfazer.pop(); return; } let o = maxOrdem(); for (const x of c.slice().reverse()) m[x] = { ws: st.ws, o: ++o }; lev.ate = null; }
    caminho = []; tudo();
  }
  const inicioAsc = () => Object.keys(D.nos).find(h => D.nos[h][6] === st.asc && D.nos[h][2] === 7);
  const pontosAsc = m => Object.keys(m).filter(h => D.nos[h] && D.nos[h][6] === st.asc && D.nos[h][2] !== 7 && !EH_OPC.has(h)).length;
  let ultimoPtr = null;
  function tirarAsc(h) {
    const m = atual(), r = inicioAsc(); guardar();
    const so = Object.fromEntries(Object.entries(m).filter(([k]) => D.nos[k] && D.nos[k][6] === st.asc));
    delete so[h]; semSoltos(so, vizA, r); for (const k of Object.keys(m)) if (D.nos[k][6] && !so[k]) delete m[k];
    tudo();
  }
  // a lista de opções da passiva de escolha, no mesmo desenho da escolha de joia
  function abrirEscolhaAsc(h) {
    dica(null);
    const pk = document.getElementById('ae-jpick') || Object.assign(document.body.appendChild(document.createElement('div')), { id: 'ae-jpick', className: 'ae-jpick' });
    const m = atual(), esc0 = opcaoDe(m, h), nomeN = k => { const p = (ptDe(k) || [])[0]; return p || D.nos[k][3]; };
    const li = k => `<li data-asc-op="${esc(k)}" class="${k === esc0 ? 'on' : ''}"><img src="https://cdn.poe2db.tw/image/${esc(String(D.nos[k][5] || '').replace(/\.dds$/i, ''))}.webp" alt=""><div><b>${esc(nomeN(k))}</b>${(bonusNo(k) || []).slice(0, 3).map(l => `<span>${esc(l)}</span>`).join('')}</div></li>`;
    pk.innerHTML = `<div class="ae-jp-cab"><b>${esc(nomeN(h))}</b><button data-jp="fechar" aria-label="✕">✕</button></div><div class="rot">${tx('escolhaOp')}</div>
      <ul class="ae-jp-lista ae-asc-ops">${OPC[h].map(li).join('')}</ul><div class="ae-jp-acoes"><button class="btn" data-jp="tirar">${tx('tirarAsc')}</button></div>`;
    pk.hidden = false;
    const p = ultimoPtr || { clientX: innerWidth / 2, clientY: innerHeight / 3 };
    pk.style.left = Math.max(8, Math.min(p.clientX + 14, innerWidth - pk.offsetWidth - 8)) + 'px'; pk.style.top = Math.max(8, Math.min(p.clientY + 10, innerHeight - pk.offsetHeight - 8)) + 'px';
    pk.onclick = e => {
      const b = e.target.closest('[data-jp], [data-asc-op]'); if (!b) return;
      pk.hidden = true;
      if (b.dataset.jp === 'fechar') return;
      if (b.dataset.jp === 'tirar') return tirarAsc(h);
      const mm = atual(), k = b.dataset.ascOp; guardar();
      for (const o of OPC[h]) delete mm[o];
      mm[k] = { ws: 0, o: maxOrdem() + 1 };
      tudo();
    };
  }
  function clicarAsc(h) {
    if (!pode()) return; const m = atual(), r = inicioAsc(); if (!r || D.nos[h][6] !== st.asc || D.nos[h][2] === 7 || EH_OPC.has(h)) return;
    if (OPC[h] && m[h]) return abrirEscolhaAsc(h);   // já pegou a passiva de escolha: abre a lista (trocar ou tirar)
    guardar();
    const so = Object.fromEntries(Object.entries(m).filter(([k]) => D.nos[k] && D.nos[k][6] === st.asc));
    if (m[h]) { delete so[h]; semSoltos(so, vizA, r); for (const k of Object.keys(m)) if (D.nos[k][6] && !so[k]) delete m[k]; }
    else { const c = menorCaminho(h, so, vizA, r); if (!c || pontosAsc(m) + c.length > 8) { desfazer.pop(); if (c) avisar(tx('limiteAsc')); return; } let o = maxOrdem(); for (const x of c.slice().reverse()) m[x] = { ws: 0, o: ++o }; }
    tudo();
    if (OPC[h] && m[h]) abrirEscolhaAsc(h);
  }
  // ---------- a lista de joias do encaixe ----------
  let ultimoClique = null;
  const ehAtr = n => /^\+\d+ to any Attributes?$/.test((n[4] || []).join(' ').trim());
  // janelinha do atributo, no mesmo lugar da escolha de joia
  function abrirAtr(h, ev) {
    const pk = document.getElementById('ae-jpick') || Object.assign(document.body.appendChild(document.createElement('div')), { id: 'ae-jpick', className: 'ae-jpick' });
    const m = atual(), e = m[h] && m[h].e, op = (k, rot, cor) => `<button class="btn ae-atr-op ${e === k ? 'on' : ''}" data-atr="${k}" style="border-color:${cor}">${rot}</button>`;
    pk.innerHTML = `<div class="ae-jp-cab"><b>${tx('atrTit')}</b><button data-jp="fechar" aria-label="✕">✕</button></div>
      <div class="ae-atr-ops">${op('s', tx('forca'), '#e0524f')}${op('d', tx('destreza'), '#4fbf6f')}${op('i', tx('intel'), '#4f8de0')}</div>
      <div class="ae-jp-acoes">${op('', tx('atrQual'), 'var(--linha2)')}<button class="btn" data-atr-tirar="1">${tx('atrTirar')}</button></div>`;
    pk.hidden = false;
    pk.style.left = Math.min(ev.clientX + 12, innerWidth - pk.offsetWidth - 8) + 'px'; pk.style.top = Math.min(ev.clientY + 12, innerHeight - pk.offsetHeight - 8) + 'px';
    pk.onclick = e2 => {
      const b = e2.target.closest('[data-atr], [data-atr-tirar], [data-jp]'); if (!b) return;
      pk.hidden = true; if (b.dataset.jp) return;
      const mm = atual(); guardar();
      if (b.dataset.atrTirar) { delete mm[h]; semSoltos(mm, viz, inicio()); }
      else if (mm[h]) { if (b.dataset.atr) mm[h].e = b.dataset.atr; else delete mm[h].e; }
      tudo();
    };
  }
  async function escolherJoia(h, ev) {
    dica(null);
    const pk = document.getElementById('ae-jpick') || Object.assign(document.body.appendChild(document.createElement('div')), { id: 'ae-jpick', className: 'ae-jpick' });
    const atual0 = joiaNo(h), COR = { rare: '#ffd45a', unique: '#e6823c', relic: '#e6823c', magic: '#8db4ff' };
    const pos = () => { const w = pk.offsetWidth, hh = pk.offsetHeight; pk.style.left = Math.max(8, Math.min(ev.clientX + 14, innerWidth - w - 8)) + 'px'; pk.style.top = Math.max(8, Math.min(ev.clientY + 10, innerHeight - hh - 8)) + 'px'; };
    pk.innerHTML = `<div class="ae-jp-cab"><b>${tx('jTit')}</b><button data-jp="fechar" aria-label="${esc(tx('jFechar'))}">✕</button></div><p class="desc">…</p>`; pk.hidden = false; pos();
    const lista = window.dqJoiasCrafting ? await window.dqJoiasCrafting().catch(() => []) : [];
    const li = (j, i) => `<li data-jp-i="${i}"><img src="${esc(j.ic || '')}" alt=""><div><b style="color:${COR[j.rar] || '#F2F2F2'}">${esc(j.nome)}</b>${j.nome !== j.base ? `<small>${esc(j.base)}</small>` : ''}${(j.linhas || []).filter(l => !/^Unidentified$/i.test(l)).slice(0, 3).map(l => `<span>${esc(l)}</span>`).join('')}</div></li>`;
    pk.innerHTML = `<div class="ae-jp-cab"><b>${tx('jTit')}</b><button data-jp="fechar" aria-label="${esc(tx('jFechar'))}">✕</button></div>
      ${atual0 ? `<div class="ae-jp-atual"><b style="color:${COR[atual0.rar] || '#F2F2F2'}">${esc(atual0.nome || atual0.base)}</b> <small>${tx('jAqui')}</small></div>` : ''}
      <div class="rot">${tx('jDoCraft')}</div>${lista.length ? `<ul class="ae-jp-lista">${lista.map(li).join('')}</ul>` : `<p class="desc">${tx('jNenhuma')}</p>`}
      <div class="ae-jp-acoes">${atual0 ? `<button class="btn" data-jp="tirar">${tx('jTirar')}</button>` : ''}<button class="btn" data-jp="tirarNo">${tx('jTirarNo')}</button></div>`;
    pos();
    pk.onclick = async e => {
      const b = e.target.closest('[data-jp], [data-jp-i]'); if (!b) return;
      const a = b.dataset.jp;
      if (a === 'fechar') { pk.hidden = true; return; }
      if (a === 'tirarNo') { pk.hidden = true; const m = atual(); guardar(); delete m[h]; semSoltos(m, viz, inicio()); tudo(); return; }
      const j = a === 'tirar' ? null : lista[+b.dataset.jpI];
      if (!window.dqJoiaNoEncaixe) { avisar(tx('jSoBuild')); pk.hidden = true; return; }
      // a árvore deste ato (com o caminho até o encaixe) vai para o motor antes: a joia entra num encaixe alocado
      clearTimeout(tPob); const m0 = atual(), nos0 = Object.keys(m0).filter(k => D.nos[k]).sort().map(k => [k, (m0[k] && m0[k].ws) || 0]);
      if (window.dqAplicarArvore) { await window.dqAplicarArvore(st.classe, st.asc, nos0); assinPob = JSON.stringify([st.classe, st.asc, nos0]); }
      const r = await window.dqJoiaNoEncaixe(h, j ? j.texto : '');
      pk.hidden = true;
      if (!r || r.erro) { avisar(r && r.erro === 'sem-build' ? tx('jSoBuild') : String((r && r.erro) || '')); return; }
      if (j) joiaTirada.delete(String(h)); else joiaTirada.add(String(h));
      if (j) avisar(tx('jPosta', j.nome)); tudo();
    };
  }
  document.addEventListener('pointerdown', e => { const pk = document.getElementById('ae-jpick'); if (pk && !pk.hidden && !pk.contains(e.target) && !(e.target.closest && e.target.closest('.ae-cv'))) pk.hidden = true; }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const pk = document.getElementById('ae-jpick'); if (pk) pk.hidden = true; } });
  function avisar(t) { aviso = t; const o = raiz && raiz.querySelector('.ae-ok'); if (o) { o.hidden = !t; o.textContent = t; } }
  window.avisoArvore = avisar;

  // ---------- caminho de leveling (estilo Maxroll): a ordem em que cada passiva foi pega ----------
  // cada passiva pega no editor guarda "o" (a ordem do clique, seguindo o caminho a partir da árvore); a build que não
  // tem (importada, ou feita antes) tem a ordem deduzida ato por ato: as passivas novas de cada ato saem do que já
  // estava pego, sempre ligadas (seguindo o galho mais novo, como quem sobe de nível indo até um notável)
  const lev = { on: localStorage.getItem('dq-leveling') === '1', ate: null, num: {}, lista: [], deduzida: false };
  function maxOrdem() { let x = 0; for (const m of Object.values(st.atos)) for (const v of Object.values(m || {})) if (v && v.o > x) x = v.o; return x; }
  function calcularLeveling() {
    const F = fases().map(f => f[0]), iAt = F.indexOf(st.ato), atualM = atual(), feito = new Set([String(inicio())]), lista = [];
    let deduz = false;
    for (let i = 0; i <= iAt; i++) {
      const k = F[i], m = st.atos[k]; if (!m || !Object.keys(m).length) continue;
      const novos = new Set(Object.keys(m).filter(h => D.nos[h] && !D.nos[h][6] && D.nos[h][2] !== 4 && !feito.has(h)));
      const desc = new Map(), disp = []; let sd = 0;
      const abrir = h => { for (const y of viz[h] || []) if (novos.has(y) && !desc.has(y)) { desc.set(y, sd++); disp.push(y); } };
      for (const h of feito) abrir(h);
      while (disp.length) {
        let bi = 0;
        for (let j = 1; j < disp.length; j++) { const a = disp[j], b = disp[bi], oa = m[a].o ?? Infinity, ob = m[b].o ?? Infinity; if (oa < ob || (oa === ob && desc.get(a) > desc.get(b))) bi = j; }
        const h = disp.splice(bi, 1)[0]; if (m[h].o == null) deduz = true; novos.delete(h); feito.add(h); lista.push({ h, ato: k }); abrir(h);
      }
      for (const h of novos) { feito.add(h); lista.push({ h, ato: k }); }   // solta da árvore (não devia acontecer)
    }
    lev.lista = lista.filter(x => atualM[x.h]); lev.num = {}; lev.lista.forEach((x, i) => { lev.num[x.h] = i + 1; }); lev.deduzida = deduz;
    if (lev.ate != null && lev.ate > lev.lista.length) lev.ate = null;
  }
  const levAte = () => lev.ate == null ? lev.lista.length : lev.ate;
  function cartaoLeveling() {
    const el = q('.ae-lev'); if (!el) return;
    const bt = q('[data-ae="lev"]'); if (bt) { bt.textContent = lev.on ? tx('levDesligar') : tx('levLigar'); bt.classList.toggle('prim', !lev.on); }
    if (!lev.on) { el.innerHTML = `<p class="desc">${tx('levDica')}</p>`; return; }
    const T = lev.lista.length, N = levAte();
    if (!T) { el.innerHTML = `<p class="desc">${tx('levSem')}</p>`; return; }
    // os controles ficam (a barra não perde o arraste); o resto é refeito a cada ponto
    if (!el.querySelector('.ae-lev-r')) el.innerHTML = `<div class="ae-lev-ctl"><button class="btn" data-ae="levMenos" aria-label="-1">◀</button><input type="range" class="ae-lev-r" min="0" aria-label="${esc(tx('lev'))}"><button class="btn" data-ae="levMais" aria-label="+1">▶</button></div><div class="ae-lev-info"></div>`;
    const r = el.querySelector('.ae-lev-r'); r.max = T; if (document.activeElement !== r) r.value = N;
    el.querySelector('[data-ae="levMenos"]').disabled = !N; el.querySelector('[data-ae="levMais"]').disabled = N >= T;
    const prox = lev.lista[N], F = fases(), rotAto = k => (F.find(a => a[0] === k) || [])[1] || k;
    // a lista: cada ato com os notáveis, pedras angulares e encaixes na ordem; as pequenas viram "+N passivas pequenas"
    let h = '', atoAt = '', peq = 0;
    const fechaPeq = () => { if (peq) { h += `<li class="peq">${tx('levPeq', peq)}</li>`; peq = 0; } };
    lev.lista.forEach((x, i) => {
      if (x.ato !== atoAt) { fechaPeq(); atoAt = x.ato; h += `<li class="ato">${esc(rotAto(x.ato))}</li>`; }
      const n = D.nos[x.h]; if (![1, 2, 3].includes(n[2])) { peq++; return; }
      fechaPeq();
      h += `<li data-ae-lev="${i + 1}" class="${i + 1 <= N ? 'feito' : ''} ${i === N ? 'prox' : ''}"><em>${i + 1}</em><b>${esc(nomeNo(x.h))}</b></li>`;
    });
    fechaPeq();
    const info = el.querySelector('.ae-lev-info'), lst = info.querySelector('.ae-lev-lista'), rolou = lst ? lst.scrollTop : 0;
    info.innerHTML = `<div class="ae-lev-n"><b>${esc(tx('levPonto', N, T))}</b>${N < T ? `<button class="aba-b" data-ae="levTodos">${tx('levTodos')}</button>` : ''}</div>
      <p class="ae-lev-prox">${prox ? `${tx('levProx')}: <b>${N + 1} · ${esc(nomeNo(prox.h))}</b>` : tx('levFim')}</p>
      <ol class="ae-lev-lista">${h}</ol>${lev.deduzida ? `<p class="desc ae-lev-obs">${tx('levDeduz')}</p>` : ''}`;
    const l2 = info.querySelector('.ae-lev-lista'); if (l2) l2.scrollTop = rolou;
  }

  // ---------- desenho ----------
  let cv = null, ctx = null, W = 0, H = 0, dpr = 1, pedido = false, acv = null, actx = null, ascT = null, ro = null;
  const tela = (x, y) => [(x - cam.x) * cam.s + W / 2, (y - cam.y) * cam.s + H / 2];
  function pedir() { if (!pedido) { pedido = true; requestAnimationFrame(() => { pedido = false; desenhar(); desenharAsc(); }); } }
  function traco(g, a, b, l, T2) {
    g.beginPath();
    if (l.length > 2) { const [cx, cy, r] = [l[2], l[3], l[4]]; const a1 = Math.atan2(a[1] - cy, a[0] - cx); let d = Math.atan2(b[1] - cy, b[0] - cx) - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const [sx, sy] = T2(cx, cy); g.arc(sx, sy, r * T2.s, a1, a1 + d, d < 0); }
    else { const p = T2(a[0], a[1]), q = T2(b[0], b[1]); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); }
    g.stroke();
  }
  function desenhar() {
    if (!D || !W || !ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const m = atual(), ant = anterior(), nos = D.nos, ini = String(inicio()), T2 = tela; T2.s = cam.s;
    const LV = lev.on && D.nos, Nlv = levAte(), pego = h => h === ini || (!!m[h] && (!LV || (lev.num[h] || 0) <= Nlv)), cam1 = new Set(caminho);
    const achou = busca.length > 1 ? new Set(Object.keys(nos).filter(h => !nos[h][6] && (nos[h][3] + ' ' + ((D.pt && D.pt[h] && D.pt[h][0]) || '') + ' ' + nos[h][4].join(' ') + ' ' + ((D.pt && D.pt[h] && D.pt[h][1]) || []).join(' ')).toLowerCase().includes(busca))) : null;
    const fora = (x, y) => x < -60 || y < -60 || x > W + 60 || y > H + 60;
    ctx.lineCap = 'round';
    for (const l of D.lig) {
      const a = nos[l[0]], b = nos[l[1]]; if (!a || !b) continue; const pa = T2(a[0], a[1]), pb = T2(b[0], b[1]); if (fora(pa[0], pa[1]) && fora(pb[0], pb[1])) continue;
      const s0 = String(l[0]), s1 = String(l[1]), on = pego(s0) && pego(s1), pr = (cam1.has(s0) || pego(s0)) && (cam1.has(s1) || pego(s1)) && (cam1.has(s0) || cam1.has(s1));
      if (on) { const ws = (m[s0] && m[s0].ws) || (m[s1] && m[s1].ws) || 0; ctx.strokeStyle = COR_WS[ws]; ctx.lineWidth = Math.max(2, 9 * cam.s); }
      else if (pr) { ctx.strokeStyle = 'rgba(242,242,242,.85)'; ctx.lineWidth = Math.max(1.5, 7 * cam.s); ctx.setLineDash([6, 5]); }
      else { ctx.strokeStyle = 'rgba(120,104,98,.35)'; ctx.lineWidth = Math.max(1, 5 * cam.s); }
      traco(ctx, a, b, l, T2); ctx.setLineDash([]);
    }
    const arte = cam.s > 0.07 && window.desenharNoJogo;
    for (const h in nos) {
      const n = nos[h]; if (n[6]) continue; const [x, y] = T2(n[0], n[1]); if (fora(x, y)) continue;
      const on = pego(h);
      if (n[2] === 4) { ctx.beginPath(); ctx.arc(x, y, Math.max(6, 70 * cam.s), 0, 7); ctx.lineWidth = Math.max(2, 8 * cam.s); ctx.strokeStyle = h === ini ? '#E9C46A' : 'rgba(160,140,130,.4)'; ctx.stroke(); if (h === ini && cam.s > 0.05) { ctx.fillStyle = '#F2F2F2'; ctx.font = `600 ${Math.max(11, 26 * cam.s)}px Poppins`; ctx.textAlign = 'center'; ctx.fillText((window.L !== 'en' && CLS[st.classe]) || st.classe, x, y + 4); } continue; }
      const nd = on && m[h] && ICO_ATR[m[h].e] ? Object.assign([...n], { 5: ICO_ATR[m[h].e] }) : n;
      if (!(arte && window.desenharNoJogo(ctx, x, y, cam.s, h, nd, on))) { ctx.beginPath(); ctx.arc(x, y, Math.max(1.6, RAIO[n[2]] * cam.s), 0, 7); ctx.fillStyle = on ? '#E9C46A' : n[2] === 2 ? 'rgba(170,150,140,.6)' : n[2] === 1 ? 'rgba(150,132,124,.5)' : 'rgba(120,104,98,.45)'; ctx.fill(); }
      if (on && m[h] && m[h].ws) { ctx.beginPath(); ctx.arc(x, y, Math.max(4, (RAIO[n[2]] + 10) * cam.s), 0, 7); ctx.lineWidth = 2.5; ctx.strokeStyle = COR_WS[m[h].ws]; ctx.stroke(); }
      if (on && m[h] && !ant[h]) { ctx.beginPath(); ctx.arc(x, y, Math.max(5, (RAIO[n[2]] + 18) * cam.s), 0, 7); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(242,242,242,.9)'; ctx.stroke(); }
      const jo = n[2] === 3 && joiaNo(h);
      if (jo) { const r = Math.max(5, 30 * cam.s); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillStyle = { rare: '#ffd45a', unique: '#e6823c', magic: '#8db4ff' }[jo.rar] || '#F2F2F2'; ctx.fillRect(-r / 2, -r / 2, r, r); ctx.restore(); }
      if (achou && achou.has(h)) { ctx.beginPath(); ctx.arc(x, y, Math.max(7, (RAIO[n[2]] + 26) * cam.s), 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = '#FF0037'; ctx.stroke(); }
      if (h === hover) { ctx.beginPath(); ctx.arc(x, y, Math.max(6, (RAIO[n[2]] + 14) * cam.s), 0, 7); ctx.lineWidth = 2; ctx.strokeStyle = '#F2F2F2'; ctx.stroke(); }
    }
    // caminho de leveling: o número de cada passiva por cima (as que ainda não chegaram, apagadas; a próxima com anel vermelho)
    if (LV) {
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const [hh, k] of Object.entries(lev.num)) {
        const n = nos[hh]; if (!n) continue; const [x, y] = T2(n[0], n[1]); if (fora(x, y)) continue;
        if (cam.s < 0.075 && ![1, 2, 3].includes(n[2]) && k !== Nlv + 1) continue;   // de longe, só os números dos grandes
        const fs = Math.max(10, Math.min(20, 30 * cam.s)), txt = String(k), w = Math.max(fs * 1.25, ctx.measureText(txt).width + fs * .7);
        if (k === Nlv + 1) { ctx.beginPath(); ctx.arc(x, y, Math.max(8, (RAIO[n[2]] + 22) * cam.s), 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = '#FF0037'; ctx.stroke(); }
        ctx.font = `700 ${fs}px Poppins`;
        ctx.globalAlpha = k <= Nlv ? 1 : .45;
        ctx.fillStyle = k === Nlv + 1 ? '#FF0037' : 'rgba(5,4,3,.88)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w / 2, y - fs * .62, w, fs * 1.24, fs * .62) : ctx.rect(x - w / 2, y - fs * .62, w, fs * 1.24); ctx.fill();
        ctx.fillStyle = k === Nlv + 1 ? '#F2F2F2' : '#E9C46A'; ctx.fillText(txt, x, y + 1);
        ctx.globalAlpha = 1;
      }
      ctx.textBaseline = 'alphabetic';
    }
  }
  // o quadro da ascendência no layout do jogo: a arte redonda ao fundo e as passivas com os ícones e molduras
  const RET = {};
  const retrato = src => { if (!src) return null; if (!RET[src]) { const im = new Image(); im.onload = () => pedir(); im.src = src; RET[src] = im; } return RET[src]; };
  // a ascendência no MEIO da árvore (como no jogo): as passivas dela, encolhidas para caber no círculo vazio do centro,
  // com a arte redonda ao fundo. Clique pega/tira, igual à árvore.
  const RAIO_CENTRO = 1240;
  let ascGeo = null, hoverAsc = null;
  function geoAsc() {
    if (ascGeo && ascGeo.asc === st.asc) return ascGeo;
    const hs = Object.keys(D.nos).filter(k => D.nos[k][6] === st.asc && !EH_OPC.has(k)); if (!hs.length) return (ascGeo = { asc: st.asc, hs: [] });
    const xs = hs.map(k => D.nos[k][0]), ys = hs.map(k => D.nos[k][1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const R = Math.max(...hs.map(k => Math.hypot(D.nos[k][0] - cx, D.nos[k][1] - cy))) + 130;
    return (ascGeo = { asc: st.asc, hs, cx, cy, R, k: RAIO_CENTRO / R });
  }
  function telaAsc(x, y) { const g = geoAsc(); return tela((x - g.cx) * g.k, (y - g.cy) * g.k); }
  function acharAsc(mx, my) {
    if (!D || !st.asc) return null; const g = geoAsc(); let melhor = null, md = Infinity;
    for (const k of g.hs) { const n = D.nos[k], [x, y] = telaAsc(n[0], n[1]), d = Math.hypot(x - mx, y - my), lim = Math.max(9, ((TAM[n[2]] || [0, 50])[1] || 50) * 1.5 * cam.s * g.k + 4); if (d < lim && d < md) { md = d; melhor = k; } }
    return melhor;
  }
  function desenharAsc() {
    if (!D || !ctx || !st.asc) return; const g = geoAsc(); if (!g.hs.length) return;
    const [ox, oy] = tela(0, 0), s = cam.s * g.k, rp = g.R * s, T2 = (x, y) => telaAsc(x, y); T2.s = s;
    if (ox + rp < 0 || oy + rp < 0 || ox - rp > W || oy - rp > H) return;
    const im = retrato(window.retratoDe ? window.retratoDe(st.asc, st.classe) : '');
    ctx.save(); ctx.beginPath(); ctx.arc(ox, oy, rp, 0, 7); ctx.clip();
    ctx.fillStyle = '#0e0a09'; ctx.fillRect(ox - rp, oy - rp, rp * 2, rp * 2);
    if (im && im.complete && im.naturalWidth) { ctx.globalAlpha = .62; ctx.drawImage(im, ox - rp, oy - rp, rp * 2, rp * 2); ctx.globalAlpha = 1; }
    const vg = ctx.createRadialGradient(ox, oy, rp * .35, ox, oy, rp); vg.addColorStop(0, 'rgba(11,8,7,.15)'); vg.addColorStop(1, 'rgba(11,8,7,.85)'); ctx.fillStyle = vg; ctx.fillRect(ox - rp, oy - rp, rp * 2, rp * 2); ctx.restore();
    const m = atual(), pego = k => D.nos[k][2] === 7 || !!m[k];
    ctx.lineCap = 'round';
    for (const l of D.ligAsc) { if (!D.nos[l[0]] || D.nos[l[0]][6] !== st.asc || EH_OPC.has(String(l[0])) || EH_OPC.has(String(l[1]))) continue; const on = pego(String(l[0])) && pego(String(l[1])); ctx.strokeStyle = on ? '#E9C46A' : 'rgba(150,132,124,.55)'; ctx.lineWidth = Math.max(on ? 2 : 1.2, (on ? 9 : 5) * s); traco(ctx, D.nos[l[0]], D.nos[l[1]], l, T2); }
    const e = s * 1.5, arte = s > 0.03 && window.desenharNoJogo;
    for (const k of g.hs) {
      const n = D.nos[k], [x, y] = T2(n[0], n[1]), on = pego(k);
      if (!(arte && window.desenharNoJogo(ctx, x, y, e, k, n, on))) { ctx.beginPath(); ctx.arc(x, y, Math.max(3, (n[2] === 6 ? 40 : 24) * s), 0, 7); ctx.fillStyle = on ? '#E9C46A' : '#2a201e'; ctx.fill(); }
      if (k === hoverAsc) { ctx.beginPath(); ctx.arc(x, y, Math.max(8, ((TAM[n[2]] || [0, 50])[1] || 50) * e + 4), 0, 7); ctx.strokeStyle = '#FF0037'; ctx.lineWidth = 2; ctx.stroke(); }
    }
  }
  // habilidades que as passivas pegas dão ("Grants Skill: X"), com o ícone da passiva: aba Build, Crafting e o painel
  function skillsDoMapa(m, A = D) {
    const out = [];
    for (const h of Object.keys(m || {})) { const n = A && A.nos[h]; if (!n) continue; for (const l of n[4] || []) { const r = /^Grants Skill:\s*(.+)$/i.exec(l); if (r && !out.some(x => x.nome === r[1].trim())) out.push({ nome: r[1].trim(), no: h, ic: n[5] || '', asc: n[6] || '' }); } }
    return out;
  }
  // para as outras telas: as skills da árvore que está aberta (ou da build salva: o ato com mais passivas)
  // testes de tela (prints de conferência): onde a passiva está desenhada no canvas, em px da tela
  window.dqArvorePonto = h => { const n = D && D.nos[h], cvr = cv && cv.getBoundingClientRect(); if (!n || !cvr) return null; const [x, y] = tela(n[0], n[1]); return [cvr.left + x, cvr.top + y]; };
  window.dqSkillsDaArvore = async arv => {
    const A0 = D || await window.carregarArvore();   // não guarda em D: o editor prepara as ligações quando abre
    let m = arv;
    if (!m) { if (raiz && raiz.isConnected) m = atual(); else { const b = window.DQB && (DQB.salva || DQB.ativa && DQB.ativa()); const atos = (b && b.arvore) || {}; m = Object.values(atos).sort((a, b2) => Object.keys(b2 || {}).length - Object.keys(a || {}).length)[0] || {}; } }
    return skillsDoMapa(m, A0);
  };
  // todas as habilidades que alguma ascendência pode dar (Crafting: escolher a gema mesmo sem build)
  window.dqSkillsAscTodas = async () => {
    const A = D || await window.carregarArvore(), out = [];
    for (const [h, n] of Object.entries(A.nos)) { if (!n[6]) continue; for (const l of n[4] || []) { const r = /^Grants Skill:\s*(.+)$/i.exec(l); if (r && !out.some(x => x.nome === r[1].trim())) out.push({ nome: r[1].trim(), no: h, ic: n[5] || '', asc: n[6], passiva: n[3] }); } }
    return out;
  };

  // ---------- painel ao lado ----------
  function somar(m) {
    const t = { s: 0, d: 0, i: 0, livre: 0 }, A3 = { Strength: 's', Dexterity: 'd', Intelligence: 'i' };
    for (const h of Object.keys(m)) { const n = D.nos[h]; if (!n) continue; for (const l of n[4]) { let r;
      if ((r = /^\+(\d+) to (Strength|Dexterity|Intelligence)$/.exec(l))) t[A3[r[2]]] += +r[1];
      else if ((r = /^\+(\d+) to (Strength|Dexterity|Intelligence) and (Strength|Dexterity|Intelligence)$/.exec(l))) { t[A3[r[2]]] += +r[1]; t[A3[r[3]]] += +r[1]; }
      else if ((r = /^\+(\d+) to all Attributes$/.exec(l))) { t.s += +r[1]; t.d += +r[1]; t.i += +r[1]; }
      else if ((r = /^\+(\d+) to any Attributes?$/.exec(l))) { if (m[h].e) t[m[h].e] += +r[1]; else t.livre += +r[1]; } } }
    return t;
  }
  const q = s => raiz && raiz.querySelector(s);
  function tudo() {
    if (!raiz || !raiz.isConnected || !D) return;
    const m = atual(), ant = anterior(), arv = k => Object.keys(k).filter(h => D.nos[h] && !D.nos[h][6]).length;
    q('.ae-atos').innerHTML = fases().map(([k, r]) => { const mm = st.atos[k] || {}, n = arv(mm); return `<button class="ae-ato ${k === st.ato ? 'on' : ''} ${n ? '' : 'vazio'}" data-ae-ato="${k}"><b>${r}</b><small>${n ? n + ' ' + tx('pontos') : tx('vazio')}</small></button>`; }).join('') + `<span class="ae-dica">${tx('dicaFase')}</span>`;
    q('.ae-rot-ato').textContent = (fases().find(a => a[0] === st.ato) || [])[1];
    const n = arv(m), na = arv(ant); q('.ae-pontos').textContent = n; q('.ae-mais').textContent = st.ato !== 'a1' && n > na ? tx('maisAto', n - na) : '';
    const t = somar(m); q('.ae-f').textContent = '+' + t.s; q('.ae-d').textContent = '+' + t.d; q('.ae-i').textContent = '+' + t.i;
    const lv = q('.ae-livre'); lv.hidden = !t.livre; lv.textContent = tx('livre', t.livre);
    const ascs = ascsDa(st.classe), AP = D.ascPt || {};
    q('.ae-asc-lista').innerHTML = ascs.length ? ascs.map(a => `<button class="ae-asc-op ${a === st.asc ? 'on' : ''}" data-ae-asc="${esc(a)}" title="${esc(a)}"><img src="${esc(window.retratoDe ? window.retratoDe(a, st.classe) : '')}" alt=""><b>${esc(window.L !== 'en' && AP[a] ? AP[a] : a)}</b>${window.L !== 'en' && AP[a] && AP[a] !== a ? `<small>${esc(a)}</small>` : ''}</button>`).join('')
      : `<div class="ae-asc-sem"><img src="${esc(window.retratoDe ? window.retratoDe('', st.classe) : '')}" alt=""><p class="desc">${esc(tx('semAsc', (window.L !== 'en' && CLS[st.classe]) || st.classe))}</p></div>`;
    q('.ae-asc-nome').textContent = st.asc ? ascNome(st.asc, AP) : '—'; q('.ae-asc-pts').textContent = pontosAsc(m) + '/8';
    const sk = skillsDoMapa(m); q('.ae-asc-skills').innerHTML = sk.length ? sk.map(x => `<li><img src="https://cdn.poe2db.tw/image/${esc(String(x.ic || '').replace(/\.dds$/i, ''))}.webp" alt=""><b>${esc(x.nome)}</b><small>${esc(nomeNo(x.no))}</small></li>`).join('') : '';
    const novos = Object.keys(m).filter(h => !ant[h] && [1, 2, 6].includes(D.nos[h][2]));
    q('.ae-novos').innerHTML = novos.length ? novos.map(h => `<li data-ae-ir="${h}" title="${esc(bonusNo(h).join(' · '))}"><b>${esc(nomeNo(h))}</b><small>${esc(bonusNo(h).join(' · '))}</small></li>`).join('') : `<p class="desc">${tx('nenhumNovo')}</p>`;
    calcularLeveling(); cartaoLeveling();
    const sel = q('.ae-classe'); if (sel && sel.value !== st.classe) sel.value = st.classe;
    const sa = q('.ae-asc'); if (sa) { sa.innerHTML = ascs.length ? (st.asc ? '' : `<option value="" selected>—</option>`) + ascs.map(a => `<option value="${esc(a)}" ${a === st.asc ? 'selected' : ''}>${esc(ascNome(a, AP))}</option>`).join('') : `<option value="">—</option>`; sa.disabled = !ascs.length; }
    q('.ae-desfazer').disabled = !desfazer.length;
    // Salvar na build
    const b = window.DQB && DQB.ativa(), ed = window.DQB && DQB.editando, sujo = window.DQB && DQB.sujoLista().some(k => k === 'arvore' || k === 'geral');
    q('.ae-reg').innerHTML = !b ? `<p class="desc">${tx('semBuild')}</p>`
      : `<p class="desc">${esc(tx('daBuild', b.nome))}${ed ? '' : tx('paraMudar')}</p><div class="linha-btn"><button class="btn prim" data-ae="salvar" ${ed && sujo ? '' : 'disabled'}>${tx('salvarArv')}</button>${ed ? '' : `<button class="btn" data-bu-ir="editar">${tx('editarBuild')}</button>`}${sujo ? `<span class="db-nao" style="align-self:center">${tx('naoSalva')}</span>` : ''}</div>`;
    pedir();
    if (window.atualizarSeloBuilder) window.atualizarSeloBuilder();
    levarAoPob();
  }
  // mudou a árvore no Editar (passiva, ascendência, classe, ato): vai para o motor do PoB logo depois (a aba Build já
  // mostra as habilidades que a ascendência dá). Só abrir a tela não manda nada.
  let assinPob = null, tPob = 0;
  function levarAoPob() {
    const m = atual(), nos = Object.keys(m).filter(h => D.nos[h]).sort().map(h => [h, (m[h] && m[h].ws) || 0]);
    const assin = JSON.stringify([st.classe, st.asc, nos]);
    if (assinPob === null || !(window.DQB && DQB.editando)) { assinPob = assin; return; }
    if (assin === assinPob) return;
    assinPob = assin; clearTimeout(tPob);
    tPob = setTimeout(() => { if (window.dqAplicarArvore) window.dqAplicarArvore(st.classe, st.asc, nos); }, 450);
  }
  function centrar() { const n = D.nos[inicio()]; if (n) cam = { x: n[0], y: n[1], s: 0.11 }; }

  // ---------- a parte da build (window.DQB) ----------
  function carregar(b) {
    if (!b) { st.atos = {}; desfazer = []; if (raiz && D) tudo(); return; }
    assinPob = null; st.mexeuGeral = false;   // classe e ascendência só viram "mudança" quando o jogador escolhe
    if (D) { st.classe = D.classes[b.classe] ? b.classe : (st.classe && D.classes[st.classe] ? st.classe : Object.keys(D.classes)[0]); const as = ascsDa(st.classe); st.asc = as.includes(b.ascendencia) ? b.ascendencia : ''; }
    else { st.classe = b.classe || st.classe; st.asc = b.ascendencia || ''; }
    st.atos = JSON.parse(JSON.stringify(b.arvore || {})); st.ato = fases().map(x => x[0]).find(k => st.atos[k] && Object.keys(st.atos[k]).length) || 'a1'; desfazer = [];
    if (D) { centrar(); centroDe = (b.id || '') + '|' + st.classe; } if (raiz) tudo();
  }
  function registrar() {
    if (!window.DQB || registrar.feito) return; registrar.feito = true;
    DQB.registrar('arvore', { estado: () => limpo(st.atos), salvo: s => limpo(s.arvore), carregar });
    DQB.registrar('geral', { estado: () => st.mexeuGeral ? { classe: st.classe, ascendencia: st.asc } : null, salvo: s => st.mexeuGeral ? { classe: s.classe || '', ascendencia: s.ascendencia || '' } : null });
  }

  // ---------- a tela ----------
  window.htmlEditorArvore = () => `<div class="ae">
    <div class="ae-ctl"><select class="ae-classe" aria-label="Classe">${Object.keys(CLS).length ? '' : ''}</select><select class="ae-asc" aria-label="${tx('asc')}"></select><button class="btn ae-desfazer" data-ae="desfazer" title="Ctrl+Z">${tx('desfazer')}</button><button class="btn" data-ae="limpar">${tx('limpar')}</button></div>
    <div class="ae-atos"></div>
    <div class="ae-corpo">
      <div class="ae-palco"><canvas class="ae-cv" aria-label="Árvore de passivas"></canvas><div class="ae-carregando">${tx('carregando')}</div>
        <div class="ae-modo">${[0, 1, 2].map(k => `<button data-ae-ws="${k}" class="${k === st.ws ? 'on' : ''}">${k ? tx('arma', k) : tx('todas')}</button>`).join('')}</div>
        <div class="ae-busca"><input type="text" class="ae-busca-in" placeholder="${esc(tx('busca'))}" aria-label="${esc(tx('busca'))}"></div>
        <div class="ae-leg"><span><i style="background:#E9C46A"></i>${tx('pega')}</span><span><i style="border:2px solid #F2F2F2"></i>${tx('novaAto')}</span><span><i style="background:#FF0037"></i>${tx('arma', 1)}</span><span><i style="background:#2ecc71"></i>${tx('arma', 2)}</span></div>
        <div class="ae-ajuda">${tx('ajuda')}</div></div>
      <aside class="ae-lado">
        <div class="cartao"><div class="rot"><span class="los"></span><span class="ae-rot-ato"></span></div><div class="ae-num"><b class="ae-pontos">0</b><span>${tx('pontosArv')}</span><em class="ae-mais"></em></div>
          <div class="ae-atr"><div style="border-color:#e0524f">${tx('forca')}<b class="ae-f">0</b></div><div style="border-color:#4fbf6f">${tx('destreza')}<b class="ae-d">0</b></div><div style="border-color:#4f8de0">${tx('intel')}<b class="ae-i">0</b></div></div><p class="desc ae-livre" hidden></p></div>
        <div class="cartao ae-lev-c"><div class="rot"><span class="los"></span>${tx('lev')}<button class="btn" data-ae="lev" style="margin-left:auto"></button></div><div class="ae-lev"></div></div>
        <div class="cartao"><div class="rot"><span class="los"></span>${tx('escolhaAsc')}</div><div class="ae-asc-lista"></div>
          <div class="rot ae-asc-rot2"><span class="ae-asc-tit">${tx('asc')} · <span class="ae-asc-nome"></span></span><span class="ae-asc-pts">0/8</span></div><p class="desc ae-asc-dica">${tx('ascMeio')}</p><ul class="ae-asc-skills"></ul></div>
        <div class="cartao"><div class="rot"><span class="los"></span>${tx('novos')}</div><ul class="ae-novos"></ul></div>
        <div class="cartao"><div class="rot"><span class="los"></span>${tx('salvarNa')}</div><div class="ae-reg"></div><div class="ae-ok" hidden></div></div>
      </aside>
    </div></div>`;
  let centroDe = null;
  window.ligarEditorArvore = async el => {
    const minha = el.querySelector('.ae'); if (!minha || minha.dataset.ligado) return; minha.dataset.ligado = '1';
    raiz = minha;
    registrar();
    cv = raiz.querySelector('.ae-cv'); ctx = cv.getContext('2d'); acv = raiz.querySelector('.ae-asc-cv'); actx = acv && acv.getContext('2d');
    if (ro) ro.disconnect();
    ro = new ResizeObserver(() => { dpr = devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; if (acv) { acv.width = acv.clientWidth * dpr; acv.height = acv.clientHeight * dpr; } pedir(); });
    ro.observe(cv); if (acv) ro.observe(acv);
    // as ligações (árvore, ascendência e passivas de escolha) são montadas uma vez por árvore carregada, mesmo que
    // outra parte do app tenha lido a árvore antes (antes disso a ascendência e a árvore não aceitavam clique)
    if (!D || prontoPara !== D) {
      const [A] = await Promise.all([D || window.carregarArvore(), window.carregarArteJogo ? window.carregarArteJogo() : null]);
      D = A; prontoPara = D; viz = {}; vizA = {}; idDe = {};
      for (const [id, h] of Object.entries(D.ids || {})) idDe[h] = id;
      for (const l of D.lig) { (viz[l[0]] = viz[l[0]] || []).push(String(l[1])); (viz[l[1]] = viz[l[1]] || []).push(String(l[0])); }
      for (const l of D.ligAsc) { (vizA[l[0]] = vizA[l[0]] || []).push(String(l[1])); (vizA[l[1]] = vizA[l[1]] || []).push(String(l[0])); }
      acharOpcoes();
      if (window.DQB && DQB.salva) carregar(DQB.salva); else if (!D.classes[st.classe]) st.classe = Object.keys(D.classes)[0];
    }
    if (raiz !== minha || !minha.isConnected) return;   // a tela foi redesenhada enquanto carregava: a chamada nova cuida dela
    const c0 = raiz.querySelector('.ae-carregando'); if (c0) c0.remove();
    raiz.querySelector('.ae-classe').innerHTML = Object.keys(D.classes).map(c => `<option value="${esc(c)}">${esc(window.L !== 'en' && CLS[c] ? `${CLS[c]} (${c})` : c)}</option>`).join('');
    const chave = ((window.DQB && DQB.salva && DQB.salva.id) || '') + '|' + st.classe; if (chave !== centroDe) { centroDe = chave; centrar(); }
    tudo(); eventos();
  };
  // ---------- mouse, teclado e botões ----------
  function dica(h, e, acao) {
    const t = document.getElementById('ae-tip') || Object.assign(document.body.appendChild(document.createElement('div')), { id: 'ae-tip', className: 'ae-tip' });
    if (!h) { t.hidden = true; return; }
    const n = D.nos[h], pt = (ptDe(h) || [])[0], jo = n[2] === 3 && joiaNo(h), bon = bonusNo(h);
    t.innerHTML = jo ? `<b>${esc(jo.nome)}</b><div class="pt">${esc(jo.base)} · ${tx('encaixe')}</div><ul>${(jo.linhas || []).map(l => `<li>${esc(l.t)}</li>`).join('')}</ul>`
      : `<b>${esc(pt || n[3])}</b>${pt && pt !== n[3] ? `<div class="pt">${esc(n[3])}</div>` : ''}${bon.length ? `<ul>${bon.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}${acao ? `<div class="acao">${esc(acao)}</div>` : ''}`;
    t.hidden = false; t.style.left = Math.min(e.clientX + 16, innerWidth - t.offsetWidth - 8) + 'px'; t.style.top = Math.min(e.clientY + 16, innerHeight - t.offsetHeight - 8) + 'px';
  }
  function eventos() {
    let arr = null;
    cv.addEventListener('pointerdown', e => { arr = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moveu: false }; try { cv.setPointerCapture(e.pointerId); } catch {} });
    cv.addEventListener('pointermove', e => {
      if (arr) { const dx = e.clientX - arr.x, dy = e.clientY - arr.y; if (Math.abs(dx) + Math.abs(dy) > 4) arr.moveu = true; if (arr.moveu) { cam.x = arr.cx - dx / cam.s; cam.y = arr.cy - dy / cam.s; pedir(); return; } }
      const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top; let melhor = null, md = Infinity;
      for (const h in D.nos) { const n = D.nos[h]; if (n[6]) continue; const [x, y] = tela(n[0], n[1]); const d = Math.hypot(x - mx, y - my), lim = Math.max(8, (RAIO[n[2]] + 8) * cam.s); if (d < lim && d < md) { md = d; melhor = h; } }
      // a ascendência no meio da árvore tem prioridade (fica por cima)
      const ha = acharAsc(mx, my); if (ha) melhor = null;
      if (ha !== hoverAsc) { hoverAsc = ha; pedir(); }
      if (melhor !== hover) { hover = melhor; caminho = hover && !atual()[hover] ? menorCaminho(hover, atual(), viz, inicio(), outroInicio) || [] : []; pedir(); }
      if (!hover && hoverAsc) { const oA = OPC[hoverAsc] && atual()[hoverAsc] ? opcaoDe(atual(), hoverAsc) : null; dica(hoverAsc, e, D.nos[hoverAsc][2] !== 7 ? (OPC[hoverAsc] ? (oA ? tx('opEscolhida', (ptDe(oA) || [])[0] || D.nos[oA][3]) : atual()[hoverAsc] ? tx('opEscolha') : tx('pegarOp')) : atual()[hoverAsc] ? tx('tirarAsc') : tx('pegarAsc')) : ''); return; }
      dica(hover, e, hover ? (D.nos[hover][2] === 3 && atual()[hover] ? tx('jClique') : ehAtr(D.nos[hover]) ? tx('atrDica') : atual()[hover] ? tx('tirar') : caminho.length ? tx('pegar', caminho.length) : '') : '');
    });
    cv.addEventListener('pointerup', e => { if (arr && !arr.moveu && hoverAsc && !hover && e.button === 0) { ultimoPtr = { clientX: e.clientX, clientY: e.clientY }; clicarAsc(hoverAsc); arr = null; return; } if (arr && !arr.moveu && hover && e.button === 0) { ultimoClique = { clientX: e.clientX, clientY: e.clientY }; clicar(hover); ultimoClique = null; } arr = null; });
    cv.addEventListener('pointerleave', () => { hover = null; hoverAsc = null; caminho = []; dica(null); pedir(); });
    cv.addEventListener('contextmenu', e => { e.preventDefault(); if (hover) clicar(hover, true); });
    cv.addEventListener('wheel', e => { e.preventDefault(); const r = cv.getBoundingClientRect(), mx = e.clientX - r.left - W / 2, my = e.clientY - r.top - H / 2, wx = cam.x + mx / cam.s, wy = cam.y + my / cam.s; cam.s = Math.min(0.6, Math.max(0.02, cam.s * (e.deltaY < 0 ? 1.15 : 1 / 1.15))); cam.x = wx - mx / cam.s; cam.y = wy - my / cam.s; pedir(); }, { passive: false });
    if (acv) acv.addEventListener('mousemove', e => { if (!ascT) return; const r = acv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top; const k = ascT.hs.find(k => { const [x, y] = ascT.T(D.nos[k][0], D.nos[k][1]); return Math.hypot(x - mx, y - my) < 16; }); if ((k || '') !== acv.dataset.h) { acv.dataset.h = k || ''; pedir(); } dica(k, e, k && D.nos[k][2] !== 7 ? (atual()[k] ? tx('tirarAsc') : tx('pegarAsc')) : ''); });
    if (acv) acv.addEventListener('mouseleave', () => { dica(null); acv.dataset.h = ''; pedir(); });
    if (acv) acv.addEventListener('click', () => { if (acv.dataset.h) clicarAsc(acv.dataset.h); });
    raiz.addEventListener('click', async ev => {
      const c = s => ev.target.closest(s); let el;
      if ((el = c('[data-ae-ato]'))) { const k = el.dataset.aeAto; if (k !== st.ato) { const vz = !st.atos[k] || !Object.keys(st.atos[k]).length; st.ato = k; if (vz && window.DQB && DQB.editando) { const a = anterior(); if (Object.keys(a).length) st.atos[k] = JSON.parse(JSON.stringify(a)); } } return tudo(); }
      if ((el = c('[data-ae-ws]'))) { st.ws = +el.dataset.aeWs; raiz.querySelectorAll('[data-ae-ws]').forEach(b => b.classList.toggle('on', b === el)); return; }
      if ((el = c('[data-ae-ir]'))) { const n = D.nos[el.dataset.aeIr]; if (n && !n[6]) { cam.x = n[0]; cam.y = n[1]; cam.s = Math.max(cam.s, 0.2); pedir(); } return; }
      if ((el = c('[data-ae-lev]'))) { lev.ate = +el.dataset.aeLev; irLev(true); return tudo(); }
      if ((el = c('[data-ae-asc]'))) return trocarAsc(el.dataset.aeAsc);
      if ((el = c('[data-ae]'))) {
        const a = el.dataset.ae;
        if (a === 'desfazer') { if (!pode()) return; const s = desfazer.pop(); if (s) { st.atos = JSON.parse(s); tudo(); } return; }
        if (a === 'lev') { lev.on = !lev.on; lev.ate = null; localStorage.setItem('dq-leveling', lev.on ? '1' : '0'); return tudo(); }
        if (a === 'levMenos' || a === 'levMais') { lev.ate = Math.max(0, Math.min(lev.lista.length, levAte() + (a === 'levMais' ? 1 : -1))); irLev(); return tudo(); }
        if (a === 'levTodos') { lev.ate = null; return tudo(); }
        if (a === 'limpar') { if (!pode()) return; guardar(); st.atos[st.ato] = {}; return tudo(); }
        if (a === 'salvar' && window.DQB) { await DQB.salvarParte(['geral', 'arvore']); avisar(tx('salva', (DQB.ativa() || {}).nome || '')); return tudo(); }
      }
      if ((el = c('[data-bu-ir]'))) { const b = document.querySelector('[data-bu="editar"]'); if (b) b.click(); else if (window.DQB) { DQB.editando = true; tudo(); } }
    });
    raiz.querySelector('.ae-classe').addEventListener('change', e => { if (!pode()) { e.target.value = st.classe; return; } guardar(); st.mexeuGeral = true; st.classe = e.target.value; st.asc = ascsDa(st.classe)[0] || ''; st.atos = {}; st.ato = 'a1'; centrar(); tudo(); });
    raiz.querySelector('.ae-asc').addEventListener('change', e => trocarAsc(e.target.value));
    raiz.addEventListener('input', e => { if (e.target.classList && e.target.classList.contains('ae-lev-r')) { lev.ate = +e.target.value; cartaoLevSo(); pedir(); } });
    raiz.querySelector('.ae-busca-in').addEventListener('input', e => { busca = e.target.value.trim().toLowerCase(); pedir(); });
  }
  // leva a câmera até a passiva do ponto atual do caminho (ou a próxima), sem sair do zoom de quem está olhando
  function irLev(naPropria) { const x = lev.lista[Math.max(0, levAte() - (naPropria ? 1 : 0))] || lev.lista[levAte() - 1]; const n = x && D.nos[x.h]; if (n) { cam.x = n[0]; cam.y = n[1]; cam.s = Math.max(cam.s, 0.12); pedir(); } }
  // a barra arrastando: redesenha só o cartão (sem perder o arraste do controle)
  function cartaoLevSo() { cartaoLeveling(); }
  function trocarAsc(a) { if (a === st.asc) return; if (!pode()) return tudo(); guardar(); st.mexeuGeral = true; st.asc = a; for (const m of Object.values(st.atos)) for (const k of Object.keys(m)) if (D.nos[k] && D.nos[k][6]) delete m[k]; tudo(); }
  document.addEventListener('keydown', e => { if (raiz && raiz.isConnected && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); const b = raiz.querySelector('[data-ae="desfazer"]'); if (b) b.click(); } });
  window.addEventListener('dq-build', () => { if (raiz && raiz.isConnected && D) tudo(); });
})();
