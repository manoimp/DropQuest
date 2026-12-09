// Guia (Jarvimp) · glossário do jogo: "o que é uma Orbe Divina?", "what is a Chaos Orb?", "o que faz Oásis?".
// Usa os dados que o app já tem (sem internet): currencies, essências, ligas, catalisadores, presságios, runas e
// ossos do Abismo (data/craft.json, nomes do POE2WAY), gemas (data/gemas.json + nomes PT) e notáveis/pedras angulares
// da árvore (data/arvore.json). A explicação em PT-BR foi escrita a partir do texto oficial do jogo, que vem junto.
(function (raiz) {
  const B = (typeof module !== 'undefined' && module.exports) ? require('./guia-busca') : raiz.GuiaBusca;
  const norm = B.norm;
  const PARADAS = new Set('o a os as um uma de do da dos das e of the to an'.split(' '));
  const toks = s => norm(s).split(' ').filter(w => w && !PARADAS.has(w));
  // perguntas de definição
  const PEDE_DEF = /\b(o que (e|eh|sao|faz|significa)|oque|q e|que e|pra que serve|para que serve|serve pra|explica|explique|me fala (de|do|da|sobre)|como funciona (o|a)? ?(orbe|orb)|what (is|are|does)|what s|whats|explain|meaning of)\b/;
  // explicação em PT-BR das currencies principais (a partir do texto oficial)
  const EXP = {
    transmute: ['Transforma um item Normal (branco) em Mágico (azul) com 1 modificador.', 'Upgrades a Normal (white) item to Magic (blue) with 1 modifier.'],
    augment: ['Adiciona 1 modificador novo e aleatório a um item Mágico.', 'Adds a new random modifier to a Magic item.'],
    regal: ['Transforma um item Mágico em Raro (amarelo), adicionando 1 modificador.', 'Upgrades a Magic item to Rare (yellow), adding 1 modifier.'],
    alchemy: ['Transforma um item Normal ou Mágico direto em Raro, com 4 modificadores aleatórios.', 'Upgrades a Normal or Magic item straight to Rare with 4 random modifiers.'],
    exalt: ['Adiciona 1 modificador novo e aleatório a um item Raro (se ele ainda tiver espaço).', 'Adds a new random modifier to a Rare item (if it still has room).'],
    chaos: ['Num item Raro, tira 1 modificador aleatório e coloca 1 novo no lugar.', 'On a Rare item, removes a random modifier and adds a new one.'],
    annul: ['Tira 1 modificador aleatório do item.', 'Removes a random modifier from the item.'],
    divine: ['Sorteia de novo os números dos modificadores do item: os modificadores continuam os mesmos, só os valores mudam dentro da faixa de cada um.', 'Rerolls the numbers of the item\'s modifiers: the modifiers stay, only their values change within each range.'],
    fracture: ['Num item Raro com pelo menos 4 modificadores, trava (fratura) 1 modificador aleatório: ele não sai mais com outras currencies.', 'On a Rare item with at least 4 modifiers, locks (fractures) a random modifier so other currencies can no longer remove it.'],
    vaal: ['Modifica o item de forma imprevisível e o Corrompe: depois disso, a maioria das currencies não funciona mais nele.', 'Modifies the item unpredictably and Corrupts it: most currencies no longer work on it afterwards.'],
    'gear:mirror-of-kalandra': ['Cria uma cópia Espelhada do item. A cópia não pode mais ser modificada.', 'Creates a Mirrored copy of the item. The copy can no longer be modified.'],
    'gear:artificers-orb': ['Adiciona um encaixe de Aumento (Augment) em arma marcial, varinha, cajado ou armadura, para colocar runas e afins.', 'Adds an Augment socket to a martial weapon, wand, staff or armour, for runes and the like.']
  };
  const CAT = {
    essence: ['Essência: transforma um item Mágico em Raro e garante um modificador ligado à essência. As maiores (Greater, Perfect) dão versões mais fortes.', 'Essence: upgrades a Magic item to Rare and guarantees a modifier tied to the essence. Bigger ones (Greater, Perfect) give stronger versions.'],
    alloy: ['Liga: num item Raro, tira 1 modificador aleatório e coloca 1 modificador garantido do tipo da liga.', 'Alloy: on a Rare item, removes a random modifier and adds a guaranteed modifier of the alloy\'s kind.'],
    liquid: ['Emoção líquida: numa Joia Básica Rara, tira 1 modificador aleatório e coloca 1 modificador criado garantido.', 'Liquid emotion: on a Rare Basic Jewel, removes a random modifier and adds a guaranteed crafted modifier.'],
    catalyst: ['Catalisador: dá qualidade a um anel ou amuleto que fortalece um tipo de modificador (vida, mana...). Substitui outro tipo de qualidade.', 'Catalyst: adds quality to a ring or amulet that strengthens one kind of modifier (life, mana...). Replaces other quality types.'],
    quality: ['Melhora a qualidade do item. As versões Vaal passam da qualidade máxima em até 10%, com chance de corromper.', 'Improves the item\'s quality. Vaal versions exceed max quality by up to 10%, with a chance to corrupt.'],
    augment: ['Vai num encaixe de Aumento vazio e aplica o efeito no item. Depois de colocado não sai (alguns podem ser trocados por outro).', 'Goes into an empty Augment socket and applies its effect to the item. Once socketed it can\'t be taken out (some can be replaced).'],
    abyss: ['Osso do Abismo: Profana o item, criando um modificador oculto que você revela depois (no Poço das Almas) escolhendo entre opções.', 'Abyss bone: Desecrates the item, creating a hidden modifier you reveal later (at the Well of Souls) by picking from options.'],
    omen: ['Presságio: fica ativo no inventário e muda o efeito da próxima currency do tipo dele (o texto do jogo diz qual).', 'Omen: stays active in your inventory and changes the effect of the next currency of its kind (the game text says which).'],
    rune: ['Runa: vai num encaixe de Aumento do equipamento e dá o efeito dela ao item (o efeito muda com o tipo de item).', 'Rune: goes into an equipment Augment socket and gives the item its effect (the effect depends on the item type).']
  };
  // apelidos que a comunidade usa (uma palavra só: valem quando a pergunta é "o que é ...")
  const APELIDOS = { divine: ['divine', 'div', 'divino', 'divina'], exalt: ['exalt', 'exalted', 'exaltado', 'ex'], chaos: ['chaos', 'caos'], alchemy: ['alch', 'alchemy', 'alquimia'],
    regal: ['regal'], annul: ['annul', 'annulment', 'anulacao'], transmute: ['transmute', 'transmutation', 'transmutacao', 'transmut'], augment: ['aug', 'augmentation', 'ampliacao'],
    vaal: ['vaal'], fracture: ['fracture', 'fracturing', 'fratura', 'talhador'], 'gear:mirror-of-kalandra': ['mirror', 'espelho', 'kalandra'], 'gear:artificers-orb': ['artificer', 'artifice'] };
  const limpa = t => String(t || '').replace(/\[[^|\]]*\|([^\]]+)\]/g, '$1').replace(/\[([^\]]+)\]/g, '$1');
  function criar({ craft, arvore, gemas, ptGemas, descricoes }) {
    const dPt = (descricoes || {}).pt || {}, dEn = (descricoes || {}).en || {};
    const termos = [];
    const add = (o) => { o.chaves = [o.en, o.pt].filter(Boolean).map(toks).filter(x => x.length); if (o.chaves.length) termos.push(o); };
    for (const a of (craft && craft.acoes) || []) {
      if (a.op === 'reroll-reveal' || !a.nome) continue;
      const tipo = a.cat === 'orb' || a.cat === 'special' || a.cat === 'socket' ? 'currency' : a.cat;
      add({ en: a.nome.en, pt: a.nome.pt, icone: a.icone, tipo, exp: EXP[a.id] || CAT[a.cat], jogo: limpa((a.desc || {}).en), jogoPt: dPt[a.nome.en] || '' });
      if (APELIDOS[a.id]) termos[termos.length - 1].chaves.push(...APELIDOS[a.id].map(x => [x]));
    }
    for (const o of (craft && craft.omens) || []) add({ en: o.nome.en, pt: o.nome.pt, icone: o.icone, tipo: 'omen', exp: CAT.omen, jogo: limpa((o.desc || {}).en), jogoPt: dPt[o.nome.en] || '' });
    for (const r of (craft && craft.runas) || []) add({ en: r.nome.en, pt: r.nome.pt, icone: r.icone, tipo: 'rune', exp: CAT.rune, jogo: ((r.efeitos || [])[0] && (((r.efeitos[0].texto || {}).en) || []).join(' · ')) || '', jogoPt: dPt[r.nome.en] || '' });
    const vistos = new Set();
    for (const g of gemas || []) {
      if (!g.n || vistos.has(g.n) || /^Coming Soon/.test(g.n)) continue; vistos.add(g.n);
      add({ en: g.n, pt: (ptGemas || {})[g.n], icone: g.i, tipo: g.s ? 'suporte' : 'gema', exp: g.s ? ['Gema de suporte: encaixa numa habilidade e muda como ela funciona.', 'Support gem: socketed into a skill, it changes how that skill works.'] : ['Gema de habilidade: dá uma habilidade ao personagem; as gemas de suporte ligadas a ela mudam como funciona.', 'Skill gem: grants your character a skill; supports linked to it change how it works.'], jogo: dEn[g.n] || '', jogoPt: dPt[g.n] || '' });
    }
    if (arvore && arvore.nos) {
      const nomes = new Map();
      for (const [h, n] of Object.entries(arvore.nos)) if ((n[2] === 1 || n[2] === 2) && !n[6] && !nomes.has(n[3])) nomes.set(n[3], h);
      for (const [nome, h] of nomes) {
        const n = arvore.nos[h], pt = (arvore.pt || {})[h] || [];
        add({ en: nome, pt: pt[0], icone: n[5], tipo: n[2] === 2 ? 'pedra' : 'notavel', exp: null, jogo: n[4].join(' · '), jogoPt: (pt[1] || []).join(' · ') });
      }
    }
    // acha o termo na pergunta: todas as palavras do nome aparecem (iguais ou quase); o nome mais longo ganha
    function procurar(pergunta) {
      const ws = toks(pergunta); if (!ws.length) return null;
      const igual = (w, k) => w === k || w === k + 's' || k === w + 's' || (k.length >= 5 && w.length >= 5 && (w.startsWith(k.slice(0, -1)) || k.startsWith(w.slice(0, -1))));
      let melhor = null;
      for (const t of termos) for (const c of t.chaves) {
        if (!c.every(k => ws.some(w => igual(w, k)))) continue;
        const nota = c.length * 10 + c.join('').length / 10 - (ws.length - c.length) * 0.1;
        if (!melhor || nota > melhor.nota) melhor = { t, nota, palavras: c.length };
      }
      return melhor;
    }
    return {
      termos,
      pedeDefinicao: p => PEDE_DEF.test(' ' + norm(p) + ' '),
      // devolve o termo se a pergunta pede definição, ou se o nome inteiro (2+ palavras) aparece na pergunta
      buscar(pergunta) { const m = procurar(pergunta); if (!m) return null; return (this.pedeDefinicao(pergunta) || m.palavras >= 2) ? m.t : null; }
    };
  }
  const api = { criar };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.GuiaGlossario = api;
})(typeof window !== 'undefined' ? window : globalThis);
