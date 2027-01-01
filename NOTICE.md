# Créditos e avisos

**DropQuest** foi desenvolvido pelo **Mano Imp** no **Impstudio**, usando referências da internet como base e bancos de dados públicos para alimentar o programa. Este arquivo tem quatro partes:

1. [Softwares e bibliotecas](#1-softwares-e-bibliotecas): o que roda dentro do app e o que foi usado para construí-lo.
2. [Dados](#2-dados): de onde vem cada informação que o app mostra.
3. [Arte e marcas](#3-arte-e-marcas): imagens, ícones, fontes e marcas de terceiros.
4. [Agradecimentos diretos](#4-agradecimentos-diretos): a todos que tornaram o DropQuest possível.

---

## 1. Softwares e bibliotecas

### Dentro do app

| Software | Para que serve no DropQuest | Licença |
|---|---|---|
| **Electron** (https://www.electronjs.org) | A base do app: as janelas, o painel e o HUD | MIT |
| **electron-updater** e **electron-builder** (https://www.electron.build) | O botão Atualizar e os instaladores de Windows, Linux e Mac | MIT |
| **Path of Building Community PoE2** (https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2), © David Gowor e colaboradores | O motor de cálculo do Drop Builder (DPS, vida, defesas, resistências). O app baixa o código do GitHub oficial na primeira vez que o Drop Builder é usado (e nas atualizações) e o roda sem alterações | MIT (texto em `data/LICENCA-PathOfBuilding.txt`) |
| **Path of Building Community PoE2, suporte às Timeless Jewels** (commit 9d981c8) | A mudança oficial que faz o motor entender a Heroic Tragedy e a Undying Hate (src/builder/timeless-pob.json) e a tabela das joias, baixada do mesmo GitHub quando o jogador pede | MIT |
| **LuaJIT** (lua51.dll) e **lua-utf8** | Rodam o código do Path of Building. No Windows vêm junto com ele; no Linux o app leva o LuaJIT compilado pela conda-forge (https://anaconda.org/conda-forge/luajit, licença em src/builder/linux), e converte na memória alguns trechos do código do Path of Building para a escrita que esse LuaJIT entende | MIT |
| **vcruntime140.dll** (Visual C++ da Microsoft) | O LuaJIT do Windows precisa dele. Vem junto com o Path of Building e é baixado do mesmo repositório | Microsoft, arquivo redistribuível |
| **koffi** (https://koffi.dev) | Carrega o LuaJIT do Path of Building e diz ao app qual programa está na frente | MIT |
| **three.js** (`src/renderer/lib/three`, https://threejs.org), © 2010-2024 three.js authors | Desenha o Jarvimp, o guia do app, em 3D | MIT |

### Para construir o app

| Ferramenta | Para que foi usada |
|---|---|
| **Node.js** (https://nodejs.org) | Os scripts que geram os dados do app (`scripts/*.js`) e os testes (`npm run check`) |
| **Python** (https://www.python.org) com **Pillow**, **texture2ddecoder** e **zstandard** | Converter a arte da árvore de passivas e dos Mestres (`scripts/*.py`) |
| **Git** e **GitHub** (https://github.com) | O código, as versões e as Releases |
| **GitHub Actions** | Monta o app de Windows, Linux e Mac a cada versão (`release.yml`), roda os testes (`teste.yml`) e atualiza o servidor de preços (`precos.yml`, ramo `precos`) |
| **Claude Code** (https://claude.com/claude-code), da Anthropic | A codificação por IA do Impstudio: código, telas e revisões, sempre conferidos pelo Mano Imp |

---

## 2. Dados

Os dados pertencem aos seus autores; o app só os lê e mostra, sempre com crédito. **O DropQuest não abre nem lê os arquivos do jogo instalado**: o único arquivo do jogo que ele lê é o log (`Client.txt`).

### Grinding Gear Games (dados oficiais)

- **Árvore de passivas 1.0** (`data/arvore.json`, gerado por `scripts/gerar-arvore-ggg.js`): o export oficial **poe2-skilltree-export** (https://github.com/grindinggear/poe2-skilltree-export), com posições, nomes, bônus, ligações e ascendências, e os desenhos oficiais desse export (ícones, efeitos e molduras das passivas novas da 1.0, em `assets/arvore-jogo/*-ggg.webp`). Dados e arte © Grinding Gear Games, usados como o export indica para desenvolvedores.
- **Trade oficial do Path of Exile 2** (https://www.pathofexile.com/trade2): o Price check e o Custo da build pesquisam itens parecidos no trade, respeitando o limite de pedidos que o site informa.
- **Conta do trade** (Ajustes, opcional): a pessoa entra na página **oficial** de login do pathofexile.com, numa janela do app com sessão própria. O app **nunca lê, guarda nem mostra a senha ou o cookie**; quem guarda a sessão é o próprio navegador interno, e "Sair da conta" apaga tudo. Serve só para os anúncios com "Ir ao hideout" (`src/conta-poe.js`).
- **Notícias oficiais** (RSS do pathofexile.com): títulos e links usados pela pesquisa do Jarvimp. O "o que é X?" do Jarvimp usa só o **POE2WAY** (o item no catálogo do app ou a página do termo, com link para a ficha).
- **Tradução PT-BR/EN**: textos oficiais do Path of Exile 2, obtidos pelo banco de dados do POE2WAY (abaixo).

### POE2WAY (https://www.poe2way.com)

O que o DropQuest usa hoje são três coisas, todas com crédito. Nenhum código do POE2WAY é usado.

1. **Banco de dados**
   - Bases, modificadores e tiers dos itens, e nomes da Economia.
   - **Crafting** (`data/craft.json`, `scripts/gerar-craft.js`): modificadores, tiers, bases e regras do **simulador de crafting do POE2WAY**, com dados do jogo. As chances de cada modificador são **estimativas da comunidade** (poe2db, Krakenbul, Prohibited Library): a GGG não publica os pesos reais, então as porcentagens do app são aproximadas (≈).
   - **Desenhos dos itens únicos** (`data/unicos-icones.json`, `scripts/gerar-icones-unicos.js`): o app baixa só quando precisa mostrar o item e guarda nos dados do usuário. Sem ela, a arte do poe2db.
2. **Tradução PT-BR**
   - Nomes e bônus em português das gemas, passivas e ascendências (`data/traducoes-pt.json`, `scripts/gerar-traducoes.js`); os bônus das passivas pequenas são traduzidos pelas mesmas frases.
   - Nomes das bases e linhas dos modificadores dos itens em português e inglês (`data/itens-pt.json`, `scripts/gerar-itens-pt.js`). O botão *Atualizar tradução* de Ajustes baixa de novo as mesmas páginas públicas.
   - Nomes e textos de únicos, patuás, Joias Atemporais e Waystones que faltavam em português.
   - **Wiki**: nomes de áreas e personagens, com ato e nível (`data/wiki-mundo.json`, `scripts/gerar-wiki-mundo.js`), e as fichas de gemas e únicos que completam os dados do app (`scripts/calibrar-dados.js`). Os textos sobre termos, classes e mecânicas (`src/wiki-textos.js`) são nossos.
3. **Guia dos atos**: os passos, prêmios e dicas da campanha. Os textos que vêm dentro do app (`data/campanha.json`) são um resumo feito a partir desse guia; o botão *Atualizar dados* lê o guia público de novo.

### poe2db (https://poe2db.tw)

Conteúdo do site sob CC BY-NC-SA 3.0, salvo indicação em contrário.

- Áreas, monstros e chefes.
- **Waystones e Tábuas** (`data/waystones.json`): mods, tábuas, mapas e biomas. O regex da busca do jogo é montado pelo próprio DropQuest a partir desses textos.
- **Patuás** (`data/patuas.json`): duração, cargas, efeito, gatilho e nível.
- **Descrições em PT-BR** de gemas, currencies, presságios e runas (`data/descricoes-pt.json`, `scripts/baixar-descricoes-pt.js`) e **tags das gemas** (`data/tags-pt.json`, `scripts/baixar-tags-pt.js`): textos oficiais do jogo em português.
- O CDN do poe2db serve a arte dos itens, gemas e passivas (ver Arte e marcas).

### Path of Building Community PoE2 (MIT)

- A árvore das versões até a 0.5 (`scripts/gerar-arvore.py`) e a arte em alta resolução das passivas que já existiam (`assets/arvore-jogo/`, convertida de `src/TreeData` por `scripts/gerar-arvore-jogo.py`).
- Modificadores das **joias únicas** (`data/unicos.json`, `scripts/gerar-unicos.js`) e das **Joias Atemporais**.
- **Descrições em inglês** de gemas, currencies, presságios e runas (`data/descricoes-en.json`).

### Outras fontes de dados

- **Completar o que falta** (Ajustes → Dados do jogo e Banco de Dados, `src/completar-dados.js`): onde o POE2WAY ainda não tem o ícone, o nome, o texto ou o item, o app usa as listas públicas do **trade oficial** da Grinding Gear Games (nomes nos dois idiomas) e os arquivos do jogo publicados pelo **RePoE** (ícones, tipos e os efeitos de runas, núcleos e ídolos, `data/engastes.json`).
- **RePoE** (https://github.com/repoe-fork/repoe-fork): dados extraídos do jogo para os nomes e ícones das gemas (`data/gemas.json`), a arte das joias únicas e os nomes internos das passivas que vêm nos arquivos .build.
- **ExileData** (https://data.exiledata.dev): a árvore do Atlas (`data/atlas.json`, Path of Exile 2 0.5.5.10) e a **Genesis Tree** (`data/genesis.json`, árvore BrequelTree).
- **Path of Exile 2 Wiki** (https://www.poe2wiki.net, conteúdo sob CC BY-NC-SA 3.0): os retratos "<Nome> portrait.png" das ascendências no centro da árvore.
- **vaal.tools** (https://vaal.tools): a lista do que é novo no patch que veio com o app (`data/novidades-patch.json`).
- **poe.ninja** (https://poe.ninja): preços de moedas e itens da Economia, do Top 5 mecânicas, do Price check e do Custo da build (Currency Exchange da GGG), lidos pelo servidor de preços do DropQuest.
- **Atualizar Banco de Dados** (Ajustes): o próprio usuário baixa de novo, com calma (um pedido por vez, pausa entre eles, User-Agent "DropQuest" e cache), só o banco de itens público do **POE2WAY** (https://www.poe2way.com/db/pt-BR), em PT-BR e em inglês: listas de cada tipo de item, a ficha das gemas novas (tags), os ícones novos, o simulador de crafting e a tradução. A tela mostra só uma barrinha, sem citar a fonte: o crédito fica aqui. Tudo fica na pasta de dados do usuário (`banco/`), nunca dentro do app instalado. Código: `src/banco-dados.js`.

### Serviços e importações

- **Maxroll** (https://maxroll.gg): quando o usuário cola o link de um planner, o app lê a estratégia de Atlas ou o SET-UP de Waystones e Tábuas daquele link. O set-up de Waystones do app segue o formato desse planner.
- **Mobalytics** (https://mobalytics.gg): o app lê o arquivo de build que o usuário baixa no site (Download Build File) e a lista de passivas do Atlas da build.
- **pobb.in**, **pob.codes** e **Pastebin**: o Drop Builder aceita links desses sites para importar um código do Path of Building. No **pobb.in** (https://pobb.in) o botão **Gerar link curto** também guarda a build, só quando o usuário pede e confirma, pelo mesmo envio que o Path of Building usa. Código: `src/link-build.js`.
- **Discord** (https://discord.com): login opcional das Builds da Comunidade, só com a permissão `identify` (identificação, nome e foto). As builds publicadas ficam no servidor do DropQuest, no **Cloudflare Workers**. Código: `src/comunidade.js` e `servidor/comunidade`.
- **FilterBlade** (https://www.filterblade.xyz) e o **filtro NeverSink** (https://github.com/NeverSinkDev, Twitch https://www.twitch.tv/neversink): a aba Filtro de itens é só um guia que leva ao site. O DropQuest não cria, não baixa e não altera filtros. FilterBlade é um site de fã, sem vínculo com a Grinding Gear Games.
- **DecAPI** (https://decapi.me): status ao vivo, jogo e foto dos canais da Twitch na aba Parceiros (só dados públicos, sem login).
- **OpenAI** (https://openai.com, opcional): o Jarvimp só usa a API da OpenAI se o usuário colocar a própria chave em Ajustes.

---

## 3. Arte e marcas

### Arte de Path of Exile 2 (© Grinding Gear Games)

- Ícones de gemas e passivas das builds importadas: obtidos pelo poe2db e guardados na pasta de builds do usuário.
- Arte dos itens únicos no Drop Builder: obtida pelo poe2db (uma vez por item) e guardada em `icones-unicos.json` na pasta do usuário.
- Retratos das ascendências e classes do Drop Builder (`assets/arvore-jogo/retratos/`): ilustrações oficiais obtidas pelo poe2db.
- Ícones dos prêmios (`assets/premios/`) e das mecânicas (`assets/mecanicas/`: Abismo, Poço das Almas, Essência, Ritual, Breach, Delirium): obtidos pelo poe2db.
- Emblemas dos Mestres e ícones das habilidades (`assets/mestres/emblemas`, `icones`).
- Cartões dos Mestres (`assets/mestres/cartao`): artes enviadas pelo Mano Imp com os mestres do Path of Exile 2, do joelho para cima.

### Outras artes

- **Centro da árvore** (`assets/arvore-jogo/centro/`, gerado por `scripts/gerar-centro-arvore.py`): a moldura oficial do círculo vem do **poe2-skilltree-export** da Grinding Gear Games; os medalhões dos bônus de campanha usam os ícones dos itens de missão do jogo (via **RePoE**), repintados em osso e dourado, e cinco desenhos próprios.
- **Emblemas das classes** (`assets/arvore-jogo/emblemas/`): os símbolos oficiais das 12 classes de Path of Exile 2 (© Grinding Gear Games), da página do jogo em pathofexile2.com, usados no Drop Lab.
- **Ícones dos jogos** (`assets/jogos/`): ícones oficiais de Path of Exile 2 (© Grinding Gear Games) e Diablo IV (© Blizzard Entertainment), obtidos da Steam e usados só para identificar o jogo no menu.
- **FilterBlade** (`assets/filtro/filterblade-logo.png`): o ícone do site é do FilterBlade, usado só para apresentar o site com crédito.
- **Lumerius** (`assets/filtro/fundo-lumerius.webp`): arte oficial de Path of Exile 2 (© Grinding Gear Games), enviada pelo Mano Imp, usada na entrada do Path of Exile 2 e, desfocada, no fundo da aba Filtro de itens. O logo do jogo na entrada (`assets/jogos/poe2-logo.webp`) também é © Grinding Gear Games.
- **Jarvimp** (guia do app, uma lanterna com um espírito de chama): personagem original do DropQuest, desenhada em código (voxel).
- **Símbolo de membros do canal Mano Imp** (`assets/simbolo-membros.png`): marca do canal Mano Imp, usada só na tela de introdução.

- **Ícones das abas do Drop Atlas** (`assets/abas/`): arte oficial de Path of Exile 2 (© Grinding Gear Games), obtida pelo poe2db.
- **Templo de Atziri** (`assets/templo/`): ícones das salas, do Medalhão e de Atziri, arte oficial de Path of Exile 2 (© Grinding Gear Games), obtidos pelo poe2db, de onde vêm também os nomes e os números das salas. O planejador foi inspirado no **Atziri Temple Planner**, do [Tetriszocker](https://tetriszocker.github.io/atziri-temple-editor/); o código, o gerador e o desenho do DropQuest são próprios.
- **Expedição** (`src/expedicao-dados.js`, `assets/expedicao/`): receitas de runas, nomes, boatos das ilhas e ícones das runas e das sagas, dados e arte oficiais de Path of Exile 2 (© Grinding Gear Games), obtidos pelo poe2db. Os preços são os da Economia do app (poe.ninja). A tela foi inspirada nas páginas de Expedição de [poe.gnejs.app](https://poe.gnejs.app/poe2/expedition/sagas), de onde vêm notas da comunidade sobre as ilhas e as sagas; o código e o desenho do DropQuest são próprios.

### Fontes tipográficas

- **League Gothic** (The League of Moveable Type): SIL Open Font License 1.1.
- **Poppins** (Indian Type Foundry): SIL Open Font License 1.1.

### Marcas

- Path of Exile e Path of Exile 2 são marcas da Grinding Gear Games. Este projeto é feito por um fã, sem fins comerciais, e não é afiliado, patrocinado nem aprovado pela Grinding Gear Games.
- *This product isn't affiliated with or endorsed by Grinding Gear Games in any way.*
- Diablo e Diablo IV são marcas da Blizzard Entertainment; o DropQuest não é afiliado à Blizzard.
- **No Rest for the Wicked** é marca da **Moon Studios**; o logo e a arte da tela "Em breve" são material de divulgação do jogo.
- Twitch é marca da Twitch Interactive, Inc. Overwolf, Maxroll, Mobalytics, FilterBlade e os demais nomes citados pertencem aos seus donos.

---

## 4. Agradecimentos diretos

O DropQuest só existe porque muita gente construiu, de graça e com carinho, as ferramentas e os dados que ele usa. **Muito obrigado, de coração, a cada um de vocês.**

### Ao jogo

- **Grinding Gear Games**, por criar Path of Exile e Path of Exile 2, por abrir o export da árvore de passivas e o trade para a comunidade e por deixar claras as regras para ferramentas de terceiros.

### Aos softwares que rodam o app

- **Electron** e **electron-builder**, que transformam o DropQuest num app de verdade para Windows, Linux e Mac.
- **Path of Building Community** (David Gowor, LocalIdentity, Wires77 e todos os colaboradores), cujo motor de cálculo é o coração do Drop Builder.
- **LuaJIT**, **lua-utf8** e **koffi**, que deixam o Path of Building rodar dentro do app.
- **three.js**, que dá vida ao Jarvimp.
- **Exiled Exchange 2** (Kvan7, https://github.com/Kvan7/Exiled-Exchange-2) e **Awakened PoE Trade** (SnosMe), ambos MIT: o jeito de o Price check somar os totais do item e escolher os filtros foi inspirado neles. O código do DropQuest é próprio. Os textos do jogo em outros idiomas (`data/idiomas`, gerados por `scripts/gerar-idiomas-jogo.js`) vêm dos dados do Exiled Exchange 2, com a licença em `data/idiomas/LICENCA.txt`.
- **The League of Moveable Type** (League Gothic) e **Indian Type Foundry** (Poppins), pelas fontes.

### A quem alimenta o app com dados

- **POE2WAY**, pelo banco de dados, pela tradução em português e pelo guia dos atos: a base de quase tudo que o DropQuest mostra em PT-BR.
- **poe2db**, pelos dados, textos e artes que ajudam a comunidade inteira.
- **poe.ninja**, pelos preços do mercado.
- **RePoE**, **ExileData**, **Path of Exile 2 Wiki** e **vaal.tools**, pelos dados abertos do jogo.
- **Krakenbul** e **Prohibited Library**, pelas estimativas de crafting da comunidade.
- **Maxroll**, **Mobalytics**, **pobb.in**, **pob.codes** e **Pastebin**, por deixarem as builds e estratégias viajarem até o app.
- **FilterBlade** e **NeverSink**, pelo filtro de itens que a comunidade inteira usa.
- **DecAPI**, pelo status das lives na aba Parceiros.

### A quem inspirou

Nenhum código destes projetos foi usado; eles mostraram o caminho.

- **Overwolf**: a ideia de um companheiro por cima do jogo, com HUD e painel.
- **Exile UI**, de **Lailloken** (https://github.com/Lailloken/Exile-UI): o overlay da comunidade que inspirou o HUD por cima do jogo, a leitura do log e o acompanhamento de mapas.
- **Solved Exile** (https://solvedexile.com): a ideia de reunir guias e ferramentas de Path of Exile 2 num lugar só. Nenhum dado do Solved Exile é usado no app.
- **Maxroll**: os planners de Atlas e de estratégia de farm (Waystones e Tábuas) que serviram de modelo.
- **Mobalytics**: os guias de build por ato.
- **POE2WAY**: o guia de campanha e o simulador de crafting.

### A quem ajudou a construir

- **Node.js**, **Python**, **Pillow**, **Git**, **GitHub** e **GitHub Actions**, as ferramentas de todos os dias do Impstudio.
- **Claude Code**, da **Anthropic**, parceiro de codificação por IA do Impstudio em cada versão do DropQuest.
- **A comunidade do canal Mano Imp** e todo mundo que testou, mandou print, reportou erro e sugeriu melhorias.
