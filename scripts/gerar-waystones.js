// Gera data/waystones.json para a aba "Waystones" do Drop Atlas: mods de Waystone e de Tábua (EN e PT-BR),
// tipos de Tábua, mapas do endgame com os biomas de cada um e os conteúdos de área. Fonte: poe2db.tw (páginas
// públicas, uma por vez, com pausa). Rodar à mão quando sair patch: node scripts/gerar-waystones.js
const fs = require('fs');
const path = require('path');

const SITE = 'https://poe2db.tw/';
const PAUSA = 1500;
const espera = ms => new Promise(r => setTimeout(r, ms));
async function pegar(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'DropQuest-gerador (uso unico, desenvolvimento)' } });
  if (!r.ok) throw new Error(url + ': ' + r.status);
  return r.text();
}
const ent = s => s.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;?/g, ' ').replace(/[ㅤ​ ]/g, ' ');   // o site usa um caractere invisível (ㅤ) para recuar linhas
const limpa = s => ent(s.replace(/<span class="ndash">[^<]*<\/span>/g, '–').replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '')).split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
// "(5–9)% of Damage" → "#% of Damage"; números soltos também viram #
const molde = l => l.replace(/\(\s*-?[\d.]+\s*–\s*-?[\d.]+\s*\)|-?\d+(?:\.\d+)?/g, '#');
const faixa = ls => ls.map(l => [...l.matchAll(/\(\s*(-?[\d.]+)\s*–\s*(-?[\d.]+)\s*\)|(-?\d+(?:\.\d+)?)/g)].map(m => m[3] != null ? [+m[3], +m[3]] : [+m[1], +m[2]]));

