# Histórico de versões do DropQuest

O DropQuest está em **Beta** até o lançamento oficial, o **DropQuest 2.0**. Aqui fica o que mudou em cada versão; as notas de cada Release mostram só a versão daquela Release.



## 1.8.1

- arvore-editor.js: passiva "+5 to any Attribute" com escolha desenha o ícone oficial (ICO_ATR: plusstrength/plusdexterity/plusintelligence) no lugar da letra F/D/I; window.dqArvorePonto(h) para os testes de tela.

## 1.8.0

- arvore-editor.js: dqSkillsDaArvore não guarda mais a árvore em D (o editor pulava viz/vizA/opções); ligações montadas por árvore carregada (prontoPara); skillsDoMapa(m, A).
- main.js: importarBuildTexto (JSON colado → Builds Importadas → buildParaPob) e lerArquivoBuild (.build/.builder/.json/.zip); dropBuilds importar aceita nome; buildParaPob devolve gemasFora. ponte.lua: dq_daBuild só manda ao PoB gemas que o motor conhece (nome exato) e devolve gemasFora.
- builder.js: caixa de importar aceita JSON do planejador, botão Abrir arquivo .build, aviso das gemas fora. painel.js: build importada entra em Minhas builds do Drop Builder.

## 1.7.9

- main.js: completarGemas acha gemas pelo id (SkillGemBladeOfNight, SupportGem…Two → II, SkillGemAscendancy…) no catálogo do banco de dados e no mapa de ícones (mapaIconesGemas, com os "Grants Skill" da árvore); ícone dq-ico copiado para builds/icones (dq/<arquivo>); importarBuild baixa os ícones achados; janela de importar aceita .builder e .json.

## 1.7.8

- preco.js/preco.css: visual B (pcb-*): cards de preço, faixa, lista, afixos e filtros em <details>, busca automática ao abrir, quadro Números do item (data-fn liga o filtro e busca), paraDiv() pela moeda base do servidor; price-check.js: comTodasMoedas() junta as moedas da categoria Currency + Espelho ao core.
- arvore-editor.js: passivas de escolha da ascendência (OPC/EH_OPC, abrirEscolhaAsc), opções fora do círculo e da contagem de pontos; sem o contorno dourado.
- main.js: iconesGemas inclui "Grants Skill" da árvore; vigiarFoco não esconde/mostra mais o painel no Alt+Tab (só tira o sempre-no-topo quando o foco sai).

## 1.7.7

- src/icones-ninja.js: ícone do assets.poe.ninja (bloqueado pelo CSP e o app não chama o poe.ninja) vira a arte no poe2db pelo nome do arquivo (mapa de craft.json, catalogo.json, gemas.json + Uncut Gems); aplicado em precos.js (todo arquivo lido) e em scripts/precos/coletar.js (arquivos novos).

## 1.7.6

- craft.js: linhas de gemas por build (sincronizarGemasBuild: lidas de equip.gemas da build ativa; gravarGemasNaBuild grava de volta com debounce; build nova = vazia; sem build = só na sessão); habilidades da ascendência marcadas por build. builder.js: suportes da ascendência lidos da build (equip.gemas).

## 1.7.5

- Crafting: trazerSkillsAsc() põe cada habilidade da ascendência da build (dqSkillsDaArvore) numa linha de gemas (uma vez por sessão), com o selo "da ascendência". Drop Builder: a linha da ascendência mostra os suportes do Crafting (craftInv gemas.linhas) e o botão Suportes no Crafting; nomeG usa também o nome PT da lista de gemas.

## 1.7.4

- arvore-editor: ascendência desenhada no centro da árvore (geoAsc/telaAsc, RAIO_CENTRO 1240), hover/clique no canvas principal; quadro lateral removido. Escolha de atributo (abrirAtr). window.dqSkillsDaArvore / dqSkillsAscTodas ("Grants Skill").
- builder: skills da ascendência na aba Build (db-hab-asc) quando o PoB não traz. craft: categoria "asc" na janela de gemas.

