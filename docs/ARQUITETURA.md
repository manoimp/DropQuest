# Arquitetura do DropQuest

App Electron (Windows). Um processo principal (`src/main.js`) guarda o estado e fala com o jogo só por fora
(arquivo de log e posição do cursor), e as telas (`src/renderer/`) desenham o que ele manda.

## Fluxo

```
Client.txt do jogo ──> logwatcher.js ──> main.js ──> campanha.js (passo atual, corrida)
                                            │      └─> timer-mapa.js (tempo deste mapa)
controle (HID) / teclado (atalhos) ─────────┤
                                            ├─ estado (enviar) ──> painel · HUD · árvore por cima do jogo · introdução
telas (cliques) ── preload.js (window.imp) ─┘ <── pedidos (IPC)
```

- O main nunca lê a memória do jogo nem envia teclas: só lê o log, o processo em primeiro plano, a posição do
  cursor e se o botão do mouse/ESC está apertado (`janela-jogo.js`, via koffi).
- `enviar()` manda o **estado** (muda a cada segundo) para todas as janelas; os **dados** grandes (campanha, builds,
  traduções) vão por `pacoteDados()` e só são pedidos de novo quando `dadosVer` muda. Árvore e crafting são pedidos
  só quando a tela que usa abre.

## Processo principal (`src/`)

| Arquivo | O que faz |
|---|---|
| `main.js` | Estado e janelas. Seções (na ordem): 1 atualização do app/resgate · 2 configuração · 3 dados · 4 estado ao vivo · 5 corrida e cronômetros · 6 janelas · 7 mouse nas janelinhas · 8 jogo na frente · 9 comandos (controle, teclado, bandeja) · 10 pedidos das telas (IPC) · 11 início · 12 prints de teste |
| `preload.js` | A ponte `window.imp` (cada função = um pedido IPC) |
| `logwatcher.js` | Lê só os bytes novos do Client.txt (4×/s); acha o log certo pela pasta do jogo aberto |
| `campanha.js` | Regras da campanha: passo atual pelas áreas, cidades/waypoints, corrida (iniciar, marcar, pausar, parar, resetar) |
| `timer-mapa.js` | Tempo deste mapa: grava ao sair, cidade não conta, pausar/parar/zerar |
| `map-device.js` | Drop Atlas (mesmo mapa + mesmo seed = voltou pelo portal, não é mapa novo): tempo de cada mapa do Atlas (começa no mapa gerado, pausa no esconderijo, fecha no próximo); anterior até 5, depois médias de 5/10/15/20 |
| `atualizador.js` | Baixa a campanha do POE2WAY e áreas/chefes do poe2db (botão Atualizar dados) |
| `importar-build.js` | Lê o .zip/.build do planejador (Mobalytics) → gemas e árvore por ato |
| `janela-jogo.js` | Windows (koffi): janela da frente, exe do jogo, tecla apertada, jogos abertos |
| `mecanicas.js` | Top 5 mecânicas lucrativas: ordena as mecânicas do endgame pelo mercado dos drops (preços de `precos.js`) |
| `waystones-codigo.js` | Waystones: código de compartilhar (DQW1-…) e importação do SET-UP do planner do Maxroll (puro, testado). Os códigos do jogo que o Maxroll grava viram os itens do `data/waystones.json` pela tabela `maxroll`, gerada por `node scripts/gerar-ids-maxroll.js` |
| `custo-build.js` | Drop Builder · Custo total estimado da build: o price check de todos os itens da build sem abrir janela (únicos pelo poe.ninja ou trade; raros e mágicos pelo trade com a base e os principais afixos), mediana dos anúncios mais baratos em Divine; a dica mostra cada item |
| `price-check.js` · `item-texto.js` · `trade.js` | Price check (Ctrl+D com o jogo na frente): copia o item (Ctrl+Alt+C), lê o texto (EN/PT, prefixos e sufixos com tier), mostra o preço do poe.ninja ou, nos raros, a janela no estilo do slot do Crafting para escolher afixos e buscar no trade oficial (busca anônima, respeitando o limite de pedidos). Liga única no app (`cfg.liga`): trade, SSF e privadas |
| `precos.js` | Preços da economia: lê os arquivos do servidor de preços do DropQuest (nunca o poe.ninja direto), com cópia no PC e amostra |
| `traducao-itens.js` · `traducao-jogo-proc.js` | Tradução dos itens EN ↔ PT-BR (sites de dados ou os arquivos do jogo instalado, num processo à parte) |

## Gemas da build: marcar pelo teclado e pelo controle
O log do jogo não registra gemas (conferido num log real). Os comandos `gemaProxima` (marca a PRÓXIMA gema que falta,
na ordem da build: habilidade e depois as suportes, grupo a grupo, no ato/fase que o HUD mostra) e `gemaDesfazer`
(desmarca a última) ficam no teclado (Ctrl+F8 / Ctrl+Shift+F8, trocáveis nos Ajustes) e no controle (mapeáveis, com o
botão de segurar). O HUD destaca a PRÓXIMA e mostra um aviso de 4 s. Lógica em `main.js` (`marcarGema`). Quando a API
oficial da GGG liberar o app, o check pode ficar automático; os comandos continuam como reserva.

