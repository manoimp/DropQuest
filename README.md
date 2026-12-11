<img src="assets/icone.png" width="96" align="right" alt="Ícone do DropQuest">

# DropQuest · um projeto Impstudio

**O companheiro gratuito para Path of Exile 2: campanha, builds, Atlas, crafting e economia num app só, do jeito certo para Iniciante, Intermediário e Avançado.**

> 🧪 **Versão Beta.** O DropQuest está em Beta até o lançamento oficial, o **DropQuest 2.0**. Tudo já funciona e as atualizações chegam pelo botão **Atualizar** do app. O que mudou em cada versão está no [CHANGELOG.md](CHANGELOG.md).

![Tela de carregamento do DropQuest](docs/telas/00-intro.png)

> 🇧🇷 O **DropQuest** é um companheiro gratuito para **Path of Exile 2**: o guia da campanha que avança sozinho, as builds com os cálculos do Path of Building, as estratégias de Atlas, um simulador de crafting e os preços do mercado, tudo num painel e num HUD discreto por cima do jogo.
>
> 🇺🇸 **DropQuest** is a free companion app for **Path of Exile 2**: a campaign guide that follows you through the acts, builds with Path of Building calculations, Atlas strategies, a crafting simulator with step-by-step recipes and market prices, in one panel and a small overlay on top of the game. It adapts to you with Beginner, Intermediate and Advanced modes. The app is in Portuguese and English. It is in **Beta** until the official launch, DropQuest 2.0.

## Impstudio