// seção (aba) de uma página do poe2db: do id até a próxima aba
function secao(html, id) {
  const i = html.indexOf('id="' + id + '"'); if (i < 0) return '';
  const j = html.indexOf('class="tab-pane', html.indexOf('>', i) + 1);
  return html.slice(i, j < 0 ? undefined : j);
}
// linhas de tabela (nível, prefixo/sufixo, texto) de uma seção
function linhasMods(sec) {
  const out = []; let ix = -1;
  for (const m of sec.matchAll(/<tr><td>(\d+)<\/td><td>([^<]*)<\/td><td>([\s\S]*?)<\/td><\/tr>/g)) {
    ix++;   // posição na tabela: a página em PT traz as linhas na mesma ordem da página em EN
    // fora: as linhas internas do jogo ("map ground effect radius [20]"), que não aparecem no item; e um "|" perdido do site
    const linhas = limpa(m[3]).filter(l => !/^[a-z][a-z0-9 _+%-]*\[[^\]]*\]$/.test(l)).map(l => l.replace(/ \|(?=\S)/g, ' ')); if (!linhas.length) continue;
    out.push({ ix, nivel: +m[1], tipo: /suf/i.test(m[2]) ? 'suffix' : 'prefix', linhas });
  }
  return out;
}
// junta os tiers de um mesmo mod (mesmo texto com # no lugar dos números) e guarda a faixa total de cada número.
// A tradução: a linha de mesma posição na página em PT, conferida pelos números; se não bater (a página de Waystones
// em PT tem outra ordem), a ÚNICA linha PT com o mesmo prefixo/sufixo, nível e números. Com dúvida, fica sem PT aqui.
function agrupar(en, pt) {
  const mapa = new Map(), usados = new Set();
  const nums = r => r.linhas.join(' ').match(/\d+(?:\.\d+)?/g)?.map(Number).sort((a, b) => a - b).join(',') || '';
  const somar = (alvo, ls) => faixa(ls).forEach((l, a) => l.forEach((f, b) => { const g0 = alvo[a] && alvo[a][b]; if (g0) { g0[0] = Math.min(g0[0], f[0]); g0[1] = Math.max(g0[1], f[1]); } }));
  // 1ª passada: só pela posição; 2ª: as que sobraram, pela única linha PT livre com os mesmos números
  const bate = (r, x) => x && !usados.has(x) && x.tipo === r.tipo && x.linhas.length === r.linhas.length && nums(x) === nums(r);
  const par = en.map(r => { const c = pt.find(x => x.ix === r.ix); if (bate(r, c)) { usados.add(c); return c; } return null; });
  en.forEach((r, i) => { if (par[i]) return; const cand = pt.filter(x => bate(r, x) && x.nivel === r.nivel); if (cand.length === 1) { par[i] = cand[0]; usados.add(cand[0]); } });
  en.forEach((r, i) => {
    const chave = r.tipo + '|' + r.linhas.map(molde).join('\n'), p = par[i];
    let g = mapa.get(chave);
    if (!g) { g = { tipo: r.tipo, en: r.linhas.map(molde), faixas: faixa(r.linhas), pt: null, faixasPt: null, tiers: 0, nivel: r.nivel }; mapa.set(chave, g); }
    if (p && !g.pt) { g.pt = p.linhas.map(molde); g.faixasPt = faixa(p.linhas); }
    else if (p && g.pt && p.linhas.map(molde).join('\n') === g.pt.join('\n')) somar(g.faixasPt, p.linhas);
    g.tiers++; g.nivel = Math.min(g.nivel, r.nivel);
    somar(g.faixas, r.linhas);
  });
  // texto final: cada # vira a faixa total "(5–24)" ou o número fixo
  const pronto = (ls, fx) => ls.map((l, a) => { let b = 0; return l.replace(/#/g, () => { const f = fx[a] && fx[a][b++]; return !f ? '#' : f[0] === f[1] ? String(f[0]) : '(' + f[0] + '–' + f[1] + ')'; }); });
  return [...mapa.values()].map((g, i) => ({ id: (g.tipo === 'prefix' ? 'p' : 's') + i, tipo: g.tipo, nivel: g.nivel, tiers: g.tiers, en: pronto(g.en, g.faixas), pt: g.pt ? pronto(g.pt, g.faixasPt) : null }));
}
// mapas (nome, link e ícone) da aba EndGameMaps
function mapasDe(html) {
  return secao(html, 'EndGameMaps').split('<div class="col">').slice(1).map(c => {
    const a = /class="WorldAreas"[^>]*href="([^"]+)">([^<]+)<\/a>/.exec(c), ic = /AtlasIconContent\/([A-Za-z0-9_]+)\.webp/.exec(c);
    return a ? { link: a[1], nome: ent(a[2]).trim(), icone: ic ? ic[1] : '' } : null;
  });
}
// conteúdos de área (Breach, Ritual, Abyss…) da aba MapContent: nome, descrição, ícone
function conteudos(html, id) {
  return secao(html, id).split('<div class="col">').slice(1).map(c => {
    const ic = /src="https:\/\/cdn\.poe2db\.tw\/image\/([^"]+)\.webp"/.exec(c), corpo = /<div class="flex-grow-1 ms-2">([\s\S]*?)<\/div><\/div><\/div>/.exec(c);
    if (!corpo) return null;
    const nome = limpa(corpo[1].split('<div>')[0])[0], desc = limpa((corpo[1].split('<div>')[1] || ''))[0] || '';
    return nome ? { nome, desc, icone: ic ? ic[1] : '' } : null;
  });
}
// tipos de tábua (aba TabletItem): nome, efeito, ícone
function tabuas(html, id) {
  const s = secao(html, id), out = [];
  for (const m of s.matchAll(/<a[^>]*href="([^"]+)"[^>]*>([^<]*Tablet[^<]*|[^<]*Tábua[^<]*)<\/a>/g)) if (/_/.test(m[1]) && !out.some(x => x.link === m[1])) out.push({ link: m[1], nome: ent(m[2]).trim() });
  const icones = [...s.matchAll(/PrecursorTablets\/([A-Za-z0-9_]+)\.webp/g)].map(m => m[1]);
  return { lista: out, icones };
}

