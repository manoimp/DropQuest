// Tradução dos itens (EN ↔ PT-BR): nomes das bases e moldes das linhas de modificador.
// Lê as páginas de cada tipo de item em inglês e em português do banco de dados de itens (uma página por vez, com pausa)
// e junta com os textos do Crafting (data/craft.json). Usado pelo gerador (scripts/gerar-itens-pt.js) e pelos botões
// "Atualizar tradução" de Ajustes (o resultado fica nos dados do usuário).
const { molde } = require('./renderer/itens-pt-molde');

const SITE = 'https://www.poe2way.com/db/';
const TIPOS = ['amulets', 'belts', 'body-armours', 'boots', 'bows', 'bucklers', 'charms', 'crossbows', 'daggers', 'flails', 'foci', 'gloves', 'helmets',
  'jewels', 'life-flasks', 'mana-flasks', 'one-hand-axes', 'one-hand-maces', 'one-hand-swords', 'quarterstaves', 'quivers', 'rings', 'sceptres', 'shields',
  'spears', 'staves', 'talismans', 'two-hand-axes', 'two-hand-maces', 'two-hand-swords', 'wands', 'relics', 'waystones', 'tablets'];
const espera = ms => new Promise(r => setTimeout(r, ms));
const pegar = async url => {
  const r = await fetch(url, { headers: { 'User-Agent': 'DropQuest-gerador (uso unico, desenvolvimento)' } });
  if (!r.ok) throw new Error(url + ': ' + r.status);
  return r.text();
};
const ent = t => t.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/<[^>]+>/g, '').trim();
// cada linha da tabela: id (do link), nome grande, nome pequeno e os textos (únicos: " · " entre os modificadores)
function linhas(html) {
  const out = new Map();
  const re = /<tr class="border-t[^"]*">([\s\S]*?)<\/tr>/g; let m;
  while ((m = re.exec(html))) {
    const r = m[1], h = /href="\/db\/(item|unique)\/([^/"]+)\//.exec(r); if (!h) continue;
    const nm = /<span class="block font-bold text-fg">([\s\S]*?)<\/span><span class="block text-\[11px\] text-fg-3">([\s\S]*?)<\/span>/.exec(r);
    const mods = /<span class="line-clamp-2">([\s\S]*?)<\/span>/.exec(r), imp = /<span class="block text-primary-text">([\s\S]*?)<\/span>/.exec(r);
    out.set(h[1] + ':' + h[2], { tipo: h[1], grande: nm ? ent(nm[1]) : '', pequeno: nm ? ent(nm[2]) : '', mods: mods && ent(mods[1]) ? ent(mods[1]).split(' · ') : [], imp: imp ? ent(imp[1]).split(' · ') : [] });
  }
  return out;
}

async function gerarTraducaoItens({ craft, aviso = () => {}, pausa = 2500 } = {}) {
  const bases = {}, moldes = {};
  let pares = 0, sem = 0;
  const par = (en, pt) => { const k = molde(en, pt); if (!k) { sem++; return; } if (!moldes[k.chave]) { moldes[k.chave] = k.pt; pares++; } };
  for (const tipo of TIPOS) {
    let en, pt;
    try { en = linhas(await pegar(SITE + tipo + '/en')); await espera(pausa); pt = linhas(await pegar(SITE + tipo + '/pt-BR')); await espera(pausa); }
    catch (e) { aviso({ pulou: tipo, erro: e.message }); continue; }
    for (const [id, a] of en) {
      const b = pt.get(id); if (!b) continue;
      if (a.tipo === 'item') { if (b.pequeno && b.grande && b.pequeno !== b.grande) bases[b.pequeno] = b.grande; a.imp.forEach((l, i) => b.imp[i] && par(l, b.imp[i])); }
      else { if (a.pequeno && b.pequeno && a.pequeno !== b.pequeno) bases[a.pequeno] = b.pequeno; if (a.mods.length === b.mods.length) a.mods.forEach((l, i) => par(l, b.mods[i])); }
    }
    aviso({ feito: TIPOS.indexOf(tipo) + 1, total: TIPOS.length });
  }
  // os modificadores do Crafting (com os moldes {0} de cada idioma)
  const c = craft || {};
  const deMostra = m => { const e = (m.mostra || {}).en || [], p = (m.mostra || {}).pt || []; e.forEach((x, i) => p[i] && par(x.text, p[i].text)); (m.texto && m.texto.en || []).forEach((x, i) => m.texto.pt && m.texto.pt[i] && par(x, m.texto.pt[i])); };
  for (const m of Object.values(c.mods || {})) deMostra(m);
  for (const m of Object.values(c.enchants || {})) deMostra(m);
  for (const r of Object.values(c.runas || {})) for (const ef of r.efeitos || []) deMostra(ef);
  for (const b of c.bases || []) { if (b.nome && b.nome.en !== b.nome.pt) bases[b.nome.en] = bases[b.nome.en] || b.nome.pt; const im = b.implicitos || {}; (im.en || []).forEach((l, i) => im.pt && im.pt[i] && par(l, im.pt[i])); }
  if (!pares) throw new Error('não consegui ler os itens agora (sem internet ou o site mudou)');
  return { fonte: 'banco de dados de itens (pt-BR e en)', gerado: new Date().toISOString().slice(0, 10), bases, moldes, sem };
}
module.exports = { gerarTraducaoItens };