## Drop Builder (`src/builder/`)

Planejador de build com o motor do **Path of Building PoE2** (código aberto, MIT): os números são os do PoB porque é o
próprio código dele rodando sem janela. Nada vem do Solved Exile (ele usa a mesma fonte: o PoB).

| Arquivo | O que faz |
|---|---|
| `pob-baixar.js` | Baixa do GitHub oficial do PoB só o que o cálculo usa (~36 MB: código, dados, árvore atual, `lua51.dll` e `lua-utf8.dll` do PoB, e os testes de cálculo dele) para `<dados do app>/pob/<versão>` |
| `pob-motor.js` | Processo separado (utilityProcess): carrega a `lua51.dll` (LuaJIT) pelo koffi e roda a `ponte.lua`; se travar, o app continua |
| `ponte.lua` | O mesmo caminho do `HeadlessWrapper.lua` do PoB + as funções que o app chama (calcular código/XML, classe, nível, equipar texto do jogo, habilidade principal, exportar) |
| `teste-pob.lua` | Roda os testes do próprio PoB (`spec/System`, feitos para o busted) dentro do motor |
| `builder.js` | No processo principal: estado, instalar/atualizar, fila de pedidos ao motor, código do PoB ↔ XML |
| `para-hud.js` | "Usar no HUD": conjuntos de árvore e de gemas do PoB → build do HUD (título "Act N" = aba do ato; outro título = fase; conjunto único = fase já escolhida); grupos de item (habilidade da arma) ficam de fora (puro, testado) |

- **Validação:** `node scripts/validar-builder.js` roda os testes de cálculo do PoB no nosso motor (v0.24.0: 275 passaram,
  0 falharam). Conferido também item a item e build a build com o Solved Exile: dano, velocidade, crítico, vida, ES,
  armadura, evasão, bloqueio e maior golpe iguais. (A "vida efetiva" do Solved Exile difere da do PoB oficial: ele usa
  uma cópia própria do PoB.)
- **Atualização:** 1x por dia, com o jogo fechado, pergunta ao GitHub a última versão do PoB e só **avisa** na tela.
  O jogador clica em Atualizar: baixa numa pasta nova, roda os testes do PoB e só troca se passar em todos (a anterior
  fica guardada). Se não passar, continua na versão antiga e avisa.
- **Segurança:** só baixa do repositório oficial; o motor não acessa a internet (`lcurl` desligado) nem o jogo.

## Telas (`src/renderer/`)

| Arquivo | O que faz |
|---|---|
| `i18n.js` | Textos PT/EN (`t()`), ajudantes comuns (`esc`, `tempo`), nomes no idioma (`duplo`, `duploTxt`), ajudantes de campanha e de gemas |
| `painel.html/js/css` | Janela principal: o menu da esquerda e as telas Campanha, Builds Importadas, Ajustes e Vale um Café (as outras telas grandes ficam nos arquivos delas, abaixo). O topo do `painel.js` lista cada aba |
| `arvore.js` | Árvore de passivas por ato (aba da build) |
| `builder.js` | Tela do Drop Builder › Path of Exile 2: personagem, código do PoB, equipamento do Crafting, habilidade e Cálculos |
| `craft-motor.js` | Regras do crafting (puro, testado) · `craft-calc.js` = DPS, defesas e o conjunto (puro, testado) · `craft-texto.js` = Clonar item, lê o Ctrl+C do jogo (puro, testado) |
| `craft.js` | Tela de Crafting (classes `cf-`): Bancada e Inventário (boneco com Swap I/II, itens guardados, arrastar, Shift compara) · `craft-guia.js` = o mini guia |
| `hud.html/js` | HUD: 3 telas (Campanha, Build, Corrida) em pares, com o cronômetro fixo em cima |
| `barra-janela.js/css` | Barrinha do HUD (◀ ▶ ⚑, PIN, opacidade, engrenagem, fechar) |
| `arvore-jogo.html/js` | Árvore da build por cima da árvore do jogo (Ctrl+F9) |
| `controle.js` · `controle-guia.js` | Leitura do controle (Gamepad API + HID) e a tela de mapeamento (modelo Steam) |
| `atlas.js` · `atlas-passivas.js` · `waystones.js` | Drop Atlas: árvore do Atlas, Passivas do Atlas (estratégias do Maxroll) e Waystones (set-up de Waystones e Tábuas) |
| `mecanicas.js/css` | Tela Top 5 mecânicas lucrativas |
| `economia.js/css` | Tela Economia (como o poe.ninja): categorias, busca, ordenar, valor em Divine/Exalted/Chaos, histórico, pares do câmbio e página de cada item |
| `preco.html/js/css` | A janelinha do Price check por cima do jogo |
| `barra-jogo.html/js` | Barra do DropQuest dentro do jogo, ao lado do minimapa |
| `guia.js` · `guia-busca.js` · `guia-glossario.js` · `guia-avatar.js` | Guia Jarvimp: a conversa, o "cérebro" local (sem internet), o glossário do jogo e o personagem 3D |
| `icones-calc.js` · `itens-pt-molde.js` | Ícones dos Cálculos do Drop Builder · moldes de tradução das linhas de item |
| `intro.html/js` · `vigia.js` · `base.css` · `tema-suave.css` | Abertura, vigia de erro de tela, o visual comum e a repaginada minimalista (carrega por último) |