// ---------- tradução: poe2db → POE2WAY → tradução forçada ----------
// TRADUÇÃO FORÇADA: só para as linhas que não existem em PT-BR em nenhuma das duas fontes. Escrita no padrão de texto
// do jogo em português (# = o número da linha em inglês). Quando o jogo/site trouxer a oficial, ela passa na frente.
const FORCADA = {
  'Rare Monsters in Map have a # Surpassing chance to have an additional Modifier': 'Monstros raros no mapa têm # de chance superior de ter 1 modificador adicional',
  '# increased number of Rare Expedition Monsters in Map': 'Quantidade de monstros raros da Expedição no mapa aumentada em #',
  // o POE2WAY traduz sem o número ('uma chance de envenenar'): a forçada mostra a faixa
  'Monsters have # chance to Poison on Hit': 'Monstros têm # de chance de envenenar ao atingir'
};
// chave de comparação: números (e o sinal +) viram #
const chaveLinha = l => l.replace(/\+?(\(\s*-?[\d.]+\s*–\s*-?[\d.]+\s*\)|-?\d+(?:\.\d+)?)%?/g, '#').replace(/\s+/g, ' ').trim();
const numerosDe = l => [...l.matchAll(/\(\s*-?[\d.]+\s*–\s*-?[\d.]+\s*\)|-?\d+(?:\.\d+)?/g)].map(m => m[0]);
// texto PT com os números da linha em inglês (o site às vezes mostra o valor de outro tier)
function comNumeros(pt, en) {
  const ns = numerosDe(en); let i = 0;
  if (!/#/.test(pt)) return pt.replace(/\(\s*-?[\d.]+\s*–\s*-?[\d.]+\s*\)|-?\d+(?:\.\d+)?/g, m => ns[i] != null ? ns[i++] : m);
  return pt.replace(/#/g, () => ns[i] != null ? ns[i++] + (/%/.test(en) ? '%' : '') : '#');
}
// pareia as linhas EN e PT de um rótulo pelos números (as duas listas nem sempre vêm na mesma ordem)
function parear(en, pt) {
  if (en.length !== pt.length) return [];
  if (en.length === 1) return [[en[0], pt[0]]];
  const sig = l => numerosDe(l).map(n => n.replace(/[()s]/g, '')).join(',');
  const out = [];
  en.forEach(e => { const c = pt.filter(p => sig(p) === sig(e)); if (c.length === 1 && en.filter(x => sig(x) === sig(e)).length === 1) out.push([e, c[0]]); });
  // sobrou exatamente uma de cada lado (ex.: o PT omite o número, "uma chance de envenenar"): uma é a outra
  const se = en.filter(e => !out.some(o => o[0] === e)), sp = pt.filter(p => !out.some(o => o[1] === p));
  if (se.length === 1 && sp.length === 1) out.push([se[0], sp[0]]);
  return out;
}
// pares EN → PT-BR que o POE2WAY traz embutidos nas páginas de Waystones e Tábuas
function paresPoe2way(paginas) {
  const pares = {}, limpaW = s => s.replace(/\[[^\]|]*\|([^\]]*)\]/g, '$1').replace(/\[([^\]]*)\]/g, '$1').replace(/ㅤ/g, '').trim();
  const LISTA = '"(?:[^"\\\\]|\\\\.)*"(?:,"(?:[^"\\\\]|\\\\.)*")*', RE = new RegExp('"en":\\[(' + LISTA + ')\\][^{}]*?"pt-BR":\\[(' + LISTA + ')\\]', 'g');
  for (const p of paginas) for (const m of p.replace(/\\"/g, '"').matchAll(RE)) {
    try { const en = JSON.parse('[' + m[1] + ']').map(limpaW), pt = JSON.parse('[' + m[2] + ']').map(limpaW); parear(en, pt).forEach(([e, p]) => { const k = chaveLinha(e); if (!pares[k]) pares[k] = p; }); } catch {}
  }
  return pares;
}
// completa o PT que faltou: cada linha pela mesma linha já traduzida em outro mod (ex.: "+15% de quantidade de
// Pedras-guia…"), depois pelo POE2WAY e, sem nenhum dos dois, pela tradução forçada
function completar(lista, pares) {
  const forc = Object.fromEntries(Object.entries(FORCADA).map(([e, p]) => [chaveLinha(e), p]));
  const casa = {};
  for (const m of lista) if (m.pt && m.pt.length === m.en.length) m.en.forEach((l, i) => { const k = chaveLinha(l); if (!casa[k] && numerosDe(l).length === numerosDe(m.pt[i]).length) casa[k] = m.pt[i]; });
  let w = 0, f = 0;
  for (const m of lista) {
    if (m.pt) continue;
    const pt = m.en.map(l => { const k = chaveLinha(l); if (casa[k]) return comNumeros(casa[k], l); if (pares[k] && !(forc[k] && numerosDe(pares[k]).length < numerosDe(l).length)) { w++; return comNumeros(pares[k], l); } if (forc[k]) { f++; return comNumeros(forc[k], l); } return null; });
    if (pt.every(Boolean)) m.pt = pt;
  }
  return [w, f];
}

