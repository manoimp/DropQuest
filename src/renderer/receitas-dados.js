// Receitas de craft: métodos passo a passo, montados só com as regras que o Crafting do app já usa
// (craft-guia.js / craft-motor.js): orbes, essências, presságios, fratura, Abismo, qualidade e soquetes.
// Não são "builds" nem receitas de meta: são os caminhos básicos para chegar num tipo de item.
// Cada passo pode ter `q`: a palavra que o Jarvimp explica pelo glossário do jogo ("O que é?").
// scripts/check.js confere que toda receita tem PT e EN e pelo menos 3 passos.
(function (raiz) {
  const RECEITAS = [
    { id: 'magico', nivel: 'basico', custo: 1, pt: 'Mágico bom para subir de nível', en: 'A good magic item for levelling',
      quando: { pt: 'Na campanha, para trocar uma peça fraca rápido e barato.', en: 'During the campaign, to replace a weak piece quickly and cheaply.' },
      passos: [
        { pt: 'Pegue uma base normal do tipo que você usa (o nível do item limita o que pode sair).', en: 'Take a normal base of the type you use (item level limits what can roll).' },
        { pt: 'Use Transmutação: vira mágico com 1 modificador.', en: 'Use Transmutation: it becomes magic with 1 modifier.', q: 'Orb of Transmutation' },
        { pt: 'Use Aumento para pôr o segundo modificador (mágico: 1 prefixo e 1 sufixo).', en: 'Use Augmentation for the second modifier (magic: 1 prefix and 1 suffix).', q: 'Orb of Augmentation' },
        { pt: 'Ficou bom? Use assim. Não ficou? Comece de novo com outra base normal: nessa fase, base é barata.', en: 'Good enough? Use it. Not good? Start over with another normal base: bases are cheap at this stage.' }
      ],
      dica: { pt: 'Na campanha, vida e resistências costumam valer mais do que dano no começo.', en: 'Early in the campaign, life and resistances usually matter more than damage.' } },
    { id: 'lado', nivel: 'intermediario', custo: 2, pt: 'Encher um lado com Presságio', en: 'Fill one side with an Omen',
      quando: { pt: 'Você quer mais prefixos (ou mais sufixos) e não quer arriscar o outro lado.', en: 'You want more prefixes (or suffixes) without risking the other side.' },
      passos: [
        { pt: 'Veja no item quantos prefixos (P) e sufixos (S) ainda cabem (raro: até 3 de cada).', en: 'Check how many prefixes (P) and suffixes (S) still fit (rare: up to 3 each).' },
        { pt: 'Ative o Presságio da Exaltação Canhota (só prefixo) ou Destra (só sufixo).', en: 'Activate the Omen of Sinistral (prefix only) or Dextral (suffix only) Exaltation.', q: 'Omen of Sinistral Exaltation' },
        { pt: 'Use Exaltado: o modificador novo sai no lado escolhido. O presságio some depois do uso.', en: 'Use Exalted: the new modifier goes on the chosen side. The omen is used up.', q: 'Exalted Orb' },
        { pt: 'Repita (um presságio por Exaltado) até encher aquele lado.', en: 'Repeat (one omen per Exalted) until that side is full.' }
      ],
      dica: { pt: 'Com o Presságio da Exaltação Maior, o próximo Exaltado põe 2 modificadores de uma vez.', en: 'With the Omen of Greater Exaltation, the next Exalted adds 2 modifiers at once.' } },
    { id: 'perfeita', nivel: 'avancado', custo: 3, pt: 'Essência perfeita num raro pronto', en: 'Perfect Essence on a finished rare',
      quando: { pt: 'O raro está quase pronto, mas falta um modificador forte que só a essência garante.', en: 'The rare is almost done but lacks a strong modifier that only the essence guarantees.' },
      passos: [
        { pt: 'Confira se a base aceita o modificador da essência (no simulador, a essência acende se der para usar).', en: 'Check that the base accepts the essence modifier (in the simulator, the essence lights up if usable).', q: 'Essence' },
        { pt: 'Proteja o melhor modificador antes: com Fratura (ele não sai mais) ou deixando o item com poucos modificadores ruins.', en: 'Protect your best modifier first: with Fracturing (it can no longer leave) or by keeping few bad modifiers.', q: 'Fracturing Orb' },
        { pt: 'Use a Essência perfeita (ou corrompida): ela tira 1 modificador aleatório e põe o garantido.', en: 'Use the Perfect (or Corrupted) Essence: it removes a random modifier and adds the guaranteed one.' },
        { pt: 'Se saiu um bom, complete com Exaltado; se sobrou um ruim, use a receita "Trocar o modificador ruim".', en: 'If a good one left, refill with Exalted; if a bad one stayed, use the "Replace the bad modifier" recipe.', q: 'Exalted Orb' }
      ],
      dica: { pt: 'A Liga faz o mesmo para os modificadores do tipo dela. Teste no simulador: o modificador que sai é sorteado.', en: 'An Alloy does the same for its own modifier type. Test in the simulator: the removed modifier is random.' } },
    { id: 'vaal', nivel: 'avancado', custo: 3, pt: 'Corromper com Vaal (último passo)', en: 'Corrupt with Vaal (last step)',
      quando: { pt: 'O item está pronto e você aceita arriscar para tentar algo melhor. É sempre o último passo.', en: 'The item is done and you accept the risk to try for something better. Always the last step.' },
      passos: [
        { pt: 'Termine tudo antes: modificadores, qualidade, soquetes e runas.', en: 'Finish everything first: modifiers, quality, sockets and runes.' },
        { pt: 'Teste no simulador para ver os resultados possíveis.', en: 'Test in the simulator to see the possible outcomes.' },
        { pt: 'Use Vaal: o item muda de forma imprevisível e fica Corrompido.', en: 'Use Vaal: the item changes unpredictably and becomes Corrupted.', q: 'Vaal Orb' },
        { pt: 'Depois disso, a maioria das moedas não funciona mais no item (só runas).', en: 'After that, most currency no longer works on the item (only runes).' }
      ],
      dica: { pt: 'Só corrompa um item que você pode perder. Se ele vale muito, compare o preço na Economia antes.', en: 'Only corrupt an item you can afford to lose. If it is worth a lot, check its price in Economy first.' } },
    { id: 'zero', nivel: 'basico', custo: 1, pt: 'Raro do zero', en: 'Rare from scratch',
      quando: { pt: 'Você achou uma boa base normal (branca) e quer um item raro barato.', en: 'You found a good normal (white) base and want a cheap rare item.' },
      passos: [
        { pt: 'Use Transmutação: o item normal vira mágico com 1 modificador.', en: 'Use Transmutation: the normal item becomes magic with 1 modifier.', q: 'Orb of Transmutation' },
        { pt: 'Use Aumento para completar o mágico (até 1 prefixo e 1 sufixo).', en: 'Use Augmentation to fill the magic item (up to 1 prefix and 1 suffix).', q: 'Orb of Augmentation' },
        { pt: 'Use Real (Regal): o mágico vira raro e ganha mais 1 modificador.', en: 'Use Regal: the magic item becomes rare and gains 1 more modifier.', q: 'Regal Orb' },
        { pt: 'Use Exaltado até encher (raro: até 3 prefixos e 3 sufixos).', en: 'Use Exalted until it is full (rare: up to 3 prefixes and 3 suffixes).', q: 'Exalted Orb' }
      ],
      dica: { pt: 'Item de nível alto? As versões Maior e Perfeito das orbes só sorteiam a partir de um nível e fogem dos tiers fracos.', en: 'High item level? Greater and Perfect orbs only roll from a minimum level and skip weak tiers.' } },
    { id: 'essencia', nivel: 'intermediario', custo: 2, pt: 'Garantir um modificador com Essência', en: 'Guarantee a modifier with an Essence',
      quando: { pt: 'Você precisa de um modificador certo no item (vida, resistência, dano) e não quer depender de sorte.', en: 'You need a specific modifier (life, resistance, damage) and do not want to rely on luck.' },
      passos: [
        { pt: 'Comece com a base certa, normal ou mágica. A essência só aparece como utilizável se a base aceita aquele modificador.', en: 'Start with the right base, normal or magic. The essence only shows as usable if the base accepts that modifier.' },
        { pt: 'Se o item for normal, use Transmutação para deixá-lo mágico.', en: 'If the item is normal, use Transmutation to make it magic.', q: 'Orb of Transmutation' },
        { pt: 'Use a Essência (menor, normal ou maior): o mágico vira raro com o modificador garantido.', en: 'Use the Essence (lesser, normal or greater): the magic item becomes rare with the guaranteed modifier.', q: 'Essence' },
        { pt: 'Complete com Exaltado. Quer só prefixo ou só sufixo? Ative antes o Presságio da Exaltação Canhota (prefixo) ou Destra (sufixo).', en: 'Fill it with Exalted. Want only a prefix or only a suffix? Activate the Omen of Sinistral (prefix) or Dextral (suffix) Exaltation first.', q: 'Omen of Sinistral Exaltation' }
      ],
      dica: { pt: 'Num item que já é raro, a Essência perfeita ou corrompida tira 1 modificador aleatório e põe o garantido.', en: 'On an item that is already rare, a Perfect or Corrupted Essence removes a random modifier and adds the guaranteed one.' } },
    { id: 'trocar', nivel: 'intermediario', custo: 2, pt: 'Trocar o modificador ruim', en: 'Replace the bad modifier',
      quando: { pt: 'O item raro está bom, mas um modificador não serve para a sua build.', en: 'The rare item is good, but one modifier is useless for your build.' },
      passos: [
        { pt: 'Veja se o modificador ruim é prefixo ou sufixo (no item, P ou S).', en: 'Check whether the bad modifier is a prefix or a suffix (P or S on the item).' },
        { pt: 'Ative o Presságio da Anulação Canhota (tira só prefixo) ou Destra (tira só sufixo).', en: 'Activate the Omen of Sinistral Annulment (removes only a prefix) or Dextral (only a suffix).', q: 'Omen of Sinistral Annulment' },
        { pt: 'Use Anulação: sai 1 modificador daquele lado. Se ainda houver mais de um do lado, pode não ser o ruim.', en: 'Use Annulment: 1 modifier from that side is removed. If that side has more than one, it may not be the bad one.', q: 'Orb of Annulment' },
        { pt: 'Use Exaltado para pôr um modificador novo no lugar.', en: 'Use Exalted to add a new modifier in its place.', q: 'Exalted Orb' }
      ],
      dica: { pt: 'Outro caminho: o Caos tira 1 aleatório e põe 1 novo. Com o Presságio do Desbaste ativo, o Caos tira o de menor nível.', en: 'Another way: Chaos removes a random modifier and adds a new one. With the Omen of Whittling active, Chaos removes the lowest-level one.' } },
    { id: 'fratura', nivel: 'avancado', custo: 3, pt: 'Travar o melhor com Fratura', en: 'Lock the best one with Fracturing',
      quando: { pt: 'O raro tem 4 ou mais modificadores e um deles é muito bom: você quer mexer no resto sem perder ele.', en: 'The rare has 4 or more modifiers and one is great: you want to change the rest without losing it.' },
      passos: [
        { pt: 'Confira: o item precisa ser raro e ter pelo menos 4 modificadores.', en: 'Check: the item must be rare with at least 4 modifiers.' },
        { pt: 'Use Fratura: ela trava 1 modificador aleatório para sempre. Quanto menos modificadores ruins, maior a chance de travar o bom.', en: 'Use Fracturing: it locks 1 random modifier forever. The fewer bad modifiers, the better the chance it locks the good one.', q: 'Fracturing Orb' },
        { pt: 'Travou o certo? Agora use Caos, Anulação e Exaltado à vontade: o travado não sai nem muda.', en: 'Locked the right one? Now use Chaos, Annulment and Exalted freely: the locked one never leaves or changes.', q: 'Chaos Orb' },
        { pt: 'Teste antes no simulador: a fratura é aleatória e não tem volta.', en: 'Test it in the simulator first: fracturing is random and cannot be undone.' }
      ],
      dica: { pt: 'Para aumentar a chance, tire antes os modificadores ruins com Anulação e só depois fraturar (com 4 modificadores).', en: 'To raise your odds, remove bad modifiers with Annulment first and only then fracture (with 4 modifiers).' } },
    { id: 'divina', nivel: 'intermediario', custo: 3, pt: 'Acertar os números com Divina', en: 'Fix the numbers with Divine',
      quando: { pt: 'Os modificadores são os certos, mas os valores saíram baixos.', en: 'The modifiers are right, but the values rolled low.' },
      passos: [
        { pt: 'Confira no simulador a faixa de cada modificador (o mínimo e o máximo do tier).', en: 'Check each modifier range in the simulator (the tier minimum and maximum).' },
        { pt: 'Use Divina: os modificadores continuam os mesmos, só os valores mudam dentro da faixa.', en: 'Use Divine: the modifiers stay the same, only the values change within the range.', q: 'Divine Orb' },
        { pt: 'Repita até os números que importam ficarem perto do máximo.', en: 'Repeat until the numbers that matter are close to the maximum.' }
      ],
      dica: { pt: 'A Divina vale muito: compare o preço do item pronto na Economia antes de gastar várias.', en: 'Divine is valuable: compare the finished item price in Economy before spending many.' } },
    { id: 'abismo', nivel: 'avancado', custo: 2, pt: 'Abismo: modificador profano', en: 'Abyss: desecrated modifier',
      quando: { pt: 'O raro tem espaço livre e você quer um modificador do Abismo.', en: 'The rare has a free slot and you want an Abyss modifier.' },
      passos: [
        { pt: 'Escolha o osso certo para o item: mandíbula (arma ou aljava), costela (armadura), clavícula (anel, amuleto ou cinto), crânio (joia).', en: 'Pick the right bone for the item: jawbone (weapon or quiver), rib (armour), collarbone (ring, amulet or belt), skull (jewel).', q: 'abyss' },
        { pt: 'Use o osso no raro com espaço: aparece um modificador profano oculto.', en: 'Use the bone on the rare with a free slot: a hidden desecrated modifier appears.' },
        { pt: 'Revele no Poço das Almas e escolha 1 das 3 opções.', en: 'Reveal it at the Well of Souls and pick 1 of the 3 options.' },
        { pt: 'Quer a facção e o lado certos? Antes do osso, ative um presságio de facção (Soberano, Suserano ou Sangue-Negro) e a Necromancia Canhota (prefixo) ou Destra (sufixo).', en: 'Want the right faction and side? Before the bone, activate a faction omen (Sovereign, Liege or Blackblooded) and Sinistral (prefix) or Dextral (suffix) Necromancy.' },
        { pt: 'Quer outra chance? Com o Presságio dos Ecos Abissais ativo ao revelar, dá para sortear as opções de novo uma vez.', en: 'Want another try? With the Omen of Abyssal Echoes active when revealing, you can reroll the options once.', q: 'Omen of Abyssal Echoes' }
      ],
      dica: { pt: 'O osso antigo garante modificador de nível mais alto. Os presságios do Soberano, Suserano e Sangue-Negro garantem a facção.', en: 'Ancient bones guarantee a higher-level modifier. The Sovereign, Liege and Blackblooded omens guarantee the faction.' } },
    { id: 'qualidade', nivel: 'basico', custo: 1, pt: 'Qualidade, soquetes e runas', en: 'Quality, sockets and runes',
      quando: { pt: 'O item está pronto e você quer os últimos pontos: qualidade e runas.', en: 'The item is done and you want the last points: quality and runes.' },
      passos: [
        { pt: 'Qualidade: pedra de amolar (arma marcial), gravador (arma de conjurador) ou sucata (armadura). Dá +5% no normal, +2% no mágico e +1% no raro, até 20%.', en: 'Quality: Whetstone (martial weapon), Etcher (caster weapon) or Scrap (armour). +5% on normal, +2% on magic and +1% on rare, up to 20%.', q: 'quality' },
        { pt: 'Dica: dê a qualidade ainda no item normal, onde cada uso rende mais.', en: 'Tip: add quality while the item is still normal, where each use gives more.' },
        { pt: 'Orbe do Artífice: +1 soquete (arma marcial, varinha, cajado ou armadura).', en: "Artificer's Orb: +1 socket (martial weapon, wand, staff or armour).", q: "Artificer's Orb" },
        { pt: 'Coloque runas ou núcleos nos soquetes livres.', en: 'Put runes or cores in the free sockets.', q: 'rune' }
      ],
      dica: { pt: 'Anel e amuleto ganham qualidade de um tipo (vida, mana…) com Catalisador.', en: 'Rings and amulets get a type of quality (life, mana…) with a Catalyst.' } }
  ];
  // ordem das faixas: Básico > Intermediário > Avançado
  const FAIXAS = ['basico', 'intermediario', 'avancado'];
  const ORDEM = ['magico', 'zero', 'qualidade', 'essencia', 'trocar', 'lado', 'divina', 'fratura', 'perfeita', 'abismo', 'vaal'];
  RECEITAS.sort((a, b) => FAIXAS.indexOf(a.nivel) - FAIXAS.indexOf(b.nivel) || ORDEM.indexOf(a.id) - ORDEM.indexOf(b.id));
  const api = { RECEITAS, FAIXAS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else { raiz.RECEITAS = RECEITAS; raiz.RECEITAS_FAIXAS = FAIXAS; }
})(typeof window !== 'undefined' ? window : globalThis);
