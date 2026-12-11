// Gera data/arvore.json a partir do export OFICIAL da árvore de passivas da GGG:
//   https://github.com/grindinggear/poe2-skilltree-export (data.json)
// Substitui o gerar-arvore.py (Path of Building + RePoE): a GGG já entrega posição (x, y), ligações com o centro
// de cada arco e o nome interno de cada passiva, então não precisa de mais nada.
//
// Uso (no desenvolvimento, quando a GGG publicar árvore nova):
//   node scripts/gerar-arvore-ggg.js [caminho do data.json] [versão, ex. 1.0]
//   sem caminho: baixa o data.json do GitHub da GGG.
//
// Formato de saída (o mesmo de antes, o app não muda):
//   nos: { "<número do nó>": [x, y, tipo, nome, [bônus], ícone sem extensão, ascendência] }
//        tipo: 0 pequeno, 1 notável, 2 pedra angular, 3 encaixe de joia, 4 início de classe,
//              5 pequeno de ascendência, 6 notável de ascendência, 7 início de ascendência
//   lig: [[a, b]] ou [[a, b, cx, cy, r]] quando a ligação é um arco (centro e raio)
//   ligAsc: as ligações dentro de uma mesma ascendência, no mesmo formato
//   ids: { "<nome interno>": número do nó }
const fs = require('fs'), path = require('path'), https = require('https');

const URL = 'https://raw.githubusercontent.com/grindinggear/poe2-skilltree-export/master/data.json';
const SAIDA = path.join(__dirname, '..', 'data', 'arvore.json');

const baixar = url => new Promise((ok, erro) => https.get(url, { headers: { 'User-Agent': 'DropQuest-gerador' } }, r => {
  if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) return ok(baixar(r.headers.location));
  if (r.statusCode !== 200) return erro(new Error('HTTP ' + r.statusCode + ' em ' + url));
  const p = []; r.on('data', c => p.push(c)); r.on('end', () => ok(Buffer.concat(p).toString('utf8')));
}).on('error', erro));

// "[Minion|Minions] deal 15%..." → "Minions deal 15%..." (o texto do jogo marca palavras-chave assim)
// e "Grants Skill: <underline>{Scapegoat}" → "Grants Skill: Scapegoat" (marcação de estilo do jogo)
const limpar = s => String(s).replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$2').replace(/\[([^\]]+)\]/g, '$1').replace(/<[^>]*>/g, '').replace(/\{([^}]*)\}/g, '$1');
const r1 = v => Math.round(v * 10) / 10;

