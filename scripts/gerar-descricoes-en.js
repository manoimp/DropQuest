// Gera data/descricoes-en.json ({ "Nome": "descrição oficial em inglês" }) a partir dos dados de habilidades do
// Path of Building PoE2 (MIT), para o app mostrar a descrição em inglês sem precisar do motor aberto.
//   node scripts/gerar-descricoes-en.js <pasta src do PoB>   (ex.: a pasta do motor do Drop Builder: <pob>/src)
const fs = require('fs'), path = require('path');
const src = process.argv[2]; if (!src) { console.log('uso: node scripts/gerar-descricoes-en.js <pasta src do PoB>'); process.exit(1); }
const dir = path.join(src, 'Data', 'Skills'), out = {};
for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.lua'))) {
  const s = fs.readFileSync(path.join(dir, f), 'utf8');
  // cada habilidade começa em skills["Id"] = { e termina numa linha só com }
  for (const m of s.matchAll(/skills\["[^"]+"\]\s*=\s*\{([\s\S]*?)\n\}/g)) {
    const b = m[1];
    const n = /\n\tname = "((?:[^"\\]|\\.)*)"/.exec(b), d = /\n\tdescription = "((?:[^"\\]|\\.)*)"/.exec(b);
    if (n && d && !(n[1] in out) && !n[1].startsWith('{')) out[n[1]] = d[1].replace(/\\"/g, '"').replace(/\\n/g, ' ');
  }
}
const ordenado = Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
fs.writeFileSync(path.join(__dirname, '..', 'data', 'descricoes-en.json'), JSON.stringify(ordenado));
console.log(Object.keys(ordenado).length, 'descrições em inglês ·', (out['Lightning Arrow'] || '?').slice(0, 70), '·', (out['Lightning Penetration'] || '?').slice(0, 70));
