// Gera data/traducoes-pt.json: nomes e bônus em português (PT-BR) das gemas e passivas, para o app mostrar tudo
// no idioma escolhido com o nome no outro idioma entre parênteses.
// Uso: node scripts/gerar-traducoes.js [pasta do conhecimento PoE2]
//   (padrão: ../../Estilo/Conhecimento/PoE2, o índice do POE2WAY que o canal mantém: glossario.json e passivas.json)
// - Gemas: nome PT do POE2WAY casado pelo nome oficial em inglês.
// - Notáveis, pedras angulares e ascendência: nome e bônus PT do POE2WAY, casados pelo número do nó (ou pelo nome EN).
// - Passivas pequenas: o POE2WAY não lista; os bônus são traduzidos pelas frases que se repetem nos notáveis
//   ("10% increased Projectile Damage" → "Dano de projéteis aumentado em 10%"). O nome delas fica em inglês.
const fs = require('fs');
const path = require('path');

const PASTA = process.argv[2] || path.join(__dirname, '..', '..', '..', 'Estilo', 'Conhecimento', 'PoE2');
const glossario = JSON.parse(fs.readFileSync(path.join(PASTA, 'glossario.json'), 'utf8'));
const passivas = JSON.parse(fs.readFileSync(path.join(PASTA, 'passivas.json'), 'utf8'));
const arvore = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'arvore.json'), 'utf8'));
const gemasApp = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'gemas.json'), 'utf8'));

// gemas
const gemas = {};
for (const t of glossario.termos) if (/gems/.test(t.categoria) && t.en && t.pt && t.en !== t.pt) gemas[t.en] = t.pt;

// passivas grandes: número do nó → [nome PT, bônus PT]
const porNomeEn = {};
for (const [h, n] of Object.entries(arvore.nos)) (porNomeEn[n[3]] = porNomeEn[n[3]] || []).push(h);
const nos = {};
const NUM = /[+-]?\d+(?:\.\d+)?/g, molde = s => s.replace(NUM, '#');
// O POE2WAY quebra frases longas em duas linhas: linha que começa com minúscula continua a de cima.
const juntar = linhas => linhas.reduce((a, l) => { if (a.length && /^[a-zà-ú(]/.test(l)) a[a.length - 1] += ' ' + l; else a.push(l); return a; }, []);
const linhasDe = p => juntar((p.stats_pt || []).join('\n').split('\n').map(s => s.trim()).filter(Boolean));
// Na ascendência o POE2WAY põe o nome da ascendência como 1ª linha (ex.: "Caçador de Bruxas"): não é bônus.
const primeiras = {};
for (const p of passivas.passivas) if (p.ascendencia) { const l = linhasDe(p)[0]; if (l) primeiras[l] = (primeiras[l] || 0) + 1; }
const nomesAsc = new Set(Object.keys(primeiras).filter(l => primeiras[l] >= 3 && !/\d/.test(l)));
// nome da ascendência em PT: a 1ª linha (o nome) de uma passiva daquela ascendência
const asc = {};
for (const p of passivas.passivas) if (p.ascendencia) { const h = p.id_arvore != null && arvore.nos[p.id_arvore] ? p.id_arvore : (porNomeEn[p.en] || []).find(x => arvore.nos[x][6]); const l = linhasDe(p)[0], en = h != null && arvore.nos[h][6]; if (en && nomesAsc.has(l) && !asc[en]) asc[en] = l; }
const pares = {};   // frase EN (com # no lugar dos números) → frases PT vistas
for (const p of passivas.passivas) {
  const hs = p.id_arvore != null && arvore.nos[p.id_arvore] ? [String(p.id_arvore)] : (porNomeEn[p.en] || []);
  const linhasPt = linhasDe(p).filter((l, i) => !(i === 0 && p.ascendencia && nomesAsc.has(l)));
  for (const h of hs) nos[h] = [p.pt || null, linhasPt.length ? linhasPt : null];
  // aprende as frases: só quando as listas EN e PT têm o mesmo tamanho e os mesmos números
  const en = (p.stats_en && p.stats_en.length ? p.stats_en : hs[0] ? arvore.nos[hs[0]][4] : []).flatMap(s => s.split('\n'));
  if (en.length && en.length === linhasPt.length) en.forEach((l, i) => {
    const ne = (l.match(NUM) || []).join(','), np = (linhasPt[i].match(NUM) || []).map(x => x.replace(/^\+/, '')).join(',');
    if (ne.replace(/\+/g, '') !== np) return;
    const k = molde(l), v = molde(linhasPt[i]); (pares[k] = pares[k] || {})[v] = (pares[k][v] || 0) + 1;
  });
}
const frases = {};
for (const [k, vs] of Object.entries(pares)) frases[k] = Object.entries(vs).sort((a, b) => b[1] - a[1])[0][0];
// passivas pequenas: traduz cada linha pelo molde (e conta quantas ficaram de fora)
let peq = 0, peqOk = 0;
const preencher = (pt, nums) => { let i = 0; return pt.replace(/#/g, () => String(nums[i++] ?? '#').replace(/^\+/, '')); };
// notável em que o POE2WAY tem menos bônus que a árvore (outro patch): refaz pelas frases, se todas tiverem tradução
let refeitos = 0;
for (const [h, t] of Object.entries(nos)) {
  const en = arvore.nos[h][4].flatMap(s => s.split('\n')); if (!t[1] || t[1].length >= en.length) continue;
  const pt = en.map(l => frases[molde(l)] ? preencher(frases[molde(l)], l.match(NUM) || []) : null);
  if (pt.every(Boolean)) { t[1] = pt; refeitos++; }
}
console.log(`notáveis completados pelas frases: ${refeitos}`);
for (const [h, n] of Object.entries(arvore.nos)) {
  if (nos[h] || !n[4].length) continue;
  const linhas = n[4].flatMap(s => s.split('\n')); peq++;
  const pt = linhas.map(l => frases[molde(l)] ? preencher(frases[molde(l)], l.match(NUM) || []) : null);
  if (pt.every(Boolean)) { peqOk++; nos[h] = [null, pt]; }
  else if (pt.some(Boolean)) nos[h] = [null, pt.map((x, i) => x || linhas[i])];
}

const saida = path.join(__dirname, '..', 'data', 'traducoes-pt.json');
fs.writeFileSync(saida, JSON.stringify({ fonte: 'POE2WAY (pt-BR), via o índice do canal', gemas, asc, nos }));
console.log(`ascendências com nome PT: ${Object.keys(asc).length}`, JSON.stringify(asc).slice(0, 200));
const gemasCobertas = Object.values(gemasApp).filter(g => gemas[g.n]).length;
console.log(`gemas: ${Object.keys(gemas).length} nomes PT (${gemasCobertas} de ${Object.keys(gemasApp).length} gemas do app)`);
console.log(`passivas grandes com PT: ${passivas.passivas.length}; frases aprendidas: ${Object.keys(frases).length}`);
console.log(`passivas pequenas: ${peqOk} de ${peq} com todos os bônus em PT -> ${path.normalize(saida)} (${Math.round(fs.statSync(saida).size / 1024)} KB)`);
