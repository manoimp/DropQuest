// Gera data/patuas.json: os patuás (Charms) de Path of Exile 2 para o Equipamento do Crafting.
// Uso: node scripts/gerar-patuas.js <pasta com as páginas baixadas>
//   a pasta tem c-<Nome>.html (poe2db.tw/us/<Nome>_Charm) e charms-pt-BR.html (poe2way.com/db/charms/pt-BR)
// Fontes (uma vez, no desenvolvimento): poe2db (duração, cargas, efeito, gatilho, nível — em inglês) e POE2WAY (nome e
// gatilho em português). O efeito em português é escrito aqui (frases curtas, conferidas com o texto do jogo).
const fs = require('fs');
const path = require('path');
const DIR = process.argv[2];
const NOMES = ['Thawing', 'Staunching', 'Antidote', 'Dousing', 'Grounding', 'Stone', 'Silver', 'Ruby', 'Sapphire', 'Topaz', 'Amethyst', 'Golden', 'Cleansing'];
const linhas = html => html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, '\n').replace(/&#39;|&#x27;/g, "'").replace(/&amp;/g, '&').split('\n').map(s => s.trim()).filter(Boolean);
const juntar = a => a.join(' ').replace(/\s+%/g, '%').replace(/\s+/g, ' ').replace(/ ,/g, ',').trim();
// efeito em português (o texto do jogo traduzido; os números vêm do poe2db)
const EFEITO_PT = {
  Thawing: 'Imunidade a Congelamento', Staunching: 'Imunidade a Sangramento', Antidote: 'Imunidade a Envenenamento', Dousing: 'Imunidade a Ignição',
  Grounding: 'Imunidade a Choque', Stone: 'Imunidade a Atordoamento', Silver: 'Imunidade a Lentidão', Cleansing: 'Imunidade a Maldições'
};
const pt = (() => {
  const h = fs.readFileSync(path.join(DIR, 'charms-pt-BR.html'), 'utf8'), m = new Map();
  for (const r of h.matchAll(/<tr class="border-t[^"]*">([\s\S]*?)<\/tr>/g)) {
    const id = /href="\/db\/item\/([^/"]+)\//.exec(r[1]); if (!id) continue;
    const nome = /font-bold text-fg">([\s\S]*?)<\/span>/.exec(r[1]), gat = /block text-primary-text">([\s\S]*?)<\/span>/.exec(r[1]);
    m.set(id[1], { nome: nome ? linhas(nome[1]).join(' ') : '', gatilho: gat ? linhas(gat[1]).join(' ') : '' });
  }
  return m;
})();
const out = [];
for (const n of NOMES) {
  const L = linhas(fs.readFileSync(path.join(DIR, 'c-' + n + '.html'), 'utf8'));
  const i = L.indexOf('Lasts'); if (i < 0) throw new Error('sem dados: ' + n);
  const dur = +L[i + 1], cons = +L[i + 4], max = +L[i + 6];
  const iTem = L.indexOf('Charges', i + 8), iReq = L.indexOf('Requires:', iTem), iUsed = L.findIndex((l, k) => k > iReq && /^Used when/.test(l)), iAuto = L.findIndex((l, k) => k > iUsed && /^Used automatically/.test(l));
  const efeito = juntar(L.slice(iTem + 1, iReq)), nivel = +String(L[iReq + 1]).replace(/\D/g, ''), gatilho = juntar(L.slice(iUsed, iAuto));
  // o POE2WAY ainda não tem o Patuá da Purificação em português: nome e gatilho escritos aqui
  const FALTA_PT = { 'cleansing-charm': { nome: 'Patuá da Purificação', gatilho: 'Usado quando você é amaldiçoado' } };
  const slug = n.toLowerCase() + '-charm', p = pt.get(slug) || FALTA_PT[slug] || {};
  // números do efeito no português: "+25% to Fire Resistance" → "+25% à Resistência a Fogo"
  const efPt = EFEITO_PT[n] || efeito.replace(/^\+?(\d+)% to (Fire|Cold|Lightning|Chaos) Resistance$/, (m0, v, e) => '+' + v + '% à Resistência a ' + { Fire: 'Fogo', Cold: 'Frio', Lightning: 'Raio', Chaos: 'Caos' }[e])
    .replace(/^(\d+)% increased Rarity of Items found$/, '$1% de aumento na Raridade de Itens encontrados');
  out.push({ id: slug, nome: { en: n + ' Charm', pt: p.nome || n + ' Charm' }, icone: 'Art/2DItems/Charms/Basetypes/' + n + 'Charm', nivel, duracao: dur, cargas: { uso: cons, max },
    efeito: { en: efeito, pt: efPt }, gatilho: { en: gatilho, pt: p.gatilho || gatilho } });
}
fs.writeFileSync(path.join(__dirname, '..', 'data', 'patuas.json'), JSON.stringify({ fonte: 'poe2db.tw (dados do jogo) · POE2WAY (pt-BR)', patuas: out }, null, 1));
for (const p of out) console.log(p.nome.pt, '|', p.efeito.pt, '|', p.gatilho.pt, '|', p.duracao + 's', p.cargas.uso + '/' + p.cargas.max, 'nv', p.nivel);
