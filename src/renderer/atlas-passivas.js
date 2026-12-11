// Drop Atlas › Passivas do Atlas: estratégias de farm do Atlas, no mesmo formato do planner de estratégia (importadas
// do Maxroll — link "planner" ou "farming-strategy-planner" — ou criadas aqui clicando nas passivas).
// Esquerda: a lista "Árvores do Atlas" (importar link, nova estratégia, escolher, atualizar com link novo, deletar).
// Direita: a estratégia aberta — cabeçalho (nome, autor, versão, categoria), dificuldade, aviso de raridade e a ÁRVORE
// DO ATLAS com variantes, o passo a passo (ordem em que as passivas foram pegas, barra para ver a evolução) e o
// caminho de evolução (cada notável com os pontos gastos até ele). No modo Editar, clicar na árvore pega/solta passivas.
// Tela montada uma vez por visita: ela mesma conversa com o app (window.imp.builder('atlas…')).
(function () {
  const esc = window.esc;
  const T = {
    pt: {
      mapas: 'Mapas', passivas: 'Passivas do Atlas', waystones: 'Pedras-guia', sub: 'Estratégias de farm do Atlas: importe do Maxroll ou monte a sua clicando nas passivas.',
      lista: 'Árvores do Atlas', dica: 'Cole o link do planner do Maxroll (planner ou farming strategy) ou um código do DropQuest, ou crie a sua estratégia do zero.', codigo: 'Copiar código', codigoDica: 'Copia um código desta estratégia: cole no DropQuest de outro PC (campo de link) para importar igualzinha.', codigoCopiado: 'Código copiado. No outro PC, cole no campo de link de Passivas do Atlas e clique em Importar.',
      importar: 'Importar link', nova: '＋ Nova estratégia', atualizar: 'Atualizar', atualizarDica: 'Troca a árvore escolhida pela do link colado acima',
      apagar: 'Deletar esta estratégia', vazia: 'Nenhuma estratégia guardada ainda. Cole um link do Maxroll ou clique em Nova estratégia.',
      escolha: 'Escolha uma estratégia na lista, importe um link do Maxroll ou crie uma nova.', atualizada: 'Árvore atualizada com o link novo.',
      importada: n => `Estratégia guardada na lista: ${n}.`, salva: n => `Estratégia salva: ${n}.`, passivasN: 'passivas', variante: 'Variante', abrindo: 'Abrindo…', erro: 'Não deu certo',
      erros: { 'atlas-vazio': 'Esse link não traz árvore do Atlas preenchida.', 'atlas-link': 'Cole um link do planner do Maxroll (maxroll.gg/poe2/planner/… ou maxroll.gg/poe2/farming-strategy-planner/…).', 'link-falhou': 'Não consegui abrir esse link do Maxroll. Confira o link e a internet.', 'codigo-invalido': 'Esse código do DropQuest está incompleto ou foi copiado errado. Copie de novo no outro PC.' },
      rotulo: 'Path of Exile 2 · Estratégia de farm', por: 'por', atualizadaEm: 'Atualizada', atlasV: v => `Atlas ${v}`, propria: 'Feita no DropQuest', doMaxroll: 'Importada do Maxroll',
      editar: '✎ Editar', salvar: 'Salvar estratégia', cancelar: 'Cancelar', dif: 'Dificuldade', difs: ['Sem nota', 'Tranquila', 'Acima da média', 'Difícil', 'Muito difícil', 'Extrema'],
      raridadeTit: 'Aviso de raridade', raridade: 'O retorno de uma estratégia depende muito da Raridade de Itens Encontrados do personagem: o ideal é algo perto de 100% somando os equipamentos. Com menos raridade, os drops valiosos aparecem menos. A economia da liga e cada mapa também mudam o resultado.',
      arvore: 'Árvore do Atlas', variantes: 'Variantes', passo: 'Passo', caminho: 'Caminho de evolução', arvVazia: 'Árvore vazia', pontosTot: (p, t) => `${p} ponto${p === 1 ? '' : 's'} · ${t} no total`,
      pts: 'pts', mostrarCaminho: 'Caminho de evolução', notas: 'Notas', semNotas: 'Sem notas.',
      editando: 'Editando: clique numa passiva com anel vermelho para pegar; clique numa pega para soltar (o que ficar solto sai junto).', nome: 'Nome da estratégia', categoria: 'Categoria',
      cats: { endgame: 'Endgame', campanha: 'Campanha', pinaculo: 'Pináculo', boss: 'Chefes', farm: 'Farm geral' }, novaVar: '＋ Variante', varApagar: 'Apagar esta variante', varConf: 'Apagar?', varApagada: n => `Variante apagada: ${n}.`, notasPh: 'Explique a estratégia: mapas, tábuas, mecânicas, o que vender…',
      fonteDados: 'Árvore do jogo (ExileData) · desenho e cálculo do DropQuest', fonteMestres: 'mestres e opções: poe2db',
      opcaoN: n => `opção ${n}`, marcadoAutor: 'Marcada pelo autor no caminho', liga: 'Liga', aoVivo: 'AO VIVO', avaliacao: (m, v) => `Nota ${m.toFixed(1)} de 5 (${v} votos)`,
      genCodPh: 'Cole um código DQG1-…, DQA1-… ou link do Maxroll', genImportar: 'Importar', genExportar: 'Exportar código', genSalvar: 'Salvar Genesis', genNomePh: 'Nome da Genesis', genSalvas: 'Genesis salvas…', genUsar: 'Usar', genApagar: 'Apagar a Genesis salva', genCopiado: 'Código copiado! Mande para outro jogador colar em Importar.', genImportada: (n, q) => `Genesis importada${n ? ' de ' + n : ''}: ${q} passivas.`, genVaziaErro: 'Esta Genesis está vazia: pegue passivas antes.', genGuardada: n => `Genesis "${n}" salva na lista.`, genAplicada: q => `Genesis aplicada nesta estratégia: ${q} passivas.`, genSemNada: 'Esse código ou link não traz Genesis Tree preenchida.', genCodErro: 'Código inválido: use um DQG1-…, DQA1-… ou link do Maxroll.',
      catAtlas: 'Atlas', catGenesis: 'Genesis Tree',
      genTit: 'Genesis Tree (Árvore da Gênese)', genDica: 'Clique nas passivas para pegar ou soltar. Cada útero começa no seu início, e os pontos extras vêm das notáveis da Fenda (Breach) no Atlas.', genVazia: 'Esta estratégia não usa a Genesis Tree.',
      mestres: 'Mestres do Atlas', mestreCheio: 'Tire uma habilidade para escolher outra', mestreEscolha: 'Escolha o mestre do Atlas desta estratégia.', mestreNenhum: 'Esta estratégia não escolheu mestre do Atlas.', mestreSemDados: 'Habilidades deste mestre ainda não estão nos dados.', buildRec: 'Build recomendada', buildRecDica: 'A build que o autor indica para esta estratégia (fica no planner do Maxroll).', abrirMaxroll: 'Abrir no Maxroll', nivelN: n => `nível ${n}`
    },
    en: {
      mapas: 'Maps', passivas: 'Atlas passives', waystones: 'Waystones', sub: 'Atlas farming strategies: import from Maxroll or build your own by clicking the passives.',
      lista: 'Atlas trees', dica: 'Paste the Maxroll planner link (planner or farming strategy) or a DropQuest code, or create your own strategy from scratch.', codigo: 'Copy code', codigoDica: 'Copies a code for this strategy: paste it into DropQuest on another PC (link field) to import it exactly.', codigoCopiado: 'Code copied. On the other PC, paste it into the Atlas passives link field and click Import.',
      importar: 'Import link', nova: '＋ New strategy', atualizar: 'Update', atualizarDica: 'Replaces the selected tree with the one from the link above',
      apagar: 'Delete this strategy', vazia: 'No strategy saved yet. Paste a Maxroll link or click New strategy.',
      escolha: 'Pick a strategy from the list, import a Maxroll link or create a new one.', atualizada: 'Tree updated with the new link.',
      importada: n => `Strategy saved to the list: ${n}.`, salva: n => `Strategy saved: ${n}.`, passivasN: 'passives', variante: 'Variant', abrindo: 'Opening…', erro: 'That did not work',
      erros: { 'atlas-vazio': 'That link has no Atlas tree filled in.', 'atlas-link': 'Paste a Maxroll planner link (maxroll.gg/poe2/planner/… or maxroll.gg/poe2/farming-strategy-planner/…).', 'link-falhou': 'Could not open that Maxroll link. Check the link and your connection.', 'codigo-invalido': 'That DropQuest code is incomplete or was copied wrong. Copy it again on the other PC.' },
      rotulo: 'Path of Exile 2 · Farming strategy', por: 'by', atualizadaEm: 'Updated', atlasV: v => `Atlas ${v}`, propria: 'Made in DropQuest', doMaxroll: 'Imported from Maxroll',
      editar: '✎ Edit', salvar: 'Save strategy', cancelar: 'Cancel', dif: 'Difficulty', difs: ['Not rated', 'Easy', 'Above average', 'Hard', 'Very hard', 'Extreme'],
      raridadeTit: 'Rarity notice', raridade: 'What a strategy returns depends a lot on your character’s Increased Rarity of Items Found: around 100% across your gear is the target. With less rarity, valuable drops show up less. The league economy and each map also change the result.',
      arvore: 'Atlas tree', variantes: 'Variants', passo: 'Step', caminho: 'Progression path', arvVazia: 'Empty tree', pontosTot: (p, t) => `${p} point${p === 1 ? '' : 's'} · ${t} total`,
      pts: 'pts', mostrarCaminho: 'Progression path', notas: 'Notes', semNotas: 'No notes.',
      editando: 'Editing: click a passive with a red ring to take it; click a taken one to drop it (anything left disconnected goes too).', nome: 'Strategy name', categoria: 'Category',
      cats: { endgame: 'Endgame', campanha: 'Campaign', pinaculo: 'Pinnacle', boss: 'Bosses', farm: 'General farming' }, novaVar: '＋ Variant', varApagar: 'Delete this variant', varConf: 'Delete?', varApagada: n => `Variant deleted: ${n}.`, notasPh: 'Explain the strategy: maps, tablets, mechanics, what to sell…',
      fonteDados: 'Game tree (ExileData) · drawing and math by DropQuest', fonteMestres: 'masters and options: poe2db',
      opcaoN: n => `option ${n}`, marcadoAutor: 'Marked by the author on the path', liga: 'League', aoVivo: 'LIVE', avaliacao: (m, v) => `Rated ${m.toFixed(1)} of 5 (${v} votes)`,
      genCodPh: 'Paste a DQG1-…, DQA1-… code or Maxroll link', genImportar: 'Import', genExportar: 'Export code', genSalvar: 'Save Genesis', genNomePh: 'Genesis name', genSalvas: 'Saved Genesis…', genUsar: 'Use', genApagar: 'Delete saved Genesis', genCopiado: 'Code copied! Send it to another player to paste into Import.', genImportada: (n, q) => `Genesis imported${n ? ' from ' + n : ''}: ${q} passives.`, genVaziaErro: 'This Genesis is empty: take passives first.', genGuardada: n => `Genesis "${n}" saved to the list.`, genAplicada: q => `Genesis applied to this strategy: ${q} passives.`, genSemNada: 'That code or link has no Genesis Tree filled in.', genCodErro: 'Invalid code: use a DQG1-…, DQA1-… code or a Maxroll link.',
      catAtlas: 'Atlas', catGenesis: 'Genesis Tree',
      genTit: 'Genesis Tree', genDica: 'Click passives to take or drop them. Each womb starts at its own start, and the extra points come from the Breach notables on the Atlas.', genVazia: 'This strategy does not use the Genesis Tree.',
      mestres: 'Atlas masters', mestreCheio: 'Take one off to pick another', mestreEscolha: 'Pick this strategy\u2019s Atlas master.', mestreNenhum: 'This strategy has no Atlas master picked.', mestreSemDados: 'This master\u2019s skills are not in the data yet.', buildRec: 'Recommended build', buildRecDica: 'The build the author recommends for this strategy (on the Maxroll planner).', abrirMaxroll: 'Open on Maxroll', nivelN: n => `level ${n}`
    }
  };
  const tx = (k, ...a) => { const v = (T[window.L] || T.pt)[k]; return typeof v === 'function' ? v(...a) : v; };
  const LIXO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M9.5 7V4.5h5V7"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/></svg>';
  let raiz = null, L = { ativa: null, lista: [] }, atual = null, sel = 0, link = '', msg = '', erro = false, ocupado = false;
  let passo = null, mostrarCaminho = true, rasc = null;   // rasc = rascunho no modo Editar
  const DIF = n => Math.max(0, Math.min(5, +n || 0));
  let secao = 'atlas';
  // cor de cada mestre (cartão, painel e habilidades acesas) e a animação quando o mestre escolhido muda
  const COR_M = { Doryani: '#FF0037', Hilda: '#2EE6D6', Jado: '#F2B53A' };
  let ultimoM = null, animM = false, mhNovo = null;   // mhNovo: a habilidade que acabou de acender (só ela anima)
  let MESTRES = [], OPCOES = {}, GEN = null, GSALVAS = [], gMsg = '', gErro = false, gSaida = '';
  // nome do útero da Genesis Tree: o oficial do jogo em PT (genesis.json, chave pt.uteros) — "Ventre de Moeda (Currency Womb)"
  const nomeUtero = k => window.atlasNomeArv(GEN, k);
  const LIGAS = { 404: '0.5.5 The Forbidden Rites' };   // temporada do Maxroll → nome da liga
  const LG = () => window.L === 'en' ? 'en' : 'pt';
  // opções dos notáveis com escolha desta estratégia (busca uma vez; redesenha quando chegam)
  function pedirOpcoes(v) {
    const A = window.atlasPronto() && v ? Object.keys(v.escolhas || {}) : [];
    const nomes = A.map(h => window.__atlasNos && window.__atlasNos[h] && window.__atlasNos[h][3]).filter(n => n && !(n in OPCOES));
    if (!nomes.length) return;
    nomes.forEach(n => { OPCOES[n] = null; });
    window.imp.atlasOpcoes(nomes).then(o => { Object.assign(OPCOES, o || {}); desenhar(); }).catch(() => {});
  }
  const escolhaDe = (v, h) => {
    if (!v || !v.escolhas || !(h in v.escolhas)) return '';
    const n = window.__atlasNos && window.__atlasNos[h], op = n && OPCOES[n[3]], i = v.escolhas[h];
    return (op && (op[LG()] || op.en || [])[i]) || tx('opcaoN', i + 1);
  };

  // barra das subcategorias do Drop Atlas (também usada pela tela Mapas, em painel.js)
  window.abasDropAtlas = aba => `<div class="db-abas da-abas">${[['mapas', 'mapas'], ['passivas', 'passivas'], ['waystones', 'waystones']].map(([k, r]) => `<button data-da-aba="${k}" class="${aba === k ? 'on' : ''}">${tx(r)}</button>`).join('')}</div>`;

  const dados = () => rasc || atual;
  const variante = () => { const vs = (dados() && dados().variantes) || []; return vs[Math.min(sel, Math.max(0, vs.length - 1))] || null; };
  const ordemAte = v => !v ? [] : passo == null ? v.nos : v.nos.slice(0, passo);
  // ícone da passiva (arte do jogo pelo poe2db): o endereço direto, a tela carrega sozinha; sem internet fica o losango
  const icoNo = ic => ic ? `<img src="https://cdn.poe2db.tw/image/${esc(String(ic).replace(/.dds$/i, ''))}.webp" alt="" onerror="this.replaceWith(Object.assign(document.createElement('i'), { className: 'da-sem-ic', textContent: '◆' }))">` : '<i class="da-sem-ic">◆</i>';

  function htmlCaminho(v) {
    const lista = window.atlasCaminho(v ? v.nos : []), feito = passo == null ? Infinity : passo;
    return `<div class="da-cam-cab"><b>${tx('caminho')}</b><span>${(v ? v.nos.length : 0)} ${tx('pts')}</span></div>
      <ul class="da-cam"><li class="da-cam-zero ${passo === 0 ? 'on' : ''}" data-da-passo="0"><small>${tx('arvVazia')}</small></li>
      ${lista.map((c, k) => `<li class="${c.i <= feito ? 'feito' : ''} ${passo === c.i ? 'on' : ''} ${c.pedra ? 'pedra' : ''}" data-da-passo="${c.i}" title="${esc(c.bonus.join(' · '))}"><span class="da-cam-n">${k + 1}</span>${icoNo(c.icone)}<div><b>${esc(c.nomePt || c.nome)}${c.nomePt && c.nomePt !== c.nome ? ` <small class="da-en">(${esc(c.nome)})</small>` : ''}${(v.incluir || []).includes(c.h) ? ` <i class="da-marc" title="${esc(tx('marcadoAutor'))}">★</i>` : ''}</b>${escolhaDe(v, c.h) ? `<em class="da-esc">◆ ${esc(escolhaDe(v, c.h))}</em>` : ''}<small>${esc(c.arvore !== 'Atlas' ? (c.arvoreNome || c.arvore) + ' · ' : '')}${esc(tx('pontosTot', c.pontos, c.total))}</small>${(v.notasNos || []).filter(n => n.no === c.h).map(n => `<span class="da-nota-no">✎ ${esc(n.texto)}</span>`).join('')}</div></li>`).join('')}</ul>`;
  }
  function htmlEstrategia() {
    const a = dados(), v = variante(), vs = a.variantes || [], dif = DIF(a.dificuldade), total = v ? v.nos.length : 0, agora = passo == null ? total : passo;
    const data = new Date(a.quando || Date.now()).toLocaleDateString(window.L === 'en' ? 'en-US' : 'pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
    const cat = a.tag ? ((tx('cats') || {})[a.tag] || a.tag) : '';
    const cab = rasc ? `
      <div class="cartao da-cab editando"><div class="rot"><span class="los"></span>${tx('rotulo')}</div>
        <label class="da-campo">${tx('nome')}<input id="da-nome" type="text" maxlength="80" spellcheck="false" value="${esc(rasc.nome || '')}"></label>
        <div class="da-linha-ed"><label class="da-campo">${tx('categoria')}<select id="da-tag">${Object.entries(tx('cats')).map(([k, n]) => `<option value="${k}" ${rasc.tag === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
          <div class="da-campo">${tx('dif')}<div class="da-difs">${[1, 2, 3, 4, 5].map(n => `<button class="${dif === n ? 'on' : ''}" data-da-dif="${n}" title="${esc(tx('difs')[n])}">${n}</button>`).join('')}</div></div></div>
        <div class="linha-btn"><button class="btn prim" data-da="salvar">${tx('salvar')}</button><button class="btn" data-da="cancelar">${tx('cancelar')}</button></div></div>`
      : `
      <div class="cartao da-cab"><div class="da-cab-ic">${icoNo((window.atlasCaminho(v ? v.nos : []).find(c => c.pedra) || window.atlasCaminho(v ? v.nos : [])[0] || {}).icone)}</div>
        <div class="da-cab-txt"><div class="rot"><span class="los"></span>${tx('rotulo')}</div><h2>${esc(a.nome || '')}</h2>
          <div class="da-cab-por">${a.autor ? `${tx('por')} <b>${esc(a.autor)}</b> · ` : ''}${esc(a.propria ? tx('propria') : tx('doMaxroll'))}</div>
          <div class="da-cab-meta"><span class="da-ponto"></span>${tx('atualizadaEm')} <b>${esc(data)}</b> · ${esc(tx('atlasV', (window.__atlasV || '0.5')))}${cat ? ` <span class="da-tag">${esc(cat)}</span>` : ''}${a.temporada && LIGAS[a.temporada] ? ` · ${tx('liga')} <b>${esc(LIGAS[a.temporada])}</b> <span class="da-vivo">${tx('aoVivo')}</span>` : ''}${a.avaliacao ? ` · <span class="da-estrelas" title="${esc(tx('avaliacao', a.avaliacao.media, a.avaliacao.votos))}">${'★'.repeat(Math.round(a.avaliacao.media))}${'☆'.repeat(5 - Math.round(a.avaliacao.media))}</span>` : ''}</div></div>
        <div class="da-cab-bts">${a.link ? `<button class="btn" data-da="abrirLink" title="${esc(a.link)}">↗ Maxroll</button>` : ''}<button class="btn" data-da="codigo" title="${esc(tx('codigoDica'))}">⧉ ${tx('codigo')}</button><button class="btn" data-da="editar">${tx('editar')}</button></div></div>`;
    const nota = `<div class="da-duo"><div class="cartao da-dif"><div class="rot">${tx('dif')}</div><div class="da-dif-c"><b>${dif || '—'}</b></div><small>${esc(tx('difs')[dif])}</small></div>
      <div class="cartao da-rar"><div class="rot">⚠ ${tx('raridadeTit')}</div><p>${tx('raridade')}</p></div></div>`;
    const varBar = `<div class="da-arv-top"><div class="rot">${tx('arvore')}</div><span class="da-q">${tx('variantes')} <b>${vs.length}</b></span>
      <div class="da-vars">${vs.map((x, i) => `<span class="da-var ${i === Math.min(sel, vs.length - 1) ? 'on' : ''}"><button class="aba-b ${i === Math.min(sel, vs.length - 1) ? 'on' : ''}" data-da-var="${i}">${esc(x.nome || tx('variante') + ' ' + (i + 1))}</button>${vs.length > 1 ? `<button class="da-var-x" data-da-varx="${i}" title="${esc(tx('varApagar'))}" aria-label="${esc(tx('varApagar'))}">×</button>` : ''}</span>`).join('')}
      ${rasc && vs.length < 40 ? `<button class="aba-b" data-da="novaVar">${tx('novaVar')}</button>` : ''}</div>
      <label class="da-tg"><input type="checkbox" id="da-mostrar" ${mostrarCaminho ? 'checked' : ''}><span></span>${tx('mostrarCaminho')}</label></div>`;
    const barra = `<div class="da-passo"><span class="rot">${tx('passo')}</span><button class="cf-mini" data-da="ant" title="◀">◀</button>
      <input type="range" id="da-passo" min="0" max="${total}" value="${agora}"><button class="cf-mini" data-da="prox" title="▶">▶</button><b id="da-passo-n">${agora}/${total}</b></div>`;
    const corpo = `<div class="da-arv ${mostrarCaminho ? '' : 'sem-cam'}">${mostrarCaminho ? `<div class="da-cam-col">${htmlCaminho(v)}</div>` : ''}<div class="db-arv db-atlas">${window.htmlAtlas({ nos: ordemAte(v), fora: v ? v.fora : 0 })}</div></div>`;
    // Mestres do Atlas: os 3 mestres em cartões com a arte; ao lado, as 12 habilidades do escolhido (4 fileiras de 3),
    // as escolhidas acesas (até 4). No Editar, clicar escolhe o mestre e liga/desliga as habilidades.
    const ms = a.mestre || null; animM = !!ms && ultimoM !== null && ultimoM !== ms.nome; ultimoM = ms ? ms.nome : '';
    const nomesM = ['Doryani', 'Hilda', 'Jado'], dele = n => MESTRES.filter(h => h.mestre === n).sort((x, y) => +x.id.replace(/\D/g, '') - +y.id.replace(/\D/g, ''));
    const habsM = ms ? dele(ms.nome) : [], esc4 = new Set(ms ? ms.habilidades || [] : []);
    const cartaoM = n => '<button class="da-mc ' + (ms && ms.nome === n ? 'on' : '') + (rasc ? ' ed' : '') + '" style="--c:' + COR_M[n] + '" ' + (rasc ? 'data-da-mestre="' + n + '"' : 'tabindex="-1"') + '><span class="da-mc-fundo"></span><img class="da-mc-fig da-mc-cartao" src="../../assets/mestres/cartao/' + n + '.webp" alt="">' + '<i class="da-mc-em"><img src="../../assets/mestres/emblemas/' + n + (ms && ms.nome === n ? '-on' : '') + '.webp" alt=""></i>' + '<b>' + n + '</b></button>';
    const grade = ms ? '<div class="da-mp"><div class="da-mp-tit">' + esc((habsM[0] && habsM[0].grupo[LG()]) || ms.nome) + '</div><div class="da-mp-grade">' + habsM.map((h, i) => '<button class="da-mh ' + (esc4.has(h.id) ? 'on' + (mhNovo === h.id ? ' novo' : '') : '') + (rasc ? ' ed' : '') + '" style="--i:' + i + '" ' + (rasc ? 'data-da-hab="' + esc(h.id) + '"' : 'tabindex="-1"') + ' data-mh-nome="' + esc(h.nome[LG()]) + '" data-mh-tier="' + h.tier + '" data-mh-txt="' + esc((h.desc[LG()] || []).join('|')) + '" data-mh-on="' + (esc4.has(h.id) ? 1 : 0) + '"><i class="da-mh-luz"></i><img src="../../assets/mestres/icones/' + esc(h.id) + (esc4.has(h.id) ? '-on' : '') + '.webp" alt=""></button>').join('') + '</div><div class="da-mp-n"><b>' + esc4.size + ' / 4</b>' + (esc4.size >= 4 && rasc ? '<small>' + tx('mestreCheio') + '</small>' : '') + '</div></div>'
      : '';
    const lista = ms ? habsM.filter(h => esc4.has(h.id)) : [];
    const mestre = (ms || rasc) ? '<div class="cartao da-mestre" style="--mc:' + (ms ? COR_M[ms.nome] || '#FF0037' : '#FF0037') + '"><div class="rot">' + tx('mestres') + '</div><div class="da-m-palco' + (animM ? ' anim' : '') + '"><div class="da-m-cartoes">' + nomesM.map(cartaoM).join('') + '</div>' + grade
      + '<div class="da-m-lcol">' + (lista.length ? '<ul class="da-m-lista">' + lista.map(h => '<li><img src="../../assets/mestres/icones/' + esc(h.id) + '-on.webp" alt=""><div><b>' + esc(h.nome[LG()]) + ' <small>T' + h.tier + '</small></b>' + (h.desc[LG()] || []).map(l => '<span>' + esc(l) + '</span>').join('') + '</div></li>').join('') + '</ul>' : '<div class="da-m-lista vazia">' + tx(rasc ? 'mestreEscolha' : 'mestreNenhum') + '</div>') + '</div></div></div>' : '';
    // Genesis Tree: a árvore dos úteros (liga Breach), com o mesmo desenho e os mesmos controles da árvore do Atlas
    const gen = (rasc || a).genesis || [];
    const genBarra = `<div class="da-gen-barra"><input id="da-gen-cod" class="db-at-campo" type="text" spellcheck="false" placeholder="${esc(tx('genCodPh'))}"><button class="btn prim" data-dg="importar">${tx('genImportar')}</button><button class="btn" data-dg="exportar">${tx('genExportar')}</button></div>
      <div class="da-gen-barra"><input id="da-gen-nome" class="db-at-campo" type="text" maxlength="60" placeholder="${esc(tx('genNomePh'))}"><button class="btn" data-dg="salvar">${tx('genSalvar')}</button>
      <select id="da-gen-salvas" class="db-at-campo"><option value="">${esc(tx('genSalvas'))}</option>${GSALVAS.map(g => `<option value="${esc(g.id)}">${esc(g.nome)} · ${g.nos.length}</option>`).join('')}</select><button class="btn" data-dg="usar">${tx('genUsar')}</button><button class="db-lixo" data-dg="apagar" title="${esc(tx('genApagar'))}" aria-label="${esc(tx('genApagar'))}">${LIXO}</button></div>
      ${gMsg ? `<div class="cf-msg ${gErro ? 'erro' : ''}">${esc(gMsg)}</div>` : ''}${gSaida ? `<textarea class="da-gen-saida" readonly rows="2">${esc(gSaida)}</textarea>` : ''}`;
    const genesis = GEN ? `<div class="cartao da-gen"><div class="rot">${tx('genTit')}</div>${genBarra}${rasc ? `<p class="da-ed-dica">◆ ${tx('genDica')}</p>` : ''}${!rasc && !gen.length ? `<p class="desc">${tx('genVazia')}</p>` : ''}<div class="db-arv da-gen-arv">${window.htmlAtlas({ nos: gen, fora: 0 }, GEN, nomeUtero)}</div></div>` : '';
    const rec = a.recomendada ? `<div class="cartao da-rec"><div class="rot">${tx('buildRec')}</div><b>${esc(a.recomendada.nome || a.recomendada.id)}</b>${a.recomendada.classe ? `<small>${esc(a.recomendada.classe)}${a.recomendada.nivel ? ' · ' + tx('nivelN', a.recomendada.nivel) : ''}</small>` : ''}
      <p class="desc">${tx('buildRecDica')}</p><button class="btn" data-da-rec="${esc(a.recomendada.link)}">↗ ${tx('abrirMaxroll')}</button></div>` : '';
    // duas categorias na estratégia: ATLAS (árvore + mecânicas da liga, mestres, build, notas) e GENESIS TREE
    const gq = (gen || []).length, cats = `<div class="da-cats"><button class="da-cat ${secao === 'atlas' ? 'on' : ''}" data-da-sec="atlas">${tx('catAtlas')}<span>${(v ? v.nos.length : 0)}</span></button><button class="da-cat ${secao === 'genesis' ? 'on' : ''}" data-da-sec="genesis">${tx('catGenesis')}<span>${gq}</span></button></div>`;
    if (secao === 'genesis') return `${cab}${cats}${genesis}`;
    // ordem: cabeçalho, categorias, dificuldade + raridade, MESTRES DO ATLAS, árvore e a build recomendada
    return `${cab}${cats}${nota}${mestre}<div class="cartao da-arv-c">${varBar}${rasc ? `<p class="da-ed-dica">◆ ${tx('editando')}</p>` : barra}${corpo}</div>${rec ? `<div class="da-duo2">${rec}</div>` : ''}`;
  }

  function desenhar() {
    if (!raiz) return;
    const y = raiz.parentElement ? raiz.parentElement.scrollTop : 0;
    const itens = L.lista.map(a => `<li class="${a.id === L.ativa ? 'on' : ''}" data-at-abrir="${esc(a.id)}" title="${esc(a.link)}"><div><b>${esc(a.nome)}</b><small>${esc([a.propria ? 'DropQuest' : String(a.fonte || '').split(' · ')[0], a.passivas + ' ' + tx('passivasN')].filter(Boolean).join(' · '))}</small></div>
      <button class="db-lixo" data-at-apagar="${esc(a.id)}" title="${esc(tx('apagar'))}" aria-label="${esc(tx('apagar'))}">${LIXO}</button></li>`).join('');
    const escolhida = L.lista.find(a => a.id === L.ativa);
    raiz.innerHTML = `<h1>${esc(window.t ? window.t('navMapas') : 'Drop Atlas')}</h1><p class="sub">${tx('sub')}</p>
      ${window.abasDropAtlas('passivas')}
      <div class="da-corpo ${ocupado ? 'ocupado' : ''}"><div class="db-col"><div class="db-bloco db-minhas"><div class="rot">${tx('lista')}</div>
        <p class="desc">${tx('dica')}</p>
        <input id="da-link" class="db-at-campo" type="text" spellcheck="false" placeholder="https://maxroll.gg/poe2/planner/… ou DQA1-…" value="${esc(link)}">
        <div class="linha-btn"><button class="btn prim" data-da="importar">${tx('importar')}</button>${escolhida && !escolhida.propria ? `<button class="btn" data-da="atualizar" title="${esc(tx('atualizarDica'))}">↻ ${tx('atualizar')}</button>` : ''}</div>
        <button class="btn da-nova" data-da="nova">${tx('nova')}</button>
        ${msg ? `<div class="cf-msg ${erro ? 'erro' : ''}">${esc(msg)}</div>` : ''}
        ${L.lista.length ? `<ul class="db-mb-lista">${itens}</ul>` : `<p class="desc">${tx('vazia')}</p>`}</div></div>
      <div class="db-col da-direita">${!window.atlasPronto() ? `<div class="cartao"><p class="desc">◆ ${tx('abrindo')}</p></div>` : !dados() ? `<div class="cartao"><p class="desc">${tx(L.lista.length ? 'escolha' : 'vazia')}</p></div>` : htmlEstrategia()}</div></div>`;
    if (raiz.parentElement) raiz.parentElement.scrollTop = y;
    ligarArvore();
  }
  // a árvore: no modo Editar, clicar pega/solta e o caminho ao lado acompanha sem redesenhar a tela toda
  function ligarArvore() {
    const gv = raiz.querySelector('.da-gen-arv .av'), ga = rasc || dados();
    if (gv && GEN && ga) window.ligarAtlas(gv, ga.genesis || [], { dados: GEN, editar: !!rasc, aoMudar: ordem => {
      if (!rasc) return; rasc.genesis = ordem; const lado = gv.querySelector('.av-lado'), novo = document.createElement('div');
      const qg = raiz.querySelector('[data-da-sec="genesis"] span'); if (qg) qg.textContent = ordem.length;   // a contagem da aba acompanha
      novo.innerHTML = window.htmlAtlas({ nos: ordem, fora: 0 }, GEN, nomeUtero); const l2 = novo.querySelector('.av-lado'); if (lado && l2) lado.replaceWith(l2);
    } });
    const av = raiz.querySelector('.db-atlas .av'), v = variante(); if (!av || !v) return;
    pedirOpcoes(v);
    window.ligarAtlas(av, v.nos, { ate: rasc ? null : passo, editar: !!rasc, marcados: v.incluir || [], aoMudar: ordem => {
      v.nos = ordem;
      const col = raiz.querySelector('.da-cam-col'); if (col) col.innerHTML = htmlCaminho(v);
      const tot = raiz.querySelector('.av-tot b'); if (tot) tot.textContent = ordem.length;
      const qa = raiz.querySelector('[data-da-sec="atlas"] span'); if (qa) qa.textContent = ordem.length;
    } });
  }
  // barra do passo: mexer só redesenha a árvore e marca o caminho (rápido, a câmera fica onde está)
  function irPasso(n, focar) {
    const v = variante(); if (!v) return;
    passo = Math.max(0, Math.min(v.nos.length, n)); if (passo === v.nos.length) passo = null;
    const agora = passo == null ? v.nos.length : passo;
    const av = raiz.querySelector('.db-atlas .av'); if (av && av.atlas) { av.atlas.ate(passo); av.atlas.focar(focar ? v.nos[agora - 1] : null); }
    const rg = raiz.querySelector('#da-passo'); if (rg) rg.value = agora;
    const nb = raiz.querySelector('#da-passo-n'); if (nb) nb.textContent = `${agora}/${v.nos.length}`;
    const col = raiz.querySelector('.da-cam-col'); if (col) { col.innerHTML = htmlCaminho(v); const on = col.querySelector('li.on'); if (on) on.scrollIntoView({ block: 'nearest' }); }
    const tot = raiz.querySelector('.av-tot b'); if (tot) tot.textContent = agora;
  }
  async function recarregar() { const l = await window.imp.builder('atlasLista'); if (l && !l.erro) L = l; }
  async function pedir(acao, dadosP, ok) {
    ocupado = true; msg = ''; erro = false; desenhar();
    const r = await window.imp.builder(acao, dadosP).catch(e => ({ erro: String(e && e.message || e) }));
    ocupado = false;
    if (r && r.erro) { msg = (tx('erros') || {})[r.erro] || tx('erro') + ': ' + r.erro; erro = true; }
    else { atual = r; sel = 0; passo = null; rasc = null; if (ok) msg = ok(r); }
    await recarregar(); desenhar();
  }
  const copia = a => JSON.parse(JSON.stringify(a));
  // Genesis Tree: importar (código DQG1/DQA1 ou link do Maxroll), exportar o código, salvar na lista e usar uma salva.
  // Fora do Editar, importar/usar grava direto na estratégia; no Editar, entra no rascunho (o Salvar da estratégia grava).
  async function aplicarGenesis(nos) {
    if (rasc) { rasc.genesis = nos.slice(); return; }
    const r = await window.imp.builder('atlasSalvar', { ...copia(atual), genesis: nos }).catch(e => ({ erro: String(e && e.message || e) }));
    if (r && !r.erro) { atual = r; await recarregar(); }
  }
  async function acaoGenesis(a) {
    const g = (rasc || atual || {}).genesis || [], val = id => (raiz.querySelector('#' + id) || {}).value || '';
    gMsg = ''; gErro = false; if (a !== 'exportar') gSaida = '';
    if (a === 'exportar') {
      if (!g.length) { gMsg = tx('genVaziaErro'); gErro = true; return desenhar(); }
      const r = await window.imp.builder('genesisCodigo', { nos: g, nome: (rasc || atual || {}).nome || '' }).catch(() => null);
      if (r && r.codigo) { gSaida = r.codigo; await window.imp.copiarTexto(r.codigo); gMsg = tx('genCopiado'); } else { gMsg = tx('genVaziaErro'); gErro = true; }
    } else if (a === 'importar') {
      const r = await window.imp.builder('genesisLer', { texto: val('da-gen-cod') }).catch(() => null);
      if (!r || r.erro) { gMsg = tx('genCodErro'); gErro = true; } else if (!r.nos.length) { gMsg = tx('genSemNada'); gErro = true; } else { await aplicarGenesis(r.nos); gMsg = tx('genImportada', r.nome, r.nos.length); }
    } else if (a === 'salvar') {
      if (!g.length) { gMsg = tx('genVaziaErro'); gErro = true; return desenhar(); }
      const nome = val('da-gen-nome').trim() || ((rasc || atual || {}).nome || 'Genesis');
      const r = await window.imp.builder('genesisGuardar', { nome, nos: g }).catch(() => null);
      if (Array.isArray(r)) { GSALVAS = r; gMsg = tx('genGuardada', nome); }
    } else if (a === 'usar' || a === 'apagar') {
      const id = val('da-gen-salvas'), it = GSALVAS.find(x => x.id === id); if (!it) return desenhar();
      if (a === 'usar') { await aplicarGenesis(it.nos); gMsg = tx('genAplicada', it.nos.length); }
      else { const r = await window.imp.builder('genesisApagar', { id }).catch(() => null); if (Array.isArray(r)) GSALVAS = r; }
    }
    desenhar();
  }
  // apagar uma variante: no Editar sai do rascunho (o Salvar grava); fora dele, grava direto na estratégia
  async function apagarVariante(i) {
    const alvo = rasc || (atual && copia(atual)); if (!alvo || !alvo.variantes || alvo.variantes.length < 2 || !alvo.variantes[i]) return;
    const nome = alvo.variantes[i].nome || tx('variante') + ' ' + (i + 1);
    alvo.variantes.splice(i, 1);
    sel = i < sel ? sel - 1 : Math.min(sel, alvo.variantes.length - 1); passo = null;
    if (!rasc) {
      const r = await window.imp.builder('atlasSalvar', alvo).catch(e => ({ erro: String(e && e.message || e) }));
      if (r && !r.erro) { atual = r; await recarregar(); } else { msg = tx('erro'); erro = true; return desenhar(); }
    }
    msg = rasc ? '' : tx('varApagada', nome); erro = false; desenhar();   // no Editar só vale depois do Salvar
  }
  async function cliques(ev) {
    const q = s => ev.target.closest && ev.target.closest(s); let e;
    if ((e = q('[data-da-aba]'))) { if (e.dataset.daAba !== 'passivas') window.irMapas(e.dataset.daAba); return; }
    if ((e = q('[data-da-sec]'))) { secao = e.dataset.daSec; return desenhar(); }
    if ((e = q('[data-dg]'))) return acaoGenesis(e.dataset.dg);
    if ((e = q('[data-da-mestre]'))) { if (rasc) { const n = e.dataset.daMestre; rasc.mestre = rasc.mestre && rasc.mestre.nome === n ? rasc.mestre : { nome: n, habilidades: [] }; desenhar(); } return; }
    if ((e = q('[data-da-hab]'))) {
      if (!rasc || !rasc.mestre) return; const h = e.dataset.daHab, l = rasc.mestre.habilidades || (rasc.mestre.habilidades = []), i = l.indexOf(h);
      if (i >= 0) l.splice(i, 1); else if (l.length < 4) { l.push(h); mhNovo = h; } else { msg = tx('mestreCheio'); erro = true; }
      desenhar(); mhNovo = null; return;
    }
    if ((e = q('[data-da-rec]'))) { window.open(e.dataset.daRec, '_blank'); return; }
    if ((e = q('[data-da-varx]'))) {
      // apagar variante: o 1º clique pede confirmação no próprio botão ("Apagar?"), o 2º apaga (some sozinho em 3 s)
      if (e.dataset.conf !== '1') {
        raiz.querySelectorAll('.da-var-x.conf').forEach(b => { b.dataset.conf = ''; b.classList.remove('conf'); b.textContent = '×'; });
        e.dataset.conf = '1'; e.classList.add('conf'); e.textContent = tx('varConf');
        setTimeout(() => { if (e.isConnected && e.dataset.conf === '1') { e.dataset.conf = ''; e.classList.remove('conf'); e.textContent = '×'; } }, 3000);
        return;
      }
      return apagarVariante(+e.dataset.daVarx);
    }
    if ((e = q('[data-da-var]'))) { sel = +e.dataset.daVar; passo = null; return desenhar(); }
    if ((e = q('[data-da-passo]'))) { if (!rasc) irPasso(+e.dataset.daPasso, true); return; }
    if ((e = q('[data-da-dif]'))) {
      // a nota aparece na hora: os botões 1 a 5 e o círculo grande, sem redesenhar a tela (a árvore fica onde está)
      if (rasc) {
        const d = DIF(e.dataset.daDif); rasc.dificuldade = d;
        raiz.querySelectorAll('[data-da-dif]').forEach(b => b.classList.toggle('on', +b.dataset.daDif === d));
        const c = raiz.querySelector('.da-dif-c b'), s = raiz.querySelector('.da-dif small');
        if (c) c.textContent = d || '—'; if (s) s.textContent = tx('difs')[d];
      }
      return;
    }
    if ((e = q('[data-at-apagar]'))) { ev.stopPropagation(); atual = await window.imp.builder('atlasApagar', { id: e.dataset.atApagar }); sel = 0; passo = null; rasc = null; msg = ''; await recarregar(); return desenhar(); }
    if ((e = q('[data-at-abrir]'))) { const id = e.dataset.atAbrir; if (id === L.ativa && !rasc) return; atual = await window.imp.builder('atlasAbrir', { id }); sel = 0; passo = null; rasc = null; msg = ''; L.ativa = id; return desenhar(); }
    if ((e = q('[data-da]'))) {
      const a = e.dataset.da;
      if (a === 'ant' || a === 'prox') { const v = variante(); const agora = passo == null ? (v ? v.nos.length : 0) : passo; return irPasso(agora + (a === 'ant' ? -1 : 1), true); }
      if (a === 'nova') { rasc = { nome: '', dificuldade: 0, tag: 'endgame', notas: '', variantes: [{ nome: tx('variante') + ' 1', nos: [] }] }; sel = 0; passo = null; msg = ''; return desenhar(); }
      if (a === 'editar') { rasc = copia(atual); rasc.variantes = (rasc.variantes || []).map(v => ({ ...v, nos: v.nos.slice() })); if (!rasc.variantes.length) rasc.variantes.push({ nome: tx('variante') + ' 1', nos: [] }); passo = null; return desenhar(); }
      if (a === 'cancelar') { rasc = null; return desenhar(); }
      if (a === 'novaVar') { let k = rasc.variantes.length + 1; while (rasc.variantes.some(x => x.nome === tx('variante') + ' ' + k)) k++; rasc.variantes.push({ nome: tx('variante') + ' ' + k, nos: (variante() || { nos: [] }).nos.slice() }); sel = rasc.variantes.length - 1; return desenhar(); }
      if (a === 'salvar') { const nome = rasc.nome || tx('nova').replace(/^＋\s*/, ''); return pedir('atlasSalvar', { ...rasc, nome }, r => tx('salva', r.nome || nome)); }
      if (a === 'codigo') {
        const r = await window.imp.builder('atlasCodigo', { id: L.ativa });
        if (r && r.codigo) { window.imp.copiarTexto(r.codigo); msg = tx('codigoCopiado'); erro = false; } else { msg = tx('erro'); erro = true; }
        return desenhar();
      }
      if (a === 'abrirLink') { const d = dados(); if (d && d.link) window.open(d.link, '_blank'); return; }
      link = (raiz.querySelector('#da-link') || {}).value || '';
      if (!link.trim()) { msg = tx('erros')['atlas-link']; erro = true; return desenhar(); }
      if (a === 'importar') return pedir('atlasLink', { link: link.trim() }, r => { link = ''; return tx('importada', r.nome || ''); });
      if (a === 'atualizar') return pedir('atlasLink', { link: link.trim(), id: L.ativa }, () => { link = ''; return tx('atualizada'); });
    }
  }
  // aba ATLAS do Drop Builder: mostra a estratégia da build sem trocar a ativa do Drop Atlas (nem jogar fora um rascunho)
  window.atlasVer = async id => {
    if (rasc) return false;
    const a = id ? await window.imp.builder('atlasVer', { id }).catch(() => null) : null;
    atual = a && !a.erro ? a : null; sel = 0; passo = null; msg = ''; desenhar(); return true;
  };
  // a mesma tela vive em dois lugares (Drop Atlas › Passivas e a aba ATLAS do Drop Builder) e o estado é um só: quem
  // volta a ser mostrado chama atlasUsar(seção) para a tela desenhar nele de novo (senão o Editar desenhava na outra,
  // escondida). Troca de lugar descarta o rascunho do outro. Devolve true quando trocou (aí é preciso abrir de novo).
  window.atlasUsar = sec => { if (!sec || raiz === sec) return false; raiz = sec; rasc = null; passo = null; msg = ''; return true; };
  window.montarAtlasPassivas = async el => {
    raiz = document.createElement('section'); raiz.id = 'atlas-passivas'; raiz.dataset.l = window.L;
    raiz.addEventListener('click', cliques);
    // dica das habilidades dos mestres: nome, tier e o que ela faz, colada no ponteiro do mouse
    const tipM = document.querySelector('.da-mh-tip') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'da-mh-tip', hidden: true }));
    raiz.addEventListener('mousemove', ev => {
      const b = ev.target.closest && ev.target.closest('.da-mh[data-mh-nome]');
      if (!b) { tipM.hidden = true; return; }
      const linhas = (b.dataset.mhTxt || '').split('|').filter(Boolean);
      tipM.innerHTML = `<b>${esc(b.dataset.mhNome)}<small>T${esc(b.dataset.mhTier)}</small></b>${linhas.map(l => `<span>${esc(l)}</span>`).join('')}${b.dataset.mhOn === '1' ? `<em>${LG() === 'en' ? 'Chosen' : 'Escolhida'}</em>` : ''}`;
      tipM.hidden = false;
      const w = tipM.offsetWidth, h = tipM.offsetHeight;
      tipM.style.left = Math.min(innerWidth - w - 8, ev.clientX + 18) + 'px';
      tipM.style.top = Math.min(innerHeight - h - 8, ev.clientY + 18) + 'px';
    });
    raiz.addEventListener('mouseleave', () => { tipM.hidden = true; });
    raiz.addEventListener('input', ev => {
      const t = ev.target;
      if (t.id === 'da-link') link = t.value;
      else if (t.id === 'da-passo') irPasso(+t.value, false);
      else if (rasc && t.id === 'da-nome') rasc.nome = t.value;
      else if (rasc && t.id === 'da-notas') rasc.notas = t.value;
    });
    raiz.addEventListener('change', ev => {
      const t = ev.target;
      if (t.id === 'da-mostrar') { mostrarCaminho = t.checked; desenhar(); }
      else if (rasc && t.id === 'da-tag') rasc.tag = t.value;
    });
    raiz.addEventListener('keydown', ev => { if (ev.target.id === 'da-link' && ev.key === 'Enter') raiz.querySelector('[data-da="importar"]').click(); });
    el.replaceChildren(raiz); desenhar();
    const [a, A] = await Promise.all([window.imp.builder('atlasLer'), window.carregarAtlas(), recarregar()]);
    window.__atlasV = A && A.v ? String(A.v).split('.').slice(0, 3).join('.') : '0.5';
    window.__atlasNos = A && A.nos; MESTRES = await window.imp.mestresAtlas().catch(() => []) || [];
    GEN = await window.imp.genesis().catch(() => null);
    GSALVAS = await window.imp.builder('genesisLista').catch(() => []) || [];
    atual = a && !a.erro ? a : null; desenhar();
  };
})();