O **Impstudio** é o estúdio de desenvolvimento do **[Mano Imp](https://www.youtube.com/@ManoImp)**. É onde nascem os apps e ferramentas do canal, feitos com **codificação por IA** e **desenvolvimento manual de APIs**: a IA acelera o código e as telas, e as integrações com o jogo e com os dados da comunidade (log do jogo, banco de dados e tradução, câmbio, trade, Path of Building) são desenhadas e conferidas à mão.

O DropQuest é o primeiro projeto do Impstudio. Ele usa como referência os bancos de dados públicos da comunidade, como **[poe2db](https://poe2db.tw)**, **[POE2WAY](https://www.poe2way.com)**, **[poe.ninja](https://poe.ninja/poe2)**, o **[Path of Building Community](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2)** e o **RePoE**, sempre com crédito. A lista completa está em [Créditos e fontes](#créditos-e-fontes) e no [NOTICE.md](NOTICE.md).

**Drop** é o loot, a recompensa de cada área. **Quest** é a missão, o caminho da campanha. O DropQuest junta os dois: te leva pelo jogo mostrando o que fazer, onde ir e quanto vale o que você ganha.

## Um app para cada jogador: Iniciante, Intermediário e Avançado

Na primeira vez, o DropQuest pergunta **"Como você joga?"** e mostra só o que faz sentido para você agora. Dá para trocar a qualquer momento em **Ajustes → Nível do jogador**, sem perder build, cronômetro, estratégia ou progresso.

![Como você joga? Iniciante, Intermediário ou Avançado](docs/telas/13-niveis.jpg)

| Nível | Para quem | O que você ganha |
|---|---|---|
| **Iniciante** | Está começando no jogo | **Meu próximo passo**: o passo da campanha em frase simples, a build e "esse item presta?". O **Jarvimp** fica grande do lado, lembrando pelo log do jogo do que fazer, com a lista "antes de sair da cidade", e o menu **Tenho uma dúvida** com as perguntas de todo iniciante |
| **Intermediário** | Já fechou a campanha | **Meu farm**: Top 5 do mercado, estratégia ativa passo a passo, tempo dos mapas, o loot que você checou hoje e o resumo da build. Drop Atlas, Crafting, Top 5 e Economia liberados |
| **Avançado** | Quer tudo | O app completo, com o Drop Builder e todos os atalhos |

- Telas de outro nível ficam no menu com **cadeado**: um clique e o Jarvimp oferece liberar só aquela.
- Quem já usava o DropQuest continua no **Avançado**, com tudo como antes.
- **Nada abre sozinho**: o Jarvimp só sugere, e as telas abrem pelo seu clique.

### Iniciante: Meu próximo passo e Tenho uma dúvida

O passo da campanha em frase simples, a sua build e como saber se um item presta, com o **Jarvimp** grande do lado lembrando do que fazer. No menu **Tenho uma dúvida**, as perguntas de todo iniciante por assunto, com resposta curta.

| ![Meu próximo passo](docs/telas/14-proximo-passo.jpg) | ![Tenho uma dúvida](docs/telas/15-duvidas.jpg) |
|---|---|

### Iniciante: Fim de jogo

Terminou a campanha? A aba **Fim de jogo** do Meu próximo passo ensina o primeiro contato com o endgame em 12 passos curtos: Atlas, Waystones, tiers, Torres, árvore do Atlas, mecânicas, defesa e chefes. Cada passo tem "O que é?", e o log confirma sozinho os primeiros mapas.

![Fim de jogo](docs/telas/19-fim-de-jogo.jpg)

### Intermediário: Meu farm

O ciclo do farm numa tela só: o **Top 5** do mercado com "Farmar esta", a **estratégia ativa** passo a passo, o tempo dos mapas, o **loot que você checou hoje** e o resumo da build com aviso de resistência baixa.

![Meu farm](docs/telas/16-meu-farm.jpg)

## Um tour pelas telas

### Campanha

![Campanha](docs/telas/01-campanha.jpg)

- **Anda sozinha.** Os atos e os interlúdios, passo a passo. O app lê o log do jogo e, quando você entra na próxima área, o passo muda sozinho. Entrou pelo waypoint na cidade de outro ato? As quests vão junto.
- **Mapa de cada área** com os ícones oficiais de minimapa, girando e espelhando para bater com o seu jogo.
- **Chefes e monstros:** fraquezas, resistências e tipo de dano.
- **Cronômetros de treino e speedrun:** o tempo de cada ato comparado com o seu melhor (verde abaixo, vermelho acima), e o tempo por mapa.

### HUD por cima do jogo

| HUD à esquerda | HUD no meio | HUD à direita |
|---|---|---|
| ![Esquerda](docs/imagens/posicao-esquerda.jpg) | ![Meio](docs/imagens/posicao-meio.jpg) | ![Direita](docs/imagens/posicao-direita.jpg) |

- O HUD mostra o passo da campanha, as gemas da build para o seu nível e o mapa da área, longe do minimapa e das missões do jogo.
- **Barra no jogo:** a barrinha DQ ao lado do minimapa abre as telas do app sem sair do jogo.
- **Segure ESC** para abrir o painel por cima do jogo; um toque rápido continua indo para o jogo.
- Só aparece com o jogo na frente, com PIN, opacidade e tamanho do seu jeito.

### Builds Importadas

![Builds Importadas](docs/telas/02-builds.jpg)

Importe o arquivo de build do Mobalytics (Download Build File) ou um código do Path of Building. O app separa as gemas de cada ato e a árvore de passivas, e o HUD mostra as gemas certas para o nível do personagem. **Usar no HUD** em um clique.

### Drop Builder

![Drop Builder](docs/telas/06-builder.jpg)

O planejador com o **motor de cálculo do Path of Building PoE2** rodando dentro do app, no visual do DropQuest: DPS, vida, defesas, resistências, maior golpe que você aguenta e a árvore de passivas. Aceita código do PoB, link do pobb.in, poe.ninja, Maxroll ou Pastebin, e gera um código DropQuest para compartilhar.

### Drop Atlas

| Mapas | Passivas do Atlas |
|---|---|
| ![Drop Atlas](docs/telas/03-drop-atlas.jpg) | ![Passivas do Atlas](docs/telas/04b-atlas-arvore.jpg) |

| Genesis Tree | Waystones e Tábuas |
|---|---|
| ![Genesis Tree](docs/telas/04c-genesis.jpg) | ![Waystones](docs/telas/05-waystones.jpg) |

- **Mapas:** o tempo de cada mapa contado pelo log, com médias de 5, 10, 15 e 20 mapas e comparação com o anterior.
- **Estratégias de Atlas:** cole o link do planner do Maxroll ou monte a sua clicando nas passivas, com o caminho de evolução passo a passo e as árvores das mecânicas da liga (Breach, Expedition, Delirium, Ritual, Abyss e as outras) na mesma tela.
- **Mestres do Atlas** (Doryani, Hilda e Jado) com as habilidades de cada um, e a **Genesis Tree** com salvar, importar e exportar por código (`DQG1`).
- **Waystones e Tábuas:** o set-up do que procurar ao rolar, layouts de mapa preferidos e os que evitar, com variantes para cada fase do farm.
- **Regex da busca do jogo:** o app monta, pedaço por pedaço, o texto para colar com `Ctrl+V` na busca do baú ou do Map Device (rolls para ter e para evitar, tipos de Tábua), e o botão **Abrir no trade** abre o site oficial com os mesmos filtros.

### Crafting

![Crafting](docs/telas/07-crafting.jpg)

Um simulador para testar currencies, essências e presságios num item sem gastar nada: a chance de cada modificador, anulação e fratura, inventário de equipamento e comparação. **Ctrl+C no jogo** traz o seu item para cá.

### Top 5 mecânicas

![Top 5 mecânicas](docs/telas/08-mecanicas.jpg)

As mecânicas do endgame onde o mercado está pagando mais agora: volume no mercado, tendência de 7 dias e os drops mais negociados de cada uma, com o guia de farm.

### Economia

![Economia](docs/telas/09-economia.jpg)

| Detalhe do item | Escolha da liga |
|---|---|
| ![Detalhe do item](docs/telas/10-economia-item.jpg) | ![Liga](docs/telas/09b-economia-liga.jpg) |

Os preços do câmbio do Path of Exile 2 (Currency Exchange da GGG), atualizados de hora em hora: moedas, fragmentos, essências, runas, presságios, únicos e mais, com a cotação Divino/Exaltado/Caos, variação de 7 dias, volume, histórico de preço e o botão que abre o trade oficial. Funciona em Standard, Hardcore, SSF e nas ligas privadas.

### Price Check

<img src="docs/telas/12-price-check.png" width="380" alt="Price Check">

Com o item no mouse dentro do jogo, aperte **Ctrl+D**: a janelinha mostra o item traduzido, os prefixos e sufixos com o tier, e você marca o que importa para buscar o preço no trade.

### Comparar item

Com o item no mouse, aperte **Ctrl+Shift+D** (ou LT no controle): o motor do Path of Building do Drop Builder troca o item no slot **só na conta** e mostra, para cada slot em que ele cabe, o que melhora (▲ verde) e o que piora (▼ vermelho) na sua build: DPS, vida efetiva, vida, defesas, resistências e atributos, com o selo **Melhor**, **Pior** ou **Troca**.

### Tradução no idioma do jogo

O ícone de tradutor, no canto do painel, troca o idioma do app e dos itens: por enquanto português e inglês (os outros idiomas aparecem no menu como **em breve**). O botão **Atualizar tradução** (em Ajustes) baixa de novo os textos oficiais do jogo pelo banco de dados do POE2WAY; o app não abre os arquivos do jogo.

### Receitas de craft

Aprenda o craft do **Básico ao Avançado**, passo a passo, com as mesmas regras do simulador: mágico para subir de nível, raro do zero, Essência, trocar o modificador ruim, Presságios, Divina, Fratura, Essência perfeita, Abismo com facção e Vaal. Cada passo tem **"O que é?"** (o Jarvimp explica) e o botão **Testar no simulador**. No Iniciante, esse botão libera o Crafting para você praticar.

![Receitas de craft](docs/telas/17-receitas.jpg)

### Glossário e "Pergunte ao Jarvimp"

- **Glossário:** todas as palavras que o Jarvimp entende, separadas pela tela para onde cada uma leva, com busca sem acento e com erro de digitação.
- **Rodapé "Pergunte ao Jarvimp"** no fim de toda tela: clique numa palavra e o Jarvimp explica, mesmo sem abrir o guia.

![Glossário](docs/telas/18-glossario.jpg)

### Ajustes e Jarvimp

![Ajustes](docs/telas/11-ajustes.jpg)

- **Ajustes:** nível do jogador (Iniciante, Intermediário, Avançado), HUD, barra no jogo, atalhos, controle (PS5, Xbox, Switch Pro, 8BitDo e genéricos, com mapeamento automático igual ao da Steam), backup e atualização.
- **Jarvimp**, a lanterninha no canto da tela, é o guia do app: faz o tour pelas telas e tira dúvidas.

## Do tamanho certo em qualquer monitor

O DropQuest ocupa a mesma proporção da tela em **1080p, 2K, 4K e ultrawide**: o painel, o HUD e as janelinhas crescem junto com o monitor, respeitando a escala do Windows. No ultrawide bem largo, o conteúdo fica centralizado.

## Como instalar

| Sistema | Arquivo na página de Releases | Situação |
|---|---|---|
| **Windows 10/11 (64 bits)** | `DropQuest-Setup-<versão>.exe` | **Versão principal** (Beta), completa |
| Linux (64 bits) | `DropQuest-<versão>-linux-x86_64.AppImage` | ⚠️ **Versão de teste**: pode apresentar bugs |
| Mac com chip Apple (M1 a M4) | `DropQuest-<versão>-mac-arm64.zip` | ⚠️ **Versão de teste**: pode apresentar bugs |
| Mac com processador Intel | `DropQuest-<versão>-mac-x64.zip` | ⚠️ **Versão de teste**: pode apresentar bugs |

### Windows

1. Abra a página de **[Releases](https://github.com/manoimp/DropQuest/releases/latest)** e baixe `DropQuest-Setup-<versão>.exe`.
2. Rode o instalador. O Windows pode mostrar "O Windows protegeu o computador" porque o app é novo e não tem assinatura paga: clique em **Mais informações → Executar assim mesmo**.
3. O DropQuest abre com a tela de introdução e fica na bandeja do Windows, perto do relógio. Ele acha sozinho o log do jogo na Steam (ou escolha o `Client.txt` em **Ajustes**).
4. Jogue em **janela** ou **tela cheia sem bordas**, para o HUD aparecer por cima do jogo.

Quando sair uma versão nova, o app avisa e o botão **Atualizar** (no menu ao lado) acende. Sem versão nova, ele fica travado. Também dá para atualizar pelo menu da bandeja. Se um dia o app não conseguir abrir direito, ele percebe sozinho e baixa e instala a versão corrigida (resgate).

### Linux e Mac (versões de teste)

As versões de Linux e Mac **ainda estão em teste e podem apresentar bugs**. O próprio app mostra esse aviso no alto do painel. A versão completa é a do Windows.

- **Funciona:** as telas do painel (Campanha, Builds, Drop Atlas, Crafting, Top 5 mecânicas, Ajustes), a leitura do log da Steam, o guia Jarvimp e o backup.
- **Em teste:** a detecção do jogo e o HUD por cima dele. No Linux precisa do `xdotool` numa sessão X11 (no Wayland não dá para saber qual janela está na frente); no Mac o sistema pede permissão de Automação na primeira vez.
- **Ainda não funciona:** o Drop Builder (o motor do Path of Building) e segurar ESC para abrir o painel por cima do jogo.
- **Linux:** dê permissão de execução (`chmod +x DropQuest-*.AppImage`) e abra o arquivo. O botão Atualizar funciona.
- **Mac:** o app não é assinado pela Apple. Descompacte o .zip, arraste o DropQuest para Aplicativos e, na primeira vez, clique com o botão direito → **Abrir**. Se aparecer "está danificado", rode no Terminal `xattr -cr /Applications/DropQuest.app`. No Mac o botão Atualizar abre a página da versão nova para baixar à mão.

Achou um problema? Abra uma *Issue* aqui no GitHub dizendo o sistema (Linux/Mac e a versão) e o que aconteceu. O arquivo `erros.log` fica na pasta de dados do app.

## Atalhos

Todos podem ser trocados em **Ajustes → Mapeamentos**, no teclado e no controle. No controle, segure o botão modificador (**View / Create / − / Select**) e aperte o botão da ação.

| Teclado | Controle (com o modificador) | O que faz |
|---|---|---|
| `Ctrl+F1` | ↓ | Mostra ou esconde o HUD |
| `Ctrl+F2` | (livre para mapear) | Abre ou esconde o painel |
| `Ctrl+F3` / `Ctrl+Shift+F3` | → / ← | Avança / volta um passo da campanha |
| `Ctrl+F4` | botão de cima (Y / △ / X) | HUD com a campanha ou com a build |
| `Ctrl+F6` | RB / LB | Troca a posição do HUD |
| `Ctrl+F7` | (livre para mapear) | Marca a quest como feita |
| `Ctrl+F8` / `Ctrl+Shift+F8` | (livre para mapear) | Marca a próxima gema / desfaz |
| `Ctrl+F9` | ↑ | Árvore da build por cima do jogo |
| `Ctrl+F10` / `Ctrl+F11` / `Ctrl+Shift+F10` / `Ctrl+Shift+F11` | (livre para mapear) | Corrida: iniciar / pausar / parar / resetar |
| `Ctrl+Alt+F10` / `Ctrl+Alt+F11` / `Ctrl+Alt+Shift+F10` / `Ctrl+Alt+Shift+F11` | (livre para mapear) | Cronômetro do mapa: iniciar / pausar / parar / zerar |
| `Ctrl+D` | botão da esquerda (X / □ / Y) | **Price Check** do item no mouse |
| `Ctrl+Shift+D` | LT / L2 / ZL | **Comparar item** com o equipado |
| `Ctrl+Enter` / `Ctrl+T` / `Ctrl+E` / `Esc` | A / Menu / RT / B | Com a janelinha do Price Check aberta: buscar preço / abrir no trade / ver na Economia / fechar |

## Segurança e regras da GGG

O DropQuest é um **overlay**: um programa que roda **separado do jogo**, mostra informação por cima dele e não mexe no jogo. Ele foi feito para seguir as **regras públicas da Grinding Gear Games para ferramentas de terceiros** ([política para desenvolvedores](https://www.pathofexile.com/developer/docs) e [Termos de Uso](https://www.pathofexile.com/legal/terms-of-use-and-privacy-policy)). Conferido na versão atual:

| Regra da GGG | O que o DropQuest faz |
|---|---|
| Apps que rodam fora do jogo são permitidos; não pode interagir com o cliente do jogo nem com os **arquivos do jogo** (Termos 7b, 7c, 7i) | Roda separado do jogo. **Não abre os arquivos do jogo**: as traduções vêm de bancos de dados públicos (POE2WAY e poe2db). |
| Nada de bots, automação, leitura da **memória** do jogo ou conexão com os servidores do jogo (7c, 7e) | Não lê a memória, não fala com os servidores do jogo e não automatiza nada. Do Windows, o app só pergunta **qual janela está na frente** (para mostrar o HUD só com o jogo aberto). |
| Macros: acionadas **à mão**, **uma ação no jogo por tecla** | A única tecla que o app manda ao jogo é a cópia do item (`Ctrl+Alt+C`), **uma vez** a cada `Ctrl+D` (Price Check) ou `Ctrl+Shift+D` (Comparar item) que você aperta. Nada dispara sozinho, por tempo ou lendo a tela. |
| Ler a área de transferência ou a tela: só **uma vez por tecla apertada**, com o jogador sabendo | A área de transferência só é lida na hora do `Ctrl+D`, do `Ctrl+Shift+D` ou do `Ctrl+V` no app (a cópia que você tinha volta no fim). **A tela nunca é lida.** |
| Ler o log do jogo é permitido, com o jogador sabendo | O app lê o `Client.txt` (área atual e nível do personagem) para a campanha, os cronômetros de campanha e de mapa e o HUD. |
| Sites e APIs: respeitar os limites de pedidos e se identificar | O Price Check e o Custo da build seguem os limites que o trade informa e esperam quando ele pede. Cada pedido diz o nome do app e um contato (as Issues deste GitHub). O "Abrir no trade" só abre o site com os filtros prontos. |
| Uso não comercial da propriedade da GGG; não imitar o visual oficial | App **gratuito**, com visual próprio do Impstudio. |
| Aviso obrigatório | *This product isn't affiliated with or endorsed by Grinding Gear Games in any way.* (também no app, em Ajustes) |

O app não coleta dados de ninguém; só baixa as páginas públicas das fontes abaixo quando você atualiza os dados. Viu algo que parece fora das regras? Abra uma *Issue* aqui no GitHub.

## Créditos e fontes

O DropQuest foi **desenvolvido pelo Mano Imp no Impstudio**, usando referências da internet como base e bancos de dados públicos para alimentar o programa. A lista completa, com cada arquivo e cada licença, está no **[NOTICE.md](NOTICE.md)**.

**Softwares**
- **[Electron](https://www.electronjs.org)**, **electron-updater** e **[electron-builder](https://www.electron.build)** (MIT): a base do app, o botão Atualizar e os instaladores.
- **[Path of Building Community PoE2](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2)** (MIT), com **LuaJIT** e **lua-utf8**: o motor de cálculo do Drop Builder.
- **[koffi](https://koffi.dev)** (MIT): roda o motor do Path of Building dentro do app.
- **[three.js](https://threejs.org)** (MIT): o Jarvimp em 3D.
- Fontes **League Gothic** e **Poppins** (SIL Open Font License 1.1).
- Para construir: **Node.js**, **Python** (Pillow), **Git**, **GitHub Actions** e **[Claude Code](https://claude.com/claude-code)** (Anthropic), a codificação por IA do Impstudio.

**Dados**
- **[Grinding Gear Games](https://www.pathofexile.com)**: o export oficial da árvore de passivas, o **[trade oficial](https://www.pathofexile.com/trade2)** e os textos oficiais do jogo.
- **[POE2WAY](https://www.poe2way.com)**: o **banco de dados** (itens, bases, modificadores, únicos e a arte deles, dados do simulador de crafting), a **tradução PT-BR** (itens, gemas, passivas, patuás, Waystones e nomes da Economia) e o **guia dos atos** da campanha.
- **[poe2db](https://poe2db.tw)**: áreas, monstros, chefes, Waystones, patuás, descrições em PT-BR e os ícones do jogo.
- **[poe.ninja](https://poe.ninja)**: preços da Economia, do Top 5 mecânicas, do Price check e do Custo da build.
- **[RePoE](https://github.com/repoe-fork/repoe-fork)**, **[ExileData](https://data.exiledata.dev)**, **[Path of Exile 2 Wiki](https://www.poe2wiki.net)** e **[vaal.tools](https://vaal.tools)**: dados abertos do jogo, o Atlas, a Genesis Tree e as novidades de cada patch.

**Serviços e importações**
- **[Maxroll](https://maxroll.gg)** e **[Mobalytics](https://mobalytics.gg)**: planners de Atlas, Waystones e Tábuas e arquivos de build que o app importa.
- **pobb.in**, **pob.codes** e **Pastebin**: links de código do Path of Building.
- **[FilterBlade](https://www.filterblade.xyz)** e o **filtro [NeverSink](https://www.twitch.tv/neversink)**: a aba Filtro de itens ensina a usar o FilterBlade e leva ao site; criar, editar, baixar e atualizar o filtro é sempre feito lá.
- **[DecAPI](https://decapi.me)**: na aba Parceiros, quem está ao vivo na Twitch, o jogo e a foto do canal (só dados públicos, sem login).
- **OpenAI** (opcional): só se o usuário colocar a própria chave do Jarvimp em Ajustes.

Os dados das fontes pertencem aos seus autores; o app só os lê e mostra, sempre com crédito.

### Agradecimentos diretos

**Muito obrigado, de coração**, a todos que tornaram o DropQuest possível:

- À **Grinding Gear Games**, por Path of Exile 2 e por abrir dados e regras claras para ferramentas da comunidade.
- Ao **Path of Building Community** (David Gowor, LocalIdentity, Wires77 e colaboradores), cujo motor é o coração do Drop Builder.
- Ao **POE2WAY**, base de quase tudo que o DropQuest mostra em português, e ao **poe2db**, ao **poe.ninja**, ao **RePoE**, ao **ExileData**, à **Path of Exile 2 Wiki** e ao **vaal.tools**, pelos dados abertos.
- Ao **Electron**, ao **three.js**, ao **koffi**, ao **LuaJIT** e às fontes **League Gothic** e **Poppins**, que fazem o app rodar e ter a cara que tem.
- Ao **Maxroll**, ao **Mobalytics**, ao **FilterBlade** e ao **NeverSink**, a **Krakenbul** e à **Prohibited Library**, por guias, filtros e estimativas que a comunidade inteira usa.
- A quem inspirou sem que nenhum código fosse copiado: **[Overwolf](https://www.overwolf.com)**, **[Exile UI](https://github.com/Lailloken/Exile-UI)** de Lailloken, **[Solved Exile](https://solvedexile.com)** (nenhum dado dele é usado), Maxroll, Mobalytics e POE2WAY.
- Ao **Claude Code**, da Anthropic, parceiro de codificação por IA do Impstudio, e às ferramentas de todo dia: **Node.js**, **Python**, **Git** e **GitHub**.
- À **comunidade do canal Mano Imp**, que testa, manda print, reporta erro e sugere melhorias.

*Path of Exile e Path of Exile 2 são marcas da Grinding Gear Games. Este projeto é feito por um fã e não é afiliado, patrocinado nem aprovado pela Grinding Gear Games.*

*This product isn't affiliated with or endorsed by Grinding Gear Games in any way.*

## Para quem quer mexer no código

```
npm install
npm start          # abre o app em modo de desenvolvimento
npm run check      # testa o leitor do log e a campanha
npm run dist       # gera o instalador em release/
```

- `src/main.js`: janelas, bandeja, atalhos, controle e atualização do app
- `src/logwatcher.js` e `src/campanha.js`: leitura do log e regras dos passos
- `src/atualizador.js` e `src/renderer/mapas/`: botão Atualizar dados (POE2WAY, poe2db e mapas)
- `src/renderer/`: painel, HUD, mapa central e guia do controle
- `data/`: a campanha que vem junto com o app e as builds

Uma versão nova é publicada sozinha: ao subir para a `main` um `package.json` com o número de versão novo, o GitHub Actions gera os instaladores (Windows primeiro; depois Linux e Mac, marcados como teste) e cria a Release com as notas de `.github/notas-versao.md`. O botão **Atualizar** dos apps instalados passa a avisar.

## Identidade visual: patrimônio do Mano Imp

O código é aberto, mas **o visual não é**. O nome **DropQuest**, a marca e o símbolo de membros do **Mano Imp**, o ícone, a paleta, as telas e todo o visual do app são **patrimônio do Mano Imp** e não estão liberados pela licença do código (GPL-3.0). Se você fizer um fork, troque nome, marca e visual antes de publicar. Detalhes em **[IDENTIDADE-VISUAL.md](IDENTIDADE-VISUAL.md)**.

A única versão oficial é a deste repositório. O app mostra em *Ajustes → Sobre* se a cópia instalada é a oficial.

## Licença

**Código** sob licença **GPL-3.0-or-later** ([LICENSE](LICENSE)), desde a versão 0.14.5 (antes era MIT). **Identidade visual** © Mano Imp, todos os direitos reservados ([IDENTIDADE-VISUAL.md](IDENTIDADE-VISUAL.md)). Fontes, ícones do jogo e dados das fontes têm as licenças e os donos listados em [NOTICE.md](NOTICE.md).
