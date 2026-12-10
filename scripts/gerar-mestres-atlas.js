// Gera data/mestres-atlas.json: as habilidades dos Mestres do Atlas (Hilda, Doryani, Jado, Zelina…) — nome, grupo,
// tier, efeito e ícone, em inglês e português. Usadas na Estratégia de Atlas (o planner do Maxroll guarda só os ids).
// Uso: node scripts/gerar-mestres-atlas.js <pasta> — a pasta tem masters.html (poe2db.tw/us/Atlas_Masters) e
// masters-pt.html (poe2db.tw/pt/Atlas_Masters). Fonte: poe2db (dados do jogo), uma vez, no desenvolvimento.
const fs = require('fs');
const path = require('path');
const DIR = process.argv[2];
const limpa = t => t.replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '').replace(/&#39;|&#x27;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"').split('\n').map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
function ler(arq) {
  const h = fs.readFileSync(path.join(DIR, arq), 'utf8'), m = new Map();
  for (const r of h.matchAll(/<img[^>]+src="https:\/\/cdn\.poe2db\.tw\/image\/(Art\/2DArt\/SkillIcons\/passives\/AtlasMasters\/[^"]+)\.webp" alt="([^"]+)"[\s\S]*?<div class="d-flex justify-content-between">([\s\S]*?)<span>([\s\S]*?)<\/span><\/div><div class="magicitem">([\s\S]*?)<\/div>/g)) {
    const id = r[2], grupoTier = limpa(r[4]).join(' '), t = /^(.*?)\s*T(\d+)$/.exec(grupoTier) || [null, grupoTier, '0'];
    if (!m.has(id)) m.set(id, { icone: r[1], nome: limpa(r[3]).join(' '), grupo: t[1], tier: +t[2], desc: limpa(r[5]) });
  }
  return m;
}
const en = ler('masters.html'), pt = ler('masters-pt.html');
const out = [...en.entries()].map(([id, e]) => { const p = pt.get(id) || {}; return { id, mestre: (/^([A-Z][a-z]+)/.exec(id) || [])[1] || '', icone: e.icone, tier: e.tier, nome: { en: e.nome, pt: p.nome || e.nome }, grupo: { en: e.grupo, pt: p.grupo || e.grupo }, desc: { en: e.desc, pt: p.desc && p.desc.length ? p.desc : e.desc } }; });
fs.writeFileSync(path.join(__dirname, '..', 'data', 'mestres-atlas.json'), JSON.stringify({ fonte: 'poe2db.tw (dados do jogo, inglês e português)', habilidades: out }, null, 1));
const porMestre = {}; for (const h of out) porMestre[h.mestre] = (porMestre[h.mestre] || 0) + 1;
console.log(out.length, 'habilidades', porMestre); console.log(JSON.stringify(out.find(h => h.id === 'HildaKeystone5')));
