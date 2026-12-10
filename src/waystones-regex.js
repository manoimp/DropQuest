// Drop Atlas › Waystones: o regex para colar na busca do jogo (baú, Map Device). Puro: roda na tela e no scripts/check.js.
//
// A busca do jogo não diferencia maiúsculas, junta grupos entre aspas com E, e dentro das aspas "a|b" é OU; "!a|b"
// esconde o que tiver a OU b. O texto inteiro da busca tem limite de caracteres (LIMITE).
//
// Cada modificador vira o MENOR pedaço do texto dele que não aparece em nenhum outro texto que pode estar no mesmo
// tipo de item: as outras linhas de todos os mods (inclusive os bônus "+15% de quantidade de Pedras-guia…" que todo mod
// traz) e as propriedades do item (RUIDO). Números, %, + e sinais ficam de fora: eles mudam de tier para tier.
// O pedaço é procurado só na 1ª linha do mod (a que identifica o mod); as outras linhas são bônus repetidos.
(function (raiz) {
  'use strict';
  const LIMITE = 250;
  // propriedades que aparecem em toda Waystone/Tábua (não podem ser confundidas com um mod)
  const RUIDO = {
    en: ['Waystone Tier', 'Revives Available', 'Monster Pack Size', 'Magic Monsters', 'Rare Monsters', 'Item Rarity', 'Item Quantity', 'Waystone Drop Chance', 'Precursor Tablet', 'Uses Remaining', 'Item Level', 'Corrupted', 'Waystone', 'Rarity: Rare', 'Rarity: Magic', 'Rarity: Normal'],
    pt: ['Tier da Pedra-guia', 'Ressurreições Disponíveis', 'Tamanho do Grupo de Monstros', 'Monstros Mágicos', 'Monstros Raros', 'Raridade de Itens', 'Quantidade de Itens', 'Chance de Drop de Pedra-guia', 'Chance de Pedra-guia', 'Tábua Precursora', 'Usos Restantes', 'Nível do Item', 'Corrompido', 'Pedra-guia', 'Raridade: Raro', 'Raridade: Mágico', 'Raridade: Normal']
  };
  const norm = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  // partes do texto sem números nem sinais (o que pode virar pedaço)
  const trechos = s => norm(s).replace(/\([^)]*\)/g, ' ').split(/[^a-zà-öø-ÿ' -]+/i).map(x => x.trim()).filter(x => x.length >= 3);
  const especiais = /[.*+?^${}()|[\]\\"!]/g;

  // menor pedaço único de "alvo" dentro do corpus (lista de textos normalizados que NÃO podem conter o pedaço).
  // Regras, da mais segura para a menos (pedaço que corta a palavra seguinte, como "com f", pode bater no nome
  // aleatório de uma Waystone rara):
  //   1. começo de UMA palavra, sem espaço, 4+ letras ("fraq" de "fraqueza")
  //   2. palavras inteiras, a primeira com 3+ letras ("tamanho dos")
  //   3. começa em qualquer palavra e termina onde precisar
  //   4. atravessa o número ("contém .+ essên")
  function pedacoUnico(alvo, corpus) {
    const partes = trechos(alvo);
    const livre = p => !corpus.some(c => c.includes(p));
    for (const regra of [1, 2, 3]) {
      for (let n = 4; n <= 40; n++) {
        let achou = null;
        for (const pt of partes) {
          for (let i = 0; i + n <= pt.length && !achou; i++) {
            if (i > 0 && pt[i - 1] !== ' ') continue;
            const p = pt.slice(i, i + n), fimPalavra = i + n === pt.length || pt[i + n] === ' ';
            if (p !== p.trim() || p.includes('  ')) continue;
            if (regra === 1 && p.includes(' ')) continue;
            if (regra === 2 && (!fimPalavra || (p.split(' ')[0] || '').length < 3)) continue;
            if (livre(p)) achou = p;
          }
          if (achou) break;
        }
        if (achou) return achou;
      }
    }
    // atravessando o número: "mapa contém 1 essências" → "contém .+ essên" (o .+ cobre qualquer número do tier)
    const t = norm(alvo).replace(/\([^)]*\)|[+-]?\d+(?:[.,]\d+)?%?/g, '#').replace(/[^a-zà-öø-ÿ#' -]+/gi, ' ').replace(/\s+/g, ' ').trim();
    const comoRe = p => new RegExp(p.split('#').map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.+'));
    for (let n = 6; n <= 48; n++) {
      for (let i = 0; i + n <= t.length; i++) {
        if (i > 0 && t[i - 1] !== ' ') continue;
        const p = t.slice(i, i + n);
        if (!p.includes('#') || p !== p.trim() || p.startsWith('#') || p.endsWith('#')) continue;
        const re = comoRe(p);
        if (!corpus.some(c => re.test(c))) return p.replace(/#/g, '.+');
      }
    }
    return null;   // não há pedaço único
  }
  // o texto sem números e sem plural: mods iguais que só mudam o tier ("1 essência" / "(1–2) essências") são o mesmo
  const semNum = s => trechos(s).join(' ').replace(/\s+/g, ' ').replace(/s\b/g, '');

  // mods: [{ en: [...], pt: [...] }]; lg: 'pt' | 'en'; quais: chaves (en.join(' | ')) dos mods escolhidos
  function pedacos(mods, lg, quais) {
    const linhas = m => (lg === 'pt' && m.pt && m.pt.length ? m.pt : m.en) || [];
    const chave = m => (m.en || []).join(' | ');
    const ruido = (RUIDO[lg] || RUIDO.en).map(norm);
    return quais.map(k => {
      const m = mods.find(x => chave(x) === k);
      if (!m) return { k, texto: k, pedaco: null };
      const l0 = linhas(m)[0] || '';
      // corpus: todas as linhas de todos os OUTROS mods, os bônus deste mod que não são a 1ª linha não atrapalham
      const igual = semNum(l0);
      const corpus = mods.filter(x => x !== m).flatMap(x => linhas(x)).filter(l => semNum(l) !== igual).map(norm).concat(ruido);
      const p = pedacoUnico(l0, corpus);
      // o texto inteiro do mod está dentro de outro mod (ex.: "1 extra packs…" e "chance for an extra packs…"):
      // vai o trecho mais longo dele, marcado como aproximado (pode acender também o mod parecido)
      return p ? { k, texto: l0, pedaco: p } : { k, texto: l0, pedaco: pedacoLivre(l0), aprox: true };
    });
  }
  // texto livre escrito pelo jogador (roll personalizado): o maior trecho sem números, sem caracteres de regex
  function pedacoLivre(t) {
    const p = trechos(t).sort((a, b) => b.length - a.length)[0] || '';
    return p.replace(especiais, '').slice(0, 24).trim() || null;
  }

  // monta os grupos: [{ tipo: 'evitar'|'quero'|'todos', pedacos: [...] }] → texto da busca
  function montar(grupos) {
    const partes = [];
    for (const g of grupos) {
      const ps = [...new Set(g.pedacos.filter(Boolean))]; if (!ps.length) continue;
      if (g.tipo === 'evitar') partes.push({ tipo: 'evitar', txt: '"!' + ps.join('|') + '"' });
      else if (g.tipo === 'todos') for (const p of ps) partes.push({ tipo: 'quero', txt: '"' + p + '"' });
      else partes.push({ tipo: 'quero', txt: '"' + ps.join('|') + '"' });
    }
    const texto = partes.map(p => p.txt).join(' ');
    return { partes, texto, tamanho: texto.length, limite: LIMITE, passou: texto.length > LIMITE };
  }

  // Link do trade oficial com os filtros prontos (?q=): o site abre a busca no navegador, o app não pesquisa nada.
  // v: a variante; D: data/waystones.json com D.trade = { mods, tabuas } (filtro do trade de cada mod); liga: id da liga
  function linksTrade(v, D, liga) {
    const T = D.trade || { mods: {}, tabuas: {} }, falta = [];
    const ids = (ks, mapa) => ks.map(k => { const id = mapa[k]; if (!id) falta.push(k); return id; }).filter(Boolean).map(id => ({ id }));
    const url = q => 'https://www.pathofexile.com/trade2/search/poe2/' + encodeURIComponent(liga || 'Standard') + '?q=' + encodeURIComponent(JSON.stringify(q));
    // Waystones: tier exato, rolls desejados (pelo menos 1 ou todos) e rolls para evitar (nenhum)
    const quero = ids(v.rolls || [], T.mods), evito = ids(v.rollsEvitar || [], T.mods);
    (v.custom || []).forEach(c => falta.push(c));
    let way = null;
    if (quero.length || evito.length || v.tier) {
      const stats = [];
      if (quero.length) stats.push(v.rxTodos ? { type: 'and', filters: quero } : { type: 'count', value: { min: 1 }, filters: quero });
      if (evito.length) stats.push({ type: 'not', filters: evito });
      const filters = { type_filters: { filters: { category: { option: 'map.waystone' } } } };
      if (v.tier) filters.map_filters = { filters: { map_tier: { min: v.tier, max: v.tier } } };
      way = url({ query: { status: { option: 'online' }, stats: stats.length ? stats : [{ type: 'and', filters: [] }], filters }, sort: { price: 'asc' } });
    }
    // Tábuas: o tipo (quando é um só), os mods obrigatórios (todos) e os mods para evitar (nenhum)
    const obrig = ids(v.tabObrig || [], T.tabuas), evitT = ids(v.tabEvitar || [], T.tabuas);
    const tipos = [...new Set((v.slots || []).filter(Boolean))].map(id => ((D.tabuas || {}).tipos || []).find(x => x.id === id)).filter(Boolean);
    let tab = null;
    if (obrig.length || evitT.length || tipos.length) {
      const stats = [];
      if (obrig.length) stats.push({ type: 'and', filters: obrig });
      if (evitT.length) stats.push({ type: 'not', filters: evitT });
      const q = { query: { status: { option: 'online' }, stats: stats.length ? stats : [{ type: 'and', filters: [] }], filters: { type_filters: { filters: { category: { option: 'map.tablet' } } } } }, sort: { price: 'asc' } };
      if (tipos.length === 1) q.query.type = tipos[0].en;
      tab = url(q);
    }
    return { way, tab, falta, variosTipos: tipos.length > 1 };
  }

  const api = { LIMITE, RUIDO, pedacoUnico, pedacos, pedacoLivre, montar, norm, linksTrade };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.WaystonesRegex = api;
})(typeof window !== 'undefined' ? window : globalThis);
