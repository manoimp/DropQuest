// Confere e completa a tradução PT-BR da árvore do Atlas (data/atlas.json, chave pt) com as árvores 1.0 e 0.5 do poe2db
// (texto oficial do jogo em português, uso liberado). Rodar depois do gerar-atlas-pt.js:  node scripts/completar-atlas-pt.js
// - nome: casado pelo nome em INGLÊS do poe2db (o número do nó mudou entre versões; casar só pelo número trocava nomes)
// - bônus: só quando a frase PT tem os mesmos números do bônus EN; sem isso, traduz frase a frase pelos moldes aprendidos
//   das outras passivas ("5% increased Gold found in Forest Areas" → molde "#% increased Gold found in # Areas")
// - Biomas e Maestrias novos (sem texto no poe2db) ganham o nome montado com os termos oficiais dos outros nós
const fs = require('fs'), path = require('path');
const ARQ = path.join(__dirname, '..', 'data', 'atlas.json');
const limpa = s => String(s).replace(/\[([^|\]]*\|)?([^\]]*)\]/g, '$2').replace(/<[^>]*>\{([^}]*)\}/g, '$1').replace(/<[^>]*>/g, '').replace(/\s*\n\s*/g, ' ').replace(/\s+/g, ' ').trim();
const UA = { 'User-Agent': 'DropQuest-gerador (github.com/manoimp/DropQuest)' };
// mesmos números (o "1" não conta: "an additional" vira "1 … adicional" em PT); a quantidade de linhas pode mudar
const NUM = /\d+(?:[.,]\d+)?/g, nums = s => (String(s).match(NUM) || []).map(x => x.replace(',', '.')).filter(x => x !== '1').sort().join('|');
const mesmosNumeros = (en, pt) => pt.length > 0 && nums(en.join(' ')) === nums(pt.join(' '));
// biomas: o termo EN da área → o termo PT do jogo (das frases oficiais "em áreas de …") e o nome do bioma
const AREA = { Forest: 'floresta', Desert: 'deserto', Swamp: 'pântano', Water: 'água', Grass: 'relva', Mountain: 'montanha', City: 'cidade' };
const BIOMA = { Forest: 'Bioma Florestal', Desert: 'Bioma Desértico', Swamp: 'Bioma Pantanoso', Water: 'Bioma Aquático', Grass: 'Bioma Herbáceo', Mountain: 'Bioma Montanhoso', City: 'Bioma da Cidade' };
const MAESTRIA = { Forest: 'Maestria da Floresta', Desert: 'Maestria do Deserto', Swamp: 'Maestria do Pântano', Water: 'Maestria da Água', Grass: 'Maestria da Relva', Mountain: 'Maestria da Montanha', City: 'Maestria da Cidade' };
(async () => {
  const A = JSON.parse(fs.readFileSync(ARQ, 'utf8'));
  const baixar = async (v, l) => { const r = await fetch(`https://poe2db.tw/data/atlas-skill-tree/${v}/data_${l}.json`, { headers: UA }); if (!r.ok) throw new Error(`poe2db ${v} ${l}: HTTP ${r.status}`); return (await r.json()).nodes || {}; };
  const V = [];
  for (const v of ['1.0', '0.5']) V.push({ pt: await baixar(v, 'pt'), us: await baixar(v, 'us') });
  // nome EN → [{pt, us}] em cada versão
  const porNome = {};
  for (const f of V) for (const [h, u] of Object.entries(f.us)) if (u.name && f.pt[h]) (porNome[limpa(u.name)] = porNome[limpa(u.name)] || []).push({ u, p: f.pt[h] });
  const P = A.pt.nos;
  // 1) nome e bônus pelo nome EN
  for (const [h, n] of Object.entries(A.nos)) {
    if (n[2] >= 4) continue;
    const t = P[h] || (P[h] = ['', null]), cand = porNome[n[3]] || [];
    const nome = cand.map(c => c.p.name && limpa(c.p.name)).find(x => x && x !== n[3]);
    if (nome) t[0] = nome;
    else if (t[0]) { const errado = V.some(f => f.us[h] && f.us[h].name && limpa(f.us[h].name) !== n[3]); if (errado) t[0] = ''; }
    const texto = cand.map(c => (c.p.stats || []).map(limpa).filter(Boolean)).find(ls => ls.length && mesmosNumeros(n[4], ls) && ls.every((l, i) => l !== n[4][i]));
    if (texto) t[1] = texto; else if (t[1] && !mesmosNumeros(n[4], t[1])) t[1] = null;
  }
  // 2) moldes: frase EN com # → frase PT com #, das passivas de 1 bônus já certas
  const molde = s => s.replace(NUM, '#'), moldes = {};
  for (const [h, n] of Object.entries(A.nos)) { const t = P[h]; if (t && t[1] && n[4].length === 1 && t[1].length === 1) { const k = molde(n[4][0]); if (!moldes[k]) moldes[k] = t[1][0]; } }
  // molde genérico por área: troca o nome da área EN/PT por um coringa
  const areaRe = new RegExp(`\\b(${Object.keys(AREA).join('|')})\\b`), moldesArea = {};
  for (const [k, v] of Object.entries(moldes)) { const m = areaRe.exec(k); if (!m) continue; const pt = AREA[m[1]]; if (v.includes(pt)) moldesArea[k.replace(m[1], '@')] = v.replace(pt, '@'); }
  const traduz = l => {
    const ns = l.match(NUM) || [], enche = s => { let i = 0; return s.replace(NUM, () => ns[i++] ?? '#'); };
    if (moldes[molde(l)]) return enche(moldes[molde(l)]);
    const m = areaRe.exec(l); if (m) { const k = molde(l).replace(m[1], '@'); if (moldesArea[k]) return enche(moldesArea[k]).replace('@', AREA[m[1]]); }
    return null;
  };
  let porMolde = 0;
  for (const [h, n] of Object.entries(A.nos)) {
    const t = P[h]; if (!t || t[1] || !n[4].length) continue;
    const ls = n[4].map(traduz); if (ls.every(Boolean)) { t[1] = ls; porMolde++; }
  }
  // 3) nomes de Bioma / Maestria sem tradução: "Forest Biome: Gold Found" → "Bioma Florestal: <resto pelo nome de outro nó>"
  const restos = {};
  for (const [h, n] of Object.entries(A.nos)) { const m = /^(\w+) Biome: (.+)$/.exec(n[3]), t = P[h]; if (m && t && t[0] && t[0].includes(':')) restos[m[2]] = t[0].split(':').slice(1).join(':').trim(); }
  const RESTO = { 'Gold Found': 'Ouro Encontrado', 'Drop Quantity': 'Quantidade de Itens', 'Drop Rarity': 'Raridade de Itens', 'Rare Packs': 'Grupos Raros', 'Experience': 'Experiência', 'Pack Size': 'Tamanho do Grupo de Monstros' };
  for (const [h, n] of Object.entries(A.nos)) {
    const t = P[h]; if (!t || t[0]) continue; let m;
    if ((m = /^(\w+) Biome: (.+)$/.exec(n[3])) && BIOMA[m[1]] && (restos[m[2]] || RESTO[m[2]])) t[0] = `${BIOMA[m[1]]}: ${restos[m[2]] || RESTO[m[2]]}`;
    else if ((m = /^(\w+) Mastery$/.exec(n[3])) && MAESTRIA[m[1]]) { t[0] = MAESTRIA[m[1]]; if (!t[1] && /^Select a bonus within \w+ Areas$/.test(n[4][0] || '')) t[1] = [`Escolha um bônus em áreas de ${AREA[m[1]]}`]; }
    else if (n[3] === 'On the Wind') { t[0] = 'Ao Sabor do Vento'; if (!t[1]) t[1] = ['Escolha entre Espíritos Azmeri mais rápidos ou estáveis']; }
  }
  // 4) frases que o poe2db ainda não tem em português (passivas novas): tradução nossa, com os termos oficiais do jogo
  const MANUAL = {
    '5% chance for Rogue Exiles to drop an additional Tablet': '5% de chance de Exilados Renegados largarem 1 Tábua adicional',
    '33% increased Precursor Tower reveal radius': 'Raio de revelação das Torres Precursoras aumentado em 33%',
    '10% increased Quantity of Waystones dropped by Map Bosses': 'Quantidade de Pedras-guia largadas por chefes de mapa aumentada em 10%',
    '15% increased Quantity of Waystones dropped by Map Bosses': 'Quantidade de Pedras-guia largadas por chefes de mapa aumentada em 15%',
    '5% increased Gold found in Forest Areas': 'Ouro encontrado em áreas de floresta aumentado em 5%',
    '5% increased Gold found in Water Areas': 'Ouro encontrado em áreas de água aumentado em 5%',
    'An additional Tablet may be used on City Maps': '1 Tábua adicional pode ser usada em mapas de cidade',
    'Rare Monster Packs in your Maps have a 20% increased chance to have an Additional Rare Monster': 'Grupos de monstros raros em seus mapas têm uma chance aumentada em 20% de ter 1 monstro raro adicional',
    '2% increased Quantity of Items found in Desert Areas': 'Quantidade de itens encontrados em áreas de deserto aumentada em 2%',
    '2% increased Quantity of Items found in Grass Areas': 'Quantidade de itens encontrados em áreas de relva aumentada em 2%',
    '+1 to maximum Monster Modifiers on Rare Monsters Each Monster Modifier grants at least 100% increased Rarity of Items Dropped': '+1 aos modificadores de monstro máximos em monstros raros. Cada modificador de monstro concede pelo menos 100% de raridade aumentada dos itens largados',
    'Rare Monsters have 10% increased chance of Monster Modifiers': 'Monstros raros têm uma chance aumentada em 10% de ter modificadores de monstro',
    'Rogue Exiles have 15% increased chance to have equipped Unique Items': 'Exilados Renegados têm uma chance aumentada em 15% de ter itens únicos equipados',
    'Possessed Strongboxes have 10% increased Item Rarity': 'Caixas-forte possuídas têm raridade de itens aumentada em 10%',
    '8% increased Effect of Tablet Explicit Modifiers on your City Maps': 'Efeito dos modificadores explícitos das Tábuas em seus mapas de cidade aumentado em 8%',
    'Your Tablets may be upgraded to Rare and have +1 Maximum Modifier': 'Suas Tábuas podem ser melhoradas para raras e têm +1 ao máximo de modificadores',
    '8% increased Quantity of Tablets found for each Tablet affecting Map area': 'Quantidade de Tábuas encontradas aumentada em 8% para cada Tábua afetando a área do mapa',
    'Rare Monsters have at least 3 Monster Modifiers Each Monster Modifier grants at least 100% increased Rarity of Items Dropped': 'Monstros raros têm pelo menos 3 modificadores de monstro. Cada modificador de monstro concede pelo menos 100% de raridade aumentada dos itens largados',
    '50% increased Rarity of Waystones found': 'Raridade das Pedras-guia encontradas aumentada em 50%',
    '4% increased Experience gained in Desert Areas': 'Experiência obtida em áreas de deserto aumentada em 4%',
    '4% increased Experience gained in Swamp Areas': 'Experiência obtida em áreas de pântano aumentada em 4%',
    '8% chance to not consume Tablet uses when opening Maps': '8% de chance de não consumir usos da Tábua ao abrir mapas',
    '15% increased Quantity of Tablets found': 'Quantidade de Tábuas encontradas aumentada em 15%',
    'Overseer Tablets also provide 20% increased Effectiveness to Summoning Circle Bosses': 'Tábuas do Supervisor também concedem 20% de eficácia aumentada aos chefes de círculo de invocação',
    '5% increased effect of Explicit Modifiers on Tablets for each Tablet affecting Map area': 'Efeito dos modificadores explícitos das Tábuas aumentado em 5% para cada Tábua afetando a área do mapa',
    "Rituals have a 8% chance to be the Queen's Ritual The Queen's Ritual has more Favours to choose from The Queen's Ritual has 10 additional Omens in the first set of Favours The Queen's Ritual has an additional Idol from the Queen": 'Rituais têm 8% de chance de serem o Ritual da Rainha. O Ritual da Rainha tem mais Favores para escolher, 10 Presságios adicionais na primeira leva de Favores e 1 Ídolo adicional da Rainha',
    '25% chance for Abyssal Depths in Level 78+ Areas to contain a Boss 25% chance for an Ulaman pit near the Map Boss to have the Incubator Queen': '25% de chance de as Profundezas Abissais em áreas de nível 78 ou superior conterem um chefe. 25% de chance de um fosso de Ulaman perto do chefe do mapa ter a Rainha Incubadora',
  };
  for (const [h, n] of Object.entries(A.nos)) { const t = P[h]; if (t && !t[1] && n[4].length && n[4].every(l => MANUAL[l])) t[1] = n[4].map(l => MANUAL[l]); }
  let semNome = 0, semTexto = 0;
  for (const [h, n] of Object.entries(A.nos)) { if (n[2] >= 4) continue; if (!P[h][0]) semNome++; if (n[4].length && !P[h][1]) semTexto++; }
  A.pt.sem = { nome: semNome, texto: semTexto };
  A.pt.fonte = 'poe2db.tw (texto oficial do jogo em português): atlas-skill-tree 1.0 e 0.5 data_pt.json';
  fs.writeFileSync(ARQ, JSON.stringify(A));
  console.log(`Atlas: ${porMolde} bônus traduzidos por molde; ainda sem nome PT: ${semNome}, sem bônus PT: ${semTexto}`);
})().catch(e => { console.error(e.message); process.exit(1); });
