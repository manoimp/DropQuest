// Drop Builder → HUD: transforma a build do Path of Building (os conjuntos de árvore e de gemas, como o PoB guarda) no
// formato das builds do HUD ("atos": gemas e passivas por ato, e as fases de endgame).
// Título do conjunto no PoB → onde entra: "Act 1".."Act 6" = aba do ato (troca sozinha na campanha) · "Interlude" =
// Interlúdio · qualquer outro título = uma fase (Early, Mid, Endgame...). Conjunto de árvore e de gemas com o mesmo
// título andam juntos. Build com um conjunto só vira uma fase única, já escolhida nas Configurações da build.
// Puro (sem Electron): testado em scripts/check.js.

// "Act 2", "Ato 2", "A2" → a2 · "Interlude" → interludio · resto → null (fase)
function atoDoTitulo(t) {
  const s = String(t || '').trim();
  const m = /^(?:act|ato)\s*(\d)\b/i.exec(s) || /^a(\d)$/i.exec(s);
  if (m && +m[1] >= 1 && +m[1] <= 6) return 'a' + m[1];
  if (/^interl[uú]d/i.test(s)) return 'interludio';
  return null;
}
const chaveTitulo = t => String(t || '').trim().toLowerCase();

// h = o que a ponte.lua devolve em dq_paraHud · arvore = data/arvore.json · gemas = data/gemas.json (id → { n, i })
function converter(h, { nome, arvore, gemas, codigo, versao }) {
  const idDoHash = new Map(Object.entries(arvore.ids || {}).map(([id, hash]) => [String(hash), id]));
  const gemaPorNome = new Map();
  for (const [id, g] of Object.entries(gemas || {})) if (g && g.n && !gemaPorNome.has(g.n)) gemaPorNome.set(g.n, { id, icone: /^Art\//.test(g.i || '') ? g.i : '' });
  const gema = n => { const g = gemaPorNome.get(n) || {}; return { id: g.id || n, nome: n, icone: g.icone || '' }; };
  // grupos de gemas do PoB → grupos do HUD (habilidade + suportes); grupos de item (habilidade da arma) ficam de fora
  const grupos = lista => (lista || []).filter(g => !g.fonte && g.ativo !== false).map(g => {
    const ativas = g.gemas.filter(x => !x.suporte && x.ativa !== false), sup = g.gemas.filter(x => x.suporte && x.ativa !== false);
    if (!ativas.length) return null;
    return { ...gema(ativas[0].nome), nivel: ativas[0].nivel || null, suportes: sup.map(x => gema(x.nome)) };
  }).filter(Boolean);
  const passivas = nos => (nos || []).map(([hash, set, at]) => at ? [idDoHash.get(String(hash)), +set || 0, at] : [idDoHash.get(String(hash)), +set || 0]).filter(([id]) => id);

  // junta árvore e gemas pelo título; sem par, cada um entra sozinho
  const titulos = [];
  for (const x of [...(h.arvores || []), ...(h.conjuntos || [])]) { const k = chaveTitulo(x.titulo); if (!titulos.includes(k)) titulos.push(k); }
  const build = { formato: 'atos', id: '', nome: nome || 'Build do Drop Builder', autor: 'Drop Builder', link: '', classe: h.classe || '', ascendencia: h.ascendencia && h.ascendencia !== 'None' ? h.ascendencia : '',
    atos: {}, arvore: {}, endgame: [], origem: 'dropbuilder', pob: codigo || '',
    // joias encaixadas na árvore (cartão completo: nome, base, raridade, modificadores, raio e o nó): a árvore da build
    // mostra cada uma no encaixe certo, igual ao Drop Builder
    joias: (h.joias || []).filter(j => j && j.no), fonte: 'Criada no Drop Builder · Path of Building PoE2 ' + (versao || h.pob || '') };
  const mapa = [];
  // com um conjunto só de cada (o caso mais comum: a build de endgame), os dois andam juntos mesmo sem título igual
  const unico = (h.arvores || []).length <= 1 && (h.conjuntos || []).length <= 1;
  for (const k of unico ? [''] : titulos) {
    const arv = unico ? (h.arvores || [])[0] : (h.arvores || []).find(x => chaveTitulo(x.titulo) === k);
    const cj = unico ? (h.conjuntos || [])[0] : (h.conjuntos || []).find(x => chaveTitulo(x.titulo) === k);
    const titulo = (arv && arv.titulo) || (cj && cj.titulo) || '';
    const ato = atoDoTitulo(titulo), g = grupos(cj && cj.grupos), p = passivas(arv && arv.nos);
    if (ato && !build.atos[ato]) { build.atos[ato] = g; build.arvore[ato] = p; mapa.push({ titulo, para: ato, passivas: p.length, grupos: g.length }); }
    else { const t = titulo || (unico ? 'Drop Builder' : 'Fase ' + (build.endgame.length + 1)); build.endgame.push({ titulo: t, grupos: g, passivas: p }); mapa.push({ titulo: titulo || t, para: 'eg' + (build.endgame.length - 1), fase: t, passivas: p.length, grupos: g.length }); }
  }
  build.id = 'dropbuilder-' + build.nome.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  // sem nenhum ato: a primeira fase já fica escolhida para o HUD mostrar algo
  const faseInicial = Object.keys(build.atos).length ? null : (build.endgame.length ? 'eg0' : null);
  const total = { habilidades: 0, suportes: 0 };
  for (const gs of [...Object.values(build.atos), ...build.endgame.map(e => e.grupos)]) for (const g of gs) { total.habilidades++; total.suportes += g.suportes.length; }
  return { build, mapa, faseInicial, total };
}

module.exports = { converter, atoDoTitulo };
