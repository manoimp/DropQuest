// Tela de Crafting. Duas vistas que dividem o mesmo baú de currencies (à esquerda):
//   Bancada   = escolher a base e craftar o item, com as chances, alvos, Abismo por facção e histórico;
//   Inventário = o boneco do personagem (Swap I e II) e o inventário embaixo, no estilo do Path of Exile 2:
//                cada slot mostra as currencies usadas no item, em ordem, e as cores delas; o conjunto equipado
//                soma vida, defesas e resistências.
// Currency: clique = escolhe e mostra a descrição · botão direito = usa no item da bancada · segurar e arrastar até
// um item = usa nele (o item acende com a borda vermelha). Itens: arrastar entre o inventário e os slots, botão
// direito equipa/guarda, ✕ apaga, Shift em cima compara com o equipado. Clonar item = o texto do Ctrl+C do jogo.
// Regras: craft-motor.js · números: craft-calc.js · Ctrl+C: craft-texto.js · guia: craft-guia.js.
(function () {
  const esc = window.esc;
  const T = {
    pt: { tit: 'Crafting', sub: 'Teste currencies, essences e omens num item sem gastar nada.', carregando: 'Carregando os dados de crafting…',
      classe: 'Tipo de item', base: 'Base', nivel: 'Nível do item', novo: 'Novo item', desfazer: 'Desfazer', refazer: 'Refazer', recomecar: 'Recomeçar', montar: 'Montar à mão',
      montarDica: 'Montar à mão: clique num modificador da lista para pôr no item; no item, ✕ tira e 🔒 fratura.', moeda: 'Seu baú · currency', soUteis: 'Só as que dá para usar agora',
      omensAtivos: 'Presságios ativos', nenhum: 'nenhum', prefixos: 'Prefixos', sufixos: 'Sufixos', possiveis: 'Modificadores', alvos: 'Alvos', historico: 'Histórico', abismo: 'Abismo',
      guia: 'Guia', guiaTit: 'Guia do Crafting', buscaMoeda: 'Buscar currency (texto ou regex)', buscaMod: 'Buscar modificador (texto ou regex)', buscaGuia: 'Buscar no guia (texto ou regex)', regexRuim: 'regex com erro: buscando como texto', copiarRegex: 'Copiar regex para o jogo', copiado: 'Copiado! Cole na caixa de busca do jogo (Ctrl+F no baú ou no vendedor).', regexLonga: 'Passou de 250 caracteres: o jogo corta o resto. Marque menos alvos.', nadaAchado: 'Nada encontrado.', fechar: 'Fechar',
      todos: 'Todos', agrupar: 'Agrupar por tipo (tiers dentro)', prefixo: 'Prefixo', sufixo: 'Sufixo', soPodem: 'Só os que podem sair', chance: 'Chance ≈ por sorteio', nivelMod: 'nv', semAlvos: 'Marque ☆ nos modificadores que você quer: aqui aparece a chance de cada orb acertar um deles na próxima tentativa (na Alquimia, nos 4 sorteios).',
      proxima: 'Chance na próxima tentativa', semHist: 'Nenhum passo ainda.', voltarAqui: 'Voltar para aqui', gastos: 'Gasto', gastoNada: 'nada ainda',
      poco: 'Poço das Almas: escolha o modificador profano', sortear: 'Sortear de novo (Ecos Abissais)', oculto: 'Modificador profano oculto · revele no Poço das Almas',
      corrompido: 'Corrompido', espelhado: 'Espelhado', fraturado: 'fraturado', profano: 'profano', qualidade: 'Qualidade', soquetes: 'Soquetes', req: 'Requer nível', implicito: 'Implícito',
      normal: 'Normal', magic: 'Mágico', rare: 'Raro', unique: 'Único', pesos: 'Chances estimadas pela comunidade (poe2db, Krakenbul, Prohibited Library) · dados do jogo', vaal: { nada: 'O Vaal não mudou nada (mas corrompeu).', encanto: 'O Vaal deu um encantamento de corrupção.', valores: 'O Vaal sorteou os valores de novo.', soquete: 'O Vaal deu um soquete a mais.' },
      vBancada: 'Bancada', vInventario: 'Inventário', clonar: 'Clonar item', clonarDica: 'No jogo, passe o mouse em cima do item e aperte Ctrl+C. Depois clique aqui: o item aparece no inventário com os mesmos modificadores.',
      copiadoAviso: (n, s) => `Item copiado: ${n} (${s}). Aperte Ctrl+V para colar no slot.`, colado: s => `Item colado em ${s}.`, semLugar: 'Sem lugar: o slot e o inventário estão cheios. Libere uma casa.', aloca: 'Aloca:', vincular: 'Vincular ao slot', vincularDica: 'Algumas linhas não foram reconhecidas como prefixo ou sufixo. Vincular leva o item para o slot dele e encaixa as linhas no modelo do app.', vinculado: s => `Item vinculado a ${s}.`, colouPatua: n => `Patuá colado: ${n}.`, frasco: 'Frascos ainda não têm encaixe no Crafting: cole no Drop Builder (clique no encaixe de Frasco e aperte Ctrl+V).', patuaDesconhecido: 'Não achei este patuá nos dados do app.',
      ligarAtualizar: '↻ Atualizar a build',
      ligarFeito: (n, i, j, g) => `Atualizado: "${n}" recebeu ${i} itens, ${j} joia${j === 1 ? '' : 's'} e ${g} habilidade${g === 1 ? '' : 's'}. Mudou algo aqui? Clique em Atualizar a build.`, ligarTit: 'Ligar este equipamento a uma build', ligarNenhuma: '— Nenhuma —', ligarDica: 'Escolha uma build gravada no Drop Builder: o equipamento, as joias (Jewels) e as habilidades daqui entram nela, nos lugares certos.', ligarSim: n => `Ligado a "${n}": ao abrir essa build no Drop Builder, este equipamento entra nela.`, ligarSem: 'Salve uma build no Drop Builder (Minhas builds) para poder ligar este equipamento a ela.',
      testar: 'Testar na build', testarDica: 'Coloca este item na build aberta no Drop Builder (no PoB) e compara DPS, vida e resistências com o item atual.', testando: 'Calculando na build...', testarSemBuild: 'Nenhuma build aberta no Drop Builder. Abra ou importe uma build lá e teste de novo.', testarSemSlot: 'Este tipo de item não tem slot na build.', testeTit: 'Teste na build (PoB)', buildAberta: 'Build aberta no Drop Builder', testeSlot: (s, n) => `Slot: ${s}${n ? ' · no lugar de ' + n : ''}`, testeAntes: 'Antes', testeCom: 'Com este item', testeDif: 'Diferença', testeUsar: 'Usar este item na build', testeMantido: 'Item colocado na build do Drop Builder.', melhor: '▲ Fica melhor: mais dano sem perder vida.', pior: '▼ Fica pior: menos dano e menos vida.', igual: '= Quase igual ao item atual.', troca: '◆ Troca: ganha num lado e perde no outro. Veja a tabela.', ehp: 'Vida efetiva', addCopia: 'Salvar item', addCopiaDica: 'Salva este item, do jeito que está craftado, no inventário (fica guardado enquanto o DropQuest estiver aberto).', addBranco: 'Item branco no inventário', addBrancoDica: 'Guarda esta base, sem nenhum modificador, no inventário.', addCopiaOk: 'Item salvo no inventário.', addBrancoOk: 'Item branco guardado no inventário.', compPob: 'Comparar com os itens do PoB (build do Drop Builder)', compPobOk: n => `Segure Shift em cima de um item: ele é comparado com o item da build no mesmo slot (${n} itens lidos).`, compPobSem: 'Nenhum item na build aberta no Drop Builder: abra ou importe uma build lá.',
      soqVazio: 'Soquete vazio', modsUnico: 'Modificadores do único', modsUnicoDica: 'fixos do item: no jogo único não tem prefixo nem sufixo', soqNenhum: 'Esta base não tem soquetes no jogo.', soqMax: (m, c) => `máximo ${m} nesta base${c ? ' (corrompido: +1)' : ''}`, buscaBase: 'Buscar base ou joia única pelo nome (ex.: Diamante, Anel de Ouro, Megalomaniac)', unicaDe: b => `Única · ${b}`, joiasUnicas: 'Joias Únicas (Unique Jewels)', modoBases: 'Bases', modoUnicos: 'Únicos', itensDe: 'Itens', semUnicos: 'Nenhum único deste tipo no banco de dados (Ajustes › Atualizar Banco de Dados traz os do patch).', patuas: 'Patuás', patua: 'Patuá', patuaEscolher: 'Clique para escolher um patuá', patuaEscolherT: n => `Patuá ${n}: escolha`, patuaInfo: (d, u, m, n) => `Dura ${d} s · gasta ${u} de ${m} cargas · nível ${n}`, gemasSoq: 'Soquetes de gema', gemaPrincipal: 'Gema principal (habilidade): clique para escolher', gemaSuporte: 'Gema de suporte: clique para escolher', gemaMais: 'Liberar mais um soquete (até 20)', gemaMenos: 'Tirar o último soquete', gemaHab: 'Habilidades', gemaSup: 'Suportes', gemaEscolherT: n => `Soquete ${n}: escolha a gema`, buscar: 'Buscar pelo nome', tirar: 'Tirar', unicaCriada: 'Joia única criada NÃO identificada. Use o Pergaminho de Sabedoria (em Orbes) para identificar; a Orbe Vaal funciona mesmo sem identificar.', naoId: 'Não identificado', naoIdDica: 'Use o Pergaminho de Sabedoria para revelar os modificadores.', naBuild: 'Na build (Drop Builder)', lendoBuild: 'Lendo a build do Drop Builder...', semNaBuild: 'A build aberta no Drop Builder não tem item nesse tipo de slot.', altDica: 'Segure Shift em cima de um item para comparar com o equipado aqui; segure Alt para comparar com o item da build do Drop Builder.', espelhoCopia: 'Mirror of Kalandra: a cópia espelhada foi para o inventário (o item da bancada continua igual).', tirarMod: 'Tirar este modificador (Desfazer volta)', cmpEste: 'este item é melhor', cmpBuild: 'o da build é melhor', cmpEquip: 'o equipado é melhor', afixosTit: 'Afixos', afixosSub: 'Clique no tier ou segure e arraste até o item', afixoDica: 'Clique para pôr no item · segure e arraste até o item', afixoGrupoDica: 'Arraste até o item: entra o maior tier que o nível do item permite · clique para ver os tiers', afixoCheio: 'Sem espaço: tire um modificador (✕ no item) para pôr outro.', itemErro: 'Este item não pôde ser mostrado (dado antigo). Apague com o ✕.', telaErro: 'O Crafting não conseguiu abrir com o inventário salvo.', zerarInv: 'Abrir com inventário vazio', zerarInvDica: 'O inventário atual fica guardado num arquivo de backup (craft-inventario-backup.json), nada se perde. O erro foi anotado no travamentos.log.', resTit: 'Resistências', resAlvo: '75% é o necessário', apagarCurto: 'Apagar item', apagarConf: 'Apagar o item da bancada? Não dá para desfazer.',
      copiouCtrlC: n => `Item copiado: ${n}. Aperte Ctrl+V no Drop Builder (num encaixe) ou aqui no Crafting.`, colarAqui: 'Clique aqui e aperte Ctrl+V para colar um item copiado (do jogo ou do Drop Builder)', colarTem: n => `Item copiado: ${n}. Clique aqui e aperte Ctrl+V para abrir na Bancada`,
      paraBancada: 'Copiar item para a Bancada', bancadaDica: 'Passe o mouse num item (no jogo ou no Drop Builder) e aperte Ctrl+C. Depois clique aqui (ou Ctrl+V): o item abre na Bancada para você craftar, tirar e trocar modificadores.', naBancada: n => `${n} aberto na Bancada: pode craftar à vontade.`,
      clonado: 'Item clonado do jogo.', clonarNada: 'Nada de item copiado. No jogo, passe o mouse em cima do item e aperte Ctrl+C, depois clique em Clonar item.', clonarBase: 'Não achei a base deste item nos dados do Crafting.', clonarExtras: n => `${n} linha${n === 1 ? '' : 's'} sem modificador conhecido (ficam como texto).`,
      usar: 'Usar no item', ativar: 'Ativar', desativar: 'Desativar', podeUsar: 'Dá para usar no item agora', naoPode: 'Não dá para usar no item agora', comoUsar: 'Clique = ver · botão direito = usar no item · segure e arraste até um item',
      minNivel: n => `Só modificadores de nível ${n}+`, semDesc: 'Sem descrição nos dados do jogo.',
      calc: 'Cálculo do item', calcBase: 'base', desdeUltimo: 'último passo', danoFis: 'Dano físico', danoFogo: 'Dano de fogo', danoFrio: 'Dano de frio', danoRaio: 'Dano de raio', danoCaos: 'Dano de caos',
      aps: 'Ataques por segundo', crit: 'Chance de crítico', critBonus: 'Bônus de dano crítico', pdps: 'DPS físico', edps: 'DPS elemental', cdps: 'DPS de caos', dps: 'DPS total',
      armour: 'Armadura', evasion: 'Evasão', es: 'Escudo de energia', ward: 'Ward (Runic Ward)', block: 'Bloqueio', spirit: 'Espírito', life: 'Vida', mana: 'Mana', str: 'Força', dex: 'Destreza', int: 'Inteligência', move: 'Velocidade de movimento',
      fire: 'Fogo', cold: 'Frio', light: 'Raio', chaos: 'Caos',
      boneco: 'Equipamento', guardados: 'Inventário · itens criados, clonados e guardados', swap: 'Swap', vazio: 'VAZIO', equipado: 'Equipado', esteItem: 'Este item', semEquipado: 'Nada equipado neste slot',
      shiftDica: 'Segure Shift em cima de um item para comparar com o equipado.', invDica: 'Arraste os itens entre o inventário e o equipamento · botão direito equipa/guarda · ✕ apaga · arraste uma currency até um item para usar nele.',
      resists: 'Resistências · no máximo', defesas: 'Vida e defesas', atributos: 'Atributos', corBrasa: 'Cor da brasa = raridade', abismoCor: 'Abismo', corrCor: 'Corrompido',
      apagarItem: 'Apagar o item', apagado: 'Item apagado.', bauCheio: 'O inventário está cheio (40 itens): apague ou equipe um item antes de criar outro.', naoCabe: 'Este item não vai nesse slot.', atual: 'Na bancada',
      fac: { ulaman: 'Ulaman', amanamu: 'Amanamu', kurgal: 'Kurgal' }, abismoDica: 'O que cada facção pode trazer nesta base (o osso põe o profano escondido; o Poço das Almas revela 3 opções).', semAbismo: 'Esta base não tem modificadores profanos.',
      slots: { arma: 'Arma', sec: 'Mão secundária', elmo: 'Elmo', corpo: 'Peitoral', luvas: 'Luvas', botas: 'Botas', cinto: 'Cinto', amuleto: 'Amuleto', anel: 'Anel', joia: 'Joia' }, joiasArvore: 'Engastes de joia (Jewels)', gpk: { mostrar: 'Mostrar', cor: 'Cor', tag: 'Tag', ordenar: 'Ordenar', todas: 'Todas', cats: { hab: 'Habilidades', esp: 'Espírito', meta: 'Meta-gemas', item: 'De itens e armas', asc: 'Da ascendência', sup: 'Suportes' }, cores: { r: 'Vermelha', g: 'Verde', b: 'Azul', w: 'Sem cor' }, tier: 'Tier', nome: 'Nome A–Z', res: n => n + (n === 1 ? ' resultado' : ' resultados'), fonte: 'Dados: poe2db.tw (PT-BR)', tipoHab: 'Gema de Habilidade', tipoSup: 'Gema de Suporte', qual: 'Efeitos da qualidade', nivel: 'Valores do nível 1 ao 20', atr: { r: 'Vermelha · Força', g: 'Verde · Destreza', b: 'Azul · Inteligência', w: 'Sem cor' }, buscar: 'Buscar gema pelo nome ou tag' }, gemasTit: 'Gemas', gemaDaAsc: 'da ascendência', gemaDaAscDica: 'Habilidade que a passiva da ascendência da build dá: coloque os suportes aqui', gemasHabT: 'Habilidades', gemasSupT: 'Suportes', gemaCriar: 'criar', gemaCriarDica: 'Liberar uma linha nova de gema (até 15)', gemaTirarLinha: 'Tirar esta linha', gemaVazia: 'Escolher habilidade', supVazio: 'Escolher suporte', gemasDica: 'Clique num círculo para escolher a gema; cada habilidade tem 5 suportes.', joiaMais: 'Liberar mais um encaixe de joia (a árvore tem 18)', joiaMenos: 'Tirar o último encaixe (a joia dele volta para o inventário)', joiaDica: 'Arraste uma joia do inventário até um encaixe, ou clique com o botão direito na joia.',
      erros: { 'precisa-normal': 'Precisa de um item normal.', 'precisa-magico': 'Precisa de um item mágico.', 'precisa-raro': 'Precisa de um item raro.', 'precisa-normal-magico': 'Precisa de um item normal ou mágico.', 'precisa-magico-raro': 'Precisa de um item mágico ou raro.',
        cheio: 'Não há espaço para outro modificador.', 'sem-mod': 'Nenhum modificador pode sair neste item.', 'nada-remover': 'Nada para remover.', 'sem-mods': 'O item não tem modificadores.', 'precisa-4-mods': 'Precisa de um raro com pelo menos 4 modificadores.',
        'ja-fraturado': 'O item já tem um modificador fraturado.', 'base-errada': 'Não serve para esta base.', 'sem-espaco': 'Sem espaço para o modificador garantido.', 'qualidade-max': 'A qualidade já está no máximo.', 'soquetes-max': 'Já tem o máximo de soquetes.',
        'nao-identificado': 'O item não está identificado: use o Pergaminho de Sabedoria (ou a Orbe Vaal).', 'ja-identificado': 'O item já está identificado.', 'sem-soquete-livre': 'Precisa de um soquete livre.', corrompido: 'O item está corrompido.', espelhado: 'O item está espelhado.', 'ja-profano': 'Já tem um modificador profano para revelar.', 'nivel-alto': 'O nível do item é alto demais para este osso.',
        'nada-revelar': 'Nada para revelar: use um osso antes.', 'sem-eco': 'Precisa do Presságio dos Ecos Abissais ativo ao revelar.', 'ja-revelado': 'Já revelado: escolha uma das opções.', familia: 'Já tem um modificador da mesma família.', 'nao-suportado': 'Ainda não simulado.', unico: 'Item único: dá para guardar e comparar, mas não para craftar.' } },
    en: { tit: 'Crafting', sub: 'Try currencies, essences and omens on an item without spending anything.', carregando: 'Loading crafting data…',
      classe: 'Item type', base: 'Base', nivel: 'Item level', novo: 'New item', desfazer: 'Undo', refazer: 'Redo', recomecar: 'Start over', montar: 'Build by hand',
      montarDica: 'Build by hand: click a modifier in the list to add it; on the item, ✕ removes and 🔒 fractures.', moeda: 'Your stash · currency', soUteis: 'Only usable right now',
      omensAtivos: 'Active omens', nenhum: 'none', prefixos: 'Prefixes', sufixos: 'Suffixes', possiveis: 'Modifiers', alvos: 'Targets', historico: 'History', abismo: 'Abyss',
      guia: 'Guide', guiaTit: 'Crafting guide', buscaMoeda: 'Search currency (text or regex)', buscaMod: 'Search modifier (text or regex)', buscaGuia: 'Search the guide (text or regex)', regexRuim: 'regex error: searching as text', copiarRegex: 'Copy regex for the game', copiado: 'Copied! Paste it in the game search box (Ctrl+F at the stash or vendor).', regexLonga: 'Over 250 characters: the game cuts the rest. Mark fewer targets.', nadaAchado: 'Nothing found.', fechar: 'Close',
      todos: 'All', agrupar: 'Group by type (tiers inside)', prefixo: 'Prefix', sufixo: 'Suffix', soPodem: 'Only those that can roll', chance: 'Chance ≈ per roll', nivelMod: 'lv', semAlvos: 'Mark ☆ on the modifiers you want: this shows the chance of each orb hitting one of them on the next try (Alchemy: across its 4 rolls).',
      proxima: 'Chance on the next try', semHist: 'No steps yet.', voltarAqui: 'Go back here', gastos: 'Spent', gastoNada: 'nothing yet',
      poco: 'Well of Souls: pick the desecrated modifier', sortear: 'Reroll (Abyssal Echoes)', oculto: 'Hidden desecrated modifier · reveal it at the Well of Souls',
      corrompido: 'Corrupted', espelhado: 'Mirrored', fraturado: 'fractured', profano: 'desecrated', qualidade: 'Quality', soquetes: 'Sockets', req: 'Requires level', implicito: 'Implicit',
      normal: 'Normal', magic: 'Magic', rare: 'Rare', unique: 'Unique', pesos: 'Chances estimated by the community (poe2db, Krakenbul, Prohibited Library) · game data', vaal: { nada: 'The Vaal changed nothing (but corrupted it).', encanto: 'The Vaal added a corruption enchantment.', valores: 'The Vaal rerolled the values.', soquete: 'The Vaal added an extra socket.' },
      vBancada: 'Bench', vInventario: 'Inventory', clonar: 'Clone item', clonarDica: 'In game, hover the item and press Ctrl+C. Then click here: the item shows up in the inventory with the same modifiers.',
      copiadoAviso: (n, s) => `Item copied: ${n} (${s}). Press Ctrl+V to paste it into the slot.`, colado: s => `Item pasted into ${s}.`, semLugar: 'No room: the slot and the inventory are full. Free a space.', aloca: 'Allocates', vincular: 'Link to slot', vincularDica: 'Some lines were not recognised as prefix or suffix. Link puts the item in its slot and fits the lines into the app layout.', vinculado: s => `Item linked to ${s}.`, colouPatua: n => `Charm pasted: ${n}.`, frasco: 'Flasks have no slot in Crafting yet: paste in Drop Builder (click the Flask slot and press Ctrl+V).', patuaDesconhecido: 'Could not find this charm in the app data.',
      ligarAtualizar: '↻ Update the build',
      ligarFeito: (n, i, j, g) => `Updated: "${n}" got ${i} items, ${j} jewel${j === 1 ? '' : 's'} and ${g} skill${g === 1 ? '' : 's'}. Changed something here? Click Update the build.`, ligarTit: 'Link this gear to a build', ligarNenhuma: '— None —', ligarDica: 'Pick a build saved in Drop Builder: the gear, jewels and skills here go into it, in the right places.', ligarSim: n => `Linked to "${n}": opening that build in Drop Builder puts this gear in it.`, ligarSem: 'Save a build in Drop Builder (My builds) to link this gear to it.',
      testar: 'Test on build', testarDica: 'Puts this item on the build open in Drop Builder (PoB) and compares DPS, life and resistances with the current item.', testando: 'Calculating on the build...', testarSemBuild: 'No build open in Drop Builder. Open or import one there and try again.', testarSemSlot: 'This item type has no slot on the build.', testeTit: 'Build test (PoB)', buildAberta: 'Build open in Drop Builder', testeSlot: (s, n) => `Slot: ${s}${n ? ' · replacing ' + n : ''}`, testeAntes: 'Before', testeCom: 'With this item', testeDif: 'Difference', testeUsar: 'Use this item on the build', testeMantido: 'Item put on the Drop Builder build.', melhor: '▲ Better: more damage without losing life.', pior: '▼ Worse: less damage and less life.', igual: '= About the same as the current item.', troca: '◆ Trade-off: gains on one side, loses on the other. See the table.', ehp: 'Effective life', addCopia: 'Save item', addCopiaDica: 'Saves this item, as crafted, in the inventory (kept while DropQuest is open).', addBranco: 'Blank item to inventory', addBrancoDica: 'Stores this base, with no modifiers, in the inventory.', addCopiaOk: 'Item saved in the inventory.', addBrancoOk: 'Blank item stored in the inventory.', compPob: 'Compare with the PoB items (Drop Builder build)', compPobOk: n => `Hold Shift over an item: it is compared with the build item in the same slot (${n} items read).`, compPobSem: 'No items on the build open in Drop Builder: open or import one there.',
      soqVazio: 'Empty socket', modsUnico: 'Unique modifiers', modsUnicoDica: 'fixed on the item: uniques have no prefix or suffix in the game', soqNenhum: 'This base has no sockets in the game.', soqMax: (m, c) => `max ${m} on this base${c ? ' (corrupted: +1)' : ''}`, buscaBase: 'Search a base or unique jewel by name (e.g. Diamond, Gold Ring, Megalomaniac)', unicaDe: b => `Unique · ${b}`, joiasUnicas: 'Unique Jewels', modoBases: 'Bases', modoUnicos: 'Uniques', itensDe: 'Items', semUnicos: 'No unique of this type in the database (Settings › Update Database brings the patch ones).', patuas: 'Charms', patua: 'Charm', patuaEscolher: 'Click to pick a charm', patuaEscolherT: n => `Charm ${n}: pick one`, patuaInfo: (d, u, m, n) => `Lasts ${d} s · uses ${u} of ${m} charges · level ${n}`, gemasSoq: 'Gem sockets', gemaPrincipal: 'Main gem (skill): click to pick', gemaSuporte: 'Support gem: click to pick', gemaMais: 'Unlock one more socket (up to 20)', gemaMenos: 'Remove the last socket', gemaHab: 'Skills', gemaSup: 'Supports', gemaEscolherT: n => `Socket ${n}: pick the gem`, buscar: 'Search by name', tirar: 'Remove', unicaCriada: 'Unique jewel created UNIDENTIFIED. Use a Scroll of Wisdom (in Orbs) to identify it; a Vaal Orb works even unidentified.', naoId: 'Unidentified', naoIdDica: 'Use a Scroll of Wisdom to reveal the modifiers.', naBuild: 'On the build (Drop Builder)', lendoBuild: 'Reading the Drop Builder build...', semNaBuild: 'The build open in Drop Builder has no item in this slot type.', altDica: 'Hold Shift over an item to compare with the one equipped here; hold Alt to compare with the Drop Builder build item.', espelhoCopia: 'Mirror of Kalandra: the mirrored copy went to the inventory (the bench item stays the same).', tirarMod: 'Remove this modifier (Undo brings it back)', cmpEste: 'this item is better', cmpBuild: 'the build one is better', cmpEquip: 'the equipped one is better', afixosTit: 'Affixes', afixosSub: 'Click a tier or hold and drag it onto the item', afixoDica: 'Click to add to the item · hold and drag onto the item', afixoGrupoDica: 'Drag onto the item: adds the highest tier the item level allows · click to see the tiers', afixoCheio: 'No room: remove a modifier (✕ on the item) to add another.', itemErro: 'This item could not be shown (old data). Delete it with ✕.', telaErro: 'Crafting could not open with the saved inventory.', zerarInv: 'Open with an empty inventory', zerarInvDica: 'The current inventory is kept in a backup file (craft-inventario-backup.json), nothing is lost. The error was written to travamentos.log.', resTit: 'Resistances', resAlvo: '75% is what you need', apagarCurto: 'Delete item', apagarConf: 'Delete the item on the bench? This cannot be undone.',
      copiouCtrlC: n => `Item copied: ${n}. Press Ctrl+V in Drop Builder (on a slot) or here in Crafting.`, colarAqui: 'Click here and press Ctrl+V to paste a copied item (from the game or Drop Builder)', colarTem: n => `Item copied: ${n}. Click here and press Ctrl+V to open it on the Bench`,
      paraBancada: 'Copy item to the Bench', bancadaDica: 'Hover an item (in game or in Drop Builder) and press Ctrl+C. Then click here (or Ctrl+V): the item opens on the Bench so you can craft, remove and swap modifiers.', naBancada: n => `${n} opened on the Bench: craft away.`,
      clonado: 'Item cloned from the game.', clonarNada: 'No item copied. In game, hover the item and press Ctrl+C, then click Clone item.', clonarBase: 'Could not find this item base in the crafting data.', clonarExtras: n => `${n} line${n === 1 ? '' : 's'} without a known modifier (kept as text).`,
      usar: 'Use on the item', ativar: 'Activate', desativar: 'Deactivate', podeUsar: 'Usable on the item now', naoPode: 'Not usable on the item now', comoUsar: 'Click = view · right click = use on the item · hold and drag onto an item',
      minNivel: n => `Only modifiers of level ${n}+`, semDesc: 'No description in the game data.',
      calc: 'Item calculation', calcBase: 'base', desdeUltimo: 'last step', danoFis: 'Physical damage', danoFogo: 'Fire damage', danoFrio: 'Cold damage', danoRaio: 'Lightning damage', danoCaos: 'Chaos damage',
      aps: 'Attacks per second', crit: 'Critical hit chance', critBonus: 'Critical damage bonus', pdps: 'Physical DPS', edps: 'Elemental DPS', cdps: 'Chaos DPS', dps: 'Total DPS',
      armour: 'Armour', evasion: 'Evasion', es: 'Energy shield', ward: 'Runic Ward', block: 'Block', spirit: 'Spirit', life: 'Life', mana: 'Mana', str: 'Strength', dex: 'Dexterity', int: 'Intelligence', move: 'Movement speed',
      fire: 'Fire', cold: 'Cold', light: 'Lightning', chaos: 'Chaos',
      boneco: 'Equipment', guardados: 'Inventory · created, cloned and stored items', swap: 'Swap', vazio: 'EMPTY', equipado: 'Equipped', esteItem: 'This item', semEquipado: 'Nothing equipped in this slot',
      shiftDica: 'Hold Shift over an item to compare with the equipped one.', invDica: 'Drag items between the inventory and the equipment · right click equips/stores · ✕ deletes · drag a currency onto an item to use it.',
      resists: 'Resistances · at max', defesas: 'Life and defences', atributos: 'Attributes', corBrasa: 'Glow colour = rarity', abismoCor: 'Abyss', corrCor: 'Corrupted',
      apagarItem: 'Delete the item', apagado: 'Item deleted.', bauCheio: 'The inventory is full (40 items): delete or equip an item before making another.', naoCabe: 'This item does not go in that slot.', atual: 'On the bench',
      fac: { ulaman: 'Ulaman', amanamu: 'Amanamu', kurgal: 'Kurgal' }, abismoDica: 'What each faction can bring on this base (the bone adds the hidden desecrated modifier; the Well of Souls reveals 3 options).', semAbismo: 'This base has no desecrated modifiers.',
      slots: { arma: 'Weapon', sec: 'Off hand', elmo: 'Helmet', corpo: 'Body armour', luvas: 'Gloves', botas: 'Boots', cinto: 'Belt', amuleto: 'Amulet', anel: 'Ring', joia: 'Jewel' }, joiasArvore: 'Jewel sockets', gpk: { mostrar: 'Show', cor: 'Colour', tag: 'Tag', ordenar: 'Sort', todas: 'All', cats: { hab: 'Skills', esp: 'Spirit', meta: 'Meta gems', item: 'From items and weapons', asc: 'From ascendancy', sup: 'Supports' }, cores: { r: 'Red', g: 'Green', b: 'Blue', w: 'No colour' }, tier: 'Tier', nome: 'Name A–Z', res: n => n + (n === 1 ? ' result' : ' results'), fonte: 'Data: poe2db.tw', tipoHab: 'Skill Gem', tipoSup: 'Support Gem', qual: 'Additional effects from quality', nivel: 'Values from level 1 to 20', atr: { r: 'Red · Strength', g: 'Green · Dexterity', b: 'Blue · Intelligence', w: 'No colour' }, buscar: 'Search a gem by name or tag' }, gemasTit: 'Gems', gemaDaAsc: 'from the ascendancy', gemaDaAscDica: 'Skill the build’s ascendancy passive grants: socket the supports here', gemasHabT: 'Skills', gemasSupT: 'Supports', gemaCriar: 'create', gemaCriarDica: 'Unlock a new gem row (up to 15)', gemaTirarLinha: 'Remove this row', gemaVazia: 'Pick a skill', supVazio: 'Pick a support', gemasDica: 'Click a circle to pick the gem; each skill has 5 supports.', joiaMais: 'Unlock one more jewel socket (the tree has 18)', joiaMenos: 'Remove the last socket (its jewel goes back to the inventory)', joiaDica: 'Drag a jewel from the inventory to a socket, or right-click the jewel.',
      erros: { 'precisa-normal': 'Needs a normal item.', 'precisa-magico': 'Needs a magic item.', 'precisa-raro': 'Needs a rare item.', 'precisa-normal-magico': 'Needs a normal or magic item.', 'precisa-magico-raro': 'Needs a magic or rare item.',
        cheio: 'No room for another modifier.', 'sem-mod': 'No modifier can roll on this item.', 'nada-remover': 'Nothing to remove.', 'sem-mods': 'The item has no modifiers.', 'precisa-4-mods': 'Needs a rare with at least 4 modifiers.',
        'ja-fraturado': 'The item already has a fractured modifier.', 'base-errada': 'Not for this base.', 'sem-espaco': 'No room for the guaranteed modifier.', 'qualidade-max': 'Quality is already at maximum.', 'soquetes-max': 'Already at maximum sockets.',
        'nao-identificado': 'The item is unidentified: use a Scroll of Wisdom (or a Vaal Orb).', 'ja-identificado': 'The item is already identified.', 'sem-soquete-livre': 'Needs a free socket.', corrompido: 'The item is corrupted.', espelhado: 'The item is mirrored.', 'ja-profano': 'Already has a desecrated modifier to reveal.', 'nivel-alto': 'Item level too high for this bone.',
        'nada-revelar': 'Nothing to reveal: use a bone first.', 'sem-eco': 'Needs the Omen of Abyssal Echoes active when revealing.', 'ja-revelado': 'Already revealed: pick one of the options.', familia: 'Already has a modifier of the same family.', 'nao-suportado': 'Not simulated yet.', unico: 'Unique item: it can be stored and compared, not crafted.' } }
  };
  const tx = k => (T[window.L] || T.pt)[k];
  // idioma do TEXTO dos itens: o do app, ou PT-BR quando o jogo está em PT-BR (visto no item copiado) — mesma regra do LJ() do i18n.js
  const LG = () => (window.IDIOMA_ITEM === 'pt' || window.L !== 'en' ? 'pt' : 'en');
  const nmTxt = o => window.duploTxt(o.en, o.pt);
  const ICONE = p => p ? (/^(file|https?):/.test(p) ? p : 'https://cdn.poe2db.tw/image/' + p + '.webp') : '';
  const MEC = n => '../../assets/mecanicas/' + n + '.webp';    // ícones originais das mecânicas (poe2db)
  // categorias do baú; as de mecânica usam o ícone original dela
  const CATS = [['orb', 'Orbs', 'Orbes', null], ['essence', 'Essences', 'Essências', 'Essence'], ['omen', 'Ritual Omens', 'Presságios (Ritual)', 'RitualRune'], ['abyss', 'Abyss', 'Abismo', 'Abyss'],
    ['catalyst', 'Catalysts', 'Catalisadores', 'Breach'], ['liquid', 'Liquid Emotions', 'Emoções Líquidas', 'DeliriumMirror'], ['quality', 'Quality', 'Qualidade', null], ['socket', 'Sockets', 'Soquetes', null],
    ['augment', 'Runes / Soul Cores', 'Runas / Núcleos', null], ['alloy', 'Alloys', 'Ligas', null], ['special', 'Special', 'Especial', null]];
  // organização do DropQuest: cada item fica na categoria da mecânica de onde vem (Abismo com Abismo, Ritual com Ritual...)
  const OMEN_ABISMO = new Set(['omen-of-light']);
  const catOmen = o => (o.gatilho === 'reveal' || o.gatilho === 'desecrate' || o.faccao || OMEN_ABISMO.has(o.id)) ? 'abyss' : 'omen';
  const FACCOES = [['ulaman', 'omen-of-the-sovereign'], ['amanamu', 'omen-of-the-liege'], ['kurgal', 'omen-of-the-blackblooded']];
  const VERDE = '#3DD68C';

  let D = null, M = null, C = null, X = null, raiz = null, st = null, tierCache = {};
  const guiaEl = document.createElement('div'); guiaEl.id = 'cf-guia-raiz';
  const dicaEl = document.createElement('div'); dicaEl.id = 'cf-dica'; dicaEl.hidden = true;          // item embaixo do mouse (e a comparação com Shift)
  const fantasma = document.createElement('div'); fantasma.id = 'cf-fantasma'; fantasma.hidden = true;  // o que está sendo arrastado

  // ---------- cores das currencies (a mesma regra do canal: cor da mecânica) ----------
  function corDe(id) {
    const a = (M && (M.ACOES[id] || M.OMENS[id])) || {}, k = String(id);
    if (a.cat === 'abyss' || /abyss/.test(k)) return VERDE;
    if (/vaal|corrupt/.test(k)) return '#FF0037';
    if (M && M.OMENS[id]) return '#A98BFF';
    if (a.cat === 'essence') {
      const E = [[/flames|insulation/, '#FF6A2B'], [/ice|thawing/, '#5AB8FF'], [/electricity|grounding/, '#FFD84A'], [/ruin|hysteria|delirium|horror|insanity|breach/, '#B26BFF'],
        [/body/, '#FF4D6A'], [/mind|sorcery|command/, '#6F8CFF'], [/haste|alacrity/, '#7CE0C3'], [/battle|abrasion/, '#E2774F'], [/opulence|infinite|seeking/, '#E6C34D']];
      const achou = E.find(([re]) => re.test(k));
      return achou ? achou[1] : '#9FC3FF';
    }
    return { catalyst: '#E0B341', liquid: '#C86BFF', quality: '#BDB6B0', socket: '#7FB2FF', augment: '#7FB2FF', alloy: '#D9A441' }[a.cat]
      || ({ divine: '#F5D76E', chaos: '#7D6BFF', annul: '#E8E8E8', fracture: '#9DE0FF', mirror: '#CFE8FF' }[a.op]) || '#FF8A3D';
  }

  // ---------- inventário: itens guardados, equipados e o da bancada ----------
  // slots do boneco e o tipo de item de cada um; arma e mão secundária têm o Swap I e II
  const TIPO = cls => /^(one-hand|two-hand)-|^(spears|daggers|quarterstaves|flails|wands|staves|bows|crossbows|sceptres|talismans)$/.test(cls) ? 'arma'
    : /^(shields|bucklers|foci|quivers)$/.test(cls) ? 'sec' : { helmets: 'elmo', 'body-armours': 'corpo', gloves: 'luvas', boots: 'botas', belts: 'cinto', amulets: 'amuleto', rings: 'anel', jewels: 'joia' }[cls] || null;
  const JOIAS_MAX = 18;   // encaixes de joia da árvore de passivas
  const GEMAS_MAX = 15;   // linhas de gema: 1 habilidade + 5 suportes cada
  const SLOTS = { arma1: 'arma', sec1: 'sec', arma2: 'arma', sec2: 'sec', elmo: 'elmo', corpo: 'corpo', luvas: 'luvas', botas: 'botas', cinto: 'cinto', amuleto: 'amuleto', anel1: 'anel', anel2: 'anel', ...Object.fromEntries(Array.from({ length: JOIAS_MAX }, (_, i) => ['joia' + (i + 1), 'joia'])) };
  const MAO_UMA = cls => /^one-hand-|^(daggers|flails|spears|wands|sceptres|talismans)$/.test(cls);
  const cabe = (slot, it) => { const cls = D.bases[it.base].cls, t = TIPO(cls); return t === SLOTS[slot] || (SLOTS[slot] === 'sec' && MAO_UMA(cls)); };
  const doSwap = (k, sw) => (!/^(arma|sec)\d$/.test(k) || k.endsWith(String(sw))) && (!/^joia/.test(k) || +k.slice(4) <= ((st && st.inv && st.inv.nJoias) || 3));
  const BAU = 40;
  const reg = uid => st.inv.itens[uid];
  const cheio = () => !st.inv.bau.includes(null);
  function onde(uid) {
    const k = Object.keys(st.inv.equip).find(s => st.inv.equip[s] === uid); if (k) return { tipo: 'slot', k };
    const i = st.inv.bau.indexOf(uid); return i >= 0 ? { tipo: 'bau', i } : null;
  }
  function tirarDeOnde(uid) { const o = onde(uid); if (!o) return; if (o.tipo === 'slot') delete st.inv.equip[o.k]; else st.inv.bau[o.i] = null; }
  function novoRegistro(item, hist) {
    const uid = 'i' + (st.inv.prox++);
    st.inv.itens[uid] = { item, original: item, hist: hist || [] };
    const livre = st.inv.bau.indexOf(null); if (livre >= 0) st.inv.bau[livre] = uid;
    return { uid, guardado: livre >= 0 };
  }
  // a bancada trabalha no item "atual" (st.item / st.hist / st.original espelham o registro dele)
  function carregar(uid) {
    if (st.inv.atual && reg(st.inv.atual)) guardar();
    st.inv.atual = uid; const r = reg(uid);
    st.item = r.item; st.hist = r.hist; st.original = r.original; st.refazer = []; st.base = r.item.base; st.ilvl = r.item.ilvl; st.cls = D.bases[r.item.base].cls; st.modo = r.item.unico ? 'u' : 'b'; st.msg = '';
  }
  function guardar() { const r = st && reg(st.inv.atual); if (r) { r.item = st.item; r.hist = st.hist; r.original = st.original; } salvarInv(); }
  function apagar(uid) {
    // apagado do inventário: os itens que vinham depois andam uma casa para trás (sem buraco no meio)
    const de = onde(uid);
    if (de && de.tipo === 'bau') { st.inv.bau.splice(de.i, 1); st.inv.bau.push(null); } else tirarDeOnde(uid);
    delete st.inv.itens[uid];
    if (st.inv.atual === uid) {
      st.inv.atual = null;
      const outro = Object.keys(st.inv.itens)[0];
      carregar(outro || novoRegistro(M.novo(st.base, st.ilvl)).uid);
    }
    st.msg = tx('apagado'); st.msgErro = false; salvarInv();
  }
  // mover um item: para um slot (troca de lugar com o que estava lá) ou para uma casa do inventário
  function mover(uid, dest) {
    const r = reg(uid); if (!r) return;
    if (dest.tipo === 'slot' && !cabe(dest.k, r.item)) { st.msg = tx('naoCabe'); st.msgErro = true; return; }
    const de = onde(uid), ocupante = dest.tipo === 'slot' ? st.inv.equip[dest.k] : st.inv.bau[dest.i];
    if (ocupante === uid) return;
    tirarDeOnde(uid);
    if (ocupante) {
      // o que estava no destino vai para onde o item veio (se couber); senão, para a primeira casa livre
      tirarDeOnde(ocupante);
      if (de && de.tipo === 'slot' && cabe(de.k, reg(ocupante).item)) st.inv.equip[de.k] = ocupante;
      else if (de && de.tipo === 'bau') st.inv.bau[de.i] = ocupante;
      else { const l = st.inv.bau.indexOf(null); if (l >= 0) st.inv.bau[l] = ocupante; }
    }
    if (dest.tipo === 'slot') st.inv.equip[dest.k] = uid; else st.inv.bau[dest.i] = uid;
    salvarInv();
  }
  // botão direito num item: equipa (no primeiro slot livre do tipo, ou troca) ou guarda de volta no inventário
  function equiparOuGuardar(uid) {
    const o = onde(uid), r = reg(uid);
    if (o && o.tipo === 'slot') { const l = st.inv.bau.indexOf(null); if (l < 0) { st.msg = tx('bauCheio'); st.msgErro = true; return; } mover(uid, { tipo: 'bau', i: l }); return; }
    const ks = Object.keys(SLOTS).filter(k => cabe(k, r.item) && doSwap(k, st.inv.swap));
    if (!ks.length) { st.msg = tx('naoCabe'); st.msgErro = true; return; }
    mover(uid, { tipo: 'slot', k: ks.find(k => !st.inv.equip[k]) || ks[0] });
  }
  // gravação: o arquivo guarda a base pelo id (os números das bases podem mudar quando os dados forem atualizados)
  let tGrava = null;
  function salvarInv(agora) {
    clearTimeout(tGrava); tGrava = null;
    const gravar = () => {
      const ser = it => it && { ...it, base: D.bases[it.base].id };
      const itens = {};
      for (const [uid, r] of Object.entries(st.inv.itens)) itens[uid] = { item: ser(r.item), original: ser(r.original), hist: r.hist.slice(-60).map(h => ({ ...h, item: ser(h.item) })) };
      gravarGemasNaBuild();
      window.imp.craftInv('gravar', { v: 1, itens, equip: st.inv.equip, bau: st.inv.bau, swap: st.inv.swap, atual: st.inv.atual, prox: st.inv.prox, patuas: st.inv.patuas, gemas: st.inv.gemas, nJoias: st.inv.nJoias });
    };
    if (agora) gravar(); else tGrava = setTimeout(() => { tGrava = null; gravar(); }, 500);
  }
  // gravação pendente sai na hora se a janela fechar ou sumir
  const gravarPendente = () => { if (tGrava && st && D) salvarInv(true); };
  window.addEventListener('beforeunload', gravarPendente);
  document.addEventListener('visibilitychange', () => { if (document.hidden) gravarPendente(); });
  function lerInv(salvo) {
    const idx = new Map(D.bases.map((b, i) => [b.id, i]));
    const des = it => { if (!it) return null; const i = idx.get(it.base); return i == null ? null : { ...it, base: i }; };
    const inv = { itens: {}, equip: {}, bau: new Array(BAU).fill(null), swap: 1, atual: null, prox: 1, nJoias: 3, patuas: new Array(6).fill(null), gemas: { linhas: [{ h: null, s: new Array(5).fill(null) }] } };
    if (!salvo || salvo.v !== 1) return inv;
    inv.nJoias = Math.max(3, Math.min(18, +salvo.nJoias || 3));
    (salvo.patuas || []).slice(0, 6).forEach((id, i) => { if (id && (D.patuas || []).some(p => p.id === id)) inv.patuas[i] = id; });
    if (salvo.gemas && Array.isArray(salvo.gemas.linhas) && salvo.gemas.linhas.length) inv.gemas.linhas = salvo.gemas.linhas.slice(0, GEMAS_MAX).map(l => ({ h: (l && l.h) || null, s: Array.from({ length: 5 }, (_, i) => (l && l.s && l.s[i]) || null) }));
    else if (salvo.gemas && Array.isArray(salvo.gemas.l) && salvo.gemas.l.some(Boolean)) inv.gemas.linhas = [{ h: salvo.gemas.l[0] || null, s: Array.from({ length: 5 }, (_, i) => salvo.gemas.l[i + 1] || null) }];
    for (const [uid, r] of Object.entries(salvo.itens || {})) {
      const item = des(r.item); if (!item) continue;
      inv.itens[uid] = { item, original: des(r.original) || item, hist: (r.hist || []).map(h => ({ ...h, item: des(h.item) })).filter(h => h.item) };
    }
    for (const [k, uid] of Object.entries(salvo.equip || {})) if (SLOTS[k] && inv.itens[uid]) inv.equip[k] = uid;
    (salvo.bau || []).slice(0, BAU).forEach((uid, i) => { if (uid && inv.itens[uid] && !Object.values(inv.equip).includes(uid)) inv.bau[i] = uid; });
    inv.swap = salvo.swap === 2 ? 2 : 1; inv.prox = Math.max(+salvo.prox || 1, Object.keys(inv.itens).length + 1);
    inv.atual = inv.itens[salvo.atual] ? salvo.atual : Object.keys(inv.itens)[0] || null;
    return inv;
  }
  function estadoInicial(salvo) {
    st = { omens: [], sel: 'exalt', descSel: 'exalt', cat: 'orb', soUteis: false, aba: 'pool', lado: 'all', soPodem: false, agrupar: true, buscaMoeda: '', buscaMod: '', buscaGuia: '', guia: false, regexMsg: '', abertos: [], alvos: [], montar: false, msg: '', msgErro: false, vista: 'bancada', inv: lerInv(salvo) };
    const a = st.inv.atual; st.inv.atual = null;
    if (a) carregar(a);
    else { st.base = Math.max(0, D.bases.findIndex(b => b.nome.en === 'Gold Ring')); st.ilvl = 82; carregar(novoRegistro(M.novo(st.base, 82)).uid); }
  }

  // ---------- busca por texto ou regex ----------
  function filtro(q) {
    q = String(q || '').trim(); if (!q) return { ok: true, testa: () => true };
    // flag s: o ponto também passa por quebra de linha (descrições têm várias linhas)
    try { const re = new RegExp(q, 'is'); return { ok: true, testa: t => re.test(t) }; }
    catch { const l = q.toLowerCase(); return { ok: false, testa: t => String(t).toLowerCase().includes(l) }; }
  }
  const caixaBusca = (id, valor, dica, f) => `<div class="cf-busca"><input id="${id}" type="search" spellcheck="false" placeholder="${esc(dica)}" value="${esc(valor)}">${f && !f.ok ? `<small>${tx('regexRuim')}</small>` : ''}</div>`;
  // regex para a caixa de busca do jogo: um pedaço curto e único do texto de cada alvo (sem números)
  function regexDoJogo() {
    const L = LG(), vistos = new Set(), partes = [];
    for (const id of st.alvos) {
      const d = M.MODS[id], fam = d.lado + d.familia.join('+'); if (vistos.has(fam)) continue; vistos.add(fam);
      // o pedaço mais longo do texto entre os números, sem cortar palavras do meio (o jogo busca o texto exato)
      const linha = (M.faixa(d, L)[0] || '').replace(/[()]/g, ' ');
      const pedacos = linha.split(/[+-]?\d+(?:\.\d+)?(?:[–-]\d+(?:\.\d+)?)?%?/).map(x => x.replace(/[+%]/g, ' ').replace(/\s+/g, ' ').trim());
      let trecho = pedacos.sort((a, b) => b.length - a.length)[0] || '';
      trecho = trecho.replace(/^(?:(?:à|a|ao|de|do|da|em|e|to|of|the|by|and|with)\s+)+/i, '').replace(/\s+(?:à|a|ao|de|do|da|em|e|to|of|the|by|and|with)$/i, '').toLowerCase();
      if (trecho.length > 30) trecho = trecho.slice(0, 30).replace(/\s+\S*$/, '');
      if (trecho) partes.push(trecho.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    }
    return partes.length ? '"' + partes.join('|') + '"' : '';
  }

  // ---------- auxiliares ----------
  function tier(baseIdx, id) {
    const k = baseIdx + '|' + id; if (k in tierCache) return tierCache[k];
    const m = M.MODS[id], b = D.bases[baseIdx];
    const irmaos = b.mods.map(x => [x, M.MODS[x]]).filter(([, x]) => x && x.tipo === m.tipo && x.lado === m.lado && x.familia[0] === m.familia[0]).sort((a, c) => c[1].nivel - a[1].nivel);
    return (tierCache[k] = Math.max(1, irmaos.findIndex(([x]) => x === id) + 1));
  }
  const nomeAcao = id => { const a = M.ACOES[id] || M.OMENS[id]; return a ? nmTxt(a.nome) : id; };
  const iconeAcao = a => a.op === 'reveal' ? MEC('AbyssWellOfSouls') : a.icone ? ICONE(a.icone) : '';
  const descTxt = o => ((o.desc || {})[LG()] || (o.desc || {}).en || '').replace(/\[[^|\]]*\|([^\]]+)\]/g, '$1').replace(/\[([^\]]+)\]/g, '$1');
  function aplicar(id) {
    // único: só identificar, corromper (Vaal) e sortear valores (Divina), como no jogo; o resto não se usa em único
    if ((M.ACOES[id] || {}).op === 'mirror') {
      if (st.item.espelhado) { st.msg = tx('erros').espelhado; st.msgErro = true; return desenhar(); }
      if (cheio()) { st.msg = tx('bauCheio'); st.msgErro = true; return desenhar(); }
      const copia = JSON.parse(JSON.stringify(st.item)); copia.espelhado = true; copia.gastos = { ...(copia.gastos || {}), [id]: 1 };
      novoRegistro(copia, JSON.parse(JSON.stringify(st.hist || []))); salvarInv();
      st.msg = tx('espelhoCopia'); st.msgErro = false; return desenhar();
    }
    if (st.item.raridade === 'unique' && !(st.item.unico && ['identify', 'vaal', 'divine'].includes((M.ACOES[id] || {}).op))) { st.msg = tx('erros').unico; st.msgErro = true; return desenhar(); }
    const r = M.aplicar(st.item, id, { omens: st.omens });
    if (!r.ok) { st.msg = (tx('erros')[r.msg] || r.msg); st.msgErro = true; return desenhar(); }
    st.hist.push({ item: st.item, acao: id, omens: r.usados }); st.refazer = [];
    st.item = r.item; st.sel = id; st.omens = st.omens.filter(o => !r.usados.includes(o));
    st.msg = (r.usados.length ? '✦ ' + r.usados.map(nomeAcao).join(', ') + ' · ' : '') + (r.vaal ? tx('vaal')[r.vaal] : nomeAcao(id)); st.msgErro = false;
    guardar(); desenhar();
  }
  function trocarItem(item, msg) { st.hist.push({ item: st.item, acao: null, msg }); st.refazer = []; st.item = item; guardar(); desenhar(); }
  // desfazer / refazer: cada passo desfeito vai para a pilha do refazer, que some na próxima ação nova
  function desfazer() { if (!st.hist.length) return; const h = st.hist.pop(); (st.refazer = st.refazer || []).push({ h, item: st.item }); st.item = h.item; st.msg = ''; guardar(); }
  function refazer() { const r = (st.refazer || []).pop(); if (!r) return; st.hist.push(r.h); st.item = r.item; st.msg = ''; guardar(); }
  function voltarPara(i) { while (st.hist.length > i) desfazer(); }
  function alternarOmen(id) { st.omens = st.omens.includes(id) ? st.omens.filter(x => x !== id) : [...st.omens, id]; }
  // currencies usadas no item, em ordem (os ícones em volta do slot e as cores dentro dele)
  const usadas = r => (r.hist || []).map(h => h.acao).filter(Boolean);

  // ---------- partes da tela ----------
  // busca: todas as bases (inglês e português) e as joias únicas; escolher uma base troca o tipo e a base;
  // escolher uma única cria a joia NÃO identificada (use o Pergaminho de Sabedoria)
  const semAc = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function resultadosBusca() {
    const q = semAc(st.buscaBase).trim(); if (q.length < 2) return [];
    const casa = o => semAc(o.en).includes(q) || semAc(o.pt).includes(q);
    const baseDe = u => (D.bases.find(b => b.id === u.base) || {}).nome || {};
    const us = (D.unicos || []).filter(u => casa(u.nome) || casa(baseDe(u))).map(u => ({ tipo: 'u', id: u.id, nome: nmTxt(u.nome), sub: nmTxt((D.bases.find(b => b.id === u.base) || {}).nome || {}), ic: u.icone }));
    const bs = D.bases.map((b, i) => [b, i]).filter(([b]) => b.mods.length && (casa(b.nome) || casa(b.classe))).map(([b, i]) => ({ tipo: 'b', id: i, nome: nmTxt(b.nome), sub: nmTxt(b.classe) + (b.req.level ? ' · ' + b.req.level : ''), ic: b.icone }));
    return [...us, ...bs].slice(0, 24);
  }
  function htmlBusca() {
    const rs = resultadosBusca();
    return `<div class="cf-busca-base"><input id="cf-busca-base" type="text" spellcheck="false" autocomplete="off" placeholder="${esc(tx('buscaBase'))}" value="${esc(st.buscaBase || '')}">
      ${rs.length ? `<ul class="cf-busca-res">${rs.map(r => `<li data-pega-${r.tipo === 'u' ? 'unico' : 'base'}="${esc(String(r.id))}"><img src="${ICONE(r.ic)}" alt=""><span><b class="${r.tipo === 'u' ? 'uni' : ''}">${esc(r.nome)}</b><small>${r.tipo === 'u' ? esc(tx('unicaDe')(r.sub)) : esc(r.sub)}</small></span></li>`).join('')}</ul>` : (st.buscaBase || '').trim().length >= 2 ? `<ul class="cf-busca-res"><li class="vazio">${esc(tx('nadaAchado'))}</li></ul>` : ''}</div>`;
  }
  // únicos por tipo de item (o tipo vem da base de cada único), em ordem alfabética
  const clsDoUnico = u => { const b = D.bases.find(x => x.id === u.base); return b ? b.cls : ''; };
  function unicosDoTipo(cls) { return (D.unicos || []).filter(u => clsDoUnico(u) === cls).sort((a, b) => nmTxt(a.nome).localeCompare(nmTxt(b.nome))); }
  function htmlEscolha() {
    if (st.cls === '__unicas') { st.cls = 'jewels'; st.modo = 'u'; }   // a opção antiga "Joias únicas" virou Joias › Únicos
    // tipo de item (os que têm base para craftar ou algum único) e, dentro dele, as abas Bases | Únicos
    const comUnico = new Set((D.unicos || []).map(u => clsDoUnico(u)).filter(Boolean));
    const classes = [...new Map(D.bases.filter(b => b.mods.length || comUnico.has(b.cls)).map(b => [b.cls, b.classe])).entries()].sort((a, b) => nmTxt(a[1]).localeCompare(nmTxt(b[1])));
    const bases = D.bases.map((b, i) => [i, b]).filter(([, b]) => b.cls === st.cls && b.mods.length).sort((a, b) => (a[1].req.level || 0) - (b[1].req.level || 0));
    const unis = unicosDoTipo(st.cls), uni = st.modo === 'u' || !bases.length;
    const nomeBase = u => nmTxt((D.bases.find(b => b.id === u.base) || {}).nome || { en: '', pt: '' });
    return `${htmlBusca()}<div class="cf-escolha">
      <label>${tx('classe')}<select id="cf-cls">${classes.map(([c, n]) => `<option value="${c}" ${c === st.cls ? 'selected' : ''}>${esc(nmTxt(n))}</option>`).join('')}</select></label>
      <div class="cf-modo-l"><span>${tx('itensDe')}</span><div class="cf-modo" role="tablist"><button role="tab" data-cf-modo="b" class="${uni ? '' : 'on'}" ${bases.length ? '' : 'disabled'}>${tx('modoBases')} <small>${bases.length}</small></button><button role="tab" data-cf-modo="u" class="${uni ? 'on' : ''}" ${unis.length ? '' : 'disabled'} title="${unis.length ? '' : esc(tx('semUnicos'))}">${tx('modoUnicos')} <small>${unis.length}</small></button></div></div>
      <label>${uni ? tx('modoUnicos') : tx('base')}<select id="cf-base">${uni ? unis.map(u => `<option value="${esc(u.id)}" ${st.item.unico === u.id ? 'selected' : ''}>${esc(nmTxt(u.nome))} — ${esc(nomeBase(u))}</option>`).join('') : bases.map(([i, b]) => `<option value="${i}" ${i === st.base ? 'selected' : ''}>${esc(nmTxt(b.nome))}${b.req.level ? ' · ' + b.req.level : ''}</option>`).join('')}</select></label>
      <label>${tx('nivel')}<input id="cf-ilvl" type="number" min="1" max="100" value="${st.ilvl}"></label>
      <button class="btn prim" id="cf-novo">${tx('novo')}</button></div>
      <div class="cf-colar ${st.copiado ? 'tem' : ''}" id="cf-colar" tabindex="0" role="textbox" aria-label="${esc(tx('colarAqui'))}"><b>Ctrl+V</b><span>${esc(st.copiado ? tx('colarTem')(st.copiado.nome) : tx('colarAqui'))}</span></div>`;
  }
  function iconeCat(k, mec) {
    if (mec) return MEC(mec);
    const a = k === 'orb' ? M.ACOES.exalt : D.acoes.find(x => x.cat === k && x.icone);
    return a ? ICONE(a.icone) : '';
  }
  function htmlMoedas() {
    let itens;
    itens = [...D.acoes.filter(a => a.cat === st.cat && a.op !== 'reroll-reveal').map(a => ({ id: a.id, o: a })), ...D.omens.filter(o => catOmen(o) === st.cat).map(o => ({ id: o.id, o, omen: true }))];
    const fM = filtro(st.buscaMoeda);
    if (st.buscaMoeda.trim()) {
      itens = [...D.acoes.filter(a => a.op !== 'reroll-reveal').map(a => ({ id: a.id, o: a })), ...D.omens.map(o => ({ id: o.id, o, omen: true }))]
        .filter(({ o }) => fM.testa([o.nome.pt, o.nome.en, (o.desc || {}).pt, (o.desc || {}).en].join(' · ')));
    }
    if (st.soUteis && st.cat !== 'omen') itens = itens.filter(x => x.omen || M.podeUsar(st.item, x.id) || x.o.op === 'reveal');
    const tiles = itens.map(({ id, o, omen }) => {
      const on = omen && st.omens.includes(id), ic = iconeAcao(o);
      return `<button class="cf-moeda ${st.descSel === id ? 'sel' : ''} ${on ? 'on' : ''} ${omen ? 'omen' : ''}" data-arrasta="${omen ? 'omen' : 'moeda'}" data-id="${esc(id)}" style="--cor:${corDe(id)}">
        ${ic ? `<img src="${ic}" alt="" loading="lazy" draggable="false">` : '<i class="cf-sem-ic">✦</i>'}<span>${esc(o.nome[LG()] || o.nome.en)}</span>${o.min ? `<em>${o.min}+</em>` : ''}</button>`;
    }).join('');
    return `${caixaBusca('cf-busca-moeda', st.buscaMoeda, tx('buscaMoeda'), fM)}<div class="cf-cats ${st.buscaMoeda.trim() ? 'apagado' : ''}">${CATS.map(([k, en, pt, mec]) => { const ic = iconeCat(k, mec); return `<button class="${st.cat === k ? 'on' : ''}" data-cat="${k}">${ic ? `<img src="${ic}" alt="" draggable="false">` : ''}${window.L === 'en' ? en : pt}</button>`; }).join('')}</div>
      <label class="cf-check"><input type="checkbox" id="cf-uteis" ${st.soUteis ? 'checked' : ''}> ${tx('soUteis')}</label>
      <div class="cf-moedas">${tiles || `<p class="desc">${tx('nadaAchado')}</p>`}</div>${htmlDesc()}`;
  }
  // a caixa de descrição da currency escolhida (o que ela faz, se dá para usar agora e o botão de usar)
  function htmlDesc() {
    const id = st.descSel, a = M.ACOES[id], o = M.OMENS[id], x = a || o; if (!x) return '';
    const cat = CATS.find(c => c[0] === (o ? catOmen(o) : a.cat)) || [], d = descTxt(x), ic = iconeAcao(x);
    const pode = o ? null : a.op === 'reveal' ? !!st.item.mods.find(m => m.oculto) : M.podeUsar(st.item, id);
    const icCat = cat[3] ? MEC(cat[3]) : '';
    return `<div class="cf-desc" style="--cor:${corDe(id)}"><div class="cf-desc-topo">${ic ? `<img src="${ic}" alt="" draggable="false">` : ''}<div><b>${esc(nmTxt(x.nome))}</b>
        <small>${icCat ? `<img class="cf-mec" src="${icCat}" alt="">` : ''}${esc(cat.length ? (window.L === 'en' ? cat[1] : cat[2]) : '')}${a && a.min ? ' · ' + esc(tx('minNivel')(a.min)) : ''}</small></div></div>
      ${leitura(x) || (d ? `<p>${esc(d)}</p>` : `<p><i>${tx('semDesc')}</i></p>`)}
      ${pode == null ? '' : `<div class="cf-desc-pode ${pode ? 'sim' : 'nao'}">${pode ? '✓ ' + tx('podeUsar') : '✕ ' + tx('naoPode')}</div>`}
      <div class="cf-desc-bts">${o ? `<button class="btn ${st.omens.includes(id) ? '' : 'prim'}" data-omen-bt="${esc(id)}">${st.omens.includes(id) ? tx('desativar') : tx('ativar')}</button>` : `<button class="btn prim" data-usar="${esc(id)}">${tx('usar')} ▸</button>`}</div>
      <small class="cf-como">${tx('comoUsar')}</small></div>`;
  }


  // ---------- leitura completa de cada currency, presságio, essência, osso, runa…: o que faz, para que serve, regras
  // e as porcentagens no item que está na bancada agora (as mesmas contas da lista de afixos) ----------
  const LEIT = {
    pt: {
      oq: 'O que faz', serve: 'Para que serve', regras: 'Regras', agora: 'No seu item agora', pref: 'Prefixo', suf: 'Sufixo', prov: 'Mais prováveis · ≈ chance por sorteio', provItem: n => 'Mais prováveis · ≈ chance de vir no item (' + n + ' sorteios)', porSorteio: 'por sorteio', tirar: 'Chance de cada um sair', fraturar: 'Chance de cada um ser fraturado', estim: '≈ estimativa: pesos da comunidade, não os números oficiais do jogo.', estimIgual: '≈ sorteio igual entre os modificadores que podem ser escolhidos.',
      garantido: 'Modificador garantido neste item', garantidoOutro: 'Nesta base não tem modificador garantido: serve em outros tipos de item.', runaAqui: 'Efeito neste item', runaNao: 'Não serve neste tipo de item.',
      minNv: n => 'Só sorteia modificadores de nível ' + n + ' ou mais (tiers altos).', maxNv: n => 'Funciona em itens até o nível ' + n + '.',
      ops: {
        identify: ['Identifica o item e mostra os modificadores escondidos.', 'Usar em item não identificado (únicos e raros que caíram assim).'],
        transmute: ['Transforma um item Normal em Mágico com 1 modificador aleatório.', 'Primeiro passo do craft: dá a primeira chance de um bom modificador.'],
        augment: ['Adiciona 1 modificador aleatório a um item Mágico com espaço livre (máximo 1 prefixo e 1 sufixo).', 'Completar o item Mágico antes do Orbe Real.'],
        regal: ['Transforma um item Mágico em Raro e adiciona 1 modificador aleatório.', 'Passar o item Mágico bom para Raro mantendo o que ele já tem.'],
        alchemy: ['Transforma um item Normal ou Mágico em Raro com 4 modificadores aleatórios.', 'Começo rápido: muitos modificadores de uma vez, sem controle.'],
        exalt: ['Adiciona 1 modificador aleatório a um item Raro (até 3 prefixos e 3 sufixos).', 'Encher os espaços livres de um item Raro.'],
        chaos: ['Remove 1 modificador aleatório do item Raro e coloca 1 novo aleatório no lugar.', 'Trocar um modificador ruim (com presságios dá para escolher o lado).'],
        annul: ['Remove 1 modificador aleatório do item.', 'Tirar um modificador ruim para abrir espaço (com presságios dá para escolher o lado).'],
        divine: ['Sorteia de novo os números de todos os modificadores, dentro da faixa de cada tier.', 'Melhorar os valores de um item que já tem os modificadores certos.'],
        fracture: ['Fratura (trava) 1 modificador aleatório de um item Raro com 4 modificadores ou mais: ele não sai mais.', 'Proteger o modificador mais valioso antes de continuar o craft.'],
        vaal: ['Corrompe o item com um resultado imprevisível (implícito novo, soquete, ou nada). Corrompido não aceita mais craft.', 'Última aposta num item pronto.'],
        'essence-upgrade': ['Transforma um item Mágico em Raro e coloca um modificador garantido.', 'Garantir o modificador que você quer ao passar para Raro.'],
        'essence-replace': ['Remove 1 modificador aleatório do item Raro e coloca um modificador garantido.', 'Trocar um modificador ruim por um garantido.'],
        alloy: ['Remove 1 modificador aleatório do item Raro e coloca um modificador garantido da liga.', 'Garantir o modificador da liga (Ward, proteção…) num item Raro.'],
        quality: ['Aumenta a qualidade do item (até 20%).', 'Mais qualidade = mais dano ou defesa base.'],
        infuse: ['Aumenta a qualidade passando do máximo em até 10%, com chance de corromper o item.', 'Espremer o máximo de um item quase pronto.'],
        catalyst: ['Coloca qualidade em anel ou amuleto que fortalece os modificadores do tipo do catalisador (troca outros tipos de qualidade).', 'Aumentar os números dos modificadores daquele tipo.'],
        'socket-add': ['Adiciona 1 soquete de aprimoramento (para runas e núcleos de alma) em arma ou armadura.', 'Abrir espaço para encaixar runas.'],
        socket: ['Encaixa num soquete livre do item e dá o efeito abaixo (muda conforme o tipo de item).', 'Completar o item com um bônus fixo.'],
        mirror: ['Faz uma cópia espelhada do item. A cópia não aceita mais nenhuma modificação.', 'Duplicar um item pronto.'],
        desecrate: ['Profana o item Raro: adiciona um modificador do Abismo escondido, que você revela depois no Poço das Almas (escolhe 1 entre 3).', 'Buscar modificadores profanos fortes que não saem de outro jeito.'],
        reveal: ['Revela o modificador profano escondido: mostra 3 opções e você escolhe 1.', 'Terminar o modificador profano do osso.']
      },
      lado: { prefix: 'prefixos', suffix: 'sufixos' },
      gat: { chaos: 'Orbe do Caos', alchemy: 'Orbe da Alquimia', regal: 'Orbe Real', exalt: 'Orbe Exaltado', annul: 'Orbe da Anulação', 'essence-replace': 'Essência Perfeita', reveal: 'revelação no Poço das Almas', desecrate: 'osso do Abismo' },
      omen: {
        'remove-lowest': g => 'O próximo ' + g + ' remove o modificador de menor nível do item.',
        'remove-side': (g, l) => 'O próximo ' + g + ' só remove ' + l + '.',
        'alchemy-side': (g, l) => 'O próximo ' + g + ' cria o item com o máximo de ' + l + '.',
        'add-side': (g, l) => 'O próximo ' + g + ' só adiciona ' + l + '.',
        'add-count': (g, l, q) => 'O próximo ' + g + ' adiciona ' + (q || 2) + ' modificadores de uma vez.',
        'remove-count': (g, l, q) => 'O próximo ' + g + ' remove ' + (q || 2) + ' modificadores de uma vez.',
        catalyse: g => 'O próximo ' + g + ' usa a qualidade de catalisador do item para puxar modificadores do mesmo tipo.',
        'reveal-reroll': g => 'Na próxima ' + g + ' você pode sortear de novo as 3 opções.',
        'desecrate-faction': (g, l, q, f) => 'O próximo ' + g + ' só gera modificadores da facção ' + f + '.',
        'remove-desecrated': g => 'O próximo ' + g + ' só remove modificadores profanos.',
        'desecrate-side': (g, l) => 'O próximo ' + g + ' só profana ' + l + '.',
        'desecrate-putrefy': g => 'O próximo ' + g + ' profana com o efeito de putrefação.'
      },
      omenServe: 'Fica ativo no inventário e muda só o próximo uso da currency indicada; depois é consumido.'
    },
    en: {
      oq: 'What it does', serve: 'What it is for', regras: 'Rules', agora: 'On your item now', pref: 'Prefix', suf: 'Suffix', prov: 'Most likely · ≈ chance per roll', provItem: n => 'Most likely · ≈ chance to end up on the item (' + n + ' rolls)', porSorteio: 'per roll', tirar: 'Chance of each being removed', fraturar: 'Chance of each being fractured', estim: '≈ estimate: community weights, not official game numbers.', estimIgual: '≈ equal roll among the modifiers that can be picked.',
      garantido: 'Guaranteed modifier on this item', garantidoOutro: 'No guaranteed modifier on this base: it works on other item types.', runaAqui: 'Effect on this item', runaNao: 'Does not work on this item type.',
      minNv: n => 'Only rolls modifiers of level ' + n + ' or higher (high tiers).', maxNv: n => 'Works on items up to level ' + n + '.',
      ops: null, lado: { prefix: 'prefixes', suffix: 'suffixes' }, gat: null, omen: null, omenServe: 'Stays active in your inventory and changes only the next use of that currency; then it is consumed.'
    }
  };
  const LT = () => window.L === 'en' ? { ...LEIT.pt, ...Object.fromEntries(Object.entries(LEIT.en).filter(([, v]) => v != null)) } : LEIT.pt;
  // as chances de cada modificador se esta currency for usada agora (só para as que adicionam modificador)
  function chancesDe(a) {
    if (!a || !['transmute', 'augment', 'regal', 'exalt', 'alchemy', 'chaos'].includes(a.op) || !M.podeUsar(st.item, a.id)) return null;
    const it = st.item, os = M.omensDaAcao(a, st.omens), lado = (os.find(o => /-side$/.test(o.efeito)) || {}).lado || null;
    let base = it; if (it.raridade === 'normal') base = { ...it, raridade: 'magic' }; if (['regal', 'alchemy'].includes(a.op)) base = { ...it, raridade: 'rare' };
    const el = M.elegiveis(base, { min: a.min || 0, lado, catalisar: os.some(o => o.efeito === 'catalyse') });
    if (!el.length) return null;
    const ch = Object.fromEntries(el.map(x => [x.id, x.chance])), pre = el.filter(x => M.MODS[x.id].lado === 'prefix').reduce((s, x) => s + x.chance, 0), suf = el.filter(x => M.MODS[x.id].lado === 'suffix').reduce((s, x) => s + x.chance, 0);
    const noItem = a.op === 'alchemy' ? M.chanceNoItem(st.item, a.id, st.omens) : null;
    if (noItem) {     // Alquimia: a lista vai pela chance de vir no item, com a de cada sorteio ao lado
      const gs = grupos(el.map(x => x.id), ch).map(g => ({ ...g, porSorteio: g.chance, chance: Math.min(1, g.ids.reduce((s, id) => s + (noItem.porMod[id] || 0), 0)) })).sort((x, y) => y.chance - x.chance);
      return { pre, suf, sorteios: noItem.sorteios, top: gs.slice(0, 5) };
    }
    return { pre, suf, top: grupos(el.map(x => x.id), ch).slice(0, 5) };
  }
  const pct = v => (v * 100 >= 10 ? Math.round(v * 100) : (Math.round(v * 1000) / 10)) + '%';
  function leitura(x, curta) {
    const a = M.ACOES[x.id], o = !a && M.OMENS[x.id], T = LT(), L = LG(), ops = LEIT.pt.ops;
    const partes = [];
    if (o) {
      const g = (LEIT.pt.gat[o.gatilho] || o.gatilho), l = T.lado[o.lado] || '', f = o.faccao ? (tx('fac')[o.faccao] || o.faccao) : '';
      const fn = LEIT.pt.omen[o.efeito];
      if (window.L !== 'en' && fn) partes.push('<div class="lt-b"><b>' + T.oq + '</b><p>' + esc(fn(g, l, o.qtd, f)) + '</p></div>');
      else partes.push('<div class="lt-b"><b>' + T.oq + '</b><p>' + esc(descTxt(o)) + '</p></div>');
      partes.push('<div class="lt-b"><b>' + T.serve + '</b><p>' + esc(T.omenServe) + '</p></div>');
      return '<div class="cf-leit">' + partes.join('') + '</div>';
    }
    if (!a) return '';
    const op = a.cat === 'liquid' ? 'essence-replace' : a.op, t = ops[op];
    if (window.L !== 'en' && t) { partes.push('<div class="lt-b"><b>' + T.oq + '</b><p>' + esc(t[0]) + '</p></div>'); if (!curta) partes.push('<div class="lt-b"><b>' + T.serve + '</b><p>' + esc(t[1]) + '</p></div>'); }
    else partes.push('<div class="lt-b"><b>' + T.oq + '</b><p>' + esc(descTxt(a)) + '</p></div>');
    const regras = [];
    if (a.min) regras.push(T.minNv(a.min));
    if (a.max) regras.push(T.maxNv(a.max));
    if (regras.length) partes.push('<div class="lt-b"><b>' + T.regras + '</b><ul>' + regras.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul></div>');
    // garantido (essências, ligas, emoções líquidas): o modificador com a faixa de números
    if (a.garantidos) {
      const ms = M.garantidoPara(a, st.item.base);
      partes.push('<div class="lt-b"><b>' + T.garantido + '</b>' + (ms ? '<ul>' + ms.filter(id => M.MODS[id]).map(id => '<li class="lt-g">' + M.faixa(M.MODS[id], L).map(esc).join('<br>') + '</li>').join('') + '</ul>' : '<p class="lt-n">' + esc(T.garantidoOutro) + '</p>') + '</div>');
    }
    // runas e núcleos: o efeito neste tipo de item
    if (a.op === 'socket' && M.RUNAS[(a.gear || {}).socketable]) {
      const lin = M.runaTexto(a.gear.socketable, st.item, L);
      partes.push('<div class="lt-b"><b>' + T.runaAqui + '</b>' + (lin.length ? '<ul>' + lin.map(l => '<li class="lt-g">' + esc(l) + '</li>').join('') + '</ul>' : '<p class="lt-n">' + esc(T.runaNao) + '</p>') + '</div>');
    }
    // porcentagens no item de agora
    const c = chancesDe(a);
    if (c) partes.push('<div class="lt-b lt-ch"><b>' + T.agora + '</b><div class="lt-ps"><span><i class="cf-ps p">P</i>' + T.pref + ' <b>' + pct(c.pre) + '</b></span><span><i class="cf-ps s">S</i>' + T.suf + ' <b>' + pct(c.suf) + '</b></span></div>'
      + '<small>' + (c.sorteios ? T.provItem(c.sorteios) : T.prov) + '</small><ul>' + c.top.map(g => '<li><span>' + esc(g.texto) + '</span>' + (g.porSorteio != null ? '<em class="lt-sort">' + pct(g.porSorteio) + ' ' + T.porSorteio + '</em>' : '') + '<b>' + pct(g.chance) + '</b></li>').join('') + '</ul><p class="lt-est">' + esc(T.estim) + '</p></div>');
    // Anulação e Fratura: a chance de cada modificador do item ser o escolhido
    const ct = M.chanceDeTirar(st.item, a.id, st.omens);
    if (ct && Object.keys(ct).length) {
      const L = LG();
      partes.push('<div class="lt-b lt-ch"><b>' + T.agora + '</b><small>' + (a.op === 'fracture' ? T.fraturar : T.tirar) + '</small><ul>' + Object.entries(ct).sort((x, y) => y[1] - x[1]).map(([i, p]) => { const m = st.item.mods[i], d = M.MODS[m.id]; return '<li><span>' + PS(d.lado) + ' ' + esc(M.linhas(d, m.v, L).join(' / ')) + '</span><b>' + pct(p) + '</b></li>'; }).join('') + '</ul><p class="lt-est">' + esc(T.estimIgual) + '</p></div>');
    }
    return '<div class="cf-leit">' + partes.join('') + '</div>';
  }

  // ---------- o item (no estilo do jogo): implícito no topo, 3 prefixos, depois 3 sufixos, e o cálculo ----------
  const PS = lado => `<b class="cf-ps ${lado === 'prefix' ? 'p' : 's'}" title="${lado === 'prefix' ? tx('prefixo') : tx('sufixo')}">${lado === 'prefix' ? 'P' : 'S'}</b>`;
  function linhaMod(it, m, i, editar, tirar) {
    if (m.oculto) return `<li class="cf-mod oculto">${PS(m.lado)}<img class="cf-mec" src="${MEC('AbyssWellOfSouls')}" alt=""><span>${tx('oculto')}${m.faccao ? ' · ' + esc(tx('fac')[m.faccao] || m.faccao) : ''}</span></li>`;
    const d = M.MODS[m.id], L = LG(), lin = M.linhas(d, m.v, L);
    const cls = [m.fraturado ? 'frat' : '', m.profano ? 'prof' : '', d.tipo === 'essence' ? 'ess' : '', m.liga ? 'liga' : '', m.criado ? 'criado' : ''].join(' ');
    return `<li class="cf-mod ${cls}" title="${esc((m.nomeJogo ? m.nomeJogo + ' · ' : '') + M.faixa(d, L).join(' · '))}">${PS(d.lado)}<em class="cf-t">T${m.tierJogo || tier(it.base, m.id)}</em>
      <span>${lin.map(esc).join('<br>')}${m.fraturado ? ` <i>(${tx('fraturado')})</i>` : ''}${m.profano ? ` <i>(${tx('profano')})</i>` : ''}</span>
      ${editar ? `<button class="cf-mini" data-fraturar="${i}" title="🔒">🔒</button><button class="cf-mini" data-tirar="${i}" title="✕">✕</button>` : tirar ? `<button class="cf-mini cf-tirar" data-tirar="${i}" title="${esc(tx('tirarMod'))}">✕</button>` : ''}</li>`;
  }
  const seta = (v, ref) => v > ref + 1e-9 ? '<i class="cf-up">▲</i>' : v < ref - 1e-9 ? '<i class="cf-down">▼</i>' : '';
  const fx = (v, casas) => casas ? (Math.round(v * 10 ** casas) / 10 ** casas).toFixed(casas) : String(Math.round(v));
  const fxD = (d, casas) => (d > 0 ? '+' : '') + fx(d, casas);
  const mudou = (v, pv) => pv != null && v !== pv ? (v > pv ? '<i class="cf-up">▲</i>' : '<i class="cf-down">▼</i>') : '';
  // o cálculo: cada número com a base ao lado e a seta (▲ verde subiu, ▼ vermelho caiu); a coluna da direita é o último passo
  function htmlCalc(it, anterior) {
    const c = C.item(it), p = anterior ? C.item(anterior) : null, linhas = [];
    const lin = (rot, v, base, txt, casas, pv, forte) => {
      const d = pv != null ? Math.round((v - pv) * 100) / 100 : 0;
      linhas.push(`<tr class="${forte ? 'forte' : ''}"><th>${rot}</th><td>${txt}${seta(v, base)}</td><td class="cf-cb">${tx('calcBase')} ${fx(base, casas)}</td><td class="cf-cd">${d ? `<span class="${d > 0 ? 'up' : 'down'}">${fxD(d, casas)}</span>` : ''}</td></tr>`);
    };
    const faixa = ([a, b]) => `${a}–${b}`, med = ([a, b]) => (a + b) / 2;
    if (c.arma) {
      const a = c.arma, b = c.armaBase, pa = p && p.arma;
      lin(tx('danoFis'), med(a.phys), med(b.phys), faixa(a.phys), 0, pa && med(pa.phys));
      for (const [k, r] of [['fire', 'danoFogo'], ['cold', 'danoFrio'], ['light', 'danoRaio'], ['chaos', 'danoCaos']]) if (a[k][1] || (pa && pa[k][1])) lin(tx(r), med(a[k]), med(b[k]), faixa(a[k]), 0, pa && med(pa[k]));
      lin(tx('aps'), a.aps, b.aps, fx(a.aps, 2), 2, pa && pa.aps);
      lin(tx('crit'), a.crit, b.crit, fx(a.crit, 2) + '%', 2, pa && pa.crit);
      if (a.critBonus) lin(tx('critBonus'), a.critBonus, 0, '+' + a.critBonus + '%', 0, pa && pa.critBonus);
      lin(tx('pdps'), a.pdps, b.pdps, fx(a.pdps, 1), 1, pa && pa.pdps);
      if (a.edps || (pa && pa.edps)) lin(tx('edps'), a.edps, b.edps, fx(a.edps, 1), 1, pa && pa.edps);
      if (a.cdps || (pa && pa.cdps)) lin(tx('cdps'), a.cdps, b.cdps, fx(a.cdps, 1), 1, pa && pa.cdps);
      lin(tx('dps'), a.dps, b.dps, fx(a.dps, 1), 1, pa && pa.dps, true);
    }
    const d = c.defesa, b = c.defesaBase, pd = p && p.defesa;
    for (const k of ['armour', 'evasion', 'es', 'ward', 'block', 'spirit']) if (d[k] || b[k] || (pd && pd[k])) lin(tx(k) + (k === 'block' ? ' %' : ''), d[k], b[k], String(d[k]), 0, pd && pd[k], k !== 'block' && k !== 'spirit');
    // o que soma no personagem (vida, resistências...)
    const g = c.globais, pg = p && p.globais, extra = [];
    for (const k of ['life', 'mana', 'es', 'armour', 'evasion', 'ward', 'str', 'dex', 'int', 'move']) if (g[k]) extra.push(`<span>${tx(k)} <b>+${g[k]}${k === 'move' ? '%' : ''}</b>${mudou(g[k], pg && pg[k])}</span>`);
    for (const k of ['fire', 'cold', 'light', 'chaos']) if (g.res[k]) extra.push(`<span class="res-${k}">${tx(k)} <b>${g.res[k] > 0 ? '+' : ''}${g.res[k]}%</b>${mudou(g.res[k], pg && pg.res[k])}</span>`);
    if (!linhas.length && !extra.length) return '';
    return `<div class="cf-calc"><div class="cf-calc-tit">${tx('calc')}${anterior ? `<span>Δ ${tx('desdeUltimo')}</span>` : ''}</div>
      ${linhas.length ? `<table>${linhas.join('')}</table>` : ''}${extra.length ? `<div class="cf-calc-g">${extra.join('')}</div>` : ''}</div>`;
  }
  // cartão do item (o "tooltip" do jogo); opções: editar (montar à mão), calculo, anterior (para o Δ do último passo), solta (alvo de currency)
  function maxSoqDe(it) { const m = M.maxSoquetes(it); return m ? m + (it.corrompido ? 1 : 0) : 0; }   // base sem soquete no jogo não ganha nem corrompida
  function htmlSoquetes() {
    const it = st.item, mx = maxSoqDe(it);
    if (!mx && !it.soquetes) return `<div class="cf-soq-campo"><span>${tx('soquetes')}</span><small>${tx('soqNenhum')}</small></div>`;
    return `<div class="cf-soq-campo"><span>${tx('soquetes')}</span>${Array.from({ length: Math.max(mx, it.soquetes) + 1 }, (_, n) => `<button class="${it.soquetes === n ? 'on' : ''}" data-soq="${n}" ${n > mx ? 'disabled' : ''}>${n}</button>`).join('')}<small>${tx('soqMax')(mx, it.corrompido)}</small></div>`;
  }
  // REGRA GLOBAL: o que está em cada soquete (runa, núcleo de alma, ídolo) é o mesmo no boneco, no inventário e no cartão:
  // o ícone certo, o nome e o efeito com o número que veio do jogo. Linha que não bate com nenhuma runa dos dados fica com o
  // texto dela e o mesmo ícone de soquete ocupado (◆) nos dois lugares. Passar o mouse no soquete mostra o que tem dentro.
  // "Bound: ..." (efeito vinculado) traduz o prefixo e o resto da linha
  const trSoq = l => { const m = /^(?:Bound|Bonded):\s*(.+)$/i.exec(l), tr = t => window.trLinha ? window.trLinha(t) : t; return m ? (LG() === 'pt' ? 'Vinculado: ' : 'Bound: ') + tr(m[1]) : tr(l); };
  function soqInfo(it) {
    const soltas = (it.fixas || []).filter(x => x.k === 'runa').map(x => x.t), runas = it.runas || [];
    const n = Math.max(it.soquetes || 0, runas.length + soltas.length), L = LG(), out = [];
    for (let i = 0; i < n; i++) {
      const rid = runas[i], rn = rid && M.RUNAS[rid], solta = !rn && i >= runas.length ? soltas[i - runas.length] : null;
      const txOrig = (it.runasTxt || [])[i];
      if (rn) out.push({ ic: rn.icone ? ICONE(rn.icone) : '', nome: nmTxt(rn.nome), txt: txOrig ? [trSoq(txOrig)] : M.runaTexto(rid, it, L) });
      else if (solta) out.push({ ic: '', nome: '', txt: [trSoq(solta)] });
      else out.push(null);
    }
    return out;
  }
  const soqDica = s => s ? `${esc(s.txt.join('\n'))}" data-soq-nome="${esc(s.nome || '')}" data-soq-ic="${esc(s.ic || '')}` : esc(tx('soqVazio'));
  const soqBola = s => !s ? '' : s.ic ? `<img src="${s.ic}" alt="">` : '<b class="cf-soq-desc">◆</b>';
  const soqArte = it => { const ss = soqInfo(it); return ss.length ? `<span class="cf-soq-arte n${ss.length}">${ss.map(x => `<i class="${x ? 'cheio' : ''}" data-soq-dica="${soqDica(x)}">${soqBola(x)}</i>`).join('')}</span>` : ''; };
  // soquetes no cartão: cada soquete numa linha com o que está engastado (ícone, nome e efeito), igual ao boneco
  function htmlSoqCartao(it) {
    const ss = soqInfo(it); if (!ss.length) return '';
    const linhas = ss.map(x => x ? `<div class="cf-soq-it cheio" data-soq-dica="${soqDica(x)}"><i class="cf-soq-b cheio">${soqBola(x)}</i><span>${x.nome ? `<b>${esc(x.nome)}</b>` : ''}<em>${x.txt.map(esc).join('<br>')}</em></span></div>`
      : `<div class="cf-soq-it"><i class="cf-soq-b"></i><span class="vazio">${esc(tx('soqVazio'))}</span></div>`);
    return `<div class="cf-soq"><div class="cf-soq-l"><span>${tx('soquetes')}</span></div>${linhas.join('')}</div>`;
  }
  // linha fixa (implícito, encantamento): "Allocates X" = a passiva que o item aloca, com o nome em PT-BR da árvore
  let nomesArv = null, pedindoArv = false;
  function trFixa(l) {
    const cs = /^Has (\d+) Charm Slots?$/i.exec(l); if (cs && LG() === 'pt') return `Tem ${cs[1]} espaço${cs[1] === '1' ? '' : 's'} de patuá`;
    const m = /^Allocates (.+)$/i.exec(l);
    if (!m) return window.trLinha ? window.trLinha(l) : l;
    if (LG() === 'en') return l;
    if (!nomesArv && !pedindoArv && window.carregarArvore) { pedindoArv = true; window.carregarArvore().then(A => { nomesArv = {}; for (const [h, n] of Object.entries((A && A.nos) || {})) { const pt = ((A.pt || {})[h] || [])[0]; if (n[3] && pt && !nomesArv[n[3]]) nomesArv[n[3]] = pt; } desenhar(); }).catch(() => {}); }
    const pt = nomesArv && nomesArv[m[1]];
    return tx('aloca') + ' ' + (pt && pt !== m[1] ? `${pt} (${m[1]})` : m[1]);
  }
  // afixo colado sem modificador nos dados: marca P/S, o tier do jogo e o texto traduzido onde houver
  const linhaTexto = a => `<li class="cf-mod cf-mod-txt ${a.fraturado ? 'frat' : ''} ${a.profano ? 'prof' : ''}" title="${esc(a.nome || '')}">${PS(a.lado)}<em class="cf-t">${a.tier ? 'T' + a.tier : ''}</em><span>${a.linhas.map(l => esc(window.trLinha ? window.trLinha(l) : l)).join('<br>')}${a.fraturado ? ` <i>(${tx('fraturado')})</i>` : ''}${a.profano ? ` <i>(${tx('profano')})</i>` : ''}</span></li>`;
  // joia única: o nome e a arte dela; não identificada = só o aviso (como no jogo); identificada = as linhas sorteadas
  const uniDe = it => it && it.unico && M.UNICOS ? M.UNICOS.get(it.unico) : null;
  function htmlUnico(it) {
    if (it.naoId) return `<div class="cf-naoid">${esc(tx('naoId'))}<small>${esc(tx('naoIdDica'))}</small></div>`;
    const L = LG(), tr = t => window.trLinha ? window.trLinha(t) : t;
    return `<ul class="cf-mods cf-uni">${(it.uLinhas || []).map(l => `<li class="cf-mod ${l.profano ? 'profano' : ''} ${l.encanto ? 'encanto' : ''}"><span>${esc(L === 'pt' && l.pt ? l.pt : L === 'pt' ? tr(l.en) : l.en)}</span></li>`).join('')}</ul>`;
  }
  const icoUni = {};
  function icoItem(it, b) {
    const u = uniDe(it), nome = u ? u.nome.en : it.raridade === 'unique' ? it.nomeJogo : '';
    if (!nome) return ICONE(b.icone);
    const k = nome + '|' + b.nome.en;
    if (!(k in icoUni)) { icoUni[k] = null; window.imp.iconeUnico(nome, b.nome.en).then(v => { if (v) { icoUni[k] = v; desenhar(); } }).catch(() => {}); }
    return icoUni[k] || ICONE(u ? u.icone : b.icone);
  }
  const brasaDe = it => it.corrompido ? 'b-corr' : it.mods.some(m => m.oculto || m.profano) ? 'b-abismo' : it.mods.some(m => m.fraturado) ? 'b-frat' : 'b-' + (it.raridade || 'normal');
  // nome de uma propriedade do texto do jogo no idioma do app
  const PROP_PT = { 'Armour': 'Armadura', 'Evasion Rating': 'Evasão', 'Energy Shield': 'Escudo de energia', 'Ward': 'Salvaguarda Rúnica', 'Runic Ward': 'Salvaguarda Rúnica', 'Block chance': 'Chance de bloqueio', 'Spirit': 'Espírito',
    'Physical Damage': 'Dano físico', 'Elemental Damage': 'Dano elemental', 'Chaos Damage': 'Dano de caos', 'Critical Hit Chance': 'Chance de crítico', 'Attacks per Second': 'Ataques por segundo', 'Reload Time': 'Tempo de recarga', 'Charm Slots': 'Espaços de amuleto', 'Limited to': 'Limitado a', 'Radius': 'Raio' };
  const propNome = n => LG() === 'pt' ? PROP_PT[n.trim()] || n : n;
  function cartao(it, op = {}) {
    const b = D.bases[it.base], L = LG(), rot = D.rotulos[L] || D.rotulos.en;
    const c = C.item(it), props = [];
    if (c.arma) {
      const a = c.arma;
      props.push(`<div>${esc(rot.physical || 'Physical')}: <b class="${a.phys[0] !== c.armaBase.phys[0] ? 'aum' : ''}">${a.phys.join('–')}</b></div>`);
      const el = [['fire', '#ff7a3d'], ['cold', '#6ab8ff'], ['light', '#ffd84a']].filter(([k]) => a[k][1]).map(([k, cor]) => `<b style="color:${cor}">${a[k].join('–')}</b>`);
      if (el.length) props.push(`<div>${esc(rot.elemental || 'Elemental')}: ${el.join(', ')}</div>`);
      props.push(`<div>${esc(rot.crit || 'Critical Hit Chance')}: <b class="${a.crit !== c.armaBase.crit ? 'aum' : ''}">${fx(a.crit, 2)}%</b></div><div>${esc(rot.aps || 'Attacks per Second')}: <b class="${a.aps !== c.armaBase.aps ? 'aum' : ''}">${fx(a.aps, 2)}</b></div>`);
    }
    // item colado/copiado e ainda não mexido: os valores exatamente como vieram (o cálculo não conhece tudo do único)
    if (it.propsTexto && it.propsTexto.length) { props.length = 0; for (const l of it.propsTexto) { const [n, v] = [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]; props.push(`<div>${esc(propNome(n))}: <b>${esc(v)}</b></div>`); } }
    else for (const k of ['block', 'armour', 'evasion', 'es', 'spirit']) if (c.defesa[k]) props.push(`<div>${esc(rot[k] || tx(k))}: <b class="${c.defesa[k] !== c.defesaBase[k] ? 'aum' : ''}">${c.defesa[k]}${k === 'block' ? '%' : ''}</b></div>`);
    const fixas = it.fixas || [], deFx = k => fixas.filter(x => x.k === k).map(x => x.t);
    const imp = fixas.length ? deFx('implicito') : M.implicitosTexto(it, L), ench = [...(it.enchants || []).flatMap(e => M.linhas(D.enchants[e.id], e.v, L)), ...deFx('encant')];
    const qTipo = it.tipoQualidade ? ' · ' + esc(((D.qualidades.find(q => q.id === it.tipoQualidade) || {}).tags || []).join('/')) : '';
    // ordem do jogo: prefixos primeiro, depois sufixos (o índice original fica para ✕ e 🔒)
    const ladoDe = m => m.lado || (M.MODS[m.id] || {}).lado;
    // afixos do Ctrl+Alt+C sem modificador nos dados entram na mesma ordem (com a marca P/S e o tier do jogo)
    const ordemTudo = [...it.mods.map((m, i) => [m, i]), ...(it.afixosTexto || []).map(a => [{ ...a, texto: true }, -1])].sort((x, y) => (ladoDe(x[0]) === 'prefix' ? 0 : 1) - (ladoDe(y[0]) === 'prefix' ? 0 : 1));
    const abismo = it.mods.some(m => m.oculto || m.profano);
    return `<div class="cf-item r-${it.raridade} ${it.corrompido ? 'corr' : ''} ${abismo ? 'abismo' : ''} ${brasaDe(it)}" ${op.solta ? 'data-solta="atual"' : ''}>
      <div class="cf-cab"><span class="cf-cab-ic"><img src="${icoItem(it, b)}" alt="" draggable="false"></span><div>${uniDe(it) ? `<b>${esc(nmTxt(uniDe(it).nome))}</b>` : it.nomeJogo ? `<b>${esc(it.nomeJogo)}</b>` : ''}<b>${esc(nmTxt(b.nome))}</b><small>${esc(nmTxt(b.classe))} · ${tx(it.raridade)} · ${tx('nivel')} ${it.ilvl}</small></div></div>
      ${props.length || it.qualidade ? `<div class="cf-props">${it.qualidade ? `<div>${tx('qualidade')}: <b class="aum">+${it.qualidade}%</b>${qTipo}</div>` : ''}${props.join('')}</div>` : ''}
      ${it.reqTexto || b.req.level ? `<div class="cf-req">${tx('req')} ${it.reqTexto || b.req.level}</div>` : ''}
      ${ench.length ? `<div class="cf-ench">${ench.map(l => esc(trFixa(l))).join('<br>')}</div>` : ''}
      ${imp.length ? `<div class="cf-imp"><small>${tx('implicito')}</small>${imp.map(l => esc(trFixa(l))).join('<br>')}</div>` : ''}
      ${htmlSoqCartao(it)}
      ${it.raridade === 'unique' && (uniDe(it) || (it.extras || []).length) ? `<div class="cf-uni-rot"><span>${esc(tx('modsUnico'))}</span><small>${esc(tx('modsUnicoDica'))}</small></div>` : ''}${uniDe(it) ? htmlUnico(it) : ''}<ul class="cf-mods">${ordemTudo.map(([m, i]) => m.texto ? linhaTexto(m) : linhaMod(it, m, i, op.editar, op.solta)).join('') || (uniDe(it) || (it.extras || []).length ? '' : '<li class="cf-mod vazio">—</li>')}${(it.extras || []).map(l => `<li class="cf-mod ${it.raridade === 'unique' ? 'cf-uni-l' : 'extra'}"><span>${esc(window.trLinha ? window.trLinha(l) : l)}</span></li>`).join('')}</ul>
      ${op.vincular && it.raridade !== 'unique' && (it.extras || []).length ? `<div class="cf-vinc"><small>${esc(tx('vincularDica'))}</small><button class="btn" data-vincular="${esc(op.vincular)}">${esc(tx('vincular'))}</button></div>` : ''}
      ${it.corrompido ? `<div class="cf-flag">${tx('corrompido')}</div>` : ''}${it.espelhado ? `<div class="cf-flag esp">${tx('espelhado')}</div>` : ''}
      ${op.calculo !== false && !(it.propsTexto && it.propsTexto.length) ? htmlCalc(it, op.anterior) : ''}
    </div>`;
  }
  function htmlItem() {
    const it = st.item, L = LG(), lim = M.limites(it);
    const conta = lado => it.mods.filter(m => (m.lado || (M.MODS[m.id] || {}).lado) === lado).length + (it.afixosTexto || []).filter(a => a.lado === lado).length;
    const oc = it.mods.find(m => m.oculto && m.opcoes);
    const ant = st.hist.length ? st.hist[st.hist.length - 1].item : null;
    return `${cartao(it, { editar: st.montar, anterior: ant, solta: true, vincular: st.inv.atual })}
    ${htmlSoquetes()}
    <div class="cf-cont"><span>${PS('prefix')} ${tx('prefixos')} <b>${conta('prefix')} / ${lim.prefix}</b></span><span>${PS('suffix')} ${tx('sufixos')} <b>${conta('suffix')} / ${lim.suffix}</b></span></div>
    ${oc ? `<div class="cf-poco"><div class="rot"><img class="cf-mec" src="${MEC('AbyssWellOfSouls')}" alt="">${tx('poco')}</div>${oc.opcoes.map(id => `<button class="cf-opc" data-escolher="${esc(id)}">${M.linhas(M.MODS[id], M.MODS[id].stats.map(s => Math.round((s[1] + s[2]) / 2)), L).map(esc).join('<br>')}<small>${esc(M.faixa(M.MODS[id], L).join(' · '))}${M.MODS[id].faccao ? ' · ' + esc(tx('fac')[M.MODS[id].faccao] || '') : ''}</small></button>`).join('')}
      ${oc.eco ? `<button class="btn" data-usar="reroll-reveal">${tx('sortear')}</button>` : ''}</div>` : ''}
    <div class="cf-msg ${st.msgErro ? 'erro' : ''}">${esc(st.msg || '')}</div>${htmlTeste()}
    <div class="cf-botoes"><button class="btn" id="cf-desfazer" ${st.hist.length ? '' : 'disabled'} title="Ctrl+Z">↶ ${tx('desfazer')}</button><button class="btn" id="cf-refazer" ${(st.refazer || []).length ? '' : 'disabled'} title="Ctrl+Y">↷ ${tx('refazer')}</button><button class="btn" id="cf-recomecar">↺ ${tx('recomecar')}</button>
      <button class="btn ${st.montar ? 'prim' : ''}" id="cf-montar">✎ ${tx('montar')}</button><button class="btn prim" id="cf-testar" title="${esc(tx('testarDica'))}">⚖ ${tx('testar')}</button><button class="btn" id="cf-add-copia" title="${esc(tx('addCopiaDica'))}">💾 ${tx('addCopia')}</button><button class="btn" id="cf-add-branco" title="${esc(tx('addBrancoDica'))}">＋ ${tx('addBranco')}</button><button class="btn" id="cf-apagar-atual" title="${esc(tx('apagarItem'))}">✕ ${tx('apagarCurto')}</button></div>
    ${st.montar ? `<p class="desc">${tx('montarDica')}</p>` : ''}
    <div class="cf-omens"><span>${tx('omensAtivos')}:</span> ${st.omens.length ? st.omens.map(o => `<button class="cf-chip" data-omen-bt="${esc(o)}">${esc(nomeAcao(o))} ✕</button>`).join('') : `<i>${tx('nenhum')}</i>`}</div>
    <div class="cf-gastos"><span>${tx('gastos')}:</span> ${Object.keys(it.gastos || {}).length ? Object.entries(it.gastos).map(([id, n]) => `<span class="cf-chip">${esc(nomeAcao(id))} ×${n}</span>`).join('') : `<i>${tx('gastoNada')}</i>`}</div>`;
  }
  // chances: para a currency escolhida (se ela adiciona modificador) ou para um exaltado/transmutação genéricos
  function chancesAgora() {
    const it = st.item, a = M.ACOES[st.sel] || M.ACOES.exalt, os = M.omensDaAcao(a, st.omens);
    let base = it;
    if (it.raridade === 'normal') base = { ...it, raridade: 'magic' };
    else if (it.raridade === 'magic' && (a.op === 'regal' || it.mods.length >= 2)) base = { ...it, raridade: 'rare' };
    const lado = (os.find(o => /-side$/.test(o.efeito)) || {}).lado || null;
    return Object.fromEntries(M.elegiveis(base, { min: ['transmute', 'augment', 'regal', 'exalt', 'chaos'].includes(a.op) ? a.min || 0 : 0, lado, catalisar: os.some(o => o.efeito === 'catalyse') }).map(x => [x.id, x.chance]));
  }
  function grupos(ids, ch) {
    const g = new Map(), L = LG();
    for (const id of ids) {
      const d = M.MODS[id], k = d.lado + '|' + d.familia.join('+');
      if (!g.has(k)) g.set(k, { chave: k, ids: [], chance: 0, texto: M.faixa(d, L).map(l => l.replace(/\(?-?\d+(?:\.\d+)?(?:[–-]-?\d+(?:\.\d+)?\))?/g, '#')).join(' / ') });
      const x = g.get(k); x.ids.push(id); x.chance += ch[id] || 0;
    }
    return [...g.values()].map(x => ({ ...x, ids: x.ids.sort((a, b) => M.MODS[b].nivel - M.MODS[a].nivel) })).sort((a, b) => b.chance - a.chance);
  }
  // Abismo: os modificadores profanos de cada facção que podem vir nesta base, separados em prefixo e sufixo
  function htmlAbismo() {
    const it = st.item, pool = M.poolDe[it.base], L = LG(), ids = Object.keys((pool && pool.profanos) || {}).filter(id => M.MODS[id]);
    if (!ids.length) return `<p class="desc">${tx('semAbismo')}</p>`;
    const frac = (D.mecanicas || {}).abyssMarkMinimumLevelFraction || 0.4;
    const col = ([fac, omen]) => {
      const o = M.OMENS[omen], meus = ids.filter(id => M.MODS[id].faccao === fac);
      const lista = lado => meus.filter(id => M.MODS[id].lado === lado).sort((a, b) => M.MODS[a].nivel - M.MODS[b].nivel)
        .map(id => { const m = M.MODS[id], ok = m.nivel * frac <= it.ilvl; return `<li class="${ok ? '' : 'nao'}">${M.faixa(m, L).map(esc).join('<br>')}<small>${tx('nivelMod')} ${m.nivel}</small></li>`; }).join('') || '<li class="nao">—</li>';
      return `<div class="cf-fac"><div class="cf-fac-topo">${o && o.icone ? `<img src="${ICONE(o.icone)}" alt="">` : ''}<b>${esc(tx('fac')[fac])}</b><span>${meus.length}</span></div>
        <div class="cf-fac-lado">${PS('prefix')} ${tx('prefixo')}</div><ul>${lista('prefix')}</ul><div class="cf-fac-lado">${PS('suffix')} ${tx('sufixo')}</div><ul>${lista('suffix')}</ul></div>`;
    };
    return `<div class="cf-abismo-topo"><img class="cf-mec g" src="${MEC('Abyss')}" alt=""><img class="cf-mec g" src="${MEC('AbyssWellOfSouls')}" alt=""><p class="desc">${tx('abismoDica')}</p></div><div class="cf-facs">${FACCOES.map(col).join('')}</div>`;
  }
  function htmlLado() {
    const abas = [['pool', tx('possiveis')], ['abismo', `<img class="cf-mec" src="${MEC('Abyss')}" alt="">${tx('abismo')}`], ['alvos', tx('alvos') + (st.alvos.length ? ` (${st.alvos.length})` : '')], ['hist', tx('historico') + ` (${st.hist.length})`]];
    let corpo = '';
    if (st.aba === 'pool') {
      const it = st.item, b = D.bases[it.base], ch = chancesAgora(), L = LG();
      let ids = b.mods.filter(id => M.MODS[id] && M.MODS[id].tipo === 'natural' && M.MODS[id].nivel <= it.ilvl);
      if (st.lado !== 'all') ids = ids.filter(id => M.MODS[id].lado === st.lado);
      if (st.soPodem) ids = ids.filter(id => ch[id]);
      const fP = filtro(st.buscaMod);
      if (st.buscaMod.trim()) ids = ids.filter(id => fP.testa([...M.faixa(M.MODS[id], 'pt'), ...M.faixa(M.MODS[id], 'en')].join(' · ')));
      ids.sort((x, y) => (ch[y] || 0) - (ch[x] || 0) || M.MODS[y].nivel - M.MODS[x].nivel);
      corpo = `${caixaBusca('cf-busca-mod', st.buscaMod, tx('buscaMod'), fP)}<div class="cf-filtros">${[['all', tx('todos')], ['prefix', tx('prefixo')], ['suffix', tx('sufixo')]].map(([k, n]) => `<button class="${st.lado === k ? 'on' : ''}" data-lado="${k}">${n}</button>`).join('')}
          <label class="cf-check"><input type="checkbox" id="cf-sopodem" ${st.soPodem ? 'checked' : ''}> ${tx('soPodem')}</label></div>
        <div class="cf-nota">${tx('chance')} · ${esc(nomeAcao(st.sel))}</div>
        <label class="cf-check"><input type="checkbox" id="cf-agrupar" ${st.agrupar ? 'checked' : ''}> ${tx('agrupar')}</label>
        <ul class="cf-pool">${(st.agrupar ? grupos(ids, ch) : ids.map(id => ({ chave: id, ids: [id], chance: ch[id] || 0 }))).slice(0, 250).map(g => {
          const id = g.ids[0], d = M.MODS[id], aberto = st.agrupar && st.abertos.includes(g.chave), varios = g.ids.length > 1;
          const linhaTier = x => `<li class="cf-tier ${ch[x] ? '' : 'nao'} clicavel" data-por="${esc(x)}" data-arrasta="afixo" data-id="${esc(x)}" title="${esc(tx('afixoDica'))}"><button class="cf-estrela ${st.alvos.includes(x) ? 'on' : ''}" data-alvo="${esc(x)}">${st.alvos.includes(x) ? '★' : '☆'}</button><em class="cf-t">T${tier(it.base, x)}</em><span>${M.faixa(M.MODS[x], L).map(esc).join('<br>')}<small>${tx('nivelMod')} ${M.MODS[x].nivel}</small></span><b class="cf-pct">${ch[x] ? (ch[x] * 100).toFixed(ch[x] < 0.01 ? 2 : 1) + '%' : '—'}</b></li>`;
          if (st.agrupar && varios) {
            const todosAlvo = g.ids.every(x => st.alvos.includes(x));
            const melhor = g.ids.filter(x => M.MODS[x].nivel <= it.ilvl).sort((x, y) => M.MODS[y].nivel - M.MODS[x].nivel)[0] || g.ids[0];
            return `<li class="cf-grupo ${g.chance ? '' : 'nao'}" data-arrasta="afixo" data-id="${esc(melhor)}" title="${esc(tx('afixoGrupoDica'))}"><button class="cf-estrela ${todosAlvo ? 'on' : ''}" data-alvo-grupo="${esc(g.ids.join(','))}">${todosAlvo ? '★' : '☆'}</button>${PS(d.lado)}
              <span data-abrir="${esc(g.chave)}" class="cf-abrir">${esc(g.texto)}<small>${aberto ? '▾' : '▸'} ${g.ids.length} tiers · ${tx('nivelMod')} ${Math.min(...g.ids.map(x => M.MODS[x].nivel))}–${Math.max(...g.ids.map(x => M.MODS[x].nivel))}</small></span><b class="cf-pct">${g.chance ? (g.chance * 100).toFixed(g.chance < 0.01 ? 2 : 1) + '%' : '—'}</b></li>${aberto ? g.ids.map(linhaTier).join('') : ''}`;
          }
          return linhaTier(id).replace('cf-tier', '');
        }).join('') || `<li class="nao">${tx('nadaAchado')}</li>`}</ul>`;
    } else if (st.aba === 'abismo') corpo = htmlAbismo();
    else if (st.aba === 'alvos') {
      if (!st.alvos.length) corpo = `<p class="desc">${tx('semAlvos')}</p>`;
      else {
        const L = LG(), orbs = D.acoes.filter(a => ['transmute', 'augment', 'regal', 'alchemy', 'exalt', 'chaos'].includes(a.op));
        const linhasCh = orbs.filter(a => M.podeUsar(st.item, a.id)).map(a => [a, M.chanceAlvo(st.item, a.id, st.alvos, st.omens)]).filter(([, c]) => c != null);
        corpo = `<ul class="cf-pool">${st.alvos.map(id => `<li><button class="cf-estrela on" data-alvo="${esc(id)}">★</button><span>${M.faixa(M.MODS[id], L).map(esc).join('<br>')}</span></li>`).join('')}</ul>
          <div class="rot" style="margin-top:12px">${tx('proxima')}</div>
          <div class="cf-regex"><button class="btn" id="cf-copiar-regex">⧉ ${tx('copiarRegex')}</button><code>${esc(regexDoJogo())}</code>${regexDoJogo().length > 250 ? `<small class="erro">${tx('regexLonga')}</small>` : ''}${st.regexMsg ? `<small>${esc(st.regexMsg)}</small>` : ''}</div>
          <ul class="cf-alvoch">${linhasCh.length ? linhasCh.map(([a, c]) => `<li><img src="${ICONE(a.icone)}" alt=""><span>${esc(a.nome[L] || a.nome.en)}</span><b>${(c * 100).toFixed(c < 0.01 ? 2 : 1)}%</b></li>`).join('') : '<li>—</li>'}</ul>`;
      }
    } else {
      corpo = st.hist.length ? `<ol class="cf-hist">${st.hist.map((h, i) => { const a = h.acao && (M.ACOES[h.acao] || M.OMENS[h.acao]), ic = a && iconeAcao(a); return `<li style="--cor:${h.acao ? corDe(h.acao) : 'var(--linha2)'}">${ic ? `<img src="${ic}" alt="">` : '<i class="cf-hist-p"></i>'}<span>${i + 1}. ${esc(h.acao ? nomeAcao(h.acao) : h.msg || '✎')}${h.omens && h.omens.length ? ' ✦' : ''}</span><button class="cf-mini" data-voltar="${i}" title="${tx('voltarAqui')}">↶</button></li>`; }).join('')}</ol>` : `<p class="desc">${tx('semHist')}</p>`;
    }
    return `<div class="cf-abas">${abas.map(([k, n]) => `<button class="${st.aba === k ? 'on' : ''}" data-aba="${k}">${n}</button>`).join('')}</div>${corpo}`;
  }

  // ---------- inventário (boneco + itens guardados) ----------
  // dentro do slot: o item com a cor da raridade e uma faixa com a cor de cada currency usada, em ordem;
  // em volta (na lateral da arma, em cima dos outros): os ícones das currencies usadas, em sequência
  function htmlPeca(uid, slot) {
    try { return htmlPecaX(uid, slot); } catch (e) { avisarErro(e); return `<div class="cf-peca cf-peca-erro" data-uid="${uid}" title="${esc(tx('itemErro'))}">!<button class="cf-x" data-apagar="${uid}" title="${esc(tx('apagarItem'))}">✕</button></div>`; }
  }
  function htmlPecaX(uid, slot) {
    const r = reg(uid), it = r.item, b = D.bases[it.base], us = [...new Set(usadas(r).slice().reverse())].reverse(), abismo = it.mods.some(m => m.oculto || m.profano);
    const ics = us.slice(-8).map(id => { const a = M.ACOES[id] || M.OMENS[id], ic = a && iconeAcao(a); return `<i style="--cor:${corDe(id)}">${ic ? `<img src="${ic}" alt="" draggable="false">` : ''}</i>`; }).join('');
    return `<div class="cf-peca r-${it.raridade} ${abismo ? 'abismo' : ''} ${it.corrompido ? 'corr' : ''} ${brasaDe(it)} ${uid === st.inv.atual ? 'atual' : ''}" data-arrasta="item" data-id="${uid}" data-uid="${uid}">
      <img class="cf-peca-ic" src="${icoItem(it, b)}" alt="" draggable="false">${soqArte(it)}
      ${us.length ? `<div class="cf-peca-faixa">${us.map(id => `<i style="background:${corDe(id)}"></i>`).join('')}</div>` : ''}
      ${us.length && slot ? `<div class="cf-peca-chips ${/^(arma|sec)/.test(slot) ? 'col' : ''}">${ics}${us.length > 8 ? `<b>+${us.length - 8}</b>` : ''}</div>` : ''}
      <button class="cf-x" data-apagar="${uid}" title="${esc(tx('apagarItem'))}">✕</button></div>`;
  }
  function htmlSlot(k) {
    const uid = st.inv.equip[k], tipo = SLOTS[k];
    return `<div class="cf-slot s-${k.replace(/^(arma|sec)\d$/, '$1')} ${uid ? 'equipado' : 'vazio'} ${st.copiado && st.copiado.tipo === tipo ? 'piscando' : ''}" data-solta="slot" data-k="${k}">${uid ? htmlPeca(uid, k) : `<span>${tx('vazio')}</span>`}<small>${esc(tx('slots')[tipo])}</small></div>`;
  }
  // ---------- patuás: 6 encaixes; clicar abre a lista com tudo de cada patuá ----------
  const patuaDe = id => (D.patuas || []).find(p => p.id === id);
  const infoPatua = p => esc(tx('patuaInfo')(p.duracao, p.cargas.uso, p.cargas.max, p.nivel));
  // os patuás ficam dentro do boneco, embaixo do cinto e entre as luvas e as botas (como no inventário do jogo)
  function htmlPatuas() {
    return '<div class="cf-patuas cf-patuas-bon" aria-label="' + esc(tx('patuas')) + '">' + st.inv.patuas.map((id, i) => {
      const p = patuaDe(id);
      return p ? '<div class="cf-patua cheio" data-patua="' + i + '" title="' + esc(nmTxt(p.nome) + ' — ' + p.efeito[LG()] + ' · ' + p.gatilho[LG()]) + '"><img src="' + ICONE(p.icone) + '" alt=""><small>' + esc(p.nome[LG()]) + '</small><button class="cf-x" data-tirar-patua="' + i + '" title="' + esc(tx('tirar')) + '">✕</button></div>'
        : '<div class="cf-patua" data-patua="' + i + '" title="' + esc(tx('patuaEscolher')) + '"><span>+</span><small>' + tx('patua') + ' ' + (i + 1) + '</small></div>';
    }).join('') + '<small class="cf-pb-rot">' + esc(tx('patuas')) + '</small></div>';
  }
  // ---------- gemas: até 15 linhas, cada uma com a habilidade e os 5 suportes ligados; o (criar) libera mais uma ----------
  let GEMAS = null, ptG = {};
  // habilidades que as ascendências dão ("Grants Skill" da árvore): entram na lista de gemas, na categoria Da ascendência
  async function comAsc(l) {
    const lista = l || [];
    try { for (const x of (window.dqSkillsAscTodas ? await window.dqSkillsAscTodas() : [])) {
      const g = lista.find(y => y.n === x.nome);
      if (g) { g.asc = x.asc; if (!g.i && x.ic) g.i = String(x.ic).replace(/\.dds$/i, ''); }
      else lista.push({ n: x.nome, i: String(x.ic || '').replace(/\.dds$/i, ''), s: 0, asc: x.asc, tg: [], tp: [] });
    } } catch {}
    return lista;
  }
  // habilidades da ascendência da build aberta no Drop Builder ("Grants Skill" de uma passiva pega): entram sozinhas numa
  // linha de gemas, com os 5 suportes livres para encaixar. Cada uma entra uma vez só por sessão (se o jogador tirar a
  // linha, ela não volta sozinha)
  let ascAtuais = [];
  // ---------- gemas de cada build: as linhas de gemas são da build aberta no Drop Builder ----------
  // Trocou de build: as linhas passam a ser as dela (guardadas na própria build, em equip.gemas). Build nova = sem gemas.
  // Mexeu nas gemas aqui: elas são gravadas na build aberta (sem build aberta, ficam só nesta sessão)
  const vazia = () => [{ h: null, s: new Array(5).fill(null) }];
  function idBuildAtiva() { const a = (window.DQB && DQB.ativa && DQB.ativa()) || ((st && st.dropBuilds) || []).find(b => b.ativa); return (a && a.id) || ''; }
  async function sincronizarGemasBuild() {
    if (!st) return false;
    const id = idBuildAtiva(); if (st.gemasDe === id) return false;
    let linhas = null;
    if (id) { try { const b = await window.imp.dropBuilds('ler', { id }); const gs = (b && !b.erro && b.equip && b.equip.gemas) || [];
      if (gs.length) linhas = gs.slice(0, GEMAS_MAX).map(g => ({ h: g.hab || null, s: Array.from({ length: 5 }, (_, i) => (g.sups || [])[i] || null) })); } catch {} }
    else linhas = st.gemasSemBuild || null;
    if (st.gemasDe === '' ) st.gemasSemBuild = st.inv.gemas.linhas;
    st.inv.gemas.linhas = linhas && linhas.length ? linhas : vazia();
    st.gemasDe = id; st.gemasGravadas = JSON.stringify(st.inv.gemas.linhas);
    salvarInv(); return true;
  }
  let tGemasBuild = 0;
  function gravarGemasNaBuild() {
    if (!st || !st.gemasDe) return;
    const k = JSON.stringify(st.inv.gemas.linhas); if (k === st.gemasGravadas) return;
    st.gemasGravadas = k; const id = st.gemasDe, linhas = JSON.parse(k);
    clearTimeout(tGemasBuild);
    tGemasBuild = setTimeout(async () => {
      try {
        const b = await window.imp.dropBuilds('ler', { id }); if (!b || b.erro) return;
        const v = b.equip || { itens: {}, joias: [], gemas: [] };
        const gemas = linhas.filter(l => l.h).map((l, i) => ({ hab: l.h, sups: l.s.filter(Boolean).slice(0, 5), principal: ((v.gemas || []).find(g => g.hab === l.h) || {}).principal ?? i === 0 }));
        await window.imp.dropBuilds('salvarParte', { id, parte: 'equip', dados: { ...v, gemas }, de: b.equipDe === 'craft' ? 'craft' : 'codigo' });
      } catch {}
    }, 800);
  }
  async function trazerSkillsAsc() {
    if (!st || !window.dqSkillsDaArvore) return false;
    let sk = []; try { sk = (await window.dqSkillsDaArvore()) || []; } catch {}
    ascAtuais = sk.map(x => x.nome);
    st.ascPostasPB = st.ascPostasPB || {}; const pb = st.gemasDe || '_'; st.ascPostas = st.ascPostasPB[pb] = st.ascPostasPB[pb] || new Set();
    const L = st.inv.gemas.linhas; let mudou = false;
    for (const x of sk) {
      if (st.ascPostas.has(x.nome) || L.some(l => l.h === x.nome)) { st.ascPostas.add(x.nome); continue; }
      let l = L.find(l2 => !l2.h && !l2.s.some(Boolean));
      if (!l && L.length < GEMAS_MAX) { l = { h: null, s: new Array(5).fill(null) }; L.push(l); }
      if (!l) continue;
      l.h = x.nome; st.ascPostas.add(x.nome); mudou = true;
    }
    if (mudou) salvarInv();
    return mudou;
  }
  window.addEventListener('dq-build', () => { if (!st) return; (async () => { const a = await sincronizarGemasBuild(), b = await trazerSkillsAsc(); if ((a || b) && raiz && raiz.isConnected) desenhar(); })(); });
  const gemaDe = n => (GEMAS || []).find(g => g.n === n);
  const icoGema = g => g && g.i ? (/^(file|https?):/.test(g.i) ? g.i : 'https://cdn.poe2db.tw/image/' + g.i + '.webp') : '';   // gema nova do banco: ícone baixado (file:)
  const nomeGema = n => { if (window.L === 'en') return n; const g = gemaDe(n); return ptG[n] || (g && g.np) || n; };
  const linhagem = n => /'s /.test(n || '');   // suportes de linhagem (Uruk's Smelting…) ficam dourados
  function htmlGemas() {
    const L = st.inv.gemas.linhas;
    const bola = (n, i, s) => { const g = n && gemaDe(n);
      return '<button class="cf-gb ' + (s < 0 ? 'hab' : 'sup') + (n ? ' cheio' : '') + (linhagem(n) ? ' lin' : '') + '" data-gema-pos="' + i + ':' + s + '" title="' + esc(n ? nomeGema(n) : tx(s < 0 ? 'gemaVazia' : 'supVazio')) + '">' + (g && g.i ? '<img src="' + icoGema(g) + '" alt="">' : n ? '' : '<span>+</span>') + '</button>'
        + (n ? '<b class="cf-gn">' + esc(nomeGema(n)) + '</b>' : ''); };
    const linhas = L.map((l, i) => '<div class="cf-gl ' + (l.h ? 'tem' : '') + '"><i class="cf-gl-n">' + (i + 1) + '</i><div class="cf-gl-hab">' + bola(l.h, i, -1) + (l.h && ascAtuais.includes(l.h) ? '<small class="cf-gl-asc" title="' + esc(tx('gemaDaAscDica')) + '">' + esc(tx('gemaDaAsc')) + '</small>' : '') + '</div><div class="cf-gl-sups">'
      + l.s.map((n, k) => '<span class="cf-gs">' + bola(n, i, k) + '</span>').join('') + '</div>' + (L.length > 1 ? '<button class="cf-x cf-gl-x" data-gema-linha-tirar="' + i + '" title="' + esc(tx('gemaTirarLinha')) + '">✕</button>' : '') + '</div>').join('');
    const criar = L.length < GEMAS_MAX ? '<div class="cf-gcriar"><button data-gema-criar="1" title="' + esc(tx('gemaCriarDica')) + '">+</button><small>(' + tx('gemaCriar') + ')</small></div>' : '';
    return '<div class="cf-gemas2"><div class="cf-g-cab"><span>' + tx('gemasHabT') + '</span><span>' + tx('gemasSupT') + '</span><em>' + L.filter(l => l.h).length + '/' + L.length + ' · ' + tx('gemasTit') + '</em></div>' + linhas + criar + '<p class="desc cf-g-dica">' + tx('gemasDica') + '</p></div>';
  }
  // ---------- janela de escolher gema: mostrar (habilidades, espírito, meta, de itens, suportes), cor, tag e ordem ----------
  const ITEM_SEC = /^(UniqueItems|ItemInherentSkills)$/;
  const catGema = g => g.s ? 'sup' : g.asc ? 'asc' : (g.tg || []).includes('Meta') ? 'meta' : (g.tg || []).includes('Persistent') ? 'esp' : (g.sec || []).length && g.sec.every(x => ITEM_SEC.test(x)) ? 'item' : 'hab';
  const tagsGema = g => (window.L === 'en' ? g.tg : g.tp) || [];
  const OCULTAS = /^(Support|Lineage|Gem)$/;
  function htmlPickGema(p) {
    const T = tx('gpk'), todas = GEMAS || [];   // toda gema entra, também as novas do banco que ainda não têm tags
    const f = semAc(p.busca || ''), cat = p.cat || (p.sup ? 'sup' : 'hab');
    const daCat = todas.filter(g => catGema(g) === cat), daCor = daCat.filter(g => !p.cor || g.c === p.cor);
    const conta = {}; daCor.forEach(g => (g.tg || []).forEach((t, k) => { if (!OCULTAS.test(t)) { conta[t] = conta[t] || { n: 0, nome: tagsGema(g)[k] || t }; conta[t].n++; } }));
    const tagsLista = Object.entries(conta).sort((a, b) => b[1].n - a[1].n).slice(0, 30);
    let lista = daCor.filter(g => (!p.tag || (g.tg || []).includes(p.tag)) && (!f || semAc(g.n + ' ' + (g.np || '') + ' ' + tagsGema(g).join(' ')).includes(f)));
    lista.sort(p.ord === 'nome' ? (a, b) => nomeGema(a.n).localeCompare(nomeGema(b.n)) : (a, b) => (a.t || 99) - (b.t || 99) || nomeGema(a.n).localeCompare(nomeGema(b.n)));
    const chip = (attr, v, on, rot, n, cls) => '<button class="cf-gpk-chip ' + (on ? 'on ' : '') + (cls || '') + '" ' + attr + '="' + esc(v) + '">' + rot + (n != null ? ' <small>' + n + '</small>' : '') + '</button>';
    const linha = (rot, x) => '<div class="cf-gpk-l"><span class="cf-gpk-rot">' + rot + '</span><div class="cf-gpk-chips">' + x + '</div></div>';
    const cats = ['hab', 'esp', 'meta', 'item', 'asc', 'sup'].map(c => chip('data-gpk-cat', c, c === cat, T.cats[c], todas.filter(g => catGema(g) === c).length)).join('');
    const cores = chip('data-gpk-cor', '', !p.cor, T.todas) + ['r', 'g', 'b', 'w'].map(c => chip('data-gpk-cor', c, p.cor === c, '<i class="cf-gpk-bola c-' + c + '"></i>' + T.cores[c], null)).join('');
    const tags = chip('data-gpk-tag', '', !p.tag, T.todas) + tagsLista.map(([t, x]) => chip('data-gpk-tag', t, p.tag === t, esc(x.nome), x.n)).join('');
    const ords = chip('data-gpk-ord', 'tier', p.ord !== 'nome', T.tier) + chip('data-gpk-ord', 'nome', p.ord === 'nome', T.nome);
    const cards = lista.slice(0, 240).map(g => '<button class="cf-gpk-card c-' + (g.c || 'w') + '" data-pick-gema="' + esc(g.n) + '"><i class="cf-gpk-ico">' + (g.i ? '<img src="' + icoGema(g) + '" alt="" loading="lazy">' : '') + '</i><span class="cf-gpk-tx"><b>' + esc(nomeGema(g.n)) + '</b><small>' + esc([g.asc, ...tagsGema(g).filter((t, k) => !OCULTAS.test((g.tg || [])[k]))].filter(Boolean).join(' · ')) + '</small></span>' + (g.t ? '<em>T' + g.t + '</em>' : '') + '</button>').join('');
    return '<div class="cf-pick-fundo"><div class="cf-pick cf-gpk"><div class="cf-pk-topo"><b>' + (tx('gemaEscolherT')(p.i + 1) + (p.s >= 0 ? ' · ' + tx('gemaSup') + ' ' + (p.s + 1) : '')) + '</b><button class="cf-mini" data-pick-fechar="1">✕</button></div>'
      + '<div class="cf-gpk-filtros">' + linha(T.mostrar, cats) + linha(T.cor, cores) + linha(T.tag, tags) + linha(T.ordenar, ords) + '</div>'
      + '<input id="cf-pick-busca" type="search" spellcheck="false" placeholder="' + esc(T.buscar) + '" value="' + esc(p.busca || '') + '">'
      + '<div class="cf-gpk-grade">' + (cards || '<p class="desc">—</p>') + '</div><div class="cf-gpk-pe"><span>' + T.res(lista.length) + '</span></div></div></div>';
  }
  // os números (%, faixas 7–238, segundos) em destaque, como no jogo
  const numeros = t => esc(t).replace(/([+-]?\d[\d.,]*(?:–\d[\d.,]*)?%?)/g, '<i>$1</i>');
  function dicaGema(g) {
    const T = tx('gpk'), d = window.L === 'en' ? g.de : (g.dp || g.de), st = g.st && (window.L === 'en' ? g.st.en : (g.st.pt || g.st.en));
    return '<div class="cf-gdica-topo c-' + (g.c || 'w') + '">' + (g.i ? '<i class="cf-gpk-ico c-' + (g.c || 'w') + '"><img src="' + icoGema(g) + '" alt=""></i>' : '') + '<div><b>' + esc(nomeGema(g.n)) + '</b><small>' + (g.s ? T.tipoSup : T.tipoHab) + (g.t ? ' · Tier ' + g.t : '') + '</small></div></div><div class="cf-gdica-corpo">'
      + '<b class="cf-gdica-tags">' + esc(tagsGema(g).join(', ')) + '</b>'
      + (st && st.p.length ? '<div class="cf-gdica-props">' + st.p.map(x => { const k = x.indexOf(':'); return k > 0 ? '<span>' + esc(x.slice(0, k + 1)) + ' <b>' + numeros(x.slice(k + 1)) + '</b></span>' : '<span>' + numeros(x) + '</span>'; }).join('') + '</div>' : '')
      + (d ? '<p>' + esc(d) + '</p>' : '')
      + (st && st.m.length ? '<div class="cf-gdica-mods">' + st.m.map(x => '<span>' + numeros(x) + '</span>').join('') + '</div>' : '')
      + (st && st.q.length ? '<div class="cf-gdica-q"><em>' + T.qual + '</em>' + st.q.map(x => '<span>' + numeros(x) + '</span>').join('') + '</div>' : '')
      + (st && /\d–\d/.test(st.m.concat(st.p).join(' ')) ? '<small class="cf-gdica-niv">' + T.nivel + '</small>' : '')
      + '<small class="cf-gdica-cor"><i class="cf-gpk-bola c-' + (g.c || 'w') + '"></i>' + T.atr[g.c || 'w'] + '</small></div>';
  }
  // a lista para escolher (patuá ou gema), por cima da tela
  function htmlPick() {
    const p = st.pick; if (!p) return '';
    if (p.tipo === 'gema' && GEMAS && GEMAS.length) return htmlPickGema(p);
    const f = semAc(p.busca || '');
    let corpo;
    if (p.tipo === 'patua') {
      corpo = (D.patuas || []).filter(x => !f || semAc(x.nome.pt + ' ' + x.nome.en + ' ' + x.efeito.pt + ' ' + x.efeito.en).includes(f)).map(x => '<li data-pick-patua="' + esc(x.id) + '"><img src="' + ICONE(x.icone) + '" alt=""><div><b>' + esc(nmTxt(x.nome)) + '</b><span class="cf-pk-ef">' + esc(x.efeito[LG()]) + '</span><small>' + esc(x.gatilho[LG()]) + '</small><small class="cf-pk-num">' + infoPatua(x) + '</small></div></li>').join('');
    } else {
      if (!GEMAS) { window.imp.gemasLista().then(comAsc).then(l => { GEMAS = l; desenhar(); }); corpo = '<li class="vazio">…</li>'; }
      else corpo = GEMAS.filter(g => (!!g.s) === !!p.sup && (!f || semAc(g.n + ' ' + (ptG[g.n] || '')).includes(f))).slice(0, 120).map(g => '<li data-pick-gema="' + esc(g.n) + '"><img src="' + icoGema(g) + '" alt=""><div><b>' + esc(nomeGema(g.n)) + '</b>' + (window.L !== 'en' && ptG[g.n] && ptG[g.n] !== g.n ? '<small>' + esc(g.n) + '</small>' : '') + '</div></li>').join('') || '<li class="vazio">' + tx('nadaAchado') + '</li>';
    }
    const abas = p.tipo === 'gema' ? '<div class="cf-pk-abas"><button class="' + (p.sup ? '' : 'on') + '" data-pick-aba="hab">' + tx('gemaHab') + '</button><button class="' + (p.sup ? 'on' : '') + '" data-pick-aba="sup">' + tx('gemaSup') + '</button></div>' : '';
    return '<div class="cf-pick-fundo"><div class="cf-pick"><div class="cf-pk-topo"><b>' + (p.tipo === 'patua' ? tx('patuaEscolherT')(p.i + 1) : tx('gemaEscolherT')(p.i + 1) + (p.s >= 0 ? ' · ' + tx('gemaSup') + ' ' + (p.s + 1) : '')) + '</b><button class="cf-mini" data-pick-fechar="1">✕</button></div>'
      + abas + '<input id="cf-pick-busca" type="search" spellcheck="false" placeholder="' + esc(tx('buscar')) + '" value="' + esc(p.busca || '') + '"><ul class="cf-pk-lista ' + p.tipo + '">' + corpo + '</ul></div></div>';
  }
  function htmlInventario() {
    const sw = st.inv.swap, s = k => htmlSlot(k);
    const boneco = `<div class="cf-boneco"><div class="cf-swap">${[1, 2].map(n => `<button class="${sw === n ? 'on' : ''}" data-swap="${n}">${tx('swap')} ${n === 1 ? 'I' : 'II'}</button>`).join('')}</div>
      <div class="cf-boneco-grade">${s('arma' + sw)}${s('elmo')}${s('amuleto')}${s('anel1')}${s('corpo')}${s('anel2')}${s('sec' + sw)}${s('luvas')}${s('cinto')}${s('botas')}${htmlPatuas()}</div></div>`;
    const bau = `<div class="cf-bau">${st.inv.bau.map((uid, i) => `<div class="cf-casa" data-solta="bau" data-i="${i}">${uid ? htmlPeca(uid) : ''}</div>`).join('')}</div>`;
    const bs = st.dropBuilds || [], lig = bs.find(b => b.craft);
    const ligar = `<div class="cf-ligar"><label>${tx('ligarTit')}<select id="cf-ligar"><option value="">${esc(tx('ligarNenhuma'))}</option>${bs.map(b => `<option value="${esc(b.id)}" ${b.craft ? 'selected' : ''}>${esc(b.nome)}</option>`).join('')}</select></label>${lig ? `<button class="btn" data-cf-ligar-atualizar>${esc(tx('ligarAtualizar'))}</button>` : ''}
      <p class="desc">${bs.length ? (lig ? tx('ligarSim')(lig.nome) : tx('ligarDica')) : tx('ligarSem')}</p>${st.ligarMsg ? `<p class="desc cf-ligar-ok">${esc(st.ligarMsg)}</p>` : ''}</div>`;
    const aviso = st.copiado ? `<div class="cf-copiado">${esc(tx('copiadoAviso')(st.copiado.nome, tx('slots')[st.copiado.tipo] || ''))}</div>` : '';
    const comp = `<p class="desc cf-alt-dica">${tx('altDica')}</p>`;
    const nJ = st.inv.nJoias || 3;
    const joias = `<div class="rot cf-inv-tit">${tx('joiasArvore')} <span class="cf-q">${Object.keys(st.inv.equip).filter(k => /^joia/.test(k) && +k.slice(4) <= nJ).length}/${nJ}</span>${nJ > 3 ? ` <button class="cf-mini" data-joia-menos="1" title="${esc(tx('joiaMenos'))}">−</button>` : ''}</div>
      <div class="cf-joias-arv">${Array.from({ length: nJ }, (_, i) => htmlSlot('joia' + (i + 1))).join('')}${nJ < JOIAS_MAX ? `<button class="cf-jmais" data-joia-mais="1" title="${esc(tx('joiaMais'))}">+</button>` : ''}</div><p class="desc cf-jdica">${tx('joiaDica')}</p>`;
    return `${aviso}<div class="rot">${tx('boneco')}</div>${boneco}${joias}<div class="rot cf-inv-tit">${tx('guardados')}</div>${bau}${ligar}${comp}<p class="desc cf-inv-dica">${tx('invDica')} ${tx('shiftDica')}</p>`;
  }
  // o conjunto equipado: vida e defesas, resistências (barra até o máximo) e a legenda das cores
  // ---------- testar o item da bancada na build do Drop Builder (PoB) ----------
  const SLOT_POB = { arma1: 'Weapon 1', sec1: 'Weapon 2', arma2: 'Weapon 1 Swap', sec2: 'Weapon 2 Swap', elmo: 'Helmet', corpo: 'Body Armour', luvas: 'Gloves', botas: 'Boots', cinto: 'Belt', amuleto: 'Amulet', anel1: 'Ring 1', anel2: 'Ring 2' };
  function slotDoTeste() {
    const o = st.inv.atual && onde(st.inv.atual); if (o && o.tipo === 'slot' && SLOT_POB[o.k]) return SLOT_POB[o.k];
    const tipo = TIPO(D.bases[st.item.base].cls); const k = Object.keys(SLOTS).find(s => SLOTS[s] === tipo && /1$|^[a-z]+$/.test(s));
    return SLOT_POB[k] || null;
  }
  async function testarNaBuild(manter) {
    const slot = slotDoTeste(); if (!slot) { st.msg = tx('testarSemSlot'); st.msgErro = true; return desenhar(); }
    st.teste = { carregando: true }; desenhar();
    const r = await window.imp.testarNaBuild({ texto: X.escrever(st.item), slot, manter });
    st.teste = r && r.erro ? { erro: r.erro === 'sem-build' ? tx('testarSemBuild') : r.erro } : r; desenhar();
  }
  function htmlTeste() {
    const t = st.teste; if (!t) return '';
    if (t.carregando) return `<div class="cf-teste"><p class="desc">◌ ${tx('testando')}</p></div>`;
    if (t.erro) return `<div class="cf-teste erro"><p>${esc(t.erro)}</p><button class="btn" data-teste-fechar>✕</button></div>`;
    const L = [['CombinedDPS', 'DPS'], ['Life', tx('life')], ['EnergyShield', tx('es')], ['Ward', tx('ward')], ['Mana', tx('mana')], ['TotalEHP', tx('ehp')], ['Armour', tx('armour')], ['Evasion', tx('evasion')], ['FireResist', tx('fire')], ['ColdResist', tx('cold')], ['LightningResist', tx('light')], ['ChaosResist', tx('chaos')]];
    const fmt = v => v == null ? '—' : Math.abs(v) >= 100 ? Math.round(v).toLocaleString(window.L === 'en' ? 'en-US' : 'pt-BR') : (Math.round(v * 10) / 10).toLocaleString(window.L === 'en' ? 'en-US' : 'pt-BR');
    const linhas = L.map(([k, n]) => { let a = t.antes[k], d = t.depois[k]; if (k === 'CombinedDPS' && !a && !d) { a = t.antes.TotalDPS; d = t.depois.TotalDPS; } if (a == null && d == null) return ''; if (!a && !d && k !== 'CombinedDPS') return '';
      const dif = (d || 0) - (a || 0), cls = Math.abs(dif) < 0.05 ? '' : dif > 0 ? 'up' : 'down';
      return `<tr class="${cls}"><td>${esc(n)}</td><td>${fmt(a)}</td><td><b>${fmt(d)}</b></td><td>${cls ? (dif > 0 ? '▲ +' : '▼ ') + fmt(dif) : '='}</td></tr>`; }).join('');
    const dps = ((t.depois.CombinedDPS || t.depois.TotalDPS || 0) - (t.antes.CombinedDPS || t.antes.TotalDPS || 0)), vida = (t.depois.Life || 0) + (t.depois.EnergyShield || 0) - (t.antes.Life || 0) - (t.antes.EnergyShield || 0);
    const veredito = dps > 0.5 && vida >= 0 ? tx('melhor') : dps < -0.5 && vida <= 0 ? tx('pior') : Math.abs(dps) <= 0.5 && Math.abs(vida) < 1 ? tx('igual') : tx('troca');
    return `<div class="cf-teste"><div class="cf-teste-cab"><div><div class="rot">${tx('testeTit')}</div><b>${esc(t.build || tx('buildAberta'))}</b><small>${esc(tx('testeSlot')(t.slot, t.trocado))}</small></div><button class="btn" data-teste-fechar title="${esc(tx('fechar'))}">✕</button></div>
      <div class="cf-veredito">${esc(veredito)}</div>
      <table class="cf-teste-tab"><thead><tr><th></th><th>${tx('testeAntes')}</th><th>${tx('testeCom')}</th><th>${tx('testeDif')}</th></tr></thead><tbody>${linhas}</tbody></table>
      ${t.manteve ? `<p class="desc ok">✓ ${tx('testeMantido')}</p>` : `<button class="btn prim" data-teste-usar>${tx('testeUsar')}</button>`}</div>`;
  }
  // itens equipados na build do Drop Builder (PoB), lidos no formato do jogo, por slot do Crafting
  let pobItens = null;
  const POB_SLOT = { 'Weapon 1': 'arma1', 'Weapon 2': 'sec1', Helmet: 'elmo', 'Body Armour': 'corpo', Gloves: 'luvas', Boots: 'botas', Belt: 'cinto', Amulet: 'amuleto', 'Ring 1': 'anel1', 'Ring 2': 'anel2' };
  async function lerPob() {
    pobItens = null;
    try {
      const r = await window.imp.builder('atual'); const its = (r && r.itens) || {}, out = {};
      for (const [slot, it] of Object.entries(its)) { const k = POB_SLOT[slot]; if (!k || !window.textoDoJogoPob) continue; const x = X.ler(window.textoDoJogoPob(it)); if (x.ok) out[k] = x.item; }
      if (Object.keys(out).length) pobItens = out;
    } catch {}
    desenhar();
  }
  function htmlConjunto() {
    const itens = Object.entries(st.inv.equip).filter(([k]) => doSwap(k, st.inv.swap)).map(([, uid]) => reg(uid) && reg(uid).item);
    const t = C.conjunto(itens);
    const num = (k, v) => `<div class="cf-tot"><span>${tx(k)}</span><b>${v}</b></div>`;
    const barra = k => { const v = t.res[k], m = t.resMax[k], w = Math.max(0, Math.min(100, (Math.min(v, m) / m) * 100)); return `<div class="cf-res res-${k}"><i class="cf-rs-ok ${v >= 75 ? 'sim' : 'nao'}">${v >= 75 ? '✓' : '✕'}</i><span>${tx(k)}</span><div class="cf-res-b"><i style="width:${w}%"></i></div><b class="${v >= m ? 'max' : ''}">${Math.min(v, m)}%${v > m ? `<small>+${v - m}</small>` : ''}</b><em>/${m}</em></div>`; };
    return `<div class="cf-conj"><div class="rot">${tx('corBrasa')}</div>
      <div class="cf-legenda"><span class="l-magic">${tx('magic')}</span><span class="l-rare">${tx('rare')}</span><span class="l-unique">${tx('unique')}</span><span class="l-corr">${tx('corrCor')}</span><span class="l-abismo">${tx('abismoCor')}</span></div>
      <div class="rot" style="margin-top:12px">${tx('defesas')}</div><div class="cf-tots">${num('life', t.life)}${num('armour', t.armour)}${num('evasion', t.evasion)}${num('es', t.es)}${num('ward', t.ward)}${num('mana', t.mana)}${t.spirit ? num('spirit', t.spirit) : ''}</div>
      <div class="cf-rs-tit" style="margin-top:12px"><span>${tx('resists')}</span><small>${tx('resAlvo')}</small></div>${['fire', 'cold', 'light', 'chaos'].map(barra).join('')}
      <div class="rot" style="margin-top:12px">${tx('atributos')}</div><div class="cf-tots">${num('str', t.str)}${num('dex', t.dex)}${num('int', t.int)}${t.move ? num('move', t.move + '%') : ''}</div></div>`;
  }
  // a dica que segue o mouse: o item; com Shift, ao lado do equipado no mesmo tipo de slot, com as setas da diferença
  let hoverUid = null, shift = false, alt = false, lendoPob = false, arr = null;
  let hoverMoeda = null;
  function dicaMoeda(id) {
    const a = M.ACOES[id], o = M.OMENS[id], x = a || o; if (!x) return '';
    const cat = CATS.find(c => c[0] === (o ? catOmen(o) : a.cat)) || [], d = descTxt(x), ic = iconeAcao(x);
    const pode = o ? null : a.op === 'reveal' ? !!st.item.mods.find(m => m.oculto) : M.podeUsar(st.item, id);
    return `<div class="cf-dica-moeda" style="--cor:${corDe(id)}"><div class="cf-desc-topo">${ic ? `<img src="${ic}" alt="">` : ''}<div><b>${esc(nmTxt(x.nome))}</b><small>${esc(cat.length ? (window.L === 'en' ? cat[1] : cat[2]) : '')}${a && a.min ? ' · ' + esc(tx('minNivel')(a.min)) : ''}</small></div></div>
      ${leitura(x, true) || (d ? `<p>${esc(d)}</p>` : `<p><i>${tx('semDesc')}</i></p>`)}${pode == null ? '' : `<div class="cf-desc-pode ${pode ? 'sim' : 'nao'}">${pode ? '✓ ' + tx('podeUsar') : '✕ ' + tx('naoPode')}</div>`}</div>`;
  }
  function desenharDica(x, y) {
    if (hoverMoeda && !hoverUid && st && !arr) {
      const h = dicaMoeda(hoverMoeda); if (!h) { dicaEl.hidden = true; return; }
      dicaEl.innerHTML = h; dicaEl.hidden = false;
      const w = dicaEl.offsetWidth, hh = dicaEl.offsetHeight;
      dicaEl.style.left = Math.max(8, Math.min(innerWidth - w - 8, x + 18)) + 'px'; dicaEl.style.top = Math.max(8, Math.min(innerHeight - hh - 8, y + 14)) + 'px';
      return;
    }
    if (!hoverUid || !st || !reg(hoverUid) || arr) { dicaEl.hidden = true; return; }
    const r = reg(hoverUid), o = onde(hoverUid);
    let html = cartao(r.item, { calculo: true });
    if (alt && !pobItens && !lendoPob) { lendoPob = true; lerPob().then(() => { lendoPob = false; if (hoverUid) desenharDica(...ultimo); }); }
    if (alt || (shift && (!o || o.tipo === 'bau'))) {
      const tipo = TIPO(D.bases[r.item.base].cls);
      const k = alt ? Object.keys(SLOTS).find(s => SLOTS[s] === tipo && /^[a-z]+1?$/.test(s)) : Object.keys(SLOTS).find(s => SLOTS[s] === tipo && st.inv.equip[s] && doSwap(s, st.inv.swap));
      const eq = alt ? (k && pobItens && pobItens[k] ? { item: pobItens[k] } : null) : k && reg(st.inv.equip[k]);
      const dif = eq ? C.dif(C.item(eq.item), C.item(r.item)) : null;
      const nome = k2 => k2.startsWith('g_') || k2.startsWith('r_') ? tx(k2.slice(2)) + (k2.startsWith('r_') ? ' %' : '') : tx(k2);
      const outro = alt ? tx('cmpBuild') : tx('cmpEquip');
      const lista = dif ? Object.entries(dif).filter(([, v]) => v.d).map(([k2, v]) => `<li class="${v.d > 0 ? 'up' : 'down'} pisca"><span>${esc(nome(k2))}</span><em>${esc(v.d > 0 ? tx('cmpEste') : outro)}</em><b>${v.d > 0 ? '▲ +' : '▼ '}${Math.round(v.d * 100) / 100}</b></li>`).join('') : '';
      html = `<div class="cf-comp"><div><div class="rot">${alt ? tx('naBuild') : tx('equipado')}</div>${eq ? cartao(eq.item, { calculo: false }) : `<p class="desc">${alt ? (lendoPob ? tx('lendoBuild') : tx('semNaBuild')) : tx('semEquipado')}</p>`}</div>
        <div><div class="rot">${tx('esteItem')}</div>${cartao(r.item, { calculo: false })}${lista ? `<ul class="cf-difs">${lista}</ul>` : ''}</div></div>`;
    }
    dicaEl.innerHTML = html; dicaEl.hidden = false;
    const w = dicaEl.offsetWidth, h = dicaEl.offsetHeight;
    dicaEl.style.left = Math.max(8, Math.min(innerWidth - w - 8, x + 18)) + 'px';
    dicaEl.style.top = Math.max(8, Math.min(innerHeight - h - 8, y + 14)) + 'px';
  }

  const LIVRO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4.5C3 3.7 3.7 3 4.5 3H10c1.1 0 2 .9 2 2v15c0-.8-.7-1.5-1.5-1.5h-6C3.7 18.5 3 17.8 3 17zM21 4.5c0-.8-.7-1.5-1.5-1.5H14c-1.1 0-2 .9-2 2v15c0-.8.7-1.5 1.5-1.5h6c.8 0 1.5-.7 1.5-1.5z" fill="currentColor"/><path d="M5.5 7h4M5.5 10h4M14.5 7h4M14.5 10h4" stroke="var(--bg,#0B0807)" stroke-width="1.1" stroke-linecap="round"/></svg>';
  const CLONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  function htmlGuia() {
    const secoes = (window.CRAFT_GUIA || {})[LG()] || [], f = filtro(st.buscaGuia);
    const vis = secoes.filter(([t, h]) => f.testa(t + ' ' + h.replace(/<[^>]+>/g, ' ')));
    return `<div class="cf-guia-fundo" data-fechar-guia="1"><div class="cf-guia" role="dialog" aria-label="${esc(tx('guiaTit'))}">
      <div class="cf-guia-topo"><span class="cf-guia-ic">${LIVRO}</span><h2>${tx('guiaTit')}</h2><button class="cf-mini" id="cf-guia-fechar" title="${tx('fechar')}">✕</button></div>
      ${caixaBusca('cf-busca-guia', st.buscaGuia, tx('buscaGuia'), f)}
      <div class="cf-guia-corpo">${vis.length ? vis.map(([t, h]) => `<section><h3>${t}</h3><div>${h}</div></section>`).join('') : `<p class="desc">${tx('nadaAchado')}</p>`}</div></div></div>`;
  }
  // erro ao montar a tela: mostra o motivo e uma saída (em vez de ficar em "carregando"); vai para o travamentos.log
  let erroAnt = '';
  function avisarErro(e) { const m = String(e && (e.stack || e.message) || e).slice(0, 600); if (m !== erroAnt) { erroAnt = m; try { window.imp.erroTela('crafting', m); } catch {} } }
  function desenhar() {
    try { desenharX(); }
    catch (e) {
      avisarErro(e);
      if (raiz) raiz.innerHTML = `<h1>${tx('tit')}</h1><div class="cartao cf-erro-tela"><b>${esc(tx('telaErro'))}</b><p class="desc">${esc(String(e && e.message || e))}</p>
        <div class="linha-btn"><button class="btn prim" id="cf-zerar-inv">${esc(tx('zerarInv'))}</button></div><p class="desc">${esc(tx('zerarInvDica'))}</p></div>`;
    }
  }
  function desenharX() {
    if (!raiz || !raiz.isConnected) { guiaEl.innerHTML = ''; dicaEl.hidden = true; return; }
    // colunas com rolagem própria (a da direita e a do meio são "sticky" com overflow): o redesenho não pode zerar nenhuma
    const rolam = ['.cf-col-lado', '.cf-moedas', '.cf-afixos .cf-pool', '.cf-meio', '.cf-col-item', '.cf-col-info', '.cf-dir', '.cf-col-inv'], y =rolam.map(s => { const e = raiz.querySelector(s); return e ? e.scrollTop : 0; });
    // a rolagem da tela inteira também fica onde estava (ex.: o "+" dos engastes de joia não sobe a tela)
    const pag = document.getElementById('conteudo'), yPag = pag ? pag.scrollTop : 0, yDoc = (document.scrollingElement || {}).scrollTop || 0;
    // a busca que estava sendo digitada continua com o cursor no mesmo lugar depois de redesenhar
    const foco = document.activeElement && (raiz.contains(document.activeElement) || guiaEl.contains(document.activeElement)) && document.activeElement.id ? [document.activeElement.id, document.activeElement.selectionStart] : null;
    st.vista = 'bancada';   // Bancada e Inventário são uma tela só
    raiz.innerHTML = `<div class="cf-topo"><h1>${tx('tit')}</h1>
        <button class="btn cf-clonar ${st.copiado ? 'piscando' : ''}" id="cf-clonar" title="${esc(tx('bancadaDica'))}">${CLONE}${tx('paraBancada')}</button>
        <button class="btn cf-guia-btn" id="cf-guia" title="${esc(tx('guiaTit'))}">${LIVRO}${tx('guia')}</button></div>
      <p class="sub">${tx('sub')}</p>${htmlEscolha()}
      <div class="cf-grade cf-uma"><div class="cf-esq"><div class="cf-col cf-col-moeda"><div class="rot">${tx('moeda')}</div>${htmlMoedas()}</div><div class="cf-col cf-col-lado cf-afixos"><div class="cf-afixos-cab"><div class="rot">${tx('afixosTit')}</div><small>${tx('afixosSub')}</small></div>${htmlLado()}</div></div>
        <div class="cf-meio"><div class="cf-col cf-col-item">${htmlItem()}</div><div class="cf-col cf-col-info">${htmlConjunto()}${htmlGemas()}</div></div>
        <div class="cf-dir"><div class="cf-col cf-col-inv">${htmlInventario()}</div></div></div>
      ${htmlPick()}`;
    // o guia fica direto na página (fora da área com animação), para cobrir a janela toda
    guiaEl.innerHTML = st.guia ? htmlGuia() : '';
    if (foco) { const el = document.getElementById(foco[0]); if (el) { el.focus({ preventScroll: true }); try { el.setSelectionRange(foco[1], foco[1]); } catch {} } }
    rolam.forEach((s, i) => { const e = raiz.querySelector(s); if (e) e.scrollTop = y[i]; });
    if (pag && pag.scrollTop !== yPag) pag.scrollTop = yPag;
    if (document.scrollingElement && document.scrollingElement.scrollTop !== yDoc) document.scrollingElement.scrollTop = yDoc;
  }

  // ---------- arrastar: currency até um item (usa nele) · item até um slot ou casa do inventário ----------
  let soltouAgora = false, alvoAceso = null, ultimo = [0, 0], fixado = false;
  // clique fora da janela presa (e fora de um item): ela fecha
  document.addEventListener('pointerdown', ev => {
    if (!fixado) return;
    if (dicaEl.contains(ev.target) || (ev.target.closest && ev.target.closest('.cf-peca[data-uid]'))) return;
    fixado = false; dicaEl.classList.remove('fixa'); hoverUid = null; dicaEl.hidden = true;
  }, true);
  const alvoDe = (x, y) => { const el = document.elementFromPoint(x, y); return el && el.closest('[data-solta],[data-uid]'); };
  // onde a currency/o item cai: currency = um item (no inventário ou o da bancada); item = um slot que aceita ou uma casa
  function destino(a, el) {
    if (!el) return null;
    if (a.tipo === 'afixo') return el.closest('[data-solta="atual"]');
    if (a.tipo === 'moeda' || a.tipo === 'omen') { const p = el.closest('[data-uid]'); if (p) return p; const c = el.closest('[data-solta]'); return c && (c.dataset.solta === 'atual' || c.querySelector('[data-uid]')) ? c : null; }
    const casa = el.closest('[data-solta]'); if (!casa || casa.dataset.solta === 'atual') return null;
    return casa.dataset.solta === 'bau' || cabe(casa.dataset.k, reg(a.id).item) ? casa : null;
  }
  function acender(el) { if (alvoAceso === el) return; if (alvoAceso) alvoAceso.classList.remove('cf-alvo-on'); alvoAceso = el; if (el) el.classList.add('cf-alvo-on'); }
  function soltar(a, alvo) {
    if (a.tipo === 'afixo') { const rr = M.porMod(st.item, a.id); if (rr.ok) trocarItem(rr.item, '✎'); else { st.msg = tx('erros')[rr.msg] || tx('afixoCheio'); st.msgErro = true; desenhar(); } return; }
    if (a.tipo === 'item') { mover(a.id, alvo.dataset.solta === 'slot' ? { tipo: 'slot', k: alvo.dataset.k } : { tipo: 'bau', i: +alvo.dataset.i }); return desenhar(); }
    const p = alvo.dataset.uid ? alvo : alvo.querySelector('[data-uid]'), uid = p ? p.dataset.uid : st.inv.atual;
    if (uid && uid !== st.inv.atual) carregar(uid);
    st.descSel = a.id;
    if (a.tipo === 'omen') { alternarOmen(a.id); return desenhar(); }
    aplicar(a.id);
  }
  function inicioArrasto(ev) {
    if (ev.button !== 0) return;
    const t = ev.target.closest('[data-arrasta]'); if (!t || ev.target.closest('.cf-x')) return;
    // arrastar não seleciona texto: o que estava selecionado sai e o navegador não começa uma seleção
    ev.preventDefault(); try { window.getSelection().removeAllRanges(); } catch {}
    arr = { tipo: t.dataset.arrasta, id: t.dataset.id, x: ev.clientX, y: ev.clientY, ativo: false, img: (t.querySelector('img') || {}).src || '' };
  }
  document.addEventListener('pointermove', ev => {
    shift = ev.shiftKey; ultimo = [ev.clientX, ev.clientY];
    if (arr) {
      if (!arr.ativo && Math.hypot(ev.clientX - arr.x, ev.clientY - arr.y) > 6) {
        arr.ativo = true; dicaEl.hidden = true; sDica.hidden = true;
        fantasma.innerHTML = arr.img ? `<img src="${arr.img}" alt="">` : '✦'; fantasma.hidden = false; document.body.classList.add('cf-arrastando');
      }
      if (arr.ativo) { fantasma.style.left = ev.clientX - 22 + 'px'; fantasma.style.top = ev.clientY - 22 + 'px'; acender(destino(arr, alvoDe(ev.clientX, ev.clientY))); rolarNaBorda(ev.clientY); }
      return;
    }
    if (!raiz || !raiz.isConnected) { sDica.hidden = true; return; }
    if (fixado) { sDica.hidden = true; return; }   // janela do item presa: fica onde está até clicar fora
    const p = ev.target.closest && ev.target.closest('.cf-peca[data-uid]');
    // em cima de um soquete: a dica mostra o que está dentro dele (no lugar do cartão do item)
    const sq = ev.target.closest && ev.target.closest('[data-soq-dica]'); dicaSoquete(sq, ev);
    hoverUid = p && !sq ? p.dataset.uid : null;
    const mo = !p && ev.target.closest && ev.target.closest('.cf-moeda[data-id]');
    hoverMoeda = mo ? mo.dataset.id : null;
    desenharDica(ev.clientX, ev.clientY);
  });
  // dica do soquete (regra global): nome da runa / núcleo de alma e o efeito, com o ícone; segue o mouse
  const sDica = Object.assign(document.createElement('div'), { className: 'cf-sdica', hidden: true });
  function dicaSoquete(el, ev) {
    if (!el) { sDica.hidden = true; return; }
    if (!sDica.isConnected) document.body.appendChild(sDica);
    const d = el.dataset, txt = String(d.soqDica || '').split('\n').filter(Boolean);
    const k = d.soqNome + '|' + d.soqDica;
    if (sDica.dataset.k !== k) {
      sDica.dataset.k = k;
      sDica.innerHTML = `<div class="cf-sdica-topo">${d.soqIc ? `<i><img src="${esc(d.soqIc)}" alt=""></i>` : d.soqNome !== undefined ? '<i class="sem">◆</i>' : '<i class="vaz"></i>'}<div><small>${esc(tx('soquetes'))}</small><b>${esc(d.soqNome || (d.soqNome === undefined ? tx('soqVazio') : ''))}</b></div></div>`
        + (d.soqNome !== undefined && txt.length ? `<div class="cf-sdica-txt">${txt.map(l => `<span>${esc(l).replace(/([+-]?\d+(?:[.,]\d+)?%?)/g, '<em>$1</em>')}</span>`).join('')}</div>` : '');
    }
    sDica.hidden = false;
    const w = sDica.offsetWidth, h = sDica.offsetHeight, x = ev.clientX + 18 + w > innerWidth ? ev.clientX - w - 18 : ev.clientX + 18;
    sDica.style.left = Math.max(6, x) + 'px'; sDica.style.top = Math.max(6, Math.min(innerHeight - h - 6, ev.clientY + 14)) + 'px';
  }
  // arrastando perto da borda de cima/baixo da janela: a tela rola sozinha (para alcançar o item lá em cima)
  let rolando = null, rolarY = 0;
  function rolarNaBorda(y) {
    rolarY = y;
    if (rolando) return;
    const passo = () => {
      const caixa = document.getElementById('conteudo') || document.scrollingElement, borda = 70;
      const v = !arr || !arr.ativo ? 0 : rolarY < borda ? -Math.ceil((borda - rolarY) / 4) : rolarY > innerHeight - borda ? Math.ceil((rolarY - innerHeight + borda) / 4) : 0;
      if (!v) { rolando = null; return; }
      caixa.scrollTop += v; acender(destino(arr, alvoDe(...ultimo))); rolando = requestAnimationFrame(passo);
    };
    rolando = requestAnimationFrame(passo);
  }
  document.addEventListener('pointerup', ev => {
    if (!arr) return;
    const a = arr; arr = null; fantasma.hidden = true; document.body.classList.remove('cf-arrastando'); acender(null);
    if (!a.ativo) return;
    soltouAgora = true; setTimeout(() => { soltouAgora = false; }, 0);
    const alvo = destino(a, alvoDe(ev.clientX, ev.clientY));
    if (alvo) soltar(a, alvo);
  });
  document.addEventListener('keydown', ev => { if (ev.key === 'Shift' && !shift) { shift = true; if (hoverUid) desenharDica(...ultimo); } });
  document.addEventListener('keyup', ev => { if (ev.key === 'Shift') { shift = false; if (hoverUid) desenharDica(...ultimo); } });
  // Alt segurado: compara com o item da build do Drop Builder (o Alt não abre menu nenhum aqui)
  document.addEventListener('keydown', ev => { if (ev.key === 'Alt') { ev.preventDefault(); if (!alt) { alt = true; if (hoverUid) desenharDica(...ultimo); } } });
  document.addEventListener('keyup', ev => { if (ev.key === 'Alt') { ev.preventDefault(); alt = false; if (hoverUid) desenharDica(...ultimo); } });
  window.addEventListener('blur', () => { if (alt) { alt = false; if (hoverUid) desenharDica(...ultimo); } });

  // botão direito: currency = usa no item da bancada (omen liga/desliga) · item = equipa ou guarda
  function direito(ev) {
    const t = ev.target.closest('[data-arrasta]'); if (!t) return;
    ev.preventDefault();
    if (t.dataset.arrasta === 'moeda') { st.descSel = t.dataset.id; return aplicar(t.dataset.id); }
    if (t.dataset.arrasta === 'omen') { st.descSel = t.dataset.id; alternarOmen(t.dataset.id); return desenhar(); }
    if (t.dataset.arrasta === 'item') { equiparOuGuardar(t.dataset.id); return desenhar(); }
  }

  async function clonar(dado) {
    const txt = dado != null ? (/^Item Class:|^Rarity:/m.test(dado) ? dado : '') : await window.imp.itemCopiado();
    if (!txt) { st.msg = tx('clonarNada'); st.msgErro = true; return desenhar(); }
    const r = X.ler(txt);
    if (!r.ok) { st.msg = msgLer(r.msg); st.msgErro = true; return desenhar(); }
    if (r.patua) return colarTexto(txt);   // patuá vai direto para o encaixe de patuá
    if (cheio()) { st.msg = tx('bauCheio'); st.msgErro = true; st.vista = 'inventario'; return desenhar(); }
    const n = novoRegistro(r.item); carregar(n.uid); usadoTxt = txt; st.copiado = null;
    if (st.vista === 'bancada') { st.msg = tx('naBancada')(r.item.nomeJogo || nmTxt(D.bases[r.item.base].nome)); st.msgErro = false; salvarInv(); return desenhar(); }
    st.msg = tx('clonado') + (r.item.extras.length ? ' ' + tx('clonarExtras')(r.item.extras.length) : ''); st.msgErro = false;
    st.vista = 'inventario'; salvarInv(); desenhar();
  }

  // Crafting › Ligar: marca a build e manda o equipamento, as joias e as gemas para ela (o botão Atualizar manda de novo)
  function ligarNaBuild(id) {
    window.imp.dropBuilds('ligarCraft', { id }).then(async l => { if (Array.isArray(l)) st.dropBuilds = l; st.ligarMsg = ''; if (id && window.ligarCraftNaBuild) { const r = await window.ligarCraftNaBuild(id); const b = (st.dropBuilds || []).find(x => x.id === id); if (r && b) st.ligarMsg = tx('ligarFeito')(b.nome, r.itens, r.joias, r.gemas); } desenhar(); });
  }
  function cliques(ev) {
    if (soltouAgora) return;
    const q = s => ev.target.closest(s);
    let e;
    if (q('[data-cf-ligar-atualizar]')) { const b = (st.dropBuilds || []).find(x => x.craft); if (b) ligarNaBuild(b.id); return; }
    if (q('#cf-zerar-inv')) { window.imp.craftInv('backup').finally(() => { estadoInicial(null); salvarInv(true); desenhar(); }); return; }
    if (q('#cf-guia')) { st.guia = true; return desenhar(); }
    if (q('#cf-guia-fechar') || (ev.target.dataset && ev.target.dataset.fecharGuia)) { st.guia = false; return desenhar(); }
    if (q('.cf-guia')) return;
    if (q('#cf-clonar')) return clonar();
    if ((e = q('[data-vincular]'))) return vincular(e.dataset.vincular);
    if ((e = q('[data-vista]'))) { st.vista = e.dataset.vista; return desenhar(); }
    if ((e = q('[data-swap]'))) { st.inv.swap = +e.dataset.swap; salvarInv(); return desenhar(); }
    if ((e = q('[data-apagar]'))) { apagar(e.dataset.apagar); hoverUid = null; dicaEl.hidden = true; return desenhar(); }
    if (q('#cf-copiar-regex')) {
      const r = regexDoJogo(); if (!r) return;
      const ok = () => { st.regexMsg = tx('copiado'); desenhar(); };
      (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(r) : Promise.reject()).then(ok).catch(() => { const a = document.createElement('textarea'); a.value = r; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); ok(); });
      return;
    }
    // currency: o clique só escolhe e mostra a descrição (usar = botão direito, arrastar ou o botão "Usar no item")
    if ((e = q('[data-arrasta="moeda"],[data-arrasta="omen"]'))) { st.descSel = e.dataset.id; if (e.dataset.arrasta === 'moeda') st.sel = e.dataset.id; return desenhar(); }
    if ((e = q('[data-usar]'))) return aplicar(e.dataset.usar);
    if ((e = q('[data-omen-bt]'))) { alternarOmen(e.dataset.omenBt); return desenhar(); }
    // item do inventário: o clique leva para a bancada (é o item em que a currency vai)
    if ((e = q('[data-arrasta="item"]'))) { carregar(e.dataset.id); desenhar(); hoverUid = e.dataset.id; fixado = true; dicaEl.classList.add('fixa'); desenharDica(...ultimo); return; }
    if ((e = q('[data-cat]'))) { st.cat = e.dataset.cat; return desenhar(); }
    if ((e = q('[data-aba]'))) { st.aba = e.dataset.aba; return desenhar(); }
    if ((e = q('[data-lado]'))) { st.lado = e.dataset.lado; return desenhar(); }
    if ((e = q('[data-alvo-grupo]'))) { const ids = e.dataset.alvoGrupo.split(','), todos = ids.every(x => st.alvos.includes(x)); st.alvos = todos ? st.alvos.filter(x => !ids.includes(x)) : [...new Set([...st.alvos, ...ids])]; return desenhar(); }
    if ((e = q('[data-abrir]'))) { const k = e.dataset.abrir; st.abertos = st.abertos.includes(k) ? st.abertos.filter(x => x !== k) : [...st.abertos, k]; return desenhar(); }
    if ((e = q('[data-alvo]'))) { const id = e.dataset.alvo; st.alvos = st.alvos.includes(id) ? st.alvos.filter(x => x !== id) : [...st.alvos, id]; ev.stopPropagation(); return desenhar(); }
    if ((e = q('[data-por]')) && !q('.cf-estrela')) { const r = M.porMod(st.item, e.dataset.por); if (r.ok) trocarItem(r.item, '✎'); else { st.msg = tx('erros')[r.msg] || r.msg; st.msgErro = true; desenhar(); } return; }
    if ((e = q('[data-tirar]'))) return trocarItem(M.tirarMod(st.item, +e.dataset.tirar).item, '✕');
    if ((e = q('[data-fraturar]'))) return trocarItem(M.fraturarMod(st.item, +e.dataset.fraturar).item, '🔒');
    if ((e = q('[data-escolher]'))) { const r = M.escolherReveal(st.item, e.dataset.escolher); if (r.ok) trocarItem(r.item, '◈'); return; }
    if ((e = q('[data-voltar]'))) { voltarPara(+e.dataset.voltar); return desenhar(); }
    if (q('#cf-add-copia') || q('#cf-add-branco')) {
      if (cheio()) { st.msg = tx('bauCheio'); st.msgErro = true; return desenhar(); }
      const copia = !!q('#cf-add-copia'), item = copia ? JSON.parse(JSON.stringify(st.item)) : M.novo(st.base, st.ilvl);
      const n = novoRegistro(item, copia ? JSON.parse(JSON.stringify(st.hist || [])) : []); salvarInv();
      st.msg = tx(copia ? 'addCopiaOk' : 'addBrancoOk'); st.msgErro = false; void n; return desenhar();
    }
    if ((e = q('[data-soq]'))) { const n = +e.dataset.soq; if (n !== st.item.soquetes && n <= maxSoqDe(st.item)) { const novo = JSON.parse(JSON.stringify(st.item)); novo.soquetes = n; novo.runas = novo.runas.slice(0, n); trocarItem(novo, '◇ ' + n); } return; }
    if (q('#cf-testar')) return testarNaBuild(false);
    if (q('[data-teste-usar]')) return testarNaBuild(true);
    if (q('[data-teste-fechar]')) { st.teste = null; return desenhar(); }
    if (q('#cf-apagar-atual')) { if (st.inv.atual && confirm(tx('apagarConf'))) { apagar(st.inv.atual); hoverUid = null; dicaEl.hidden = true; } return desenhar(); }
    if (q('#cf-desfazer')) { desfazer(); return desenhar(); }
    if (q('#cf-refazer')) { refazer(); return desenhar(); }
    // recomeçar também pode ser desfeito (antes apagava o histórico sem volta)
    if (q('#cf-recomecar')) { if (st.hist.length || st.item !== st.original) trocarItem(st.original, '↺'); return; }
    if (q('#cf-montar')) { st.montar = !st.montar; return desenhar(); }
    if ((e = q('[data-pega-base]'))) { const i = +e.dataset.pegaBase; st.cls = D.bases[i].cls; st.buscaBase = ''; return novaBase(i); }
    if ((e = q('[data-pega-unico]'))) {
      if (cheio()) { st.msg = tx('bauCheio'); st.msgErro = true; return desenhar(); }
      const it = M.novoUnico(e.dataset.pegaUnico, st.ilvl); if (!it) return;
      const n = novoRegistro(it); carregar(n.uid); st.buscaBase = ''; st.msg = tx('unicaCriada'); st.msgErro = false; salvarInv(); return desenhar();
    }
    if ((e = q('[data-cf-modo]'))) { if (e.disabled) return; st.modo = e.dataset.cfModo; if (st.modo === 'u') return novaUnica((unicosDoTipo(st.cls)[0] || {}).id); return novaBase(D.bases.findIndex(b => b.cls === st.cls && b.mods.length)); }
    if (q('#cf-novo')) { if (st.modo === 'u') { const us = unicosDoTipo(st.cls); return novaUnica((us.find(u => u.id === st.item.unico) || us[0] || {}).id); } if (cheio()) { st.msg = tx('bauCheio'); st.msgErro = true; return desenhar(); } const n = novoRegistro(M.novo(st.base, st.ilvl)); carregar(n.uid); salvarInv(); return desenhar(); }
    // patuás e soquetes de gema: clicar abre a lista para escolher; o ✕ tira; o + libera mais um soquete (até 20)
    if ((e = q('[data-tirar-patua]'))) { st.inv.patuas[+e.dataset.tirarPatua] = null; salvarInv(); return desenhar(); }
    if ((e = q('[data-patua]'))) { st.pick = { tipo: 'patua', i: +e.dataset.patua, busca: '' }; return desenhar(); }
    if ((e = q('[data-gema-pos]'))) { const [i, k] = e.dataset.gemaPos.split(':').map(Number); if (ev.button === 2 || ev.altKey) { const l = st.inv.gemas.linhas[i]; if (k < 0) l.h = null; else l.s[k] = null; salvarInv(); return desenhar(); } st.pick = { tipo: 'gema', i, s: k, busca: '', sup: k >= 0 }; return desenhar(); }
    if ((e = q('[data-gema-linha-tirar]'))) { st.inv.gemas.linhas.splice(+e.dataset.gemaLinhaTirar, 1); salvarInv(); return desenhar(); }
    if (q('[data-gema-criar]')) { if (st.inv.gemas.linhas.length < GEMAS_MAX) st.inv.gemas.linhas.push({ h: null, s: new Array(5).fill(null) }); salvarInv(); return desenhar(); }
    if (q('[data-joia-mais]')) { st.inv.nJoias = Math.min(JOIAS_MAX, (st.inv.nJoias || 3) + 1); salvarInv(); return desenhar(); }
    if (q('[data-joia-menos]')) {
      const n = st.inv.nJoias || 3; if (n <= 3) return;
      const uid = st.inv.equip['joia' + n];
      if (uid) { const l = st.inv.bau.indexOf(null); if (l < 0) { st.msg = tx('bauCheio'); st.msgErro = true; return desenhar(); } delete st.inv.equip['joia' + n]; st.inv.bau[l] = uid; }
      st.inv.nJoias = n - 1; salvarInv(); return desenhar();
    }
    if ((e = q('[data-pick-patua]'))) { st.inv.patuas[st.pick.i] = e.dataset.pickPatua; st.pick = null; salvarInv(); return desenhar(); }
    if ((e = q('[data-pick-gema]'))) { const l = st.inv.gemas.linhas[st.pick.i]; if (l) { if (st.pick.s < 0) l.h = e.dataset.pickGema; else l.s[st.pick.s] = e.dataset.pickGema; } st.pick = null; salvarInv(); return desenhar(); }
    if ((e = q('[data-gpk-cat]'))) { st.pick.cat = e.dataset.gpkCat; st.pick.tag = ''; return desenhar(); }
    if ((e = q('[data-gpk-cor]'))) { st.pick.cor = e.dataset.gpkCor; st.pick.tag = ''; return desenhar(); }
    if ((e = q('[data-gpk-tag]'))) { st.pick.tag = e.dataset.gpkTag; return desenhar(); }
    if ((e = q('[data-gpk-ord]'))) { st.pick.ord = e.dataset.gpkOrd; return desenhar(); }
    if ((e = q('[data-pick-aba]'))) { st.pick.sup = e.dataset.pickAba === 'sup'; return desenhar(); }
    if (q('[data-pick-fechar]') || (ev.target.classList && ev.target.classList.contains('cf-pick-fundo'))) { st.pick = null; return desenhar(); }
  }
  // trocar tipo ou base: item ainda em branco = troca a base dele; item já craftado ou equipado = começa um item NOVO
  // (o craftado continua guardado no inventário, nada se perde)
  // joia única escolhida na lista: nasce NÃO identificada (use o Pergaminho de Sabedoria para identificar)
  function novaUnica(id) {
    if (!id) return; if (cheio()) { st.msg = tx('bauCheio'); st.msgErro = true; return desenhar(); }
    const it = M.novoUnico(id, st.ilvl); if (!it) return;
    const n = novoRegistro(it); carregar(n.uid); st.modo = 'u'; st.msg = tx('unicaCriada'); st.msgErro = false; salvarInv(); desenhar();
  }
  function novaBase(i) {
    const o = onde(st.inv.atual), usado = st.hist.length > 0 || st.item.mods.length > 0 || (o && o.tipo === 'slot');
    st.base = i;
    if (usado) { if (cheio()) { st.msg = tx('bauCheio'); st.msgErro = true; return desenhar(); } const n = novoRegistro(M.novo(i, st.ilvl)); carregar(n.uid); salvarInv(); return desenhar(); }
    st.item = st.original = M.novo(i, st.ilvl); st.hist = []; st.msg = ''; guardar(); desenhar();
  }
  function mudancas(ev) {
    if (ev.target.id === 'cf-comp-pob') { st.compPob = ev.target.checked; if (st.compPob) lerPob(); else desenhar(); return; }
    // escolher a build: o equipamento, as joias (Jewels) e as gemas daqui entram NELA na hora (Drop Builder › build unificada)
    if (ev.target.id === 'cf-ligar') { ligarNaBuild(ev.target.value); return; }
    const t = ev.target;
    if (t.id === 'cf-cls') { st.cls = t.value; const temBase = D.bases.some(b => b.cls === st.cls && b.mods.length), us = unicosDoTipo(st.cls); if ((st.modo === 'u' && us.length) || !temBase) { st.modo = 'u'; return novaUnica((us[0] || {}).id); } st.modo = 'b'; return novaBase(D.bases.findIndex(b => b.cls === st.cls && b.mods.length)); }
    if (t.id === 'cf-base') return st.modo === 'u' ? novaUnica(t.value) : novaBase(+t.value);
    if (t.id === 'cf-ilvl') { st.ilvl = Math.max(1, Math.min(100, +t.value || 1)); st.item = { ...st.item, ilvl: st.ilvl }; st.original = { ...st.original, ilvl: st.ilvl }; guardar(); return desenhar(); }
    if (t.id === 'cf-uteis') { st.soUteis = t.checked; return desenhar(); }
    if (t.id === 'cf-sopodem') { st.soPodem = t.checked; return desenhar(); }
    if (t.id === 'cf-agrupar') { st.agrupar = t.checked; return desenhar(); }
  }
  function digitou(ev) {
    if (ev.target.id === 'cf-pick-busca' && st.pick) { st.pick.busca = ev.target.value; return desenhar(); }
    const t = ev.target, k = { 'cf-busca-base': 'buscaBase', 'cf-busca-moeda': 'buscaMoeda', 'cf-busca-mod': 'buscaMod', 'cf-busca-guia': 'buscaGuia' }[t.id];
    if (k) { st[k] = t.value; desenhar(); }
  }
  // item copiado (Ctrl+C no Drop Builder ou no jogo): Ctrl+V lê a área de transferência UMA vez e cola o item no slot
  // do tipo dele (o que estava no slot vai para o inventário). Regra da GGG para overlays: a área de transferência só é
  // lida quando o jogador aperta uma tecla, nunca de tempos em tempos (antes o Crafting olhava a cada 1,5 s).
  let usadoTxt = '';
  const msgLer = m => m === 'base-desconhecida' ? tx('clonarBase') : m === 'frasco' ? tx('frasco') : m === 'patua-desconhecido' ? tx('patuaDesconhecido') : tx('clonarNada');
  // Ctrl+V (em qualquer lugar do Crafting ou no campo "Ctrl+V"): o item vai para o slot do tipo dele, inclusive patuá
  // e joia; o que estava no slot vai para o inventário; o item colado abre na bancada
  function colarTexto(txt) {
    if (!st || !X) return;
    if (txt && window.imp.idiomaItem) window.imp.idiomaItem(txt).catch(() => {});   // o idioma do jogo, visto no item colado
    // jogo em português: o texto volta para o inglês do jogo antes de ler (mesmo cartão, soquetes e afixos)
    if (txt && /^(Classe d[eo] Item|Raridade)\s*:/m.test(txt)) txt = X.dePortugues(txt, { moldes: (window.ITENS_PT || {}).moldes, bases: (window.ITENS_PT || {}).bases, chave: window.ItensPt && window.ItensPt.chave });
    if (!txt || !/^Item Class:|^Rarity:/m.test(txt)) { st.msg = tx('clonarNada'); st.msgErro = true; return desenhar(); }
    const r = X.ler(txt);
    if (!r.ok) { st.msg = msgLer(r.msg); st.msgErro = true; return desenhar(); }
    if (r.patua) {
      let i = st.inv.patuas.indexOf(null); if (i < 0) i = st.inv.patuas.length - 1;
      st.inv.patuas[i] = r.patua.id; st.copiado = null; salvarInv();
      st.msg = tx('colouPatua')(nmTxt(r.patua.nome)); st.msgErro = false; return desenhar();
    }
    const b = D.bases[r.item.base], tipo = TIPO(b.cls);
    if (!tipo) return clonar(txt);
    st.copiado = { txt, item: r.item, tipo, nome: r.item.nomeJogo || nmTxt(b.nome) };
    colar(); desenhar();
  }
  // "Vincular ao slot": linhas sem classificação tentam de novo com todos os modificadores e o item vai para o slot dele
  function vincular(uid) {
    const rg = reg(uid); if (!rg) return;
    const novo = X.encaixar(rg.item);
    if (uid !== st.inv.atual) carregar(uid);
    trocarItem(novo, '⛓');
    const o = onde(uid), tipo = TIPO(D.bases[novo.base].cls);
    if (tipo && !(o && o.tipo === 'slot')) {
      const ks = Object.keys(SLOTS).filter(k => SLOTS[k] === tipo && doSwap(k, st.inv.swap));
      const alvo = ks.find(k => !st.inv.equip[k]) || ks[0];
      if (alvo) mover(uid, { tipo: 'slot', k: alvo });
    }
    st.msg = tx('vinculado')(tx('slots')[tipo] || '') + ((st.item.extras || []).length ? ' ' + tx('clonarExtras')(st.item.extras.length) : ''); st.msgErro = false;
    salvarInv(); desenhar();
  }
  function colar() {
    const c = st && st.copiado; if (!c) return false;
    const ks = Object.keys(SLOTS).filter(k => SLOTS[k] === c.tipo && doSwap(k, st.inv.swap));
    const livre = ks.find(k => !st.inv.equip[k]), alvo = livre || ks[0];
    if (!alvo || (cheio() && !livre)) { st.msg = tx('semLugar'); st.msgErro = true; return true; }
    const uid = 'i' + (st.inv.prox++);
    st.inv.itens[uid] = { item: c.item, original: c.item, hist: [] };
    mover(uid, { tipo: 'slot', k: alvo }); carregar(uid);
    usadoTxt = c.txt; st.copiado = null;
    st.msg = tx('colado')(tx('slots')[c.tipo] || alvo); st.msgErro = false; salvarInv();
    return true;
  }
  // Ctrl+C / Ctrl+V valem para itens em todo o app:
  //  Ctrl+C com o mouse num item (inventário, equipamento) — ou, sem mouse em item, o item aberto na bancada — copia o
  //  item no formato do jogo (dá para colar no Drop Builder, no próprio Crafting ou no chat do jogo);
  //  Ctrl+V em qualquer lugar do Crafting cola: o item copiado do jogo/Drop Builder entra no inventário e abre na bancada
  document.addEventListener('keydown', ev => {
    if (!st || !raiz || !raiz.isConnected || !ev.ctrlKey || ev.key.toLowerCase() !== 'c' || /^(INPUT|TEXTAREA|SELECT)$/.test((ev.target || {}).tagName || '')) return;
    if (String(window.getSelection && window.getSelection()).trim()) return;   // texto selecionado: o Ctrl+C normal
    const uid = (hoverUid && reg(hoverUid) && hoverUid) || st.inv.atual, r = uid && reg(uid); if (!r) return;
    ev.preventDefault();
    window.imp.copiarTexto(X.escrever(r.item));
    st.msg = tx('copiouCtrlC')(r.item.nomeJogo || nmTxt(D.bases[r.item.base].nome)); st.msgErro = false;
    const m = raiz.querySelector('.cf-col-item .cf-msg, .cf-msg'); if (m) { m.textContent = st.msg; m.classList.remove('erro'); } else desenhar();
  });
  document.addEventListener('keydown', ev => {
    if (!st || !raiz || !raiz.isConnected || !ev.ctrlKey || ev.key.toLowerCase() !== 'v' || (ev.target && ev.target.id === 'cf-colar') || /^(INPUT|TEXTAREA|SELECT)$/.test((ev.target || {}).tagName || '')) return;
    ev.preventDefault();
    // uma leitura só: item do jogo/Drop Builder vai para o slot; o resto (texto de item clonado) vai para a bancada
    window.imp.itemCopiado().catch(() => '').then(txt => colarTexto(txt || ''));
  });
  // Ctrl+Z desfaz e Ctrl+Y (ou Ctrl+Shift+Z) refaz, com a tela de Crafting aberta e fora dos campos de texto
  document.addEventListener('keydown', ev => {
    if (!st || !raiz || !raiz.isConnected || !ev.ctrlKey || /^(INPUT|TEXTAREA|SELECT)$/.test((ev.target || {}).tagName || '')) return;
    const k = ev.key.toLowerCase();
    if (k === 'z' && !ev.shiftKey) { ev.preventDefault(); desfazer(); desenhar(); }
    else if (k === 'y' || (k === 'z' && ev.shiftKey)) { ev.preventDefault(); refazer(); desenhar(); }
  });
  // Esc fecha o guia
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && st && (st.guia || st.pick)) { st.guia = false; st.pick = null; desenhar(); } });

  // ao sair da aba Crafting o guia e a dica fecham juntos (e o inventário é gravado)
  window.fecharGuiaCraft = () => { if (st) { st.guia = false; guardar(); } guiaEl.innerHTML = ''; dicaEl.hidden = true; sDica.hidden = true; hoverUid = null; };

  // o banco foi atualizado (bancoVer mudou): os dados do Crafting são pedidos de novo, com os itens novos
  let Dver = null;
  async function carregarDados() {
    const bv = window.__bancoVer || 1;
    if (D && Dver === bv) return;
    Dver = bv; tierCache = {};
    const d = await window.imp.craft(); if (!d) throw new Error('os dados do Crafting não carregaram');
    D = d; M = window.CraftMotor(D); C = window.CraftCalc(D, M); X = window.CraftTexto(D, M);
    // nomes das gemas em PT-BR e a lista de gemas chegam ANTES do primeiro desenho (senão a tela abria em inglês)
    await Promise.all([window.imp.dados().then(x => { ptG = (x && x.ptGemas) || {}; }).catch(() => {}), window.imp.gemasLista().then(comAsc).then(l => { GEMAS = l; }).catch(() => {})]);
  }
  // regra global dos soquetes também fora do Crafting (Drop Builder): o texto do item no formato do jogo vira o mesmo
  // bloco de soquetes do cartão (ícone, nome e efeito de cada um)
  window.cfSoquetesHtml = async texto => { try { await carregarDados(); const r = X.ler(texto); return r && r.ok ? htmlSoqCartao(r.item) : ''; } catch { return ''; } };
  // REGRA: item colado fora do Crafting (Receitas › Criadas) usa o MESMO cartão daqui (P/S, tier, soquetes com ícone,
  // bloco do único, idioma do app), só sem o cálculo e sem os botões de edição
  window.cfCartaoHtml = async texto => { try { await carregarDados(); const r = X.ler(texto); return r && r.ok && !r.patua ? cartao(r.item, { calculo: false }) : ''; } catch { return ''; } };
  // monta a tela dentro de "el" (o painel chama uma vez por visita à aba)
  window.montarCraft = async el => {
    raiz = document.createElement('section'); raiz.id = 'craft'; raiz.className = 'craft'; raiz.dataset.l = window.L; raiz.dataset.bv = String(window.__bancoVer || 1);
    el.innerHTML = ''; el.appendChild(raiz);
    raiz.addEventListener('click', cliques); raiz.addEventListener('change', mudancas); raiz.addEventListener('input', digitou);
    const dicaG = document.querySelector('.cf-gdica') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'cf-gdica', hidden: true }));
    raiz.addEventListener('mousemove', ev => { const c = ev.target.closest && ev.target.closest('.cf-gpk-card'), g = c && gemaDe(c.dataset.pickGema);
      if (!g) { dicaG.hidden = true; return; } if (dicaG.dataset.n !== g.n) { dicaG.innerHTML = dicaGema(g); dicaG.dataset.n = g.n; } dicaG.hidden = false;
      const w = dicaG.offsetWidth, h = dicaG.offsetHeight, x = ev.clientX + 18 + w > innerWidth ? ev.clientX - w - 18 : ev.clientX + 18;
      dicaG.style.left = Math.max(6, x) + 'px'; dicaG.style.top = Math.max(6, Math.min(innerHeight - h - 6, ev.clientY + 14)) + 'px'; });
    raiz.addEventListener('mouseleave', () => { dicaG.hidden = true; }); raiz.addEventListener('click', () => { dicaG.hidden = true; }, true);
    raiz.addEventListener('pointerdown', inicioArrasto); raiz.addEventListener('contextmenu', direito);
    raiz.addEventListener('dragstart', ev => ev.preventDefault());
    // campo "Ctrl+V" da Bancada: clicou, fica vermelho; colou, o item abre na Bancada
    raiz.addEventListener('paste', ev => { if (!ev.target.closest('#cf-colar')) return; ev.preventDefault(); colarTexto((ev.clipboardData && ev.clipboardData.getData('text')) || ''); });
    for (const x of [guiaEl, dicaEl, fantasma]) if (!x.isConnected) document.body.appendChild(x);
    if (!guiaEl.dataset.ok) { guiaEl.dataset.ok = '1'; guiaEl.addEventListener('click', cliques); guiaEl.addEventListener('input', digitou); }
    try {
      if (!D) { raiz.innerHTML = `<h1>${tx('tit')}</h1><p class="sub">${tx('carregando')}</p>`; await carregarDados(); }
      if (!st) estadoInicial(await window.imp.craftInv('ler'));
    } catch (e) {
      avisarErro(e); D = D && M ? D : null;
      raiz.innerHTML = `<h1>${tx('tit')}</h1><div class="cartao cf-erro-tela"><b>${esc(tx('telaErro'))}</b><p class="desc">${esc(String(e && e.message || e))}</p><div class="linha-btn"><button class="btn prim" id="cf-zerar-inv">${esc(tx('zerarInv'))}</button></div><p class="desc">${esc(tx('zerarInvDica'))}</p></div>`;
      return;
    }
    try { const l = await window.imp.dropBuilds('listar'); if (Array.isArray(l)) st.dropBuilds = l; } catch {}
    await sincronizarGemasBuild();
    await trazerSkillsAsc();
    lerPob();   // para o Alt (comparar com a build do Drop Builder): a build pode ter mudado
    desenhar();
  };
})();