async function main() {
  const arq = process.argv[2], ver = process.argv[3] || '1.0';
  const d = JSON.parse(arq ? fs.readFileSync(arq, 'utf8') : await baixar(URL));

  // nome de cada ascendência: o da lista de classes; quando a GGG ainda não deu nome (ascendência nova),
  // o nome do nó de início dela (ele leva o nome da ascendência)
  const nomeAsc = {};
  for (const c of d.classes || []) for (const a of c.ascendancies || []) if (a.name) nomeAsc[a.id] = a.name;
  for (const n of Object.values(d.nodes)) if (n.isAscendancyStart && n.ascendancyId && !nomeAsc[n.ascendancyId] && n.name) nomeAsc[n.ascendancyId] = n.name;

  const nos = {}, ids = {};
  for (const [k, n] of Object.entries(d.nodes)) {
    if (k === 'root' || n.x == null || n.isMastery || !n.id) continue;   // maestria: só o desenho do fundo do grupo
    // ascendência ainda não lançada: a GGG manda só o lugar dela, sem nome nem bônus (fica de fora)
    if (n.ascendancyId && !nomeAsc[n.ascendancyId]) continue;
    const asc = n.ascendancyId ? nomeAsc[n.ascendancyId] : '';
    const tipo = asc ? (n.isAscendancyStart ? 7 : n.isNotable ? 6 : 5)
      : n.classStartIndex != null ? 4 : n.isKeystone ? 2 : n.isNotable ? 1 : n.isJewelSocket ? 3 : 0;
    nos[k] = [r1(n.x), r1(n.y), tipo, limpar(n.name || ''), (n.stats || []).map(limpar), (n.icon || '').replace(/\.(png|dds)$/i, ''), asc];
    if (n.id) ids[n.id] = +k;
  }

  // ligações: as que têm arco vêm em "connections" (orbit ≠ 0, com o centro); as outras saem de "out".
  // Duas passivas do mesmo grupo e da mesma órbita (> 0) também se ligam por arco, no centro do grupo.
  const lig = new Map(), ligAsc = new Map();
  const ligar = (a, b, arco) => {
    if (!nos[a] || !nos[b] || a === b) return;
    const A = nos[a], B = nos[b];
    if (A[6] !== B[6]) return;   // ascendência ↔ árvore principal: não desenha (são áreas separadas)
    const chave = [a, b].sort().join('-'); const m = A[6] ? ligAsc : lig;
    if (m.has(chave) && m.get(chave).length > 2) return;
    m.set(chave, [+a, +b].concat(arco ? arco.map(r1) : []));
  };
  for (const [k, n] of Object.entries(d.nodes)) {
    if (!nos[k]) continue;
    const comArco = new Map((n.connections || []).map(c => [String(c.to), c]));
    for (const to of [...(n.out || []), ...comArco.keys()]) {
      const j = String(to); if (!nos[j]) continue;
      const c = comArco.get(j); let arco = null;
      if (c && c.orbit && c.orbitX != null) arco = [c.orbitX, c.orbitY, Math.hypot(n.x - c.orbitX, n.y - c.orbitY)];
      else {
        const o = d.nodes[j];
        if (o && o.group === n.group && o.orbit === n.orbit && n.orbit > 0 && d.groups[n.group]) {
          const g = d.groups[n.group]; arco = [g.x, g.y, Math.hypot(n.x - g.x, n.y - g.y)];
        }
      }
      ligar(k, j, arco);
    }
  }

  // classes: onde cada uma começa na árvore e as ascendências dela (para o editor de árvore do Drop Builder)
  const classes = {};
  (d.classes || []).forEach((c, i) => { classes[c.name] = { inicio: null, asc: [] }; });
  for (const [k, n] of Object.entries(d.nodes)) if (n.classStartIndex) for (const i of n.classStartIndex) { const c = d.classes[i]; if (c) classes[c.name].inicio = +k; }
  for (const c of d.classes || []) for (const a of c.ascendancies || []) if (nomeAsc[a.id]) classes[c.name].asc.push(nomeAsc[a.id]);
  for (const [id, nome] of Object.entries(nomeAsc)) { const c = (d.classes || []).find(x => id.startsWith(x.name)); if (c && !classes[c.name].asc.includes(nome)) classes[c.name].asc.push(nome); }
  const comNos = new Set(Object.values(nos).map(n => n[6]).filter(Boolean));
  for (const c of Object.values(classes)) c.asc = c.asc.filter(a => comNos.has(a));   // variante sem passivas próprias (Abyssal Lich) fica de fora
  const fonte = 'Grinding Gear Games (poe2-skilltree-export)';
  fs.writeFileSync(SAIDA, JSON.stringify({ v: ver, fonte, nos, lig: [...lig.values()], ligAsc: [...ligAsc.values()], ids, classes }));
  const cont = {}; for (const n of Object.values(nos)) cont[n[2]] = (cont[n[2]] || 0) + 1;
  console.log(`árvore ${ver}: ${Object.keys(nos).length} nós ${JSON.stringify(cont)}, ${lig.size} ligações (+${ligAsc.size} nas ascendências), ${Object.keys(ids).length} nomes internos -> ${path.normalize(SAIDA)} (${Math.round(fs.statSync(SAIDA).size / 1024)} KB)`);
  console.log('ascendências:', [...new Set(Object.values(nos).map(n => n[6]).filter(Boolean))].join(', '));
}
main().catch(e => { console.error(e.message); process.exit(1); });