(async () => {
  console.log('Waystones…');
  const wEn = await pegar(SITE + 'us/Waystones'); await espera(PAUSA);
  const wPt = await pegar(SITE + 'pt/Waystones'); await espera(PAUSA);
  const tEn = await pegar(SITE + 'us/Tablet'); await espera(PAUSA);
  const tPt = await pegar(SITE + 'pt/Tablet'); await espera(PAUSA);
  const idPt = (html, padrao) => (new RegExp('id="(' + padrao + ')"').exec(html) || [])[1];

  const mods = agrupar(linhasMods(secao(wEn, 'WaystonesMods')), linhasMods(secao(wPt, idPt(wPt, '[^"]*Mods') === 'DesecratedWaystoneMods' ? 'Pedras-guiaMods' : 'Pedras-guiaMods')));
  const tabMods = agrupar(linhasMods(secao(tEn, 'PrecursorTowersMods')), linhasMods(secao(tPt, idPt(tPt, '[^"]*Towers?Mods|[^"]*Torres[^"]*') || 'PrecursorTowersMods')));
  // o que o poe2db não traduziu: POE2WAY e, por último, a tradução forçada
  let pw = {};
  try { pw = paresPoe2way([await pegar('https://www.poe2way.com/db/waystones/pt-BR'), await pegar('https://www.poe2way.com/db/tablets/pt-BR')]); } catch (e) { console.log('  POE2WAY fora do ar:', e.message); }
  const [w, f] = completar([...mods, ...tabMods], pw);
  console.log('  tradução: ' + w + ' linhas pelo POE2WAY, ' + f + ' forçadas; sem PT: ' + [...mods, ...tabMods].filter(m => !m.pt).map(m => m.en[0]).join(' | '));

  // tipos de tábua em EN e PT (mesma ordem)
  const tbEn = tabuas(tEn, 'TabletItem'), tbPt = tabuas(tPt, idPt(tPt, '[^"]*Item') || 'TabletItem');
  const tipos = tbEn.lista.map((t, i) => ({ id: t.link.replace(/^\/?(us\/)?/, ''), en: t.nome, pt: (tbPt.lista[i] || {}).nome || t.nome, icone: tbEn.icones[i] ? 'Art/2DItems/Currency/PrecursorTablets/' + tbEn.icones[i] : '' }));

  // conteúdos de área
  const cEn = conteudos(wEn, 'MapContent'), cPt = conteudos(wPt, idPt(wPt, 'Conte[^"]*Mapa') || 'MapContent');
  // nomes que o site traz com defeito em PT (uma letra virou "|")
  const NOME_FORCADO = { 'Zealous Reverence': 'Reverência Zelosa' };
  const area = cEn.map((c, i) => c && { en: c.nome, pt: NOME_FORCADO[c.nome] || ((cPt[i] || {}).nome || c.nome).replace(/ \|(?=\S)/g, ' '), descEn: c.desc, descPt: (cPt[i] || {}).desc || c.desc, icone: c.icone }).filter(a => a && !/Hideout|Merchant|Unique Map|Map Area Modified/.test(a.en));

  // mapas: só os mapas comuns do Atlas (com bioma na página do mapa)
  const mEn = mapasDe(wEn), mPt = mapasDe(wPt);
  const vistos = new Set(), mapas = [], biomas = new Set();
  for (let i = 0; i < mEn.length; i++) {
    const m = mEn[i]; if (!m || m.icone || vistos.has(m.link) || /Hideout|DNT|Campsite|Moment of Zen|Precursor Tower/i.test(m.nome)) continue;
    vistos.add(m.link);
    try {
      // página guardada na pasta temporária: rodar de novo não baixa tudo outra vez
      const cache = path.join(require('os').tmpdir(), 'dq-mapa-' + m.link.replace(/[^\w-]/g, '_') + '.html');
      let h; if (fs.existsSync(cache)) h = fs.readFileSync(cache, 'utf8'); else { h = await pegar(SITE + 'us/' + m.link); fs.writeFileSync(cache, h); await espera(PAUSA); }
      const t = ent(h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
      const id = (/Id:\s*(\S+)/.exec(t) || [])[1] || '', bi = (/Biomes:\s*([^:]+?)\s+(?:Act|Area Level|Boss|Tags)\b/.exec(t) || [])[1];
      const nivel = +((/Area Level:\s*(\d+)/.exec(t) || [])[1] || 0);
      if (!/^Map/.test(id) || /Unique|Hideout/i.test(id) || !bi) { console.log('  fora:', m.nome, id); continue; }
      const lista = bi.split(',').map(s => s.trim()).filter(Boolean);
      lista.forEach(b => biomas.add(b));
      mapas.push({ id, en: m.nome, pt: (mPt[i] || {}).nome || m.nome, biomas: lista, nivel });
      console.log('  ', m.nome, '·', lista.join(', '));
    } catch (e) { console.log('  erro:', m.nome, e.message); }
  }
  mapas.sort((a, b) => a.en.localeCompare(b.en));
  const saida = { fonte: 'poe2db.tw (Waystones, Tablet, páginas dos mapas) · POE2WAY (PT-BR que faltou) · tradução forçada do DropQuest', gerado: new Date().toISOString().slice(0, 10), mods, tabuas: { tipos, mods: tabMods }, mapas, biomas: [...biomas].sort(), area };
  fs.writeFileSync(path.join(__dirname, '..', 'data', 'waystones.json'), JSON.stringify(saida));
  console.log('ok:', mods.length, 'mods ·', tipos.length, 'tábuas ·', tabMods.length, 'mods de tábua ·', mapas.length, 'mapas ·', biomas.size, 'biomas ·', area.length, 'conteúdos');
})().catch(e => { console.error(e); process.exit(1); });
