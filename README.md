<img src="icone.png" width="96" align="right" alt="Ícone do DropQuest">

# DropQuest · um projeto Impstudio

**Uso comercial não autorizado, email de parcerias: contatomanoimp@gmail.com**

### A lanterna que te guia pelos jogos. Nenhuma quest no escuro!

**O companheiro gratuito para Path of Exile 2: campanha, builds, Atlas, crafting e economia num app só, do jeito certo para Iniciante, Intermediário e Avançado.**

> 🧪 **Versão Beta.** O DropQuest está em Beta até o lançamento oficial, o **DropQuest 2.0**. Tudo já funciona e as atualizações chegam pelo botão **Atualizar** do app. O que mudou em cada versão está no [CHANGELOG.md](CHANGELOG.md).

## ⬇️ Baixar para Windows

### 👉 [**Baixar DropQuest-Setup-1.9.55.exe**](https://github.com/manoimp/DropQuest/releases/download/v1.9.55/DropQuest-Setup-1.9.55.exe)

**Usa Windows 10 ou 11? É só esse arquivo.** Clicou, baixou, abriu. Não precisa de mais nenhum outro da lista.

<details>
<summary>Uso Linux ou Mac (versões de teste)</summary>

| Sistema | Arquivo |
|---|---|
| Linux (64 bits) | [DropQuest-1.9.55-linux-x86_64.AppImage](https://github.com/manoimp/DropQuest/releases/download/v1.9.55/DropQuest-1.9.55-linux-x86_64.AppImage) |
| Mac com chip Apple (M1 ou mais novo) | [DropQuest-1.9.55-mac-arm64.zip](https://github.com/manoimp/DropQuest/releases/download/v1.9.55/DropQuest-1.9.55-mac-arm64.zip) |
| Mac com processador Intel | [DropQuest-1.9.55-mac-x64.zip](https://github.com/manoimp/DropQuest/releases/download/v1.9.55/DropQuest-1.9.55-mac-x64.zip) |

Ainda estão em teste e podem apresentar bugs.

</details>

### Como instalar no Windows

1. Baixe o **[DropQuest-Setup-1.9.55.exe](https://github.com/manoimp/DropQuest/releases/download/v1.9.55/DropQuest-Setup-1.9.55.exe)**, a versão mais nova.
2. Abra o arquivo baixado. Se o Windows mostrar **"O Windows protegeu o computador"**, clique em **Mais informações → Executar assim mesmo** (aparece porque o app é novo e não tem assinatura paga).
3. Escolha a pasta (ou deixe a sugerida) e siga o instalador até o fim. O DropQuest abre sozinho com a tela de abertura do Impstudio e depois fica na **bandeja do Windows**, perto do relógio.
4. Na primeira vez, escolha **como você joga** (Iniciante, Intermediário ou Avançado). O app acha sozinho o log do Path of Exile 2 na Steam; se não achar, aponte o arquivo `Client.txt` em **Ajustes**. Depois, o menu **Guias** explica botão por botão, e nele o botão **Fazer Tour pelo Aplicativo** mostra cada tela.
5. Jogue em **janela** ou **tela cheia sem bordas** para o HUD aparecer por cima do jogo.

**Atualizar:** quando sair uma versão nova, o botão **Atualizar** (na barra de baixo) acende. É só clicar: o app baixa, instala e abre de novo, sem perder builds, notas e progresso.

Linux e Mac têm **versões de teste**: veja o passo a passo em [Como instalar](#como-instalar), mais abaixo.

![Abertura do DropQuest](docs/telas/00-intro.png)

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

O passo da campanha em frase simples, a sua build e como saber se um item presta, com o **Jarvimp** lembrando do que fazer. No menu **Tenho uma dúvida**, as perguntas de todo iniciante por assunto, com resposta curta. Terminou a campanha? A aba **Fim de jogo** ensina o primeiro contato com o endgame em 12 passos curtos.

| Meu próximo passo | Tenho uma dúvida |
|---|---|
| ![Meu próximo passo](docs/telas/16-proximo-passo.jpg) | ![Tenho uma dúvida](docs/telas/17-duvidas.jpg) |

### Intermediário: Meu farm

O ciclo do farm numa tela só: o **Top 5** do mercado com "Farmar esta", a **estratégia ativa** passo a passo, o tempo de cada mapa, o **loot que você checou hoje** e o resumo da build. Pegou o ritmo? O botão **Completei o Intermediário** libera o app completo.

![Meu farm](docs/telas/18-meu-farm.jpg)

## Um tour pelas telas

![Entrada do Path of Exile 2](docs/telas/27-entrada.jpg)

### Menu em Dark ou White

![O menu em White](docs/telas/25-menu-white.jpg)

- **Todas as telas à vista:** o menu fica numa barra só, com o foguinho do Jarvimp ao lado do nome.
- **Dark ou White:** uma chave no próprio menu troca a cor do app e da barra dentro do jogo. A escolha fica guardada.

### Campanha e HUD

![Campanha](docs/telas/01-campanha.jpg)

- **Anda sozinha.** Os atos, passo a passo, com o prêmio de cada área. O app lê o log do jogo e, quando você entra na próxima área, o passo muda sozinho.
- **Cronômetros de treino e speedrun:** o tempo de cada ato comparado com o seu melhor (verde abaixo, vermelho acima), e o total da campanha embaixo do Ato 6.

| HUD com a campanha | HUD com a build |
|---|---|
| ![HUD com a campanha](docs/telas/02-hud-campanha.jpg) | ![HUD com a build](docs/telas/03-hud-build.jpg) |

- **HUD por cima do jogo:** o passo da campanha ou as gemas da build, com PIN, opacidade, tamanho e posição do seu jeito. Só aparece com o jogo na frente.
- **Barra no jogo:** a barrinha do DropQuest abre as telas do app sem sair do jogo. Recolhida, fica só o foguinho ao lado do minimapa.
- **Segure ESC** para abrir o painel por cima do jogo; um toque rápido continua indo para o jogo.

<sub>Imagens ilustrativas: o HUD do app aplicado sobre uma cena do jogo.</sub>

### Drop Builder

![Drop Builder](docs/telas/06-drop-builder.jpg)

O planejador com o **motor de cálculo do Path of Building PoE2** rodando dentro do app: DPS, vida, defesas, resistências e o maior golpe que você aguenta. Aceita código do PoB, link do pobb.in, poe.ninja ou Pastebin, e gera um código DropQuest para compartilhar.

| Equipamentos por fase | Gemas por fase |
|---|---|
| ![Equipamentos por fase](docs/telas/23-builder-equipamentos.jpg) | ![Gemas por fase](docs/telas/07-builder-gemas.jpg) |

![Árvore de passivas](docs/telas/08-builder-arvore.jpg)

- **Uma build, todas as fases:** equipamentos, gemas e árvore do **Ato 1 ao 6, Early, Mid e Endgame**. Cada fase começa com o que a anterior tinha.
- **Do encaixe vazio para o Crafting:** a bigorna abre o Crafting no tipo certo, e a peça pronta volta para a build.
- **Notas em cada tela**, gerais ou de uma fase, que vão junto no código do DropQuest.
- **Presets de arma com cor:** **I** em vermelho, **II** em verde e **I/II** em amarelo.
- **Árvore da 1.0** com a ascendência e os bônus de campanha no centro, como no jogo.

### Drop Lab

A casa das suas builds, com um cartão para cada classe: colorida se você tem build dela, em preto e branco se ainda não tem.

- **Builds para Iniciar:** vídeos recomendados para começar a liga.
- **Minhas Builds:** crie do zero, já na classe escolhida, ou importe um PoB do poe.ninja, um link do PoB ou um código do DropQuest. Dali você edita, salva, leva para o HUD e gera o código ou o link para dividir.
- **Builds de HUD:** escolha o que aparece no jogo: a janela das gemas de cada ato e o quadradinho da árvore de passivas, com zoom.
- **Builds Favoritas:** as builds da Comunidade que você favoritou e os links das que você gosta, por classe. 
- **Meu Personagem Atual:** traga o seu personagem do poe.ninja para uma aba só dele e veja o que falta para o Endgame da build. A build não muda.
- **Builds da Comunidade:** veja, favorite e copie as builds de outros jogadores, sem login. Para publicar as suas ou curtir com a estrela, entre com o Discord. Cada build tem um link para compartilhar, que abre no DropQuest.

![Drop Lab, Minhas Builds](docs/telas/04-drop-lab.jpg)

| A build aberta | Builds de HUD |
|---|---|
| ![A build aberta](docs/telas/04-builds.jpg) | ![Builds de HUD](docs/telas/05-builds-arvore.jpg) |

### Crafting

![Crafting](docs/telas/10-crafting.jpg)

Um simulador para testar currencies, essências e presságios sem gastar nada, com a chance de cada modificador, o equipamento completo e o inventário. **Ctrl+C no jogo** traz o seu item para cá, em português ou em inglês, e cada **soquete mostra o nome, o ícone e o efeito** do que está engastado.

### Receitas de craft

![Receitas de craft](docs/telas/19-receitas.jpg)

Aprenda o craft do **Básico ao Avançado**, passo a passo, com as mesmas regras do simulador. Cada passo tem **"O que é?"** (o Jarvimp explica) e o botão **Testar no simulador**. Dá para salvar as suas próprias receitas.

### Economia e Price Check

![Economia](docs/telas/12-economia.jpg)

Os preços do câmbio do Path of Exile 2, atualizados de hora em hora: moedas, fragmentos, essências, runas, presságios, únicos e mais. Funciona em Standard, Hardcore, SSF e nas ligas privadas.

| Histórico de preço | Price Check |
|---|---|
| ![Histórico de preço](docs/telas/14-economia-item.jpg) | ![Price Check](docs/telas/15-price-check.jpg) |

- **Price Check:** com o item no mouse dentro do jogo, aperte **Ctrl+D**. A janelinha mostra o item, os afixos com o tier e quanto ele vale, somando vida, resistências e dano como os compradores procuram. Também testa runas e catalisadores e diz se **compensa** gastar. Funciona com o jogo em português, inglês e outros 8 idiomas.
- **Comparar item:** aperte **Ctrl+Shift+D** e veja o que melhora (▲ verde) e o que piora (▼ vermelho) na sua build antes de trocar.

### Drop Atlas

![Drop Atlas](docs/telas/09-drop-atlas.jpg)

- **Estratégias de Atlas:** monte a sua clicando nas passivas ou importe uma pronta, com o caminho de evolução passo a passo e as árvores de Ritual, Abismo, Fenda, Expedição, Delírio e Incursion na mesma tela.
- **Mestres do Atlas** com as habilidades de cada um, e a **Genesis Tree** com salvar, importar e exportar por código.

#### Expedição

![Receitas de runas da Expedição](docs/telas/28-expedicao.jpg)

- **Receitas de runas com preço:** diga como está a pedra e veja o que vale mais a pena gravar nela, na sua liga.
- **Aprender** em três níveis, com pedras de verdade, e **Ilhas e boatos** para saber que ilhas existem na área.
- **Sagas:** o que cada uma garante e quanto vale agora.

#### Templo de Atziri

![Templo de Atziri](docs/telas/26-templo.jpg)

- **Receitas prontas** para Iniciante, Intermediário e Avançado: o app monta o templo peça por peça e explica por que funciona.
- **A chave da Atziri:** coloque a Câmara de Acesso Real e leve o caminho até ela para destrancar a porta. Um quadradinho verde marca cada ligação entre salas.
- **Montagem manual** com as regras do jogo: as casas onde cada sala cabe ficam em verde. Dá para salvar, copiar o código e importar links de outro editor.
- **Pedras-guia e Tábuas:** o que procurar ao rolar, com variantes para cada fase do farm e o **regex** pronto para a busca do jogo.
- **Tempo por mapa** contado pelo log, com as médias da sessão.

### Top 5 mecânicas

![Top 5 mecânicas](docs/telas/11-top5.jpg)

As mecânicas do endgame onde o mercado está pagando mais agora: volume, tendência de 7 dias e os drops mais negociados de cada uma, com o guia de farm.

### Wiki

![Wiki](docs/telas/24-wiki.jpg)

Mais de 6.500 páginas de Path of Exile 2 dentro do app, em português e inglês: gemas, itens únicos, bases, moedas, áreas, classes, mecânicas e termos. A busca aceita português, inglês, sem acento e com erro de digitação, e cada página leva às outras ligadas a ela. E em qualquer tela do app, passar o mouse em cima de um item ou gema mostra tudo isso num cartão.

### Filtro de itens e Glossário

| Filtro de itens | Glossário |
|---|---|
| ![Filtro de itens](docs/telas/21-filtro.jpg) | ![Glossário](docs/telas/20-glossario.jpg) |

- **Filtro de itens:** o passo a passo para montar o seu filtro no FilterBlade.
- **Glossário e "Pergunte ao Jarvimp":** clique numa palavra, em qualquer tela, e o Jarvimp explica.

### O app se conserta e se atualiza

![Dados do jogo e Banco de Dados](docs/telas/22-dados-do-jogo.jpg)

- **Verificar e corrigir:** confere o app inteiro e corrige ícone, nome, tradução ou efeito que esteja faltando.
- **Atualizar Banco de Dados:** saiu patch novo? Um clique traz os itens novos para dentro do app.
- **Português e inglês:** o ícone de tradutor, no canto do painel, troca o idioma do app e dos itens.
- **Ajustes:** nível do jogador, HUD, atalhos, controle (PS5, Xbox, Switch Pro, 8BitDo e genéricos), backup e atualização.

## Jogos a caminho

**No Rest for the Wicked** é o próximo jogo e já tem lugar reservado no menu do app. **Diablo IV** está em espera e vem depois. Quando saírem, o botão **Atualizar** avisa.

## Do tamanho certo em qualquer monitor

O DropQuest ocupa a mesma proporção da tela em **1080p, 2K, 4K e ultrawide**: o painel, o HUD e as janelinhas crescem junto com o monitor, respeitando a escala do Windows. No ultrawide bem largo, o conteúdo fica centralizado.

## Como instalar

| Sistema | Arquivo na página de Releases | Situação |
|---|---|---|
| **Windows 10/11 (64 bits)** | `DropQuest-Setup-1.9.55.exe` | **Versão principal** (Beta), completa |
| Linux (64 bits) | `DropQuest-1.9.55-linux-x86_64.AppImage` | ⚠️ **Versão de teste**: pode apresentar bugs |
| Mac com chip Apple (M1 a M4) | `DropQuest-1.9.55-mac-arm64.zip` | ⚠️ **Versão de teste**: pode apresentar bugs |
| Mac com processador Intel | `DropQuest-1.9.55-mac-x64.zip` | ⚠️ **Versão de teste**: pode apresentar bugs |

### Windows

1. Baixe o **[DropQuest-Setup-1.9.55.exe](https://github.com/manoimp/DropQuest/releases/download/v1.9.55/DropQuest-Setup-1.9.55.exe)**.
2. Rode o instalador. O Windows pode mostrar "O Windows protegeu o computador" porque o app é novo e não tem assinatura paga: clique em **Mais informações → Executar assim mesmo**.
3. O DropQuest abre com a tela de abertura do Impstudio e fica na bandeja do Windows, perto do relógio. Ele acha sozinho o log do jogo na Steam (ou escolha o `Client.txt` em **Ajustes**).
4. Jogue em **janela** ou **tela cheia sem bordas**, para o HUD aparecer por cima do jogo.

Quando sair uma versão nova, o app avisa e o botão **Atualizar** (na barra de baixo) acende. Sem versão nova, ele fica travado. Também dá para atualizar pelo menu da bandeja. Se um dia o app não conseguir abrir direito, ele percebe sozinho e baixa e instala a versão corrigida (resgate).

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

O app não coleta dados de quem só usa as telas dele. A única exceção é opcional: para **compartilhar builds com a comunidade** (publicar ou dar estrela), você entra com o Discord, e o servidor do DropQuest guarda a sua identificação, o nome e a foto do Discord, as builds que você publicou, as estrelas e as denúncias. Ele nunca recebe a senha, o e-mail, as mensagens ou a lista de servidores. Ver e copiar builds não precisa de login. Para apagar tudo, use **Minhas publicações → Apagar minha conta**; se a conta tiver sido bloqueada, fica só a identificação, para o bloqueio continuar valendo. Viu algo que parece fora das regras? Abra uma *Issue* aqui no GitHub.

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
- **[poe.gnejs.app](https://poe.gnejs.app/poe2/expedition/sagas)**: as páginas de Expedição que inspiraram a tela da Expedição. O código e o desenho do DropQuest são próprios.
- **[Atziri Temple Planner](https://tetriszocker.github.io/atziri-temple-editor/)**, do Tetriszocker: o planejador que inspirou o Templo de Atziri. O código, o gerador e o desenho do DropQuest são próprios.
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

## Uso gratuito, uso comercial não autorizado

- ✅ **O uso é gratuito**, inclusive em vídeos e lives.
- 🚫 **Uso comercial não autorizado:** não pode vender, alugar, cobrar pelo acesso nem colocar o DropQuest em produto pago.
- 🚫 É proibido usar o nome, os logos ou o Jarvimp em outro produto, ou pedir dinheiro em nome do projeto.
- 🤝 **Parcerias e autorizações:** contatomanoimp@gmail.com
- ❤️ **Quer apoiar?** É opcional, e o apoio mensal é pelo Apoia.se oficial do Impstudio: [apoia.se/manoimp](https://apoia.se/manoimp)

As regras completas estão no [LICENSE](LICENSE). O código do projeto é fechado.

## Autoria e proteção

O DropQuest é **obra do Mano Imp (Impstudio)** e é **gratuito para usar**. O código não é aberto, e esta página traz só o que você precisa: o **instalador**, as novidades e os créditos.

| Pode | Não pode sem autorização |
|---|---|
| Baixar, instalar e usar de graça | Copiar, modificar, vender ou republicar o app |
| Mostrar em vídeos e lives | Usar o código, os dados organizados ou as telas em outro programa |
| Compartilhar o link desta página | Tirar os créditos ou se passar pelo DropQuest oficial |

- **O app é marcado.** Os arquivos levam marcas de autoria, visíveis e não visíveis, com uma **assinatura digital** que só o autor consegue criar. Se uma cópia aparecer por aí, dá para provar de onde ela saiu.
- **Só existe um lugar oficial:** esta página. O app mostra em *Ajustes → Sobre* se a sua cópia é a oficial.
- **Versões antigas:** até a 1.9.2 o código foi publicado com licença aberta, e essas versões continuam com os termos delas.

Os termos completos estão no [LICENSE](LICENSE) e os detalhes do visual em [IDENTIDADE-VISUAL.md](IDENTIDADE-VISUAL.md).
