// Gera data/genesis.json: a Genesis Tree (árvore da liga Breach, nome interno BrequelTree) a partir do ExileData
// (data.exiledata.dev, dados do jogo), no mesmo formato de data/atlas.json para usar o mesmo desenho:
//   nos[hash] = [x, y, tipo, nome, linhas, útero, código, ícone]   tipo: 0 pequena, 1 notável, 2 encaixe do útero, 4 início
//   lig = [a, b] ou [a, b, cx, cy, r] (ligação em curva)
// Uso: node scripts/gerar-genesis.js [versão do jogo]
const fs = require('fs'), path = require('path');
const ESPECIAL = 2147483647;
const limpar = s => String(s).replace(/\[([^|\]]*\|)?([^\]]*)\]/g, '$2').replace(/\n/g, ' ').trim();
const UTEROS = { Currency: 'Currency', Amulets: 'Amulet', Belts: 'Belt', Rings: 'Ring', Breachstones: 'Breachstone' };
(async () => {
  const idx = await (await fetch('https://data.exiledata.dev/index.json')).json();
  const v = process.argv[2] || idx.games.poe2.latest;
  const t = await (await fetch(`https://data.exiledata.dev/poe2/${v}/passive_skill_trees/BrequelTree.json`, { headers: { 'User-Agent': 'DropQuest-gerador' } })).json();
  const P = t.passives, R = t.orbit_radii, S = t.skills_per_orbit, pos = {}, brutas = new Map();
  t.groups.forEach((g, gi) => {
    for (const n of g.passives) {
      const o = n.radius, a = 2 * Math.PI * n.position_clockwise / S[o];
      if (!pos[n.hash]) pos[n.hash] = { x: g.x + Math.sin(a) * R[o], y: g.y - Math.cos(a) * R[o], g: gi, o, cx: g.x, cy: g.y };
      n.connections.forEach((c, i) => { const k = [n.hash, c].sort((x, y) => x - y).join('-'); if (!brutas.has(k)) brutas.set(k, [n.hash, c, n.splines[i]]); });
    }
  });
  const utero = cod => { const m = /^BrequelTree([A-Za-z]+?)(?:StartNode|Slot|\d)/.exec(cod); return m && UTEROS[m[1]] ? UTEROS[m[1]] : 'Currency'; };
  const nos = {}, arvores = {};
  for (const [h, d] of Object.entries(P)) {
    const p = pos[h]; if (!p) throw new Error('passiva sem posição: ' + h);
    const raiz = t.roots.includes(+h), slot = /Slot$/.test(d.id);
    const tipo = raiz ? 4 : slot || d.is_keystone ? 2 : d.is_notable ? 1 : 0;
    const u = utero(d.id);
    nos[h] = [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10, tipo, d.name || (raiz ? u + ' Womb' : ''), (d.stat_text || []).map(limpar), u, d.id, String(d.icon || '').replace(/\.dds$/i, '')];
    if (raiz) arvores[u] = +h;
  }
  const lig = [];
  for (const [a, b, s] of brutas.values()) {
    const A = pos[a], B = pos[b]; let arco = null;
    const dx = B.x - A.x, dy = B.y - A.y, dist = Math.hypot(dx, dy);
    if (s && s !== ESPECIAL && Math.abs(s) < R.length) {
      const r = R[Math.abs(s)], sn = s > 0 ? 1 : -1;
      if (dist > 0 && dist < 2 * r) { const hh = Math.sqrt(r * r - dist * dist / 4) * sn; arco = [A.x + dx / 2 + hh * dy / dist, A.y + dy / 2 - hh * dx / dist, r]; }
    } else if (s === 0 && A.g === B.g && A.o === B.o && A.o > 0) arco = [A.cx, A.cy, R[A.o]];
    lig.push(arco ? [a, b, ...arco.map(x => Math.round(x * 10) / 10)] : [a, b]);
  }
  const out = { v, fonte: `ExileData (data.exiledata.dev) · Path of Exile 2 ${v}`, titulo: t.title, nos, lig, arvores };
  fs.writeFileSync(path.join(__dirname, '..', 'data', 'genesis.json'), JSON.stringify(out));
  const q = {}; for (const n of Object.values(nos)) q[n[5]] = (q[n[5]] || 0) + 1;
  console.log(`Genesis Tree ${v}: ${Object.keys(nos).length} nós, ${lig.length} ligações`, q);
})().catch(e => { console.error(e); process.exit(1); });
