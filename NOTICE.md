# Créditos e avisos

**DropQuest** foi desenvolvido pelo **Mano Imp**, usando referências da internet como base e bancos de dados públicos para alimentar o programa.

## Dados

- **POE2WAY (https://www.poe2way.com): o que o DropQuest usa hoje.** São três coisas, todas com crédito:
  1. **Banco de dados:** bases, modificadores e tiers dos itens, itens únicos (textos e a arte de cada um), dados do simulador de crafting e nomes da Economia.
  2. **Tradução PT-BR:** nomes e textos em português de itens, modificadores, gemas, passivas, ascendências, patuás e Waystones (textos oficiais do jogo, pelo banco de dados do site). O botão *Atualizar tradução* de Ajustes baixa de novo essas páginas públicas.
  3. **Guia dos atos:** os passos, prêmios e dicas da campanha (`data/campanha.json` e o botão *Atualizar dados*).
  Nenhum código do POE2WAY é usado. O detalhe de cada arquivo está nos itens abaixo.
- **POE2WAY** (https://www.poe2way.com): guia dos atos de Path of Exile 2 (passos, prêmios e dicas). O app lê o guia público quando o usuário clica em *Atualizar dados* e mostra o conteúdo com crédito. Os textos que vêm dentro do app (`data/campanha.json`) são um resumo feito a partir desse guia.
- **poe2db** (https://poe2db.tw): áreas, monstros e chefes. Conteúdo do site sob CC BY-NC-SA 3.0, salvo indicação em contrário.

- **Árvore de passivas 1.0** (`data/arvore.json`, gerado por `scripts/gerar-arvore-ggg.js`): o export oficial da **Grinding Gear Games**, **poe2-skilltree-export** (https://github.com/grindinggear/poe2-skilltree-export), com posições, nomes, bônus, ligações e ascendências; e os desenhos oficiais desse export (ícones, efeitos e molduras das passivas novas da 1.0, em `assets/arvore-jogo/*-ggg.webp`). Dados e arte © Grinding Gear Games, usados como o export indica para desenvolvedores.
- **Path of Building Community (PoE2)** (https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2): a árvore das versões até a 0.5 (`scripts/gerar-arvore.py`) e a arte em alta resolução das passivas que já existiam. Licença MIT, texto em `data/LICENCA-PathOfBuilding.txt`.
- **Arte da árvore no Drop Builder** (`assets/arvore-jogo/`: molduras, ícones e efeitos das passivas e a arte redonda de cada ascendência): arte do jogo © Grinding Gear Games, tirada das texturas que o **Path of Building Community (PoE2)** (MIT) guarda em `src/TreeData`, convertida por `scripts/gerar-arvore-jogo.py`.
- **POE2WAY** (https://www.poe2way.com/db/pt-BR): nomes e bônus em português das gemas, passivas e ascendências (`data/traducoes-pt.json`, gerado por `scripts/gerar-traducoes.js`); os bônus das passivas pequenas são traduzidos pelas mesmas frases.
- **POE2WAY** (https://www.poe2way.com/db): nomes das bases e linhas dos modificadores dos itens em português e inglês (`data/itens-pt.json`, gerado por `scripts/gerar-itens-pt.js`; o botão *Atualizar tradução* de Ajustes baixa de novo as mesmas páginas públicas).
- **Crafting** (`data/craft.json`, gerado por `scripts/gerar-craft.js`): modificadores, tiers, bases e regras do **simulador de crafting do POE2WAY** (https://www.poe2way.com), com dados do jogo. As chances de cada modificador são **estimativas da comunidade** (poe2db, Krakenbul, Prohibited Library): a GGG não publica os pesos reais, então as porcentagens do app são aproximadas (≈).
- **Joias únicas** (`data/unicos.json`, gerado por `scripts/gerar-unicos.js`): modificadores do **Path of Building PoE2** (MIT), nome e textos em português do **POE2WAY**, arte do item pelo **RePoE** (servida pelo CDN do poe2db).
- **Desenhos dos itens únicos** (`data/unicos-icones.json`, gerado por `scripts/gerar-icones-unicos.js`): a imagem de cada único vem do banco de dados do **POE2WAY** (https://www.poe2way.com/db); o app baixa só quando precisa mostrar o item e guarda nos dados do usuário. Sem ela, a arte do poe2db.
- **RePoE** (https://github.com/repoe-fork/repoe-fork): dados extraídos do jogo para os nomes e ícones das gemas (`data/gemas.json`) e os nomes internos das passivas que vêm nos arquivos .build.
- **Atualizar Banco de Dados** (Ajustes): o próprio usuário baixa de novo, com calma (um pedido por vez, pausa entre eles, User-Agent "DropQuest" e cache), as mesmas fontes públicas acima (**RePoE**, **POE2WAY**, **poe2db**), mais a **Path of Exile 2 Wiki** (https://www.poe2wiki.net, API pública Cargo; conteúdo sob CC BY-NC-SA 3.0) para a ficha de cada item e o **vaal.tools** (https://vaal.tools) para a versão do jogo e a lista do que é novo no patch. Tudo fica na pasta de dados do usuário (`banco/`), nunca dentro do app instalado. Código: `src/banco-dados.js`.
- Ícones de gemas e passivas das builds importadas: arte de Path of Exile 2, © Grinding Gear Games, obtida pelo poe2db e guardada na pasta de builds do usuário.

## Arte e marcas

- Símbolo de membros do canal Mano Imp (`assets/simbolo-membros.png`): marca do canal Mano Imp, usada só na tela de introdução.

- Path of Exile e Path of Exile 2 são marcas da Grinding Gear Games. Este projeto é feito por um fã, sem fins comerciais, e não é afiliado, patrocinado nem aprovado pela Grinding Gear Games.

- Ícones dos jogos (`assets/jogos/`): ícones oficiais de Path of Exile 2 (© Grinding Gear Games) e Diablo IV (© Blizzard Entertainment), obtidos da Steam e usados só para identificar o jogo no menu. Diablo e Diablo IV são marcas da Blizzard Entertainment; o DropQuest não é afiliado à Blizzard.

- Árvore do Atlas do Drop Builder (`data/atlas.json`): dados do jogo extraídos pelo ExileData (data.exiledata.dev), Path of Exile 2 0.5.5.10, © Grinding Gear Games. A lista de passivas de cada build vem do planner do Maxroll ou do arquivo do Mobalytics que o usuário importa.
- three.js (`src/renderer/lib/three`, licença MIT, © 2010-2024 three.js authors): desenha o Jarvimp, o guia do app, em 3D.
- Jarvimp (guia do app, uma lanterna com um espírito de chama): personagem original do DropQuest, desenhada em código (voxel).
- Pesquisa do Jarvimp (sem chave, só quando a pessoa pergunta): resumos da wiki do PoE2 (poe2wiki.net, conteúdo CC BY-NC-SA 3.0, com link para a página), link do poe2db.tw e títulos das notícias oficiais da Grinding Gear Games (RSS do pathofexile.com, com link).
- Descrições de gemas, currencies, presságios e runas: em PT-BR, o texto oficial do jogo em português obtido pelo poe2db.tw (`data/descricoes-pt.json`, gerado por `scripts/baixar-descricoes-pt.js`); em inglês, dos dados do Path of Building PoE2, MIT (`data/descricoes-en.json`). Textos do jogo © Grinding Gear Games.
- Retratos das ascendências e classes do Drop Builder (`assets/arvore-jogo/retratos/`): ilustrações oficiais de Path of Exile 2 obtidas pelo poe2db, © Grinding Gear Games.
- Retratos das ascendências e classes no centro da árvore de passivas: arquivos "<Nome> portrait.png" da wiki do PoE2 (poe2wiki.net), baixados uma vez por ascendência e guardados na pasta do usuário; arte de Path of Exile 2 © Grinding Gear Games.
- Tags das gemas em PT-BR: nomes oficiais do jogo em português, pelo poe2db.tw (`data/tags-pt.json`, `scripts/baixar-tags-pt.js`).
- Arte dos itens únicos no Drop Builder: arte de Path of Exile 2, © Grinding Gear Games, obtida pelo poe2db (uma vez por item) e guardada em `icones-unicos.json` na pasta do usuário.
- Ícones dos prêmios (`assets/premios/`): arte de Path of Exile 2, © Grinding Gear Games, obtida pelo poe2db.
- Ícones das mecânicas (`assets/mecanicas/`: Abismo, Poço das Almas, Essência, Ritual, Breach, Delirium): arte de Path of Exile 2, © Grinding Gear Games, obtida pelo poe2db.
- Bibliotecas nativas: uiohook-napi (MIT) para ouvir o ESC sem bloquear a tecla, e koffi (MIT) para saber qual programa está na frente.

## Fontes tipográficas

- **League Gothic** (The League of Moveable Type): SIL Open Font License 1.1.
- **Poppins** (Indian Type Foundry): SIL Open Font License 1.1.

## Preços, trade e importações

- **poe.ninja** (https://poe.ninja): preços de moedas e itens da Economia, do Top 5 mecânicas, do Price check e do Custo da build (Currency Exchange da GGG), lidos pelo servidor de preços do DropQuest.
- **Trade oficial do Path of Exile 2** (https://www.pathofexile.com/trade2, © Grinding Gear Games): o Price check e o Custo da build pesquisam itens parecidos no trade, respeitando o limite de pedidos que o site informa.
- **Conta do trade** (Ajustes, opcional): a pessoa entra na página **oficial** de login do pathofexile.com, numa janela do app com sessão própria. O app **nunca lê, guarda nem mostra a senha ou o cookie**; quem guarda a sessão é o próprio navegador interno, e "Sair da conta" apaga tudo. Serve só para os anúncios com "Ir ao hideout" (`src/conta-poe.js`).
- **Waystones e Tábuas** (`data/waystones.json`): mods, tábuas, mapas e biomas do poe2db.tw; traduções em PT-BR que faltavam do POE2WAY; o set-up segue o formato do planner do Maxroll. O regex da busca do jogo é montado pelo próprio DropQuest a partir desses textos.
- **Maxroll** (https://maxroll.gg): quando o usuário cola o link de um planner, o app lê a estratégia de Atlas ou o SET-UP de Waystones e Tábuas daquele link.
- **Mobalytics** (https://mobalytics.gg): o app lê o arquivo de build que o usuário baixa no site (Download Build File).
- **pobb.in**, **pob.codes** e **Pastebin**: o Drop Builder aceita links desses sites para importar um código do Path of Building.
- **OpenAI** (opcional): o Jarvimp só usa a API da OpenAI se o usuário colocar a própria chave em Ajustes.

## Agradecimentos e inspiração

O DropQuest é inspirado em aplicativos e sites que a comunidade usa e que mostraram o caminho. Nenhum código deles foi usado.

- **Overwolf** (https://www.overwolf.com): a ideia de um companheiro por cima do jogo, com HUD e painel.
- **Exile UI** (https://github.com/Lailloken/Exile-UI), de Lailloken: o overlay da comunidade para Path of Exile que inspirou o HUD por cima do jogo, a leitura do log e o acompanhamento de mapas. Nenhum código do Exile UI é usado.
- **[Solved Exile](https://solvedexile.com)**: a ideia de reunir guias e ferramentas de Path of Exile 2 num lugar só. Nenhum dado do Solved Exile é usado no app.
- **Maxroll** (https://maxroll.gg): os planners de Atlas e de estratégia de farm (Waystones e Tábuas) que serviram de modelo, além da importação de links.
- **Mobalytics** (https://mobalytics.gg): os guias de build por ato e o arquivo de build que o app importa.
- **POE2WAY** (https://www.poe2way.com): o guia de campanha, o banco de dados em português e o simulador de crafting.

## Bibliotecas

- Electron, electron-updater e electron-builder (MIT).

- **Drop Builder:** os cálculos usam o Path of Building Community PoE2 (https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2), © David Gowor e colaboradores, licença MIT. O app baixa o código dele do GitHub oficial na primeira vez que o Drop Builder é usado (e nas atualizações) e o roda sem alterações, junto com o LuaJIT (lua51.dll, MIT) e o lua-utf8 que vêm com ele.

- Patuás (data/patuas.json): duração, cargas, efeito, gatilho e nível do poe2db.tw (dados do jogo); nomes e gatilhos em português do POE2WAY (poe2way.com). Joias Atemporais: Path of Building PoE2 (MIT) e POE2WAY.

- Emblemas dos Mestres e ícones das habilidades (assets/mestres/emblemas, icones): arte do Path of Exile 2 (Grinding Gear Games).
- Genesis Tree (data/genesis.json): dados do jogo pelo ExileData (data.exiledata.dev), árvore BrequelTree.
- Cartões dos Mestres (assets/mestres/cartao): artes enviadas pelo Mano Imp com os mestres do Path of Exile 2 (Grinding Gear Games), do joelho para cima.
- Tradução PT-BR/EN: textos oficiais do Path of Exile 2 (Grinding Gear Games), obtidos pelo banco de dados do POE2WAY. O app não abre os arquivos do jogo instalado.
