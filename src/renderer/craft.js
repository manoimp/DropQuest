// Tela de Crafting: escolher uma base, usar currencies, essences, omens, runas e o Abismo e ver o item mudar,
// com as chances de cada modificador, alvos, histórico e desfazer. As regras ficam no craft-motor.js.
// A tela é montada uma vez e só se redesenha quando o jogador mexe (não acompanha o relógio do app).
(function () {
  const esc = window.esc;
  const T = {
    pt: { tit: 'Crafting', sub: 'Teste currencies, essences e omens num item sem gastar nada.', carregando: 'Carregando os dados de crafting…',
      classe: 'Tipo de item', base: 'Base', nivel: 'Nível do item', novo: 'Novo item', desfazer: 'Desfazer', recomecar: 'Recomeçar', montar: 'Montar à mão',
      montarDica: 'Montar à mão: clique num modificador da lista para pôr no item; no item, ✕ tira e 🔒 fratura.', moeda: 'Currency', soUteis: 'Só as que dá para usar agora',
      omensAtivos: 'Presságios ativos', nenhum: 'nenhum', prefixos: 'Prefixos', sufixos: 'Sufixos', possiveis: 'Modificadores', alvos: 'Alvos', historico: 'Histórico',
      guia: 'Guia', guiaTit: 'Guia do Crafting', buscaMoeda: 'Buscar currency (texto ou regex)', buscaMod: 'Buscar modificador (texto ou regex)', buscaGuia: 'Buscar no guia (texto ou regex)', regexRuim: 'regex com erro: buscando como texto', copiarRegex: 'Copiar regex para o jogo', copiado: 'Copiado! Cole na caixa de busca do jogo (Ctrl+F no baú ou no vendedor).', regexLonga: 'Passou de 250 caracteres: o jogo corta o resto. Marque menos alvos.', nadaAchado: 'Nada encontrado.', fechar: 'Fechar',
      todos: 'Todos', agrupar: 'Agrupar por tipo (tiers dentro)', prefixo: 'Prefixo', sufixo: 'Sufixo', soPodem: 'Só os que podem sair', chance: 'Chance', nivelMod: 'nv', semAlvos: 'Marque ☆ nos modificadores que você quer: aqui aparece a chance de cada orb acertar um deles na próxima tentativa.',
      proxima: 'Chance na próxima tentativa', semHist: 'Nenhum passo ainda.', voltarAqui: 'Voltar para aqui', gastos: 'Gasto', gastoNada: 'nada ainda',
      poco: 'Poço das Almas: escolha o modificador profano', sortear: 'Sortear de novo (Ecos Abissais)', oculto: 'Modificador profano oculto · revele no Poço das Almas',
      corrompido: 'Corrompido', espelhado: 'Espelhado', fraturado: 'fraturado', profano: 'profano', qualidade: 'Qualidade', soquetes: 'Soquetes', req: 'Requer nível',
      normal: 'Normal', magic: 'Mágico', rare: 'Raro', pesos: 'Chances estimadas pela comunidade (poe2db, Krakenbul, Prohibited Library) · dados do jogo', vaal: { nada: 'O Vaal não mudou nada (mas corrompeu).', encanto: 'O Vaal deu um encantamento de corrupção.', valores: 'O Vaal sorteou os valores de novo.', soquete: 'O Vaal deu um soquete a mais.' },
      erros: { 'precisa-normal': 'Precisa de um item normal.', 'precisa-magico': 'Precisa de um item mágico.', 'precisa-raro': 'Precisa de um item raro.', 'precisa-normal-magico': 'Precisa de um item normal ou mágico.', 'precisa-magico-raro': 'Precisa de um item mágico ou raro.',
        cheio: 'Não há espaço para outro modificador.', 'sem-mod': 'Nenhum modificador pode sair neste item.', 'nada-remover': 'Nada para remover.', 'sem-mods': 'O item não tem modificadores.', 'precisa-4-mods': 'Precisa de um raro com pelo menos 4 modificadores.',
        'ja-fraturado': 'O item já tem um modificador fraturado.', 'base-errada': 'Não serve para esta base.', 'sem-espaco': 'Sem espaço para o modificador garantido.', 'qualidade-max': 'A qualidade já está no máximo.', 'soquetes-max': 'Já tem o máximo de soquetes.',
        'sem-soquete-livre': 'Precisa de um soquete livre.', corrompido: 'O item está corrompido.', espelhado: 'O item está espelhado.', 'ja-profano': 'Já tem um modificador profano para revelar.', 'nivel-alto': 'O nível do item é alto demais para este osso.',
        'nada-revelar': 'Nada para revelar: use um osso antes.', 'sem-eco': 'Precisa do Presságio dos Ecos Abissais ativo ao revelar.', 'ja-revelado': 'Já revelado: escolha uma das opções.', familia: 'Já tem um modificador da mesma família.', 'nao-suportado': 'Ainda não simulado.' } },
    en: { tit: 'Crafting', sub: 'Try currencies, essences and omens on an item without spending anything.', carregando: 'Loading crafting data…',
      classe: 'Item type', base: 'Base', nivel: 'Item level', novo: 'New item', desfazer: 'Undo', recomecar: 'Start over', montar: 'Build by hand',
      montarDica: 'Build by hand: click a modifier in the list to add it; on the item, ✕ removes and 🔒 fractures.', moeda: 'Currency', soUteis: 'Only usable right now',
      omensAtivos: 'Active omens', nenhum: 'none', prefixos: 'Prefixes', sufixos: 'Suffixes', possiveis: 'Modifiers', alvos: 'Targets', historico: 'History',
      guia: 'Guide', guiaTit: 'Crafting guide', buscaMoeda: 'Search currency (text or regex)', buscaMod: 'Search modifier (text or regex)', buscaGuia: 'Search the guide (text or regex)', regexRuim: 'regex error: searching as text', copiarRegex: 'Copy regex for the game', copiado: 'Copied! Paste it in the game search box (Ctrl+F at the stash or vendor).', regexLonga: 'Over 250 characters: the game cuts the rest. Mark fewer targets.', nadaAchado: 'Nothing found.', fechar: 'Close',
      todos: 'All', agrupar: 'Group by type (tiers inside)', prefixo: 'Prefix', sufixo: 'Suffix', soPodem: 'Only those that can roll', chance: 'Chance', nivelMod: 'lv', semAlvos: 'Mark ☆ on the modifiers you want: this shows the chance of each orb hitting one of them on the next try.',
      proxima: 'Chance on the next try', semHist: 'No steps yet.', voltarAqui: 'Go back here', gastos: 'Spent', gastoNada: 'nothing yet',
      poco: 'Well of Souls: pick the desecrated modifier', sortear: 'Reroll (Abyssal Echoes)', oculto: 'Hidden desecrated modifier · reveal it at the Well of Souls',
      corrompido: 'Corrupted', espelhado: 'Mirrored', fraturado: 'fractured', profano: 'desecrated', qualidade: 'Quality', soquetes: 'Sockets', req: 'Requires level',
      normal: 'Normal', magic: 'Magic', rare: 'Rare', pesos: 'Chances estimated by the community (poe2db, Krakenbul, Prohibited Library) · game data', vaal: { nada: 'The Vaal changed nothing (but corrupted it).', encanto: 'The Vaal added a corruption enchantment.', valores: 'The Vaal rerolled the values.', soquete: 'The Vaal added an extra socket.' },
      erros: { 'precisa-normal': 'Needs a normal item.', 'precisa-magico': 'Needs a magic item.', 'precisa-raro': 'Needs a rare item.', 'precisa-normal-magico': 'Needs a normal or magic item.', 'precisa-magico-raro': 'Needs a magic or rare item.',
        cheio: 'No room for another modifier.', 'sem-mod': 'No modifier can roll on this item.', 'nada-remover': 'Nothing to remove.', 'sem-mods': 'The item has no modifiers.', 'precisa-4-mods': 'Needs a rare with at least 4 modifiers.',
        'ja-fraturado': 'The item already has a fractured modifier.', 'base-errada': 'Not for this base.', 'sem-espaco': 'No room for the guaranteed modifier.', 'qualidade-max': 'Quality is already at maximum.', 'soquetes-max': 'Already at maximum sockets.',
        'sem-soquete-livre': 'Needs a free socket.', corrompido: 'The item is corrupted.', espelhado: 'The item is mirrored.', 'ja-profano': 'Already has a desecrated modifier to reveal.', 'nivel-alto': 'Item level too high for this bone.',
        'nada-revelar': 'Nothing to reveal: use a bone first.', 'sem-eco': 'Needs the Omen of Abyssal Echoes active when revealing.', 'ja-revelado': 'Already revealed: pick one of the options.', familia: 'Already has a modifier of the same family.', 'nao-suportado': 'Not simulated yet.' } }
  };
  const tx = k => (T[window.L] || T.pt)[k];
  const LG = () => (window.L === 'en' ? 'en' : 'pt');
  const nmTxt = o => window.duploTxt(o.en, o.pt);
  const ICONE = p => p ? 'https://cdn.poe2db.tw/image/' + p + '.webp' : '';
  const CATS = [['orb', 'Orbs', 'Orbes'], ['essence', 'Essences', 'Essências'], ['omen', 'Omens', 'Presságios'], ['abyss', 'Abyss', 'Abismo'], ['catalyst', 'Catalysts', 'Catalisadores'], ['liquid', 'Liquid Emotions', 'Emoções Líquidas'],
    ['quality', 'Quality', 'Qualidade'], ['socket', 'Sockets', 'Soquetes'], ['augment', 'Runes / Soul Cores', 'Runas / Núcleos'], ['alloy', 'Alloys', 'Ligas'], ['special', 'Special', 'Especial']];

  let D = null, M = null, raiz = null, st = null, tierCache = {};
  const guiaEl = document.createElement('div'); guiaEl.id = 'cf-guia-raiz';
  const estadoInicial = () => {
    const base = Math.max(0, D.bases.findIndex(b => b.nome.en === 'Gold Ring'));
    const item = M.novo(base, 82);
    return { base, ilvl: 82, item, original: item, hist: [], omens: [], sel: 'exalt', cat: 'orb', soUteis: false, aba: 'pool', lado: 'all', soPodem: true, agrupar: true, buscaMoeda: '', buscaMod: '', buscaGuia: '', guia: false, regexMsg: '', abertos: [], alvos: [], montar: false, msg: '', msgErro: false, cls: D.bases[base].cls };
  };

  // ---------- busca por texto ou regex ----------
  function filtro(q) {
    q = String(q || '').trim(); if (!q) return { ok: true, testa: () => true };
    // flag s: o ponto também passa por quebra de linha (descrições têm várias linhas)
    try { const re = new RegExp(q, 'is'); return { ok: true, testa: t => re.test(t) }; }
    catch { const l = q.toLowerCase(); return { ok: false, testa: t => String(t).toLowerCase().includes(l) }; }
  }
  const caixaBusca = (id, valor, dica, f) => `<div class="cf-busca"><input id="${id}" type="search" spellcheck="false" placeholder="${esc(dica)}" value="${esc(valor)}">${f && !f.ok ? `<small>${tx('regexRuim')}</small>` : ''}</div>`;
  // regex para a caixa de busca do jogo: um pedaço curto e único do texto de cada alvo (sem números)
  function regexDoJogo() {
    const L = LG(), vistos = new Set(), partes = [];
    for (const id of st.alvos) {
      const d = M.MODS[id], fam = d.lado + d.familia.join('+'); if (vistos.has(fam)) continue; vistos.add(fam);
      // o pedaço mais longo do texto entre os números, sem cortar palavras do meio (o jogo busca o texto exato)
      const linha = (M.faixa(d, L)[0] || '').replace(/[()]/g, ' ');
      const pedacos = linha.split(/[+-]?\d+(?:\.\d+)?(?:[–-]\d+(?:\.\d+)?)?%?/).map(x => x.replace(/[+%]/g, ' ').replace(/\s+/g, ' ').trim());
      let trecho = pedacos.sort((a, b) => b.length - a.length)[0] || '';
      trecho = trecho.replace(/^(?:(?:à|a|ao|de|do|da|em|e|to|of|the|by|and|with)\s+)+/i, '').replace(/\s+(?:à|a|ao|de|do|da|em|e|to|of|the|by|and|with)$/i, '').toLowerCase();
      if (trecho.length > 30) trecho = trecho.slice(0, 30).replace(/\s+\S*$/, '');
      if (trecho) partes.push(trecho.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    }
    return partes.length ? '"' + partes.join('|') + '"' : '';
  }

  // ---------- auxiliares ----------
  function tier(baseIdx, id) {
    const k = baseIdx + '|' + id; if (k in tierCache) return tierCache[k];
    const m = M.MODS[id], b = D.bases[baseIdx];
    const irmaos = b.mods.map(x => [x, M.MODS[x]]).filter(([, x]) => x && x.tipo === m.tipo && x.lado === m.lado && x.familia[0] === m.familia[0]).sort((a, c) => c[1].nivel - a[1].nivel);
    return (tierCache[k] = Math.max(1, irmaos.findIndex(([x]) => x === id) + 1));
  }
  const nomeAcao = id => { const a = M.ACOES[id] || M.OMENS[id]; return a ? nmTxt(a.nome) : id; };
  function aplicar(id) {
    const r = M.aplicar(st.item, id, { omens: st.omens });
    if (!r.ok) { st.msg = (tx('erros')[r.msg] || r.msg); st.msgErro = true; return desenhar(); }
    st.hist.push({ item: st.item, acao: id, omens: r.usados });
    st.item = r.item; st.sel = id; st.omens = st.omens.filter(o => !r.usados.includes(o));
    st.msg = (r.usados.length ? '✦ ' + r.usados.map(nomeAcao).join(', ') + ' · ' : '') + (r.vaal ? tx('vaal')[r.vaal] : nomeAcao(id)); st.msgErro = false;
    desenhar();
  }
  function trocarItem(item, msg) { st.hist.push({ item: st.item, acao: null, msg }); st.item = item; desenhar(); }

  // ---------- partes da tela ----------
  function htmlEscolha() {
    const classes = [...new Map(D.bases.filter(b => b.mods.length).map(b => [b.cls, b.classe])).entries()].sort((a, b) => nmTxt(a[1]).localeCompare(nmTxt(b[1])));
    const bases = D.bases.map((b, i) => [i, b]).filter(([, b]) => b.cls === st.cls && b.mods.length).sort((a, b) => (a[1].req.level || 0) - (b[1].req.level || 0));
    return `<div class="cf-escolha">
      <label>${tx('classe')}<select id="cf-cls">${classes.map(([c, n]) => `<option value="${c}" ${c === st.cls ? 'selected' : ''}>${esc(nmTxt(n))}</option>`).join('')}</select></label>
      <label>${tx('base')}<select id="cf-base">${bases.map(([i, b]) => `<option value="${i}" ${i === st.base ? 'selected' : ''}>${esc(nmTxt(b.nome))}${b.req.level ? ' · ' + b.req.level : ''}</option>`).join('')}</select></label>
      <label>${tx('nivel')}<input id="cf-ilvl" type="number" min="1" max="100" value="${st.ilvl}"></label>
      <button class="btn prim" id="cf-novo">${tx('novo')}</button></div>`;
  }
  function htmlMoedas() {
    let itens;
    if (st.cat === 'omen') itens = D.omens.map(o => ({ id: o.id, o, omen: true }));
    else itens = D.acoes.filter(a => a.cat === st.cat && a.op !== 'reroll-reveal').map(a => ({ id: a.id, o: a }));
    const fM = filtro(st.buscaMoeda);
    if (st.buscaMoeda.trim()) {
      itens = [...D.acoes.filter(a => a.op !== 'reroll-reveal').map(a => ({ id: a.id, o: a })), ...D.omens.map(o => ({ id: o.id, o, omen: true }))]
        .filter(({ o }) => fM.testa([o.nome.pt, o.nome.en, (o.desc || {}).pt, (o.desc || {}).en].join(' · ')));
    }
    if (st.soUteis && st.cat !== 'omen') itens = itens.filter(x => x.omen || M.podeUsar(st.item, x.id) || x.o.op === 'reveal');
    const tiles = itens.map(({ id, o, omen }) => {
      const on = omen ? st.omens.includes(id) : st.sel === id;
      return `<button class="cf-moeda ${on ? 'on' : ''} ${omen ? 'omen' : ''}" data-${omen ? 'omen' : 'acao'}="${esc(id)}" title="${esc(nmTxt(o.nome) + (o.desc ? ' — ' + (o.desc[LG()] || o.desc.en || '').replace(/\[[^|\]]*\|([^\]]+)\]/g, '$1').replace(/\[([^\]]+)\]/g, '$1') : ''))}">
        ${o.icone ? `<img src="${ICONE(o.icone)}" alt="" loading="lazy">` : '<i class="cf-sem-ic">✦</i>'}<span>${esc(o.nome[LG()] || o.nome.en)}</span>${o.min ? `<em>${o.min}+</em>` : ''}</button>`;
    }).join('');
    return `${caixaBusca('cf-busca-moeda', st.buscaMoeda, tx('buscaMoeda'), fM)}<div class="cf-cats ${st.buscaMoeda.trim() ? 'apagado' : ''}">${CATS.map(([k, en, pt]) => `<button class="${st.cat === k ? 'on' : ''}" data-cat="${k}">${window.L === 'en' ? en : pt}</button>`).join('')}</div>
      <label class="cf-check"><input type="checkbox" id="cf-uteis" ${st.soUteis ? 'checked' : ''}> ${tx('soUteis')}</label>
      <div class="cf-moedas">${tiles || `<p class="desc">${tx('nadaAchado')}</p>`}</div>`;
  }
  function linhaMod(m, i) {
    if (m.oculto) return `<li class="cf-mod oculto"><b class="cf-ps">${m.lado === 'prefix' ? 'P' : 'S'}</b><span>${tx('oculto')}${m.faccao ? ' · ' + esc(m.faccao) : ''}</span></li>`;
    const d = M.MODS[m.id], L = LG(), lin = M.linhas(d, m.v, L);
    const cls = [m.fraturado ? 'frat' : '', m.profano ? 'prof' : '', d.tipo === 'essence' ? 'ess' : '', m.liga ? 'liga' : '', m.criado ? 'criado' : ''].join(' ');
    return `<li class="cf-mod ${cls}" title="${esc(M.faixa(d, L).join(' · '))}"><b class="cf-ps">${d.lado === 'prefix' ? 'P' : 'S'}</b><em class="cf-t">T${tier(st.item.base, m.id)}</em>
      <span>${lin.map(esc).join('<br>')}${m.fraturado ? ` <i>(${tx('fraturado')})</i>` : ''}${m.profano ? ` <i>(${tx('profano')})</i>` : ''}</span>
      ${st.montar ? `<button class="cf-mini" data-fraturar="${i}" title="🔒">🔒</button><button class="cf-mini" data-tirar="${i}" title="✕">✕</button>` : ''}</li>`;
  }
  function htmlItem() {
    const it = st.item, b = D.bases[it.base], L = LG(), lim = M.limites(it), rot = D.rotulos[L] || D.rotulos.en;
    const conta = lado => it.mods.filter(m => (m.lado || (M.MODS[m.id] || {}).lado) === lado).length;
    const props = Object.entries(b.stats || {}).filter(([k]) => rot[k]).map(([k, v]) => `<div>${esc(rot[k])}: <b>${esc(Array.isArray(v) ? v.join('–') : v)}</b></div>`).join('');
    const imp = M.implicitosTexto(it, L), ench = it.enchants.flatMap(e => M.linhas(D.enchants[e.id], e.v, L));
    const qTipo = it.tipoQualidade ? ' · ' + esc(((D.qualidades.find(q => q.id === it.tipoQualidade) || {}).tags || []).join('/')) : '';
    const oc = it.mods.find(m => m.oculto && m.opcoes);
    return `<div class="cf-item r-${it.raridade} ${it.corrompido ? 'corr' : ''}">
      <div class="cf-cab"><img src="${ICONE(b.icone)}" alt=""><div><b>${esc(nmTxt(b.nome))}</b><small>${esc(nmTxt(b.classe))} · ${tx(it.raridade)} · ${tx('nivel')} ${it.ilvl}</small></div></div>
      ${props || it.qualidade ? `<div class="cf-props">${it.qualidade ? `<div>${tx('qualidade')}: <b>+${it.qualidade}%</b>${qTipo}</div>` : ''}${props}</div>` : ''}
      ${b.req.level ? `<div class="cf-req">${tx('req')} ${b.req.level}</div>` : ''}
      ${ench.length ? `<div class="cf-ench">${ench.map(esc).join('<br>')}</div>` : ''}
      ${imp.length ? `<div class="cf-imp">${imp.map(esc).join('<br>')}</div>` : ''}
      ${it.soquetes ? `<div class="cf-soq">${tx('soquetes')}: ${'◆'.repeat(it.runas.length)}${'◇'.repeat(Math.max(0, it.soquetes - it.runas.length))}${it.runas.map(r => `<div>${M.runaTexto(r, it, L).map(esc).join('<br>')}</div>`).join('')}</div>` : ''}
      <ul class="cf-mods">${it.mods.map(linhaMod).join('') || '<li class="cf-mod vazio">—</li>'}</ul>
      ${it.corrompido ? `<div class="cf-flag">${tx('corrompido')}</div>` : ''}${it.espelhado ? `<div class="cf-flag esp">${tx('espelhado')}</div>` : ''}
    </div>
    <div class="cf-cont"><span>${tx('prefixos')} <b>${conta('prefix')} / ${lim.prefix}</b></span><span>${tx('sufixos')} <b>${conta('suffix')} / ${lim.suffix}</b></span></div>
    ${oc ? `<div class="cf-poco"><div class="rot">${tx('poco')}</div>${oc.opcoes.map(id => `<button class="cf-opc" data-escolher="${esc(id)}">${M.linhas(M.MODS[id], M.MODS[id].stats.map(s => Math.round((s[1] + s[2]) / 2)), L).map(esc).join('<br>')}<small>${esc(M.faixa(M.MODS[id], L).join(' · '))}</small></button>`).join('')}
      ${oc.eco ? `<button class="btn" data-acao="reroll-reveal">${tx('sortear')}</button>` : ''}</div>` : ''}
    <div class="cf-msg ${st.msgErro ? 'erro' : ''}">${esc(st.msg || '')}</div>
    <div class="cf-botoes"><button class="btn" id="cf-desfazer" ${st.hist.length ? '' : 'disabled'}>↶ ${tx('desfazer')}</button><button class="btn" id="cf-recomecar">↺ ${tx('recomecar')}</button>
      <button class="btn ${st.montar ? 'prim' : ''}" id="cf-montar">✎ ${tx('montar')}</button></div>
    ${st.montar ? `<p class="desc">${tx('montarDica')}</p>` : ''}
    <div class="cf-omens"><span>${tx('omensAtivos')}:</span> ${st.omens.length ? st.omens.map(o => `<button class="cf-chip" data-omen="${esc(o)}">${esc(nomeAcao(o))} ✕</button>`).join('') : `<i>${tx('nenhum')}</i>`}</div>
    <div class="cf-gastos"><span>${tx('gastos')}:</span> ${Object.keys(it.gastos).length ? Object.entries(it.gastos).map(([id, n]) => `<span class="cf-chip">${esc(nomeAcao(id))} ×${n}</span>`).join('') : `<i>${tx('gastoNada')}</i>`}</div>`;
  }
  // chances: para a currency escolhida (se ela adiciona modificador) ou para um exaltado/transmutação genéricos
  function chancesAgora() {
    const it = st.item, a = M.ACOES[st.sel] || M.ACOES.exalt, os = M.omensDaAcao(a, st.omens);
    let base = it;
    if (it.raridade === 'normal') base = { ...it, raridade: 'magic' };
    else if (it.raridade === 'magic' && (a.op === 'regal' || it.mods.length >= 2)) base = { ...it, raridade: 'rare' };
    const lado = (os.find(o => /-side$/.test(o.efeito)) || {}).lado || null;
    return Object.fromEntries(M.elegiveis(base, { min: ['transmute', 'augment', 'regal', 'exalt', 'chaos'].includes(a.op) ? a.min || 0 : 0, lado, catalisar: os.some(o => o.efeito === 'catalyse') }).map(x => [x.id, x.chance]));
  }
  function grupos(ids, ch) {
    const g = new Map(), L = LG();
    for (const id of ids) {
      const d = M.MODS[id], k = d.lado + '|' + d.familia.join('+');
      if (!g.has(k)) g.set(k, { chave: k, ids: [], chance: 0, texto: M.faixa(d, L).map(l => l.replace(/\(?-?\d+(?:\.\d+)?(?:[–-]-?\d+(?:\.\d+)?\))?/g, '#')).join(' / ') });
      const x = g.get(k); x.ids.push(id); x.chance += ch[id] || 0;
    }
    return [...g.values()].map(x => ({ ...x, ids: x.ids.sort((a, b) => M.MODS[b].nivel - M.MODS[a].nivel) })).sort((a, b) => b.chance - a.chance);
  }
  function htmlLado() {
    const abas = [['pool', tx('possiveis')], ['alvos', tx('alvos') + (st.alvos.length ? ` (${st.alvos.length})` : '')], ['hist', tx('historico') + ` (${st.hist.length})`]];
    let corpo = '';
    if (st.aba === 'pool') {
      const it = st.item, b = D.bases[it.base], ch = chancesAgora(), L = LG();
      let ids = b.mods.filter(id => M.MODS[id] && M.MODS[id].tipo === 'natural' && M.MODS[id].nivel <= it.ilvl);
      if (st.lado !== 'all') ids = ids.filter(id => M.MODS[id].lado === st.lado);
      if (st.soPodem) ids = ids.filter(id => ch[id]);
      const fP = filtro(st.buscaMod);
      if (st.buscaMod.trim()) ids = ids.filter(id => fP.testa([...M.faixa(M.MODS[id], 'pt'), ...M.faixa(M.MODS[id], 'en')].join(' · ')));
      ids.sort((x, y) => (ch[y] || 0) - (ch[x] || 0) || M.MODS[y].nivel - M.MODS[x].nivel);
      corpo = `${caixaBusca('cf-busca-mod', st.buscaMod, tx('buscaMod'), fP)}<div class="cf-filtros">${[['all', tx('todos')], ['prefix', tx('prefixo')], ['suffix', tx('sufixo')]].map(([k, n]) => `<button class="${st.lado === k ? 'on' : ''}" data-lado="${k}">${n}</button>`).join('')}
          <label class="cf-check"><input type="checkbox" id="cf-sopodem" ${st.soPodem ? 'checked' : ''}> ${tx('soPodem')}</label></div>
        <div class="cf-nota">${tx('chance')} · ${esc(nomeAcao(st.sel))}</div>
        <label class="cf-check"><input type="checkbox" id="cf-agrupar" ${st.agrupar ? 'checked' : ''}> ${tx('agrupar')}</label>
        <ul class="cf-pool">${(st.agrupar ? grupos(ids, ch) : ids.map(id => ({ chave: id, ids: [id], chance: ch[id] || 0 }))).slice(0, 250).map(g => {
          const id = g.ids[0], d = M.MODS[id], aberto = st.agrupar && st.abertos.includes(g.chave), varios = g.ids.length > 1;
          const linhaTier = x => `<li class="cf-tier ${ch[x] ? '' : 'nao'} ${st.montar ? 'clicavel' : ''}" ${st.montar ? `data-por="${esc(x)}"` : ''}><button class="cf-estrela ${st.alvos.includes(x) ? 'on' : ''}" data-alvo="${esc(x)}">${st.alvos.includes(x) ? '★' : '☆'}</button><em class="cf-t">T${tier(it.base, x)}</em><span>${M.faixa(M.MODS[x], L).map(esc).join('<br>')}<small>${tx('nivelMod')} ${M.MODS[x].nivel}</small></span><b class="cf-pct">${ch[x] ? (ch[x] * 100).toFixed(ch[x] < 0.01 ? 2 : 1) + '%' : '—'}</b></li>`;
          if (st.agrupar && varios) {
            const todosAlvo = g.ids.every(x => st.alvos.includes(x));
            return `<li class="cf-grupo ${g.chance ? '' : 'nao'}"><button class="cf-estrela ${todosAlvo ? 'on' : ''}" data-alvo-grupo="${esc(g.ids.join(','))}">${todosAlvo ? '★' : '☆'}</button><b class="cf-ps">${d.lado === 'prefix' ? 'P' : 'S'}</b>
              <span data-abrir="${esc(g.chave)}" class="cf-abrir">${esc(g.texto)}<small>${aberto ? '▾' : '▸'} ${g.ids.length} tiers · ${tx('nivelMod')} ${Math.min(...g.ids.map(x => M.MODS[x].nivel))}–${Math.max(...g.ids.map(x => M.MODS[x].nivel))}</small></span><b class="cf-pct">${g.chance ? (g.chance * 100).toFixed(g.chance < 0.01 ? 2 : 1) + '%' : '—'}</b></li>${aberto ? g.ids.map(linhaTier).join('') : ''}`;
          }
          return linhaTier(id).replace('cf-tier', '');
        }).join('') || `<li class="nao">${tx('nadaAchado')}</li>`}</ul>`;
    } else if (st.aba === 'alvos') {
      if (!st.alvos.length) corpo = `<p class="desc">${tx('semAlvos')}</p>`;
      else {
        const L = LG(), orbs = D.acoes.filter(a => ['transmute', 'augment', 'regal', 'exalt', 'chaos'].includes(a.op));
        const linhasCh = orbs.filter(a => M.podeUsar(st.item, a.id)).map(a => [a, M.chanceAlvo(st.item, a.id, st.alvos, st.omens)]).filter(([, c]) => c != null);
        corpo = `<ul class="cf-pool">${st.alvos.map(id => `<li><button class="cf-estrela on" data-alvo="${esc(id)}">★</button><span>${M.faixa(M.MODS[id], L).map(esc).join('<br>')}</span></li>`).join('')}</ul>
          <div class="rot" style="margin-top:12px">${tx('proxima')}</div>
          <div class="cf-regex"><button class="btn" id="cf-copiar-regex">⧉ ${tx('copiarRegex')}</button><code>${esc(regexDoJogo())}</code>${regexDoJogo().length > 250 ? `<small class="erro">${tx('regexLonga')}</small>` : ''}${st.regexMsg ? `<small>${esc(st.regexMsg)}</small>` : ''}</div>
          <ul class="cf-alvoch">${linhasCh.length ? linhasCh.map(([a, c]) => `<li><img src="${ICONE(a.icone)}" alt=""><span>${esc(a.nome[L] || a.nome.en)}</span><b>${(c * 100).toFixed(c < 0.01 ? 2 : 1)}%</b></li>`).join('') : '<li>—</li>'}</ul>`;
      }
    } else {
      corpo = st.hist.length ? `<ol class="cf-hist">${st.hist.map((h, i) => `<li><span>${i + 1}. ${esc(h.acao ? nomeAcao(h.acao) : h.msg || '✎')}${h.omens && h.omens.length ? ' ✦' : ''}</span><button class="cf-mini" data-voltar="${i}" title="${tx('voltarAqui')}">↶</button></li>`).join('')}</ol>` : `<p class="desc">${tx('semHist')}</p>`;
    }
    return `<div class="cf-abas">${abas.map(([k, n]) => `<button class="${st.aba === k ? 'on' : ''}" data-aba="${k}">${n}</button>`).join('')}</div>${corpo}`;
  }

  const LIVRO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4.5C3 3.7 3.7 3 4.5 3H10c1.1 0 2 .9 2 2v15c0-.8-.7-1.5-1.5-1.5h-6C3.7 18.5 3 17.8 3 17zM21 4.5c0-.8-.7-1.5-1.5-1.5H14c-1.1 0-2 .9-2 2v15c0-.8.7-1.5 1.5-1.5h6c.8 0 1.5-.7 1.5-1.5z" fill="currentColor"/><path d="M5.5 7h4M5.5 10h4M14.5 7h4M14.5 10h4" stroke="var(--bg,#0B0807)" stroke-width="1.1" stroke-linecap="round"/></svg>';
  function htmlGuia() {
    const secoes = (window.CRAFT_GUIA || {})[LG()] || [], f = filtro(st.buscaGuia);
    const vis = secoes.filter(([t, h]) => f.testa(t + ' ' + h.replace(/<[^>]+>/g, ' ')));
    return `<div class="cf-guia-fundo" data-fechar-guia="1"><div class="cf-guia" role="dialog" aria-label="${esc(tx('guiaTit'))}">
      <div class="cf-guia-topo"><span class="cf-guia-ic">${LIVRO}</span><h2>${tx('guiaTit')}</h2><button class="cf-mini" id="cf-guia-fechar" title="${tx('fechar')}">✕</button></div>
      ${caixaBusca('cf-busca-guia', st.buscaGuia, tx('buscaGuia'), f)}
      <div class="cf-guia-corpo">${vis.length ? vis.map(([t, h]) => `<section><h3>${t}</h3><div>${h}</div></section>`).join('') : `<p class="desc">${tx('nadaAchado')}</p>`}</div></div></div>`;
  }
  function desenhar() {
    if (!raiz || !raiz.isConnected) { guiaEl.innerHTML = ''; return; }
    const y = [raiz.querySelector('.cf-col-lado'), raiz.querySelector('.cf-moedas')].map(e => e ? e.scrollTop : 0);
    // a busca que estava sendo digitada continua com o cursor no mesmo lugar depois de redesenhar
    const foco = document.activeElement && (raiz.contains(document.activeElement) || guiaEl.contains(document.activeElement)) && document.activeElement.id ? [document.activeElement.id, document.activeElement.selectionStart] : null;
    raiz.innerHTML = `<div class="cf-topo"><h1>${tx('tit')}</h1><button class="btn cf-guia-btn" id="cf-guia" title="${esc(tx('guiaTit'))}">${LIVRO}${tx('guia')}</button></div><p class="sub">${tx('sub')}</p>${htmlEscolha()}
      <div class="cf-grade"><div class="cf-col cf-col-moeda"><div class="rot">${tx('moeda')}</div>${htmlMoedas()}</div>
        <div class="cf-col cf-col-item">${htmlItem()}</div><div class="cf-col cf-col-lado">${htmlLado()}</div></div>
      <p class="cf-fonte">${tx('pesos')} · ${esc(D.versaoJogo)}</p>`;
    // o guia fica direto na página (fora da área com animação), para cobrir a janela toda
    guiaEl.innerHTML = st.guia ? htmlGuia() : '';
    if (foco) { const el = document.getElementById(foco[0]); if (el) { el.focus(); try { el.setSelectionRange(foco[1], foco[1]); } catch {} } }
    const [a, b] = [raiz.querySelector('.cf-col-lado'), raiz.querySelector('.cf-moedas')]; if (a) a.scrollTop = y[0]; if (b) b.scrollTop = y[1];
  }
  function cliques(ev) {
    const q = s => ev.target.closest(s);
    let e;
    if (q('#cf-guia')) { st.guia = true; return desenhar(); }
    if (q('#cf-guia-fechar') || (ev.target.dataset && ev.target.dataset.fecharGuia)) { st.guia = false; return desenhar(); }
    if (q('.cf-guia')) return;
    if (q('#cf-copiar-regex')) {
      const r = regexDoJogo(); if (!r) return;
      const ok = () => { st.regexMsg = tx('copiado'); desenhar(); };
      (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(r) : Promise.reject()).then(ok).catch(() => { const a = document.createElement('textarea'); a.value = r; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); ok(); });
      return;
    }
    if ((e = q('[data-acao]'))) return aplicar(e.dataset.acao);
    if ((e = q('[data-omen]'))) { const id = e.dataset.omen; st.omens = st.omens.includes(id) ? st.omens.filter(x => x !== id) : [...st.omens, id]; return desenhar(); }
    if ((e = q('[data-cat]'))) { st.cat = e.dataset.cat; return desenhar(); }
    if ((e = q('[data-aba]'))) { st.aba = e.dataset.aba; return desenhar(); }
    if ((e = q('[data-lado]'))) { st.lado = e.dataset.lado; return desenhar(); }
    if ((e = q('[data-alvo-grupo]'))) { const ids = e.dataset.alvoGrupo.split(','), todos = ids.every(x => st.alvos.includes(x)); st.alvos = todos ? st.alvos.filter(x => !ids.includes(x)) : [...new Set([...st.alvos, ...ids])]; return desenhar(); }
    if ((e = q('[data-abrir]'))) { const k = e.dataset.abrir; st.abertos = st.abertos.includes(k) ? st.abertos.filter(x => x !== k) : [...st.abertos, k]; return desenhar(); }
    if ((e = q('[data-alvo]'))) { const id = e.dataset.alvo; st.alvos = st.alvos.includes(id) ? st.alvos.filter(x => x !== id) : [...st.alvos, id]; ev.stopPropagation(); return desenhar(); }
    if ((e = q('[data-por]')) && st.montar) { const r = M.porMod(st.item, e.dataset.por); if (r.ok) trocarItem(r.item, '✎'); else { st.msg = tx('erros')[r.msg] || r.msg; st.msgErro = true; desenhar(); } return; }
    if ((e = q('[data-tirar]'))) return trocarItem(M.tirarMod(st.item, +e.dataset.tirar).item, '✕');
    if ((e = q('[data-fraturar]'))) return trocarItem(M.fraturarMod(st.item, +e.dataset.fraturar).item, '🔒');
    if ((e = q('[data-escolher]'))) { const r = M.escolherReveal(st.item, e.dataset.escolher); if (r.ok) trocarItem(r.item, '◈'); return; }
    if ((e = q('[data-voltar]'))) { const i = +e.dataset.voltar; st.item = st.hist[i].item; st.hist = st.hist.slice(0, i); st.msg = ''; return desenhar(); }
    if (q('#cf-desfazer') && st.hist.length) { st.item = st.hist.pop().item; st.msg = ''; return desenhar(); }
    if (q('#cf-recomecar')) { st.item = st.original; st.hist = []; st.msg = ''; return desenhar(); }
    if (q('#cf-montar')) { st.montar = !st.montar; return desenhar(); }
    if (q('#cf-novo')) { st.item = st.original = M.novo(st.base, st.ilvl); st.hist = []; st.msg = ''; return desenhar(); }
  }
  function mudancas(ev) {
    const t = ev.target;
    if (t.id === 'cf-cls') { st.cls = t.value; const i = D.bases.findIndex(b => b.cls === st.cls && b.mods.length); st.base = i; st.item = st.original = M.novo(i, st.ilvl); st.hist = []; return desenhar(); }
    if (t.id === 'cf-base') { st.base = +t.value; st.item = st.original = M.novo(st.base, st.ilvl); st.hist = []; return desenhar(); }
    if (t.id === 'cf-ilvl') { st.ilvl = Math.max(1, Math.min(100, +t.value || 1)); st.item = { ...st.item, ilvl: st.ilvl }; st.original = { ...st.original, ilvl: st.ilvl }; return desenhar(); }
    if (t.id === 'cf-uteis') { st.soUteis = t.checked; return desenhar(); }
    if (t.id === 'cf-sopodem') { st.soPodem = t.checked; return desenhar(); }
    if (t.id === 'cf-agrupar') { st.agrupar = t.checked; return desenhar(); }
  }

  function digitou(ev) {
    const t = ev.target, k = { 'cf-busca-moeda': 'buscaMoeda', 'cf-busca-mod': 'buscaMod', 'cf-busca-guia': 'buscaGuia' }[t.id];
    if (k) { st[k] = t.value; desenhar(); }
  }
  // Esc fecha o guia
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && st && st.guia) { st.guia = false; desenhar(); } });

  // ao sair da aba Crafting o guia fecha junto
  window.fecharGuiaCraft = () => { if (st) st.guia = false; guiaEl.innerHTML = ''; };

  // monta a tela dentro de "el" (o painel chama uma vez por visita à aba)
  window.montarCraft = async el => {
    raiz = document.createElement('section'); raiz.id = 'craft'; raiz.className = 'craft'; raiz.dataset.l = window.L;
    el.innerHTML = ''; el.appendChild(raiz);
    raiz.addEventListener('click', cliques); raiz.addEventListener('change', mudancas); raiz.addEventListener('input', digitou);
    if (!guiaEl.isConnected) { document.body.appendChild(guiaEl); guiaEl.addEventListener('click', cliques); guiaEl.addEventListener('input', digitou); }
    if (!D) { raiz.innerHTML = `<h1>${tx('tit')}</h1><p class="sub">${tx('carregando')}</p>`; D = await window.imp.craft(); M = window.CraftMotor(D); }
    if (!st) st = estadoInicial();
    desenhar();
  };
})();