## Dados (`data/`) e geradores (`scripts/`)

| Arquivo | Vem de | Gerado por |
|---|---|---|
| `campanha.json` | POE2WAY (guia dos atos) | o próprio app (Atualizar dados) |
| `gemas.json` | RePoE | `node scripts/gemas.js` |
| `arvore.json` + `LICENCA-PathOfBuilding.txt` | Path of Building (MIT) + RePoE | `python -I scripts/gerar-arvore.py` |
| `traducoes-pt.json` | POE2WAY (índice do canal) | `node scripts/gerar-traducoes.js` |
| `craft.json` | POE2WAY crafting (dados do jogo; pesos da comunidade) | `node scripts/gerar-craft.js` |
| `assets/arvore-jogo/` (molduras, ícones e efeitos da árvore, "modo jogo" do Drop Builder) | arte do jogo guardada pelo Path of Building PoE2 (texturas DDS BC1/BC7 + zstd) | `python scripts/gerar-arvore-jogo.py` (precisa de `texture2ddecoder zstandard pillow`) |
| `assets/mecanicas/*.webp` | ícones originais das mecânicas (poe2db: Abismo, Poço das Almas, Essência, Ritual, Breach, Delirium) | baixados uma vez |

Depois de um patch do jogo: rodar os geradores, conferir `node scripts/check.js` e publicar.

## Segurança e dados (revisado em 08/12/2026)

- **Telas isoladas:** todas as janelas com `contextIsolation`, `sandbox` e sem `nodeIntegration`; as telas só falam com o app
  pela ponte `window.imp` (`preload.js`).
- **Permissões:** só o controle (HID) e copiar para a área de transferência. Câmera, microfone, localização etc. são negados.
- **Navegação:** nenhuma janela navega para fora dos arquivos do app nem abre janela nova; links `https://` abrem no navegador.
  `abrirLink` só aceita `https://`.
- **CSP** em todas as telas: só scripts do próprio app; imagens locais e do `cdn.poe2db.tw`; sem `object`, `frame`, `base` e `form`.
- **Rede:** GitHub (atualização do app; o instalador é conferido pelo hash do `latest.yml`), POE2WAY e poe2db (dados, só pelo
  botão Atualizar dados e no máximo 1×/dia, nunca com o jogo aberto) e o CDN do poe2db (ícones). Sem telemetria; a
  identificação enviada é só "DropQuest/versão". O app não lê a memória do jogo nem envia teclas.
- **Configuração sem perda:** `config.json` é gravado num temporário e trocado de uma vez (atômico); a versão boa anterior
  fica em `config.bak.json` e é usada se o principal estragar. Ao fechar, grava na hora. Builds apagadas vão para a Lixeira.
- **Área de transferência:** só é lida quando o jogador aperta **Clonar item**, e só volta para a tela se o texto for de um item
  do jogo ("Item Class:"/"Rarity:"); qualquer outra coisa copiada é ignorada.
- **Inventário do Crafting:** `craft-inventario.json` nos dados do app, gravado do mesmo jeito seguro (temporário + `.bak`).
- **Outros dados do jogador** (builds, estratégias do Atlas, árvores Genesis, set-up de Waystones): também gravados num
  temporário e trocados de uma vez (`gravarJson` no `main.js`), para nunca ficarem pela metade se o app fechar no meio.
- **Faxina:** ao abrir, apaga só o cache do atualizador e (uma vez) os mapas antigos; ajustes, builds e tempos ficam.
- **Ainda não:** o instalador não tem assinatura digital (o Windows pode mostrar o aviso do SmartScreen).

## Enquadramento
- Janela principal: mínimo 900×680 (a barra lateral inteira cabe sem rolar); conteúdo testado em 900×680, 1180×760 e 1600×900.
- HUD: sempre dentro da área visível do monitor (volta para dentro se o monitor ou a resolução mudar).
- Árvore por cima do jogo: abre no monitor onde está o mouse.

## Testes e publicação

- `node scripts/check.js`: sintaxe de todos os arquivos + regras do log, campanha/corrida, tempo do mapa, crafting e builds.
- Teste das telas: `MIP_PRINT=<pasta>` abre o app invisível com dados à parte (`--remote-debugging-port` para comandar).
- Publicar: subir a versão no `package.json`, commit e push; o GitHub Actions monta o instalador e o app se atualiza pelo botão.
