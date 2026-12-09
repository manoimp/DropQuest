// Gera data/unicos-icones.json: o desenho (arte) de cada item único de Path of Exile 2, pelo banco de dados do POE2WAY.
// Uso: node scripts/gerar-icones-unicos.js
// Lê a página de cada tipo de item (uma por vez, com pausa) e guarda, para cada único, o caminho da imagem no site.
// O app baixa a imagem só quando precisa mostrar o item, e guarda nos dados do usuário.
const fs = require('fs');
const path = require('path');

const SITE = 'https://www.poe2way.com/db/';
const TIPOS = ['amulets', 'belts', 'body-armours', 'boots', 'bows', 'bucklers', 'charms', 'crossbows', 'daggers', 'flails', 'foci', 'gloves', 'helmets',
  'jewels', 'life-flasks', 'mana-flasks', 'one-hand-axes', 'one-hand-maces', 'one-hand-swords', 'quarterstaves', 'quivers', 'rings', 'sceptres', 'shields',
  'spears', 'staves', 'talismans', 'two-hand-axes', 'two-hand-maces', 'two-hand-swords', 'wands', 'relics', 'waystones', 'tablets'];
const espera = ms => new Promise(r => setTimeout(r, ms));
const ent = t => t.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/<[^>]+>/g, '').trim();

(async () => {
  const icones = {};
  let n = 0;
  for (const tipo of TIPOS) {
    let html;
    try { const r = await fetch(SITE + tipo + '/en', { headers: { 'User-Agent': 'DropQuest-gerador (uso unico, desenvolvimento)' } }); if (!r.ok) throw new Error(r.status); html = await r.text(); }
    catch (e) { console.log('pulei', tipo, e.message); continue; }
    for (const m of html.matchAll(/<tr class="border-t[^"]*">([\s\S]*?)<\/tr>/g)) {
      const row = m[1]; if (!/href="\/db\/unique\//.test(row)) continue;
      const img = /<img src="(\/db\/icons\/[^"]+\.webp)"/.exec(row), nm = /font-bold text-fg">([\s\S]*?)<\/span><span class="block text-\[11px\] text-fg-3">([\s\S]*?)<\/span>/.exec(row);
      if (!img || !nm) continue;
      const nome = ent(nm[1]), base = ent(nm[2]);
      icones[nome + '|' + base] = img[1]; if (!icones[nome]) icones[nome] = img[1]; n++;
    }
    console.log(tipo, n);
    await espera(2000);
  }
  fs.writeFileSync(path.join(__dirname, '..', 'data', 'unicos-icones.json'), JSON.stringify({ fonte: 'POE2WAY (https://www.poe2way.com/db)', site: 'https://www.poe2way.com', icones }));
  console.log('únicos com desenho:', n);
})().catch(e => { console.error(e); process.exit(1); });
