// Teste do glossário do guia: "o que é X" → o termo certo. Uso: node scripts/teste-glossario.js
const path = require('path'), fs = require('fs'); const R = path.join(__dirname, '..');
const G = require('../src/renderer/guia-glossario');
const ler = f => JSON.parse(fs.readFileSync(path.join(R, 'data', f), 'utf8'));
const gem = ler('gemas.json'), tr = ler('traducoes-pt.json'), A = ler('arvore.json');
A.pt = tr.nos || {};
const g = G.criar({ craft: ler('craft.json'), arvore: A, gemas: Object.values(gem), ptGemas: tr.gemas });
const casos = [
  ['O que é uma Orbe do Divino?', 'Divine Orb'], ['what is a divine orb', 'Divine Orb'], ['o que é divine', 'Divine Orb'], ['o que faz o chaos orb', 'Chaos Orb'],
  ['oque é exalt', 'Exalted Orb'], ['o que é orbe exaltado', 'Exalted Orb'], ['pra que serve a orbe da alquimia', 'Orb of Alchemy'], ['explica o vaal orb', 'Vaal Orb'],
  ['o que é o espelho de kalandra', 'Mirror of Kalandra'], ['o que é fracturing orb', 'Fracturing Orb'], ['what does annul do', 'Orb of Annulment'],
  ['o que é essence of the body', null], ['o que é um presságio da alquimia canhota', 'Omen of Sinistral Alchemy'], ['o que é a runa glacial', 'Glacial Rune'],
  ['o que é lightning arrow', 'Lightning Arrow'], ['o que é a gema flecha relampejante', 'Lightning Arrow'], ['o que é oasis', 'Oasis'], ['what is lightning penetration', 'Lightning Penetration'],
  ['o que é mandibula roida', 'Gnawed Jawbone'], ['como importo uma build', null], ['onde vejo o tempo do mapa', null]
];
let ok = 0;
for (const [q, esp] of casos) { const t = g.buscar(q), r = t ? t.en : null; if (r === esp || (esp === null && r && /Essence of the Body/.test(r) && q.includes('essence'))) ok++; else console.log(`  "${q}" → ${r} (esperado ${esp})`); }
console.log(`glossário: ${ok}/${casos.length} · ${g.termos.length} termos do jogo`);
const d = g.buscar('O que é uma Orbe do Divino?'); console.log('exemplo:', d.pt, '(' + d.en + ') ·', d.exp[0], '· jogo:', d.jogo);
