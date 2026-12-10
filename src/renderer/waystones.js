// Drop Atlas › Waystones: o set-up de Waystones e Tábuas de uma estratégia de farm, no formato do planner do Maxroll
// (variantes, tier, mínimo de modificadores, rolls, layouts de mapa, biomas, conteúdos de área; tábuas em 3 slots com
// mods obrigatórios, recomendados e a evitar). Dados do jogo: data/waystones.json (poe2db). O set-up do jogador fica em
// waystones-setups.json (dados do usuário, entra no backup). Tela montada uma vez por visita (window.montarWaystones).
(function () {
  const esc = window.esc;
  const T = {
    pt: {
      sub: 'Monte o set-up das suas Waystones e Tábuas: o que procurar ao rolar, quais mapas e biomas preferir e o que evitar. Guarde variantes para cada fase do farm.',
      setup: 'Set-up', variantes: 'Variantes', variante: n => `Variante ${n}`, novaVar: '＋ Variante', renomear: 'Renomear variante', apagarVar: 'Apagar esta variante',
      anterior: 'Variante anterior', proxima: 'Próxima variante', nomeVar: 'Nome da variante',
      waystones: 'Waystones', tabuas: 'Tábuas', recolher: 'Recolher', expandir: 'Expandir',
      tier: 'Tier da Waystone', qualquerTier: 'Qualquer tier', tierN: n => `Tier ${n}`, minMods: 'Mínimo de modificadores',
      rolls: 'Rolls da Waystone', addMod: 'Adicionar um modificador…', addCustom: '＋ Roll personalizado', customPh: 'Escreva o roll (ex.: Monstros têm 30% de vida aumentada)',
      mapasPref: 'Layouts de mapa preferidos', mapasEvitar: 'Layouts de mapa para evitar', addMapa: 'Adicionar um mapa…',
      biomas: 'Biomas preferidos', addBioma: 'Adicionar um bioma…', area: 'Modificadores de área', addArea: 'Adicionar um modificador de área…',
      slots: 'Tipos de Tábua', slot: n => `Slot ${n}`, qualquer: 'Qualquer tábua', obrig: 'Mods obrigatórios', recom: 'Mods recomendados (opcionais)', evitar: 'Mods para evitar',
      buscar: 'Buscar…', nada: 'Nada encontrado.', prefixo: 'Prefixo', sufixo: 'Sufixo', personalizado: 'Personalizado', tiersN: n => `${n} tier${n === 1 ? '' : 's'}`,
      biomasDe: 'Biomas', nivel: n => `nível ${n}`, salvo: 'Salvo', semDados: 'Os dados de Waystones não foram encontrados no app.', limpar: 'Limpar variante', limparOk: 'Variante limpa.',
      fonte: 'Mods, mapas e biomas: poe2db · traduções que faltavam: POE2WAY · set-up no formato do planner do Maxroll', copiar: 'Copiar resumo', copiado: 'Resumo copiado.',
      resumo: 'Resumo para colar no Discord ou nas notas', evitarTag: 'Evitar', obrigTag: 'Obrigatório', recomTag: 'Opcional',
      importarRot: 'Importar set-up', importarPh: 'Cole o link do planner do Maxroll ou um código DQW1-…', importar: 'Importar', importando: 'Importando…',
      importarDica: 'Aceita o link de uma estratégia de farm do Maxroll (traz as Waystones e Tábuas do SET-UP) ou um código de set-up do DropQuest. As variantes importadas entram junto com as suas.',
      importou: (n, f) => `${n} variante${n === 1 ? '' : 's'} importada${n === 1 ? '' : 's'}${f ? ' de ' + f : ''}.`,
      codigo: 'Copiar código', codigoDica: 'Copia um código com todas as variantes deste set-up: cole no DropQuest de outro PC (Importar set-up) para ficar igualzinho.',
      codigoCopiado: 'Código copiado. No outro PC, cole em Importar set-up e clique em Importar.',
      erros: { 'link-invalido': 'Cole um link do planner do Maxroll (maxroll.gg/poe2/…) ou um código que comece com DQW1-.', 'link-falhou': 'Não consegui abrir esse link do Maxroll. Confira o link e a internet.', 'codigo-invalido': 'Esse código não é um set-up de Waystones válido.', 'sem-setup': 'Essa estratégia do Maxroll não tem Waystones nem Tábuas no SET-UP.', vazio: 'Não há nada para copiar.' }
    },
    en: {
      sub: 'Build the set-up for your Waystones and Tablets: what to look for when rolling, which maps and biomes to prefer and what to avoid. Keep variants for each farming stage.',
      setup: 'Set-up', variantes: 'Variants', variante: n => `Variant ${n}`, novaVar: '＋ Add variant', renomear: 'Rename variant', apagarVar: 'Delete this variant',
      anterior: 'Previous variant', proxima: 'Next variant', nomeVar: 'Variant name',
      waystones: 'Waystones', tabuas: 'Tablets', recolher: 'Collapse', expandir: 'Expand',
      tier: 'Waystone tier', qualquerTier: 'Any tier', tierN: n => `Tier ${n}`, minMods: 'Minimum modifiers',
      rolls: 'Waystone rolls', addMod: 'Add a modifier…', addCustom: '＋ Add custom roll', customPh: 'Type the roll (e.g. Monsters have 30% increased Life)',
      mapasPref: 'Preferred map layouts', mapasEvitar: 'Map layouts to avoid', addMapa: 'Add a map…',
      biomas: 'Preferred biomes', addBioma: 'Add a biome…', area: 'Area modifiers', addArea: 'Add an area modifier…',
      slots: 'Tablet types', slot: n => `Slot ${n}`, qualquer: 'Any tablet', obrig: 'Must have mods', recom: 'Optional recommended mods', evitar: 'Mods to avoid',
      buscar: 'Search…', nada: 'Nothing found.', prefixo: 'Prefix', sufixo: 'Suffix', personalizado: 'Custom', tiersN: n => `${n} tier${n === 1 ? '' : 's'}`,
      biomasDe: 'Biomes', nivel: n => `level ${n}`, salvo: 'Saved', semDados: 'Waystone data was not found in the app.', limpar: 'Clear variant', limparOk: 'Variant cleared.',
      fonte: 'Mods, maps and biomes: poe2db · missing PT-BR translations: POE2WAY · set-up in the Maxroll planner format', copiar: 'Copy summary', copiado: 'Summary copied.',
      resumo: 'Summary to paste on Discord or in your notes', evitarTag: 'Avoid', obrigTag: 'Must have', recomTag: 'Optional',
      importarRot: 'Import set-up', importarPh: 'Paste a Maxroll planner link or a DQW1-… code', importar: 'Import', importando: 'Importing…',
      importarDica: 'Accepts a Maxroll farming strategy link (brings the Waystones and Tablets from its SET-UP) or a DropQuest set-up code. Imported variants are added next to yours.',
      importou: (n, f) => `${n} variant${n === 1 ? '' : 's'} imported${f ? ' from ' + f : ''}.`,
      codigo: 'Copy code', codigoDica: 'Copies a code with every variant of this set-up: paste it into DropQuest on another PC (Import set-up) to get it exactly the same.',
      codigoCopiado: 'Code copied. On the other PC, paste it into Import set-up and click Import.',
      erros: { 'link-invalido': 'Paste a Maxroll planner link (maxroll.gg/poe2/…) or a code starting with DQW1-.', 'link-falhou': 'Could not open that Maxroll link. Check the link and your connection.', 'codigo-invalido': 'That code is not a valid Waystones set-up.', 'sem-setup': 'That Maxroll strategy has no Waystones or Tablets in its SET-UP.', vazio: 'There is nothing to copy.' }
    }
  };
  const LG = () => window.L === 'en' ? 'en' : 'pt';
  const tx = (k, ...a) => { const v = T[LG()][k]; return typeof v === 'function' ? v(...a) : v; };
  // biomas: nomes em PT-BR (o poe2db só traz em inglês)
  const BIOMA_PT = { 'Ezomyte City': 'Cidade Ezomita', 'Faridun City': 'Cidade Faridun', 'Vaal City': 'Cidade Vaal', Island: 'Ilha', Ocean: 'Oceano',  Grass: 'Campo', Grasslands: 'Campo', Forest: 'Floresta', Desert: 'Deserto', Swamp: 'Pântano', Mountain: 'Montanha', Water: 'Água', Coast: 'Costa', Cave: 'Caverna', Caves: 'Cavernas', City: 'Cidade', Snow: 'Neve', Frozen: 'Gelo', Volcanic: 'Vulcânico', Jungle: 'Selva', Ruins: 'Ruínas', Vaal: 'Vaal', 'Breach Stronghold': 'Fortaleza da Fenda', Faridun: 'Faridun', Underground: 'Subterrâneo', Industrial: 'Industrial', Temple: 'Templo', Ezomyte: 'Ezomita' };
  const ICO = s => s ? `https://cdn.poe2db.tw/image/${esc(String(s).replace(/\.(dds|webp)$/i, ''))}.webp` : '';
  const LIXO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M9.5 7V4.5h5V7"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/></svg>';
  const LAPIS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
  const SETA = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.4 6 7.8l3.5-3.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  let raiz = null, D = null, S = null, aberto = null, busca = '', recolhido = { w: false, t: false }, renomeando = false, aviso = '', avisoAte = 0, timerSalvar = 0;
  let entrada = '', importando = false, erroImp = '';   // o campo "Importar set-up" (link do Maxroll ou código DQW1-)
  const vazia = n => ({ nome: '', tier: 0, minMods: 1, rolls: [], custom: [], mapasPref: [], mapasEvitar: [], biomas: [], area: [], slots: ['', '', ''], tabObrig: [], tabRec: [], tabEvitar: [], n });
  const V = () => S.variantes[S.ativa] || S.variantes[0];
  const nomeVar = (v, i) => v.nome || tx('variante', i + 1);

  // ---------- os itens de cada lista (o que aparece no menu e nos chips) ----------
  const linhasDe = m => LG() === 'pt' && m.pt ? m.pt : m.en;
  const linhaMod = m => linhasDe(m).join(' · ');
  const chaveMod = m => m.en.join(' | ');
  const FONTES = {
    rolls: () => D.mods.map(m => ({ k: chaveMod(m), txt: linhasDe(m)[0], en: LG() === 'pt' && m.pt ? m.en[0] : '', bonus: linhasDe(m).slice(1), tag: m.tipo === 'prefix' ? tx('prefixo') : tx('sufixo') })),
    mapas: () => D.mapas.map(m => ({ k: m.id, txt: LG() === 'pt' ? m.pt : m.en, en: LG() === 'pt' && m.pt !== m.en ? m.en : '', extra: (m.biomas || []).map(nomeBioma).join(', ') })),
    biomas: () => D.biomas.map(b => ({ k: b, txt: nomeBioma(b), en: LG() === 'pt' && nomeBioma(b) !== b ? b : '', extra: tx('nMapas', D.mapas.filter(m => m.biomas.includes(b)).length) })),
    area: () => D.area.map(a => ({ k: a.en, txt: LG() === 'pt' ? a.pt : a.en, en: LG() === 'pt' && a.pt !== a.en ? a.en : '', extra: LG() === 'pt' ? a.descPt : a.descEn, ico: a.icone })),
    tab: () => D.tabuas.mods.map(m => ({ k: chaveMod(m), txt: linhaMod(m), en: LG() === 'pt' && m.pt ? m.en.join(' · ') : '', tag: m.tipo === 'prefix' ? tx('prefixo') : tx('sufixo') }))
  };
  T.pt.nMapas = n => `${n} mapa${n === 1 ? '' : 's'}`; T.en.nMapas = n => `${n} map${n === 1 ? '' : 's'}`;
  const nomeBioma = b => LG() === 'pt' ? (BIOMA_PT[b] || b) : b;
  // cada campo da variante: de qual lista ele tira os itens e o texto do botão
  const CAMPOS = {
    rolls: { fonte: 'rolls', ph: 'addMod' }, mapasPref: { fonte: 'mapas', ph: 'addMapa' }, mapasEvitar: { fonte: 'mapas', ph: 'addMapa', tipo: 'evitar' },
    biomas: { fonte: 'biomas', ph: 'addBioma', chip: true }, area: { fonte: 'area', ph: 'addArea' },
    tabObrig: { fonte: 'tab', ph: 'addMod', tipo: 'obrig' }, tabRec: { fonte: 'tab', ph: 'addMod', tipo: 'rec' }, tabEvitar: { fonte: 'tab', ph: 'addMod', tipo: 'evitar' }
  };
  const itemDe = (campo, k) => FONTES[CAMPOS[campo].fonte]().find(i => i.k === k) || { k, txt: k, en: '' };

  // ---------- salvar (com folga, para não gravar a cada tecla) ----------
  function salvar() { clearTimeout(timerSalvar); timerSalvar = setTimeout(() => window.imp.waystones('salvar', S).catch(() => {}), 350); }
  function avisar(t) { aviso = t; avisoAte = Date.now() + 2600; desenhar(); setTimeout(() => { if (Date.now() >= avisoAte) { aviso = ''; const a = raiz && raiz.querySelector('.ws-aviso'); if (a) a.hidden = true; } }, 2700); }

  // ---------- pedaços da tela ----------
  const rot = t => `<div class="ws-rot">${esc(t)}</div>`;
  function chips(campo) {
    const v = V(), c = CAMPOS[campo], lista = v[campo] || [];
    if (!lista.length) return '';
    if (c.chip) return `<div class="ws-tags">${lista.map(k => `<span class="ws-tag">${esc(itemDe(campo, k).txt)}<button data-ws-tirar="${campo}" data-k="${esc(k)}" aria-label="×">×</button></span>`).join('')}</div>`;
    return `<ul class="ws-sel ${c.tipo ? 'ws-' + c.tipo : ''}">${lista.map(k => { const it = itemDe(campo, k); return `<li>${it.ico ? `<img src="${ICO(it.ico)}" alt="" onerror="this.remove()">` : ''}<div><span>${esc(it.txt)}</span>${it.en ? `<small>${esc(it.en)}</small>` : ''}${(it.bonus || []).map(b => `<small class="ws-bonus">${esc(b)}</small>`).join('')}</div>${it.tag ? `<em>${esc(it.tag)}</em>` : ''}<button data-ws-tirar="${campo}" data-k="${esc(k)}" title="×">×</button></li>`; }).join('')}</ul>`;
  }
  // o "select" com busca: botão + menu aberto embaixo dele
  function seletor(campo) {
    const c = CAMPOS[campo], on = aberto === campo, ja = new Set(V()[campo] || []);
    let menu = '';
    if (on) {
      const q = busca.trim().toLowerCase(), todos = FONTES[c.fonte]().filter(i => !ja.has(i.k) && (!q || (i.txt + ' ' + i.en + ' ' + (i.extra || '') + ' ' + (i.bonus || []).join(' ')).toLowerCase().includes(q)));
      menu = `<div class="ws-menu"><input class="ws-busca" data-ws-busca="${campo}" placeholder="${esc(tx('buscar'))}" value="${esc(busca)}" spellcheck="false">
        <ul>${todos.slice(0, 80).map(i => `<li data-ws-por="${campo}" data-k="${esc(i.k)}">${i.ico ? `<img src="${ICO(i.ico)}" alt="" onerror="this.remove()">` : ''}<div><span>${esc(i.txt)}</span>${i.en ? `<small>${esc(i.en)}</small>` : ''}${(i.bonus || []).map(b => `<small class="ws-bonus">${esc(b)}</small>`).join('')}${i.extra ? `<small class="ws-extra">${esc(i.extra)}</small>` : ''}</div>${i.tag ? `<em>${esc(i.tag)}</em>` : ''}</li>`).join('') || `<li class="ws-nada">${tx('nada')}</li>`}</ul></div>`;
    }
    return `<div class="ws-campo ${on ? 'on' : ''}">${chips(campo)}<button class="ws-drop" data-ws-abrir="${campo}"><span>${tx(c.ph)}</span>${SETA}</button>${menu}</div>`;
  }
  function colunaWaystones(v) {
    const tiers = [`<option value="0">${tx('qualquerTier')}</option>`].concat(Array.from({ length: 16 }, (_, i) => `<option value="${i + 1}" ${v.tier === i + 1 ? 'selected' : ''}>${tx('tierN', i + 1)}</option>`));
    return `<div class="ws-bloco">${rot(tx('tier'))}<label class="ws-select"><select data-ws-tier>${tiers.join('')}</select>${SETA}</label></div>
      <div class="ws-bloco">${rot(tx('minMods'))}<div class="ws-seg">${[1, 2, 3, 4, 5, 6].map(n => `<button data-ws-min="${n}" class="${v.minMods === n ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      <div class="ws-bloco">${rot(tx('rolls'))}${seletor('rolls')}
        ${v.custom.length ? `<ul class="ws-sel ws-custom">${v.custom.map((c, i) => `<li><div><span>${esc(c)}</span></div><em>${tx('personalizado')}</em><button data-ws-tirar-custom="${i}">×</button></li>`).join('')}</ul>` : ''}
        <form class="ws-custom-form" data-ws-custom><input name="c" placeholder="${esc(tx('customPh'))}" spellcheck="false" maxlength="140"><button class="ws-link" type="submit">${tx('addCustom')}</button></form></div>
      <div class="ws-bloco">${rot(tx('mapasPref'))}${seletor('mapasPref')}</div>
      <div class="ws-bloco">${rot(tx('mapasEvitar'))}${seletor('mapasEvitar')}</div>
      <div class="ws-bloco">${rot(tx('biomas'))}${seletor('biomas')}</div>
      <div class="ws-bloco">${rot(tx('area'))}${seletor('area')}</div>`;
  }
  function colunaTabuas(v) {
    const tipos = D.tabuas.tipos, nome = t => LG() === 'pt' ? t.pt : t.en;
    const slot = i => { const t = tipos.find(x => x.id === v.slots[i]); return `<label class="ws-select ws-slot">${t && t.icone ? `<img src="${ICO(t.icone)}" alt="" onerror="this.remove()">` : '<i class="ws-slot-n">' + (i + 1) + '</i>'}
      <select data-ws-slot="${i}"><option value="">${tx('slot', i + 1)}</option>${tipos.map(x => `<option value="${esc(x.id)}" ${v.slots[i] === x.id ? 'selected' : ''}>${esc(nome(x))}</option>`).join('')}</select>${SETA}</label>`; };
    return `<div class="ws-bloco">${rot(tx('slots'))}${[0, 1, 2].map(slot).join('')}</div>
      <div class="ws-bloco">${rot(tx('obrig'))}${seletor('tabObrig')}</div>
      <div class="ws-bloco">${rot(tx('recom'))}${seletor('tabRec')}</div>
      <div class="ws-bloco">${rot(tx('evitar'))}${seletor('tabEvitar')}</div>`;
  }
  function painel(lado, titulo, corpo) {
    const fechado = recolhido[lado];
    return `<section class="ws-col ${fechado ? 'fechado' : ''}"><header><h2>${esc(titulo)}</h2><button class="ws-recolher" data-ws-recolher="${lado}" title="${esc(tx(fechado ? 'expandir' : 'recolher'))}" aria-expanded="${!fechado}">${SETA}</button></header>${fechado ? '' : `<div class="ws-corpo">${corpo}</div>`}</section>`;
  }

  function desenhar() {
    if (!raiz) return;
    const y = raiz.parentElement ? raiz.parentElement.scrollTop : 0;
    raiz.dataset.l = window.L;
    const topo = `<h1>${window.L === 'en' ? 'Drop Atlas' : 'Drop Atlas'}</h1><p class="sub">${tx('sub')}</p>${window.abasDropAtlas ? window.abasDropAtlas('waystones') : ''}`;
    if (!D) { raiz.innerHTML = topo + `<div class="cartao"><p class="desc">${D === null ? '◆ …' : tx('semDados')}</p></div>`; return; }
    const v = V();
    const barra = `<div class="ws-barra"><span class="ws-setup">${tx('setup')}</span><i class="ws-div"></i>
      <span class="ws-vars-rot">${tx('variantes')} <b>${S.variantes.length}</b></span>
      <div class="ws-vars">${renomeando ? `<form data-ws-nome><input name="n" value="${esc(v.nome)}" placeholder="${esc(tx('nomeVar'))}" maxlength="32" autofocus></form>` : S.variantes.map((x, i) => `<button data-ws-var="${i}" class="${i === S.ativa ? 'on' : ''}">${esc(nomeVar(x, i))}</button>`).join('')}</div>
      <div class="ws-acoes"><button class="ws-ico" data-ws-nav="-1" title="${esc(tx('anterior'))}" ${S.ativa === 0 ? 'disabled' : ''}>‹</button><button class="ws-ico" data-ws-nav="1" title="${esc(tx('proxima'))}" ${S.ativa >= S.variantes.length - 1 ? 'disabled' : ''}>›</button>
        <i class="ws-div"></i><button class="ws-ico" data-ws-renomear title="${esc(tx('renomear'))}">${LAPIS}</button>
        ${S.variantes.length > 1 ? `<button class="ws-ico" data-ws-apagar title="${esc(tx('apagarVar'))}">${LIXO}</button>` : ''}
        <button class="ws-link" data-ws-nova>${tx('novaVar')}</button></div></div>`;
    const importar = `<div class="ws-importar"><div class="ws-rot" title="${esc(tx('importarDica'))}">${tx('importarRot')}</div>
      <div class="ws-importar-linha"><input id="ws-entrada" class="db-at-campo" type="text" spellcheck="false" placeholder="${esc(tx('importarPh'))}" value="${esc(entrada)}" ${importando ? 'disabled' : ''}>
      <button class="btn prim" data-ws-importar ${importando ? 'disabled' : ''}>${tx(importando ? 'importando' : 'importar')}</button></div>
      ${erroImp ? `<p class="ws-erro">${esc(erroImp)}</p>` : `<p class="desc">${tx('importarDica')}</p>`}</div>`;
    raiz.innerHTML = topo + importar + `<div class="ws-quadro">${barra}<div class="ws-grade">${painel('w', tx('waystones'), colunaWaystones(v))}${painel('t', tx('tabuas'), colunaTabuas(v))}</div></div>
      <div class="ws-rodape"><span class="desc">${tx('fonte')}</span><div class="linha-btn"><button class="btn leve" data-ws-limpar>${tx('limpar')}</button><button class="btn" data-ws-copiar title="${esc(tx('resumo'))}">${tx('copiar')}</button><button class="btn" data-ws-codigo title="${esc(tx('codigoDica'))}">⧉ ${tx('codigo')}</button></div></div>
      <p class="ws-aviso" ${aviso && Date.now() < avisoAte ? '' : 'hidden'}>${esc(aviso)}</p>`;
    if (raiz.parentElement) raiz.parentElement.scrollTop = y;
    const b = raiz.querySelector('.ws-busca'); if (b) { b.focus(); b.setSelectionRange(b.value.length, b.value.length); }
    const n = raiz.querySelector('[data-ws-nome] input'); if (n) { n.focus(); n.select(); }
  }

  // resumo em texto (para copiar)
  function resumo() {
    const v = V(), i = S.ativa, L = [], nomes = (campo) => (v[campo] || []).map(k => itemDe(campo, k).txt);
    const add = (t, xs) => { if (xs.length) L.push(t + ': ' + xs.join('; ')); };
    L.push('DropQuest · ' + tx('waystones') + ' · ' + nomeVar(v, i));
    L.push(tx('tier') + ': ' + (v.tier ? tx('tierN', v.tier) : tx('qualquerTier')) + ' · ' + tx('minMods') + ': ' + v.minMods);
    add(tx('rolls'), nomes('rolls').concat(v.custom)); add(tx('mapasPref'), nomes('mapasPref')); add(tx('mapasEvitar'), nomes('mapasEvitar'));
    add(tx('biomas'), nomes('biomas')); add(tx('area'), nomes('area'));
    const tp = v.slots.map(id => { const t = D.tabuas.tipos.find(x => x.id === id); return t ? (LG() === 'pt' ? t.pt : t.en) : null; }).filter(Boolean);
    add(tx('slots'), tp); add(tx('obrig'), nomes('tabObrig')); add(tx('recom'), nomes('tabRec')); add(tx('evitar'), nomes('tabEvitar'));
    return L.join('\n');
  }

  // ---------- importar: link do Maxroll ou código DQW1- ----------
  // As variantes que chegam entram DEPOIS das que já existem (nada se perde); se o set-up só tinha uma variante
  // vazia, ela dá lugar às importadas. A primeira importada fica aberta.
  async function importarSetup() {
    const txt = (entrada || '').trim(); if (!txt || importando) return;
    importando = true; erroImp = ''; desenhar();
    let r; try { r = await window.imp.waystones('importar', txt); } catch { r = { erro: 'link-falhou' }; }
    importando = false;
    if (!r || r.erro || !(r.variantes || []).length) { erroImp = tx('erros')[(r && r.erro) || 'link-falhou'] || tx('erros')['link-falhou']; desenhar(); return; }
    const vazio = v => !v.nome && !v.tier && v.minMods === 1 && !['rolls', 'custom', 'mapasPref', 'mapasEvitar', 'biomas', 'area', 'tabObrig', 'tabRec', 'tabEvitar'].some(c => (v[c] || []).length) && !v.slots.some(Boolean);
    if (S.variantes.length === 1 && vazio(S.variantes[0])) S.variantes = [];
    const inicio = S.variantes.length;
    for (const v of r.variantes) S.variantes.push(Object.assign(vazia(S.variantes.length + 1), v, { n: S.variantes.length + 1 }));
    S.ativa = inicio; entrada = ''; aberto = null; salvar();
    avisar(tx('importou', r.variantes.length, r.fonte === 'maxroll' ? (r.nome ? 'Maxroll · ' + r.nome : 'Maxroll') : ''));
  }

  // ---------- cliques e teclas ----------
  function ligar() {
    raiz.addEventListener('click', e => {
      const q = s => e.target.closest(s);
      let el;
      if ((el = q('[data-da-aba]'))) { if (el.dataset.daAba !== 'waystones') window.irMapas(el.dataset.daAba); return; }
      if ((el = q('[data-ws-abrir]'))) { const c = el.dataset.wsAbrir; aberto = aberto === c ? null : c; busca = ''; desenhar(); return; }
      if ((el = q('[data-ws-por]'))) { const c = el.dataset.wsPor, v = V(); if (!v[c].includes(el.dataset.k)) v[c].push(el.dataset.k); if (c === 'mapasPref') v.mapasEvitar = v.mapasEvitar.filter(k => k !== el.dataset.k); if (c === 'mapasEvitar') v.mapasPref = v.mapasPref.filter(k => k !== el.dataset.k); aberto = null; busca = ''; salvar(); desenhar(); return; }
      if ((el = q('[data-ws-tirar]'))) { const c = el.dataset.wsTirar, v = V(); v[c] = v[c].filter(k => k !== el.dataset.k); salvar(); desenhar(); return; }
      if ((el = q('[data-ws-tirar-custom]'))) { V().custom.splice(+el.dataset.wsTirarCustom, 1); salvar(); desenhar(); return; }
      if ((el = q('[data-ws-min]'))) { V().minMods = +el.dataset.wsMin; salvar(); desenhar(); return; }
      if ((el = q('[data-ws-recolher]'))) { const l = el.dataset.wsRecolher; recolhido[l] = !recolhido[l]; aberto = null; desenhar(); return; }
      if ((el = q('[data-ws-var]'))) { S.ativa = +el.dataset.wsVar; aberto = null; salvar(); desenhar(); return; }
      if ((el = q('[data-ws-nav]'))) { S.ativa = Math.max(0, Math.min(S.variantes.length - 1, S.ativa + +el.dataset.wsNav)); aberto = null; salvar(); desenhar(); return; }
      if (q('[data-ws-nova]')) { S.variantes.push(vazia(S.variantes.length + 1)); S.ativa = S.variantes.length - 1; aberto = null; salvar(); desenhar(); return; }
      if (q('[data-ws-renomear]')) { renomeando = true; aberto = null; desenhar(); return; }
      if (q('[data-ws-apagar]')) { if (S.variantes.length > 1) { S.variantes.splice(S.ativa, 1); S.ativa = Math.max(0, S.ativa - 1); salvar(); desenhar(); } return; }
      if (q('[data-ws-limpar]')) { const nome = V().nome; S.variantes[S.ativa] = Object.assign(vazia(S.ativa + 1), { nome }); salvar(); avisar(tx('limparOk')); return; }
      if (q('[data-ws-copiar]')) { window.imp.copiarTexto(resumo()).then(() => avisar(tx('copiado'))).catch(() => {}); return; }
      // código DQW1- com todas as variantes (para outro PC ou outro jogador)
      if (q('[data-ws-codigo]')) { window.imp.waystones('codigo', S).then(r => { if (r && r.codigo) { window.imp.copiarTexto(r.codigo); avisar(tx('codigoCopiado')); } else avisar(tx('erros').vazio); }).catch(() => {}); return; }
      if (q('[data-ws-importar]')) { importarSetup(); return; }
      // clique fora do menu aberto fecha o menu
      if (aberto && !q('.ws-menu')) { aberto = null; busca = ''; desenhar(); }
    });
    raiz.addEventListener('change', e => {
      const t = e.target;
      if (t.matches('[data-ws-tier]')) { V().tier = +t.value; salvar(); }
      else if (t.matches('[data-ws-slot]')) { V().slots[+t.dataset.wsSlot] = t.value; salvar(); desenhar(); }
    });
    raiz.addEventListener('input', e => {
      const t = e.target;
      if (t.id === 'ws-entrada') { entrada = t.value; if (erroImp) { erroImp = ''; const p = raiz.querySelector('.ws-erro'); if (p) p.remove(); } return; }
      if (t.matches('[data-ws-busca]')) {
        busca = t.value;
        // só a lista do menu é refeita (o campo de busca fica, sem perder o cursor)
        const tmp = document.createElement('div'); tmp.innerHTML = seletor(aberto);
        const nova = tmp.querySelector('.ws-menu ul'), velha = raiz.querySelector('.ws-menu ul'); if (nova && velha) velha.replaceWith(nova);
      }
    });
    raiz.addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target;
      if (f.matches('[data-ws-custom]')) { const c = f.c.value.trim(); if (c) { V().custom.push(c); salvar(); desenhar(); } return; }
      if (f.matches('[data-ws-nome]')) { V().nome = f.n.value.trim(); renomeando = false; salvar(); desenhar(); }
    });
    raiz.addEventListener('keydown', e => {
      if (e.key === 'Escape' && (aberto || renomeando)) { aberto = null; busca = ''; renomeando = false; desenhar(); }
      if (e.key === 'Enter' && e.target.id === 'ws-entrada') { e.preventDefault(); importarSetup(); return; }
      if (e.key === 'Enter' && e.target.matches('[data-ws-busca]')) { const p = raiz.querySelector('.ws-menu li[data-ws-por]'); if (p) p.click(); e.preventDefault(); }
    });
    raiz.addEventListener('focusout', e => { if (renomeando && e.target.closest('[data-ws-nome]')) setTimeout(() => { if (renomeando && !raiz.contains(document.activeElement)) { V().nome = e.target.value.trim(); renomeando = false; salvar(); desenhar(); } }, 0); });
  }

  // ---------- montar (uma vez por visita) ----------
  window.montarWaystones = function (m) {
    m.innerHTML = '<section id="waystones" class="ws"></section>';
    raiz = m.querySelector('#waystones'); aberto = null; busca = ''; renomeando = false;
    ligar();
    const prontos = () => { if (!S || !S.variantes || !S.variantes.length) S = { ativa: 0, variantes: [vazia(1)] }; S.variantes = S.variantes.map((v, i) => Object.assign(vazia(i + 1), v)); S.ativa = Math.min(S.ativa || 0, S.variantes.length - 1); desenhar(); };
    if (D && S) { prontos(); return; }
    desenhar();
    Promise.all([window.imp.waystones('dados'), window.imp.waystones('ler')]).then(([d, s]) => { D = d || false; S = s; prontos(); }).catch(() => { D = false; desenhar(); });
  };
})();