## 1.7.3

- banco-dados: fichaGema (ficha /db/item/<gema> PT-BR+EN: tier, propriedades, linhas da skill, qualidade, atributos→cor), também para gemas antigas sem st e suportes; data/gemas-tags.json com 1.200 de 1.207 completas.
- main: posicionarHud só chama setBounds quando muda; hudAltura cresce na hora e encolhe após 700 ms parado (piscar no Trial das Sekhemas).

## 1.7.2

- pc-filtros: Q20 (fatorQ = (100+inc+20)/(100+inc+q)) no DPS físico e nas defesas, com o "% increased" local (mods e linhas soltas do Ctrl+C simples: item.outras); corrompido não sobe. preco.js: selo Q20.

## 1.7.1

- data/ regerado pelo Atualizar Banco de Dados (POE2WAY): catálogo, gemas-tags (1.207), descrições PT/EN, itens-pt, unicos-icones; 329 ícones em data/icones-banco.
- Ícones baixados como "dq-ico:<arquivo>", resolvidos por banco.lerDado (banco do usuário ou data/icones-banco); link da Wiki nunca vira ícone. Crafting/Receitas aceitam ícone de arquivo.

## 1.7.0

- painel: botão ↻ (#btn-app-ref) ao lado do Atualizar → ipc 'procurarAtualizacaoApp' (checkForUpdates na hora; gira enquanto verifica; travado ao baixar/instalar).

## 1.6.9

- main: repintar() (invalidate do HUD e da barra) ao mostrar o HUD e ao voltar o foco para o jogo; app 'child-process-gone' do GPU recarrega HUD e barra (no máximo 1 vez por 10 s); Ctrl+F1 duas vezes em menos de 1,2 s recarrega o HUD.

## 1.6.8

- banco-dados: fonte única POE2WAY (/db listas pt-BR+en via payload Next.js, fichas das gemas novas para tags, crafting sem RePoE, tradução); ícones novos em banco/icones; catálogo parte do anterior; PT-BR completado por moldes (linhaPt) e fichas og:description (fichaPt). UI: uma barrinha, sem fonte.
- Crafting: janela de gemas inclui gemas sem tags; icoGema aceita file:.
- Pergunte ao Jarvimp: src/pesquisa-poe2way.js (catálogo + /db/keyword), Wiki e poe2db fora da pesquisa.

## 1.6.7

- gemasDoCatalogo(): gemas do catalogo.json (banco) que não estão no gemas.json entram em gemasLista, iconesGemas, lerGemasInfo, ptGemas e na base do guia; caches limpos ao atualizar o banco; Drop Builder recarrega ícones e nomes PT-BR pelo bancoVer.

## 1.6.6

- banco-dados: arquivo do banco vale quando banco-meta.quando > data do arquivo do app (gerado/extraido), por arquivo; campanha baixada vale se meta.quando > campanha.json "gerado". limparCachesBanco() relê tudo e sobe bancoVer (Crafting/Drop Builder recarregam). data/ com catalogo.json (475 únicos) e novidades-patch.json.
- Crafting: únicos do catálogo entram no D.unicos (pela base); abas Bases | Únicos por tipo (st.modo); "Joias únicas" virou Joias › Únicos. Nomes das gemas chegam antes do primeiro desenho.
- Drop Builder: dq_arvore (árvore do editor → PoB, Grants Skill das ascendências), dq_joiaNo (joia do Crafting no encaixe), Nova build zerada e Editar na hora, corrida da reabertura automática, abrir build sem cálculo limpa a tela, Atualizar a build grava o código (craftPendente).
- Códigos DQR1/DQB1/DQA1/DQG/DQW em base64 padrão (+ /), leitores aceitam os dois; aviso de código quebrado. Atlas › Importar com aviso e escolha automática.

## 1.6.5

- Árvore (CRIAR) do Drop Builder: Caminho de leveling (arvore-editor.js): passivas guardam "o" (ordem do clique, caminho do início para o alvo); calcularLeveling() deduz a ordem ato a ato (sempre ligada, prioridade pelo "o", depois o galho mais novo); números no canvas, barra ponto a ponto, próxima em vermelho, lista por ato; liga/desliga em localStorage dq-leveling. build-unificada normalizarArvore mantém o "o".

## 1.6.4

- Dados baixados só valem na versão do app que os baixou: campanha (meta.app em dados/meta.json) e banco de itens (banco-meta.json app); versão nova usa os embutidos e o Atualizar automático roda de novo. Corrige atos antigos/Interlúdios.
- Builds Importadas: completarGemas() preenche ícone/nome com o gemas.json atual; ícones que faltam baixados em segundo plano; img da gema com data-cdn (cai no poe2db).
- Drop Builder: campo Nome da build no Editar + ação dropBuilds('renomear').
- Drop Builder: Usar meu equipamento do Crafting leva as joias (dq_joias na ponte.lua: encaixes alocados primeiro, sem duplicar).

## 1.6.3

- Voltar/Avançar entre telas (painel.js, HIST + andarHistorico): botões laterais do mouse (button 3/4) e Alt+←/→; pilha de até 60 telas, pula trancada/repetida, tela nova corta o avançar.

## 1.6.2

- Filtro de itens: o fundo do Lumerius não se repete mais em telas largas; quadro 16:9 preso no canto direito (aspect-ratio, no-repeat), arte ampliada (auto 150%) e no mesmo lugar em qualquer resolução.

## 1.6.1

- Árvore de passivas em PT-BR por completo (scripts/baixar-arvore-pt.js → data/traducoes-pt.json): nome e bônus oficiais do poe2db (árvore 1.0) para as 4.987 passivas; editor mostra "Nome PT (English)"; 4 ascendências novas traduzidas.
- Atlas em PT-BR por completo (scripts/completar-atlas-pt.js → data/atlas.json): nomes casados pelo nome em inglês (alguns estavam trocados), bônus das árvores 1.0/0.5 e tradução das passivas novas; 0 sem nome, 0 sem bônus.
- Aba ATLAS do Builder: atlasUsar(seção) — o Editar desenhava na tela do Drop Atlas depois de abri-la.
- Usar no HUD: mensagem logo abaixo dos botões na aba Build.
- Selo AO VIVO/OFFLINE: margem medida pela área da barra de título (env(titlebar-area-*)), sem ficar embaixo dos botões da janela.

## 1.6.0

- Filtro de itens (src/renderer/filtro.js): guia do FilterBlade/NeverSink; o app só ensina e abre o site no clique.
- Parceiros (src/twitch-ao-vivo.js, src/renderer/parceiros.js, data/parceiros.json): mano_imp na Twitch pelo decapi.me a cada 3 min; bolinha verde/vermelha, jogo na frente, selo AO VIVO no topo e bolinha no menu.
- Glossário por jogo: listinha (Path of Exile 2 · Diablo IV em breve · O app) que filtra telas, palavras e busca.
- Vale um Café?: caixinha de membro do YouTube (plano base R$ 3,99/mês, youtube.com/@manoimp/join) e aviso de que apoiar não é obrigatório.
- NOTICE.md e README reorganizados (Softwares e bibliotecas, Dados, Arte e marcas, Agradecimentos diretos); uiohook-napi tirado dos créditos (não é mais usado).
- Drop Builder unificado (src/build-unificada.js): cada build de Minhas builds guarda o PoB + árvore por fase (a1–a6, eg1), Atlas e equipamento; botões Nova/Editar/Salvar tudo/Deletar e Calcular PoB/Usar no HUD/Gerar código DQ; selo da build aberta; colar código ou link já importa e salva (sem duplicar); aba Árvore de passivas (CRIAR, src/renderer/arvore-editor.js) e aba ATLAS; Crafting › Ligar manda equipamento, joias e gemas (botão Atualizar a build); espelho db-<id>.json em Builds Importadas/HUD; código DQB2 com a build inteira; migração com backup em userData/backups; retratos das ascendências (poe2db).
- Drop Builder: joias da árvore numa faixa entre atributos e habilidades (grade auto-fill). Interlúdio removido (saiu do jogo): builds/HUD sem a aba, campanha só com atos, atualizador ignora Interlude do POE2WAY.
- Árvore de passivas 1.0 (export oficial da GGG, poe2-skilltree-export): 4.987 passivas, ascendências novas; joias nos encaixes em toda árvore (regra global).
- Ajustes → Atualizar Banco de Dados: RePoE, POE2WAY, poe2db, Wiki e vaal.tools com pausa e cache, grava em userData/banco, resumo das novidades.
- Crafting: soquetes com ícone/nome/efeito iguais no boneco, inventário e cartão + dica no mouse; runas de distorção e vinculadas; bloco do único; leitura do Ctrl+C em PT-BR.
- Idioma dos itens: jogo ou app em PT-BR → PT-BR; aviso na caixinha de idioma quando o item copiado vem em outro idioma.
- Barra no jogo sem piscar ao arrastar; Jarvimp dorme ao fechar o app pela barra; balão sai do foguinho; Drop Builder alinhado.

## 1.5.0

- Price Check: 👁 item do vendedor num painel ao lado; 🏠 ir ao hideout (compra instantânea, POST /api/trade2/whisper pela sessão da conta) com aba/coluna/linha do item; Ajustes → Conta do trade (login na página oficial, partição persist:poe-conta, confere /my-account, Sair apaga a sessão).
- Filtros no estilo do PoE2 Overlay (src/pc-filtros.js): Parecido/Igual, instantânea/qualquer, só online, moeda, base/tipo, raridade, corrompido, DPS físico/elemental/total, APS, crítico, defesas, bloqueio, espírito, qualidade, nível do item/requerido, soquetes, tier da Pedra-guia, mín./máx. por afixo.
- Atalho sempre responde: cópia com nova tentativa, prazos na rede, "Lendo o item…", aviso quando não lê; foco da janelinha protegido no 1º segundo.
- Itens em PT acham os afixos e a base no trade; "(cold)" traduzido; caixinha em toda linha de afixo; ícone maior.
- Barra no jogo: a descrição dos ícones é um elemento fixo (não redesenha a barra, não pula).

## 1.4.2

- Crafting: Patuás dentro do boneco (embaixo do cinto, entre luvas e botas, 3 × 2); boneco mais compacto, na mesma altura de antes; legendas AMULETO/ANEL inteiras.

## 1.4.1

- Cartões do Intermediário e do Avançado: Jarvimp centralizado na coluna (vertical e horizontal), com o balão e a dica alinhados.

## 1.4.0

Varredura completa de interações e resoluções (testado em 1920x1080, 2560x1440, 3440x1440 e 1366x768, nos três níveis).

- **Barra no jogo e HUD**: o clique não vaza para o jogo (a janelinha segura o clique com o cursor num botão); leitura do cursor a cada 16 ms; até 400 zonas clicáveis (antes 40, cortava as suportes); HUD com zoom pelo tamanho escolhido (cfg.hud.tamanho, com migração da largura antiga), rolagem por dentro em listas grandes, suportes clicáveis.
- **Tamanho do app** (Ajustes): Automático ou 80–200%, para painel, HUD, barra, introdução, Price Check e Comparar.
- **Price Check**: altura pelo conteúdo (scrollHeight), cabeçalho sem seleção, leitor dos cabeçalhos { } (Crafted, Desecrated, Fractured, runa), runas e núcleos à parte, textos e classe do item em PT-BR. **Comparar**: copia antes de abrir a janelinha (o Ctrl+Alt+C ia para ela).
- **Crafting / Drop Builder**: item colado (Ctrl+Alt+C) com P/S, tier, implícito, "Aloca", soquetes com runas; Ctrl+V vai para o slot do tipo (Patuá incluído); botão "Vincular ao slot"; joias sem pular a tela; ✕ e ícones alinhados; PoB volta a instalar (teste ItemDBControl em coroutine).
- **Builds Importadas**: sem build duplicada no Drop Builder (pisca a existente); ícones de passivas com reserva do poe2db.
- **Drop Atlas**: dificuldade na hora, apagar variante (até 40), Mestres sem rolagem, Atlas/mecânicas/Genesis em PT-BR (scripts/gerar-atlas-pt.js, poe2db), aba Pedras-guia.
- **Meu farm**: ciclo 1–5, Jarvimp 3D, ícones, Escolher no Top 5, Criar estratégia, Farmar esta no Top 5. **Meu próximo passo**: Terminei a campanha. Cartão do Intermediário no padrão do Avançado, com ícones.
- **Jarvimp**: intenção Pedras-guia (Me leve lá na aba certa), Drop Atlas abre a aba Mapas; Pedra-guia em PT-BR em todo o app.
- Removida a árvore da build por cima do jogo (Ctrl+F9). Menu lateral com seleção fina; controle centralizado nos Ajustes.

## 1.3.1

- Correção: na barra no jogo e no HUD, o clique não acompanhava a escala por monitor da 1.3.0 (2K, 4K ou Windows acima de 100%), e os ícones da direita (Jarvimp, HUD, Ajustes) deixavam o clique passar para o jogo. Agora a conferência do clique usa o zoom da janela.
- O HUD acompanha a escala quando a área da tela muda (barra de tarefas escondida no jogo).

## 1.3.0

- **Fim de jogo**: o Meu próximo passo ganhou as abas Início do jogo e Fim de jogo. A nova tem 12 passos em 3 partes (Primeiros mapas, Entender o Atlas, O seu objetivo), com "O que é?" explicado pelo Jarvimp, "Já fiz", confirmação pelo log (chegou ao Atlas, 1º mapa, 10 mapas), progresso com mapas, maior tier e tempo médio, lembretes do endgame e o botão do guia em vídeo. Caixas do mesmo tamanho e Jarvimp acompanhando a rolagem.
- **Escala por monitor**: painel, HUD, barra no jogo, introdução, Price Check e Comparar item na mesma proporção em 1080p, 2K, 4K e ultrawide (escala do Windows respeitada); ultrawide muito largo com o conteúdo centralizado.
- O Jarvimp entende "terminei a campanha, e agora?" e o rodapé ganhou "fim de jogo".

## 1.2.2

- Meu próximo passo: Jarvimp fora da caixa, maior, na coluna da direita; blocos alinhados (caixa do Jarvimp na altura do primeiro bloco, Jarvimp até o fim dos blocos da esquerda).

## 1.2.1

- Telas mais limpas: saíram as linhas de fonte/referência do rodapé das telas (Waystones, Árvore de passivas, Passivas do Atlas, Drop Builder, Crafting, gemas, Economia, Top 5, Price Check, Builds e Ajustes); os créditos ficam no GitHub.

## 1.2.0

- **Níveis do jogador (Iniciante, Intermediário, Avançado)**: pergunta "Como você joga?" na primeira abertura, troca em Ajustes → Nível do jogador sem perder nada; quem já usava o app continua no Avançado. Telas de outro nível ficam com cadeado e podem ser liberadas uma a uma.
- **Iniciante · Meu próximo passo**: passo da campanha em frase simples, build, "esse item presta?" e o Jarvimp 3D grande com lembretes tirados do log e a lista "antes de sair da cidade". **Tenho uma dúvida**: 8 assuntos com 5 perguntas cada.
- **Intermediário · Meu farm**: Top 5 com "Farmar esta", estratégia ativa passo a passo, média dos últimos mapas, loot checado hoje (Price Check) e resumo da build. Oferta do Intermediário ao chegar aos mapas e cartão "Modo Intermediário liberado".
- **Avançado**: cartão "Modo Avançado ativado" com as palavras-chave de cada menu.
- **Receitas de craft**: 11 receitas em Básico, Intermediário e Avançado, com "O que é?" e "Testar no simulador".
- **Glossário** com todas as palavras do Jarvimp e o rodapé **"Pergunte ao Jarvimp"** em toda tela. O Jarvimp aprendeu Economia, Top 5, Price Check, Comparar item, regex, Tábuas, Genesis Tree, Mestres e Receitas.
- Menu com borda de neon no item ativo, selo do modo no topo e seção Ajuda; rótulos ◆ alinhados em todo o app; barra no jogo com as telas do nível; selo **BETA** na versão.

## 1.1.9

- **Path of Exile 1 não confunde mais o app**: o PoE1 usa os mesmos nomes de executável do PoE2 e, com ele aberto, o DropQuest ligava o HUD e passava a ler o log do PoE1. Agora o app separa os dois pela pasta do jogo e pelo conteúdo do log; quem ficou com o log do PoE1 gravado volta sozinho para o do PoE2, e escolher à mão um log do PoE1 mostra um aviso.
- **Janela de escolher gema**: a dica mostra o que cada gema faz com os números (custo, tempo, dano, % de cada efeito e a qualidade), em PT-BR e inglês, no estilo do DropQuest.
- Cartões das gemas com tamanho fixo, alinhados mesmo com poucos resultados.

## 1.1.8

- **Comparar item** (`Ctrl+Shift+D` ou LT no controle): com o item no mouse, o motor do Path of Building do Drop Builder troca o item no slot só na conta e mostra o que melhora (▲ verde) e o que piora (▼ vermelho) na sua build, com o selo **Melhor**, **Pior** ou **Troca** para cada slot.
- **Regex de Waystones e Tábuas**: no Drop Atlas, o app monta pedaço por pedaço o texto para colar na busca do baú ou do Map Device (rolls para ter e para evitar, tipos de Tábua), com contador do limite da busca.
- **Abrir no trade**: o mesmo set-up abre o site oficial do trade com tier, rolls e tipo de Tábua já filtrados.
- **Tradução só por banco de dados**: o app não abre mais os arquivos do jogo; o botão **Atualizar tradução** baixa os textos oficiais pelo POE2WAY.
- **Regras da GGG para overlays**: o Crafting só lê a área de transferência quando você aperta `Ctrl+V` (antes olhava a cada 1,5 s) e as buscas no trade levam um contato. O README ganhou a seção **Segurança e regras da GGG**.
- **Mapeamento**: abrir ou fechar o painel agora também pode ir para um botão do controle; a tabela de atalhos do README foi refeita com todos os atalhos.
- **Créditos**: Overwolf, Exile UI, Solved Exile, Maxroll, Mobalytics, poe.ninja e o detalhe do que usamos do POE2WAY (banco de dados, tradução e guia dos atos).

## 1.1.7

- **Itens sem preço destacados** no Drop Builder: depois do **Calcular custo**, o item que o trade não achou (nenhum anúncio parecido) pisca em vermelho no slot. Passe o mouse: o aviso diz que ele não entrou na conta e deve ser procurado à mão no site do trade, afrouxando os afixos.
- **Idiomas**: por enquanto o app fica em português e inglês. Os outros idiomas aparecem no menu apagados, com **EM BREVE**.
- **Mac de teste de volta**: os arquivos de Mac (chip Apple e Intel) voltam a sair em toda versão.

## 1.1.6

- **Gemas no Crafting**: abaixo da Cor da Brasa, até 15 linhas de gema, cada uma com a habilidade e os 5 suportes; o **(criar)** libera uma linha nova.
- **Janela de escolher gema**: filtros por tipo (Habilidades, Espírito, Meta-gemas, De itens e armas, Suportes), cor, tag e ordem (Tier ou Nome A–Z), com nome em PT-BR, tags, tier e a descrição ao passar o mouse (dados do poe2db).
- **Engastes de joia** em linha reta no lugar dos antigos soquetes de gema: arraste a joia do inventário até o engaste.
- Equipamento com mais espaço entre os slots e patuás menores.
- **Drop Atlas**: os Mestres do Atlas subiram para logo depois da dificuldade, o painel das habilidades abre com animação a partir do Jado e cada habilidade mostra a descrição no ponteiro. O campo de Notas saiu.

## 1.1.5

- **Custo da build até 8x mais rápido**: numa build de 13 itens a primeira leitura caiu de cerca de 8 minutos para cerca de 1 minuto (o trade aceita 15 buscas por minuto; o app agora espera só o necessário). A tela mostra **Lendo N de M** enquanto calcula, e frascos e patuás mágicos não entram na conta.
- O quadro do custo aparece em **todas as builds**, de código do DropQuest ou do PoB; sem itens para precificar, ele avisa.
- **Minhas builds** com a arte da ascendência de cada build no canto direito.

## 1.1.4

- **Custo total estimado da build** no Drop Builder: o botão **Calcular custo** faz o price check de todos os itens da build (únicos pelo poe.ninja ou pelo trade; raros e mágicos pelo trade, pela base e pelos principais afixos) e mostra o total em Divines. Passe o mouse para ver o valor de cada item; item com só 1 anúncio vem marcado.

## 1.1.3

- **Árvore de passivas no visual do jogo** (Builds Importadas e Drop Builder): as molduras, ícones e efeitos oficiais de cada passiva, o caminho da build em dourado e o que é novo no ato com brilho dourado.
- **Ascendência no centro da árvore**, com a arte redonda oficial de cada ascendência (inclusive a Abyssal Lich) e as molduras próprias dela: o que a build pega aceso, o resto apagado.
- **Animação na primeira leitura**: quando a árvore de uma build aparece pela primeira vez, o caminho acende a partir do início da classe e os atributos e pontos contam juntos. O botão **▶ Animar** repete.

## 1.1.2

- **HUD do meio do tamanho que você quiser:** com o PIN solto, puxe as alças das laterais para esticar ou encolher a caixa pelos dois lados (ela continua centralizada), ou use o botão **↔** da barrinha para passar pelos tamanhos prontos. O tamanho fica salvo.
- A tela de carregamento agora diz **IMPSTUDIO · OVERLAY**.

## 1.1.1

- A Economia sempre abre em Moedas, e o seletor de Liga foi refeito no visual do app.

## 1.0

- **Campanha** que avança sozinha pelo log do jogo, com mapas das áreas, chefes e speedrun.
- **Builds Importadas**, **Drop Builder** (cálculos do Path of Building) e **Drop Atlas** com a Estratégia de Atlas, Genesis Tree e Mestres do Atlas.
- **Crafting** com as chances de cada orbe (na Alquimia, a chance de cada modificador vir no item), Anulação e Fratura com a chance de cada modificador, inventário e comparação.
- **Top 5 mecânicas**: onde o mercado está pagando mais agora (poe.ninja), com o guia de farm de cada uma.
- **Backup** das suas informações numa pasta sua, para carregar de volta quando precisar.
- **Modo nuvem (em teste)** para quem joga pelo GeForce Now, Boosteroid ou Shadow, com guia de uso.
- Lembretes de que os números (DPS, chances, preços) são um rumo, não uma verdade absoluta.
