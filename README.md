<img src="assets/icone.png" width="96" align="right" alt="Ícone do DropQuest">

# DropQuest · um projeto Impstudio

**O companheiro gratuito para Path of Exile 2: campanha, builds, Atlas, crafting e economia num app só.**

![Tela de carregamento do DropQuest](docs/telas/00-intro.png)

> 🇧🇷 O **DropQuest** é um companheiro gratuito para **Path of Exile 2**: o guia da campanha que avança sozinho, as builds com os cálculos do Path of Building, as estratégias de Atlas, um simulador de crafting e os preços do mercado, tudo num painel e num HUD discreto por cima do jogo.
>
> 🇺🇸 **DropQuest** is a free companion app for **Path of Exile 2**: a campaign guide that follows you through the acts, builds with Path of Building calculations, Atlas strategies, a crafting simulator and market prices, in one panel and a small overlay on top of the game. The app is in Portuguese and English, and reads item names in all 10 game languages.

## Impstudio

O **Impstudio** é o estúdio de desenvolvimento do **[Mano Imp](https://www.youtube.com/@ManoImp)**. É onde nascem os apps e ferramentas do canal, feitos com **codificação por IA** e **desenvolvimento manual de APIs**: a IA acelera o código e as telas, e as integrações com o jogo e com os dados da comunidade (log do jogo, arquivos de tradução, câmbio, trade, Path of Building) são desenhadas e conferidas à mão.

O DropQuest é o primeiro projeto do Impstudio. Ele usa como referência os bancos de dados públicos da comunidade, como **[poe2db](https://poe2db.tw)**, **[POE2WAY](https://www.poe2way.com)**, **[poe.ninja](https://poe.ninja/poe2)**, o **[Path of Building Community](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2)** e o **RePoE**, sempre com crédito. A lista completa está em [Créditos e fontes](#créditos-e-fontes) e no [NOTICE.md](NOTICE.md).

**Drop** é o loot, a recompensa de cada área. **Quest** é a missão, o caminho da campanha. O DropQuest junta os dois: te leva pelo jogo mostrando o que fazer, onde ir e quanto vale o que você ganha.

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

### Tradução no idioma do jogo

O ícone de tradutor, no canto do painel, troca o idioma em que os itens aparecem: português, inglês, espanhol, francês, alemão, russo, japonês, coreano, tailandês e chinês tradicional. O botão **Verificar traduções** (em Ajustes) lê os textos direto dos arquivos do jogo instalado, só para leitura, e só quando o jogo mudou num patch.

### Ajustes e Jarvimp

![Ajustes](docs/telas/11-ajustes.jpg)

- **Ajustes:** HUD, barra no jogo, atalhos, controle (PS5, Xbox, Switch Pro, 8BitDo e genéricos, com mapeamento automático igual ao da Steam), backup e atualização.
- **Jarvimp**, a lanterninha no canto da tela, é o guia do app: faz o tour pelas telas e tira dúvidas.

## Como instalar

| Sistema | Arquivo na página de Releases | Situação |
|---|---|---|
| **Windows 10/11 (64 bits)** | `DropQuest-Setup-<versão>.exe` | **Versão oficial**, completa |
| Linux (64 bits) | `DropQuest-<versão>-linux-x86_64.AppImage` | ⚠️ **Versão de teste**: pode apresentar bugs |
| Mac com chip Apple (M1 a M4) | `DropQuest-<versão>-mac-arm64.zip` | ⚠️ **Versão de teste**: por enquanto só na [1.0.0](https://github.com/manoimp/DropQuest/releases/tag/v1.0.0) |
| Mac com processador Intel | `DropQuest-<versão>-mac-x64.zip` | ⚠️ **Versão de teste**: por enquanto só na [1.0.0](https://github.com/manoimp/DropQuest/releases/tag/v1.0.0) |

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

| Teclado | Controle (segure View / Create / − / Select +) | O que faz |
|---|---|---|
| `Ctrl+F1` | ↓ | Mostra ou esconde o HUD |
| `Ctrl+F2` | | Abre ou esconde o painel |
| `Ctrl+F3` / `Ctrl+Shift+F3` | → / ← | Avança / volta um passo |
| `Ctrl+F4` | botão de cima (Y / △ / X) | HUD com a campanha ou com a build |
| `Ctrl+F5` | ↑ | Liga ou desliga o mapa da área |
| `Ctrl+F6` | RB / LB | Troca a posição do HUD |
| `Ctrl+D` | | Price Check do item no mouse |

## Segurança

O app **só lê**: o arquivo de log do jogo (`Client.txt`), os botões do controle e, no botão Verificar traduções, os arquivos de texto do jogo instalado (sem alterar nada). Ele não lê a memória do jogo, não lê a tela e não automatiza nada no jogo. A única tecla que o app manda ao jogo é a do **Price Check**: quando você aperta `Ctrl+D`, ele pede ao jogo uma cópia do item no mouse (`Ctrl+Alt+C`), uma ação por tecla apertada, como as ferramentas de preço da comunidade. Não coleta dados de ninguém; só baixa as páginas públicas das fontes abaixo quando você atualiza os dados.

## Créditos e fontes

O DropQuest foi **desenvolvido pelo Mano Imp no Impstudio**, usando referências da internet como base e bancos de dados públicos para alimentar o programa:

- **[POE2WAY](https://www.poe2way.com)**: guia dos atos (passos, prêmios, dicas e mapas das áreas), em português e inglês.
- **[poe2db](https://poe2db.tw)**: áreas, monstros, chefes e os ícones oficiais de minimapa do jogo.
- **Inspiração:** o projeto é inspirado em aplicativos e sites como [Overwolf](https://www.overwolf.com), [Maxroll](https://maxroll.gg), [Mobalytics](https://mobalytics.gg) e [POE2WAY](https://www.poe2way.com). Nenhum código deles foi copiado.

Os dados das fontes pertencem aos seus autores; o app só os lê e mostra, sempre com crédito. Mais detalhes em [NOTICE.md](NOTICE.md).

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

**Código** sob licença **GPL-3.0-or-later** ([LICENSE](LICENSE)), desde a versão 0.14.5 (antes era MIT), porque o app usa o ooz-wasm (GPL). **Identidade visual** © Mano Imp, todos os direitos reservados ([IDENTIDADE-VISUAL.md](IDENTIDADE-VISUAL.md)). Fontes, ícones do jogo e dados das fontes têm as licenças e os donos listados em [NOTICE.md](NOTICE.md).
