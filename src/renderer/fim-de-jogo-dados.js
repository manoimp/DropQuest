// Fim de jogo (aba do Meu próximo passo): o primeiro contato com o endgame, no caminho do guia do canal
// (youtube.com/watch?v=Rmbz89SReVM): Atlas, Waystones, tiers, Torres, árvore do Atlas, mecânicas e chefes.
// Texto geral de propósito: a 1.0 pode mudar Torres e a árvore do Atlas, então dá para trocar só aqui.
// Cada passo: parte (1 a 3), pt/en { t: título, d: texto do cartão, x: explicação do "O que é?" },
// auto (o log confirma: 'atlas' chegou aos mapas, 'mapa' fez o 1º mapa, 'tiers' 10 mapas), res (aviso de resistência
// da build), ir (botão que leva a outra tela) ou oferta (oferece o modo Intermediário).
(function (raiz) {
  const VIDEO = 'https://www.youtube.com/watch?v=Rmbz89SReVM';
  const META_MAPAS = 10;
  const PARTES = [
    { pt: 'Parte 1 · Primeiros mapas', en: 'Part 1 · First maps' },
    { pt: 'Parte 2 · Entender o Atlas', en: 'Part 2 · Understand the Atlas' },
    { pt: 'Parte 3 · O seu objetivo', en: 'Part 3 · Your goal' }
  ];
  const PASSOS = [
    { id: 'atlas', parte: 1, auto: 'atlas',
      pt: { t: 'Conheça o Atlas', d: 'Um mapa enorme de exploração. Cada ponto é uma área com monstros, chefes e loot, e você escolhe o próprio caminho.',
        x: 'O Atlas é o mapa do endgame. Cada ponto dele é uma área que você pode visitar para enfrentar monstros e chefes e conseguir equipamentos e moedas. Diferente da campanha, aqui você escolhe o caminho e o que quer explorar.' },
      en: { t: 'Meet the Atlas', d: 'A huge exploration map. Each point is an area with monsters, bosses and loot, and you pick your own path.',
        x: 'The Atlas is the endgame map. Each point is an area you can visit to fight monsters and bosses and get gear and currency. Unlike the campaign, here you choose the path and what you want to explore.' } },
    { id: 'waystone', parte: 1, auto: 'mapa',
      pt: { t: 'A Pedra-guia é a chave', n: 'Waystone', d: 'Coloque no Map Device (Dispositivo de Mapas), escolha a área e entre. Cada mapa concluído abre novos caminhos.',
        x: 'A Pedra-guia (Waystone) funciona como a chave de um mapa. Você coloca ela no Map Device, escolhe uma área disponível no Atlas e entra. Cada mapa que você conclui ajuda a avançar pelo Atlas e abre caminhos novos.' },
      en: { t: 'The Waystone is the key', d: 'Put it in the Map Device, pick the area and go in. Each finished map opens new paths.',
        x: 'A Waystone works as the key to a map. You put it in the Map Device, pick an available area on the Atlas and go in. Each map you finish helps you move across the Atlas and opens new paths.' } },
    { id: 'tiers', parte: 1, auto: 'tiers',
      pt: { t: 'Comece pelos tiers baixos', d: 'Quanto maior o tier, mais fortes os monstros e melhores as recompensas. Suba aos poucos, no ritmo do seu personagem.',
        x: 'Cada Pedra-guia tem um tier, o nível dela. Quanto maior o tier, mais fortes os monstros e melhores as recompensas. A progressão começa nos primeiros tiers e sobe aos poucos, conforme o seu personagem fica mais forte.' },
      en: { t: 'Start with low tiers', d: 'The higher the tier, the stronger the monsters and the better the rewards. Go up little by little, at your character\'s pace.',
        x: 'Each Waystone has a tier, its level. The higher the tier, the stronger the monsters and the better the rewards. Progress starts at the first tiers and goes up little by little as your character gets stronger.' } },
    { id: 'estoque', parte: 1,
      pt: { t: 'Guarde Pedras-guia', n: 'Waystones', d: 'Elas se gastam ao usar. Mantenha um estoque no baú para não parar no meio do Atlas.',
        x: 'As Pedras-guia são consumíveis: cada uma abre um mapa e some. Por isso, pegue as que caírem e guarde um estoque no baú. Sem Pedra-guia, você para de avançar no Atlas.' },
      en: { t: 'Keep Waystones', d: 'They are used up. Keep a stock in your stash so you don\'t get stuck in the middle of the Atlas.',
        x: 'Waystones are consumables: each one opens a map and is gone. So pick up the ones that drop and keep a stock in your stash. Without Waystones, you stop moving across the Atlas.' } },
    { id: 'risco', parte: 2,
      pt: { t: 'Risco e recompensa', d: 'Os modificadores da Pedra-guia deixam o mapa mais difícil e mais rico. No começo, só o que o personagem aguenta.',
        x: 'A Pedra-guia pode ter modificadores que deixam o mapa mais difícil e, em troca, melhoram as recompensas. A parte importante é equilibrar: não adianta um mapa muito difícil se o personagem ainda não aguenta os monstros. No começo, vá com calma.' },
      en: { t: 'Risk and reward', d: 'Waystone modifiers make the map harder and richer. Early on, only what your character can handle.',
        x: 'A Waystone can have modifiers that make the map harder and, in return, improve the rewards. The key is balance: a very hard map is no good if your character can\'t handle the monsters yet. Take it easy at first.' } },
    { id: 'torres', parte: 2,
      pt: { t: 'Torres Precursoras', n: 'Precursor Tower', d: 'Revelam áreas novas e aumentam a sua visão do Atlas. Esse sistema pode mudar na 1.0.',
        x: 'As Torres Precursoras (Precursor Tower) revelam áreas novas do Atlas e aumentam o que você enxerga dele. Elas já funcionaram de outro jeito e podem mudar de novo na 1.0, então o importante é saber que ajudam a abrir o mapa.' },
      en: { t: 'Precursor Towers', d: 'They reveal new areas and widen your view of the Atlas. This system may change in 1.0.',
        x: 'Precursor Towers reveal new areas of the Atlas and widen what you can see of it. They worked differently before and may change again in 1.0, so the key thing is knowing they help open up the map.' } },
    { id: 'arvore', parte: 2,
      pt: { t: 'Árvore de passivas do Atlas', d: 'Como a do personagem: os pontos vêm dos desafios e melhoram as recompensas. Entenda para que serve, sem decorar.',
        x: 'A árvore de passivas do Atlas funciona parecido com a do personagem. Os pontos vêm dos desafios do Atlas e servem para aumentar recompensas, favorecer conteúdos ou deixar os inimigos mais fortes. Ela vai ganhar uma versão nova na 1.0, então entenda a função e não decore os pontos.' },
      en: { t: 'Atlas passive tree', d: 'Like your character\'s: points come from challenges and improve rewards. Learn what it is for, no need to memorize.',
        x: 'The Atlas passive tree works like your character\'s. Points come from Atlas challenges and are used to raise rewards, favour some content or make enemies stronger. It gets a new version in 1.0, so learn what it does instead of memorizing the points.' } },
    { id: 'mecanica', parte: 2, mecs: true, ir: 'mecanicas',
      pt: { t: 'Escolha uma mecânica', d: 'Cada uma tem objetivo, recompensa e árvore própria. Comece conhecendo uma só.',
        x: 'No Atlas aparecem mecânicas como Breach (Fenda), Delirium (Delírio), Ritual, Expedition (Expedição) e Abyss (Abismo). Cada uma tem objetivo, desafio, recompensa e até árvore de passivas própria. Não precisa aprender tudo de uma vez: escolha uma para conhecer primeiro.' },
      en: { t: 'Pick one mechanic', d: 'Each has its own goal, reward and tree. Start by learning just one.',
        x: 'On the Atlas you find mechanics like Breach, Delirium, Ritual, Expedition and Abyss. Each has its own goal, challenge, reward and even its own passive tree. No need to learn everything at once: pick one to learn first.' } },
    { id: 'defesa', parte: 3, res: true,
      pt: { t: 'Fortaleça, não só o dano', d: 'Resistências, vida e defesa precisam subir junto com os tiers, ou os monstros passam a te derrubar.',
        x: 'O endgame é também o momento de aperfeiçoar o personagem: equipamentos melhores, atributos e resistências. Conforme os tiers sobem, os monstros ficam mais perigosos, então não olhe só para o dano. Vida, defesa e resistências (o ideal é 75%) precisam acompanhar.' },
      en: { t: 'Get tougher, not just stronger', d: 'Resistances, life and defence must grow with the tiers, or monsters start taking you down.',
        x: 'The endgame is also when you polish your character: better gear, attributes and resistances. As tiers go up, monsters get more dangerous, so don\'t look only at damage. Life, defence and resistances (75% is the goal) must keep up.' } },
    { id: 'fortaleza', parte: 3,
      pt: { t: 'Fortaleza Precursora e Cidadelas', d: 'Uma sequência própria de mapas e áreas especiais no caminho dos grandes confrontos.',
        x: 'Pelo Atlas você encontra estruturas antigas e objetivos da história do endgame. A Fortaleza Precursora tem uma sequência própria de mapas e desafios, e as Cidadelas são áreas especiais no caminho de certos confrontos.' },
      en: { t: 'Precursor Fortress and Citadels', d: 'Their own sequence of maps and special areas on the way to the big fights.',
        x: 'Across the Atlas you find ancient structures and endgame story goals. The Precursor Fortress has its own sequence of maps and challenges, and Citadels are special areas on the way to certain fights.' } },
    { id: 'pinnacle', parte: 3,
      pt: { t: 'Chefes Pinnacle', d: 'Arbiter of Ashes (Árbitro das Cinzas) e os outros são o objetivo de longo prazo. Vá quando a build estiver forte.',
        x: 'Os chefes Pinnacle, como o Arbiter of Ashes (Árbitro das Cinzas), são os confrontos de mais alto nível. Eles são o objetivo da progressão e dão recompensas importantes. Quando o personagem estiver forte, vale buscar esses chefes e ver até onde a build chega.' },
      en: { t: 'Pinnacle bosses', d: 'Arbiter of Ashes and the others are the long-term goal. Go when your build is strong.',
        x: 'Pinnacle bosses, like the Arbiter of Ashes, are the highest level fights. They are the goal of your progression and give important rewards. Once your character is strong, it is worth chasing them to see how far your build goes.' } },
    { id: 'caminho', parte: 3, oferta: true,
      pt: { t: 'Escolha o seu caminho', d: 'Mecânica favorita, chefes ou farmar currency. Para o farm, o modo Intermediário tem o Meu farm.',
        x: 'O Atlas deixa você seguir pelo que mais gosta: uma mecânica favorita, chefes específicos, ou farmar equipamentos e currency para negociar com outros jogadores. Com o tempo você descobre o que combina com a sua build. Para o farm, o modo Intermediário tem o Meu farm.' },
      en: { t: 'Choose your path', d: 'A favourite mechanic, bosses or farming currency. For farming, Intermediate mode has My farm.',
        x: 'The Atlas lets you follow what you enjoy most: a favourite mechanic, specific bosses, or farming gear and currency to trade with other players. Over time you find out what suits your build. For farming, Intermediate mode has My farm.' } }
  ];
  const MECS = [['Breach', 'Fenda'], ['Delirium', 'Delírio'], ['Ritual', 'Ritual'], ['Expedition', 'Expedição'], ['Abyss', 'Abismo']];
  // lembretes do Jarvimp na aba (tom de lembrete, sem afirmar o que o log não mostra)
  const FALAS = [
    { id: 'ws', pt: 'Hey, se cair uma Pedra-guia, pega! É ela que abre o próximo mapa.', en: 'Hey, if a Waystone drops, grab it! That\'s what opens your next map.' },
    { id: 'mod', pt: 'Mapa com modificador perigoso? No começo, pode pular. Não precisa arriscar.', en: 'Map with a dangerous modifier? Early on, you can skip it. No need to risk it.' },
    { id: 'tier', pt: 'Lembra: subir de tier aos poucos é mais rápido que morrer num mapa forte demais.', en: 'Remember: going up tiers slowly is faster than dying in a map that\'s too hard.' },
    { id: 'mec', pt: 'Viu uma mecânica que curtiu? Clica em "Ver o Top 5" e escolhe uma para aprender.', en: 'Saw a mechanic you liked? Click "See the Top 5" and pick one to learn.' }
  ];
  const LEMBRETES = [
    { id: 'reserva', pt: ['Antes do próximo mapa:', 'confira se tem Pedra-guia de reserva no baú.'], en: ['Before the next map:', 'check that you have spare Waystones in your stash.'] },
    { id: 'perigo', pt: ['Mapa com modificador perigoso?', 'No começo, pule. Não precisa arriscar.'], en: ['Map with a dangerous modifier?', 'Early on, skip it. No need to risk it.'] }
  ];
  const api = { VIDEO, META_MAPAS, PARTES, PASSOS, MECS, FALAS, LEMBRETES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.FIM_JOGO = api;
})(typeof window !== 'undefined' ? window : globalThis);
