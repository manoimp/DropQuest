// Janelinha do Price check (abre ao lado do mouse, por cima do jogo). Recebe do processo principal o item lido
// (src/item-texto.js), o preço (src/precos.js) e os filtros já preenchidos (src/pc-filtros.js). Tudo em PT-BR ou EN.
// Itens sem preço fixo (raros, mágicos, únicos sem poe.ninja): afixos clicáveis com mín./máx., filtros no estilo do
// PoE2 Overlay e a busca no trade oficial; cada anúncio tem o 👁 (item do vendedor, num painel ao lado) e, na compra
// instantânea, o 🏠 (ir ao hideout do vendedor, com a conta do trade conectada nos Ajustes).
(function () {
  const CDN = 'https://web.poecdn.com';
  const T = {
    pt: { preco: 'Preço', cada: 'cada', pilha: (n, v) => `Pilha com ${n}: ${v}`, troca: 'Troca no câmbio', d7: '7 dias', vol: 'Volume/h', anuncios: n => `${n} anúncios`,
      trade: 'Abrir no trade', economia: 'Ver na Economia', fechar: 'Fechar (Esc)', fonte: (h, l) => `${l} · preço de ${h}`,
      semPreco: 'Sem preço fixo', buscarTrade: 'Abrir no trade', mods: 'Modificadores',
      naoItem: 'Não consegui ler o item. Passe o mouse no item e tente de novo.', semTeclado: 'Não deu para copiar o item agora. Passe o mouse no item e tente de novo.',
      falhou: 'Algo deu errado ao ler este item. Passe o mouse no item e tente de novo.', carregando: 'Lendo o item…',
      semPrecos: 'Os preços ainda não carregaram. Abra a tela Economia uma vez com internet.', semStats: 'A lista de afixos do trade ainda está baixando: os afixos ficam clicáveis na próxima vez.',
      raridade: { Currency: 'Moeda', Unique: 'Único', Rare: 'Raro', Magic: 'Mágico', Normal: 'Normal', Gem: 'Gema' }, corrompido: 'Corrompido', nivelItem: n => `Nível do item ${n}`, nivelGema: n => `Nível ${n}`, outras: 'Outras variantes',
      liga: 'Liga', grupos: { trade: 'Com trade', ssf: 'Solo Self-Found (sem trade)', privada: 'Ligas privadas' }, addPrivada: '+ Adicionar liga privada…', privadaPh: 'Nome exato da liga (ex.: Minha Liga (PL12345))', ok: 'OK', semTradeAviso: l => `${l} não tem trade: o preço é só referência da liga principal e a busca no trade fica desligada.`, ligaDica: 'A liga em que você está jogando. Vale para o app todo (Economia, Price check e trade).', ligaSemPreco: (l, p) => `O poe.ninja ainda não tem preços de ${l}: o preço mostrado é de ${p}. A busca no trade usa ${l}.`,
      prefixos: 'Prefixos', sufixos: 'Sufixos', implicitos: 'Implícito', runas: 'Runas e núcleos (soquetes)', encantos: 'Encantamento', unicos: 'Afixos do único',
      marcas: { crafted: ['Criado', 'Crafted'], desecrated: ['Profanado', 'Desecrated'], fractured: ['Talhado', 'Fractured'] }, requer: 'Requer',
      marque: 'Marque os afixos e filtros que importam e aperte Buscar preço. A janela fica parada enquanto você escolhe.',
      buscar: n => n ? `Buscar preço (${n} ${n === 1 ? 'filtro' : 'filtros'})` : 'Buscar preço', buscando: 'Buscando no trade…', min: 'mín.', max: 'máx.', item: 'item', semStat: 'o trade não tem este afixo para busca',
      achados: n => `${n} ${n === 1 ? 'anúncio parecido' : 'anúncios parecidos'}`, nenhum: 'Nenhum anúncio com esses filtros. Desmarque um ou baixe o mínimo.', maisBarato: 'Mais barato', media: n => `Média dos ${n} primeiros`,
      abrirBusca: 'Abrir esta busca no trade', espera: s => `O trade pediu uma pausa: tente de novo em ${s} s.`, tempo: 'O trade demorou demais para responder. Tente de novo.', erroTrade: m => `Não deu para buscar agora (${m}).`,
      filtros: 'Filtros', busca: 'Busca', parecido: 'Parecido', igual: 'Igual', anuncio: 'Anúncio', qualquer: 'Qualquer', instantanea: 'Instantânea', soOnline: 'Só online',
      moeda: 'Moeda', emDivino: 'Em Divino', numTit: 'Números do item', numDica: 'Clique num número para usar na busca (mínimo de 90% do valor)', hibrido: d => `Híbrido: ${d}`, faixaDano: 'Dano por golpe', mediaB: q => `Média de ${q}`, afixosUsados: (a, t) => `Afixos usados <b>${a} de ${t}</b>`, filtrosAb: n => `Filtros${n ? ` <b>${n} ligados</b>` : ''}`, buscarDeNovo: 'Buscar de novo', verPreco: 'Ver preço', semBuscaB: 'Marque os afixos que importam e veja o preço.', faixaDica: 'Cada risco é um anúncio: onde estão os preços, do mais barato ao mais caro', moedas: { '': 'Qualquer (em Exaltado)', exalted_divine: 'Exaltado ou Divino', exalted: 'Orbe Exaltado', divine: 'Orbe Divino', chaos: 'Orbe do Caos' },
      base: 'Base', estaBase: 'Esta base', mesmoTipo: 'Qualquer do tipo', raridadeRot: 'Raridade', raridades: { nonunique: 'Qualquer não-único', rare: 'Raro', magic: 'Mágico', normal: 'Normal', unique: 'Único', '': 'Qualquer' },
      corrRot: 'Corrompido', tantoFaz: 'Tanto faz', sim: 'Sim', nao: 'Não',
      q20: 'Com 20% de qualidade (o máximo), como nos outros price checks',
      f: { map_tier: 'Tier da Pedra-guia', gem_level: 'Nível da gema', pdps: 'DPS físico', edps: 'DPS elemental', dps: 'DPS total', aps: 'Ataques por segundo', crit: 'Chance de crítico', ar: 'Armadura', ev: 'Evasão', es: 'Escudo de energia', block: 'Bloqueio', spirit: 'Espírito', quality: 'Qualidade', ilvl: 'Nível do item', lvl: 'Nível requerido', rune_sockets: 'Soquetes (runas)', gem_sockets: 'Soquetes da gema' },
      instTag: 'Instantânea', verItem: 'Ver o item do vendedor', irHideout: 'Ir ao hideout do vendedor (compra instantânea)', semConta: 'Entre com a conta do Path of Exile em Ajustes → Conta do trade para ir ao hideout',
      soPessoa: 'Anúncio para combinar com o vendedor (sem compra instantânea)', listado: 'Listado', vendedor: 'Vendedor', agora: 'agora',
      indo: v => `Indo ao hideout de ${v}…`, indoTeste: v => `Modo de teste: a viagem ao hideout de ${v} só foi anotada no log.`, onde: (aba, c, l) => `Aba "${aba}" · coluna ${c}, linha ${l}`, ondeSem: 'A posição no baú do vendedor não veio no anúncio.',
      indoDica: 'Quando o baú do vendedor abrir, procure o item nesta casa.', disputado: 'Outras pessoas estão comprando este item agora.', irAssim: 'Ir mesmo assim', vencido: 'Este anúncio venceu (o convite dura uns 5 minutos). Busque de novo.',
      semToken: 'O trade não mandou o convite do hideout neste anúncio. Busque de novo; se continuar, entre de novo na conta nos Ajustes.', recusado: m => `O trade recusou a viagem (${m}).`, contaPara: 'Entrar com a conta',
      soquetes: n => `${n} ${n === 1 ? 'soquete' : 'soquetes'}`, elem: { fire: 'fogo', cold: 'frio', lightning: 'raio', chaos: 'caos', physical: 'físico' },
      props: { Quality: 'Qualidade', 'Physical Damage': 'Dano físico', 'Elemental Damage': 'Dano elemental', 'Critical Hit Chance': 'Chance de golpe crítico', 'Attacks per Second': 'Ataques por segundo', 'Reload Time': 'Tempo de recarga', Armour: 'Armadura', 'Evasion Rating': 'Evasão', 'Energy Shield': 'Escudo de energia', Spirit: 'Espírito', 'Block chance': 'Chance de bloqueio', 'Chaos Damage': 'Dano de caos', 'Fire Damage': 'Dano de fogo', 'Cold Damage': 'Dano de frio', 'Lightning Damage': 'Dano de raio',
        Sockets: 'Soquetes', 'Waystone Tier': 'Tier da Pedra-guia', 'Revives Available': 'Ressurreições disponíveis', 'Monster Pack Size': 'Tamanho dos grupos de monstros', 'Item Rarity': 'Raridade de itens',
        'Item Quantity': 'Quantidade de itens', 'Waystone Drop Chance': 'Chance de Pedra-guia', 'Magic Monsters': 'Monstros mágicos', 'Rare Monsters': 'Monstros raros', Cost: 'Custo', 'Cast Time': 'Tempo de conjuração',
        'Effectiveness of Added Damage': 'Efetividade do dano adicionado', 'Block Chance': 'Chance de bloqueio', 'Limited to': 'Limitado a', Radius: 'Raio' } },
    en: { preco: 'Price', cada: 'each', pilha: (n, v) => `Stack of ${n}: ${v}`, troca: 'Exchange', d7: '7 days', vol: 'Volume/h', anuncios: n => `${n} listings`,
      trade: 'Open on trade', economia: 'See in Economy', fechar: 'Close (Esc)', fonte: (h, l) => `${l} · price from ${h}`,
      semPreco: 'No fixed price', buscarTrade: 'Open on trade', mods: 'Modifiers',
      naoItem: 'Could not read the item. Hover the item and try again.', semTeclado: 'Could not copy the item right now. Hover the item and try again.',
      falhou: 'Something went wrong reading this item. Hover the item and try again.', carregando: 'Reading the item…',
      semPrecos: 'Prices have not loaded yet. Open the Economy screen once while online.', semStats: 'The trade affix list is still downloading: affixes become clickable next time.',
      raridade: { Currency: 'Currency', Unique: 'Unique', Rare: 'Rare', Magic: 'Magic', Normal: 'Normal', Gem: 'Gem' }, corrompido: 'Corrupted', nivelItem: n => `Item level ${n}`, nivelGema: n => `Level ${n}`, outras: 'Other variants',
      liga: 'League', grupos: { trade: 'With trade', ssf: 'Solo Self-Found (no trade)', privada: 'Private leagues' }, addPrivada: '+ Add private league…', privadaPh: 'Exact league name (e.g. My League (PL12345))', ok: 'OK', semTradeAviso: l => `${l} has no trade: the price is only a reference from the main league and the trade search is off.`, ligaDica: 'The league you are playing. It applies to the whole app (Economy, Price check and trade).', ligaSemPreco: (l, p) => `poe.ninja has no prices for ${l} yet: the price shown is from ${p}. The trade search uses ${l}.`,
      prefixos: 'Prefixes', sufixos: 'Suffixes', implicitos: 'Implicit', runas: 'Runes and cores (sockets)', encantos: 'Enchantment', unicos: 'Unique modifiers',
      marcas: { crafted: ['Crafted', 'Crafted'], desecrated: ['Desecrated', 'Desecrated'], fractured: ['Fractured', 'Fractured'] }, requer: 'Requires',
      marque: 'Tick the affixes and filters that matter and press Check price. The window stays put while you choose.',
      buscar: n => n ? `Check price (${n} ${n === 1 ? 'filter' : 'filters'})` : 'Check price', buscando: 'Searching the trade site…', min: 'min', max: 'max', item: 'item', semStat: 'the trade site cannot search this affix',
      achados: n => `${n} similar ${n === 1 ? 'listing' : 'listings'}`, nenhum: 'No listing with these filters. Untick one or lower a minimum.', maisBarato: 'Cheapest', media: n => `Average of the first ${n}`,
      abrirBusca: 'Open this search on trade', espera: s => `The trade site asked for a pause: try again in ${s} s.`, tempo: 'The trade site took too long to answer. Try again.', erroTrade: m => `Could not search right now (${m}).`,
      filtros: 'Filters', busca: 'Search', parecido: 'Similar', igual: 'Exact', anuncio: 'Listing', qualquer: 'Any', instantanea: 'Instant buyout', soOnline: 'Online only',
      moeda: 'Currency', emDivino: 'In Divine', numTit: 'Item numbers', numDica: 'Click a number to use it in the search (minimum 90% of the value)', hibrido: d => `Hybrid: ${d}`, faixaDano: 'Damage per hit', mediaB: q => `Average of ${q}`, afixosUsados: (a, t) => `Affixes used <b>${a} of ${t}</b>`, filtrosAb: n => `Filters${n ? ` <b>${n} on</b>` : ''}`, buscarDeNovo: 'Search again', verPreco: 'Check price', semBuscaB: 'Tick the affixes that matter and check the price.', faixaDica: 'Each tick is a listing: where the prices sit, cheapest to most expensive', moedas: { '': 'Any (in Exalted)', exalted_divine: 'Exalted or Divine', exalted: 'Exalted Orb', divine: 'Divine Orb', chaos: 'Chaos Orb' },
      base: 'Base', estaBase: 'This base', mesmoTipo: 'Any of the type', raridadeRot: 'Rarity', raridades: { nonunique: 'Any non-unique', rare: 'Rare', magic: 'Magic', normal: 'Normal', unique: 'Unique', '': 'Any' },
      corrRot: 'Corrupted', tantoFaz: 'Any', sim: 'Yes', nao: 'No',
      q20: 'At 20% quality (the maximum), like other price checks',
      f: { map_tier: 'Waystone tier', gem_level: 'Gem level', pdps: 'Physical DPS', edps: 'Elemental DPS', dps: 'Total DPS', aps: 'Attacks per second', crit: 'Critical chance', ar: 'Armour', ev: 'Evasion', es: 'Energy shield', block: 'Block', spirit: 'Spirit', quality: 'Quality', ilvl: 'Item level', lvl: 'Required level', rune_sockets: 'Sockets (runes)', gem_sockets: 'Gem sockets' },
      instTag: 'Instant', verItem: "See the seller's item", irHideout: "Travel to the seller's hideout (instant buyout)", semConta: 'Log in with your Path of Exile account in Settings → Trade account to travel to hideouts',
      soPessoa: 'In-person listing (no instant buyout)', listado: 'Listed', vendedor: 'Seller', agora: 'now',
      indo: v => `Travelling to ${v}'s hideout…`, indoTeste: v => `Test mode: the trip to ${v}'s hideout was only written to the log.`, onde: (aba, c, l) => `Tab "${aba}" · column ${c}, row ${l}`, ondeSem: "The listing did not include the position in the seller's stash.",
      indoDica: "When the seller's stash opens, look for the item in this cell.", disputado: 'Other people are buying this item right now.', irAssim: 'Go anyway', vencido: 'This listing expired (the invite lasts about 5 minutes). Search again.',
      semToken: 'The trade site did not send the hideout invite for this listing. Search again; if it keeps happening, log in again in Settings.', recusado: m => `The trade site refused the trip (${m}).`, contaPara: 'Log in',
      soquetes: n => `${n} ${n === 1 ? 'socket' : 'sockets'}`, elem: {}, props: {} }
  };
  let L = 'pt', D = null, SEL = {}, MIN = {}, MAX = {}, RES = null, FX = null, VER = null, AVISO = null, LADO = null;
  const CDN2 = 'https://cdn.poe2db.tw/image/';
  const PF = window.PcFiltros;
  const tx = (k, ...a) => { const v = (T[L] || T.pt)[k]; return typeof v === 'function' ? v(...a) : v; };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const loc = () => (L === 'en' ? 'en-US' : 'pt-BR');
  const n = v => v == null ? '—' : v.toLocaleString(loc(), { maximumFractionDigits: v >= 100 ? 0 : v >= 10 ? 1 : v >= 1 ? 2 : 3 });
  const curto = v => v == null ? '—' : v >= 1e6 ? n(v / 1e6) + 'M' : v >= 1e4 ? n(v / 1e3) + 'k' : n(v);
  const img = (src, cls) => src ? `<img class="${cls}" src="${esc(/^https?:/.test(src) ? src : CDN + src)}" alt="">` : '';
  const pt = nome => L === 'en' ? '' : ((D && D.nomesPt) || {})[nome] || '';
  const moeda = id => ((D.core && D.core.moedas) || []).find(m => m.id === id) || { nome: id, icone: '' };
  // ícone da orbe do preço; moeda sem ícone conhecido mostra o nome curto (nunca o número solto)
  const icM = (id, cls) => moeda(id).icone ? img(moeda(id).icone, cls) : (id ? `<span class="pc-mt">${esc(id)}</span>` : '');
  const nomeMoeda = id => { const x = moeda(id).nome; return pt(x) || x; };   // "Orbe Exaltado" no app em PT
  // valor em qualquer moeda → Divino (a base do servidor pode ser Divino ou Exaltado)
  const paraDiv = (v, m) => { const c = (D && D.core) || {}, t = c.taxas || {}, base = c.primaria || 'divine'; const emBase = m === base ? v : t[m] ? v / t[m] : null; if (emBase == null) return null; return base === 'divine' ? emBase : t.divine ? emBase * t.divine : null; };
  const taxa = id => id === 'divine' ? 1 : ((D.core && D.core.taxas) || {})[id];
  const conectado = () => !!(D && D.conta && D.conta.conectado);
  // ícones do app (traço gelo, sem emoji): casinha = ir ao hideout; olho = ver o item do vendedor
  const ICO = {
    casa: '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M2.5 7.4 8 2.8l5.5 4.6V13a.6.6 0 0 1-.6.6H9.6V9.8H6.4v3.8H3.1a.6.6 0 0 1-.6-.6Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    olho: '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M1.5 8S4 3.6 8 3.6 14.5 8 14.5 8 12 12.4 8 12.4 1.5 8 1.5 8Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><circle cx="8" cy="8" r="2.1" fill="currentColor"/></svg>'
  };

  function spark(d) {
    if (!d || d.length < 1) return '';
    d = [0, ...d]; const w = 92, h = 26, mn = Math.min(...d), mx = Math.max(...d), amp = mx - mn || 1;
    const p = d.map((v, i) => (i ? 'L' : 'M') + (i * w / (d.length - 1)).toFixed(1) + ',' + (h - 3 - (v - mn) / amp * (h - 6)).toFixed(1)).join('');
    return `<svg class="pc-spark ${d[d.length - 1] >= 0 ? 'sobe' : 'desce'}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><path d="${p}"/></svg>`;
  }
  function linkTrade() {
    const liga = encodeURIComponent(D.liga || 'Standard'), a = D.achado, it = D.item;
    if (a && a.tipo === 'cambio') return `https://www.pathofexile.com/trade2/exchange/poe2/${liga}?q=${encodeURIComponent(JSON.stringify({ exchange: { status: { option: 'online' }, have: [a.it.id === 'divine' ? 'exalted' : 'divine'], want: [a.it.id] } }))}`;
    if (a) return `https://www.pathofexile.com/trade2/search/poe2/${liga}?q=${encodeURIComponent(JSON.stringify({ query: { status: { option: 'online' }, name: a.it.nome, type: a.it.base || undefined } }))}`;
    // sem preço fixo: a mesma consulta dos filtros marcados (afixos, DPS, defesas, tier…)
    const q = PF ? PF.montarConsulta(it, FX || {}, statsMarcados()) : { query: { status: { option: 'online' }, type: it.baseEn || it.base } };
    return `https://www.pathofexile.com/trade2/search/poe2/${liga}?q=${encodeURIComponent(JSON.stringify(q))}`;
  }

  function htmlCab() {
    const it = D.item, a = D.achado, nomeEn = (a && a.it.nome) || it.nomeEn || it.nome, p = pt(nomeEn);
    const ic = a && a.it.icone;
    const sub = [tx('raridade')[it.raridade] || it.raridade, it.base && it.base !== it.nome ? (pt(it.baseEn) || it.base) : '', it.nivelItem ? tx('nivelItem', it.nivelItem) : '', it.corrompido ? tx('corrompido') : ''].filter(Boolean).join(' · ');
    return `<header class="pc-cab r-${(it.raridade || '').toLowerCase()}">${ic ? `<div class="pc-ic">${img(ic, '')}</div>` : ''}
      <div class="pc-nomes"><h1>${esc(p || nomeEn)}</h1>${p && p !== nomeEn ? `<small>${esc(nomeEn)}</small>` : ''}<div class="pc-sub">${esc(sub)}</div></div>
      <button class="pc-x" data-a="fechar" title="${esc(tx('fechar'))}">✕</button></header>`;
  }

  function htmlPreco() {
    const a = D.achado, it = a.it, v = it.v;
    // a moeda principal: Divine se vale 1+, senão Exalted
    const principal = v >= 1 || it.id === 'exalted' ? (it.id === 'divine' ? 'exalted' : 'divine') : 'exalted';
    const vp = v * taxa(principal);
    const outras = ['divine', 'exalted', 'chaos'].filter(m => m !== principal && m !== it.id).map(m => `<span>${n(v * taxa(m))}${icM(m, 'pc-mi')}</span>`).join('<i>·</i>');
    const qt = D.item.pilha && D.item.pilha > 1 ? D.item.pilha : null;
    return `<section class="pc-preco"><div class="rot">${tx('preco')}${qt ? ' · ' + tx('cada') : ''}</div>
        <div class="pc-valor"><b class="cont" data-alvo="${vp}">${n(vp)}</b>${icM(principal, 'pc-mi g')}<span class="pc-moeda">${esc(nomeMoeda(principal))}</span></div>
        <div class="pc-outras">= ${outras}</div>
        ${qt ? `<div class="pc-pilha">${esc(tx('pilha', qt, n(vp * qt) + ' ' + nomeMoeda(principal)))}</div>` : ''}
      </section>
      <section class="pc-info">
        ${it.d7t != null ? `<div><span class="rot">${tx('d7')}</span>${spark(it.d7)}<b class="${it.d7t >= 0 ? 'sobe' : 'desce'}">${it.d7t > 0 ? '+' : ''}${Math.round(it.d7t)}%</b></div>` : ''}
        ${it.vol != null ? `<div><span class="rot">${tx('vol')}</span><b>${curto(it.vol)}</b>${icM('divine', 'pc-mi')}</div>` : ''}
        ${it.anuncios != null ? `<div><span class="rot">${esc(tx('anuncios', it.anuncios))}</span></div>` : ''}
      </section>
      ${a.tipo === 'cambio' && it.par && it.parTaxa ? `<section class="pc-troca"><span class="rot">${tx('troca')}</span>${it.parTaxa >= 1
        ? `<b>1</b>${icM(it.par, 'pc-mi')}<i>⇆</i><b>${n(it.parTaxa)}</b>${img(it.icone, 'pc-mi')}`
        : `<b>${n(1 / it.parTaxa)}</b>${icM(it.par, 'pc-mi')}<i>⇆</i><b>1</b>${img(it.icone, 'pc-mi')}`}</section>` : ''}
      ${(D.outros || []).length ? `<section class="pc-outros"><span class="rot">${tx('outras')}</span>${D.outros.map(o => `<div>${esc(o.it.var || o.it.nome)} <b>${n(o.it.v)}</b>${icM('divine', 'pc-mi')}</div>`).join('')}</section>` : ''}`;
  }

  // propriedade do item: nome em PT e o "(cold)" do tipo de dano traduzido (ou tirado, quando o nome já diz o tipo)
  function valorProp(nome, valor) {
    let v = String(valor || '');
    if (/^(fire|cold|lightning|chaos|physical) damage$/i.test(nome)) v = v.replace(/\s*\((fire|cold|lightning|chaos|physical)\)/gi, '');
    else if (L !== 'en') v = v.replace(/\((fire|cold|lightning|chaos|physical)\)/gi, (_, e) => '(' + (tx('elem')[e.toLowerCase()] || e) + ')');
    return v;
  }
  const htmlProps = props => props && props.length ? `<div class="cf-props">${props.map(p => p.valor === '' ? `<div>${esc(p.nome)}</div>` : `<div>${esc((L === 'en' ? null : tx('props')[p.nome]) || p.nome)}: <b class="${p.aum ? 'aum' : ''}">${esc(valorProp(p.nome, p.valor))}</b></div>`).join('')}</div>` : '';
  const htmlReq = req => req ? `<div class="cf-req">${tx('requer')} ${esc(L === 'en' ? req : req.replace(/Level/i, 'nível').replace(/\bStr\b/g, 'For').replace(/\bDex\b/g, 'Des'))}</div>` : '';

  // cartão no mesmo desenho do slot do Crafting: cabeçalho com a brasa da raridade, propriedades, requisito,
  // implícito, Prefixos e Sufixos separados (P vermelho, S contornado, tier) e cada afixo clicável para a busca
  const minPadrao = v => PF ? PF.minDe(v, FX && FX.modo) : (v >= 10 ? Math.floor(v * 0.9) : Math.floor(v * 0.9 * 10) / 10);
  // afixo em PT-BR quando o app tem a tradução da linha, com o inglês do jogo embaixo; sem tradução, fica o inglês
  const linhas = s => esc(s).replace(/ \/ /g, '<br>');
  function htmlMarcas(m) { return ['crafted', 'desecrated', 'fractured'].filter(k => m[k]).map(k => { const [rot, en] = tx('marcas')[k]; return `<i class="pc-marca ${k}" title="${esc(en)}">${esc(rot)}</i>`; }).join(''); }
  // linha do afixo. i = índice no nosso item (clicável); sem i = cartão do vendedor (só leitura)
  function htmlAfixo(m, i) {
    const nosso = i != null, pode = nosso && !!m.trade, on = pode && SEL[i], ps = m.tipo === 'prefixo' ? 'p' : m.tipo === 'sufixo' ? 's' : '';
    const valor = pode ? m.trade[0].valor : null, ptx = L === 'en' ? '' : (m.pt && m.pt !== m.texto ? m.pt : '');
    const marcas = htmlMarcas(m);
    const sem = !nosso || pode || m.tipo === 'runa' || m.tipo === 'encanto' ? '' : tx('semStat');
    // toda linha tem a caixinha (mesmo a que o trade não busca, tracejada): assim nada fica desalinhado
    return `<li class="cf-mod ${on ? 'sel' : ''} ${pode ? 'clicavel' : nosso ? 'sem' : 'leitura'}" ${nosso ? `data-mod="${i}"` : ''} title="${esc(sem)}">
      ${nosso ? `<span class="pc-ck">${on ? '✓' : ''}</span>` : ''}${COM_PS ? `<b class="cf-ps ${ps || 'vz'}">${ps ? ps.toUpperCase() : ''}</b><em class="cf-t">${m.tier ? 'T' + m.tier : ''}</em>` : ''}
      <span class="cf-tx">${linhas(ptx || m.texto)}${ptx || m.nomeMod || marcas ? `<small>${marcas}${ptx ? `<span class="pc-en">${linhas(m.texto)}</span>` : ''}${m.nomeMod ? `${ptx ? ' · ' : ''}<span class="pc-nm">${esc(m.nomeMod)}</span>` : ''}</small>` : ''}</span>
      ${on && valor != null ? `<span class="pc-mm"><input type="number" data-min="${i}" value="${MIN[i] !== undefined ? (MIN[i] ?? '') : minPadrao(valor)}" step="any" placeholder="${esc(tx('min'))}" title="${esc(tx('min'))}"><input type="number" data-max="${i}" value="${MAX[i] ?? ''}" step="any" placeholder="${esc(tx('max'))}" title="${esc(tx('max'))}"></span>` : ''}</li>`;
  }
  // grupos de afixos (o nosso item e o do vendedor usam o mesmo desenho)
  let COM_PS = true;   // o cartão tem prefixo/sufixo? então toda linha tem as colunas P/S e tier (mesmo vazias): tudo alinhado
  function htmlGrupos(mods, raridade, nosso) {
    COM_PS = mods.some(m => m.tipo === 'prefixo' || m.tipo === 'sufixo');
    const comI = mods.map((m, i) => [m, i]);
    const lista = ms => `<ul class="cf-mods">${ms.map(([m, i]) => htmlAfixo(m, nosso ? i : null)).join('')}</ul>`;
    const extra = (tipo, rot) => { const ms = comI.filter(([m]) => m.tipo === tipo); return ms.length ? `<div class="cf-imp"><small>${rot}</small>${lista(ms)}</div>` : ''; };
    const lim = raridade === 'Magic' ? 1 : 3;
    const grupo = (tipo, rot, ps) => { const ms = comI.filter(([m]) => m.tipo === tipo); return ms.length || (raridade === 'Rare' && nosso) ? `<div class="pc-grupo"><span><b class="cf-ps ${ps}">${ps.toUpperCase()}</b> ${rot} <b>${ms.length} / ${lim}</b></span></div>${ms.length ? lista(ms) : '<ul class="cf-mods"><li class="cf-mod vazio">—</li></ul>'}` : ''; };
    return extra('encanto', tx('encantos')) + extra('runa', tx('runas')) + extra('implicito', tx('implicitos')) + extra('unico', raridade === 'Unique' ? tx('unicos') : tx('mods'))
      + grupo('prefixo', tx('prefixos'), 'p') + grupo('sufixo', tx('sufixos'), 's');
  }
  function htmlCartao() {
    const it = D.item, bi = it.baseInfo, r = (it.raridade || 'normal').toLowerCase();
    const basePt = bi && L !== 'en' ? bi.pt : '', cls = bi ? (L === 'en' ? bi.classe.en : bi.classe.pt) : (L === 'en' ? (it.classeEn || it.classe) : it.classePt || it.classe);
    const ic = bi && bi.icone ? CDN2 + bi.icone + '.webp' : '';
    const nomeUnico = it.raridade === 'Unique' && pt(it.nomeEn || it.nome);   // único: "PT-BR (English)", igual ao cartão do vendedor
    const nomeTopo = nomeUnico && nomeUnico !== it.nome ? `${nomeUnico} (${it.nomeEn || it.nome})` : it.raridade === 'Rare' || it.raridade === 'Unique' || (it.raridade === 'Magic' && it.nome !== it.base) ? it.nome : '';
    const gema = it.raridade === 'Gem' && L !== 'en' && it.nomePt ? `${it.nomePt} (${it.nome})` : '';   // gema: "PT-BR (English)" como no resto do app
    return `<div class="cf-item r-${r} b-${r} ${it.corrompido ? 'corr' : ''}">
        <div class="cf-cab">${ic ? `<span class="cf-cab-ic"><img src="${esc(ic)}" alt=""></span>` : ''}<div>${nomeTopo ? `<b>${esc(nomeTopo)}</b>` : ''}<b>${esc(gema || (basePt ? `${basePt} (${(bi && bi.en) || it.baseEn || it.base})${(bi && bi.sufixo) || ''}` : (it.base || it.nome)))}</b><small>${esc(cls)} · ${esc(tx('raridade')[it.raridade] || it.raridade)}${it.nivelItem ? ' · ' + esc(tx('nivelItem', it.nivelItem)) : ''}${it.nivelGema ? ' · ' + esc(tx('nivelGema', it.nivelGema)) : ''}</small></div></div>
        ${htmlProps(it.props)}${htmlReq(it.req)}
        ${htmlGrupos(it.mods, it.raridade, true)}
        ${it.corrompido ? `<div class="cf-flag">${tx('corrompido')}</div>` : ''}
      </div>`;
  }

  // ---------- filtros (no estilo do PoE2 Overlay): valores do item já preenchidos, cada um vira filtro do trade2 ----------
  const seg = (nome, val, ops) => `<div class="pc-seg" role="group">${ops.map(([v, rot]) => `<button class="${String(val) === String(v) ? 'on' : ''}" data-fx="${nome}" data-v="${esc(v)}" aria-pressed="${String(val) === String(v)}">${esc(rot)}</button>`).join('')}</div>`;
  const fmtValor = (k, v) => v == null ? '—' : k === 'quality' || k === 'crit' || k === 'block' ? n(v) + '%' : n(v);
  function htmlFiltros() {
    if (!FX || !PF) return '';
    const it = D.item, lidos = (D.filtros && D.filtros.lidos) || { valores: {} }, unico = it.raridade === 'Unique', gema = it.raridade === 'Gem';
    const linha = (rot, corpo) => `<div class="pc-fl"><span class="rot"><span class="los"></span>${esc(rot)}</span>${corpo}</div>`;
    const sel = (nome, val, ops) => `<select class="pc-sel" data-fx="${nome}">${ops.map(([v, rot]) => `<option value="${esc(v)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(rot)}</option>`).join('')}</select>`;
    const chaves = PF.ORDEM.filter(k => FX.f[k]);
    const nums = chaves.map(k => { const f = FX.f[k]; return `<div class="pc-fn ${f.on ? 'on' : ''}" data-fn="${k}"><span class="pc-ck">${f.on ? '✓' : ''}</span><span class="pc-fn-rot">${esc(tx('f')[k] || k)}${lidos.q20 && /^(pdps|dps|ar|ev|es)$/.test(k) ? ' <small class="pc-q20" title="' + esc(tx('q20')) + '">Q20</small>' : ''}</span><b class="pc-fn-v">${esc(fmtValor(k, lidos.valores[k]))}</b>
      <input type="number" step="any" data-fmin="${k}" value="${f.min ?? ''}" placeholder="${esc(tx('min'))}" ${f.on ? '' : 'tabindex="-1"'}><input type="number" step="any" data-fmax="${k}" value="${f.max ?? ''}" placeholder="${esc(tx('max'))}" ${f.on ? '' : 'tabindex="-1"'}></div>`; }).join('');
    const cat = lidos.categoria;
    return `<section class="pc-filtros"><div class="pc-filtros-cab"><span class="rot"><span class="los"></span>${tx('filtros')}</span>${seg('modo', FX.modo, [['parecido', tx('parecido')], ['igual', tx('igual')]])}</div>
      ${linha(tx('anuncio'), seg('venda', FX.venda, [['qualquer', tx('qualquer')], ['instantanea', tx('instantanea')]]) + `<button class="pc-chip ${FX.online !== false ? 'on' : ''}" data-fx="online" data-v="${FX.online !== false ? '0' : '1'}" ${FX.venda === 'instantanea' ? 'disabled' : ''}><span class="pc-ck">${FX.online !== false ? '✓' : ''}</span>${tx('soOnline')}</button>`)}
      ${linha(tx('moeda'), sel('moeda', FX.moeda || '', Object.entries(tx('moedas'))))}
      ${!unico && !gema && cat ? linha(tx('base'), seg('base', FX.base, [['exata', tx('estaBase')], ['tipo', tx('mesmoTipo')]])) : ''}
      ${!unico && !gema ? linha(tx('raridadeRot'), sel('raridade', FX.raridade, ['nonunique', 'rare', 'magic', 'normal'].map(v => [v, tx('raridades')[v]]))) : ''}
      ${linha(tx('corrRot'), seg('corrompido', FX.corrompido || '', [['', tx('tantoFaz')], ['true', tx('sim')], ['false', tx('nao')]]))}
      ${nums ? `<div class="pc-fn pc-fn-cab"><span></span><span></span><span>${tx('item')}</span><span>${tx('min')}</span><span>${tx('max')}</span></div>${nums}` : ''}</section>`;
  }

  function htmlBusca() {
    const temBusca = D.item.mods.some(m => m.trade) || (FX && Object.keys(FX.f).length) || D.item.raridade === 'Unique';
    const nSel = Object.keys(SEL).filter(k => SEL[k]).length + (FX ? Object.values(FX.f).filter(f => f.on).length : 0);
    return `${D.semStats ? `<p class="pc-dica">${tx('semStats')}</p>` : temBusca ? `<p class="pc-dica">${tx('marque')}</p>` : ''}
      <div class="pc-bts" ${D.semTrade ? 'hidden' : ''}>${temBusca ? `<button class="btn prim" data-a="buscar">${tx('buscar', nSel)}</button>` : ''}${RES && RES.link ? `<button class="btn" data-a="abrirBusca">${tx('abrirBusca')}</button>` : `<button class="btn" data-a="trade">${tx('buscarTrade')}</button>`}</div>`;
  }

  // "há 3 h" a partir da data do anúncio
  function ha(iso) {
    const t = Date.parse(iso); if (!t) return '';
    const s = Math.max(0, (Date.now() - t) / 1000), rtf = new Intl.RelativeTimeFormat(loc(), { numeric: 'auto', style: 'short' });
    if (s < 60) return tx('agora');
    for (const [u, d] of [['day', 86400], ['hour', 3600], ['minute', 60]]) if (s >= d) return rtf.format(-Math.floor(s / d), u);
    return '';
  }
  function htmlAviso() {
    if (!AVISO) return '';
    const a = AVISO, c = a.cartao, v = esc(a.vendedor || '');
    const onde = a.stash ? tx('onde', a.stash.name || '?', (a.stash.x | 0) + 1, (a.stash.y | 0) + 1) : tx('ondeSem');
    if (a.tipo === 'indo') return `<section class="pc-aviso-h ok"><div class="pc-aviso-t">${ICO.casa}<b>${a.teste ? esc(tx('indoTeste', a.vendedor || '')) : esc(tx('indo', a.vendedor || ''))}</b></div>
      ${c ? `<div class="pc-aviso-it"><span class="pc-aviso-nome r-${esc((c.raridade || '').toLowerCase())}">${esc(c.nome ? c.nome + ' · ' : '')}${esc((L !== 'en' && c.basePt) || c.base)}</span><span class="pc-aviso-preco"><b>${n(a.valor)}</b>${icM(a.moeda, 'pc-mi')}</span></div>` : ''}
      <div class="pc-aviso-onde"><span class="los"></span>${esc(onde)}</div>${a.stash ? `<small>${tx('indoDica')}</small>` : ''}</section>`;
    if (a.tipo === 'disputado') return `<section class="pc-aviso-h"><div class="pc-aviso-t">${ICO.casa}<b>${tx('disputado')}</b></div><div class="pc-bts"><button class="btn prim" data-a="irAssim" data-id="${esc(a.id)}">${tx('irAssim')}</button></div></section>`;
    if (a.tipo === 'semConta') return `<section class="pc-aviso-h"><div class="pc-aviso-t">${ICO.casa}<b>${tx('semConta')}</b></div><div class="pc-bts"><button class="btn prim" data-a="abrirConta">${tx('contaPara')}</button></div></section>`;
    return `<section class="pc-aviso-h"><div class="pc-aviso-t">${ICO.casa}<b>${esc(a.msg || '')}</b></div></section>`;
  }
  function htmlResultado() {
    if (!RES) return '';
    if (RES.carregando) return `<section class="pc-res"><p class="pc-carr">${tx('buscando')}</p></section>`;
    if (!RES.ok) return `<section class="pc-res"><p class="pc-aviso">${esc(RES.espera ? tx('espera', RES.espera) : RES.tempo ? tx('tempo') : tx('erroTrade', RES.msg))}</p></section>`;
    if (!RES.precos.length) return `<section class="pc-res"><div class="rot">${tx('achados', RES.total)}</div><p class="pc-aviso">${tx('nenhum')}</p></section>`;
    const emDiv = p => p.moeda === 'divine' ? p.valor : taxa(p.moeda) ? p.valor / taxa(p.moeda) : null;
    const vals = RES.precos.map(emDiv).filter(v => v != null), med = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
    const p0 = RES.precos[0];
    const linha = (p, i) => `<li class="${VER === p.id ? 'ver' : ''}"><span class="pc-li-n">${i + 1}.</span><b>${n(p.valor)}</b>${icM(p.moeda, 'pc-mi')}
        <span class="pc-li-v"><span>${esc(p.personagem || p.vendedor)}</span><small>${p.instantanea ? `<i class="pc-inst">${tx('instTag')}</i>` : ''}${esc(ha(p.indexado))}</small></span>
        <button class="pc-ib ${VER === p.id ? 'on' : ''}" data-ver="${esc(p.id)}" title="${esc(tx('verItem'))}" aria-label="${esc(tx('verItem'))}">${ICO.olho}</button>
        ${p.instantanea ? `<button class="pc-ib casa ${conectado() ? '' : 'sem-conta'}" data-ir="${esc(p.id)}" title="${esc(conectado() ? tx('irHideout') : tx('semConta'))}" aria-label="${esc(tx('irHideout'))}" ${AVISO && AVISO.indo === p.id ? 'disabled' : ''}>${ICO.casa}</button>` : `<span class="pc-ib vazio" title="${esc(tx('soPessoa'))}"></span>`}</li>`;
    return `<section class="pc-res"><div class="rot">${tx('achados', RES.total)}</div>
      <div class="pc-res-top"><div><small>${tx('maisBarato')}</small><b>${n(p0.valor)}</b>${icM(p0.moeda, 'pc-mi g')}</div>${med != null ? `<div><small>${tx('media', vals.length)}</small><b>${n(med >= 1 ? med : med * taxa('exalted'))}</b>${icM(med >= 1 ? 'divine' : 'exalted', 'pc-mi g')}</div>` : ''}</div>
      ${htmlAviso()}
      <ol class="pc-lista">${RES.precos.slice(0, 8).map(linha).join('')}</ol></section>`;
  }

  // painel do 👁: o item do vendedor completo, no mesmo desenho do nosso cartão
  function htmlVendedor() {
    const p = RES && RES.precos && RES.precos.find(x => x.id === VER), c = p && p.cartao; if (!c) return '';
    const r = (c.raridade || 'normal').toLowerCase(), basePt = L !== 'en' && c.basePt ? `${c.basePt} (${c.baseEn || c.base})` : (c.base || '');
    const nomePt = c.nome && pt(c.nome);
    return `<header class="pc-barra"><span class="los"></span>${tx('verItem')}<button class="pc-x" data-a="fecharVer" title="${esc(tx('fechar'))}">✕</button></header>
      <section class="pc-slot"><div class="cf-item r-${r} b-${r} ${c.corrompido ? 'corr' : ''}">
        <div class="cf-cab">${c.icone ? `<span class="cf-cab-ic">${img(c.icone, '')}</span>` : ''}<div>${c.nome ? `<b>${esc(nomePt ? `${nomePt} (${c.nome})` : c.nome)}</b>` : ''}<b>${esc(basePt)}</b><small>${esc(tx('raridade')[c.raridade] || c.raridade)}${c.ilvl ? ' · ' + esc(tx('nivelItem', c.ilvl)) : ''}${c.soquetes ? ' · ' + esc(tx('soquetes', c.soquetes)) : ''}</small></div></div>
        ${htmlProps(c.props)}${htmlReq(c.req)}
        ${c.runas.length ? `<div class="cf-req">${esc(c.runas.join(' · '))}</div>` : ''}
        ${htmlGrupos(c.mods, c.raridade, false)}
        ${c.corrompido ? `<div class="cf-flag">${tx('corrompido')}</div>` : ''}
      </div>
      <div class="pc-vend-pe"><div><small>${tx('preco')}</small><b>${n(p.valor)}</b>${icM(p.moeda, 'pc-mi g')}<span class="pc-moeda">${esc(nomeMoeda(p.moeda))}</span></div>
        <div><small>${tx('vendedor')}</small><span>${esc(p.personagem || p.vendedor)}${p.personagem && p.vendedor ? ` <i>· ${esc(p.vendedor)}</i>` : ''}</span></div>
        <div><small>${tx('listado')}</small><span>${esc(ha(p.indexado))}${p.instantanea ? ` · <i class="pc-inst">${tx('instTag')}</i>` : ''}</span></div></div></section>`;
  }

  // faixa da liga, logo abaixo do topo: escolher aqui muda a liga do app todo e refaz o preço
  let addPriv = false;
  const ABRE = { afixos: true, filtros: false };   // seções dobráveis do visual B (ficam como a pessoa deixou)
  function htmlLiga() {
    const ls = (D.ligas && D.ligas.length ? D.ligas : [{ id: D.liga, nome: D.liga, grupo: 'trade' }]);
    const grupos = ['trade', 'ssf', 'privada'].map(g => { const x = ls.filter(l => (l.grupo || 'trade') === g); return x.length ? `<optgroup label="${esc(tx('grupos')[g])}">${x.map(l => `<option value="${esc(l.id)}" ${l.id === D.liga ? 'selected' : ''}>${esc(l.nome || l.id)}</option>`).join('')}</optgroup>` : ''; }).join('');
    const aviso = D.semTrade ? `<p class="pc-liga-aviso">${esc(tx('semTradeAviso', D.liga))}</p>`
      : D.ligaPreco && D.liga && D.ligaPreco !== D.liga && D.achado ? `<p class="pc-liga-aviso">${esc(tx('ligaSemPreco', D.liga, D.ligaPreco))}</p>` : '';
    return `<div class="pc-liga" title="${esc(tx('ligaDica'))}"><span class="rot"><span class="los"></span>${tx('liga')}</span><select id="pc-liga">${grupos}<option value="__privada">${esc(tx('addPrivada'))}</option></select></div>
      ${addPriv ? `<div class="pc-liga pc-priv"><input id="pc-priv" type="text" placeholder="${esc(tx('privadaPh'))}"><button class="btn prim" data-a="addPrivada">${tx('ok')}</button></div>` : ''}${aviso}`;
  }
  // ---------- visual B (preço primeiro): topo do item, preço, vendedores, afixos e filtros dobrados ----------
  function htmlCabB() {
    const it = D.item, bi = it.baseInfo, r = (it.raridade || 'normal').toLowerCase();
    const ic = bi && bi.icone ? CDN2 + bi.icone + '.webp' : '';
    const basePt = bi && L !== 'en' ? bi.pt : '', cls = bi ? (L === 'en' ? bi.classe.en : bi.classe.pt) : (L === 'en' ? (it.classeEn || it.classe) : it.classePt || it.classe);
    const nomeUnico = it.raridade === 'Unique' && pt(it.nomeEn || it.nome);
    const nome = nomeUnico && nomeUnico !== it.nome ? nomeUnico : it.raridade === 'Rare' || it.raridade === 'Unique' || (it.raridade === 'Magic' && it.nome !== it.base) ? it.nome : '';
    const gema = it.raridade === 'Gem' && L !== 'en' && it.nomePt ? it.nomePt : '';
    const base = gema || basePt || it.base || it.nome;
    const sub = [cls, tx('raridade')[it.raridade] || it.raridade, it.nivelItem ? tx('nivelItem', it.nivelItem) : '', it.nivelGema ? tx('nivelGema', it.nivelGema) : '', it.corrompido ? tx('corrompido') : ''].filter(Boolean).join(' · ');
    return `<header class="pcb-cab r-${r}">${ic ? `<span class="pcb-ic"><img src="${esc(ic)}" alt=""></span>` : ''}<div class="pcb-nomes">${nome ? `<b>${esc(nome)}</b>` : ''}<b>${esc(base)}</b><small>${esc(sub)}</small></div><button class="pc-x" data-a="fechar" title="${esc(tx('fechar'))}">✕</button></header>`;
  }
  function htmlHero() {
    if (D.semTrade) return '';
    if (!RES) return `<section class="pcb-hero vazio"><p>${tx('semBuscaB')}</p></section>`;
    if (RES.carregando) return `<section class="pcb-hero"><div class="pcb-cards carr">${['maisBarato', 'mediaB', 'emDivino'].map(k => `<div><small>${esc(typeof tx(k) === 'function' ? tx(k, 10) : tx(k))}</small><i class="pcb-giro"></i></div>`).join('')}</div><p class="pc-carr">${tx('buscando')}</p></section>`;
    if (!RES.ok) return `<section class="pcb-hero"><p class="pc-aviso">${esc(RES.espera ? tx('espera', RES.espera) : RES.tempo ? tx('tempo') : tx('erroTrade', RES.msg))}</p></section>`;
    if (!RES.precos.length) return `<section class="pcb-hero"><div class="rot">${tx('achados', RES.total)}</div><p class="pc-aviso">${tx('nenhum')}</p></section>`;
    const vals = RES.precos.map(p => paraDiv(p.valor, p.moeda)).filter(v => v != null), med = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
    const exPorDiv = paraDiv(1, 'exalted') ? 1 / paraDiv(1, 'exalted') : null;
    const p0 = RES.precos[0], pN = RES.precos[RES.precos.length - 1];
    const card = (rot, v, m) => `<div><small>${esc(rot)}</small><span><b>${n(v)}</b>${icM(m, 'pc-mi g')}</span></div>`;
    // faixa: cada anúncio é um risco entre o mais barato e o mais caro (em Divino, para comparar moedas diferentes)
    const mn = Math.min(...vals), mx = Math.max(...vals), amp = mx - mn || 1;
    const riscos = vals.map(v => `<i style="left:${(((v - mn) / amp) * 100).toFixed(1)}%"></i>`).join('');
    return `<section class="pcb-hero"><div class="rot">${tx('achados', RES.total)}</div>
      <div class="pcb-cards">${card(tx('maisBarato'), p0.valor, p0.moeda)}${med != null ? card(tx('mediaB', vals.length), med >= 1 || !exPorDiv ? med : med * exPorDiv, med >= 1 || !exPorDiv ? 'divine' : 'exalted') : ''}${med != null ? card(tx('emDivino'), med, 'divine') : ''}</div>
      ${vals.length > 1 ? `<div class="pcb-faixa" title="${esc(tx('faixaDica'))}"><div class="pcb-trilho">${riscos}</div><span>${n(p0.valor)}${icM(p0.moeda, 'pc-mi')}</span><span>${n(pN.valor)}${icM(pN.moeda, 'pc-mi')}</span></div>` : ''}
      ${htmlAviso()}${htmlLista()}</section>`;
  }
  function htmlLista() {
    const linha = (p, i) => `<li class="${VER === p.id ? 'ver' : ''}"><span class="pc-li-n">${i + 1}</span><span class="pcb-v"><b>${n(p.valor)}</b>${icM(p.moeda, 'pc-mi')}</span>
        <span class="pc-li-v"><span>${esc(p.personagem || p.vendedor)}</span><small>${p.instantanea ? `<i class="pc-inst">${tx('instTag')}</i>` : ''}${esc(ha(p.indexado))}</small></span>
        <button class="pc-ib ${VER === p.id ? 'on' : ''}" data-ver="${esc(p.id)}" title="${esc(tx('verItem'))}" aria-label="${esc(tx('verItem'))}">${ICO.olho}</button>
        ${p.instantanea ? `<button class="pc-ib casa ${conectado() ? '' : 'sem-conta'}" data-ir="${esc(p.id)}" title="${esc(conectado() ? tx('irHideout') : tx('semConta'))}" aria-label="${esc(tx('irHideout'))}" ${AVISO && AVISO.indo === p.id ? 'disabled' : ''}>${ICO.casa}</button>` : `<span class="pc-ib vazio" title="${esc(tx('soPessoa'))}"></span>`}</li>`;
    return `<ol class="pc-lista pcb-lista">${RES.precos.slice(0, 8).map(linha).join('')}</ol>`;
  }
  const NUM_CHAVES = ['dps', 'pdps', 'edps', 'aps', 'crit', 'ar', 'ev', 'es', 'block', 'spirit'];
  function htmlNumeros() {
    if (!FX || !PF) return '';
    const it = D.item, lidos = (D.filtros && D.filtros.lidos) || { valores: {} }, V = lidos.valores || {};
    const ks = NUM_CHAVES.filter(k => V[k] != null && FX.f[k]);
    // faixa de dano de cada tipo (ex.: Dano físico 12–25), lida das propriedades do item: só leitura
    const faixas = (it.props || []).filter(p => /damage/i.test(p.nome) && /\d+\s*-\s*\d+/.test(p.valor || '')).map(p => `<div class="pcb-num leitura"><small>${esc((L === 'en' ? null : tx('props')[p.nome]) || p.nome)}</small><b>${esc(valorProp(p.nome, p.valor).replace(/\s*-\s*/g, '–'))}</b></div>`);
    if (!ks.length && !faixas.length) return '';
    const defs = ['ar', 'ev', 'es'].filter(k => V[k]);
    const card = k => { const on = FX.f[k].on, v = V[k], q = lidos.q20 && /^(pdps|dps|ar|ev|es)$/.test(k);
      return `<button class="pcb-num ${on ? 'on' : ''} ${k === 'dps' ? 'destaque' : ''}" data-fn="${k}" title="${esc(tx('numDica'))}"><small>${esc(tx('f')[k] || k)}${q ? ` <i class="pc-q20" title="${esc(tx('q20'))}">Q20</i>` : ''}</small><b>${esc(fmtValor(k, v))}</b>${on ? `<em>≥ ${esc(fmtValor(k, FX.f[k].min ?? v))}</em>` : ''}</button>`; };
    return `<div class="pcb-nums"><div class="pcb-nums-cab"><span>${tx('numTit')}</span>${defs.length > 1 ? `<i>${esc(tx('hibrido', defs.map(k => tx('f')[k]).join(' + ')))}</i>` : ''}</div>
      <div class="pcb-nums-g">${ks.map(card).join('')}${faixas.join('')}</div></div>`;
  }
  function htmlAfixosB() {
    const it = D.item, clic = it.mods.map((m, i) => [m, i]).filter(([m]) => m.trade);
    const usados = clic.filter(([, i]) => SEL[i]).length;
    const props = htmlReq(it.req);
    return `<details class="pcb-sec" data-sec="afixos" ${ABRE.afixos ? 'open' : ''}><summary>${tx('afixosUsados', usados, clic.length)}</summary>
      <div class="cf-item pcb-mods r-${(it.raridade || 'normal').toLowerCase()}">${htmlGrupos(it.mods, it.raridade, true)}${htmlNumeros()}${props ? `<div class="pcb-props">${props}</div>` : ''}</div></details>`;
  }
  function htmlFiltrosB() {
    if (D.semTrade || !FX || !PF) return '';
    const n = Object.values(FX.f).filter(f => f.on).length;
    return `<details class="pcb-sec" data-sec="filtros" ${ABRE.filtros ? 'open' : ''}><summary>${tx('filtrosAb', n)}</summary>${htmlFiltros()}</details>`;
  }
  function htmlPeB() {
    if (D.semTrade) return '';
    const temBusca = D.item.mods.some(m => m.trade) || (FX && Object.keys(FX.f).length) || D.item.raridade === 'Unique';
    return `<footer class="pcb-pe">${temBusca ? `<button class="btn prim" data-a="buscar">${RES ? tx('buscarDeNovo') : tx('verPreco')}</button>` : ''}${RES && RES.link ? `<button class="btn" data-a="abrirBusca">${tx('abrirBusca')}</button>` : `<button class="btn" data-a="trade">${tx('buscarTrade')}</button>`}</footer>`;
  }
  const barra = () => `<header class="pc-barra"><span class="los"></span>Price check<button class="pc-x" data-a="fechar" title="${esc(tx('fechar'))}">✕</button></header>`;
  function desenhar() {
    const el = document.getElementById('pc');
    if (D.carregando) {
      el.innerHTML = barra() + `<section class="pc-sem"><p class="pc-carr">${tx('carregando')}</p></section>`;
    } else if (D.erro && !D.item) {
      el.innerHTML = barra() + `<section class="pc-sem"><p>${esc(tx(D.erro) || D.erro)}</p></section>`;
    } else if (D.erro) {
      el.innerHTML = htmlCab() + `<section class="pc-sem"><p>${esc(tx(D.erro) || D.erro)}</p></section>`;
    } else {
      const hora = new Date(D.gerado).toLocaleString(loc(), { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      el.innerHTML = D.achado ? htmlCab() + htmlLiga() + htmlPreco() +
        `<footer class="pc-pe"><div class="pc-bts">${D.semTrade ? '' : `<button class="btn prim" data-a="trade">${tx('trade')}</button>`}<button class="btn" data-a="economia">${tx('economia')}</button></div>
          <small>${esc(tx('fonte', hora, D.liga || ''))}</small></footer>`
        : htmlCabB() + htmlLiga() + htmlHero() + `<section class="pcb-corpo">${D.semStats ? `<p class="pc-dica">${tx('semStats')}</p>` : ''}${htmlAfixosB()}${htmlFiltrosB()}</section>` + htmlPeB();
    }
    const v = document.getElementById('pc-vend'), raiz = document.getElementById('pc-raiz');
    const hv = VER && LADO ? htmlVendedor() : '';
    v.innerHTML = hv; v.hidden = !hv;
    raiz.classList.toggle('lado-esq', !!hv && LADO === 'esq'); raiz.classList.toggle('lado-dir', !!hv && LADO === 'dir');
    el.hidden = false; if (!desenhar.parado) { el.classList.remove('entra'); void el.offsetWidth; el.classList.add('entra'); } desenhar.parado = false;
    contar();
    medir();
  }
  // altura do conteúdo INTEIRO em px de CSS (o processo principal multiplica pelo zoom). scrollHeight não é cortado pelo
  // max-height da janela atual nem encolhido pelo scale(.98) da entrada. Com o painel do 👁 aberto, vale o mais alto.
  // +2 da borda, +24 do respiro do body.
  function medir() {
    const el = document.getElementById('pc'), v = document.getElementById('pc-vend');
    const vai = () => window.imp.precos('pcAcao', 'altura', Math.max(el.scrollHeight, v.hidden ? 0 : v.scrollHeight) + 2 + 24);
    requestAnimationFrame(vai);
    // imagens (ícone do item) e a fonte dos títulos podem chegar depois e mudar a altura
    document.querySelectorAll('#pc-raiz img').forEach(im => { if (!im.complete) im.addEventListener('load', () => requestAnimationFrame(vai), { once: true }); });
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => requestAnimationFrame(vai));
  }
  // o número do preço sobe até o valor (rápido, com freio no fim)
  function contar() {
    const b = document.querySelector('.cont'); if (!b) return;
    const alvo = +b.dataset.alvo, t0 = performance.now(), dur = 520;
    const passo = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); b.textContent = n(alvo * e); if (k < 1) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
  }

  // ---------- ações ----------
  async function abrirVer(id) {
    if (VER === id) return fecharVer();
    const jaAberto = !!VER; VER = id;
    if (!jaAberto) { const r = await window.imp.precos('pcAcao', 'lado', { aberto: true }); LADO = (r && r.lado) || 'esq'; }
    redesenhar();
  }
  async function fecharVer() {
    if (!VER) return;
    VER = null; LADO = null; redesenhar();
    await window.imp.precos('pcAcao', 'lado', { aberto: false });
    medir();
  }
  async function irHideout(id, continuar) {
    if (!conectado()) { AVISO = { tipo: 'semConta' }; redesenhar(); return; }
    const p = RES && RES.precos && RES.precos.find(x => x.id === id);
    AVISO = { tipo: 'msg', indo: id, msg: '…' }; redesenhar();
    const r = await window.imp.precos('pcAcao', 'hideout', { id, continuar: !!continuar });
    const base = { id, vendedor: (r && r.vendedor) || (p && (p.personagem || p.vendedor)), stash: r && r.stash, valor: p && p.valor, moeda: p && p.moeda, cartao: p && p.cartao };
    if (r && r.ok) AVISO = { tipo: 'indo', teste: !!r.teste, ...base };
    else if (r && r.semConta) AVISO = { tipo: 'semConta' };
    else if (r && r.disputado) AVISO = { tipo: 'disputado', ...base };
    else AVISO = { tipo: 'msg', msg: !r ? tx('erroTrade', '?') : r.vencido ? tx('vencido') : r.semToken ? tx('semToken') : r.espera ? tx('espera', r.espera) : tx('recusado', r.msg || '?') };
    redesenhar();
  }

  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'fechar') window.imp.precos('pcAcao', 'fechar');
    if (a === 'trade') window.imp.precos('pcAcao', 'link', linkTrade());
    if (a === 'economia') window.imp.precos('pcAcao', 'economia');
    if (a === 'abrirBusca' && RES && RES.link) window.imp.precos('pcAcao', 'link', RES.link);
    if (a === 'buscar') buscar();
    if (a === 'fecharVer') fecharVer();
    if (a === 'irAssim') irHideout(b.dataset.id, true);
    if (a === 'abrirConta') window.imp.precos('pcAcao', 'abrirConta');
    if (a === 'addPrivada') { const v = (document.getElementById('pc-priv') || {}).value || ''; if (v.trim()) { addPriv = false; window.imp.precos('pcAcao', 'addPrivada', v.trim()); } }
  });
  // 👁 e 🏠 de cada anúncio
  document.addEventListener('click', ev => {
    const v = ev.target.closest('[data-ver]'); if (v) return abrirVer(v.dataset.ver);
    const h = ev.target.closest('[data-ir]'); if (h && !h.disabled) { if (!conectado()) { AVISO = { tipo: 'semConta' }; return redesenhar(); } return irHideout(h.dataset.ir); }
  });
  // clicar num afixo ou num filtro marca/desmarca (a janela fica parada: só fecha com Esc, ✕ ou clique no jogo)
  document.addEventListener('click', ev => {
    if (ev.target.closest('input,select')) return;
    const li = ev.target.closest('[data-mod]');
    if (li && li.classList.contains('clicavel')) { const i = li.dataset.mod; SEL[i] = !SEL[i]; return redesenhar(); }
    const fn = ev.target.closest('[data-fn]');
    // número do item (quadro Números do item): liga/desliga o filtro e já busca o preço de novo
    if (fn && FX && FX.f[fn.dataset.fn]) { const f = FX.f[fn.dataset.fn]; f.on = !f.on; redesenhar(); if (fn.classList.contains('pcb-num')) buscar(); return; }
    const fx = ev.target.closest('button[data-fx]');
    if (fx && FX && !fx.disabled) {
      const k = fx.dataset.fx, v = fx.dataset.v;
      if (k === 'modo') aplicarModo(v);
      else if (k === 'online') FX.online = v === '1';
      else FX[k] = v;
      redesenhar();
    }
  });
  // "Parecido" × "Igual": refaz os mínimos (90% ou o valor do item) e, no Igual, marca todos os afixos e filtros
  function aplicarModo(modo) {
    const novo = PF.escolhaPadrao(D.item, D.filtros.lidos, modo);
    FX = { ...FX, modo, f: novo.f, corrompido: novo.corrompido };
    MIN = {}; MAX = {}; SEL = {};
    D.item.mods.forEach((m, i) => { if (m.trade && (modo === 'igual' || (m.tier && m.tier <= 2 && m.tipo !== 'implicito'))) SEL[i] = true; });
  }
  document.addEventListener('change', async ev => {
    const t = ev.target;
    if (t.matches && t.matches('select[data-fx]') && FX) { FX[t.dataset.fx] = t.value; return redesenhar(); }
    if (t.id !== 'pc-liga') return;
    if (t.value === '__privada') { addPriv = true; redesenhar(); setTimeout(() => document.getElementById('pc-priv')?.focus()); return; }
    addPriv = false;
    t.disabled = true; RES = null; AVISO = null;
    await window.imp.precos('pcAcao', 'liga', t.value);
  });
  document.addEventListener('input', ev => {
    const d = ev.target.dataset || {}, v = ev.target.value === '' ? null : +ev.target.value;
    if (d.min != null) MIN[d.min] = v;
    if (d.max != null) MAX[d.max] = v;
    if (d.fmin && FX && FX.f[d.fmin]) FX.f[d.fmin].min = v;
    if (d.fmax && FX && FX.f[d.fmax]) FX.f[d.fmax].max = v;
  });
  document.addEventListener('toggle', ev => { const d = ev.target; if (d && d.dataset && d.dataset.sec) { ABRE[d.dataset.sec] = d.open; medir(); } }, true);
  function redesenhar() { desenhar.parado = true; desenhar(); }
  // afixos marcados → stats do trade (afixo de várias linhas: um por linha, só o primeiro com mínimo/máximo)
  function statsMarcados() {
    const it = D.item, stats = [];
    for (const [i, on] of Object.entries(SEL)) {
      if (!on) continue; const m = it.mods[i]; if (!m || !m.trade) continue;
      const min = MIN[i] !== undefined ? MIN[i] : minPadrao(m.trade[0].valor), max = MAX[i] ?? null;
      m.trade.forEach((t, k) => stats.push(k === 0 ? { id: t.id, min, max } : { id: t.id }));
    }
    return stats;
  }
  async function buscar() {
    if (!D || D.achado || D.semTrade || !D.item) return;
    const stats = statsMarcados();
    RES = { carregando: true }; AVISO = null; if (VER) await fecharVer(); redesenhar();
    rolarRes();
    RES = await window.imp.precos('pcAcao', 'buscar', { stats, escolha: FX });
    if (RES && RES.ok) D.conta = { ...(D.conta || {}), conectado: !!RES.conectado };
    redesenhar(); rolarRes();
  }
  // item comprido (a janelinha rola): o resultado aparece na tela sem a pessoa ter de rolar
  function rolarRes() { setTimeout(() => { const r = document.querySelector('#pc .pcb-hero') || document.querySelector('#pc .pc-res'); if (r) r.scrollIntoView({ block: 'nearest' }); }, 60); }
  // teclas da janelinha (Ajustes → Mapeamentos → UI Mapeamento Price Check) e os mesmos comandos pelo controle
  function comandoPc(a) {
    if (a === 'pcFechar') return window.imp.precos('pcAcao', 'fechar');
    if (a === 'pcBuscar' && !D.achado && !D.semTrade) return buscar();
    if (a === 'pcTrade' && !D.semTrade && D.item) return window.imp.precos('pcAcao', 'link', RES && RES.link ? RES.link : linkTrade());
    if (a === 'pcEconomia' && D.achado) return window.imp.precos('pcAcao', 'economia');
  }
  // a tecla é lida do mesmo jeito que Ajustes grava (teclas.js): Shift+1, Space, setas e teclado ABNT batem certinho
  const combo = ev => window.Teclas.combo(ev);
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') { if (VER) { fecharVer(); return; } return window.imp.precos('pcAcao', 'fechar'); }
    if (!D) return;
    const k = combo(ev), at = D.atalhos || {}, a = ['pcBuscar', 'pcTrade', 'pcEconomia'].find(x => at[x] && at[x] === k);
    // dentro de um campo de número, só o Ctrl+Enter (buscar) vale; o resto fica para o campo
    if (ev.target.closest && ev.target.closest('input,select') && a !== 'pcBuscar') return;
    if (a) { ev.preventDefault(); comandoPc(a); }
  });
  window.imp.aoPcComando(a => D && comandoPc(a));
  if (window.imp.aoPcConta) window.imp.aoPcConta(st => { if (!D) return; D.conta = st; if (AVISO && AVISO.tipo === 'semConta' && st.conectado) AVISO = null; redesenhar(); });
  window.imp.aoPreco(d => {
    const mesmo = D && D.item && d.item && D.item.nome === d.item.nome && D.item.base === d.item.base && !d.carregando;
    D = d; RES = null; AVISO = null; VER = null; LADO = null;   // a janela voltou ao tamanho normal (main.js fecha o painel do 👁)
    if (!mesmo) { MIN = {}; MAX = {}; SEL = {}; FX = d.filtros ? JSON.parse(JSON.stringify(d.filtros.escolha)) : null; }
    else if (!FX && d.filtros) FX = JSON.parse(JSON.stringify(d.filtros.escolha));
    if (!mesmo) {
      const ms = ((d.item && d.item.mods) || []).map((m, i) => [m, i]).filter(([m]) => m.trade && m.tier && (m.tipo === 'prefixo' || m.tipo === 'sufixo'));
      const bons = ms.filter(([m]) => m.tier <= 2);
      for (const [, i] of (bons.length ? bons : ms.sort((a, b) => a[0].tier - b[0].tier).slice(0, 3))) SEL[i] = true;
    }
    L = d.idioma === 'en' ? 'en' : 'pt'; document.documentElement.lang = L === 'en' ? 'en' : 'pt-BR'; desenhar();
    if (!d.carregando && !d.erro && d.item && !d.achado && !d.semTrade) buscar();
  });
})();
