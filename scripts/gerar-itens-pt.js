// Gera data/itens-pt.json (a tradução dos itens que vai junto com o app). Uso: node scripts/gerar-itens-pt.js
// Fonte: o banco de dados do POE2WAY (https://www.poe2way.com/db), em inglês e pt-BR, e data/craft.json.
// Os nomes dos únicos ficam em inglês, como no jogo em português.
const fs = require('fs');
const path = require('path');
const { gerarTraducaoItens } = require('../src/traducao-itens');
(async () => {
  const craft = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'craft.json'), 'utf8'));
  const r = await gerarTraducaoItens({ craft, aviso: a => console.log(JSON.stringify(a)) });
  fs.writeFileSync(path.join(__dirname, '..', 'data', 'itens-pt.json'), JSON.stringify({ ...r, fonte: 'POE2WAY (pt-BR): banco de dados de itens e simulador de crafting' }));
  console.log('bases:', Object.keys(r.bases).length, '· moldes:', Object.keys(r.moldes).length, '· sem par:', r.sem);
})().catch(e => { console.error(e); process.exit(1); });
