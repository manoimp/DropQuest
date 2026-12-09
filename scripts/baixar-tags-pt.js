// Tags das gemas em PT-BR (os nomes oficiais do jogo em português), comparando as listas de gemas do poe2db em
// inglês e em português (mesma gema, mesmas tags na mesma ordem). Grava data/tags-pt.json ({ "Projectile": "Projétil" }).
//   node scripts/baixar-tags-pt.js
const fs = require('fs'), path = require('path');
const UA = { 'User-Agent': 'DropQuest (github.com/manoimp/DropQuest)' };
const pagina = async (l, p) => (await fetch(`https://poe2db.tw/${l}/${p}`, { headers: UA })).text();
// cada gema da lista: o link (igual nas duas línguas) e as tags dela
function gemas(html) {
  const out = new Map();
  for (const m of html.matchAll(/href="\/\w\w\/([^"]+)">[^<]+<\/a>[^<]*<div class="gem_tags small">([\s\S]*?)<\/div>/g)) {
    out.set(m[1], [...m[2].matchAll(/<span[^>]*>([^<]+)<\/span>/g)].map(x => x[1].trim()));
  }
  return out;
}
(async () => {
  const mapa = {}, conflito = {};
  for (const p of ['Skill_Gems', 'Support_Gems', 'Spirit_Gems']) {
    const [en, pt] = await Promise.all([pagina('us', p), pagina('pt', p)]).then(x => x.map(gemas));
    for (const [k, tEn] of en) {
      const tPt = pt.get(k); if (!tPt || tPt.length !== tEn.length) continue;
      tEn.forEach((t, i) => { if (!mapa[t]) mapa[t] = tPt[i]; else if (mapa[t] !== tPt[i]) conflito[t] = tPt[i]; });
    }
  }
  fs.writeFileSync(path.join(__dirname, '..', 'data', 'tags-pt.json'), JSON.stringify(Object.fromEntries(Object.entries(mapa).sort())));
  console.log(Object.keys(mapa).length, 'tags ·', JSON.stringify(mapa).slice(0, 400), Object.keys(conflito).length ? '· conflitos: ' + JSON.stringify(conflito) : '');
})();
