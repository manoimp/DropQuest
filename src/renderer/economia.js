// Tela de Economia (Path of Exile 2). Os preços vêm do poe.ninja pelo "servidor de preços" do DropQuest
// (ver src/precos.js): o app nunca chama o poe.ninja direto. Tudo o que a página de economia do poe.ninja tem:
//   liga · busca em todas as categorias · categorias de câmbio e de únicos · filtro por nome · modo de valor
//   (Adaptativo, Divine, Exalted, Chaos) · valor com a troca (⇆) e equivalências · últimos 7 dias · volume por hora ·
//   par mais negociado · wiki · mostrar mais · página do item (pares, descrição, histórico por moeda).
// E o que o DropQuest soma: nomes em PT-BR (POE2WAY), ordenar por coluna, cotação no topo, abrir no trade oficial,
// copiar o nome, histórico guardado dia a dia pelo servidor, hora do preço e de onde ele veio.
(function () {
  const esc = window.esc;
  const CDN = 'https://web.poecdn.com';
  const POR_PAGINA = 40;

  const T = {
    pt: {
      tit: 'Economia', sub: 'Preços do câmbio do Path of Exile 2 (Currency Exchange da GGG), atualizados de hora em hora.',
      carregando: 'Carregando os preços…', semInternet: 'Sem conexão com o servidor de preços: mostrando a última cópia guardada.',
      amostra: 'Sem conexão e sem cópia guardada: mostrando os preços que vieram com o app.',
      liga: 'Liga', grupos: { trade: 'Com trade', ssf: 'Solo Self-Found (sem trade)', privada: 'Ligas privadas' }, ligaSemPreco: (l, p) => `O poe.ninja ainda não tem preços de ${l}: mostrando ${p}.`, buscar: 'Buscar item em todas as categorias…', filtrar: 'Filtrar pelo nome', valorModo: 'Mostrar valor em',
      adaptativo: 'Adaptativo', divine: 'Divine Orb', exalted: 'Exalted Orb', chaos: 'Chaos Orb',
      geral: 'Geral', unicos: 'Únicos', economia: 'Economia',
      cNome: 'Nome', cValor: 'Valor', c7: 'Últimos 7 dias', cVol: 'Volume / hora', cPop: 'Mais negociado', cBase: 'Base', cAnuncios: 'Anúncios',
      dValor: 'Quanto vale: moeda que você paga ⇆ quantidade do item. Passe o mouse para ver nas três moedas.',
      dVol: 'Valor negociado por hora no câmbio do jogo, em Divine Orb.', dPop: 'O par em que este item mais troca no câmbio.',
      d7: 'Variação do preço nos últimos 7 dias.', mais: n => `Mostrar mais (${n})`, nada: 'Nenhum item com esse nome.',
      semDados: 'Ainda não tem dados desta categoria nesta liga.', wiki: 'WIKI', wikiDica: 'Abrir no poe2db',
      atualizar: 'Atualizar agora', atualizado: (h, o) => `Preços de ${h}${o ? ' · ' + o : ''}`,
      origem: { servidor: 'servidor do DropQuest', cache: 'cópia guardada', amostra: 'preços do app' },
      fonte: 'Preços: poe.ninja (Currency Exchange da GGG) · nomes em PT-BR: POE2WAY. Não é afiliado à GGG.',
      cotacao: 'Cotação', umDiv: '1 Divine', voltar: 'Voltar', trade: 'Abrir no trade oficial', copiar: 'Copiar nome', copiado: 'Copiado!',
      historico: 'Histórico de preço', historicoDica: n => n > 7 ? `${n} dias guardados pelo servidor do DropQuest` : 'Últimos 7 dias (o servidor guarda um ponto por dia a partir de agora)',
      troca: 'Troca no câmbio', compra: 'Você paga', recebe: 'Você recebe', volHora: 'Volume / hora', descricao: 'Descrição',
      equivale: 'Equivale a', variacao: 'Variação em 7 dias', semDesc: 'Sem descrição nos dados do jogo.', aproxima: 'Valores convertidos pela cotação de agora.',
      itens: n => `${n} ${n === 1 ? 'item' : 'itens'}`, anuncios: n => `${n} anúncios`, variante: 'Variante', corrompido: 'Corrompido', nivelReq: n => `Requer nível ${n}`,
      sobe: 'Subiram mais (7 dias)', desce: 'Caíram mais (7 dias)', maisNeg: 'Mais negociados (por hora)', destaques: 'Destaques'
    },
    en: {
      tit: 'Economy', sub: 'Path of Exile 2 Currency Exchange prices (GGG), updated every hour.',
      carregando: 'Loading prices…', semInternet: 'No connection to the price server: showing the last saved copy.',
      amostra: 'No connection and no saved copy: showing the prices that came with the app.',
      liga: 'League', grupos: { trade: 'With trade', ssf: 'Solo Self-Found (no trade)', privada: 'Private leagues' }, ligaSemPreco: (l, p) => `poe.ninja has no prices for ${l} yet: showing ${p}.`, buscar: 'Search an item in every category…', filtrar: 'Filter by name', valorModo: 'Value display',
      adaptativo: 'Adaptive', divine: 'Divine Orb', exalted: 'Exalted Orb', chaos: 'Chaos Orb',
      geral: 'General', unicos: 'Uniques', economia: 'Economy',
      cNome: 'Name', cValor: 'Value', c7: 'Last 7 days', cVol: 'Volume / Hour', cPop: 'Most Popular', cBase: 'Base', cAnuncios: 'Listings',
      dValor: 'What it is worth: currency you pay ⇆ amount of the item. Hover to see it in all three currencies.',
      dVol: 'Value traded per hour on the in-game exchange, in Divine Orbs.', dPop: 'The pair this item trades the most against.',
      d7: 'Price change over the last 7 days.', mais: n => `Show more (${n})`, nada: 'No item with that name.',
      semDados: 'No data for this category in this league yet.', wiki: 'WIKI', wikiDica: 'Open on poe2db',
      atualizar: 'Refresh now', atualizado: (h, o) => `Prices from ${h}${o ? ' · ' + o : ''}`,
      origem: { servidor: 'DropQuest price server', cache: 'saved copy', amostra: 'bundled prices' },
      fonte: 'Prices: poe.ninja (GGG Currency Exchange) · PT-BR names: POE2WAY. Not affiliated with GGG.',
      cotacao: 'Rates', umDiv: '1 Divine', voltar: 'Back', trade: 'Open on the official trade site', copiar: 'Copy name', copiado: 'Copied!',
      historico: 'Price history', historicoDica: n => n > 7 ? `${n} days stored by the DropQuest server` : 'Last 7 days (the server stores one point per day from now on)',
      troca: 'Exchange', compra: 'You pay', recebe: 'You get', volHora: 'Volume / hour', descricao: 'Description',
      equivale: 'Worth', variacao: '7-day change', semDesc: 'No description in the game data.', aproxima: 'Converted with the current rates.',
      itens: n => `${n} ${n === 1 ? 'item' : 'items'}`, anuncios: n => `${n} listings`, variante: 'Variant', corrompido: 'Corrupted', nivelReq: n => `Requires level ${n}`,
      sobe: 'Top risers (7 days)', desce: 'Top fallers (7 days)', maisNeg: 'Most traded (per hour)', destaques: 'Highlights'
    }
  };
  const tx = (k, ...a) => { const v = (T[window.L] || T.pt)[k]; return typeof v === 'function' ? v(...a) : v; };
  const loc = () => (window.L === 'en' ? 'en-US' : 'pt-BR');

  // categorias na ordem do poe.ninja (nome do menu → tipo da API)
  const CATS = [
    ['Currency', 'Currency', 'Moedas', 'geral'], ['Fragments', 'Fragments', 'Fragmentos', 'geral'], ['Abyss', 'Abyssal Bones', 'Ossos do Abismo', 'geral'],
    ['UncutGems', 'Uncut Gems', 'Gemas Brutas', 'geral'], ['LineageSupportGems', 'Lineage Gems', 'Gemas de Linhagem', 'geral'], ['Essences', 'Essences', 'Essências', 'geral'],
    ['SoulCores', 'Soul Cores', 'Núcleos d’Alma', 'geral'], ['Idols', 'Idols', 'Ídolos', 'geral'], ['Runes', 'Runes', 'Runas', 'geral'], ['Ritual', 'Omens', 'Presságios', 'geral'],
    ['Expedition', 'Expedition', 'Expedição', 'geral'], ['Delirium', 'Liquid Emotions', 'Emoções Líquidas', 'geral'], ['Breach', 'Catalysts', 'Catalisadores', 'geral'],
    ['Verisium', 'Verisium', 'Verisium', 'geral'],
    ['UniqueWeapons', 'Unique Weapons', 'Armas Únicas', 'unicos'], ['UniqueArmours', 'Unique Armours', 'Armaduras Únicas', 'unicos'],
    ['UniqueAccessories', 'Unique Accessories', 'Acessórios Únicos', 'unicos'], ['UniqueFlasks', 'Unique Flasks', 'Frascos Únicos', 'unicos'],
    ['UniqueCharms', 'Unique Charms', 'Talismãs Únicos', 'unicos'], ['UniqueJewels', 'Unique Jewels', 'Joias Únicas', 'unicos'],
    ['UniqueSanctumRelics', 'Unique Relics', 'Relíquias Únicas', 'unicos'], ['UniqueTablets', 'Unique Tablets', 'Tábuas Únicas', 'unicos'],
    ['PrecursorTablets', 'Precursor Tablets', 'Tábuas Precursoras', 'unicos']
  ];
  const nomeCat = k => { const c = CATS.find(x => x[0] === k); return c ? (window.L === 'en' ? c[1] : c[2]) : k; };

  const st = { liga: null, cat: 'Currency', item: null, filtro: '', busca: '', modo: 'adaptativo', ordem: null, dir: -1, pagina: 1, hist: 'divine', carregando: false, msg: '' };
  let R = null;          // { dados, historico, origem, erro, ligas }
  let NOMES = {}, DESC = null, raiz = null;

  // ---------- números ----------
  const curto = v => {
    if (v == null || !isFinite(v)) return '—';
    const a = Math.abs(v), f = (x, d) => x.toLocaleString(loc(), { minimumFractionDigits: d, maximumFractionDigits: d });
    if (a >= 1e6) return f(v / 1e6, a >= 1e7 ? 0 : 1) + 'M';
    if (a >= 1e3) return f(v / 1e3, a >= 1e4 ? 0 : 1) + 'k';
    if (a >= 100) return f(v, 0);
    if (a >= 10) return f(v, a >= 10 ? 0 : 1);
    if (a >= 0.1) return f(v, 1);
    if (a >= 0.01) return f(v, 2);
    return f(v, 3);
  };
  const cheio = v => v == null ? '—' : v.toLocaleString(loc(), { maximumFractionDigits: v >= 100 ? 0 : v >= 1 ? 2 : 4 });
  const pct = v => v == null ? '' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v)).toLocaleString(loc()) + '%';

  // ---------- nomes, ícones e moedas ----------
  const nomePt = n => NOMES[n] || (/ \(Level \d+\)$/.test(n) && NOMES[n.replace(/ \(Level \d+\)$/, '')] ? NOMES[n.replace(/ \(Level \d+\)$/, '')] + n.match(/ \((Level \d+)\)$/)[0].replace('Level', 'Nível') : '');
  const nomeV = n => window.L === 'en' ? n : (nomePt(n) || n);
  const nomeDuplo = n => { const p = window.L === 'en' ? '' : nomePt(n); return p && p !== n ? `<span class="ec-n">${esc(p)}</span><small class="ec-en">${esc(n)}</small>` : `<span class="ec-n">${esc(n)}</span>`; };
  const icone = (src, cls = 'ec-ic') => src ? `<img class="${cls}" src="${esc(/^https?:/.test(src) ? src : CDN + src)}" alt="" loading="lazy" draggable="false">` : `<span class="${cls} vazio"></span>`;
  const moedas = () => (R && R.dados.core) || { taxas: { exalted: 1, chaos: 1 }, moedas: [] };
  const taxa = id => id === 'divine' ? 1 : (moedas().taxas[id] || null);                 // quantas unidades valem 1 Divine
  const icMoeda = id => { const m = moedas().moedas.find(x => x.id === id); if (m) return m.icone; const it = acharId(id); return it ? it.icone : ''; };
  const nomeMoeda = id => { const m = moedas().moedas.find(x => x.id === id); return m ? m.nome : (acharId(id) || {}).nome || id; };
  function acharId(id) { if (!R) return null; for (const c of Object.values(R.dados.categorias)) { const it = c.itens.find(x => x.id === id); if (it) return it; } return null; }
  const emMoeda = (vDiv, id) => { const t = taxa(id); return vDiv == null || !t ? null : vDiv * t; };

  // "X moeda ⇆ Y item", do jeito do poe.ninja: um dos lados sempre 1
  function troca(it, modo) {
    const v = it.v; if (v == null) return null;
    let id = modo;
    if (modo === 'adaptativo') id = ['divine', 'chaos', 'exalted'].find(m => m !== it.id && emMoeda(v, m) >= 1) || 'exalted';
    if (id === it.id) id = id === 'divine' ? 'chaos' : 'divine';
    const x = emMoeda(v, id);
    return x >= 1 ? { moeda: id, paga: x, recebe: 1 } : { moeda: id, paga: 1, recebe: x ? 1 / x : null };
  }
  const htmlTroca = (it, modo) => {
    const t = troca(it, modo); if (!t) return '—';
    return `<span class="ec-troca"><b>${curto(t.paga)}</b>${icone(icMoeda(t.moeda), 'ec-mi')}<i>⇆</i><b>${curto(t.recebe)}</b>${icone(it.icone, 'ec-mi')}</span>`;
  };
  const dicaValor = it => ['divine', 'exalted', 'chaos'].filter(m => m !== it.id).map(m => `${cheio(emMoeda(it.v, m))} ${nomeMoeda(m)}`).join('\n');
  function htmlPar(it) {
    if (!it.par || !it.parTaxa) return '—';
    const r = it.parTaxa;   // quantos do item por 1 da moeda do par
    return r >= 1 ? `<span class="ec-troca"><b>1</b>${icone(icMoeda(it.par), 'ec-mi')}<i>⇆</i><b>${curto(r)}</b>${icone(it.icone, 'ec-mi')}</span>`
      : `<span class="ec-troca"><b>${curto(1 / r)}</b>${icone(icMoeda(it.par), 'ec-mi')}<i>⇆</i><b>1</b>${icone(it.icone, 'ec-mi')}</span>`;
  }

  // ---------- gráficos ----------
  function spark(d, w = 64, h = 22) {
    if (!d || d.length < 2) return '';
    d = [0, ...d];
    const mn = Math.min(...d), mx = Math.max(...d), amp = mx - mn || 1;
    const pts = d.map((v, i) => [i * (w / (d.length - 1)), h - 2 - ((v - mn) / amp) * (h - 4)]);
    const linha = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('');
    const sobe = d[d.length - 1] >= d[0];
    return `<svg class="ec-spark ${sobe ? 'sobe' : 'desce'}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><path d="${linha}L${w},${h}L0,${h}Z" class="a"/><path d="${linha}" class="l"/></svg>`;
  }
  // série diária do item: a guardada pelo servidor; sem ela, a dos últimos 7 dias tirada do sparkline
  function serie(cat, it) {
    const guardada = R.historico && R.historico.dias && R.historico.dias[cat + ':' + it.id];
    if (guardada && guardada.length >= 8) return guardada.map(([d, v]) => ({ d, v }));
    if (!it.d7 || it.v == null) return (guardada || []).map(([d, v]) => ({ d, v }));
    const base = it.v / (1 + (it.d7t || 0) / 100), hoje = new Date(R.dados.gerado);
    // o sparkline é a variação (%) de cada dia contra o preço de 7 dias atrás, que entra como o 1º ponto
    return [0, ...it.d7].map((p, i, arr) => { const dt = new Date(hoje); dt.setUTCDate(dt.getUTCDate() - (arr.length - 1 - i)); return { d: dt.toISOString().slice(0, 10), v: base * (1 + p / 100) }; });
  }
  function grafico(pts, moeda) {
    if (!pts.length) return `<p class="desc">—</p>`;
    const W = 640, H = 220, pe = 46, pd = 14, pc = 14, pb = 28;
    const vals = pts.map(p => emMoeda(p.v, moeda));
    let mn = Math.min(...vals), mx = Math.max(...vals); if (mn === mx) { mn *= 0.95; mx *= 1.05; }
    const x = i => pe + (pts.length === 1 ? (W - pe - pd) / 2 : i * (W - pe - pd) / (pts.length - 1)), y = v => pc + (1 - (v - mn) / (mx - mn)) * (H - pc - pb);
    const linha = vals.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(v).toFixed(1)).join('');
    const grade = [0, 0.5, 1].map(f => { const v = mn + (mx - mn) * f; return `<line x1="${pe}" x2="${W - pd}" y1="${y(v)}" y2="${y(v)}"/><text x="${pe - 8}" y="${y(v) + 4}" text-anchor="end">${curto(v)}</text>`; }).join('');
    const passo = Math.max(1, Math.ceil(pts.length / 7));
    const datas = pts.map((p, i) => i % passo && i !== pts.length - 1 ? '' : `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${new Date(p.d + 'T12:00:00Z').toLocaleDateString(loc(), { day: '2-digit', month: '2-digit' })}</text>`).join('');
    const alvos = vals.map((v, i) => `<g class="ec-pt" data-i="${i}"><rect x="${x(i) - (W - pe - pd) / Math.max(1, pts.length - 1) / 2}" y="${pc}" width="${(W - pe - pd) / Math.max(1, pts.length - 1)}" height="${H - pc - pb}"/><circle cx="${x(i)}" cy="${y(v)}" r="4"/><title>${new Date(pts[i].d + 'T12:00:00Z').toLocaleDateString(loc())}: ${cheio(v)} ${nomeMoeda(moeda)}</title></g>`).join('');
    return `<svg class="ec-graf" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><g class="g">${grade}${datas}</g><path class="a" d="${linha}L${x(vals.length - 1)},${H - pb}L${x(0)},${H - pb}Z"/><path class="l" d="${linha}"/>${alvos}</svg>`;
  }

  // ---------- links ----------
  const wiki = n => `https://poe2db.tw/${window.L === 'en' ? 'us' : 'pt'}/${encodeURIComponent(n.replace(/ \(Level \d+\)$/, '').replace(/ /g, '_'))}`;
  function linkTrade(cat, it) {
    const liga = encodeURIComponent((R.dados.liga) || 'Standard');
    const c = R.dados.categorias[cat];
    if (c && c.tipo === 'cambio') return `https://www.pathofexile.com/trade2/exchange/poe2/${liga}?q=${encodeURIComponent(JSON.stringify({ exchange: { status: { option: 'online' }, have: [it.id === 'divine' ? 'exalted' : 'divine'], want: [it.id] } }))}`;
    return `https://www.pathofexile.com/trade2/search/poe2/${liga}?q=${encodeURIComponent(JSON.stringify({ query: { status: { option: 'online' }, name: it.nome, type: it.base || undefined } }))}`;
  }

  // ---------- lista ----------
  function itensDaCat() {
    const c = R.dados.categorias[st.cat] || { itens: [] };
    const f = st.filtro.trim().toLowerCase();
    let l = c.itens.filter(it => !f || it.nome.toLowerCase().includes(f) || (nomePt(it.nome) || '').toLowerCase().includes(f) || (it.base || '').toLowerCase().includes(f));
    const chave = { nome: it => nomeV(it.nome).toLowerCase(), valor: it => it.v ?? -1, d7: it => it.d7t ?? -1e9, vol: it => it.vol ?? -1, anuncios: it => it.anuncios ?? -1, base: it => (it.base || '').toLowerCase() }[st.ordem || 'valor'];
    l = l.slice().sort((a, b) => { const x = chave(a), y = chave(b); return (x < y ? -1 : x > y ? 1 : 0) * (st.ordem === 'nome' || st.ordem === 'base' ? -st.dir : st.dir); });
    return { c, l };
  }
  const cab = (k, txt, dica, cls = '') => `<th class="${cls} ${st.ordem === k || (!st.ordem && k === 'valor') ? 'ord' : ''}" data-ord="${k}" title="${esc(dica || '')}">${esc(txt)}${dica ? '<i class="ec-i">i</i>' : ''}<span class="ec-seta">${(st.ordem === k || (!st.ordem && k === 'valor')) ? (st.dir < 0 ? '▾' : '▴') : ''}</span></th>`;
  function htmlTabela() {
    const { c, l } = itensDaCat();
    if (!c.itens.length) return `<div class="ec-vazio">${esc(tx('semDados'))}</div>`;
    if (!l.length) return `<div class="ec-vazio">${esc(tx('nada'))}</div>`;
    const vis = l.slice(0, st.pagina * POR_PAGINA), resto = l.length - vis.length;
    const pct7 = it => it.d7t == null ? '' : `<span class="ec-pct ${it.d7t > 0 ? 'sobe' : it.d7t < 0 ? 'desce' : ''}">${pct(it.d7t)}</span>`;
    const nomeCel = it => `<td class="ec-nome"><button class="ec-abrir" data-item="${esc(it.id)}">${icone(it.icone)}<span class="ec-nn">${nomeDuplo(it.nome)}${it.var ? `<small class="ec-var">${esc(it.var)}</small>` : ''}</span></button><button class="ec-wiki" data-link="${esc(wiki(it.nome))}" title="${esc(tx('wikiDica'))}">${tx('wiki')}<svg viewBox="0 0 24 24"><path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg></button></td>`;
    let corpo, cabs;
    if (c.tipo === 'unicos') {
      cabs = cab('nome', tx('cNome'), '', 'esq') + cab('base', tx('cBase'), '', 'esq') + cab('valor', tx('cValor'), tx('dValor')) + cab('d7', tx('c7'), tx('d7')) + cab('anuncios', tx('cAnuncios'), '');
      corpo = vis.map(it => `<tr>${nomeCel(it)}<td class="ec-base">${esc(nomeV(it.base || ''))}</td><td class="ec-val" title="${esc(dicaValor(it))}">${htmlTroca(it, st.modo)}</td><td class="ec-7">${spark(it.d7)}${pct7(it)}</td><td class="ec-num">${it.anuncios ?? '—'}</td></tr>`).join('');
    } else {
      cabs = cab('nome', tx('cNome'), '', 'esq') + cab('valor', tx('cValor'), tx('dValor')) + cab('d7', tx('c7'), tx('d7')) + cab('vol', tx('cVol'), tx('dVol')) + `<th class="c-pop" title="${esc(tx('dPop'))}">${esc(tx('cPop'))}<i class="ec-i">i</i></th>`;
      corpo = vis.map(it => `<tr>${nomeCel(it)}<td class="ec-val" title="${esc(dicaValor(it))}">${htmlTroca(it, st.modo)}</td><td class="ec-7">${spark(it.d7)}${pct7(it)}</td><td class="ec-num">${curto(it.vol)}${icone(icMoeda('divine'), 'ec-mi')}</td><td class="ec-val c-pop">${htmlPar(it)}</td></tr>`).join('');
    }
    return `<div class="ec-rola"><table class="ec-tab"><thead><tr>${cabs}</tr></thead><tbody>${corpo}</tbody></table></div>${resto > 0 ? `<button class="btn ec-mais" id="ec-mais">${esc(tx('mais', resto))}</button>` : ''}`;
  }

  // destaques da categoria (o que mais subiu, caiu e trocou): resumo rápido acima da tabela
  function htmlDestaques() {
    const c = R.dados.categorias[st.cat]; if (!c || c.tipo !== 'cambio' || c.itens.length < 6 || st.filtro) return '';
    const vivos = c.itens.filter(it => (it.vol || 0) >= 1 && it.d7t != null);
    const top = (arr, n = 3) => arr.slice(0, n).map(it => `<button class="ec-dq" data-item="${esc(it.id)}">${icone(it.icone, 'ec-mi')}<span>${esc(nomeV(it.nome))}</span><b class="${it.d7t > 0 ? 'sobe' : 'desce'}">${pct(it.d7t)}</b></button>`).join('');
    const vol = c.itens.slice().sort((a, b) => (b.vol || 0) - (a.vol || 0)).slice(0, 3).map(it => `<button class="ec-dq" data-item="${esc(it.id)}">${icone(it.icone, 'ec-mi')}<span>${esc(nomeV(it.nome))}</span><b>${curto(it.vol)}</b></button>`).join('');
    return `<div class="ec-dqs"><div><div class="rot">${tx('sobe')}</div>${top(vivos.slice().sort((a, b) => b.d7t - a.d7t))}</div><div><div class="rot">${tx('desce')}</div>${top(vivos.slice().sort((a, b) => a.d7t - b.d7t))}</div><div><div class="rot">${tx('maisNeg')}</div>${vol}</div></div>`;
  }

  // ---------- página do item ----------
  function htmlItem() {
    const c = R.dados.categorias[st.cat], it = c && c.itens.find(x => x.id === st.item);
    if (!it) { st.item = null; return htmlLista(); }
    const desc = DESC ? ((window.L === 'en' ? DESC.en : DESC.pt) || {})[it.nome.replace(/ \(Level \d+\)$/, '')] || (DESC.en || {})[it.nome] : null;
    const pares = ['chaos', 'exalted', 'divine'].filter(m => m !== it.id).map(m => {
      const x = emMoeda(it.v, m), um = x >= 1;
      return `<div class="ec-parc"><div class="rot">${tx('troca')}</div><div class="ec-troca grande"><b>${curto(um ? x : 1)}</b>${icone(icMoeda(m), 'ec-mi')}<i>⇆</i><b>${curto(um ? 1 : 1 / x)}</b>${icone(it.icone, 'ec-mi')}</div><small>${esc(nomeMoeda(m))}</small></div>`;
    }).join('');
    const pts = serie(st.cat, it);
    const hist = ['divine', 'exalted', 'chaos'].filter(m => m !== it.id).includes(st.hist) ? st.hist : (it.id === 'divine' ? 'exalted' : 'divine');
    const pctTxt = it.d7t == null ? '' : `<span class="ec-pct ${it.d7t > 0 ? 'sobe' : it.d7t < 0 ? 'desce' : ''}">${pct(it.d7t)}</span>`;
    return `<nav class="ec-migalha"><button data-ir="eco">${tx('economia')}</button><span>›</span><button data-ir="cat">${esc(nomeCat(st.cat))}</button><span>›</span><b>${esc(nomeV(it.nome))}</b></nav>
      <div class="ec-item-topo">${icone(it.icone, 'ec-ic-g')}<div class="ec-item-nome"><h2>${esc(nomeV(it.nome))}</h2>${window.L === 'en' || !nomePt(it.nome) ? '' : `<div class="ec-en">${esc(it.nome)}</div>`}
        <div class="ec-item-sub">${esc(nomeCat(st.cat))}${it.base ? ' · ' + esc(nomeV(it.base)) : ''}${it.var ? ' · ' + esc(tx('variante')) + ': ' + esc(it.var) : ''}${it.corr ? ' · ' + esc(tx('corrompido')) : ''}${it.nivel ? ' · ' + esc(tx('nivelReq', it.nivel)) : ''}</div></div>
        <div class="ec-item-acoes"><button class="btn prim" data-link="${esc(linkTrade(st.cat, it))}">${esc(tx('trade'))}</button><button class="btn" id="ec-copiar" data-nome="${esc(it.nome)}">${esc(tx('copiar'))}</button><button class="btn leve" data-link="${esc(wiki(it.nome))}">${tx('wiki')} ↗</button></div></div>
      <div class="ec-item-grade">
        <div class="cartao ec-preco"><div class="rot">${tx('equivale')}</div>
          <div class="ec-equiv">${['divine', 'exalted', 'chaos'].filter(m => m !== it.id).map(m => `<div>${icone(icMoeda(m), 'ec-mi')}<b>${cheio(emMoeda(it.v, m))}</b><small>${esc(nomeMoeda(m))}</small></div>`).join('')}</div>
          <div class="ec-linha-info"><span>${tx('variacao')} ${pctTxt}</span>${it.vol != null ? `<span>${tx('volHora')} <b>${curto(it.vol)}</b>${icone(icMoeda('divine'), 'ec-mi')}</span>` : ''}${it.anuncios != null ? `<span>${esc(tx('anuncios', it.anuncios))}</span>` : ''}</div>
          ${c.tipo === 'cambio' ? `<div class="ec-pares">${pares}${it.par ? `<div class="ec-parc"><div class="rot">${tx('cPop')}</div><div class="ec-troca grande">${htmlPar(it).replace('class="ec-troca"', 'class="ec-troca-i"')}</div><small>${esc(nomeMoeda(it.par))}</small></div>` : ''}</div>` : ''}
        </div>
        <div class="cartao ec-desc"><div class="rot">${tx('descricao')}</div>${desc ? `<p>${esc(desc).replace(/\n/g, '<br>')}</p>` : `<p class="desc">${tx('semDesc')}</p>`}
          ${it.mods && it.mods.length ? `<ul class="ec-mods">${it.mods.map(m => `<li>${esc(m)}</li>`).join('')}</ul>` : ''}${it.texto ? `<p class="ec-flavour">${esc(it.texto)}</p>` : ''}</div>
      </div>
      <div class="cartao ec-hist"><div class="ec-hist-cab"><div><div class="rot">${tx('historico')}</div><small>${esc(tx('historicoDica', pts.length))} · ${esc(tx('aproxima'))}</small></div>
        <div class="abas-c">${['divine', 'exalted', 'chaos'].filter(m => m !== it.id).map(m => `<button class="aba-c ${hist === m ? 'on' : ''}" data-hist="${m}">${icone(icMoeda(m), 'ec-mi')}${esc(nomeMoeda(m))}</button>`).join('')}</div></div>
        ${grafico(pts, hist)}</div>`;
  }

  // ---------- busca global ----------
  function htmlSugestoes() {
    const q = st.busca.trim().toLowerCase(); if (q.length < 2) return '';
    const res = [];
    for (const [k, c] of Object.entries(R.dados.categorias)) for (const it of c.itens) {
      const pt = (nomePt(it.nome) || '').toLowerCase();
      if (it.nome.toLowerCase().includes(q) || pt.includes(q)) res.push([k, it]);
      if (res.length >= 12) break;
    }
    if (!res.length) return `<div class="ec-sug"><div class="ec-sug-nada">${esc(tx('nada'))}</div></div>`;
    return `<div class="ec-sug">${res.map(([k, it]) => `<button data-cat-item="${k}|${esc(it.id)}">${icone(it.icone, 'ec-mi')}<span>${esc(nomeV(it.nome))}<small>${esc(nomeCat(k))}</small></span><b>${htmlTroca(it, st.modo)}</b></button>`).join('')}</div>`;
  }

  function htmlLado() {
    const grupo = g => CATS.filter(c => c[3] === g).map(([k]) => {
      const c = R.dados.categorias[k]; const n = c ? c.itens.length : 0; const ic = c && c.itens.length ? c.itens.slice().sort((a, b) => (b.vol || b.anuncios || 0) - (a.vol || a.anuncios || 0))[0].icone : '';
      return `<button class="ec-cat ${st.cat === k ? 'on' : ''} ${n ? '' : 'sem'}" data-cat="${k}">${icone(ic, 'ec-mi')}<span>${esc(nomeCat(k))}</span><small>${n || ''}</small></button>`;
    }).join('');
    return `<aside class="ec-lado"><div class="rot">${tx('geral')}</div>${grupo('geral')}<div class="rot">${tx('unicos')}</div>${grupo('unicos')}</aside>`;
  }

  function htmlLista() {
    return `<nav class="ec-migalha"><button data-ir="eco">${tx('economia')}</button><span>›</span><b>${esc(nomeCat(st.cat))}</b></nav>
      <div class="ec-cat-topo"><h2>${esc(nomeCat(st.cat))}</h2><small>${esc(tx('itens', (R.dados.categorias[st.cat] || { itens: [] }).itens.length))}</small></div>
      <div class="ec-ferr"><label class="ec-campo"><input id="ec-filtro" type="text" placeholder="${esc(tx('filtrar'))}" value="${esc(st.filtro)}" autocomplete="off"></label>
        <label class="ec-campo ec-modo"><span>${tx('valorModo')}</span><select id="ec-modo">${['adaptativo', 'divine', 'exalted', 'chaos'].map(m => `<option value="${m}" ${st.modo === m ? 'selected' : ''}>${esc(tx(m))}</option>`).join('')}</select></label></div>
      ${htmlDestaques()}${htmlTabela()}`;
  }

  function htmlTopo() {
    const d = R.dados, hora = new Date(d.gerado).toLocaleString(loc(), { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    const t = d.core ? d.core.taxas : {};
    const aviso = st.liga && st.liga !== d.liga && !/^(Solo Self-Found|Hardcore SSF)$/.test(st.liga) ? tx('ligaSemPreco', st.liga, d.nome || d.liga) : R.origem === 'amostra' ? tx('amostra') : R.erro && R.origem === 'cache' ? tx('semInternet') : '';
    return `<div class="ec-topo"><div><h1>${tx('tit')}</h1><p class="sub">${tx('sub')}</p></div>
        <div class="ec-cot" title="${esc(tx('cotacao'))}"><span class="rot">${tx('cotacao')}</span><span>${icone(icMoeda('divine'), 'ec-mi')}<b>1</b></span><i>=</i><span><b>${cheio(t.exalted)}</b>${icone(icMoeda('exalted'), 'ec-mi')}</span><i>=</i><span><b>${cheio(t.chaos)}</b>${icone(icMoeda('chaos'), 'ec-mi')}</span></div></div>
      <div class="ec-barra">
        <label class="ec-campo ec-busca"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg><input id="ec-busca" type="search" placeholder="${esc(tx('buscar'))}" value="${esc(st.busca)}" autocomplete="off">${htmlSugestoes()}</label>
        ${htmlLiga()}
        <div class="ec-hora"><small>${esc(tx('atualizado', hora, (T[window.L] || T.pt).origem[R.origem] || ''))}</small><button class="btn leve" id="ec-atualizar" ${st.carregando ? 'disabled' : ''}>↻ ${tx('atualizar')}</button></div>
      </div>${aviso ? `<div class="ec-aviso">${esc(aviso)}</div>` : ''}`;
  }

  // seletor de liga próprio (o <select> nativo abre um menu branco do Windows)
  function htmlLiga() {
    const ls = R.ligas || [], at = ls.find(l => l.id === st.liga), nome = at ? at.nome : (st.liga || (R.dados && R.dados.liga) || '');
    const sub = g => ({ trade: 'TRADE', ssf: 'SSF', privada: 'PRIV' })[g] || '';
    const menu = st.ligaAberta ? `<div class="ec-liga-menu" role="listbox">${['trade', 'ssf', 'privada'].map(g => {
      const x = ls.filter(l => (l.grupo || 'trade') === g); if (!x.length) return '';
      return `<div class="ec-liga-g">${esc(tx('grupos')[g])}</div>${x.map(l => `<button class="ec-liga-op ${l.id === st.liga ? 'on' : ''}" data-liga="${esc(l.id)}" role="option" aria-selected="${l.id === st.liga}"><span>${esc(l.nome)}</span><svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg></button>`).join('')}`;
    }).join('')}</div>` : '';
    return `<div class="ec-campo ec-liga ${st.ligaAberta ? 'aberta' : ''}"><span>${tx('liga')}</span><button id="ec-liga-bt" class="ec-liga-bt" aria-haspopup="listbox" aria-expanded="${!!st.ligaAberta}"><b>${esc(nome)}</b>${at ? `<em>${sub(at.grupo || 'trade')}</em>` : ''}<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>${menu}</div>`;
  }

  function desenhar() {
    if (!raiz || !raiz.isConnected) return;
    raiz.dataset.l = window.L;
    if (!R) { raiz.innerHTML = `<h1>${tx('tit')}</h1><p class="sub">${st.msg ? esc(st.msg) : tx('carregando')}</p>`; return; }
    const foco = document.activeElement && raiz.contains(document.activeElement) && document.activeElement.id ? [document.activeElement.id, document.activeElement.selectionStart] : null;
    const rol = raiz.querySelector('.ec-corpo'), y = rol ? rol.scrollTop : 0;
    raiz.innerHTML = `${htmlTopo()}<div class="ec-grade">${htmlLado()}<section class="ec-corpo">${st.item ? htmlItem() : htmlLista()}</section></div><p class="ec-fonte">${esc(tx('fonte'))}</p>`;
    if (foco) { const el = document.getElementById(foco[0]); if (el) { el.focus(); try { el.setSelectionRange(foco[1], foco[1]); } catch {} } }
    const r2 = raiz.querySelector('.ec-corpo'); if (r2 && st.manterRolagem) r2.scrollTop = y; st.manterRolagem = false;
  }

  async function carregar(forcar) {
    st.carregando = true; desenhar();
    try {
      const r = await window.imp.precos('liga', st.liga, !!forcar);
      R = r; st.liga = r.ligaEscolhida || r.dados.liga; st.msg = '';
      try { const t = await window.imp.precos('listaLigas'); if (t && t.ligas && t.ligas.length) R.ligas = t.ligas.map(l => ({ id: l.id, nome: l.nome, grupo: l.grupo, precos: l.precos })); } catch {}
      if (!NOMES || !Object.keys(NOMES).length) NOMES = await window.imp.precos('nomes');
      if (!DESC) DESC = await window.imp.descricoes().catch(() => null);
    } catch (e) { st.msg = String(e && e.message || e); }
    st.carregando = false; desenhar();
  }

  function eventos() {
    raiz.addEventListener('click', ev => {
      if (st.ligaAberta && !ev.target.closest('.ec-liga')) { st.ligaAberta = false; desenhar(); }
      const b = ev.target.closest('button,[data-ord]'); if (!b || !raiz.contains(b)) return;
      if (b.id === 'ec-liga-bt') { st.ligaAberta = !st.ligaAberta; desenhar(); return; }
      if (b.dataset.liga) { st.ligaAberta = false; if (b.dataset.liga !== st.liga) { st.liga = b.dataset.liga; st.item = null; window.imp.precos('definirLiga', st.liga); carregar(); } else desenhar(); return; }
      if (b.dataset.link) { window.imp.abrirLink(b.dataset.link); return; }
      if (b.dataset.cat) { st.cat = b.dataset.cat; st.item = null; st.filtro = ''; st.pagina = 1; st.ordem = null; st.dir = -1; desenhar(); return; }
      if (b.dataset.item) { st.item = b.dataset.item; desenhar(); raiz.querySelector('.ec-corpo')?.scrollTo(0, 0); return; }
      if (b.dataset.catItem) { const [k, id] = b.dataset.catItem.split('|'); st.cat = k; st.item = id; st.busca = ''; desenhar(); return; }
      if (b.dataset.ir) { st.item = null; if (b.dataset.ir === 'eco') { st.cat = 'Currency'; st.filtro = ''; } desenhar(); return; }
      if (b.dataset.hist) { st.hist = b.dataset.hist; desenhar(); return; }
      if (b.dataset.ord) { const k = b.dataset.ord; if ((st.ordem || 'valor') === k) st.dir = -st.dir; else { st.ordem = k; st.dir = -1; } st.manterRolagem = true; desenhar(); return; }
      if (b.id === 'ec-mais') { st.pagina++; st.manterRolagem = true; desenhar(); return; }
      if (b.id === 'ec-atualizar') { carregar(true); return; }
      if (b.id === 'ec-copiar') { window.imp.copiarTexto(b.dataset.nome); b.textContent = tx('copiado'); setTimeout(() => desenhar(), 1200); }
    });
    raiz.addEventListener('input', ev => {
      if (ev.target.id === 'ec-filtro') { st.filtro = ev.target.value; st.pagina = 1; desenhar(); }
      if (ev.target.id === 'ec-busca') { st.busca = ev.target.value; desenhar(); }
    });
    raiz.addEventListener('change', ev => {
      if (ev.target.id === 'ec-modo') { st.modo = ev.target.value; try { localStorage.setItem('dq-eco-modo', st.modo); } catch {} st.manterRolagem = true; desenhar(); }
    });
    raiz.addEventListener('keydown', ev => { if (ev.key === 'Escape' && st.ligaAberta) { st.ligaAberta = false; desenhar(); return; } if (ev.key === 'Escape' && st.busca) { st.busca = ''; desenhar(); } });
  }

  window.montarEconomia = function (m, entrou) {
    try { st.modo = localStorage.getItem('dq-eco-modo') || st.modo; } catch {}
    // a tela sempre abre em Moedas (a liga escolhida continua)
    if (entrou !== false) Object.assign(st, { cat: 'Currency', item: null, filtro: '', busca: '', pagina: 1, ordem: null, dir: -1, ligaAberta: false });
    m.innerHTML = '<div id="economia" class="economia"></div>';
    raiz = m.firstElementChild; eventos();
    if (R) desenhar(); else carregar();
  };
  // usado pelo price check do painel e pelos testes
  window.economiaAbrirItem = (cat, id) => { st.cat = cat; st.item = id; desenhar(); };
})();
