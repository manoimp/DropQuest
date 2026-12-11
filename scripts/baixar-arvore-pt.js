// Baixa do poe2db (com permissão do autor) a árvore de passivas OFICIAL em PT-BR (nomes e bônus de TODAS as passivas,
// pequenas também) e grava em data/traducoes-pt.json → nos: { "número do nó": [nome PT, [bônus PT]] }.
// O resto do arquivo (gemas, ascendências) continua como o scripts/gerar-traducoes.js deixou.
// Uso: node scripts/baixar-arvore-pt.js [versão da árvore no poe2db, padrão 1.0]
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), ARQ = path.join(R, 'data', 'traducoes-pt.json');
const VER = process.argv[2] || '1.0';
// o poe2db marca termos como [Chave|texto]: fica só o texto; <underline>{x} vira x
const limpar = s => String(s).replace(/\[([^\]|]*)\|([^\]]*)\]/g, '$2').replace(/\[([^\]]*)\]/g, '$1')
  .replace(/<[^>]*>\{([^}]*)\}/g, '$1').replace(/<[^>]*>/g, '').replace(/[{}]/g, '').replace(/[ \t]+/g, ' ').trim();
(async () => {
  const r = await fetch(`https://poe2db.tw/data/passive-skill-tree/${VER}/data_pt.json`, { headers: { 'User-Agent': 'DropQuest (github.com/manoimp/DropQuest)' } });
  if (!r.ok) throw new Error('poe2db HTTP ' + r.status);
  const d = await r.json();
  const arvore = JSON.parse(fs.readFileSync(path.join(R, 'data', 'arvore.json'), 'utf8'));
  const tr = JSON.parse(fs.readFileSync(ARQ, 'utf8'));
  const nos = {}; let ok = 0, falta = 0;
  for (const h of Object.keys(arvore.nos)) {
    const n = d.nodes[h]; if (!n || !n.name) { falta++; if (tr.nos[h]) nos[h] = tr.nos[h]; continue; }
    // cada bônus é uma linha (o \n do poe2db só quebra a frase longa); texto com erro do site fica com a tradução antiga
    // erro de formato do site ("[STRING FORMAT ERROR ... ORIGINAL TEXT: frase]"): fica a frase, sem o {1}
    const conserta = s => { const m = /^\[STRING FORMAT ERROR[\s\S]*?ORIGINAL TEXT:\s*([\s\S]*)\]$/.exec(s); return m ? m[1].replace(/\{\d+\}\s*/g, '') : s; };
    const linhas = (n.stats || []).map(s => limpar(conserta(s).replace(/\s*\n\s*/g, ' '))).filter(Boolean);
    nos[h] = [limpar(n.name), linhas && linhas.length ? linhas : null]; ok++;
  }
  tr.nos = nos;
  // ascendências que o POE2WAY não tem: nome oficial do poe2db (Duelist1 = 1ª ascendência do Duelist na árvore)
  const ascPoe = {}; for (const c of d.classes || []) for (const a of c.ascendancies || []) ascPoe[a.id] = a.name;
  let novasAsc = 0;
  for (const [cls, c] of Object.entries(arvore.classes || {})) (c.asc || []).forEach((en, i) => {
    const pt = ascPoe[cls + (i + 1)]; if (!tr.asc[en] && pt && pt !== 'WIP') { tr.asc[en] = limpar(pt); novasAsc++; }
  });
  if (novasAsc) console.log('ascendências novas em PT-BR:', novasAsc);
  tr.fonte = `Passivas: poe2db.tw (árvore ${VER}, PT-BR oficial). Gemas e ascendências: POE2WAY (as que faltam, poe2db) (pt-BR), via o índice do canal`;
  fs.writeFileSync(ARQ, JSON.stringify(tr));
  console.log(`passivas em PT-BR: ${ok} (sem tradução no poe2db: ${falta})`);
})().catch(e => { console.error(e.message); process.exit(1); });
