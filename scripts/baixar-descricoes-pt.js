// Baixa do poe2db (com permissão do autor) a descrição OFICIAL em PT-BR de cada gema, currency, presságio e runa
// que o app conhece e grava em data/descricoes-pt.json ({ "Nome em inglês": "descrição em PT-BR" }).
// O app usa com o idioma em PT-BR; em inglês continua a descrição em inglês. Roda de vez em quando (liga nova):
//   node scripts/baixar-descricoes-pt.js            (só o que falta)    node scripts/baixar-descricoes-pt.js --tudo
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), ARQ = path.join(R, 'data', 'descricoes-pt.json');
const ler = f => JSON.parse(fs.readFileSync(path.join(R, 'data', f), 'utf8'));
const tudo = process.argv.includes('--tudo');
const atual = !tudo && fs.existsSync(ARQ) ? JSON.parse(fs.readFileSync(ARQ, 'utf8')) : {};
const nomes = new Set();
for (const g of Object.values(ler('gemas.json'))) if (g.n && !/^Coming Soon/.test(g.n)) nomes.add(g.n);
const C = ler('craft.json');
for (const a of C.acoes || []) if (a.nome && a.nome.en) nomes.add(a.nome.en);
for (const o of C.omens || []) if (o.nome && o.nome.en) nomes.add(o.nome.en);
for (const r of C.runas || []) if (r.nome && r.nome.en) nomes.add(r.nome.en);
const fila = [...nomes].filter(n => !(n in atual));
const slug = n => encodeURIComponent(n.replace(/'/g, '').replace(/ /g, '_'));
const desfaz = s => s.replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
async function uma(n) {
  for (let t = 0; t < 3; t++) {
    try {
      const r = await fetch('https://poe2db.tw/pt/' + slug(n), { headers: { 'User-Agent': 'DropQuest (github.com/manoimp/DropQuest)' } });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const m = /<meta property="og:description" content="([^"]*)"/.exec(await r.text());
      return m && m[1].trim() ? desfaz(m[1]) : null;
    } catch { await new Promise(x => setTimeout(x, 1500 * (t + 1))); }
  }
  return undefined;   // falhou de vez: tenta de novo na próxima rodada
}
(async () => {
  console.log(`${nomes.size} nomes · faltam ${fila.length}`);
  let feitos = 0, achados = 0; const saida = { ...atual };
  const trabalhador = async () => { while (fila.length) { const n = fila.shift(); const d = await uma(n); if (d !== undefined) saida[n] = d; if (d) achados++; if (++feitos % 100 === 0) { console.log(`${feitos} · ${achados} com descrição`); fs.writeFileSync(ARQ, JSON.stringify(saida)); } } };
  await Promise.all([1, 2, 3, 4].map(trabalhador));   // 4 de cada vez, para não pesar no site
  const ordenado = Object.fromEntries(Object.entries(saida).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(ARQ, JSON.stringify(ordenado));
  console.log(`pronto: ${Object.values(ordenado).filter(Boolean).length} descrições em PT-BR (${Object.keys(ordenado).length} nomes)`);
})();
