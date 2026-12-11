// Atualizador de dados: puxa a campanha do POE2WAY e áreas, monstros e chefes do poe2db.
// Só lê páginas públicas, uma de cada vez e com intervalo. Grava numa pasta nova e só troca
// os dados quando tudo chegou completo; se algo falhar, os dados antigos continuam valendo.
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

// identificação enviada aos sites: só o nome e a versão do app (nada do jogador)
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) DropQuest/' + require('../package.json').version + ' (github.com/manoimp/DropQuest)';
const POE2WAY = 'https://www.poe2way.com/act-guide/1';
const POE2DB = 'https://poe2db.tw/us/';
const PAUSA_MS = 1200;
const espera = ms => new Promise(r => setTimeout(r, ms));

async function baixarBytes(url) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 25000);
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: ctl.signal });
    if (!r.ok) throw new Error(`${r.status} em ${url}`);
    return Buffer.from(await r.arrayBuffer());
  } finally { clearTimeout(t); }
}

async function baixar(url) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 25000);
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'en' }, signal: ctl.signal });
    if (!r.ok) throw new Error(`${r.status} em ${url}`);
    return await r.text();
  } finally { clearTimeout(t); }
}

// lê um valor JSON que começa em s[i] (objeto ou lista), respeitando textos entre aspas
function jsonEm(s, i) {
  let prof = 0, str = false, esc = false;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (str) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') str = false; continue; }
    if (c === '"') str = true;
    else if (c === '[' || c === '{') prof++;
    else if (c === ']' || c === '}') { prof--; if (prof === 0) return JSON.parse(s.slice(i, j + 1)); }
  }
  throw new Error('JSON incompleto');
}

// ---------------- POE2WAY: atos e passos ----------------
function atosDoPoe2way(html) {
  const partes = [];
  const re = /self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g;
  let m;
  while ((m = re.exec(html))) { try { partes.push(JSON.parse('"' + m[1] + '"')); } catch {} }
  const tudo = partes.join('');
  const k = tudo.indexOf('"initialActs":');
  if (k < 0) throw new Error('POE2WAY mudou o formato da página (initialActs não encontrado)');
  return jsonEm(tudo, k + '"initialActs":'.length);
}

