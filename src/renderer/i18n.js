// Textos das telas em PT-BR e EN. O idioma fica salvo nos ajustes (cfg.idioma).
window.L = 'pt';
// idioma dos textos do jogo (itens, modificadores, gemas, passivas): pode ser outro além do PT/EN da interface
window.LJ = 'pt';
// REGRA GLOBAL (Imp, 11/12/2026): nome e texto dos itens seguem o idioma do APP, não o do jogo. App em PT-BR: o item aparece
// em português (copiado do jogo em português ou em inglês); app em inglês: em inglês. window.LJ (idioma do jogo) segue
// valendo para ler o texto copiado e para recarregar as traduções.
// Jogo em PT-BR (visto no item copiado: window.IDIOMA_ITEM): o texto dos itens sai em PT-BR mesmo com o app em inglês.
const LJ = () => window.IDIOMA_ITEM === 'pt' ? 'pt' : (window.L || 'pt');
// ajudantes comuns a todas as telas (cada tela carrega este arquivo primeiro)
window.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));   // texto seguro dentro do HTML
window.tempo = ms => {                                                                                                     // 1:23:45 / 4:05
  if (ms == null || ms < 0) return '—';
  const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = s % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(ss).padStart(2, '0');
};

const TEXTOS = {
  pt: {
    abrirDb: 'Abrir no Drop Builder',
    seloVersaoDica: 'Versão Beta do DropQuest: o lançamento oficial será o DropQuest 2.0. Achou algum erro? Avise o Mano Imp.', soTesteTag: 'VERSÃO DE TESTE', soTeste: s => `O DropQuest para ${s} ainda está em teste e pode apresentar bugs. A versão completa é a do Windows. Achou um problema? Avise o Mano Imp (Issues no GitHub).`,
    navCampanha: 'Campanha', navBuilds: 'Builds Importadas', navCraft: 'Crafting', navMecanicas: 'Top 5 mecânicas', navEconomia: 'Economia', navAjustes: 'Ajustes', navMapas: 'Drop Atlas',
    mdSub: 'Tempo de cada mapa do Atlas, contado sozinho pelo log: começa quando o mapa abre e termina quando o próximo começa. No esconderijo o tempo para.',
    persNovo: 'Personagem novo · nível 1',
    abrirBuilder: 'Abrir no Drop Builder', jogarBuilder: 'Jogar essa build para o Drop Builder', jogarBuilderDica: 'Abre esta build no Drop Builder com os cálculos do Path of Building (árvore e gemas de cada fase)', jogarBuilderAbrindo: 'Montando a build…', jogarBuilderErro: 'Não deu para abrir no Drop Builder', abrirBuilderDica: 'Esta build veio do Drop Builder: abre lá de novo, com os cálculos do Path of Building.',
    vAtlas: 'Árvore do Atlas', atlasSem: 'Esta build não trouxe a árvore do Atlas. Importe de novo o arquivo do Mobalytics (Download Build File) que tenha o Atlas montado: ele aparece aqui.', carregandoAtlas: 'Carregando a árvore do Atlas…',
    barraLugar: 'Lugar da barra', barraLugarDica: 'Segure o ícone DQ da barra e arraste para onde quiser na tela; o lugar fica guardado.', barraPadrao: 'Voltar ao lado do minimapa',
    barraJogo: 'Barra no jogo', barraJogoDica: 'A barrinha do DropQuest ao lado do minimapa, com as funções do jogo que está na frente. Clique para abrir as telas sem sair do jogo.', barraOp: 'Opacidade da barra',
    atlasModo: 'HUD no Atlas', atlasModoDica: 'O que aparece no HUD no endgame (par Drop Atlas ou com um mapa rodando).', atlasModo_gemas: 'Com gemas', atlasModo_gemas_d: 'Cronômetro do mapa + gemas da build', atlasModo_cronometro: 'Só o cronômetro', atlasModo_cronometro_d: 'Só o tempo do mapa, sem a build',
    tradOrigemJogo: 'textos oficiais do jogo', tradOrigemSite: 'baixada do POE2WAY', tradSemJogo: 'O botão atualiza pelo POE2WAY.', tradMudou: 'Saiu uma atualização do jogo: verifique as traduções', tradRegra: 'Atualize depois de cada patch do jogo', tradEmDiaJogo: 'Já está em dia: nada mudou no jogo desde a última verificação.',
    tradUltima: (d, n) => `Última atualização: ${d} (${n === 0 ? 'hoje' : n === 1 ? 'ontem' : 'há ' + n + ' dias'})`, tradNunca: 'Ainda não foi atualizada pelo site', tradVersao: v => `dados do jogo ${v}`, tradRecomenda: 'Recomendado: atualizar 1 vez por semana', tradSemana: 'Já passou uma semana: vale atualizar', tradEmDia: v => `Já está em dia: o site continua com os dados do jogo ${v}, nada para baixar.`, tradCredito: 'Tradução: textos oficiais do jogo (Grinding Gear Games), pelo banco de dados do', tradTit: 'Tradução PT-BR', tradSub: 'Os textos oficiais do jogo em português e inglês (itens, modificadores, gemas, passivas e áreas), pelo banco de dados do POE2WAY. Atualize depois de cada patch do jogo.', tradPt: 'Atualizar tradução', tradEn: 'Atualizar Tradução EN-US', tradDica: 'A tradução que veio com o app já está em uso.', tradBaixando: (a, b) => b === 3 ? `Verificando as traduções... etapa ${a} de 3` : `Atualizando pelo POE2WAY... ${a} de ${b} tipos de item`, tradPronta: (b, l) => `Tradução atualizada: ${b} nomes e ${l} linhas de modificador.`, tradErro: e => `Não deu para atualizar agora: ${e}`,
    mapClique: 'Marcar gema clicando na bolinha (no HUD)', mapCliqueDica: 'Só no HUD do Path of Exile 2 (gemas das builds). Além do teclado e do controle, clique na bolinha ao lado da gema no HUD para marcar que pegou. Desligado, o clique na bolinha passa para o jogo.', mapTit: 'Mapeamento por jogo', mapDica: 'Cada jogo tem os próprios atalhos do teclado e botões do controle. Escolha o jogo para configurar logo abaixo (Controle e Atalhos).', mapJogo: 'Jogo que você está configurando', mapJogoDica: 'Os atalhos e o controle abaixo passam a ser os deste jogo.', mapAberto: 'aberto', mapModo: 'Trocar de mapeamento', mapAuto: 'Automático', mapManual: 'Manual', mapAutoDica: 'Quando o app reconhece o executável do jogo aberto, ele já puxa o mapeamento daquele jogo.', mapManualDica: 'Fica sempre o mapeamento do jogo escolhido acima, para você configurar do seu jeito.', mapEmUso: j => `Em uso agora: ${j}`, mdHudPos: 'HUD no jogo:', mdHudMais: 'Mais ajustes do HUD', mdSemMapasSessao: 'Ainda não tem mapas nesta sessão: abra um mapa no Map Device do jogo e o Drop Atlas começa a contar sozinho.', mdSessaoNova: 'Nova sessão começada: a contagem e as médias recomeçam do zero. O histórico dos mapas anteriores continua guardado.', mdSemHistorico: 'Não tem nada para apagar: ainda não foi feito nenhum mapa.', mdApagado: 'Histórico do Drop Atlas apagado.', mdAgora: 'Mapa agora', mdPausado: 'esconderijo · pausado', mdEspera: 'Abra um mapa no Map Device do jogo: o tempo começa sozinho.', mdNivel: n => `Nível ${n}`, mdNumero: n => `${n}º mapa da sessão`,
    mdPrimeiro: 'Primeiro mapa: ele vira a referência', mdRefAnterior: v => `Comparando com o mapa anterior · ${v}`, mdRefMedia: (n, v) => `Comparando com a média de ${n} mapas · ${v}`,
    mdMedias: 'Médias da sessão', mdMediaDe: n => `Média de ${n}`, mdEmUso: 'referência agora', mdFeita: 'feita', mdFaltam: n => `faltam ${n} mapa${n === 1 ? '' : 's'}`,
    mdSessao: n => `Mapas da sessão · ${n}`, mdNovaSessao: 'Nova sessão', mdApagar: 'Apagar histórico', mdApagarConf: 'Apagar todo o histórico do Drop Atlas?', mdMapa: 'Mapa', mdNivelCurto: 'Nível', mdTempo: 'Tempo', mdComparado: 'Comparado com', mdAnterior: 'anterior', mdPrimeiroCurto: 'primeiro',
    mdSemMapas: 'Nenhum mapa terminado ainda nesta sessão.', mdDica: 'Verde = abaixo da referência; vermelho = acima. Até o 5º mapa compara com o anterior; depois com a média de 5, 10, 15 e 20 mapas (a de 20 fica fixa). Nova sessão recomeça a contagem.',
    tmIniciar: 'Começar do zero neste mapa', tmZerar: 'Zerar (fica parado até o ▶)',
    tmMapa: 'Tempo deste mapa', tmMelhorMin: 'melhor', tmDesc: 'Conta sozinho em cada mapa e grava o tempo quando você sai dele (cidade não conta).',
    crDesc: m => `A campanha inteira: grava o tempo de cada ato. ▶ Iniciar (${m}) não avança a quest; ⚑ Marcar quest concluída avança e grava o tempo do passo. Teclas e botões do controle em Ajustes.`,
    tmMelhor: 'Melhor', tmPrimeira: 'primeira vez', tmParar: 'Parar e gravar o tempo deste mapa', tmTit: 'Tempos por mapa', tmApagar: 'Apagar tempos', tmApagarConf: 'Apagar todos os tempos gravados dos mapas?', tmArea: 'Mapa', tmUltimo: 'Último', tmVezes: 'Vezes',
    tmDica: 'Grava sozinho quando você sai de um mapa (cidade e esconderijo não contam) e na hora quando você aperta ■. Verde com + = no ritmo do seu melhor tempo; vermelho com − = acima dele.',
    vGemas: 'Gemas', vArvore: 'Árvore de passivas', aArvore: 'Árvore da build por cima do jogo', arvoreJogoBtn: 'Mostrar por cima do jogo', arvoreJogoDica: 'Abra a árvore de passivas no jogo e aperte',
    apagarBuild: 'Deletar build', apagarBuildDica: 'Tirar esta build do app', apagarBuildConf: n => `Deletar a build "${n}"? O arquivo vai para a Lixeira do Windows (dá para recuperar de lá).`,
    apagarBuildConfApp: n => `Tirar a build "${n}" da lista? Ela vem com o app e volta se você reinstalar.`, apagarBuildOk: n => `Build "${n}" deletada.`,
    apoioNav: 'Vale um Café?', apoioSub: '(Apoie o Projeto)', apoioTit: 'Vale um Café?', apoioIntro: 'O DropQuest é gratuito e feito com carinho pelo Mano Imp. Se ele te ajuda na campanha, um cafezinho ajuda a manter o projeto vivo e cheio de novidades.',
    apoioPixTit: 'Doação por Pix · só no Brasil', apoioPixTxt: 'Abra o app do seu banco, escolha <b>Pix › Ler QR Code</b> e aponte a câmera do celular para o código. Qualquer valor já faz diferença!', apoioPixObrig: 'Valeu demais pelo apoio! 🙏',
    apoioOutraTit: 'Outra forma de ajudar', apoioOutraTxt: 'Se você curtiu meu trabalho e quer me ajudar de outra forma, você pode se inscrever clicando aqui no <b>YouTube</b> e na <b>Twitch</b>, seguindo e se inscrevendo.',
    apoioYt: 'Inscrever-se no YouTube', apoioTw: 'Seguir na Twitch', apoioRetTit: 'Todo apoio volta para o DropQuest', apoioRetTxt: 'Qualquer contribuição, seja uma doação única ou um apoio todo mês, em qualquer uma das opções abaixo (Pix, StreamLabs, PayPal, membro no YouTube ou sub na Twitch), é investida de volta no projeto e ajuda o DropQuest a crescer cada vez mais: novas funções, atualizações a cada patch e novos jogos.', apoioDoarTit: 'Outras formas de doar', apoioDoarTxt: 'Também dá para mandar uma doação pelo <b>StreamLabs</b> ou pelo <b>PayPal</b>.', apoioSl: 'Mandar uma doação', apoioPpCopiado: 'E-mail copiado!', apoioPpDica: 'PayPal: clique para copiar o e-mail e envie pelo app ou site do PayPal (Enviar dinheiro).', redes: 'Redes Sociais:',
    lendo: 'Lendo o log do jogo', esperando: 'Esperando o jogo', nivel: 'nível',
    semLog: 'Log do jogo não encontrado', semLogDica: 'Abra Ajustes para escolher o Client.txt',
    campSub: 'O passo avança sozinho quando você entra na próxima área.', liga: 'Liga',
    areaAgora: 'Área agora', personagem: 'Personagem', tempoAto: 'Tempo do ato', corrida: 'Corrida',
    passoDe: (a, b) => `passo ${a} de ${b}`, chefe: 'Chefe', premio: 'Prêmio', depois: 'Depois',
    voltar: 'Voltar', avancar: 'Avançar passo', dicaPasso: 'Clique num passo da lista para marcar onde você está.',
    buildsComo: 'Como importar aqui: o recomendado é o arquivo de build do Mobalytics (no site, Download Build File, .zip ou .build), que traz as gemas de cada ato e a árvore de passivas. O código do Path of Building (PoB) é para o Drop Builder, que roda o motor do PoB; de lá, o botão Usar no HUD também traz a build para cá.',
    buildsSub: k => `As gemas da build aparecem no HUD conforme o nível do personagem (<kbd>${k}</kbd> troca entre as duas telas do HUD que você escolheu em Ajustes).`,
    semBuild: 'Nenhuma build ainda.', exemplo: 'exemplo', noHud: 'NO HUD', estaNoHud: 'Está no HUD', usarNoHud: 'Usar no HUD',
    verVideo: 'Ver o vídeo', pastaBuilds: 'Abrir pasta de builds', faixa: (a, b) => `Nível ${a}–${b}`, passivas: 'Passivas',
    logJogo: 'Log do jogo', naoEncontrado: 'Não encontrado', logSeguro: 'O app só lê este arquivo. Não mexe no jogo nem na memória dele.',
    procurar: 'Procurar sozinho', escolher: 'Escolher arquivo',
    hudTitulo: 'HUD por cima do jogo', tamAppTit: 'Tamanho do app', tamAppDica: 'Automático: o app ocupa a mesma proporção da tela em 1080p, 2K, 4K e ultrawide. Ou escolha um tamanho fixo (100% = o tamanho num monitor 1080p). Vale na hora para o app, o HUD e a barra no jogo; o Price Check e o Comparar item usam na próxima vez que abrirem.', tamAppAuto: 'Automático', tamAppAgora: n => `pela sua tela: ${n}%`, tamHud: 'Tamanho do HUD', tamHudDica: 'Muda tudo junto: texto, ícones e a caixa (o ↔ e o canto do HUD fazem o mesmo).', mostrarHud: 'Mostrar HUD', mostrarHudDica: 'Use o jogo em janela ou tela cheia sem bordas.',
    travar: 'Travar HUD', travarDica: 'Travado, o mouse passa através dele. Destravado, dá para arrastar.',
    hudPar: 'Telas do HUD', hudParDica: a => `O HUD alterna só entre as duas telas do par (${a} ou o botão Trocar tela do controle). O cronômetro fica fixo em cima das duas.`,
    par_atlas: 'Drop Atlas (mapas)', par_atlas_telas: 'Drop Atlas + Build · o mapa de agora, os últimos mapas e as médias', autoAtlas: 'HUD do Drop Atlas ao entrar no Atlas', autoAtlasDica: 'Quando você entra num mapa do Atlas, o HUD troca sozinho para o Drop Atlas (tempo do mapa, últimos mapas e médias).', par_iniciante: 'Iniciante', par_iniciante_telas: 'Campanha + Build · em cima: ⏱ Tempo deste mapa', par_correr: 'Correr nos mapas', par_correr_telas: 'Build + Corrida · em cima: 🏁 Corrida da campanha', opacidade: 'Opacidade do fundo',
    atalhos: 'Atalhos', aHud: 'Mostrar ou esconder o HUD', aPainel: 'Abrir ou esconder este painel', aAvancar: 'Avançar um passo',
    aVoltar: 'Voltar um passo', aModo: 'HUD: trocar de tela (entre as duas do par)',
    zerarTit: 'Corrida', zerarRot: 'Começar do zero', zerarDica: 'Volta ao Ato 1 e zera os tempos.', zerar: 'Zerar corrida',
    nvTit: 'Cloud gaming (Modo nuvem)', nvTag: 'Em teste', nvGuiaTit: 'Guia: como usar o DropQuest na nuvem',
    nvGuia: [
      ['Como funciona', ['Na nuvem o Path of Exile 2 roda no computador do serviço (GeForce Now, Boosteroid ou Shadow). No seu PC só existe a janela do app de streaming.', 'Por isso o DropQuest não consegue ler o log do jogo: ele não sabe sozinho em que área você está nem quando uma quest acabou.', 'Com o Modo nuvem ligado, a janela do serviço conta como o jogo aberto: a HUD aparece, os atalhos funcionam e o painel abre por cima.']],
      ['Antes de jogar', ['Ligue o Modo nuvem aqui em cima.', 'Abra o app do serviço e entre no Path of Exile 2.', 'Com dois monitores: deixe o jogo num e o painel do DropQuest no outro. Com um monitor: use o serviço em janela sem bordas para a HUD ficar por cima.', 'Confira os atalhos em Ajustes → Atalhos. Eles são lidos no seu PC, então funcionam mesmo com o jogo na nuvem.']],
      ['Durante a campanha', ['Escolha o ato e o passo em que você está pelas setas ◀ ▶ do guia.', 'A cada quest concluída, aperte Marcar quest concluída (Ctrl+F7) ou clique no passo.', 'O speedrun também funciona: o tempo só conta pelos seus atalhos, como no modo normal.', 'Builds, Drop Atlas, Drop Builder, Crafting, Economia e Top 5 mecânicas funcionam igual, porque usam a internet e não o jogo.']],
      ['Price check na nuvem', ['O price check aperta Ctrl+C no jogo e lê o item na área de transferência do seu PC.', 'Na nuvem o item é copiado no computador do serviço: ele só chega ao seu PC se o serviço sincronizar a área de transferência.', 'Teste rápido: no jogo, passe o mouse num item e aperte Ctrl+C. Depois cole (Ctrl+V) num bloco de notas do seu PC. Se o texto do item aparecer, o price check tem chance de funcionar; se não aparecer, ele não vai achar o item.', 'Sem o price check, os preços continuam na tela Economia: procure o item pelo nome.']],
      ['Se algo der errado', ['A HUD não aparece: confira se o Modo nuvem está ligado e se a janela do serviço está na frente.', 'Os atalhos não respondem: alguns serviços capturam o teclado em tela cheia; teste em modo janela.', 'Nada resolveu: desligue o Modo nuvem e conte pra gente qual serviço e qual problema.']]
    ],
    nvAviso: 'Função em teste: ainda não foi validada em todos os serviços (GeForce Now, Boosteroid, Shadow) nem em todas as configurações. Pode não reconhecer a janela do serviço, a HUD pode não ficar por cima do jogo e o Ctrl+C de itens pode não funcionar. Se algo der errado, desligue o Modo nuvem e conte pra gente o que aconteceu.', nvSub: 'Para quem joga o Path of Exile 2 pelo GeForce Now, Boosteroid ou Shadow no PC. Com dois monitores, deixe o jogo num e o painel do DropQuest no outro.',
    nvUsar: 'Usar Modo nuvem', nvDica: 'A janela do app de cloud gaming passa a contar como o jogo aberto: a HUD aparece e os atalhos funcionam.',
    nvComo: k => 'Na nuvem o jogo roda no computador do serviço, então o app não lê o log: as quests avançam pelo atalho Marcar quest concluída (' + k + ') ou pelas setas ◀ ▶. O Ctrl+C de itens depende de o serviço passar a área de transferência para o seu PC.',
    bkTit: 'Backup das suas informações', bkSub: 'Guarde numa pasta sua os ajustes, o controle, o speedrun, o progresso, as builds, o inventário do Crafting e o Drop Atlas. Se o app der problema ou você trocar de PC, é só carregar.',
    bkSalvar: 'Salvar backup', bkSalvarDica: 'Cria a pasta DropQuest-backup com a data dentro da pasta que você escolher.', bkSalvarBtn: 'Salvar backup',
    bkCarregar: 'Carregar backup', bkCarregarDica: 'Escolha uma pasta DropQuest-backup. O estado de agora fica guardado como reserva e o app reabre com as informações do backup.', bkCarregarBtn: 'Carregar backup',
    bkConf: 'Carregar um backup troca as suas informações de agora pelas do backup (as de agora ficam guardadas como reserva). O app vai reabrir. Continuar?',
    bkSalvo: p => 'Backup salvo em ' + p, bkCarregado: 'Backup carregado. Reabrindo o app…', bkNaoE: 'Essa pasta não é um backup do DropQuest (falta o arquivo backup.json).', bkErro: e => 'Não deu certo: ' + e,
    zerarConf: 'Zerar a corrida e voltar ao Ato 1?', fonte: 'Campanha', ggg: "Path of Exile é marca da Grinding Gear Games; este app não é afiliado à GGG. This product isn't affiliated with or endorsed by Grinding Gear Games in any way.",
    idioma: 'Idioma', hudEscolha: 'Escolha uma build no painel.', nv: 'Nv'
  },
  en: {
    abrirDb: 'Open in Drop Builder',
    seloVersaoDica: 'DropQuest Beta: the official launch will be DropQuest 2.0. Found a bug? Let Mano Imp know.', soTesteTag: 'TEST VERSION', soTeste: s => `DropQuest for ${s} is still being tested and may have bugs. The full version is the Windows one. Found a problem? Let Mano Imp know (GitHub Issues).`,
    navCampanha: 'Campaign', navBuilds: 'Imported builds', navCraft: 'Crafting', navMecanicas: 'Top 5 mechanics', navEconomia: 'Economy', navAjustes: 'Settings', navMapas: 'Drop Atlas',
    mdSub: 'Time of each Atlas map, counted from the log: starts when the map opens and ends when the next one starts. The clock stops in the hideout.',
    persNovo: 'New character · level 1',
    abrirBuilder: 'Open in Drop Builder', jogarBuilder: 'Send this build to Drop Builder', jogarBuilderDica: 'Opens this build in Drop Builder with Path of Building calculations (tree and gems of each phase)', jogarBuilderAbrindo: 'Building it…', jogarBuilderErro: 'Could not open in Drop Builder', abrirBuilderDica: 'This build came from Drop Builder: open it there again, with the Path of Building calculations.',
    vAtlas: 'Atlas tree', atlasSem: 'This build did not bring an Atlas tree. Import the Mobalytics file (Download Build File) again with the Atlas set up: it shows here.', carregandoAtlas: 'Loading the Atlas tree…',
    barraLugar: 'Bar position', barraLugarDica: 'Hold the bar’s DQ icon and drag it anywhere on the screen; the position is saved.', barraPadrao: 'Back next to the minimap',
    barraJogo: 'In-game bar', barraJogoDica: 'The DropQuest bar next to the minimap, with the functions of the game in front. Click to open the screens without leaving the game.', barraOp: 'Bar opacity',
    atlasModo: 'HUD in the Atlas', atlasModoDica: 'What the HUD shows in the endgame (Drop Atlas pair or while a map is running).', atlasModo_gemas: 'With gems', atlasModo_gemas_d: 'Map timer + build gems', atlasModo_cronometro: 'Timer only', atlasModo_cronometro_d: 'Just the map time, no build',
    tradOrigemJogo: 'official game texts', tradOrigemSite: 'downloaded from POE2WAY', tradSemJogo: 'The button updates from POE2WAY.', tradMudou: 'A game update came out: check the translations', tradRegra: 'Update after each game patch', tradEmDiaJogo: 'Already up to date: nothing changed in the game since the last check.',
    tradUltima: (d, n) => `Last update: ${d} (${n === 0 ? 'today' : n === 1 ? 'yesterday' : n + ' days ago'})`, tradNunca: 'Not updated from the site yet', tradVersao: v => `game data ${v}`, tradRecomenda: 'Recommended: update once a week', tradSemana: 'It has been a week: worth updating', tradEmDia: v => `Already up to date: the site still has game data ${v}, nothing to download.`, tradCredito: 'Translation: the game’s official texts (Grinding Gear Games), from the database of', tradTit: 'PT-BR translation', tradSub: 'The game’s official texts in Portuguese and English (items, modifiers, gems, passives and areas), from the POE2WAY database. Update after each game patch.', tradPt: 'Update translation', tradEn: 'Update EN-US translation', tradDica: 'The translation shipped with the app is in use.', tradBaixando: (a, b) => b === 3 ? `Checking translations... step ${a} of 3` : `Updating from POE2WAY... ${a} of ${b} item types`, tradPronta: (b, l) => `Translation updated: ${b} names and ${l} modifier lines.`, tradErro: e => `Could not update right now: ${e}`,
    mapClique: 'Check a gem by clicking its circle (on the HUD)', mapCliqueDica: 'Only on the Path of Exile 2 HUD (build gems). Besides keyboard and controller, click the circle next to a gem on the HUD to check it. Off, a click on the circle goes to the game.', mapTit: 'Mapping per game', mapDica: 'Each game has its own keyboard shortcuts and controller buttons. Pick the game to set up right below (Controller and Shortcuts).', mapJogo: 'Game you are setting up', mapJogoDica: 'The shortcuts and controller below become this game’s.', mapAberto: 'open', mapModo: 'Switching mapping', mapAuto: 'Automatic', mapManual: 'Manual', mapAutoDica: 'When the app recognises the open game’s executable, it loads that game’s mapping.', mapManualDica: 'The mapping of the game picked above is always used, so you can set it your way.', mapEmUso: j => `In use now: ${j}`, mdHudPos: 'In-game HUD:', mdHudMais: 'More HUD settings', mdSemMapasSessao: 'No maps in this session yet: open a map in the game’s Map Device and Drop Atlas starts counting by itself.', mdSessaoNova: 'New session started: the count and the averages start from zero. Earlier maps stay saved in the history.', mdSemHistorico: 'Nothing to clear: no map has been run yet.', mdApagado: 'Drop Atlas history cleared.', mdAgora: 'Current map', mdPausado: 'hideout · paused', mdEspera: 'Open a map in the game’s Map Device: the clock starts by itself.', mdNivel: n => `Level ${n}`, mdNumero: n => `map #${n} of the session`,
    mdPrimeiro: 'First map: it becomes the reference', mdRefAnterior: v => `Compared with the previous map · ${v}`, mdRefMedia: (n, v) => `Compared with the ${n}-map average · ${v}`,
    mdMedias: 'Session averages', mdMediaDe: n => `${n}-map average`, mdEmUso: 'current reference', mdFeita: 'done', mdFaltam: n => `${n} map${n === 1 ? '' : 's'} to go`,
    mdSessao: n => `Session maps · ${n}`, mdNovaSessao: 'New session', mdApagar: 'Clear history', mdApagarConf: 'Clear the whole Drop Atlas history?', mdMapa: 'Map', mdNivelCurto: 'Level', mdTempo: 'Time', mdComparado: 'Compared with', mdAnterior: 'previous', mdPrimeiroCurto: 'first',
    mdSemMapas: 'No finished maps in this session yet.', mdDica: 'Green = below the reference; red = above. Up to the 5th map it compares with the previous one; then with the 5, 10, 15 and 20-map averages (the 20 one stays fixed). New session restarts the count.',
    tmIniciar: 'Start from zero on this map', tmZerar: 'Reset (stays stopped until ▶)',
    tmMapa: 'This map time', tmMelhorMin: 'best', tmDesc: 'Counts on its own on each map and saves the time when you leave it (town does not count).',
    crDesc: m => `The whole campaign: records each act time. ▶ Start (${m}) does not advance the quest; ⚑ Mark quest done advances and records the step time. Keys and controller buttons in Settings.`,
    tmMelhor: 'Best', tmPrimeira: 'first time', tmParar: 'Stop and save this map time', tmTit: 'Times per map', tmApagar: 'Clear times', tmApagarConf: 'Clear all saved map times?', tmArea: 'Map', tmUltimo: 'Last', tmVezes: 'Runs',
    tmDica: 'Saved automatically when you leave a map (town and hideout do not count) and right away when you press ■. Green with + = on pace with your best time; red with − = above it.',
    vGemas: 'Gems', vArvore: 'Passive tree', aArvore: 'Build tree over the game', arvoreJogoBtn: 'Show over the game', arvoreJogoDica: 'Open the passive tree in game and press',
    apagarBuild: 'Delete build', apagarBuildDica: 'Remove this build from the app', apagarBuildConf: n => `Delete the build "${n}"? The file goes to the Windows Recycle Bin (you can restore it from there).`,
    apagarBuildConfApp: n => `Remove the build "${n}" from the list? It comes with the app and returns if you reinstall.`, apagarBuildOk: n => `Build "${n}" deleted.`,
    apoioNav: 'Worth a Coffee?', apoioSub: '(Support the Project)', apoioTit: 'Worth a Coffee?', apoioIntro: 'DropQuest is free and made with care by Mano Imp. If it helps you through the campaign, a coffee helps keep the project alive and full of new features.',
    apoioPixTit: 'Pix donation · Brazil only', apoioPixTxt: 'Open your bank app, choose <b>Pix › Scan QR Code</b> and point your phone camera at the code. Any amount makes a difference!', apoioPixObrig: 'Thank you so much for the support! 🙏',
    apoioOutraTit: 'Another way to help', apoioOutraTxt: 'If you enjoyed my work and want to help in another way, you can subscribe by clicking here on <b>YouTube</b> and follow on <b>Twitch</b>.',
    apoioYt: 'Subscribe on YouTube', apoioRetTit: 'Every bit of support goes back into DropQuest', apoioRetTxt: 'Any contribution, a one-time donation or monthly support, through any option below (Pix, StreamLabs, PayPal, YouTube membership or Twitch sub), is put back into the project and helps DropQuest keep growing: new features, updates every patch and new games.', apoioDoarTit: 'Other ways to donate', apoioDoarTxt: 'You can also send a donation through <b>StreamLabs</b> or <b>PayPal</b>.', apoioSl: 'Send a donation', apoioPpCopiado: 'Email copied!', apoioPpDica: 'PayPal: click to copy the email and send it from the PayPal app or site (Send money).', apoioTw: 'Follow on Twitch', redes: 'Social Media:',
    lendo: 'Reading the game log', esperando: 'Waiting for the game', nivel: 'level',
    semLog: 'Game log not found', semLogDica: 'Open Settings to pick Client.txt',
    campSub: 'The step moves on by itself when you enter the next area.', liga: 'League',
    areaAgora: 'Current area', personagem: 'Character', tempoAto: 'Act time', corrida: 'Run',
    passoDe: (a, b) => `step ${a} of ${b}`, chefe: 'Boss', premio: 'Reward', depois: 'Next',
    voltar: 'Back', avancar: 'Next step', dicaPasso: 'Click a step in the list to mark where you are.',
    buildsComo: 'How to import here: the recommended way is the Mobalytics build file (on the site, Download Build File, .zip or .build), which brings each act’s gems and the passive tree. A Path of Building (PoB) code goes to Drop Builder, which runs the PoB engine; from there, Use on HUD also brings the build here.',
    buildsSub: k => `The build's gems show on the HUD for your character level (<kbd>${k}</kbd> switches between the two HUD screens you picked in Settings).`,
    semBuild: 'No builds yet.', exemplo: 'example', noHud: 'ON HUD', estaNoHud: 'On the HUD', usarNoHud: 'Use on HUD',
    verVideo: 'Watch the video', pastaBuilds: 'Open builds folder', faixa: (a, b) => `Level ${a}–${b}`, passivas: 'Passives',
    logJogo: 'Game log', naoEncontrado: 'Not found', logSeguro: 'The app only reads this file. It never touches the game or its memory.',
    procurar: 'Find it for me', escolher: 'Choose file',
    hudTitulo: 'HUD over the game', tamAppTit: 'App size', tamAppDica: 'Automatic: the app takes the same share of the screen on 1080p, 2K, 4K and ultrawide. Or pick a fixed size (100% = the size on a 1080p monitor). Applies right away to the app, the HUD and the in-game bar; Price Check and Compare item use it the next time they open.', tamAppAuto: 'Automatic', tamAppAgora: n => `by your screen: ${n}%`, tamHud: 'HUD size', tamHudDica: 'Scales everything together: text, icons and the box (the HUD ↔ button and corner do the same).', mostrarHud: 'Show HUD', mostrarHudDica: 'Play in windowed or borderless fullscreen.',
    travar: 'Lock HUD', travarDica: 'Locked, the mouse goes through it. Unlocked, you can drag it.',
    hudPar: 'HUD screens', hudParDica: a => `The HUD switches only between the two screens of the pair (${a} or the controller Switch screen button). The timer stays fixed on top of both.`,
    par_atlas: 'Drop Atlas (maps)', par_atlas_telas: 'Drop Atlas + Build · current map, last maps and averages', autoAtlas: 'Drop Atlas HUD when entering the Atlas', autoAtlasDica: 'When you enter an Atlas map, the HUD switches by itself to Drop Atlas (map time, last maps and averages).', par_iniciante: 'Beginner', par_iniciante_telas: 'Campaign + Build · on top: ⏱ This map time', par_correr: 'Map running', par_correr_telas: 'Build + Run · on top: 🏁 Campaign run', opacidade: 'Background opacity',
    atalhos: 'Shortcuts', aHud: 'Show or hide the HUD', aPainel: 'Open or hide this panel', aAvancar: 'Next step',
    aVoltar: 'Previous step', aModo: 'HUD: switch screen (between the pair)',
    zerarTit: 'Run', zerarRot: 'Start over', zerarDica: 'Goes back to Act 1 and resets the timers.', zerar: 'Reset run',
    nvTit: 'Cloud gaming (Cloud mode)', nvTag: 'Testing', nvGuiaTit: 'Guide: how to use DropQuest in the cloud',
    nvGuia: [
      ['How it works', ['In the cloud, Path of Exile 2 runs on the service’s computer (GeForce Now, Boosteroid or Shadow). Your PC only has the streaming app window.', 'That is why DropQuest cannot read the game log: it cannot tell on its own which area you are in or when a quest is done.', 'With Cloud mode on, the service window counts as the open game: the HUD shows up, shortcuts work and the panel opens on top.']],
      ['Before playing', ['Turn on Cloud mode above.', 'Open the service app and launch Path of Exile 2.', 'With two monitors: keep the game on one and the DropQuest panel on the other. With one monitor: use the service in borderless window so the HUD stays on top.', 'Check the shortcuts in Settings → Shortcuts. They are read on your PC, so they work even with the game in the cloud.']],
      ['During the campaign', ['Pick the act and step you are on with the guide’s ◀ ▶ arrows.', 'After each finished quest, press Mark quest done (Ctrl+F7) or click the step.', 'Speedrun works too: time only counts through your shortcuts, as in normal mode.', 'Builds, Drop Atlas, Drop Builder, Crafting, Economy and Top 5 mechanics work the same, since they use the internet, not the game.']],
      ['Price check in the cloud', ['Price check presses Ctrl+C in the game and reads the item from your PC’s clipboard.', 'In the cloud the item is copied on the service’s computer: it only reaches your PC if the service syncs the clipboard.', 'Quick test: in game, hover an item and press Ctrl+C. Then paste (Ctrl+V) into a notepad on your PC. If the item text shows up, price check may work; if not, it will not find the item.', 'Without price check, prices are still on the Economy screen: search the item by name.']],
      ['If something goes wrong', ['The HUD does not show: check that Cloud mode is on and the service window is in front.', 'Shortcuts do not respond: some services capture the keyboard in fullscreen; try window mode.', 'Nothing helped: turn Cloud mode off and tell us which service and which problem.']]
    ],
    nvAviso: 'Feature in testing: it has not been validated on every service (GeForce Now, Boosteroid, Shadow) or every setup yet. It may not recognise the service window, the HUD may not stay over the game and Ctrl+C on items may not work. If something goes wrong, turn Cloud mode off and let us know what happened.', nvSub: 'For playing Path of Exile 2 through GeForce Now, Boosteroid or Shadow on PC. With two monitors, keep the game on one and the DropQuest panel on the other.',
    nvUsar: 'Use Cloud mode', nvDica: 'The cloud gaming app window counts as the open game: the HUD shows up and shortcuts work.',
    nvComo: k => 'In the cloud the game runs on the service’s computer, so the app cannot read the log: quests move on with the Mark quest done shortcut (' + k + ') or the ◀ ▶ arrows. Ctrl+C on items depends on the service passing the clipboard to your PC.',
    bkTit: 'Backup of your information', bkSub: 'Save your settings, controller, speedrun, progress, builds, Crafting inventory and Drop Atlas to a folder of your own. If the app breaks or you switch PCs, just load it.',
    bkSalvar: 'Save backup', bkSalvarDica: 'Creates a dated DropQuest-backup folder inside the folder you choose.', bkSalvarBtn: 'Save backup',
    bkCarregar: 'Load backup', bkCarregarDica: 'Pick a DropQuest-backup folder. Your current state is kept as a spare and the app reopens with the backup.', bkCarregarBtn: 'Load backup',
    bkConf: 'Loading a backup replaces your current information with the backup (the current one is kept as a spare). The app will reopen. Continue?',
    bkSalvo: p => 'Backup saved to ' + p, bkCarregado: 'Backup loaded. Reopening the app…', bkNaoE: 'This folder is not a DropQuest backup (backup.json is missing).', bkErro: e => 'It did not work: ' + e,
    zerarConf: 'Reset the run and go back to Act 1?', fonte: 'Campaign', ggg: "Path of Exile is a trademark of Grinding Gear Games. This product isn't affiliated with or endorsed by Grinding Gear Games in any way.",
    idioma: 'Language', hudEscolha: 'Pick a build in the panel.', nv: 'Lv'
  }
};
Object.assign(TEXTOS.pt, {
  escSegurar: 'Segure ESC no jogo', escDica: 'Abre o DropQuest por cima do jogo, sem pausar. Um toque rápido no ESC continua indo para o jogo; clicar de volta no jogo esconde o painel.',
  emBreve: 'Em breve', emBreveRot: 'Diablo IV · próximo jogo do DropQuest', emBreveTit: 'EM', emBreveBloco: 'BREVE...', emBreveTxt: 'O DropQuest vai ganhar guia de campanha, builds importadas e temporadas do Diablo IV. Fica de olho: quando sair, o botão Atualizar avisa.', voltarPoe: 'Voltar para o Path of Exile 2',
  seloTxt: 'Identidade visual · patrimônio do Mano Imp', sobreTit: 'Sobre o DropQuest', sobreTxt: 'O DropQuest é desenvolvido pelo Mano Imp. O código é aberto (licença GPL-3.0), mas o nome DropQuest, a marca e o símbolo de membros do Mano Imp, o ícone, a paleta, as telas e todo o visual do app são patrimônio do Mano Imp e não estão liberados para cópia.', oficialSim: 'Versão oficial do Mano Imp', oficialNao: 'Versão não oficial. Baixe a oficial em', oficialDev: 'Modo de desenvolvimento', repoOficial: 'Repositório oficial',
  srTit: 'Temporizador speedrun', srUsar: 'Ligar o temporizador', srDica: 'Opcional: só conta com ele ligado. ▶ Iniciar começa a corrida no passo em que você está, sem avançar a quest; ❚❚ Pausar pausa e continua; ■ Parar congela o tempo; ↺ Resetar volta a 0:00. ⚑ Marcar quest concluída avança a quest e, com a corrida rodando, grava o tempo do passo; quando o app lê no jogo que você foi para a próxima área, isso acontece sozinho. Cada ação tem tecla e botão do controle (Atalhos e Controle, abaixo). As setas de voltar e avançar só corrigem o passo, sem marcar. Abaixo da referência fica verde; acima, vermelho. Só fica guardado o seu melhor tempo.', srRef: 'Tempo de referência', srSemRef: 'Ainda não tem: a primeira campanha completa vira a referência.', srApagar: 'Apagar referência', srEncerrar: 'Encerrar corrida agora', srEncerrarDica: 'Apaga a corrida atual. Só vira referência se você estiver no fim da campanha.', srUltima: 'Última corrida', srRecorde: 'Novo recorde!', srParciais: 'Tempos por ato', srAto: 'Ato', srTempo: 'Tempo', srDif: 'Diferença', srConfApagar: 'Apagar o tempo de referência?', srConfEncerrar: 'Encerrar e apagar a corrida atual?',
  soJogo: 'Só dentro do jogo', soJogoDica: 'O HUD e os atalhos só funcionam com o jogo na frente. Ao trocar de programa, o DropQuest some; ao voltar para o jogo, ele volta.',
  appBtn: 'Atualizar', appVersao: v => `Versão ${v} · Beta`, appSem: 'Você está na versão mais nova.', appVerif: 'Procurando atualização…', appDisp: v => `Nova versão ${v} disponível.`, appBaixando: p => `Baixando… ${p}%`, appInst: 'Instalando e reabrindo…', appErro: 'Não deu para baixar. Tente de novo.', appDev: 'Modo de desenvolvimento: sem atualização.', appAviso: v => `Tem atualização: versão ${v}. Clique em Atualizar, no menu ao lado.`,
  cAutoBtn: 'Mapeamento automático', cAutoTit: 'Mapeamento automático (como o Definir layout da Steam)', cAutoAperte: 'Aperte o botão aceso:', cAutoAceso: 'O botão que está aceso em vermelho no desenho é o que o app está esperando. Se o seu controle não tem esse botão, clique em Pular.', cPular: 'Pular', cAutoDica: 'Mapeamento automático: o app acende um botão de cada vez no desenho e você aperta o mesmo no controle, igual ao Definir layout da Steam. Serve para qualquer controle, principalmente os fora do padrão.', cAutoPronto: m => `Pronto! Botões identificados. Teste agora: segure ${m} e aperte → para avançar a quest.`, cForaPadrao: 'Este controle não usa o mapeamento padrão do Windows (comum em 8BitDo no modo DirectInput e controles genéricos). Clique em Mapeamento automático para identificar os botões dele.', cForaPadraoCurto: 'fora do padrão',
  cMarcar: 'Marcar quest concluída', cArvore: 'Árvore da build no jogo', cGemas: 'Gemas da build no HUD', cGemaProx: 'Marcar próxima gema', cGemaDesf: 'Desmarcar última gema',
  bConf: 'Configurações da build', bConfDica: 'O que o HUD e a árvore por cima do jogo mostram. Automático: as gemas e as passivas do ato em que você está (Ato 1 ao Ato 6). Ou escolha uma fase do arquivo da build.', bFaseAuto: 'Campanha (automático pelo ato)', bSemEndgame: 'Este arquivo não traz fases de endgame (Early, Mid, Endgame). Importe o .zip completo do Mobalytics para ter elas.', bLimparGemas: 'Desmarcar todas as gemas pegas', bLimparConf: 'Desmarcar todas as gemas pegas desta build?', pego: 'pego', cCorIniciar: 'Corrida: iniciar / continuar', cCorPausar: 'Corrida: pausar / continuar', cCorParar: 'Corrida: parar', cCorResetar: 'Corrida: resetar', cMapIniciar: 'Tempo deste mapa: iniciar / continuar', cMapPausar: 'Tempo deste mapa: pausar / continuar', cMapParar: 'Tempo deste mapa: parar e gravar', cMapZerar: 'Tempo deste mapa: zerar', cModCurto: 'modificador', cgBotoes: 'Botões', cgDirecional: 'Direcional', cgOmbros: 'Ombros e gatilhos', cgCentro: 'Botões do centro', cgAnalogicos: 'Analógicos (clique)', cEmUso: 'Em uso', cUsarEste: 'Usar este', cConectados: 'Controles conectados', cRefresh: 'Atualizar', cRefreshDica: 'Procura de novo o controle que você está usando, sem fechar o app (ligou outro controle, trocou para Bluetooth ou ele dormiu)', cConexoes: 'Cabo, receptor sem fio ou Bluetooth: tanto faz. O controle em uso fica aceso. Trocou ou religou o controle? Clique em Atualizar e aperte qualquer botão.', cNada: 'Nenhum', cSemMod: 'Nenhum botão está como "Botão de segurar (modificador)". Escolha um: as ações só funcionam segurando ele.', cComandos: 'Comandos de cada botão', cComandosDica: 'Igual à configuração de controle da Steam: escolha o que cada botão faz. Clique num botão do desenho para achar ele aqui. Cada ação fica num botão só; dá para mudar quando quiser. Dica: em "Árvore da build no jogo" e "Gemas da build no HUD", use o mesmo botão que abre a árvore e as gemas no jogo. "Marcar próxima gema" marca a gema que você acabou de pegar, na ordem da build (o HUD mostra qual é a PRÓXIMA).', cPadraoConf: 'Voltar os botões e o layout do controle para o padrão?',
  aPrecoItem: 'Price check: preço do item embaixo do mouse', cPrecoItem: 'Price check do item', aCompararItem: 'Comparar item: melhor ou pior que o equipado (build do Drop Builder)', cCompararItem: 'Comparar item com o equipado', pcBuscar: 'Buscar preço (afixos marcados)', pcTrade: 'Abrir no trade oficial', pcEconomia: 'Ver o item na Economia', pcFechar: 'Fechar a janelinha do price check',
  mapCatTit: 'Mapeamentos', mapCatDica: 'Todas as teclas e botões do DropQuest, separados por uso. Cada tecla ou botão faz uma coisa só: se você colocar num lugar novo, ele sai do antigo e o app avisa.',
  uiControle: 'UI Controle (Aplicativo e Price Check)', uiTeclado: 'UI Mapeamento Teclado & Mouse', uiPc: 'UI Mapeamento Price Check',
  abaApp: 'Aplicativo', abaPc: 'Price Check', ctlAbaDica: 'Escolha a telinha: os comandos do aplicativo ou os do price check. Os dois usam o mesmo controle.',
  usadoEm: (aba, n) => `${aba}: ${n}`, movidoTecla: (tec, de, para) => `${tec} saiu de "${de}" e agora é "${para}".`, movidoBotao: (b, de, para) => `O botão ${b} saiu de "${de}" e agora é "${para}".`, movidoAcao: (a, de, para) => `"${a}" saiu do botão ${de} e foi para o ${para}.`,
  pcTeclasDica: 'O atalho do price check vale com o jogo na frente. Os outros valem com a janelinha do price check aberta.', pcEsc: 'Fechar a janelinha (fixo)', pcMouseTit: 'Mouse no price check',
  ctTit: 'Conta do trade', ctDica: 'Com a conta conectada, cada anúncio de compra instantânea do Price check ganha a casinha "Ir ao hideout": o app pede a viagem pelo trade oficial e mostra onde o item está no baú do vendedor.',
  ctEntrar: 'Entrar com a conta do Path of Exile', ctEntrarDica: 'Abre a página OFICIAL de login (pathofexile.com) numa janela do app. O DropQuest nunca lê nem guarda a sua senha: a sessão fica guardada só neste PC, separada do resto do app.',
  ctAberta: 'Faça o login na janela que abriu. Ela fecha sozinha quando você entrar.', ctConectado: n => n ? `Conectado como ${n}` : 'Conectado', ctConectadoDica: 'Sessão guardada neste PC. A viagem ao hideout só acontece quando você clica na casinha.',
  ctDesconectado: 'Não conectado', ctSair: 'Sair da conta', ctSairConf: 'Sair da conta do Path of Exile neste app? A sessão guardada é apagada.', ctConferindo: 'Conferindo…',
  pcMouse1: 'Clique num afixo: marca ou desmarca para a busca', pcMouse2: 'Clique fora da janelinha (no jogo): fecha', mouseTit: 'Mouse',
  mouseDica: 'Botões laterais do mouse não entram: o DropQuest não lê o mouse fora das janelas dele, para nunca mexer no jogo.',
  aMarcar: 'Marcar quest concluída', teclasDica: 'Escolha as teclas do seu jeito: clique em Alterar e aperte a combinação. Use Ctrl, Alt ou Shift junto (ou uma tecla F) para não atrapalhar o jogo. Os atalhos só valem com o jogo na frente.', teclaAperte: 'Aperte as teclas…', teclaAlterar: 'Alterar', teclasPadrao: 'Restaurar teclas padrão', teclaErro_sozinha: 'Use Ctrl, Alt ou Shift junto, ou uma tecla F.', teclaErro_repetida: 'Essa combinação já está em outra ação.', teclaErro_invalida: 'Essa combinação não pode ser usada.',
  importarBuild: 'Importar build', importOk: (n, a) => `Build importada: ${n} (${a}).`, importErro: e => `Não deu para importar: ${e}`, gemasPorAto: a => `Gemas por ato · você está no ${a}`, gemasDica: 'Clique numa gema para ver as suportes daquele ato. Importe o arquivo do botão "Download Build File" do Mobalytics (.zip) ou arquivos .build. Ícones: poe2db.tw',
  crTit: 'Cronômetros de treino', crAdicionar: 'Adicionar', crCorrida: '🏁 Corrida da campanha (speedrun)', crComecar: 'Iniciar a corrida (não avança a quest)', crParar: 'Parar a corrida (congela o tempo)', crParado: 'parada', crPausar: 'Pausar', crContinuar: 'Continuar', crResetar: 'Resetar (zerar)', crDeletar: 'Deletar', crEsperando: 'aperte Iniciar', crVazio: 'Nenhum cronômetro. Clique em Adicionar para treinar um trecho.', crDica: 'Para treinar: crie quantos quiser, pause, continue, resete ou apague. Tudo zera sempre que o app abre ou atualiza.',
  progresso: 'Progresso', srDesligado: 'Desligado (Ajustes)', marcarQuest: '⚑ Marcar concluída', iniciarCorrida: '⚑ Iniciar corrida',
  orientTit: 'Antes de começar: deixe os comandos do seu jeito', orientTitCtl: n => `Controle detectado: ${n}`, orientCtl: 'Antes de começar, vá em Ajustes → Controle e escolha o que cada botão faz, do jeito mais confortável para você (ou use o Mapeamento automático). As teclas do teclado também podem ser trocadas em Ajustes → Atalhos. Dá para atualizar os comandos quando quiser.', orientTec: 'As teclas de atalho podem ser trocadas em Ajustes → Atalhos, e quem joga no controle escolhe o que cada botão faz em Ajustes → Controle. Dá para atualizar os comandos quando quiser.', orientAjustar: 'Ajustar agora', orientDepois: 'Agora não',
  cPainel: 'Abrir ou fechar o painel do app', cModificador: 'Botão de segurar (modificador)', cCancelar: 'Cancelar', cPadrao: 'Restaurar padrão', cCalibrar: 'Calibrar (solte o controle)', cSteam: 'Abrir configurações da Steam', cSteamDica: 'A calibragem completa dos analógicos e do giroscópio é a da própria Steam: no Big Picture, engrenagem → Controle → Calibrar. Se o controle mexer o mouse ou apertar teclas fora dos jogos, desligue em Steam → Configurações → Controle → Configuração da área de trabalho.', cTit: 'Controle', cUsar: 'Usar o controle', cUsarDica: 'O app só lê os botões; nada é enviado ao jogo. Funciona com o jogo em primeiro plano.', cConectado: 'Controle conectado', cNenhum: 'Nenhum controle encontrado', cNenhumDica: 'Ligue o controle e aperte qualquer botão.', cAuto: 'Automático', cSegure: 'Segure', cAvancar: 'Avançar um passo', cVoltar: 'Voltar um passo', cHud: 'Mostrar ou esconder o HUD', cPosProx: 'Próxima posição do HUD', cPosAnt: 'Posição anterior do HUD', cModo: 'Trocar tela do HUD', cDica: 'Teste aqui: o botão que você aperta acende em branco no desenho, no lugar certo do seu controle.',
  posTit: 'Posição do HUD', posDica: 'Esquerda e direita ficam longe do minimapa e das missões do jogo; no meio, o HUD fica embaixo, no centro da tela. Arrastando o HUD (com o PIN solto), ele fica onde você soltar.', pos_esquerda: 'Esquerda', pos_meio: 'Meio', pos_direita: 'Direita', aPosicao: 'Trocar a posição do HUD', manual: 'Você arrastou o HUD; escolha uma posição para voltar ao lugar padrão.',
  mapa: 'Mapa da área', dicas: 'Dicas', fracoA: 'Fraco a', forteEm: 'Forte contra', dano: 'Dano', monstros: 'Monstros da área', nivelArea: 'nível da área',
  resiste: 'resiste', fraco: 'fraco', semRes: 'sem resistência', unico: 'único',
  el: { fogo: 'Fogo', gelo: 'Gelo', raio: 'Raio', caos: 'Caos', fisico: 'Físico' },
  dadosTit: 'Dados do jogo', ultima: 'Última atualização', nunca: 'Ainda não atualizado: usando os dados que vêm com o app.',
  atualizarBtn: 'Atualizar dados', atualizando: 'Atualizando…', autoAtual: 'Atualizar sozinho',
  autoAtualDica: 'Confere ao abrir o app: POE2WAY uma vez por dia, poe2db uma vez por semana.',
  fontesDados: 'Fontes: POE2WAY (passos, prêmios e dicas) e poe2db (áreas, monstros e chefes).',
  etapa_poe2way: 'Lendo o guia dos atos no POE2WAY', etapa_areas: 'Áreas e monstros no poe2db', etapa_chefes: 'Chefes no poe2db',
  pronto: 'Dados atualizados.', erroAtual: 'Não deu para atualizar. Os dados antigos continuam valendo.', falhas: n => `${n} páginas não vieram; o resto foi atualizado.`
});
Object.assign(TEXTOS.en, {
  escSegurar: 'Hold ESC in game', escDica: 'Opens DropQuest over the game without pausing. A quick ESC tap still goes to the game; clicking back into the game hides the panel.',
  emBreve: 'Coming soon', emBreveRot: 'Diablo IV · DropQuest\u2019s next game', emBreveTit: 'COMING', emBreveBloco: 'SOON...', emBreveTxt: 'DropQuest will get a campaign guide, imported builds and seasons for Diablo IV. Stay tuned: when it ships, the Update button lets you know.', voltarPoe: 'Back to Path of Exile 2',
  seloTxt: 'Visual identity · property of Mano Imp', sobreTit: 'About DropQuest', sobreTxt: 'DropQuest is developed by Mano Imp. The code is open (GPL-3.0 license), but the DropQuest name, the Mano Imp brand and members symbol, the icon, the palette, the screens and the whole look of the app belong to Mano Imp and are not free to copy.', oficialSim: 'Official Mano Imp build', oficialNao: 'Unofficial build. Get the official one at', oficialDev: 'Development mode', repoOficial: 'Official repository',
  srTit: 'Speedrun timer', srUsar: 'Turn the timer on', srDica: 'Optional: it only counts while on. ▶ Start begins the run at your current step without advancing the quest; ❚❚ Pause pauses and resumes; ■ Stop freezes the time; ↺ Reset goes back to 0:00. ⚑ Mark quest done advances the quest and, with the run going, records the step time; when the app reads in game that you moved to the next area, this happens on its own. Every action has a key and a controller button (Shortcuts and Controller, below). The back and forward arrows only fix the step, without marking. Below the reference is green; above, red. Only your best time is kept.', srRef: 'Reference time', srSemRef: 'None yet: your first full campaign becomes the reference.', srApagar: 'Erase reference', srEncerrar: 'End run now', srEncerrarDica: 'Erases the current run. It only becomes the reference if you are at the end of the campaign.', srUltima: 'Last run', srRecorde: 'New record!', srParciais: 'Times per act', srAto: 'Act', srTempo: 'Time', srDif: 'Difference', srConfApagar: 'Erase the reference time?', srConfEncerrar: 'End and erase the current run?',
  soJogo: 'Only inside the game', soJogoDica: 'The HUD and shortcuts only work with the game in front. Switch programs and DropQuest hides; go back to the game and it returns.',
  appBtn: 'Update', appVersao: v => `Version ${v} · Beta`, appSem: 'You have the latest version.', appVerif: 'Checking for updates…', appDisp: v => `New version ${v} available.`, appBaixando: p => `Downloading… ${p}%`, appInst: 'Installing and reopening…', appErro: 'Download failed. Try again.', appDev: 'Development mode: no updates.', appAviso: v => `Update available: version ${v}. Click Update in the side menu.`,
  cAutoBtn: 'Automatic mapping', cAutoTit: 'Automatic mapping (like Steam’s Define Layout)', cAutoAperte: 'Press the lit button:', cAutoAceso: 'The button lit in red on the drawing is the one the app is waiting for. If your controller does not have it, click Skip.', cPular: 'Skip', cAutoDica: 'Automatic mapping: the app lights one button at a time on the drawing and you press the same one on the controller, just like Steam’s Define Layout. Works for any controller, especially non-standard ones.', cAutoPronto: m => `Done! Buttons identified. Test it: hold ${m} and press → to go to the next quest.`, cForaPadrao: 'This controller does not use the standard Windows mapping (common on 8BitDo in DirectInput mode and generic pads). Click Automatic mapping to identify its buttons.', cForaPadraoCurto: 'non-standard',
  cMarcar: 'Mark quest done', cArvore: 'Build tree in game', cGemas: 'Build gems on HUD', cGemaProx: 'Check next gem', cGemaDesf: 'Uncheck last gem',
  bConf: 'Build settings', bConfDica: 'What the HUD and the tree over the game show. Automatic: the gems and passives of the act you are in (Act 1 to Act 6). Or pick a phase from the build file.', bFaseAuto: 'Campaign (automatic by act)', bSemEndgame: 'This file has no endgame phases (Early, Mid, Endgame). Import the full Mobalytics .zip to get them.', bLimparGemas: 'Uncheck all gems', bLimparConf: 'Uncheck all gems of this build?', pego: 'got it', cCorIniciar: 'Run: start / resume', cCorPausar: 'Run: pause / resume', cCorParar: 'Run: stop', cCorResetar: 'Run: reset', cMapIniciar: 'This map time: start / resume', cMapPausar: 'This map time: pause / resume', cMapParar: 'This map time: stop and save', cMapZerar: 'This map time: reset', cModCurto: 'modifier', cgBotoes: 'Buttons', cgDirecional: 'D-pad', cgOmbros: 'Bumpers and triggers', cgCentro: 'Center buttons', cgAnalogicos: 'Sticks (click)', cEmUso: 'In use', cUsarEste: 'Use this one', cConectados: 'Connected controllers', cRefresh: 'Refresh', cRefreshDica: 'Looks again for the controller you are using, without closing the app (new controller, switched to Bluetooth or it went to sleep)', cConexoes: 'Cable, wireless receiver or Bluetooth: any works. The controller in use is lit. Switched or turned the controller back on? Click Refresh and press any button.', cNada: 'None', cSemMod: 'No button is set as "Hold button (modifier)". Pick one: actions only work while holding it.', cComandos: 'What each button does', cComandosDica: 'Same as Steam’s controller configuration: choose what each button does. Click a button on the drawing to find it here. Each action lives on one button; change it whenever you want. Tip: for "Build tree in game" and "Build gems on HUD", use the same button that opens the tree and the gems in game. "Check next gem" checks the gem you just got, in build order (the HUD shows which one is NEXT).', cPadraoConf: 'Reset the buttons and the controller layout to default?',
  aPrecoItem: 'Price check: price of the item under the mouse', cPrecoItem: 'Price check the item', aCompararItem: 'Compare item: better or worse than what you wear (Drop Builder build)', cCompararItem: 'Compare item with equipped', pcBuscar: 'Check price (ticked affixes)', pcTrade: 'Open on the official trade site', pcEconomia: 'See the item in Economy', pcFechar: 'Close the price check window',
  mapCatTit: 'Mappings', mapCatDica: 'Every DropQuest key and button, split by use. Each key or button does one thing: put it somewhere new and it leaves the old place, and the app tells you.',
  uiControle: 'UI Controller (App and Price Check)', uiTeclado: 'UI Keyboard & Mouse Mapping', uiPc: 'UI Price Check Mapping',
  abaApp: 'App', abaPc: 'Price Check', ctlAbaDica: 'Pick the screen: the app commands or the price check ones. Both use the same controller.',
  usadoEm: (aba, n) => `${aba}: ${n}`, movidoTecla: (tec, de, para) => `${tec} left "${de}" and is now "${para}".`, movidoBotao: (b, de, para) => `Button ${b} left "${de}" and is now "${para}".`, movidoAcao: (a, de, para) => `"${a}" left button ${de} and moved to ${para}.`,
  pcTeclasDica: 'The price check hotkey works with the game in front. The others work while the price check window is open.', pcEsc: 'Close the window (fixed)', pcMouseTit: 'Mouse in the price check',
  ctTit: 'Trade account', ctDica: 'With your account connected, every instant buyout listing in the Price check gets the "Travel to hideout" house: the app asks the official trade site for the trip and shows where the item is in the seller\'s stash.',
  ctEntrar: 'Log in with your Path of Exile account', ctEntrarDica: 'Opens the OFFICIAL login page (pathofexile.com) in an app window. DropQuest never reads or stores your password: the session is kept only on this PC, apart from the rest of the app.',
  ctAberta: 'Log in on the window that opened. It closes by itself once you are in.', ctConectado: n => n ? `Connected as ${n}` : 'Connected', ctConectadoDica: 'Session kept on this PC. The trip to a hideout only happens when you click the house.',
  ctDesconectado: 'Not connected', ctSair: 'Log out', ctSairConf: 'Log out of your Path of Exile account in this app? The saved session is deleted.', ctConferindo: 'Checking…',
  pcMouse1: 'Click an affix: tick or untick it for the search', pcMouse2: 'Click outside the window (in the game): closes it', mouseTit: 'Mouse',
  mouseDica: 'Side mouse buttons are not used: DropQuest does not read the mouse outside its own windows, so it never touches the game.', aMarcar: 'Mark quest done', teclasDica: 'Pick your own keys: click Change and press the combination. Use Ctrl, Alt or Shift with it (or an F key) so it does not get in the way of the game. Shortcuts only work with the game in front.', teclaAperte: 'Press the keys…', teclaAlterar: 'Change', teclasPadrao: 'Restore default keys', teclaErro_sozinha: 'Use Ctrl, Alt or Shift with it, or an F key.', teclaErro_repetida: 'That combination is already used by another action.', teclaErro_invalida: 'That combination cannot be used.',
  importarBuild: 'Import build', importOk: (n, a) => `Build imported: ${n} (${a}).`, importErro: e => `Could not import: ${e}`, gemasPorAto: a => `Gems by act · you are in ${a}`, gemasDica: 'Click a gem to see its supports for that act. Import the Mobalytics "Download Build File" (.zip) or .build files. Icons: poe2db.tw',
  crTit: 'Training timers', crAdicionar: 'Add', crCorrida: '🏁 Campaign run (speedrun)', crComecar: 'Start the run (does not advance the quest)', crParar: 'Stop the run (freezes the time)', crParado: 'stopped', crPausar: 'Pause', crContinuar: 'Resume', crResetar: 'Reset (zero)', crDeletar: 'Delete', crEsperando: 'press Start', crVazio: 'No timers. Click Add to practice a section.', crDica: 'For practice: create as many as you want, pause, resume, reset or delete them. Everything resets whenever the app opens or updates.',
  progresso: 'Progress', srDesligado: 'Off (Settings)', marcarQuest: '⚑ Mark done', iniciarCorrida: '⚑ Start run',
  orientTit: 'Before you start: set the controls your way', orientTitCtl: n => `Controller detected: ${n}`, orientCtl: 'Before you start, go to Settings → Controller and choose what each button does, in the most comfortable way for you (or use Automatic mapping). Keyboard keys can also be changed in Settings → Shortcuts. You can update the controls any time.', orientTec: 'Shortcut keys can be changed in Settings → Shortcuts, and controller players choose what each button does in Settings → Controller. You can update the controls any time.', orientAjustar: 'Set it up now', orientDepois: 'Not now',
  cPainel: 'Open or close the app panel', cModificador: 'Hold button (modifier)', cCancelar: 'Cancel', cPadrao: 'Restore default', cCalibrar: 'Calibrate (let go of the controller)', cSteam: 'Open Steam settings', cSteamDica: 'Full stick and gyro calibration is Steam\u2019s own: in Big Picture, gear → Controller → Calibrate. If the controller moves the mouse or types outside games, turn off Steam → Settings → Controller → Desktop layout.', cTit: 'Controller', cUsar: 'Use the controller', cUsarDica: 'The app only reads the buttons; nothing is sent to the game. Works with the game in front.', cConectado: 'Controller connected', cNenhum: 'No controller found', cNenhumDica: 'Turn the controller on and press any button.', cAuto: 'Automatic', cSegure: 'Hold', cAvancar: 'Next step', cVoltar: 'Previous step', cHud: 'Show or hide the HUD', cPosProx: 'Next HUD position', cPosAnt: 'Previous HUD position', cModo: 'Switch HUD screen', cDica: 'Test it here: the button you press lights up white on the drawing, in the right place on your controller.',
  posTit: 'HUD position', posDica: 'Left and right stay away from the game minimap and quests; middle puts the HUD at the bottom center of the screen. Dragging the HUD (PIN off) keeps it where you drop it.', pos_esquerda: 'Left', pos_meio: 'Middle', pos_direita: 'Right', aPosicao: 'Change HUD position', manual: 'You dragged the HUD; pick a position to put it back in place.',
  mapa: 'Area map', dicas: 'Tips', fracoA: 'Weak to', forteEm: 'Strong against', dano: 'Damage', monstros: 'Monsters in the area', nivelArea: 'area level',
  resiste: 'resists', fraco: 'weak', semRes: 'no resistances', unico: 'unique',
  el: { fogo: 'Fire', gelo: 'Cold', raio: 'Lightning', caos: 'Chaos', fisico: 'Physical' },
  dadosTit: 'Game data', ultima: 'Last update', nunca: 'Not updated yet: using the data bundled with the app.',
  atualizarBtn: 'Update data', atualizando: 'Updating…', autoAtual: 'Update by itself',
  autoAtualDica: 'Checks when the app opens: POE2WAY once a day, poe2db once a week.',
  fontesDados: 'Sources: POE2WAY (steps, rewards and tips) and poe2db (areas, monsters and bosses).',
  etapa_poe2way: 'Reading the act guide on POE2WAY', etapa_areas: 'Areas and monsters on poe2db', etapa_chefes: 'Bosses on poe2db',
  pronto: 'Data updated.', erroAtual: 'Could not update. The old data is still in use.', falhas: n => `${n} pages did not come; the rest was updated.`
});
// speedrun: tempo e diferença (−0:42 verde / +1:10 vermelho)
window.tempoSR = ms => { if (ms == null) return '—'; const s = Math.floor(Math.abs(ms) / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
window.difSR = ms => ms == null ? '' : (ms < 0 ? '−' : '+') + window.tempoSR(ms);
// referência para comparar agora: o tempo acumulado do ato atual na corrida de referência
window.refAtual = E => { const r = E.cfg.speedrun && E.cfg.speedrun.ref; if (!r) return null; const id = E.atos[E.campanha.ato].id; return r.atos[id] ?? null; };
window.el = k => (TEXTOS[window.L] || TEXTOS.pt).el[k] || k;
// marcas do POE2WAY: {@red.X} / {#id.X} chefe, {@green.X} prêmio, {@purple.X} item, {@blue.X} caminho, {@yellow.X} próxima área
window.marcar = s => String(s ?? '')
  .replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  .replace(/\{([@#])([\w-]+)\.([^}]*)\}/g, (_, t, cor, txt) => `<span class="m-${t === '#' ? 'red' : cor}">${txt}</span>`);
// endereço do mapa: o processado pelo app (ícones do canal) ou, se ainda não houver, o original em tons neutros
// mapa no estilo só contorno (linha neon) quando já foi feito; senão, o mapa normal
// builds importadas por ato (campanha): ordem das abas, ato atual e lista de gemas com as suportes que abrem
window.ATOS_BUILD = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6'];   // sem Interlúdio: saiu do jogo
// abas da build: os atos na ordem da campanha e depois as variantes de endgame do arquivo (eg0 = Early, eg1 = Mid...)
window.variantesDe = b => [...window.ATOS_BUILD.filter(k => (b.atos || {})[k]), ...Object.keys(b.atos || {}).filter(k => /^eg\d+$/.test(k))];
window.rotAtoBuild = (k, b) => /^eg\d+$/.test(k) ? ((b && b.rotulos && b.rotulos[k]) || 'Endgame') : (window.L === 'en' ? 'Act ' : 'Ato ') + k.slice(1);
// a fase escolhida nas Configurações da build vale primeiro; no automático, o ato em que você está
window.atoBuildAtual = (E, b) => { const f = ((E.cfg || {}).buildFase || {})[b.id]; if (f && b.atos[f]) return f; const id = (E.atos[E.campanha.ato] || {}).id || 'a1', k = id; return b.atos[k] ? k : window.ATOS_BUILD.find(x => b.atos[x]) || window.variantesDe(b)[0]; };   // build só com fases: a primeira
// PT-BR: nome em português com o inglês entre parênteses ("Setas de Gelo Perpétuo (Permafrost Bolts)").
// EN: tudo em inglês, sem parênteses. Sem tradução, fica só o nome em inglês.
window.duplo = (en, pt, esc) => { const e = esc || (s => s), lj = LJ(); if (lj === 'en') return e(en); if (lj !== 'pt') pt = (window.ITENS_PT.bases || {})[en] || ''; if (!pt || pt === en) return e(en); return `${e(pt)} <span class="nome2">(${e(en)})</span>`; };
// itens em PT-BR: cada linha de modificador (do PoB, do jogo) e o nome da base; em inglês, como veio
window.ITENS_PT = { bases: {}, moldes: {} };
window.carregarItensPt = () => window.imp && window.imp.itensPt && window.imp.itensPt().then(d => { if (d) window.ITENS_PT = d; }).catch(() => {});
window.carregarItensPt();
window.trLinha = t => {
  if (LJ() === 'en' || !window.ItensPt) return t;
  const m = /^Bonded:s*(.*)$/.exec(t);   // modificador vinculado (runas/ídolos): "Bonded: ..." → "Vinculado: ..."
  return m ? 'Vinculado: ' + window.ItensPt.traduzir(m[1], window.ITENS_PT.moldes) : window.ItensPt.traduzir(t, window.ITENS_PT.moldes);
};
window.trBase = en => LJ() === 'en' ? en : (window.ITENS_PT.bases || {})[en] || '';
window.duploTxt = (en, pt) => { const lj = LJ(); if (lj === 'en') return en; if (lj !== 'pt') pt = (window.ITENS_PT.bases || {})[en] || ''; return !pt || pt === en ? en : `${pt} (${en})`; };
// classes no idioma do app (o .build traz o nome em inglês)
window.CLASSES_PT = { Warrior: 'Guerreiro', Sorceress: 'Feiticeira', Ranger: 'Caçadora', Huntress: 'Caçadora', Monk: 'Monge', Mercenary: 'Mercenário', Witch: 'Bruxa', Druid: 'Druida', Duelist: 'Duelista', Shadow: 'Sombra', Marauder: 'Bárbaro', Templar: 'Templário' };
window.classeTxt = c => window.duploTxt(c, window.CLASSES_PT[c]);
window.iconeGema = (E, ic) => ic ? E.pastaBuildsUrl + '/icones/' + ic.split('/').pop() + '.webp' : '';
// gemas da build com o check de cada uma (clicar marca que você pegou). Habilidade com tudo pego = PRONTO:
// o nome fica verde e as suportes se fecham (clicar na gema ainda abre).
window.listaGemas = (E, grupos, aberta, chave, bid) => {
  // a próxima gema que falta (o comando "Marcar a próxima gema" marca esta): destacada; se for suporte de um grupo fechado, o grupo avisa
  const todasPegas = new Set(((E.cfg || {}).gemasPegas || {})[bid] || []);
  // suporte marcada DENTRO da habilidade dela ("<habilidade>><suporte>"); a marcação antiga (só o id) vale onde a habilidade está marcada
  const chaveDe = (g, x) => x === g ? g.id : g.id + '>' + x.id;
  const tem = (g, x) => x === g ? todasPegas.has(g.id) : todasPegas.has(chaveDe(g, x)) || (todasPegas.has(x.id) && todasPegas.has(g.id));
  const proxO = bid ? grupos.flatMap(g => [g, ...g.suportes].map(x => ({ g, x }))).find(o => o.x.id && !tem(o.g, o.x)) : null;
  const prox = proxO ? chaveDe(proxO.g, proxO.x) : null;
  let proxFeita = false;
  const ehProx = (g, x) => { if (!proxFeita && prox && chaveDe(g, x) === prox) { proxFeita = true; return true; } return false; };
  const rotProx = `<span class="g-prox">${window.L === 'en' ? 'NEXT' : 'PRÓXIMA'}</span>`;
  return grupos.map((g, i) => {
  const pegas = todasPegas, n = g.suportes.length, esc2 = window.esc;
  // gema que faltou: a build mudou (outro planner ou atualizada) e esta gema é nova: slot vazio + X vermelho
  const base = bid && ((E.cfg || {}).gemasBase || {})[bid], baseS = base ? new Set(base) : null;
  const falta = x => !!baseS && !!x.id && !baseS.has(x.id) && !tem(g, x);
  const enF = window.L === 'en', tFalta = enF ? 'New gem in this build: get it and check it' : 'Gema nova nesta build: pegue e marque';
  const icone = (x, cls) => falta(x) ? `<span class="${cls} vazio" title="${tFalta}"></span>` : `<span class="${cls}">${x.icone ? `<img src="${esc2(window.iconeGema(E, x.icone))}" alt="">` : ''}</span>`;
  const xFalta = x => falta(x) ? `<span class="g-falta" title="${tFalta}">✕</span>` : '';
  const faltaNoGrupo = g.suportes.some(falta);
  const proxAqui = ehProx(g, g), proxNoGrupo = !proxAqui && !proxFeita && g.suportes.some(s => chaveDe(g, s) === prox);
  // no HUD, a bolinha só recebe clique com "Marcar gema clicando na bolinha" ligado (Ajustes → Mapeamento por jogo)
  const cliqueHud = document.body.dataset.papel !== 'hud' || ((E.cfg || {}).hud || {}).marcarClique !== false;
  // o check manda a chave da gema nesta habilidade; o da habilidade manda junto só as suportes DELA
  const ck = x => bid ? (cliqueHud ? `<button class="g-ck clicavel ${tem(g, x) ? 'ok' : ''}" data-ck="${esc2(chaveDe(g, x))}" data-bid="${esc2(bid)}"${x === g && g.suportes.length ? ` data-sups="${esc2(g.suportes.filter(s => s.id).map(s => chaveDe(g, s)).join(','))}"` : ''} title="${window.L === 'en' ? 'Got it' : 'Peguei'}">✓</button>` : `<span class="g-ck ${tem(g, x) ? 'ok' : ''}">✓</span>`) : '';
  const pronta = !!bid && tem(g, g) && g.suportes.every(s => tem(g, s));
  const ab = (aberta === 'todas' && !pronta) || aberta === i;
  // completa: só o check no ícone da habilidade (sem o selo PRONTO)
  return `<div class="gema ${ab ? 'aberta' : ''} ${pronta ? 'pronta' : ''} ${proxNoGrupo ? 'tem-prox' : ''} ${faltaNoGrupo ? 'tem-falta' : ''}"><div class="g-linha ${proxAqui ? 'prox' : ''}">${ck(g)}<button class="g-l" data-gema="${chave}:${i}">${icone(g, 'g-ic' + (pronta ? ' feito' : ''))}
    <span class="g-n">${window.duplo(g.nome, (E.ptGemas || {})[g.nome], esc2)}</span>${xFalta(g)}${proxAqui ? rotProx : ''}${n ? `<span class="g-q">${n} ${n === 1 ? (window.L === 'en' ? 'support' : 'suporte') : (window.L === 'en' ? 'supports' : 'suportes')}</span><span class="g-s">${ab ? '⌃' : '⌄'}</span>` : ''}</button></div>` +
    (ab && n ? `<ul class="g-sup">${g.suportes.map(s => { const px = ehProx(g, s); return `<li class="${tem(g, s) ? 'ok' : ''} ${px ? 'prox' : ''}">${ck(s)}${icone(s, 's-ic')}${window.duplo(s.nome, (E.ptGemas || {})[s.nome], esc2)}${xFalta(s)}${px ? rotProx : ''}</li>`; }).join('')}</ul>` : '') + '</div>';
  }).join('');
};
window.etapasP = p => window.L === 'en' ? (p.etapas_en || []) : (p.etapas || []);
window.notasP = p => window.L === 'en' ? (p.notas_en || []) : (p.notas || []);
// níveis do jogador, Glossário e rodapé "Pergunte ao Jarvimp"
Object.assign(TEXTOS.pt, {
  navGlossario: 'Glossário',
  rcLibera: 'No Iniciante, o simulador abre por aqui para você praticar.', inAprenderCraft: 'Aprender a craftar', navReceitas: 'Receitas de craft', rcSub: 'Aprenda o craft do básico ao avançado, passo a passo, com as mesmas regras do simulador. Marque cada passo e teste no Crafting antes de gastar no jogo.', rcFaixa_basico: 'Básico', rcFaixa_intermediario: 'Intermediário', rcFaixa_avancado: 'Avançado', rcPassos: n => `${n} passos`, rcCustoDica: 'Quanto custa em moedas: ◆ barato, ◆◆ médio, ◆◆◆ caro', rcPasso: (a, b) => `passo ${a} de ${b}`, rcPronto: 'pronto', rcMarcar: 'Marcar o passo como feito', rcOque: 'O que é?', rcTestar: 'Testar no simulador', rcZerar: 'Recomeçar a receita', rcQuando: 'Quando usar', rcDica: 'Dica', rcFala: 'Marque o passo quando fizer, e teste no simulador antes de gastar no jogo.', rcFalaPronto: 'Receita completa! Se o item ficou bom, vale ver o preço dele na Economia.',
  glosNome_receitas: 'Receitas de craft', glosFaz_receitas: 'O craft do básico ao avançado, passo a passo: do zero, Essência, trocar o ruim, Presságios, Fratura, Divina, Abismo e Vaal.',
  nivelSelo: n => `Modo ${n}`, nivelSeloDica: 'O nível do app: clique para trocar em Ajustes', menuAjuda: 'Ajuda',
  bvNivTit: 'Como você joga?', bvNivTxt: 'O DropQuest se ajusta a você. Escolha o que combina mais com você agora; dá para trocar quando quiser em Ajustes, sem perder nada.', bvNivDica: 'Na dúvida, comece pelo Iniciante: o Jarvimp avisa quando for hora de subir.',
  bvNiv_iniciante: 'Nunca joguei / estou começando', bvNiv_intermediario: 'Já zerei a campanha', bvNiv_avancado: 'Quero tudo',
  navBuilder: 'Drop Builder', avcRot: 'Acesso completo', avcTit: 'Modo Avançado', avcAtivado: 'ativado',
  avcTxt: 'Agora você tem acesso a tudo, na forma mais avançada do jogo: todas as telas sem cadeado, incluindo o Drop Builder. Nada mudou no que você já usa; o Meu farm, o Meu próximo passo e o Tenho uma dúvida saem do menu.',
  avcLiberado: 'Liberado agora · todas as telas', avcNovo: 'NOVO', avcPalavras: 'Pergunte ao Jarvimp · palavras de cada menu avançado', avcIr: 'Abrir o Drop Builder',
  avcQuieto: 'No Avançado o Jarvimp só fala quando você chama: pela lanterninha, pelo rodapé ou pelo Glossário.',
  avcFala1: 'Modo Avançado ativado! Agora você tem acesso a tudo, do jeito mais completo do jogo.',
  avcFala2: 'Ficou com dúvida num menu avançado? Clica numa palavra aqui do lado, ou me chama e fala a palavra-chave.',
  avcSemVocab: 'Ainda estou carregando as minhas palavras. Tenta de novo em um segundo.',
  navFarm: 'Meu farm',
  fmSub: 'O ciclo do farm numa tela: escolha a mecânica, monte a estratégia, rode mapas, veja o loot que checou e melhore a build.',
  fmAtiva: 'Estratégia ativa:', fmPasso: (a, b) => `passo ${a} de ${b}`, fmTrocar: 'Trocar', fmSemEst: 'Nenhuma estratégia ativa ainda.', fmEscolher: 'Escolher no Top 5',
  fmMedia5: 'Tempo médio · 5 mapas', fmFaltam: n => n ? `faltam ${n} mapas` : '', fmHoje: 'Mapas hoje · sessão', fmAtual: 'Mapa atual', fmSemMapa: 'abra um mapa no Map Device', fmChecados: 'Itens checados hoje',
  fmMontar: 'Montar a estratégia', fmCarregando: 'Carregando…', fmAbrirAtlas: 'Abrir o Atlas', fmTabuas: 'Tábuas e Pedras-guia', fmRegex: 'O que é regex?',
  fmTop: 'Vale farmar agora · Top 5', fmSemPrecos: 'Sem os preços do mercado agora; dá para escolher a mecânica mesmo assim.', fmAtivaTag: 'ativa', fmFarmar: 'Farmar esta', fmVerTop: 'Ver o Top 5 completo',
  fmLoot: 'Loot checado hoje · Ctrl+D', fmLootVazio: 'Nada checado hoje. Com o mouse num item no jogo, aperte Ctrl+D.', fmLootNota: 'Só o que passou pelo Price Check: não é o lucro do mapa.',
  fmBuild: 'Seu personagem · resumo do Drop Builder', fmDps: 'Dano por segundo', fmVida: 'Vida', fmEs: 'Escudo de Energia', fmBuildCalc: 'Calcule a build ativa uma vez para ver o resumo aqui.', fmBuildSem: 'Escolha uma build com código do PoB em Builds Importadas para ver o resumo aqui.',
  fmCalcular: 'Calcular a build ativa', fmRecalcular: 'Calcular de novo', fmCalculando: 'Calculando…', fmCalcErro: 'Não deu: tentar de novo', fmVerBuilds: 'Ver as builds',
  fmEtTxt0: 'Ciclo completo hoje! Continue rodando mapas e checando o loot.', fmEtTxt1: 'Escolha no Top 5 a mecânica que o mercado está pagando mais e clique em Farmar esta.', fmEtTxt2: 'Siga o passo a passo da estratégia e marque cada passo feito. A árvore do Atlas acelera o farm.',
  fmEtTxt3: 'Rode mapas: o Drop Atlas conta o tempo de cada um e a média aparece no passo 3.', fmEtTxt4: 'No jogo, passe o mouse num item e aperte Ctrl+D: o que você checar aparece no loot de hoje.', fmEtTxt5: 'Calcule a build ativa (botão no passo 5) para ver dano, vida e o que melhorar.', fmAgoraRot: 'Agora',
  fmCiclo: 'O ciclo do farm',fmEtapa1: 'Escolher', fmEtapa2: 'Montar', fmEtapa3: 'Rodar mapas', fmEtapa4: 'Loot', fmEtapa5: 'Melhorar', fmVerPassos: 'Ver o passo a passo',
  fmCriarEst: 'Criar estratégia', fmArvAtlas: 'Árvore do Atlas', fmArvSem: 'Nenhuma árvore do Atlas guardada ainda. Crie a sua no Drop Atlas: ela acelera este farm.',
  fmSemEstTxt: 'Escolha uma mecânica no Top 5 (Farmar esta) e o passo a passo aparece aqui. A árvore do Atlas você cria logo abaixo.', fmTudoFeito: 'Estratégia montada! Agora é rodar mapas.',
  fmRodar: 'Rodar mapas · tempos do Drop Atlas', fmVerTempos: 'Ver os tempos no Drop Atlas',
  fmJvEscolher: 'Escolhe uma mecânica aqui no Top 5 e clica em Farmar esta: eu monto o passo a passo do lado.', fmJvMontou: n => `Boa! Montei a estratégia de ${n}. Segue o passo a passo aqui do lado.`, fmJvPasso: 'Boa! Um passo a menos.',
  nvcRot: 'Campanha concluída', nvcTit: 'Modo Intermediário', nvcLiberado: 'liberado', nvcEntram: 'Entram no seu painel', nvcMuda: 'O que muda', nvcIr: 'Ir para o Meu farm', nvcFechar: 'Fechar',
  nvcFarm: 'O ciclo do farm numa tela', nvcAtlas: 'Estratégias, Tábuas e Pedras-guia', nvcCraft: 'Simule moedas sem gastar', nvcTop: 'O que vale farmar agora', nvcEco: 'A cotação das moedas', nvcPrecoT: 'Price Check com preço', nvcPreco: 'Ctrl+D mostra quanto vale',
  nvcM1: 'O Meu próximo passo sai do menu', nvcM2: 'A Campanha continua lá', nvcM3: 'Nada da sua build ou progresso muda',
  nvcTxt: 'Campanha zerada! Agora o jogo vira o Atlas, e o seu painel ganha as telas do farm: escolher a mecânica, montar a estratégia, rodar mapas e saber quanto vale o loot.',
  nvcPalavras: 'Pergunte ao Jarvimp · palavras de cada menu', nvcQuieto: 'Clique numa palavra e eu explico aqui no balão.',
  nvcFala1: 'Parabéns! Você zerou a campanha e subiu para o modo Intermediário!', nvcFala2: 'Agora começa o farm. Ficou com dúvida num menu novo? Clica numa palavra aqui do lado.',
  inOfertaRot: 'Jarvimp', inOfertaTit: 'Você chegou aos mapas!', inOfertaTxt: 'Hey, parece que a campanha acabou. Quer liberar o modo Intermediário, com o Meu farm, o Atlas, o Crafting e a Economia?', inOfertaSim: 'Liberar o Intermediário', inOfertaNao: 'Agora não',
  glosNome_farm: 'Meu farm', glosFaz_farm: 'A tela do modo Intermediário: Top 5, estratégia ativa passo a passo, tempos dos mapas, loot checado hoje e o resumo da build.',
  navInicio: 'Meu próximo passo', navDuvidas: 'Tenho uma dúvida',
  inSub: 'O que fazer agora, em frase simples. O passo muda sozinho pelo log do jogo, e o Jarvimp lembra do resto.', inAgora: 'agora',
  inAbaInicio: 'Início do jogo', inAbaFim: 'Fim de jogo', inAbaNovo: 'NOVO', inAbaCamp: (n, tt) => `campanha · ${n} de ${tt}`,
  fjRot: 'Endgame · primeiro contato', fjTit: 'Você terminou a campanha. E agora?', fjTxt: 'Agora o jogo vira o Atlas: você escolhe o caminho, abre mapas com Pedras-guia e fortalece o personagem aos poucos. São 12 passos curtos, no seu ritmo.',
  fjVideo: 'Assistir o guia do Mano Imp', fjVideoNota: 'abre o YouTube', fjProgRot: 'Seu começo no endgame', fjDeN: (n, tt) => `${n} de ${tt}`, fjPassos: 'passos',
  fjMapas: 'Mapas feitos', fjTier: 'Maior tier', fjMedia: 'Tempo médio', fjLog: 'o log confirma mapas e tempo', fjLogOk: 'o log confirmou',
  fjSt_feito: '✓ feito', fjSt_agora: 'agora', fjSt_afazer: 'a fazer', fjJaFiz: 'Já fiz', fjDesmarcar: 'Desmarcar', fjOque: 'O que é?', fjOqPerg: x => `O que é: ${x}?`,
  fjTop5: 'Ver o Top 5', fjLiberar: 'Liberar o Intermediário', fjMapasN: (n, tt) => `${n} de ${tt} mapas`, fjTierN: n => ` · tier ${n}`,
  fjRes: n => n > 1 ? `${n} resistências abaixo de 75%` : '1 resistência abaixo de 75%', fjLembretes: 'Lembretes do endgame', fjVerPasso9: 'Dá uma olhada no passo 9.',
  inAgoraRot: (r, n, tt) => `Agora · ${r} · passo ${n} de ${tt}`, inChefe: 'Chefe', inPremio: 'Prêmio', inMudaSozinho: 'O passo muda sozinho quando você entra na próxima área.',
  inJaFiz: 'Já fiz', inVerCampanha: 'Ver na Campanha', inTerminei: 'Terminei a campanha', inTermineiDica: 'Leva você para o modo Intermediário (dá para voltar em Ajustes)',inBuildRot: 'Sua build', inBuildTem: 'O HUD mostra as gemas certas para o seu nível.', inBuildSem: 'Você ainda não escolheu uma build. Com uma build, o HUD mostra a próxima gema para o seu nível.',
  inVerGemas: 'Ver as gemas', inEscolherBuild: 'Escolher uma build', inItemRot: 'Esse item presta?', inItem1: 'Passe o mouse em cima do item, no chão ou no baú.',
  inItem2: k => `Aperte ${k}.`, inItem3: 'Aparece o item traduzido e quanto ele vale.', inItemComparar: k => `Para saber se é melhor que o seu, use ${k} (precisa da sua build no Drop Builder).`,
  inLendo: 'lendo o log', inAntesSair: 'Antes de sair da cidade', inSemLista: 'Quando você voltar para a cidade, aparece aqui o que vale fazer antes de sair.',
  inConversar: 'Clique em mim para conversar', inTudoPronto: 'Tudo pronto! Agora sim, bora para a próxima área.', inUmMenos: 'Boa! Um a menos na lista.',
  dvSub: 'As perguntas que todo iniciante faz, por assunto. Clique numa pergunta para ver a resposta curta; o Jarvimp completa se você pedir.', dvMostra: 'Me mostra no app', dvPergunta: 'Perguntar ao Jarvimp',
  glosNome_inicio: 'Meu próximo passo', glosNome_duvidas: 'Tenho uma dúvida',
  glosFaz_inicio: 'A tela do modo Iniciante: o passo da campanha em frase simples, a build, como saber se um item presta e o Jarvimp com a lista da cidade.',
  glosFaz_duvidas: 'As perguntas que todo iniciante faz, separadas por assunto, com resposta curta e o Jarvimp para completar.',
  nivelTit: 'Nível do jogador', nivelDica: 'Escolha o quanto do app aparece. Trocar de nível não apaga nada: build, cronômetro, estratégias e progresso continuam iguais. As telas de outro nível ficam no menu com cadeado e podem ser liberadas uma a uma. ',
  nivelNome_iniciante: 'Iniciante', nivelNome_intermediario: 'Intermediário', nivelNome_avancado: 'Avançado',
  nivelDesc_iniciante: 'Para quem está começando: campanha, build e o Jarvimp do lado.', nivelDesc_intermediario: 'Já fechou a campanha: farm, Atlas, crafting e economia.', nivelDesc_avancado: 'O app completo, com todas as telas e atalhos.',
  nivelLiberadas: 'Telas liberadas à mão:', nivelTrancar: 'Trancar de novo', nivelTrancadaDica: 'Tela de outro nível: clique para o Jarvimp explicar e liberar',
  rpTit: 'Pergunte ao Jarvimp', rpSub: 'palavras desta tela', rpGlos: 'todas no Glossário',
  glosSub: 'Todas as palavras que o Jarvimp entende, separadas pela tela para onde cada uma leva. Clique numa palavra e ele explica; a tela só abre se você clicar em "Me leve lá".',
  glosPh: 'Digite uma palavra: regex, gema, atlas, preço…', glosTotal: (n, tl) => `${n} palavras · ${tl} telas`,
  glosNada: 'O Jarvimp ainda não conhece essa palavra.', glosIaTit: 'Guia (Jarvimp)', glosIaBt: 'Abrir Ajustes do Guia', glosErro: 'Não deu para carregar as palavras do Jarvimp agora.',
  glosIaTxt: 'O Jarvimp responde pelo próprio vocabulário, sem internet. Se quiser que ele responda qualquer pergunta, coloque a sua chave da API da OpenAI em Ajustes → Guia (Jarvimp). A chave fica guardada criptografada neste PC e só a pergunta vai para a OpenAI; o uso é cobrado na sua conta da OpenAI (à parte da assinatura do ChatGPT).',
  glosNome_campanha: 'Campanha', glosNome_builds: 'Builds Importadas', glosNome_mapas: 'Drop Atlas', glosNome_builder: 'Drop Builder', glosNome_craft: 'Crafting', glosNome_mecanicas: 'Top 5 mecânicas', glosNome_economia: 'Economia', glosNome_ajustes: 'Ajustes', glosNome_apoio: 'Vale um Café?', glosNome_topo: 'Topo do painel',
  glosFaz_campanha: 'O roteiro dos atos, passo a passo, que avança sozinho pelo log, com o mapa de cada área, os chefes e o cronômetro.',
  glosFaz_builds: 'As builds importadas do Mobalytics ou do PoB: gemas por ato, árvore de passivas, fase da build e o botão Usar no HUD.',
  glosFaz_mapas: 'O endgame: tempo de cada mapa, estratégias e passivas do Atlas, Tábuas, Pedras-guia com regex, Mestres do Atlas e Genesis Tree.',
  glosFaz_builder: 'O planejador com o motor do Path of Building: DPS, vida, defesas, árvore, itens e a árvore do Atlas da build.',
  glosFaz_craft: 'O simulador de crafting: teste currencies, essências, presságios e ossos do Abismo num item, sem gastar nada.',
  glosFaz_mecanicas: 'As mecânicas do endgame onde o mercado está pagando mais agora, com a tendência e o guia de farm.',
  glosFaz_economia: 'Os preços do câmbio do jogo, de hora em hora: moedas, fragmentos, essências, runas e únicos, com histórico.',
  glosFaz_ajustes: 'HUD, atalhos, controle, log do jogo, speedrun, atualização, segurança e o Guia (Jarvimp) com a chave da OpenAI.',
  glosFaz_apoio: 'Como apoiar o projeto.', glosFaz_topo: 'O seletor de idioma, no canto do painel.'
});
Object.assign(TEXTOS.en, {
  navGlossario: 'Glossary',
  rcLibera: 'In Beginner mode, the simulator opens from here so you can practise.', inAprenderCraft: 'Learn to craft', navReceitas: 'Craft recipes', rcSub: 'Learn crafting from basic to advanced, step by step, with the same rules as the simulator. Check each step and test it in Crafting before spending in game.', rcFaixa_basico: 'Basic', rcFaixa_intermediario: 'Intermediate', rcFaixa_avancado: 'Advanced', rcPassos: n => `${n} steps`, rcCustoDica: 'Currency cost: ◆ cheap, ◆◆ medium, ◆◆◆ expensive', rcPasso: (a, b) => `step ${a} of ${b}`, rcPronto: 'done', rcMarcar: 'Mark the step as done', rcOque: 'What is it?', rcTestar: 'Test in the simulator', rcZerar: 'Restart the recipe', rcQuando: 'When to use', rcDica: 'Tip', rcFala: 'Check each step when you do it, and test in the simulator before spending in game.', rcFalaPronto: 'Recipe complete! If the item turned out good, check its price in Economy.',
  glosNome_receitas: 'Craft recipes', glosFaz_receitas: 'Crafting from basic to advanced, step by step: from scratch, Essence, replace the bad one, Omens, Fracturing, Divine, Abyss and Vaal.',
  nivelSelo: n => `${n} mode`, nivelSeloDica: 'The app level: click to change it in Settings', menuAjuda: 'Help',
  bvNivTit: 'How do you play?', bvNivTxt: 'DropQuest adapts to you. Pick what fits you best right now; you can change it any time in Settings without losing anything.', bvNivDica: 'Not sure? Start with Beginner: Jarvimp lets you know when it is time to move up.',
  bvNiv_iniciante: 'Never played / just starting', bvNiv_intermediario: 'Campaign done', bvNiv_avancado: 'I want everything',
  navBuilder: 'Drop Builder', avcRot: 'Full access', avcTit: 'Advanced mode', avcAtivado: 'on',
  avcTxt: 'You now have access to everything, in the most advanced form: every screen without locks, including Drop Builder. Nothing you already use changed; My farm, My next step and Have a question leave the menu.',
  avcLiberado: 'Unlocked now · every screen', avcNovo: 'NEW', avcPalavras: 'Ask Jarvimp · words for each advanced menu', avcIr: 'Open Drop Builder',
  avcQuieto: 'In Advanced mode Jarvimp only talks when you call him: through the lantern, the footer or the Glossary.',
  avcFala1: 'Advanced mode on! You now have access to everything, in its most complete form.',
  avcFala2: 'Unsure about an advanced menu? Click a word right here, or call me and say the keyword.',
  avcSemVocab: 'Still loading my words. Try again in a second.',
  navFarm: 'My farm',
  fmSub: 'The farming loop on one screen: pick a mechanic, build the strategy, run maps, see the loot you checked and improve your build.',
  fmAtiva: 'Active strategy:', fmPasso: (a, b) => `step ${a} of ${b}`, fmTrocar: 'Change', fmSemEst: 'No active strategy yet.', fmEscolher: 'Pick in Top 5',
  fmMedia5: 'Average time · 5 maps', fmFaltam: n => n ? `${n} maps to go` : '', fmHoje: 'Maps today · session', fmAtual: 'Current map', fmSemMapa: 'open a map in the Map Device', fmChecados: 'Items checked today',
  fmMontar: 'Build the strategy', fmCarregando: 'Loading…', fmAbrirAtlas: 'Open the Atlas', fmTabuas: 'Tablets and Waystones', fmRegex: 'What is regex?',
  fmTop: 'Worth farming now · Top 5', fmSemPrecos: 'No market prices right now; you can still pick a mechanic.', fmAtivaTag: 'active', fmFarmar: 'Farm this', fmVerTop: 'See the full Top 5',
  fmLoot: 'Loot checked today · Ctrl+D', fmLootVazio: 'Nothing checked today. Hover an item in game and press Ctrl+D.', fmLootNota: 'Only what went through Price Check: not the map profit.',
  fmBuild: 'Your character · Drop Builder summary', fmDps: 'Damage per second', fmVida: 'Life', fmEs: 'Energy Shield', fmBuildCalc: 'Calculate the active build once to see the summary here.', fmBuildSem: 'Pick a build with a PoB code in Imported builds to see the summary here.',
  fmCalcular: 'Calculate active build', fmRecalcular: 'Calculate again', fmCalculando: 'Calculating…', fmCalcErro: 'Failed: try again', fmVerBuilds: 'See builds',
  fmEtTxt0: 'Loop done today! Keep running maps and checking your loot.', fmEtTxt1: 'Pick in Top 5 the mechanic the market pays the most for and click Farm this.', fmEtTxt2: 'Follow the strategy steps and check each one off. An Atlas tree speeds up the farm.',
  fmEtTxt3: 'Run maps: Drop Atlas times each one and the average shows up in step 3.', fmEtTxt4: 'In game, hover an item and press Ctrl+D: what you check shows up in today\'s loot.', fmEtTxt5: 'Calculate your active build (button in step 5) to see damage, life and what to improve.', fmAgoraRot: 'Now',
  fmCiclo: 'The farming loop',fmEtapa1: 'Pick', fmEtapa2: 'Set up', fmEtapa3: 'Run maps', fmEtapa4: 'Loot', fmEtapa5: 'Improve', fmVerPassos: 'See the steps',
  fmCriarEst: 'Create strategy', fmArvAtlas: 'Atlas tree', fmArvSem: 'No Atlas tree saved yet. Create yours in Drop Atlas: it speeds up this farm.',
  fmSemEstTxt: 'Pick a mechanic in Top 5 (Farm this) and the steps show up here. You create the Atlas tree right below.', fmTudoFeito: 'Strategy set up! Now just run maps.',
  fmRodar: 'Run maps · Drop Atlas times', fmVerTempos: 'See the times in Drop Atlas',
  fmJvEscolher: 'Pick a mechanic here in Top 5 and click Farm this: I set up the steps next to it.', fmJvMontou: n => `Nice! I set up your ${n} strategy. Follow the steps right here.`, fmJvPasso: 'Nice! One step down.',
  nvcRot: 'Campaign done', nvcTit: 'Intermediate mode', nvcLiberado: 'unlocked', nvcEntram: 'New in your panel', nvcMuda: 'What changes', nvcIr: 'Go to My farm', nvcFechar: 'Close',
  nvcFarm: 'The farming loop on one screen', nvcAtlas: 'Strategies, Tablets and Waystones', nvcCraft: 'Try currency for free', nvcTop: 'What is worth farming now', nvcEco: 'Currency prices', nvcPrecoT: 'Price Check with prices', nvcPreco: 'Ctrl+D shows what it is worth',
  nvcM1: 'My next step leaves the menu', nvcM2: 'Campaign stays there', nvcM3: 'Nothing in your build or progress changes',
  nvcTxt: 'Campaign cleared! Now the game becomes the Atlas, and your panel gets the farming screens: pick a mechanic, set up the strategy, run maps and see what your loot is worth.',
  nvcPalavras: 'Ask Jarvimp · words for each menu', nvcQuieto: 'Click a word and I explain it right here in the bubble.',
  nvcFala1: 'Congrats! You cleared the campaign and moved up to Intermediate mode!', nvcFala2: 'Now the farming starts. Stuck on a new menu? Click a word right here.',
  inOfertaRot: 'Jarvimp', inOfertaTit: 'You reached the maps!', inOfertaTxt: 'Hey, looks like the campaign is done. Want to unlock Intermediate mode, with My farm, the Atlas, Crafting and Economy?', inOfertaSim: 'Unlock Intermediate', inOfertaNao: 'Not now',
  glosNome_farm: 'My farm', glosFaz_farm: 'The Intermediate mode screen: Top 5, active strategy step by step, map times, loot checked today and the build summary.',
  navInicio: 'My next step', navDuvidas: 'Have a question',
  inSub: 'What to do now, in plain words. The step changes on its own from the game log, and Jarvimp reminds you of the rest.', inAgora: 'now',
  inAbaInicio: 'Early game', inAbaFim: 'Endgame', inAbaNovo: 'NEW', inAbaCamp: (n, tt) => `campaign · ${n} of ${tt}`,
  fjRot: 'Endgame · first contact', fjTit: 'You finished the campaign. Now what?', fjTxt: 'Now the game becomes the Atlas: you choose the path, open maps with Waystones and make your character stronger bit by bit. 12 short steps, at your own pace.',
  fjVideo: 'Watch Mano Imp\'s guide', fjVideoNota: 'opens YouTube', fjProgRot: 'Your endgame start', fjDeN: (n, tt) => `${n} of ${tt}`, fjPassos: 'steps',
  fjMapas: 'Maps done', fjTier: 'Highest tier', fjMedia: 'Average time', fjLog: 'the log confirms maps and time', fjLogOk: 'confirmed by the log',
  fjSt_feito: '✓ done', fjSt_agora: 'now', fjSt_afazer: 'to do', fjJaFiz: 'Done', fjDesmarcar: 'Undo', fjOque: 'What is it?', fjOqPerg: x => `What is: ${x}?`,
  fjTop5: 'See the Top 5', fjLiberar: 'Unlock Intermediate', fjMapasN: (n, tt) => `${n} of ${tt} maps`, fjTierN: n => ` · tier ${n}`,
  fjRes: n => n > 1 ? `${n} resistances below 75%` : '1 resistance below 75%', fjLembretes: 'Endgame reminders', fjVerPasso9: 'Have a look at step 9.',
  inAgoraRot: (r, n, tt) => `Now · ${r} · step ${n} of ${tt}`, inChefe: 'Boss', inPremio: 'Reward', inMudaSozinho: 'The step changes on its own when you enter the next area.',
  inJaFiz: 'Done', inVerCampanha: 'See in Campaign', inTerminei: 'I finished the campaign', inTermineiDica: 'Takes you to Intermediate mode (you can go back in Settings)',inBuildRot: 'Your build', inBuildTem: 'The HUD shows the right gems for your level.', inBuildSem: 'You have not picked a build yet. With one, the HUD shows the next gem for your level.',
  inVerGemas: 'See the gems', inEscolherBuild: 'Pick a build', inItemRot: 'Is this item any good?', inItem1: 'Hover the item, on the ground or in your stash.',
  inItem2: k => `Press ${k}.`, inItem3: 'You see the translated item and what it is worth.', inItemComparar: k => `To know if it beats yours, use ${k} (needs your build in Drop Builder).`,
  inLendo: 'reading the log', inAntesSair: 'Before leaving town', inSemLista: 'When you get back to town, this shows what is worth doing before you leave.',
  inConversar: 'Click me to chat', inTudoPronto: 'All set! Now off to the next area.', inUmMenos: 'Nice! One less on the list.',
  dvSub: 'The questions every beginner asks, by topic. Click a question for the short answer; Jarvimp adds more if you ask.', dvMostra: 'Show me in the app', dvPergunta: 'Ask Jarvimp',
  glosNome_inicio: 'My next step', glosNome_duvidas: 'Have a question',
  glosFaz_inicio: 'The Beginner mode screen: the campaign step in plain words, the build, how to tell if an item is good and Jarvimp with the town list.',
  glosFaz_duvidas: 'The questions every beginner asks, grouped by topic, with a short answer and Jarvimp to add more.',
  nivelTit: 'Player level', nivelDica: 'Choose how much of the app shows. Changing level erases nothing: build, timer, strategies and progress stay the same. Screens from another level stay in the menu with a lock and can be unlocked one by one. ',
  nivelNome_iniciante: 'Beginner', nivelNome_intermediario: 'Intermediate', nivelNome_avancado: 'Advanced',
  nivelDesc_iniciante: 'Just starting: campaign, build and Jarvimp by your side.', nivelDesc_intermediario: 'Campaign done: farming, Atlas, crafting and economy.', nivelDesc_avancado: 'The full app, with every screen and shortcut.',
  nivelLiberadas: 'Screens unlocked by hand:', nivelTrancar: 'Lock again', nivelTrancadaDica: 'Screen from another level: click and Jarvimp explains and unlocks it',
  rpTit: 'Ask Jarvimp', rpSub: 'words on this screen', rpGlos: 'all in the Glossary',
  glosSub: 'Every word Jarvimp understands, grouped by the screen each one leads to. Click a word and he explains; the screen only opens if you click "Take me there".',
  glosPh: 'Type a word: regex, gem, atlas, price…', glosTotal: (n, tl) => `${n} words · ${tl} screens`,
  glosNada: 'Jarvimp does not know that word yet.', glosIaTit: 'Guide (Jarvimp)', glosIaBt: 'Open Guide settings', glosErro: 'Could not load Jarvimp\'s words right now.',
  glosIaTxt: 'Jarvimp answers from his own vocabulary, offline. If you want him to answer anything, add your OpenAI API key in Settings → Guide (Jarvimp). The key is stored encrypted on this PC and only the question goes to OpenAI; usage is billed to your OpenAI account (separate from a ChatGPT subscription).',
  glosNome_campanha: 'Campaign', glosNome_builds: 'Imported builds', glosNome_mapas: 'Drop Atlas', glosNome_builder: 'Drop Builder', glosNome_craft: 'Crafting', glosNome_mecanicas: 'Top 5 mechanics', glosNome_economia: 'Economy', glosNome_ajustes: 'Settings', glosNome_apoio: 'Buy me a coffee', glosNome_topo: 'Top of the panel',
  glosFaz_campanha: 'The step-by-step route of the acts, moving on its own from the log, with each area map, the bosses and the timer.',
  glosFaz_builds: 'Builds imported from Mobalytics or PoB: gems per act, passive tree, build phase and the Use on HUD button.',
  glosFaz_mapas: 'The endgame: time of each map, Atlas strategies and passives, Tablets, Waystones with regex, Atlas masters and the Genesis Tree.',
  glosFaz_builder: 'The planner with the Path of Building engine: DPS, life, defences, tree, items and the build\'s Atlas tree.',
  glosFaz_craft: 'The crafting simulator: try currencies, essences, omens and Abyss bones on an item without spending anything.',
  glosFaz_mecanicas: 'The endgame mechanics the market is paying most for right now, with the trend and a farming guide.',
  glosFaz_economia: 'Game exchange prices, updated hourly: currency, fragments, essences, runes and uniques, with history.',
  glosFaz_ajustes: 'HUD, shortcuts, controller, game log, speedrun, updates, safety and the Guide (Jarvimp) with the OpenAI key.',
  glosFaz_apoio: 'How to support the project.', glosFaz_topo: 'The language picker, in the corner of the panel.'
});
window.t = (k, ...a) => { const v = (TEXTOS[window.L] || TEXTOS.pt)[k]; return typeof v === 'function' ? v(...a) : v ?? k; };
window.nomeP = p => window.L === 'en' ? p.en : p.pt;
window.outroP = p => { const o = window.L === 'en' ? p.pt : p.en; return o !== window.nomeP(p) ? o : ''; };
window.textoP = p => window.L === 'en' ? (p.texto_en || p.texto) : p.texto;
window.premioP = p => window.L === 'en' ? (p.premio_en ?? p.premio) : p.premio;
window.rotA = a => window.L === 'en' ? (a.rotulo_en || a.rotulo) : a.rotulo;
window.descS = s => window.L === 'en' ? (s.desc_en || s.desc) : s.desc;
// ícones oficiais dos prêmios (arte do Path of Exile 2 via poe2db), escolhidos pelo texto do prêmio
const PREMIOS = [
  { k: 'passiva', re: /ponto[s]? de (habilidade )?passiva|passive skill point/i, imp: true },
  { k: 'espirito', re: /esp[ií]rito|spirit/i, imp: true },
  { k: 'fogo', re: /resist[eê]ncia a fogo|fire resistance/i, imp: true },
  { k: 'gelo', re: /resist[eê]ncia a gelo|cold resistance/i, imp: true },
  { k: 'raio', re: /resist[eê]ncia a raio|lightning resistance/i, imp: true },
  { k: 'vida', re: /vida m[aá]xima|maximum life/i, imp: true, glifo: '♥' },
  { k: 'mana', re: /mana m[aá]xima|maximum mana|recupera[cç][aã]o.*frasco|flask.*recovery/i, imp: true, glifo: '◆' },
  { k: 'gema', re: /gema de habilidade|skill gem/i },
  { k: 'suporte', re: /gema de refor[cç]o|support gem/i },
  { k: 'runa', re: /runa|rune/i },
  { k: 'ascendencia', re: /barya|ascend/i }
];
window.premiosDe = txt => PREMIOS.filter(p => p.re.test(txt || ''));
window.premioImportante = txt => PREMIOS.some(p => p.imp && p.re.test(txt || ''));
window.iconesPremio = (txt, base) => window.premiosDe(txt).filter((p, n, a) => a.findIndex(x => x.k === p.k) === n).slice(0, 3)
  .map(p => p.glifo ? `<i class="ip ip-glifo">${p.glifo}</i>` : `<img class="ip" src="${base}assets/premios/${p.k}.webp" alt="">`).join('');
