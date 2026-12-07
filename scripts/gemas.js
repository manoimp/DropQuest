// Atualiza a base de gemas (data/gemas.json) com os dados mais novos do RePoE (dados extraídos do próprio jogo).
// Uso: node scripts/gemas.js
// Cada gema: { "<fim do id do jogo>": { n: nome, i: caminho do ícone no poe2db, s: 1 se for suporte } }
// Ícone da habilidade = o da gema ativa; ícone do suporte = o desenho da gema de suporte.
const fs = require('fs');
const path = require('path');
const BASE = 'https://repoe-fork.github.io/poe2/';

(async () => {
  const pegar = async arq => { const r = await fetch(BASE + arq); if (!r.ok) throw new Error(arq + ': ' + r.status); return r.json(); };
  const [gemas, itens] = await Promise.all([pegar('skill_gems.min.json'), pegar('base_items.min.json')]);
  const saida = {};
  for (const [id, g] of Object.entries(gemas)) {
    const nome = g.base_item && g.base_item.display_name;
    if (!nome) continue;
    const sup = g.gem_type === 'support';
    const dds = sup ? ((itens[id] || {}).visual_identity || {}).dds_file : g.icon_dds_file;
    saida[id.split('/').pop()] = { n: nome, i: String(dds || '').replace('/4k/', '/').replace(/\.dds$/i, ''), s: sup ? 1 : 0 };
  }
  const arq = path.join(__dirname, '..', 'data', 'gemas.json');
  const antes = fs.existsSync(arq) ? JSON.parse(fs.readFileSync(arq, 'utf8')) : {};
  const novas = Object.keys(saida).filter(k => !antes[k]), mudaram = Object.keys(saida).filter(k => antes[k] && JSON.stringify(antes[k]) !== JSON.stringify(saida[k]));
  const ordenado = Object.fromEntries(Object.keys(saida).sort().map(k => [k, saida[k]]));
  fs.writeFileSync(arq, JSON.stringify(ordenado));
  console.log(`gemas: ${Object.keys(saida).length} (novas ${novas.length}, alteradas ${mudaram.length})`);
  if (novas.length) console.log('novas:', novas.slice(0, 20).map(k => saida[k].n).join(', ') + (novas.length > 20 ? '...' : ''));
})().catch(e => { console.error('erro:', e.message); process.exit(1); });
