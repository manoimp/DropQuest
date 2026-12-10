// "Tenho uma dúvida": o que um jogador iniciante costuma perguntar, por assunto. Cada tópico tem uma explicação curta
// (PT e EN). Com `id`, o botão leva à resposta do Jarvimp sobre o app (assunto do data/guia.json, com "Me leve lá");
// sem `id`, o botão faz a pergunta `q` ao Jarvimp, que responde pelo glossário do jogo ou pela wiki.
// scripts/check.js confere que todo `id` existe no vocabulário do Jarvimp.
(function (raiz) {
  const DUVIDAS = [
    { id: 'pp', ico: 'pp', pt: 'Primeiros passos', en: 'First steps', topicos: [
      { pt: 'Esquivar (rolar)', en: 'Dodge roll', tpt: 'A esquiva (Dodge Roll) tira você do caminho dos golpes. É o que mais salva no começo: role para os lados quando o monstro preparar um ataque forte.', ten: 'Dodge Roll moves you out of the way of attacks. It is what saves you most early on: roll sideways when a monster winds up a big hit.', q: 'dodge roll' },
      { pt: 'Waypoints e checkpoints', en: 'Waypoints and checkpoints', tpt: 'Waypoint (Waypoint) é o portal para viajar entre áreas já visitadas. Checkpoint (Checkpoint) é onde você volta quando morre dentro da área.', ten: 'A Waypoint lets you travel between areas you have visited. A Checkpoint is where you come back when you die inside the area.', q: 'waypoint' },
      { pt: 'Morri, e agora?', en: 'I died, now what?', tpt: 'Você volta no último checkpoint ou na cidade. Antes de voltar para o chefe, confira a vida, as resistências e se a gema principal está no nível certo.', ten: 'You come back at the last checkpoint or in town. Before going back to the boss, check your life, resistances and whether your main gem is at the right level.', q: 'morrendo muito' },
      { pt: 'O HUD do DropQuest', en: 'The DropQuest HUD', tpt: 'A janelinha por cima do jogo com o passo da campanha, as gemas e o mapa da área.', ten: 'The small window over the game with the campaign step, the gems and the area map.', id: 'hud' },
      { pt: 'Jogar com controle', en: 'Playing with a controller', tpt: 'O DropQuest funciona com controle: os atalhos também vão para os botões.', ten: 'DropQuest works with a controller: shortcuts can go on the buttons too.', id: 'controle' }
    ] },
    { id: 'pers', ico: 'pers', pt: 'Personagem', en: 'Character', topicos: [
      { pt: 'Pontos de passiva', en: 'Passive points', tpt: 'Cada nível dá um ponto de passiva, e algumas quests dão pontos extras. Abra a árvore no jogo (P) e siga o caminho da sua build.', ten: 'Each level gives a passive point, and some quests give extra ones. Open the tree in game (P) and follow your build path.', id: 'arvore-hud' },
      { pt: 'Atributos', en: 'Attributes', tpt: 'Força (Strength), Destreza (Dexterity) e Inteligência (Intelligence): itens e gemas pedem um mínimo de cada um para você usar.', ten: 'Strength, Dexterity and Intelligence: items and gems need a minimum of each for you to use them.', q: 'atributos' },
      { pt: 'Vida, mana e escudo', en: 'Life, mana and shield', tpt: 'Vida (Life) acabou, você morre. Mana gasta as habilidades. Escudo de Energia (Energy Shield) absorve dano antes da vida.', ten: 'When Life runs out, you die. Mana pays for skills. Energy Shield takes damage before your life.', q: 'escudo de energia' },
      { pt: 'Resistências', en: 'Resistances', tpt: 'Fogo, gelo e raio (Resistances) diminuem o dano desses elementos. Elas pesam cada vez mais conforme a campanha avança.', ten: 'Fire, cold and lightning Resistances reduce damage of those elements. They matter more and more as the campaign goes on.', q: 'resistencia' },
      { pt: 'Ascendência', en: 'Ascendancy', tpt: 'A Ascendência (Ascendancy) é a especialização da sua classe. Você libera fazendo as Provações (Trials) da campanha.', ten: 'Ascendancy is your class specialization. You unlock it by completing the campaign Trials.', q: 'ascendancy' }
    ] },
    { id: 'gemas', ico: 'gema', pt: 'Gemas e habilidades', en: 'Gems and skills', topicos: [
      { pt: 'Gema sem lapidar', en: 'Uncut gem', tpt: 'A gema sem lapidar (Uncut Skill Gem) vira a habilidade que você escolher. O nível dela decide quais habilidades aparecem.', ten: 'An Uncut Skill Gem becomes the skill you choose. Its level decides which skills you can pick.', q: 'uncut skill gem' },
      { pt: 'Gema de suporte', en: 'Support gem', tpt: 'A gema de suporte (Support Gem) muda como a habilidade funciona: mais dano, mais projéteis, outro efeito.', ten: 'A Support Gem changes how a skill works: more damage, more projectiles, another effect.', q: 'support gem' },
      { pt: 'As gemas da minha build', en: 'My build gems', tpt: 'O DropQuest mostra a próxima gema da sua build para o seu nível, e você marca as que já pegou.', ten: 'DropQuest shows the next gem of your build for your level, and you check the ones you already have.', id: 'gemas-build' },
      { pt: 'Marcar a gema que peguei', en: 'Check a gem I got', tpt: 'O jogo não avisa quando você pega uma gema: é você quem marca, com um atalho ou no app.', ten: 'The game does not say when you get a gem: you check it, with a shortcut or in the app.', id: 'marcar-gema' },
      { pt: 'Espírito', en: 'Spirit', tpt: 'Espírito (Spirit) é gasto por habilidades que ficam ligadas, como auras e lacaios.', ten: 'Spirit is spent by skills that stay on, like auras and minions.', q: 'spirit' }
    ] },
    { id: 'itens', ico: 'espada', pt: 'Itens e equipamento', en: 'Items and gear', topicos: [
      { pt: 'Cores dos itens', en: 'Item colours', tpt: 'Normal (branco), Mágico (azul), Raro (amarelo) e Único (laranja). Quanto mais raro, mais modificadores.', ten: 'Normal (white), Magic (blue), Rare (yellow) and Unique (orange). The rarer, the more modifiers.', q: 'rare item' },
      { pt: 'Esse item presta?', en: 'Is this item any good?', tpt: 'Com o mouse em cima do item no jogo, aperte o atalho do Price Check: aparece o item traduzido e quanto ele vale.', ten: 'With the mouse over the item in game, press the Price Check shortcut: you see the translated item and what it is worth.', id: 'price-check' },
      { pt: 'É melhor que o meu?', en: 'Is it better than mine?', tpt: 'O Comparar item mostra o que melhora e o que piora na sua build. Ele usa a build do Drop Builder.', ten: 'Compare item shows what improves and what gets worse for your build. It uses the Drop Builder build.', id: 'comparar-item' },
      { pt: 'Requisitos do item', en: 'Item requirements', tpt: 'O item pede nível e atributos mínimos. Se faltar, ele aparece em vermelho no jogo e não dá para usar.', ten: 'Items need a minimum level and attributes. If you are short, the requirement shows in red in game and you cannot use it.', q: 'requirements' },
      { pt: 'Encaixes e runas', en: 'Sockets and runes', tpt: 'Alguns itens têm encaixes (Sockets) para runas (Runes), que dão bônus extras.', ten: 'Some items have Sockets for Runes, which give extra bonuses.', q: 'rune' }
    ] },
    { id: 'moedas', ico: 'moeda', pt: 'Moedas e vendedores', en: 'Currency and vendors', topicos: [
      { pt: 'O que é cada orbe', en: 'What each orb does', tpt: 'As moedas do jogo (orbes) mudam os itens: Transmutation, Augmentation, Regal, Exalted… O Jarvimp explica cada uma pelo nome.', ten: 'The game currency (orbs) changes items: Transmutation, Augmentation, Regal, Exalted… Jarvimp explains each by name.', q: 'exalted orb' },
      { pt: 'O que vale guardar', en: 'What is worth keeping', tpt: 'Orbe Divina (Divine Orb) e Orbe Exaltada (Exalted Orb) valem muito: guarde. Os preços de hoje ficam na Economia.', ten: 'Divine Orb and Exalted Orb are worth a lot: keep them. Today\'s prices are in Economy.', id: 'economia' },
      { pt: 'Vendedores da cidade', en: 'Town vendors', tpt: 'Na cidade, os vendedores compram o que você não usa e vendem itens e gemas. Vale passar neles a cada volta.', ten: 'In town, vendors buy what you do not use and sell items and gems. Worth a visit every time you go back.', q: 'vendor' },
      { pt: 'Frascos', en: 'Flasks', tpt: 'Os frascos (Flasks) de vida e mana enchem de novo matando monstros. Troque por um maior quando cair.', ten: 'Life and mana Flasks refill as you kill monsters. Swap for a bigger one when it drops.', q: 'flask' },
      { pt: 'Simular um craft', en: 'Try a craft', tpt: 'No Crafting dá para testar moedas num item sem gastar nada (tela do modo Intermediário).', ten: 'In Crafting you can try currency on an item without spending anything (an Intermediate mode screen).', id: 'crafting' }
    ] },
    { id: 'campanha', ico: 'campanha', pt: 'Campanha e quests', en: 'Campaign and quests', topicos: [
      { pt: 'Para onde eu vou?', en: 'Where do I go?', tpt: 'O próximo passo da campanha fica no Meu próximo passo e na Campanha, e muda sozinho quando você entra na próxima área.', ten: 'The next campaign step is in My next step and in Campaign, and it changes on its own when you enter the next area.', id: 'campanha' },
      { pt: 'Entregar a quest', en: 'Turn in the quest', tpt: 'Pegou um item de quest? Volte para a cidade e fale com o NPC: muitas quests dão recompensa só depois da entrega.', ten: 'Picked up a quest item? Go back to town and talk to the NPC: many quests only reward you after you turn them in.', q: 'quest reward' },
      { pt: 'Quests que dão passivas', en: 'Quests that give passives', tpt: 'Algumas quests dão pontos de passiva ou resistência. O DropQuest mostra o prêmio de cada passo.', ten: 'Some quests give passive points or resistance. DropQuest shows the reward of each step.', id: 'campanha' },
      { pt: 'Cronômetro e speedrun', en: 'Timer and speedrun', tpt: 'O app conta o tempo de cada ato e compara com o seu melhor tempo, se você quiser.', ten: 'The app times each act and compares it with your best time, if you want.', id: 'cronometro' },
      { pt: 'Fim da campanha', en: 'End of the campaign', tpt: 'Depois da campanha começam os mapas do Atlas (endgame). O modo Intermediário do DropQuest é feito para essa fase.', ten: 'After the campaign come the Atlas maps (endgame). DropQuest\'s Intermediate mode is made for that stage.', id: 'drop-atlas' }
    ] },
    { id: 'combate', ico: 'caveira', pt: 'Combate e chefes', en: 'Combat and bosses', topicos: [
      { pt: 'Ler o ataque do chefe', en: 'Read the boss attack', tpt: 'Os golpes fortes têm um sinal antes (o chefe para, brilha ou marca o chão). Quando ver, role para fora.', ten: 'Big hits have a tell first (the boss pauses, glows or marks the ground). When you see it, roll out.', q: 'boss' },
      { pt: 'Atordoamento', en: 'Stun', tpt: 'Levar muito dano de uma vez enche a barra de atordoamento (Heavy Stun) e deixa você parado. Não fique na frente dos golpes fortes.', ten: 'Taking a lot of damage at once fills the Heavy Stun bar and leaves you stuck. Stay out of big hits.', q: 'heavy stun' },
      { pt: 'Dano elemental', en: 'Elemental damage', tpt: 'Chefe de fogo machuca mais sem resistência a fogo. Confira as resistências antes de enfrentar.', ten: 'A fire boss hurts more without fire resistance. Check your resistances before the fight.', q: 'resistance' },
      { pt: 'Fraquezas dos chefes', en: 'Boss weaknesses', tpt: 'Na Campanha, cada chefe mostra a fraqueza, as resistências e o tipo de dano.', ten: 'In Campaign, each boss shows its weakness, resistances and damage type.', id: 'campanha' },
      { pt: 'Morrendo muito?', en: 'Dying a lot?', tpt: 'Confira três coisas: vida, resistências e o nível da gema principal. Se a área está bem acima do seu nível, suba um pouco antes.', ten: 'Check three things: life, resistances and your main gem level. If the area is well above your level, level up a bit first.', q: 'resistance' }
    ] },
    { id: 'app', ico: 'tecla', pt: 'Usar o DropQuest', en: 'Using DropQuest', topicos: [
      { pt: 'Importar uma build', en: 'Import a build', tpt: 'Em Builds Importadas, importe uma build do Mobalytics ou do PoB e use no HUD.', ten: 'In Imported builds, import a Mobalytics or PoB build and use it on the HUD.', id: 'importar-build' },
      { pt: 'Atalhos', en: 'Shortcuts', tpt: 'Todos os atalhos ficam em Ajustes e podem ser trocados, no teclado e no controle.', ten: 'Every shortcut is in Settings and can be changed, on keyboard and controller.', id: 'atalhos' },
      { pt: 'Trocar de nível', en: 'Change level', tpt: 'Em Ajustes você troca entre Iniciante, Intermediário e Avançado sem perder nada.', ten: 'In Settings you switch between Beginner, Intermediate and Advanced without losing anything.', id: 'menu-ajustes' },
      { pt: 'O app é seguro?', en: 'Is the app safe?', tpt: 'O DropQuest só lê o log do jogo e não mexe no jogo nem na memória dele.', ten: 'DropQuest only reads the game log and does not touch the game or its memory.', id: 'seguranca' },
      { pt: 'Ligar a IA do Jarvimp', en: 'Turn on Jarvimp\'s AI', tpt: 'Com a sua chave da OpenAI em Ajustes, o Jarvimp responde qualquer pergunta, não só as palavras do Glossário.', ten: 'With your OpenAI key in Settings, Jarvimp answers any question, not just the Glossary words.', id: 'guia-ia' }
    ] }
  ];
  const api = { DUVIDAS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.DUVIDAS = DUVIDAS;
})(typeof window !== 'undefined' ? window : globalThis);
