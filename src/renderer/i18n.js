// Textos das telas em PT-BR e EN. O idioma fica salvo nos ajustes (cfg.idioma).
window.L = 'pt';
const TEXTOS = {
  pt: {
    navCampanha: 'Campanha', navBuilds: 'Builds do canal', navAjustes: 'Ajustes',
    tmIniciar: 'Começar do zero neste mapa', tmZerar: 'Zerar (fica parado até o ▶)',
    tmMapa: 'Tempo deste mapa', tmMelhorMin: 'melhor', tmDesc: 'Conta sozinho em cada mapa e grava o tempo quando você sai dele (cidade não conta).',
    crDesc: m => `A campanha inteira: grava o tempo de cada ato. ▶ Iniciar (${m}) não avança a quest; ⚑ Marcar quest concluída avança e grava o tempo do passo. Teclas e botões do controle em Ajustes.`,
    tmMelhor: 'Melhor', tmPrimeira: 'primeira vez', tmParar: 'Parar e gravar o tempo deste mapa', tmTit: 'Tempos por mapa', tmApagar: 'Apagar tempos', tmApagarConf: 'Apagar todos os tempos gravados dos mapas?', tmArea: 'Mapa', tmUltimo: 'Último', tmVezes: 'Vezes',
    tmDica: 'Grava sozinho quando você sai de um mapa (cidade e esconderijo não contam) e na hora quando você aperta ■. Verde com + = no ritmo do seu melhor tempo; vermelho com − = acima dele.',
    vGemas: 'Gemas', vArvore: 'Árvore de passivas', aArvore: 'Árvore da build por cima do jogo', arvoreJogoBtn: 'Mostrar por cima do jogo', arvoreJogoDica: 'Abra a árvore de passivas no jogo e aperte',
    apagarBuild: 'Deletar build', apagarBuildDica: 'Tirar esta build do app', apagarBuildConf: n => `Deletar a build "${n}"? O arquivo vai para a Lixeira do Windows (dá para recuperar de lá).`,
    apagarBuildConfApp: n => `Tirar a build "${n}" da lista? Ela vem com o app e volta se você reinstalar.`, apagarBuildOk: n => `Build "${n}" deletada.`,
    apoioNav: 'Me pague um Café', apoioSub: '(Apoie o Projeto)', apoioTit: 'Me pague um Café', apoioIntro: 'O DropQuest é gratuito e feito com carinho pelo Mano Imp. Se ele te ajuda na campanha, um cafezinho ajuda a manter o projeto vivo e cheio de novidades.',
    apoioPixTit: 'Doação por Pix', apoioPixTxt: 'Abra o app do seu banco, escolha <b>Pix › Ler QR Code</b> e aponte a câmera do celular para o código. Qualquer valor já faz diferença!', apoioPixObrig: 'Valeu demais pelo apoio! 🙏',
    apoioOutraTit: 'Outra forma de ajudar', apoioOutraTxt: 'Se você curtiu meu trabalho e quer me ajudar de outra forma, você pode se inscrever clicando aqui no <b>YouTube</b> e na <b>Twitch</b>, seguindo e se inscrevendo.',
    apoioYt: 'Inscrever-se no YouTube', apoioTw: 'Seguir na Twitch', redes: 'Redes Sociais:',
    lendo: 'Lendo o log do jogo', esperando: 'Esperando o jogo', nivel: 'nível',
    semLog: 'Log do jogo não encontrado', semLogDica: 'Abra Ajustes para escolher o Client.txt',
    campSub: 'O passo avança sozinho quando você entra na próxima área.', liga: 'Liga',
    areaAgora: 'Área agora', personagem: 'Personagem', tempoAto: 'Tempo do ato', corrida: 'Corrida',
    passoDe: (a, b) => `passo ${a} de ${b}`, chefe: 'Chefe', premio: 'Prêmio', depois: 'Depois',
    voltar: 'Voltar', avancar: 'Avançar passo', dicaPasso: 'Clique num passo da lista para marcar onde você está.',
    buildsSub: k => `As gemas da build aparecem no HUD conforme o nível do personagem (<kbd>${k}</kbd> troca o HUD entre campanha e build).`,
    semBuild: 'Nenhuma build ainda.', exemplo: 'exemplo', noHud: 'NO HUD', estaNoHud: 'Está no HUD', usarNoHud: 'Usar no HUD',
    verVideo: 'Ver o vídeo', pastaBuilds: 'Abrir pasta de builds', faixa: (a, b) => `Nível ${a}–${b}`, passivas: 'Passivas',
    logJogo: 'Log do jogo', naoEncontrado: 'Não encontrado', logSeguro: 'O app só lê este arquivo. Não mexe no jogo nem na memória dele.',
    procurar: 'Procurar sozinho', escolher: 'Escolher arquivo',
    hudTitulo: 'HUD por cima do jogo', mostrarHud: 'Mostrar HUD', mostrarHudDica: 'Use o jogo em janela ou tela cheia sem bordas.',
    travar: 'Travar HUD', travarDica: 'Travado, o mouse passa através dele. Destravado, dá para arrastar.',
    hudBuild: 'Mostrar build no HUD', hudBuildDica: 'Desligado, o HUD mostra a campanha.', hudModo: 'O que o HUD mostra', hudModoDica: 'Build + timer: as gemas com o tempo da campanha em cima. Só timer: só o tempo, com o tempo de cada ato registrado embaixo. Troca com',
    hudPar: 'Telas do HUD', hudParDica: a => `O HUD alterna só entre as duas telas do par (${a} ou o botão Trocar tela do controle). O cronômetro fica fixo em cima das duas.`,
    par_iniciante: 'Iniciante', par_iniciante_telas: 'Campanha + Build · em cima: ⏱ Tempo deste mapa', par_correr: 'Correr nos mapas', par_correr_telas: 'Build + Corrida · em cima: 🏁 Corrida da campanha', opacidade: 'Opacidade do fundo',
    atalhos: 'Atalhos', aHud: 'Mostrar ou esconder o HUD', aPainel: 'Abrir ou esconder este painel', aAvancar: 'Avançar um passo',
    aVoltar: 'Voltar um passo', aModo: 'HUD: trocar de tela (entre as duas do par)',
    zerarTit: 'Corrida', zerarRot: 'Começar do zero', zerarDica: 'Volta ao Ato 1 e zera os tempos.', zerar: 'Zerar corrida',
    zerarConf: 'Zerar a corrida e voltar ao Ato 1?', fonte: 'Campanha', ggg: "Path of Exile é marca da Grinding Gear Games; este app não é afiliado à GGG. This product isn't affiliated with or endorsed by Grinding Gear Games in any way.",
    idioma: 'Idioma', hudEscolha: 'Escolha uma build no painel.', nv: 'Nv'
  },
  en: {
    navCampanha: 'Campaign', navBuilds: 'Channel builds', navAjustes: 'Settings',
    tmIniciar: 'Start from zero on this map', tmZerar: 'Reset (stays stopped until ▶)',
    tmMapa: 'This map time', tmMelhorMin: 'best', tmDesc: 'Counts on its own on each map and saves the time when you leave it (town does not count).',
    crDesc: m => `The whole campaign: records each act time. ▶ Start (${m}) does not advance the quest; ⚑ Mark quest done advances and records the step time. Keys and controller buttons in Settings.`,
    tmMelhor: 'Best', tmPrimeira: 'first time', tmParar: 'Stop and save this map time', tmTit: 'Times per map', tmApagar: 'Clear times', tmApagarConf: 'Clear all saved map times?', tmArea: 'Map', tmUltimo: 'Last', tmVezes: 'Runs',
    tmDica: 'Saved automatically when you leave a map (town and hideout do not count) and right away when you press ■. Green with + = on pace with your best time; red with − = above it.',
    vGemas: 'Gems', vArvore: 'Passive tree', aArvore: 'Build tree over the game', arvoreJogoBtn: 'Show over the game', arvoreJogoDica: 'Open the passive tree in game and press',
    apagarBuild: 'Delete build', apagarBuildDica: 'Remove this build from the app', apagarBuildConf: n => `Delete the build "${n}"? The file goes to the Windows Recycle Bin (you can restore it from there).`,
    apagarBuildConfApp: n => `Remove the build "${n}" from the list? It comes with the app and returns if you reinstall.`, apagarBuildOk: n => `Build "${n}" deleted.`,
    apoioNav: 'Buy me a Coffee', apoioSub: '(Support the Project)', apoioTit: 'Buy me a Coffee', apoioIntro: 'DropQuest is free and made with care by Mano Imp. If it helps you through the campaign, a coffee helps keep the project alive and full of new features.',
    apoioPixTit: 'Donate with Pix (Brazil)', apoioPixTxt: 'Open your bank app, choose <b>Pix › Scan QR Code</b> and point your phone camera at the code. Any amount makes a difference!', apoioPixObrig: 'Thank you so much for the support! 🙏',
    apoioOutraTit: 'Another way to help', apoioOutraTxt: 'If you enjoyed my work and want to help in another way, you can subscribe by clicking here on <b>YouTube</b> and follow on <b>Twitch</b>.',
    apoioYt: 'Subscribe on YouTube', apoioTw: 'Follow on Twitch', redes: 'Social Media:',
    lendo: 'Reading the game log', esperando: 'Waiting for the game', nivel: 'level',
    semLog: 'Game log not found', semLogDica: 'Open Settings to pick Client.txt',
    campSub: 'The step moves on by itself when you enter the next area.', liga: 'League',
    areaAgora: 'Current area', personagem: 'Character', tempoAto: 'Act time', corrida: 'Run',
    passoDe: (a, b) => `step ${a} of ${b}`, chefe: 'Boss', premio: 'Reward', depois: 'Next',
    voltar: 'Back', avancar: 'Next step', dicaPasso: 'Click a step in the list to mark where you are.',
    buildsSub: k => `The build's gems show on the HUD for your character level (<kbd>${k}</kbd> switches the HUD between campaign and build).`,
    semBuild: 'No builds yet.', exemplo: 'example', noHud: 'ON HUD', estaNoHud: 'On the HUD', usarNoHud: 'Use on HUD',
    verVideo: 'Watch the video', pastaBuilds: 'Open builds folder', faixa: (a, b) => `Level ${a}–${b}`, passivas: 'Passives',
    logJogo: 'Game log', naoEncontrado: 'Not found', logSeguro: 'The app only reads this file. It never touches the game or its memory.',
    procurar: 'Find it for me', escolher: 'Choose file',
    hudTitulo: 'HUD over the game', mostrarHud: 'Show HUD', mostrarHudDica: 'Play in windowed or borderless fullscreen.',
    travar: 'Lock HUD', travarDica: 'Locked, the mouse goes through it. Unlocked, you can drag it.',
    hudBuild: 'Show build on HUD', hudBuildDica: 'Off, the HUD shows the campaign.', hudModo: 'What the HUD shows', hudModoDica: 'Build + timer: the gems with the campaign time on top. Timer only: just the time, with each act time recorded below. Switch with',
    hudPar: 'HUD screens', hudParDica: a => `The HUD switches only between the two screens of the pair (${a} or the controller Switch screen button). The timer stays fixed on top of both.`,
    par_iniciante: 'Beginner', par_iniciante_telas: 'Campaign + Build · on top: ⏱ This map time', par_correr: 'Map running', par_correr_telas: 'Build + Run · on top: 🏁 Campaign run', opacidade: 'Background opacity',
    atalhos: 'Shortcuts', aHud: 'Show or hide the HUD', aPainel: 'Open or hide this panel', aAvancar: 'Next step',
    aVoltar: 'Previous step', aModo: 'HUD: switch screen (between the pair)',
    zerarTit: 'Run', zerarRot: 'Start over', zerarDica: 'Goes back to Act 1 and resets the timers.', zerar: 'Reset run',
    zerarConf: 'Reset the run and go back to Act 1?', fonte: 'Campaign', ggg: "Path of Exile is a trademark of Grinding Gear Games. This product isn't affiliated with or endorsed by Grinding Gear Games in any way.",
    idioma: 'Language', hudEscolha: 'Pick a build in the panel.', nv: 'Lv'
  }
};
Object.assign(TEXTOS.pt, {
  escSegurar: 'Segure ESC no jogo', escDica: 'Abre o DropQuest por cima do jogo, sem pausar. Um toque rápido no ESC continua indo para o jogo; clicar de volta no jogo esconde o painel.',
  emBreve: 'Em breve', emBreveRot: 'Diablo IV · próximo jogo do DropQuest', emBreveTit: 'EM', emBreveBloco: 'BREVE...', emBreveTxt: 'O DropQuest vai ganhar guia de campanha, builds do canal e temporadas do Diablo IV. Fica de olho: quando sair, o botão Atualizar avisa.', voltarPoe: 'Voltar para o Path of Exile 2',
  seloTxt: 'Identidade visual · patrimônio do Mano Imp', sobreTit: 'Sobre o DropQuest', sobreTxt: 'O DropQuest é desenvolvido pelo Mano Imp. O código é aberto (licença MIT), mas o nome DropQuest, a marca e o símbolo de membros do Mano Imp, o ícone, a paleta, as telas e todo o visual do app são patrimônio do Mano Imp e não estão liberados para cópia.', oficialSim: 'Versão oficial do Mano Imp', oficialNao: 'Versão não oficial. Baixe a oficial em', oficialDev: 'Modo de desenvolvimento', repoOficial: 'Repositório oficial',
  srTit: 'Temporizador speedrun', srUsar: 'Ligar o temporizador', srDica: 'Opcional: só conta com ele ligado. ▶ Iniciar começa a corrida no passo em que você está, sem avançar a quest; ❚❚ Pausar pausa e continua; ■ Parar congela o tempo; ↺ Resetar volta a 0:00. ⚑ Marcar quest concluída avança a quest e, com a corrida rodando, grava o tempo do passo; quando o app lê no jogo que você foi para a próxima área, isso acontece sozinho. Cada ação tem tecla e botão do controle (Atalhos e Controle, abaixo). As setas de voltar e avançar só corrigem o passo, sem marcar. Abaixo da referência fica verde; acima, vermelho. Só fica guardado o seu melhor tempo.', srRef: 'Tempo de referência', srSemRef: 'Ainda não tem: a primeira campanha completa vira a referência.', srApagar: 'Apagar referência', srEncerrar: 'Encerrar corrida agora', srEncerrarDica: 'Apaga a corrida atual. Só vira referência se você estiver no fim da campanha.', srUltima: 'Última corrida', srRecorde: 'Novo recorde!', srParciais: 'Tempos por ato', srAto: 'Ato', srTempo: 'Tempo', srDif: 'Diferença', srConfApagar: 'Apagar o tempo de referência?', srConfEncerrar: 'Encerrar e apagar a corrida atual?',
  soJogo: 'Só dentro do jogo', soJogoDica: 'O HUD e os atalhos só funcionam com o jogo na frente. Ao trocar de programa, o DropQuest some; ao voltar para o jogo, ele volta.',
  appBtn: 'Atualizar', appVersao: v => `Versão ${v}`, appSem: 'Você está na versão mais nova.', appVerif: 'Procurando atualização…', appDisp: v => `Nova versão ${v} disponível.`, appBaixando: p => `Baixando… ${p}%`, appInst: 'Instalando e reabrindo…', appErro: 'Não deu para baixar. Tente de novo.', appDev: 'Modo de desenvolvimento: sem atualização.', appAviso: v => `Tem atualização: versão ${v}. Clique em Atualizar, no menu ao lado.`,
  cDirecional: 'direcional', cAutoBtn: 'Mapeamento automático', cAutoTit: 'Mapeamento automático (como o Definir layout da Steam)', cAutoAperte: 'Aperte o botão aceso:', cAutoAceso: 'O botão que está aceso em vermelho no desenho é o que o app está esperando. Se o seu controle não tem esse botão, clique em Pular.', cPular: 'Pular', cAutoDica: 'Mapeamento automático: o app acende um botão de cada vez no desenho e você aperta o mesmo no controle, igual ao Definir layout da Steam. Serve para qualquer controle, principalmente os fora do padrão.', cAutoPronto: m => `Pronto! Botões identificados. Teste agora: segure ${m} e aperte → para avançar a quest.`, cForaPadrao: 'Este controle não usa o mapeamento padrão do Windows (comum em 8BitDo no modo DirectInput e controles genéricos). Clique em Mapeamento automático para identificar os botões dele.', cForaPadraoCurto: 'fora do padrão',
  cMarcar: 'Marcar quest concluída', cArvore: 'Árvore da build por cima do jogo', cCorIniciar: 'Corrida: iniciar / continuar', cCorPausar: 'Corrida: pausar / continuar', cCorParar: 'Corrida: parar', cCorResetar: 'Corrida: resetar', cMapIniciar: 'Tempo deste mapa: iniciar / continuar', cMapPausar: 'Tempo deste mapa: pausar / continuar', cMapParar: 'Tempo deste mapa: parar e gravar', cMapZerar: 'Tempo deste mapa: zerar', cModCurto: 'modificador', cgBotoes: 'Botões', cgDirecional: 'Direcional', cgOmbros: 'Ombros e gatilhos', cgCentro: 'Botões do centro', cgAnalogicos: 'Analógicos (clique)', cEmUso: 'Em uso', cUsarEste: 'Usar este', cConectados: 'Controles conectados', cRefresh: 'Atualizar', cRefreshDica: 'Procura de novo o controle que você está usando, sem fechar o app (ligou outro controle, trocou para Bluetooth ou ele dormiu)', cConexoes: 'Cabo, receptor sem fio ou Bluetooth: tanto faz. O controle em uso fica aceso. Trocou ou religou o controle? Clique em Atualizar e aperte qualquer botão.', cNada: 'Nenhum', cSemMod: 'Nenhum botão está como "Botão de segurar (modificador)". Escolha um: as ações só funcionam segurando ele.', cComandos: 'Comandos de cada botão', cComandosDica: 'Igual à configuração de controle da Steam: escolha o que cada botão faz. Clique num botão do desenho para achar ele aqui. Cada ação fica num botão só; dá para mudar quando quiser.', cPadraoConf: 'Voltar os botões e o layout do controle para o padrão?',
  aMarcar: 'Marcar quest concluída', teclasDica: 'Escolha as teclas do seu jeito: clique em Alterar e aperte a combinação. Use Ctrl, Alt ou Shift junto (ou uma tecla F) para não atrapalhar o jogo. Os atalhos só valem com o jogo na frente.', teclaAperte: 'Aperte as teclas…', teclaAlterar: 'Alterar', teclasPadrao: 'Restaurar teclas padrão', teclaErro_sozinha: 'Use Ctrl, Alt ou Shift junto, ou uma tecla F.', teclaErro_repetida: 'Essa combinação já está em outra ação.', teclaErro_invalida: 'Essa combinação não pode ser usada.',
  importarBuild: 'Importar build', importOk: (n, a) => `Build importada: ${n} (${a}).`, importErro: e => `Não deu para importar: ${e}`, gemasPorAto: a => `Gemas por ato · você está no ${a}`, gemasDica: 'Clique numa gema para ver as suportes daquele ato. Importe o arquivo do botão "Download Build File" do Mobalytics (.zip) ou arquivos .build. Ícones: poe2db.tw',
  crTit: 'Cronômetros de treino', crAdicionar: 'Adicionar', crCorrida: '🏁 Corrida da campanha (speedrun)', crComecar: 'Iniciar a corrida (não avança a quest)', crParar: 'Parar a corrida (congela o tempo)', crParado: 'parada', crPausar: 'Pausar', crContinuar: 'Continuar', crResetar: 'Resetar (zerar)', crDeletar: 'Deletar', crEsperando: 'aperte Iniciar', crVazio: 'Nenhum cronômetro. Clique em Adicionar para treinar um trecho.', crDica: 'Para treinar: crie quantos quiser, pause, continue, resete ou apague. Tudo zera sempre que o app abre ou atualiza.',
  aGirar: 'Girar o mapa 45°', cGirar: 'Girar o mapa 45°', girarEsq: 'Girar 45° para a esquerda', girarDir: 'Girar 45° para a direita', espelhar: 'Espelhar o mapa',
  progresso: 'Progresso', srDesligado: 'Desligado (Ajustes)', marcarQuest: '⚑ Marcar concluída', iniciarCorrida: '⚑ Iniciar corrida',
  orientTit: 'Antes de começar: deixe os comandos do seu jeito', orientTitCtl: n => `Controle detectado: ${n}`, orientCtl: 'Antes de começar, vá em Ajustes → Controle e escolha o que cada botão faz, do jeito mais confortável para você (ou use o Mapeamento automático). As teclas do teclado também podem ser trocadas em Ajustes → Atalhos. Dá para atualizar os comandos quando quiser.', orientTec: 'As teclas de atalho podem ser trocadas em Ajustes → Atalhos, e quem joga no controle escolhe o que cada botão faz em Ajustes → Controle. Dá para atualizar os comandos quando quiser.', orientAjustar: 'Ajustar agora', orientDepois: 'Agora não',
  cBotao: 'botão', cEixo: 'eixo', cModificador: 'Botão de segurar (modificador)', cModDica: 'Segure este e aperte o botão da ação.', cQual: 'Qual controle usar', cQualDica: 'Cabo ou Bluetooth, tanto faz. Com mais de um ligado, escolha aqui.', cSeuMapa: 'Seu mapeamento', cSeuMapaDica: 'Clique em Mapear e aperte no controle o botão que você quer usar para aquela ação. Vale qualquer botão ou direção.', cAperte: 'Aperte um botão…', cMapear: 'Mapear', cCancelar: 'Cancelar', cPadrao: 'Restaurar padrão', cCalibrar: 'Calibrar (solte o controle)', cSteam: 'Abrir configurações da Steam', cSteamDica: 'A calibragem completa dos analógicos e do giroscópio é a da própria Steam: no Big Picture, engrenagem → Controle → Calibrar. Se o controle mexer o mouse ou apertar teclas fora dos jogos, desligue em Steam → Configurações → Controle → Configuração da área de trabalho.', cCalibrado: 'Controle calibrado.',
  cTit: 'Controle', cUsar: 'Usar o controle', cUsarDica: 'O app só lê os botões; nada é enviado ao jogo. Funciona com o jogo em primeiro plano.', cConectado: 'Controle conectado', cNenhum: 'Nenhum controle encontrado', cNenhumDica: 'Ligue o controle e aperte qualquer botão.', cAuto: 'Automático', cSegure: 'Segure', cAvancar: 'Avançar um passo', cVoltar: 'Voltar um passo', cMapa: 'Ligar ou desligar o mapa', cHud: 'Mostrar ou esconder o HUD', cPosProx: 'Próxima posição do HUD', cPosAnt: 'Posição anterior do HUD', cModo: 'Trocar tela do HUD', cDica: 'Teste aqui: o botão que você aperta acende em branco no desenho, no lugar certo do seu controle.',
  posTit: 'Posição do HUD', posDica: 'Esquerda e direita ficam longe do minimapa e das missões do jogo. No meio: uma faixa embaixo e o mapa grande no centro.', pos_esquerda: 'Esquerda', pos_meio: 'Meio', pos_direita: 'Direita', aPosicao: 'Trocar a posição do HUD', manual: 'Você arrastou o HUD; escolha uma posição para voltar ao lugar padrão.',
  mapa: 'Mapa da área', etapa_mapas: 'Mapas das áreas', icEntrada: 'Entrada', icMarco: 'Marco', icSaida: 'Saída', aLayout: 'Mapa da área no HUD', mapaHud: 'Mostrar o mapa da área no HUD', mapaDica: 'Clique para ampliar. Mapa: POE2WAY.', semMapa: 'Sem mapa para esta área.',
  dicas: 'Dicas', fracoA: 'Fraco a', forteEm: 'Forte contra', dano: 'Dano', monstros: 'Monstros da área', nivelArea: 'nível da área',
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
  emBreve: 'Coming soon', emBreveRot: 'Diablo IV · DropQuest\u2019s next game', emBreveTit: 'COMING', emBreveBloco: 'SOON...', emBreveTxt: 'DropQuest will get a campaign guide, channel builds and seasons for Diablo IV. Stay tuned: when it ships, the Update button lets you know.', voltarPoe: 'Back to Path of Exile 2',
  seloTxt: 'Visual identity · property of Mano Imp', sobreTit: 'About DropQuest', sobreTxt: 'DropQuest is developed by Mano Imp. The code is open (MIT license), but the DropQuest name, the Mano Imp brand and members symbol, the icon, the palette, the screens and the whole look of the app belong to Mano Imp and are not free to copy.', oficialSim: 'Official Mano Imp build', oficialNao: 'Unofficial build. Get the official one at', oficialDev: 'Development mode', repoOficial: 'Official repository',
  srTit: 'Speedrun timer', srUsar: 'Turn the timer on', srDica: 'Optional: it only counts while on. ▶ Start begins the run at your current step without advancing the quest; ❚❚ Pause pauses and resumes; ■ Stop freezes the time; ↺ Reset goes back to 0:00. ⚑ Mark quest done advances the quest and, with the run going, records the step time; when the app reads in game that you moved to the next area, this happens on its own. Every action has a key and a controller button (Shortcuts and Controller, below). The back and forward arrows only fix the step, without marking. Below the reference is green; above, red. Only your best time is kept.', srRef: 'Reference time', srSemRef: 'None yet: your first full campaign becomes the reference.', srApagar: 'Erase reference', srEncerrar: 'End run now', srEncerrarDica: 'Erases the current run. It only becomes the reference if you are at the end of the campaign.', srUltima: 'Last run', srRecorde: 'New record!', srParciais: 'Times per act', srAto: 'Act', srTempo: 'Time', srDif: 'Difference', srConfApagar: 'Erase the reference time?', srConfEncerrar: 'End and erase the current run?',
  soJogo: 'Only inside the game', soJogoDica: 'The HUD and shortcuts only work with the game in front. Switch programs and DropQuest hides; go back to the game and it returns.',
  appBtn: 'Update', appVersao: v => `Version ${v}`, appSem: 'You have the latest version.', appVerif: 'Checking for updates…', appDisp: v => `New version ${v} available.`, appBaixando: p => `Downloading… ${p}%`, appInst: 'Installing and reopening…', appErro: 'Download failed. Try again.', appDev: 'Development mode: no updates.', appAviso: v => `Update available: version ${v}. Click Update in the side menu.`,
  cDirecional: 'd-pad', cAutoBtn: 'Automatic mapping', cAutoTit: 'Automatic mapping (like Steam’s Define Layout)', cAutoAperte: 'Press the lit button:', cAutoAceso: 'The button lit in red on the drawing is the one the app is waiting for. If your controller does not have it, click Skip.', cPular: 'Skip', cAutoDica: 'Automatic mapping: the app lights one button at a time on the drawing and you press the same one on the controller, just like Steam’s Define Layout. Works for any controller, especially non-standard ones.', cAutoPronto: m => `Done! Buttons identified. Test it: hold ${m} and press → to go to the next quest.`, cForaPadrao: 'This controller does not use the standard Windows mapping (common on 8BitDo in DirectInput mode and generic pads). Click Automatic mapping to identify its buttons.', cForaPadraoCurto: 'non-standard',
  cMarcar: 'Mark quest done', cArvore: 'Build tree over the game', cCorIniciar: 'Run: start / resume', cCorPausar: 'Run: pause / resume', cCorParar: 'Run: stop', cCorResetar: 'Run: reset', cMapIniciar: 'This map time: start / resume', cMapPausar: 'This map time: pause / resume', cMapParar: 'This map time: stop and save', cMapZerar: 'This map time: reset', cModCurto: 'modifier', cgBotoes: 'Buttons', cgDirecional: 'D-pad', cgOmbros: 'Bumpers and triggers', cgCentro: 'Center buttons', cgAnalogicos: 'Sticks (click)', cEmUso: 'In use', cUsarEste: 'Use this one', cConectados: 'Connected controllers', cRefresh: 'Refresh', cRefreshDica: 'Looks again for the controller you are using, without closing the app (new controller, switched to Bluetooth or it went to sleep)', cConexoes: 'Cable, wireless receiver or Bluetooth: any works. The controller in use is lit. Switched or turned the controller back on? Click Refresh and press any button.', cNada: 'None', cSemMod: 'No button is set as "Hold button (modifier)". Pick one: actions only work while holding it.', cComandos: 'What each button does', cComandosDica: 'Same as Steam’s controller configuration: choose what each button does. Click a button on the drawing to find it here. Each action lives on one button; change it whenever you want.', cPadraoConf: 'Reset the buttons and the controller layout to default?',
  aMarcar: 'Mark quest done', teclasDica: 'Pick your own keys: click Change and press the combination. Use Ctrl, Alt or Shift with it (or an F key) so it does not get in the way of the game. Shortcuts only work with the game in front.', teclaAperte: 'Press the keys…', teclaAlterar: 'Change', teclasPadrao: 'Restore default keys', teclaErro_sozinha: 'Use Ctrl, Alt or Shift with it, or an F key.', teclaErro_repetida: 'That combination is already used by another action.', teclaErro_invalida: 'That combination cannot be used.',
  importarBuild: 'Import build', importOk: (n, a) => `Build imported: ${n} (${a}).`, importErro: e => `Could not import: ${e}`, gemasPorAto: a => `Gems by act · you are in ${a}`, gemasDica: 'Click a gem to see its supports for that act. Import the Mobalytics "Download Build File" (.zip) or .build files. Icons: poe2db.tw',
  crTit: 'Training timers', crAdicionar: 'Add', crCorrida: '🏁 Campaign run (speedrun)', crComecar: 'Start the run (does not advance the quest)', crParar: 'Stop the run (freezes the time)', crParado: 'stopped', crPausar: 'Pause', crContinuar: 'Resume', crResetar: 'Reset (zero)', crDeletar: 'Delete', crEsperando: 'press Start', crVazio: 'No timers. Click Add to practice a section.', crDica: 'For practice: create as many as you want, pause, resume, reset or delete them. Everything resets whenever the app opens or updates.',
  aGirar: 'Rotate the map 45°', cGirar: 'Rotate the map 45°', girarEsq: 'Rotate 45° left', girarDir: 'Rotate 45° right', espelhar: 'Mirror the map',
  progresso: 'Progress', srDesligado: 'Off (Settings)', marcarQuest: '⚑ Mark done', iniciarCorrida: '⚑ Start run',
  orientTit: 'Before you start: set the controls your way', orientTitCtl: n => `Controller detected: ${n}`, orientCtl: 'Before you start, go to Settings → Controller and choose what each button does, in the most comfortable way for you (or use Automatic mapping). Keyboard keys can also be changed in Settings → Shortcuts. You can update the controls any time.', orientTec: 'Shortcut keys can be changed in Settings → Shortcuts, and controller players choose what each button does in Settings → Controller. You can update the controls any time.', orientAjustar: 'Set it up now', orientDepois: 'Not now',
  cBotao: 'button', cEixo: 'axis', cModificador: 'Hold button (modifier)', cModDica: 'Hold this one and press the action button.', cQual: 'Which controller to use', cQualDica: 'Cable or Bluetooth, either works. With more than one connected, pick it here.', cSeuMapa: 'Your mapping', cSeuMapaDica: 'Click Map and press the button you want for that action. Any button or direction works.', cAperte: 'Press a button…', cMapear: 'Map', cCancelar: 'Cancel', cPadrao: 'Restore default', cCalibrar: 'Calibrate (let go of the controller)', cSteam: 'Open Steam settings', cSteamDica: 'Full stick and gyro calibration is Steam\u2019s own: in Big Picture, gear → Controller → Calibrate. If the controller moves the mouse or types outside games, turn off Steam → Settings → Controller → Desktop layout.', cCalibrado: 'Controller calibrated.',
  cTit: 'Controller', cUsar: 'Use the controller', cUsarDica: 'The app only reads the buttons; nothing is sent to the game. Works with the game in front.', cConectado: 'Controller connected', cNenhum: 'No controller found', cNenhumDica: 'Turn the controller on and press any button.', cAuto: 'Automatic', cSegure: 'Hold', cAvancar: 'Next step', cVoltar: 'Previous step', cMapa: 'Turn the map on or off', cHud: 'Show or hide the HUD', cPosProx: 'Next HUD position', cPosAnt: 'Previous HUD position', cModo: 'Switch HUD screen', cDica: 'Test it here: the button you press lights up white on the drawing, in the right place on your controller.',
  posTit: 'HUD position', posDica: 'Left and right stay away from the game minimap and quests. Middle: a strip at the bottom and the big map in the center.', pos_esquerda: 'Left', pos_meio: 'Middle', pos_direita: 'Right', aPosicao: 'Change HUD position', manual: 'You dragged the HUD; pick a position to put it back in place.',
  mapa: 'Area map', etapa_mapas: 'Area maps', icEntrada: 'Entrance', icMarco: 'Waypoint', icSaida: 'Exit', aLayout: 'Area map on HUD', mapaHud: 'Show the area map on the HUD', mapaDica: 'Click to enlarge. Map: POE2WAY.', semMapa: 'No map for this area.',
  dicas: 'Tips', fracoA: 'Weak to', forteEm: 'Strong against', dano: 'Damage', monstros: 'Monsters in the area', nivelArea: 'area level',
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
window.ATOS_BUILD = ['a1', 'a2', 'a3', 'a4', 'interludio'];
window.rotAtoBuild = k => k === 'interludio' ? (window.L === 'en' ? 'Interlude' : 'Interlúdio') : (window.L === 'en' ? 'Act ' : 'Ato ') + k.slice(1);
window.atoBuildAtual = (E, b) => { const id = (E.atos[E.campanha.ato] || {}).id || 'a1', k = /^i/.test(id) ? 'interludio' : id; return b.atos[k] ? k : window.ATOS_BUILD.find(x => b.atos[x]); };
// PT-BR: nome em português com o inglês entre parênteses ("Setas de Gelo Perpétuo (Permafrost Bolts)").
// EN: tudo em inglês, sem parênteses. Sem tradução, fica só o nome em inglês.
window.duplo = (en, pt, esc) => { const e = esc || (s => s); if (!pt || pt === en || window.L === 'en') return e(en); return `${e(pt)} <span class="nome2">(${e(en)})</span>`; };
window.duploTxt = (en, pt) => !pt || pt === en || window.L === 'en' ? en : `${pt} (${en})`;
// classes no idioma do app (o .build traz o nome em inglês)
window.CLASSES_PT = { Warrior: 'Guerreiro', Sorceress: 'Feiticeira', Ranger: 'Caçadora', Huntress: 'Caçadora', Monk: 'Monge', Mercenary: 'Mercenário', Witch: 'Bruxa', Druid: 'Druida', Duelist: 'Duelista', Shadow: 'Sombra', Marauder: 'Bárbaro', Templar: 'Templário' };
window.classeTxt = c => window.duploTxt(c, window.CLASSES_PT[c]);
window.iconeGema = (E, ic) => ic ? E.pastaBuildsUrl + '/icones/' + ic.split('/').pop() + '.webp' : '';
window.listaGemas = (E, grupos, aberta, chave) => grupos.map((g, i) => {
  const ab = aberta === 'todas' || aberta === i, n = g.suportes.length, esc2 = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  return `<div class="gema ${ab ? 'aberta' : ''}"><button class="g-l" data-gema="${chave}:${i}"><span class="g-ic">${g.icone ? `<img src="${esc2(window.iconeGema(E, g.icone))}" alt="">` : ''}</span>
    <span class="g-n">${window.duplo(g.nome, (E.ptGemas || {})[g.nome], esc2)}</span>${n ? `<span class="g-q">${n} ${n === 1 ? (window.L === 'en' ? 'support' : 'suporte') : (window.L === 'en' ? 'supports' : 'suportes')}</span><span class="g-s">${ab ? '⌃' : '⌄'}</span>` : ''}</button>` +
    (ab && n ? `<ul class="g-sup">${g.suportes.map(s => `<li><span class="s-ic">${s.icone ? `<img src="${esc2(window.iconeGema(E, s.icone))}" alt="">` : ''}</span>${window.duplo(s.nome, (E.ptGemas || {})[s.nome], esc2)}</li>`).join('')}</ul>` : '') + '</div>';
}).join('');
window.etapasP = p => window.L === 'en' ? (p.etapas_en || []) : (p.etapas || []);
window.notasP = p => window.L === 'en' ? (p.notas_en || []) : (p.notas || []);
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
