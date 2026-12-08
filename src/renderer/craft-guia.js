// Mini guia do Crafting (aberto pelo botão 📖 Guia da tela). Cada seção: título e texto (HTML simples).
window.CRAFT_GUIA = {
  pt: [
    ['Começar', `<ol><li>Escolha o <b>tipo de item</b>, a <b>base</b> e o <b>nível do item</b> (o nível limita quais modificadores podem sair).</li>
      <li>Clique em <b>Novo item</b>: ele começa <b>Normal</b>, sem modificadores.</li>
      <li>Clique numa currency à esquerda para usar no item. Nada é gasto de verdade: é só um simulador.</li></ol>`],
    ['Raridade e espaço', `<ul><li><b>Normal</b>: sem modificadores.</li><li><b>Mágico</b>: até 1 prefixo (P) e 1 sufixo (S).</li>
      <li><b>Raro</b>: até 3 prefixos e 3 sufixos (joias: 2 e 2).</li><li>Dois modificadores da mesma família nunca ficam juntos.</li>
      <li>O <b>T1</b> é o melhor tier daquele tipo; quanto maior o número, mais fraco.</li></ul>`],
    ['Orbes principais', `<ul><li><b>Transmutação</b>: normal → mágico com 1 modificador.</li><li><b>Aumento</b>: +1 modificador num mágico com espaço.</li>
      <li><b>Real (Regal)</b>: mágico → raro, +1 modificador.</li><li><b>Alquimia</b>: normal ou mágico → raro com 4 modificadores.</li>
      <li><b>Exaltado</b>: +1 modificador num raro.</li><li><b>Caos</b>: tira 1 aleatório e põe 1 novo.</li>
      <li><b>Anulação</b>: tira 1 aleatório.</li><li><b>Divina</b>: sorteia de novo os valores.</li>
      <li><b>Fratura</b>: num raro com 4+ modificadores, trava 1 para sempre (nada mais tira nem muda ele).</li>
      <li><b>Vaal</b>: corrompe o item com um resultado imprevisível; depois disso, só runas.</li><li><b>Espelho</b>: cópia espelhada, que não aceita mais nada.</li></ul>`],
    ['Maior e Perfeito', `As versões <b>Maior</b> e <b>Perfeito</b> das orbes só sorteiam modificadores a partir de um nível (o número no canto do ícone, ex.: <b>35+</b>, <b>50+</b>). Servem para fugir dos tiers fracos.`],
    ['Essências, ligas e emoções', `<ul><li><b>Essência</b> (menor, normal, maior): transforma um mágico em raro com um <b>modificador garantido</b> para aquela base.</li>
      <li><b>Essência perfeita / corrompida</b> e <b>Liga</b>: num raro, tiram 1 aleatório e põem o garantido.</li>
      <li><b>Emoções líquidas</b>: o mesmo, para joias.</li></ul>A essência só aparece como utilizável se a base aceita aquele modificador.`],
    ['Presságios', `Clique num presságio para <b>ativar</b> (ele fica na lista "Presságios ativos"). A próxima currency certa usa o presságio e ele some. Exemplos:
      <ul><li><b>Exaltação Canhota/Destra</b>: o próximo Exaltado põe só prefixo/sufixo.</li><li><b>Exaltação Maior</b>: o próximo Exaltado põe 2.</li>
      <li><b>Anulação Canhota/Destra</b>: a próxima Anulação tira só prefixo/sufixo.</li><li><b>Desbaste</b>: o próximo Caos tira o de menor nível.</li></ul>
      Passe o mouse no presságio para ver o que ele faz.`],
    ['Abismo', `<ol><li>Num <b>raro com espaço</b>, use um <b>osso</b>: mandíbula (arma/aljava), costela (armadura), clavícula (anel/amuleto/cinto) ou crânio (joia). O osso <b>antigo</b> garante nível 40+, o <b>roído</b> só serve até o nível 64.</li>
      <li>Aparece um <b>modificador profano oculto</b>. Use o <b>Poço das Almas</b> para revelar.</li>
      <li>Escolha uma das <b>3 opções</b>. Com o <b>Presságio dos Ecos Abissais</b> ativo ao revelar, dá para sortear as opções de novo uma vez.</li></ol>
      Presságios do Soberano/Suserano/Sangue-Negro garantem a facção; Necromancia Canhota/Destra escolhe o lado.`],
    ['Qualidade, soquetes e runas', `<ul><li>Pedra de amolar (arma marcial), gravador (arma de conjurador), sucata (armadura): <b>+5%</b> no normal, +2% no mágico, +1% no raro, até 20%.</li>
      <li><b>Catalisador</b>: qualidade de um tipo (vida, mana...) em anel/amuleto.</li><li><b>Orbe do Artífice</b>: +1 soquete (arma marcial, varinha, cajado ou armadura).</li>
      <li><b>Runa / núcleo</b>: ocupa um soquete livre.</li></ul>`],
    ['Chances e alvos', `<ul><li>A aba <b>Modificadores</b> mostra a chance de cada tipo sair <b>na próxima tentativa</b> com a currency escolhida (somando os tiers). Clique no tipo para ver os tiers.</li>
      <li>Marque <b>☆</b> no que você quer: a aba <b>Alvos</b> mostra a chance de cada orb acertar um deles.</li>
      <li><b>Copiar regex para o jogo</b> monta a busca da caixa de pesquisa do PoE2 (baú, vendedor) com os seus alvos.</li></ul>
      As chances são estimativas da comunidade: o jogo não publica os pesos reais.`],
    ['Montar à mão, histórico', `<ul><li><b>Montar à mão</b>: clique num modificador da lista para pôr no item; no item, ✕ tira e 🔒 fratura. Bom para montar o item que você já tem e testar a partir dele.</li>
      <li><b>Desfazer</b> volta um passo; o <b>Histórico</b> volta para qualquer passo; <b>Recomeçar</b> volta ao item original.</li></ul>`],
    ['Busca e regex', `Todas as buscas (currency, modificadores e este guia) aceitam <b>texto</b> ou <b>regex</b>, em português ou inglês. Exemplos:
      <ul><li><code>vida|life</code>: vida em qualquer idioma.</li><li><code>resist.*(fogo|fire)</code>: resistência a fogo.</li>
      <li><code>^\\+</code>: modificadores que começam com "+".</li><li><code>exalt</code>: todas as orbes exaltadas.</li></ul>
      Se a regex tiver erro, a busca vira texto simples.`]
  ],
  en: [
    ['Getting started', `<ol><li>Pick the <b>item type</b>, the <b>base</b> and the <b>item level</b> (the level limits which modifiers can roll).</li>
      <li>Click <b>New item</b>: it starts <b>Normal</b>, with no modifiers.</li><li>Click a currency on the left to use it on the item. Nothing is really spent: it is a simulator.</li></ol>`],
    ['Rarity and room', `<ul><li><b>Normal</b>: no modifiers.</li><li><b>Magic</b>: up to 1 prefix (P) and 1 suffix (S).</li><li><b>Rare</b>: up to 3 prefixes and 3 suffixes (jewels: 2 and 2).</li>
      <li>Two modifiers of the same family never sit together.</li><li><b>T1</b> is the best tier of that type; the higher the number, the weaker.</li></ul>`],
    ['Main orbs', `<ul><li><b>Transmutation</b>: normal → magic with 1 modifier.</li><li><b>Augmentation</b>: +1 modifier on a magic item with room.</li>
      <li><b>Regal</b>: magic → rare, +1 modifier.</li><li><b>Alchemy</b>: normal or magic → rare with 4 modifiers.</li><li><b>Exalted</b>: +1 modifier on a rare.</li>
      <li><b>Chaos</b>: removes 1 random and adds 1 new.</li><li><b>Annulment</b>: removes 1 random.</li><li><b>Divine</b>: rerolls the values.</li>
      <li><b>Fracturing</b>: on a rare with 4+ modifiers, locks 1 forever.</li><li><b>Vaal</b>: corrupts with an unpredictable result; after that, only runes.</li><li><b>Mirror</b>: mirrored copy that accepts nothing else.</li></ul>`],
    ['Greater and Perfect', `<b>Greater</b> and <b>Perfect</b> orbs only roll modifiers from a minimum level (the number on the icon corner, e.g. <b>35+</b>, <b>50+</b>), skipping weak tiers.`],
    ['Essences, alloys and emotions', `<ul><li><b>Essence</b> (lesser, normal, greater): magic → rare with a <b>guaranteed modifier</b> for that base.</li>
      <li><b>Perfect / corrupted essence</b> and <b>Alloy</b>: on a rare, remove 1 random and add the guaranteed one.</li><li><b>Liquid emotions</b>: the same, for jewels.</li></ul>`],
    ['Omens', `Click an omen to <b>activate</b> it (it shows under "Active omens"). The next matching currency uses it up. Hover an omen to see what it does.`],
    ['Abyss', `<ol><li>On a <b>rare with room</b>, use a <b>bone</b>: jawbone (weapon/quiver), rib (armour), collarbone (ring/amulet/belt) or cranium (jewel). <b>Ancient</b> bones guarantee level 40+, <b>gnawed</b> ones only work up to item level 64.</li>
      <li>A <b>hidden desecrated modifier</b> appears. Use the <b>Well of Souls</b> to reveal it.</li><li>Pick one of <b>3 options</b>. With <b>Omen of Abyssal Echoes</b> active when revealing, you can reroll them once.</li></ol>`],
    ['Quality, sockets and runes', `<ul><li>Whetstone (martial weapon), etcher (caster weapon), scrap (armour): <b>+5%</b> on normal, +2% magic, +1% rare, up to 20%.</li>
      <li><b>Catalyst</b>: quality of one type (life, mana...) on rings/amulets.</li><li><b>Artificer's Orb</b>: +1 socket (martial weapon, wand, staff or armour).</li><li><b>Rune / soul core</b>: fills a free socket.</li></ul>`],
    ['Chances and targets', `<ul><li>The <b>Modifiers</b> tab shows the chance of each type rolling <b>on the next try</b> with the chosen currency (tiers summed). Click a type to see its tiers.</li>
      <li>Mark <b>☆</b> on what you want: the <b>Targets</b> tab shows each orb's chance to hit one of them.</li><li><b>Copy regex for the game</b> builds the PoE2 search box string (stash, vendor) for your targets.</li></ul>
      Chances are community estimates: the game does not publish the real weights.`],
    ['Build by hand, history', `<ul><li><b>Build by hand</b>: click a modifier in the list to add it; on the item, ✕ removes and 🔒 fractures.</li>
      <li><b>Undo</b> goes back one step; <b>History</b> goes back to any step; <b>Start over</b> returns to the original item.</li></ul>`],
    ['Search and regex', `Every search (currency, modifiers and this guide) takes <b>text</b> or <b>regex</b>, in English or Portuguese. Examples:
      <ul><li><code>life|vida</code></li><li><code>resist.*(fire|fogo)</code></li><li><code>^\\+</code></li><li><code>exalt</code></li></ul>If the regex has an error, the search falls back to plain text.`]
  ]
};