const separar = s => String(s || '').split(/\s*▶\s*|\n+/).map(x => x.trim()).filter(Boolean);
const limpar = s => String(s || '').replace(/\{[@#][\w-]+\.([^}]*)\}/g, '$1');
// nomes marcados como chefe no guia; frases (dicas em vermelho, ex.: "(0.5.0) Siga o rio...") ficam de fora
const chefesDe = s => [...String(s || '').matchAll(/\{(?:#[\w-]+|@red)\.([^}]*)\}/g)].map(m => m[1].trim())
  .filter(n => n && !n.startsWith('(') && n.split(/\s+/).length <= 6);

function montarCampanha(atosWay) {
  // os interlúdios saíram do jogo: trecho "Interlude" que ainda venha do POE2WAY fica de fora
  const atos = [...atosWay].filter(a => !/Interlude/i.test(a.title_en || '')).sort((a, b) => a.act_number - b.act_number).map((a, iAto) => {
    const n = a.act_number;
    const trA = (a.translations || {})['pt-BR'] || {};
    const inter = /Interlude:\s*([^)]+)/.exec(a.title_en || ''), interPt = /Interl[úu]dio:\s*([^)]+)/.exec(trA.title || '');
    const passos = [...(a.chapters || [])].sort((x, y) => x.display_order - y.display_order).map(c => {
      const tr = (c.translations || {})['pt-BR'] || {};
      const etapasEn = separar(c.purpose_en), etapasPt = separar(tr.purpose || c.purpose_en);
      const notasEn = separar(c.notes_en).map(x => x.replace(/^\((Tip|Optional)\)\s*/i, (_, k) => k.toLowerCase() === 'optional' ? 'Optional: ' : ''));
      const notasPt = separar(tr.notes || '').map(x => x.replace(/^\((Dica|Opcional)\)\s*/i, (_, k) => k.toLowerCase() === 'opcional' ? 'Opcional: ' : ''));
      const layouts = (c.layout_images || []).filter(l => l.theme === 'dark').sort((x, y) => (x.locale === 'en' ? -1 : 1) - (y.locale === 'en' ? -1 : 1)).map(l => l.image_url).slice(0, 1);
      return {
        en: c.title_en, pt: tr.title || c.title_en,
        texto: limpar(etapasPt.join(' ▶ ')), texto_en: limpar(etapasEn.join(' ▶ ')),
        etapas: etapasPt, etapas_en: etapasEn,
        premio: limpar(tr.rewards || ''), premio_en: limpar(c.rewards_en || ''),
        notas: notasPt, notas_en: notasEn,
        chefe: [...new Set(chefesDe(c.purpose_en))].join(' · '),
        layouts, way_id: c.id
      };
    });
    return {
      id: 'a' + (iAto + 1), num: n,   // só atos (sem interlúdio): Ato 1, 2, 3...
      rotulo: inter ? `Interlúdio · ${(interPt ? interPt[1] : inter[1]).trim()}` : (trA.title || a.title_en).replace('Act', 'Ato'),
      rotulo_en: inter ? `Interlude · ${inter[1].trim()}` : a.title_en,
      atualizado: a.updated_at, passos
    };
  });
  if (atos.length < 4 || atos.some(a => a.passos.length < 3)) throw new Error('POE2WAY veio incompleto; os dados antigos foram mantidos');
  return atos;
}

// ---------------- poe2db: área, monstros e chefes ----------------
const urlDb = nome => POE2DB + encodeURIComponent(nome.replace(/ /g, '_')).replace(/%27/g, "'");
const semTag = s => s.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim();
const num = s => { const v = parseFloat(String(s).replace(/,/g, '')); return Number.isFinite(v) ? v : null; };

function lerArea(html) {
  const prop = nome => { const m = new RegExp(`${nome}:\\s*<span class='colourDefault'>([\\s\\S]*?)</span></div>`).exec(html); return m ? m[1] : ''; };
  const id = semTag(prop('Id'));
  if (!id) return null;
  const chefes = [...prop('Boss Fights').matchAll(/>([^<]+)<\/a>/g)].map(m => semTag(m[1]));
  const monstros = new Map();
  for (const linha of html.split('<tr>')) {
    const m = /^<td>\d+<td><a ([^>]*)href="\/us\/([^"]+)">([^<]+)<\/a>/.exec(linha);
    if (!m) continue;
    const cel = linha.split('<td>').slice(1).map(semTag);
    if (cel.length < 13) continue;
    const nome = semTag(m[3]);
    if (monstros.has(nome)) continue;
    const r = cel.slice(-4).map(num);
    monstros.set(nome, { nome, unico: /UniqueItem/.test(m[1]), vida: num(cel[5]), res: { fogo: r[0], gelo: r[1], raio: r[2], caos: r[3] } });
  }
  return { id, nivel: num(semTag(prop('Area Level'))), chefes, monstros: [...monstros.values()] };
}

const ELEM = { Fire: 'fogo', Cold: 'gelo', Lightning: 'raio', Chaos: 'caos', Physical: 'fisico' };
function lerChefe(html) {
  const fraco = [], forte = [];
  for (const m of html.matchAll(/IconEnemyResistance(Fire|Cold|Lightning|Chaos)(Weak|Strong)/g)) {
    const e = ELEM[m[1]];
    if (m[2] === 'Weak' && !fraco.includes(e)) fraco.push(e);
    if (m[2] === 'Strong' && !forte.includes(e)) forte.push(e);
  }
  const conta = {};
  const texto = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  for (const m of texto.matchAll(/Deals [\d.,]+ to [\d.,]+ (Physical|Fire|Cold|Lightning|Chaos) Damage/g)) conta[ELEM[m[1]]] = (conta[ELEM[m[1]]] || 0) + 1;
  const dano = Object.entries(conta).sort((a, b) => b[1] - a[1]).map(([k]) => k);
  const tipo = (/Category(\w+)\.webp/.exec(html) || [])[1] || '';
  return { fraco, forte, dano, tipo };
}

// ---------------- atualização completa ----------------
async function atualizar({ pasta, poe2db = true, anterior = {}, aviso = () => {}, processarMapa = null, versaoApp = '' }) {
  const novo = pasta + '.novo';
  fs.rmSync(novo, { recursive: true, force: true });
  fs.mkdirSync(novo, { recursive: true });

  aviso({ etapa: 'poe2way', feito: 0, total: 1 });
  const atos = montarCampanha(atosDoPoe2way(await baixar(POE2WAY)));
  const campanha = {
    versao: 'Liga 0.5', fonte: 'POE2WAY (poe2way.com/act-guide), atualizado pelo app', fonte_en: 'POE2WAY (poe2way.com/act-guide), updated by the app',
    cidades: anterior.cidades || [], atos
  };

  let areas = anterior.areas || {};
  let chefes = anterior.chefes || {};
  const erros = [];
  if (poe2db) {
    const nomes = [...new Set(atos.flatMap(a => a.passos.map(p => p.en)))];
    const total = nomes.length;
    areas = {}; const nomesChefes = new Set();
    for (let i = 0; i < nomes.length; i++) {
      aviso({ etapa: 'areas', feito: i, total, nome: nomes[i] });
      try {
        let a = null;
        try { a = lerArea(await baixar(urlDb(nomes[i]))); } catch {}
        // poe2db às vezes guarda a área sem o "The" (ex.: The Dreadnought)
        if (!a && /^The /.test(nomes[i])) { await espera(PAUSA_MS); try { a = lerArea(await baixar(urlDb(nomes[i].slice(4)))); } catch {} }
        if (a) { areas[nomes[i]] = a; a.chefes.forEach(c => nomesChefes.add(c)); } else erros.push(nomes[i]);
      } catch (e) { erros.push(nomes[i]); }
      await espera(PAUSA_MS);
    }
    chefes = {};
    const lista = [...nomesChefes];
    for (let i = 0; i < lista.length; i++) {
      aviso({ etapa: 'chefes', feito: i, total: lista.length, nome: lista[i] });
      try { chefes[lista[i]] = lerChefe(await baixar(urlDb(lista[i]))); } catch (e) { erros.push(lista[i]); }
      await espera(PAUSA_MS);
    }
    if (Object.keys(areas).length < nomes.length * 0.6) throw new Error('poe2db respondeu poucas áreas; os dados antigos foram mantidos');
    // chefe vindo do poe2db completa o do guia
    for (const a of atos) for (const p of a.passos) {
      const ar = areas[p.en]; if (!ar) continue;
      p.area_id = ar.id;
      if (ar.chefes.length) p.chefe = ar.chefes.join(' · ');
    }
  } else {
    for (const a of atos) for (const p of a.passos) { const ar = areas[p.en]; if (ar) { p.area_id = ar.id; if (ar.chefes.length) p.chefe = ar.chefes.join(' · '); } }
  }

  // mapas: baixa o cartão do POE2WAY, recorta e troca os marcadores pelos ícones do canal.
  // Mapa já feito antes (mesmo endereço) é reaproveitado da pasta atual.
  let mapasFeitos = 0;
  if (processarMapa) {
    fs.mkdirSync(path.join(novo, 'mapas'), { recursive: true });
    const passos = atos.flatMap(a => a.passos).filter(p => (p.layouts || [])[0]);
    for (let i = 0; i < passos.length; i++) {
      const p = passos[i], url = p.layouts[0];
      const nome = crypto.createHash('sha1').update(url + '|v2').digest('hex').slice(0, 16) + '.png';
      const velhoArq = path.join(pasta, 'mapas', nome), novoArq = path.join(novo, 'mapas', nome);
      aviso({ etapa: 'mapas', feito: i, total: passos.length, nome: p.en });
      try {
        if (fs.existsSync(novoArq)) { /* mesma imagem em dois passos */ }
        else if (fs.existsSync(velhoArq)) fs.copyFileSync(velhoArq, novoArq);
        else { const r = await processarMapa(await baixarBytes(url)); fs.writeFileSync(novoArq, r.png); await espera(400); }
        p.mapa = 'mapas/' + nome; mapasFeitos++;
      } catch (e) { erros.push('mapa: ' + p.en); }
    }
  }

  const meta = { quando: Date.now(), app: versaoApp, mapas: mapasFeitos, poe2wayRevisao: atos.map(a => a.atualizado).sort().pop(), poe2dbQuando: poe2db ? Date.now() : (anterior.meta || {}).poe2dbQuando || null, erros };
  fs.writeFileSync(path.join(novo, 'campanha.json'), JSON.stringify(campanha));
  fs.writeFileSync(path.join(novo, 'areas.json'), JSON.stringify(areas));
  fs.writeFileSync(path.join(novo, 'chefes.json'), JSON.stringify(chefes));
  fs.writeFileSync(path.join(novo, 'meta.json'), JSON.stringify(meta, null, 1));
  const velho = pasta + '.velho';
  fs.rmSync(velho, { recursive: true, force: true });
  if (fs.existsSync(pasta)) fs.renameSync(pasta, velho);
  fs.renameSync(novo, pasta);
  fs.rmSync(velho, { recursive: true, force: true });
  aviso({ etapa: 'pronto', feito: 1, total: 1 });
  return { campanha, areas, chefes, meta };
}

function lerDados(pasta) {
  try {
    const ler = f => JSON.parse(fs.readFileSync(path.join(pasta, f), 'utf8'));
    return { campanha: ler('campanha.json'), areas: ler('areas.json'), chefes: ler('chefes.json'), meta: ler('meta.json') };
  } catch { return null; }
}

module.exports = { atualizar, lerDados, atosDoPoe2way, montarCampanha, lerArea, lerChefe };
