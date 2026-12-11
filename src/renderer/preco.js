// Janelinha do Price check (abre ao lado do mouse, por cima do jogo). Recebe do processo principal o item lido
// (src/item-texto.js) e o preço (src/precos.js). Tudo em PT-BR ou EN, como o resto do app.
(function () {
  const CDN = 'https://web.poecdn.com';
  const T = {
    pt: { preco: 'Preço', cada: 'cada', pilha: (n, v) => `Pilha com ${n}: ${v}`, troca: 'Troca no câmbio', d7: '7 dias', vol: 'Volume/h', anuncios: n => `${n} anúncios`,
      trade: 'Abrir no trade', economia: 'Ver na Economia', fechar: 'Fechar (Esc)', fonte: (h, l) => `${l} · preço de ${h}`,
      semPreco: 'Sem preço fixo', semPrecoRaro: 'Itens raros e mágicos não têm preço único: o valor depende dos modificadores. Veja os tiers abaixo e compare no trade.',
      semPrecoOutro: 'Este item não está na economia do poe.ninja nesta liga.', buscarTrade: 'Buscar parecidos no trade', mods: 'Modificadores',
      naoItem: 'Nenhum item embaixo do mouse. Aponte para um item no jogo e aperte o atalho de novo.', semTeclado: 'Não deu para copiar o item agora.',
      semPrecos: 'Os preços ainda não carregaram. Abra a tela Economia uma vez com internet.', prefixo: 'Prefixo', sufixo: 'Sufixo', implicito: 'Implícito', unico: 'Único',
      raridade: { Currency: 'Moeda', Unique: 'Único', Rare: 'Raro', Magic: 'Mágico', Normal: 'Normal', Gem: 'Gema' }, corrompido: 'Corrompido', nivelItem: n => `Nível do item ${n}`, nivelGema: n => `Nível ${n}`, outras: 'Outras variantes',
      liga: 'Liga', grupos: { trade: 'Com trade', ssf: 'Solo Self-Found (sem trade)', privada: 'Ligas privadas' }, addPrivada: '+ Adicionar liga privada…', privadaPh: 'Nome exato da liga (ex.: Minha Liga (PL12345))', ok: 'OK', semTradeAviso: l => `${l} não tem trade: o preço é só referência da liga principal e a busca no trade fica desligada.`, ligaDica: 'A liga em que você está jogando. Vale para o app todo (Economia, Price check e trade).', ligaSemPreco: (l, p) => `O poe.ninja ainda não tem preços de ${l}: o preço mostrado é de ${p}. A busca no trade usa ${l}.`,
      prefixos: 'Prefixos', sufixos: 'Sufixos', implicitos: 'Implícito', runas: 'Runas e núcleos (soquetes)', encantos: 'Encantamento',
      marcas: { crafted: ['Criado', 'Crafted'], desecrated: ['Profanado', 'Desecrated'], fractured: ['Talhado', 'Fractured'] }, requer: 'Requer', marque: 'Clique nos afixos que importam e aperte Buscar preço: o trade mostra quanto custam itens com eles. A janela fica parada enquanto você escolhe.',
      buscar: n => `Buscar preço (${n} ${n === 1 ? 'afixo' : 'afixos'})`, buscando: 'Buscando no trade…', min: 'mín.', semStat: 'o trade não tem este afixo para busca',
      achados: n => `${n} ${n === 1 ? 'anúncio parecido' : 'anúncios parecidos'} (online)`, nenhum: 'Nenhum anúncio online com esses afixos. Desmarque um ou baixe o mínimo.', maisBarato: 'Mais barato', media: n => `Média dos ${n} primeiros`,
      abrirBusca: 'Abrir esta busca no trade', espera: s => `O trade pediu uma pausa: tente de novo em ${s} s.`, erroTrade: m => `Não deu para buscar agora (${m}).`, fonteTrade: 'pathofexile.com/trade2 · anúncios online',
      props: { Quality: 'Qualidade', 'Physical Damage': 'Dano físico', 'Elemental Damage': 'Dano elemental', 'Critical Hit Chance': 'Chance de golpe crítico', 'Attacks per Second': 'Ataques por segundo', 'Reload Time': 'Tempo de recarga', Armour: 'Armadura', 'Evasion Rating': 'Evasão', 'Energy Shield': 'Escudo de energia', Spirit: 'Espírito', 'Block chance': 'Chance de bloqueio', 'Chaos Damage': 'Dano de caos', 'Fire Damage': 'Dano de fogo', 'Cold Damage': 'Dano de frio', 'Lightning Damage': 'Dano de raio',
        Sockets: 'Soquetes', 'Waystone Tier': 'Tier da Pedra-guia', 'Revives Available': 'Ressurreições disponíveis', 'Monster Pack Size': 'Tamanho dos grupos de monstros', 'Item Rarity': 'Raridade de itens',
        'Item Quantity': 'Quantidade de itens', 'Waystone Drop Chance': 'Chance de Pedra-guia', 'Magic Monsters': 'Monstros mágicos', 'Rare Monsters': 'Monstros raros', Cost: 'Custo', 'Cast Time': 'Tempo de conjuração',
        'Effectiveness of Added Damage': 'Efetividade do dano adicionado', 'Block Chance': 'Chance de bloqueio', 'Limited to': 'Limitado a', Radius: 'Raio' } },
    en: { preco: 'Price', cada: 'each', pilha: (n, v) => `Stack of ${n}: ${v}`, troca: 'Exchange', d7: '7 days', vol: 'Volume/h', anuncios: n => `${n} listings`,
      trade: 'Open on trade', economia: 'See in Economy', fechar: 'Close (Esc)', fonte: (h, l) => `${l} · price from ${h}`,
      semPreco: 'No fixed price', semPrecoRaro: 'Rare and magic items have no single price: the value depends on the modifiers. Check the tiers below and compare on trade.',
      semPrecoOutro: 'This item is not in the poe.ninja economy for this league.', buscarTrade: 'Search similar on trade', mods: 'Modifiers',
      naoItem: 'No item under the mouse. Point at an item in the game and press the hotkey again.', semTeclado: 'Could not copy the item right now.',
      semPrecos: 'Prices have not loaded yet. Open the Economy screen once while online.', prefixo: 'Prefix', sufixo: 'Suffix', implicito: 'Implicit', unico: 'Unique',
      raridade: { Currency: 'Currency', Unique: 'Unique', Rare: 'Rare', Magic: 'Magic', Normal: 'Normal', Gem: 'Gem' }, corrompido: 'Corrupted', nivelItem: n => `Item level ${n}`, nivelGema: n => `Level ${n}`, outras: 'Other variants',
      liga: 'League', grupos: { trade: 'With trade', ssf: 'Solo Self-Found (no trade)', privada: 'Private leagues' }, addPrivada: '+ Add private league…', privadaPh: 'Exact league name (e.g. My League (PL12345))', ok: 'OK', semTradeAviso: l => `${l} has no trade: the price is only a reference from the main league and the trade search is off.`, ligaDica: 'The league you are playing. It applies to the whole app (Economy, Price check and trade).', ligaSemPreco: (l, p) => `poe.ninja has no prices for ${l} yet: the price shown is from ${p}. The trade search uses ${l}.`,
      prefixos: 'Prefixes', sufixos: 'Suffixes', implicitos: 'Implicit', runas: 'Runes and cores (sockets)', encantos: 'Enchantment',
      marcas: { crafted: ['Crafted', 'Crafted'], desecrated: ['Desecrated', 'Desecrated'], fractured: ['Fractured', 'Fractured'] }, requer: 'Requires', marque: 'Click the affixes that matter and press Check price: the trade site shows what items with them cost. The window stays put while you choose.',
      buscar: n => `Check price (${n} ${n === 1 ? 'affix' : 'affixes'})`, buscando: 'Searching the trade site…', min: 'min', semStat: 'the trade site cannot search this affix',
      achados: n => `${n} similar ${n === 1 ? 'listing' : 'listings'} (online)`, nenhum: 'No online listing with these affixes. Untick one or lower a minimum.', maisBarato: 'Cheapest', media: n => `Average of the first ${n}`,
      abrirBusca: 'Open this search on trade', espera: s => `The trade site asked for a pause: try again in ${s} s.`, erroTrade: m => `Could not search right now (${m}).`, fonteTrade: 'pathofexile.com/trade2 · online listings', props: {} }
  };
  let L = 'pt', D = null, SEL = {}, MIN = {}, RES = null;
  const CDN2 = 'https://cdn.poe2db.tw/image/';
  const tx = (k, ...a) => { const v = (T[L] || T.pt)[k]; return typeof v === 'function' ? v(...a) : v; };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const loc = () => (L === 'en' ? 'en-US' : 'pt-BR');
  const n = v => v == null ? '—' : v.toLocaleString(loc(), { maximumFractionDigits: v >= 100 ? 0 : v >= 10 ? 1 : v >= 1 ? 2 : 3 });
  const curto = v => v == null ? '—' : v >= 1e6 ? n(v / 1e6) + 'M' : v >= 1e4 ? n(v / 1e3) + 'k' : n(v);
  const img = (src, cls) => src ? `<img class="${cls}" src="${esc(/^https?:/.test(src) ? src : CDN + src)}" alt="">` : '';
  const pt = nome => L === 'en' ? '' : ((D && D.nomesPt) || {})[nome] || '';
  const moeda = id => ((D.core && D.core.moedas) || []).find(m => m.id === id) || { nome: id, icone: '' };
  const nomeMoeda = id => { const x = moeda(id).nome; return pt(x) || x; };   // "Orbe Exaltado" no app em PT
  const taxa = id => id === 'divine' ? 1 : ((D.core && D.core.taxas) || {})[id];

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
    const q = { query: { status: { option: 'online' }, type: it.baseEn || it.base, filters: { type_filters: { filters: { rarity: { option: 'nonunique' } } } } } };
    if (it.nivelItem) q.query.filters.misc_filters = { filters: { ilvl: { min: it.nivelItem } } };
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
    const outras = ['divine', 'exalted', 'chaos'].filter(m => m !== principal && m !== it.id).map(m => `<span>${n(v * taxa(m))}${img(moeda(m).icone, 'pc-mi')}</span>`).join('<i>·</i>');
    const qt = D.item.pilha && D.item.pilha > 1 ? D.item.pilha : null;
    return `<section class="pc-preco"><div class="rot">${tx('preco')}${qt ? ' · ' + tx('cada') : ''}</div>
        <div class="pc-valor"><b class="cont" data-alvo="${vp}">${n(vp)}</b>${img(moeda(principal).icone, 'pc-mi g')}<span class="pc-moeda">${esc(nomeMoeda(principal))}</span></div>
        <div class="pc-outras">= ${outras}</div>
        ${qt ? `<div class="pc-pilha">${esc(tx('pilha', qt, n(vp * qt) + ' ' + nomeMoeda(principal)))}</div>` : ''}
      </section>
      <section class="pc-info">
        ${it.d7t != null ? `<div><span class="rot">${tx('d7')}</span>${spark(it.d7)}<b class="${it.d7t >= 0 ? 'sobe' : 'desce'}">${it.d7t > 0 ? '+' : ''}${Math.round(it.d7t)}%</b></div>` : ''}
        ${it.vol != null ? `<div><span class="rot">${tx('vol')}</span><b>${curto(it.vol)}</b>${img(moeda('divine').icone, 'pc-mi')}</div>` : ''}
        ${it.anuncios != null ? `<div><span class="rot">${esc(tx('anuncios', it.anuncios))}</span></div>` : ''}
      </section>
      ${a.tipo === 'cambio' && it.par && it.parTaxa ? `<section class="pc-troca"><span class="rot">${tx('troca')}</span>${it.parTaxa >= 1
        ? `<b>1</b>${img(moeda(it.par).icone || '', 'pc-mi')}<i>⇆</i><b>${n(it.parTaxa)}</b>${img(it.icone, 'pc-mi')}`
        : `<b>${n(1 / it.parTaxa)}</b>${img(moeda(it.par).icone || '', 'pc-mi')}<i>⇆</i><b>1</b>${img(it.icone, 'pc-mi')}`}</section>` : ''}
      ${(D.outros || []).length ? `<section class="pc-outros"><span class="rot">${tx('outras')}</span>${D.outros.map(o => `<div>${esc(o.it.var || o.it.nome)} <b>${n(o.it.v)}</b>${img(moeda('divine').icone, 'pc-mi')}</div>`).join('')}</section>` : ''}`;
  }

  // cartão no mesmo desenho do slot do Crafting: cabeçalho com a brasa da raridade, propriedades, requisito,
  // implícito, Prefixos e Sufixos separados (P vermelho, S contornado, tier) e cada afixo clicável para a busca
  // mínimo da busca: 90% do valor do item (inteiro a partir de 10)
  const minPadrao = v => v >= 10 ? Math.floor(v * 0.9) : Math.floor(v * 0.9 * 10) / 10;
  // afixo em PT-BR quando o app tem a tradução da linha, com o inglês do jogo embaixo; sem tradução, fica o inglês
  const linhas = s => esc(s).replace(/ \/ /g, '<br>');
  function htmlAfixo(m, i) {
    const pode = !!m.trade, on = pode && SEL[i], ps = m.tipo === 'prefixo' ? 'p' : m.tipo === 'sufixo' ? 's' : '';
    const valor = pode ? m.trade[0].valor : null, ptx = L === 'en' ? '' : (m.pt && m.pt !== m.texto ? m.pt : '');
    const marcas = ['crafted', 'desecrated', 'fractured'].filter(k => m[k]).map(k => { const [rot, en] = tx('marcas')[k]; return `<i class="pc-marca ${k}" title="${esc(en)}">${esc(rot)}</i>`; }).join('');
    const sem = pode || m.tipo === 'runa' || m.tipo === 'encanto' ? '' : tx('semStat');
    return `<li class="cf-mod ${on ? 'sel' : ''} ${pode ? 'clicavel' : 'sem'}" data-mod="${i}" title="${esc(sem)}">
      <span class="pc-ck">${on ? '✓' : ''}</span>${ps ? `<b class="cf-ps ${ps}">${ps.toUpperCase()}</b>` : ''}${m.tier || ps ? `<em class="cf-t">${m.tier ? 'T' + m.tier : ''}</em>` : ''}
      <span class="cf-tx">${linhas(ptx || m.texto)}${ptx || m.nomeMod || marcas ? `<small>${marcas}${ptx ? `<span class="pc-en">${linhas(m.texto)}</span>` : ''}${m.nomeMod ? `${ptx ? ' · ' : ''}<span class="pc-nm">${esc(m.nomeMod)}</span>` : ''}</small>` : ''}</span>
      ${on && valor != null ? `<label class="pc-min">${tx('min')}<input type="number" data-min="${i}" value="${MIN[i] ?? minPadrao(valor)}" step="any"></label>` : ''}</li>`;
  }
  function htmlCartao() {
    const it = D.item, bi = it.baseInfo, r = (it.raridade || 'normal').toLowerCase();
    const basePt = bi && L !== 'en' ? bi.pt : '', cls = bi ? (L === 'en' ? bi.classe.en : bi.classe.pt) : (L === 'en' ? it.classe : it.classePt || it.classe);
    const ic = bi && bi.icone ? CDN2 + bi.icone + '.webp' : '';
    const nomeTopo = it.raridade === 'Rare' || it.raridade === 'Unique' || (it.raridade === 'Magic' && it.nome !== it.base) ? it.nome : '';
    const gema = it.raridade === 'Gem' && L !== 'en' && it.nomePt ? `${it.nomePt} (${it.nome})` : '';   // gema: "PT-BR (English)" como no resto do app
    const temBusca = it.mods.some(m => m.trade);   // sem afixo buscável (gema, moeda sem preço): sem a dica e sem o Buscar preço
    const lim = it.raridade === 'Magic' ? 1 : 3;
    const grupo = (tipo, rot, ps) => { const ms = it.mods.map((m, i) => [m, i]).filter(([m]) => m.tipo === tipo); return ms.length || it.raridade === 'Rare' ? `<div class="pc-grupo"><span><b class="cf-ps ${ps}">${ps.toUpperCase()}</b> ${rot} <b>${ms.length} / ${lim}</b></span></div><ul class="cf-mods">${ms.map(([m, i]) => htmlAfixo(m, i)).join('') || '<li class="cf-mod vazio">—</li>'}</ul>` : ''; };
    const imps = it.mods.map((m, i) => [m, i]).filter(([m]) => m.tipo === 'implicito');
    const unicos = it.mods.map((m, i) => [m, i]).filter(([m]) => m.tipo === 'unico');
    const extra = (tipo, rot) => { const ms = it.mods.map((m, i) => [m, i]).filter(([m]) => m.tipo === tipo); return ms.length ? `<div class="cf-imp"><small>${rot}</small><ul class="cf-mods">${ms.map(([m, i]) => htmlAfixo(m, i)).join('')}</ul></div>` : ''; };
    const nSel = Object.keys(SEL).filter(k => SEL[k]).length;
    return `<div class="cf-item r-${r} b-${r} ${it.corrompido ? 'corr' : ''}">
        <div class="cf-cab">${ic ? `<span class="cf-cab-ic"><img src="${esc(ic)}" alt=""></span>` : ''}<div>${nomeTopo ? `<b>${esc(nomeTopo)}</b>` : ''}<b>${esc(gema || (basePt ? `${basePt} (${(bi && bi.en) || it.baseEn || it.base})${(bi && bi.sufixo) || ''}` : (it.base || it.nome)))}</b><small>${esc(cls)} · ${esc(tx('raridade')[it.raridade] || it.raridade)}${it.nivelItem ? ' · ' + esc(tx('nivelItem', it.nivelItem)) : ''}${it.nivelGema ? ' · ' + esc(tx('nivelGema', it.nivelGema)) : ''}</small></div></div>
        ${it.props && it.props.length ? `<div class="cf-props">${it.props.map(p => `<div>${esc((L === 'en' ? null : tx('props')[p.nome]) || p.nome)}: <b class="${p.aum ? 'aum' : ''}">${esc(p.valor)}</b></div>`).join('')}</div>` : ''}
        ${it.req ? `<div class="cf-req">${tx('requer')} ${esc(L === 'en' ? it.req : it.req.replace(/Level/i, 'nível').replace(/\bStr\b/g, 'For').replace(/\bDex\b/g, 'Des'))}</div>` : ''}
        ${extra('encanto', tx('encantos'))}${extra('runa', tx('runas'))}
        ${imps.length ? `<div class="cf-imp"><small>${tx('implicitos')}</small><ul class="cf-mods">${imps.map(([m, i]) => htmlAfixo(m, i)).join('')}</ul></div>` : ''}
        ${unicos.length ? `<ul class="cf-mods">${unicos.map(([m, i]) => htmlAfixo(m, i)).join('')}</ul>` : ''}
        ${grupo('prefixo', tx('prefixos'), 'p')}${grupo('sufixo', tx('sufixos'), 's')}
        ${it.corrompido ? `<div class="cf-flag">${tx('corrompido')}</div>` : ''}
      </div>
      ${temBusca ? `<p class="pc-dica">${tx('marque')}</p>` : ''}
      <div class="pc-bts" ${D.semTrade ? 'hidden' : ''}>${temBusca ? `<button class="btn prim" data-a="buscar" ${nSel ? '' : 'disabled'}>${tx('buscar', nSel)}</button>` : ''}${RES && RES.link ? `<button class="btn" data-a="abrirBusca">${tx('abrirBusca')}</button>` : `<button class="btn" data-a="trade">${tx('buscarTrade')}</button>`}</div>
      ${htmlResultado()}`;
  }
  function htmlResultado() {
    if (!RES) return '';
    if (RES.carregando) return `<section class="pc-res"><p class="pc-carr">${tx('buscando')}</p></section>`;
    if (!RES.ok) return `<section class="pc-res"><p class="pc-aviso">${esc(RES.espera ? tx('espera', RES.espera) : tx('erroTrade', RES.msg))}</p></section>`;
    if (!RES.precos.length) return `<section class="pc-res"><div class="rot">${tx('achados', RES.total)}</div><p class="pc-aviso">${tx('nenhum')}</p></section>`;
    const emDiv = p => p.moeda === 'divine' ? p.valor : taxa(p.moeda) ? p.valor / taxa(p.moeda) : null;
    const vals = RES.precos.map(emDiv).filter(v => v != null), med = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
    const p0 = RES.precos[0];
    return `<section class="pc-res"><div class="rot">${tx('achados', RES.total)}</div>
      <div class="pc-res-top"><div><small>${tx('maisBarato')}</small><b>${n(p0.valor)}</b>${img(moeda(p0.moeda).icone, 'pc-mi g')}</div>${med != null ? `<div><small>${tx('media', vals.length)}</small><b>${n(med >= 1 ? med : med * taxa('exalted'))}</b>${img(moeda(med >= 1 ? 'divine' : 'exalted').icone, 'pc-mi g')}</div>` : ''}</div>
      <ol class="pc-lista">${RES.precos.slice(0, 6).map(p => `<li><b>${n(p.valor)}</b>${img(moeda(p.moeda).icone, 'pc-mi')}<span>${esc(p.vendedor)}</span></li>`).join('')}</ol></section>`;
  }

  // faixa da liga, logo abaixo do topo: escolher aqui muda a liga do app todo e refaz o preço
  let addPriv = false;
  function htmlLiga() {
    const ls = (D.ligas && D.ligas.length ? D.ligas : [{ id: D.liga, nome: D.liga, grupo: 'trade' }]);
    const grupos = ['trade', 'ssf', 'privada'].map(g => { const x = ls.filter(l => (l.grupo || 'trade') === g); return x.length ? `<optgroup label="${esc(tx('grupos')[g])}">${x.map(l => `<option value="${esc(l.id)}" ${l.id === D.liga ? 'selected' : ''}>${esc(l.nome || l.id)}</option>`).join('')}</optgroup>` : ''; }).join('');
    const aviso = D.semTrade ? `<p class="pc-liga-aviso">${esc(tx('semTradeAviso', D.liga))}</p>`
      : D.ligaPreco && D.liga && D.ligaPreco !== D.liga && D.achado ? `<p class="pc-liga-aviso">${esc(tx('ligaSemPreco', D.liga, D.ligaPreco))}</p>` : '';
    return `<div class="pc-liga" title="${esc(tx('ligaDica'))}"><span class="rot">${tx('liga')}</span><select id="pc-liga">${grupos}<option value="__privada">${esc(tx('addPrivada'))}</option></select></div>
      ${addPriv ? `<div class="pc-liga pc-priv"><input id="pc-priv" type="text" placeholder="${esc(tx('privadaPh'))}"><button class="btn prim" data-a="addPrivada">${tx('ok')}</button></div>` : ''}${aviso}`;
  }
  function desenhar() {
    const el = document.getElementById('pc');
    if (D.erro && !D.item) {
      el.innerHTML = `<header class="pc-cab"><div class="pc-nomes"><h1>Price check</h1></div><button class="pc-x" data-a="fechar">✕</button></header><section class="pc-sem"><p>${esc(tx(D.erro) || D.erro)}</p></section>`;
    } else if (D.erro) {
      el.innerHTML = htmlCab() + `<section class="pc-sem"><p>${esc(tx(D.erro) || D.erro)}</p></section>`;
    } else {
      const hora = new Date(D.gerado).toLocaleString(loc(), { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      el.innerHTML = D.achado ? htmlCab() + htmlLiga() + htmlPreco() +
        `<footer class="pc-pe"><div class="pc-bts">${D.semTrade ? '' : `<button class="btn prim" data-a="trade">${tx('trade')}</button>`}<button class="btn" data-a="economia">${tx('economia')}</button></div>
          <small>${esc(tx('fonte', hora, D.liga || ''))}</small></footer>`
        : `<header class="pc-barra"><span class="los"></span>Price check<button class="pc-x" data-a="fechar" title="${esc(tx('fechar'))}">✕</button></header>${htmlLiga()}<section class="pc-slot">${htmlCartao()}</section>`;
    }
    el.hidden = false; if (!desenhar.parado) { el.classList.remove('entra'); void el.offsetWidth; el.classList.add('entra'); } desenhar.parado = false;
    contar();
    medir();
  }
  // altura do conteúdo INTEIRO em px de CSS (o processo principal multiplica pelo zoom). scrollHeight não é cortado pelo
  // max-height da janela atual nem encolhido pelo scale(.98) da entrada: getBoundingClientRect() era, e a janelinha
  // ficava presa no tamanho anterior (só o topo aparecia). +2 da borda, +24 do respiro do body.
  function medir() {
    const el = document.getElementById('pc');
    const vai = () => window.imp.precos('pcAcao', 'altura', el.scrollHeight + 2 + 24);
    requestAnimationFrame(vai);
    // imagens (ícone do item) e a fonte dos títulos podem chegar depois e mudar a altura
    el.querySelectorAll('img').forEach(im => { if (!im.complete) im.addEventListener('load', () => requestAnimationFrame(vai), { once: true }); });
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => requestAnimationFrame(vai));
  }
  // o número do preço sobe até o valor (rápido, com freio no fim)
  function contar() {
    const b = document.querySelector('.cont'); if (!b) return;
    const alvo = +b.dataset.alvo, t0 = performance.now(), dur = 520;
    const passo = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); b.textContent = n(alvo * e); if (k < 1) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
  }

  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'fechar') window.imp.precos('pcAcao', 'fechar');
    if (a === 'trade') window.imp.precos('pcAcao', 'link', linkTrade());
    if (a === 'economia') window.imp.precos('pcAcao', 'economia');
    if (a === 'abrirBusca' && RES && RES.link) window.imp.precos('pcAcao', 'link', RES.link);
    if (a === 'buscar') buscar();
    if (a === 'addPrivada') { const v = (document.getElementById('pc-priv') || {}).value || ''; if (v.trim()) { addPriv = false; window.imp.precos('pcAcao', 'addPrivada', v.trim()); } }
  });
  // clicar num afixo marca/desmarca (a janela fica parada: só fecha com Esc, ✕ ou clique no jogo)
  document.addEventListener('click', ev => {
    if (ev.target.closest('input')) return;
    const li = ev.target.closest('[data-mod]'); if (!li || !li.classList.contains('clicavel')) return;
    const i = li.dataset.mod; SEL[i] = !SEL[i]; redesenhar();
  });
  document.addEventListener('change', async ev => {
    if (ev.target.id !== 'pc-liga') return;
    if (ev.target.value === '__privada') { addPriv = true; redesenhar(); setTimeout(() => document.getElementById('pc-priv')?.focus()); return; }
    addPriv = false;
    ev.target.disabled = true; RES = null;
    await window.imp.precos('pcAcao', 'liga', ev.target.value);
  });
  document.addEventListener('input', ev => { const i = ev.target.dataset && ev.target.dataset.min; if (i != null) MIN[i] = ev.target.value === '' ? null : +ev.target.value; });
  function redesenhar() { desenhar.parado = true; desenhar(); }
  async function buscar() {
    const it = D.item, stats = [];
    for (const [i, on] of Object.entries(SEL)) {
      if (!on) continue; const m = it.mods[i]; if (!m || !m.trade) continue;
      const min = MIN[i] !== undefined ? MIN[i] : minPadrao(m.trade[0].valor);
      m.trade.forEach((t, k) => stats.push({ id: t.id, min: k === 0 ? min : null }));
    }
    if (!stats.length) return;   // Ctrl+Enter sem afixo marcado: nada a buscar
    RES = { carregando: true }; redesenhar();
    RES = await window.imp.precos('pcAcao', 'buscar', { stats, ilvl: null }); redesenhar();
  }
  // teclas da janelinha (Ajustes → Mapeamentos → UI Mapeamento Price Check) e os mesmos comandos pelo controle
  function comandoPc(a) {
    if (a === 'pcFechar') return window.imp.precos('pcAcao', 'fechar');
    if (a === 'pcBuscar' && !D.achado && !D.semTrade) return buscar();
    if (a === 'pcTrade' && !D.semTrade) return window.imp.precos('pcAcao', 'link', RES && RES.link ? RES.link : linkTrade());
    if (a === 'pcEconomia' && D.achado) return window.imp.precos('pcAcao', 'economia');
  }
  // a tecla é lida do mesmo jeito que Ajustes grava (teclas.js): Shift+1, Space, setas e teclado ABNT batem certinho
  const combo = ev => window.Teclas.combo(ev);
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') return window.imp.precos('pcAcao', 'fechar');
    if (!D || (ev.target.closest && ev.target.closest('input,select'))) return;
    const k = combo(ev), at = D.atalhos || {}, a = ['pcBuscar', 'pcTrade', 'pcEconomia'].find(x => at[x] && at[x] === k);
    if (a) { ev.preventDefault(); comandoPc(a); }
  });
  window.imp.aoPcComando(a => D && comandoPc(a));
  window.imp.aoPreco(d => { const mesmo = D && D.item && d.item && D.item.nome === d.item.nome && D.item.base === d.item.base; D = d; RES = null; if (!mesmo) { MIN = {}; SEL = {}; } if (!mesmo) ((d.item && d.item.mods) || []).forEach((m, i) => { if (m.trade && m.tier && m.tier <= 2 && m.tipo !== 'implicito') SEL[i] = true; }); L = d.idioma === 'en' ? 'en' : 'pt'; document.documentElement.lang = L === 'en' ? 'en' : 'pt-BR'; desenhar(); });
})();
