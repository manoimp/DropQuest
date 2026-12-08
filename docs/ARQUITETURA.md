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
| `atualizador.js` | Baixa a campanha do POE2WAY e áreas/chefes do poe2db (botão Atualizar dados) |
| `importar-build.js` | Lê o .zip/.build do planejador (Mobalytics) → gemas e árvore por ato |
| `janela-jogo.js` | Windows (koffi): janela da frente, exe do jogo, tecla apertada, jogos abertos |

## Telas (`src/renderer/`)

| Arquivo | O que faz |
|---|---|
| `i18n.js` | Textos PT/EN (`t()`), ajudantes comuns (`esc`, `tempo`), nomes no idioma (`duplo`, `duploTxt`), ajudantes de campanha e de gemas |
| `painel.html/js/css` | Janela principal: Campanha, Builds do canal, Crafting, Ajustes, Me pague um Café |
| `arvore.js` | Árvore de passivas por ato (aba da build) |
| `craft-motor.js` | Regras do crafting (puro, testado) · `craft.js` = a tela de Crafting (classes `cf-`) · `craft-guia.js` = o mini guia |
| `hud.html/js` | HUD: 3 telas (Campanha, Build, Corrida) em pares, com o cronômetro fixo em cima |
| `barra-janela.js/css` | Barrinha do HUD (◀ ▶ ⚑, PIN, opacidade, engrenagem, fechar) |
| `arvore-jogo.html/js` | Árvore da build por cima da árvore do jogo (Ctrl+F9) |
| `controle.js` · `controle-guia.js` | Leitura do controle (Gamepad API + HID) e a tela de mapeamento (modelo Steam) |
| `intro.html/js` · `vigia.js` · `base.css` | Abertura, vigia de erro de tela e o visual comum |

## Dados (`data/`) e geradores (`scripts/`)

| Arquivo | Vem de | Gerado por |
|---|---|---|
| `campanha.json` | POE2WAY (guia dos atos) | o próprio app (Atualizar dados) |
| `gemas.json` | RePoE | `node scripts/gemas.js` |
| `arvore.json` + `LICENCA-PathOfBuilding.txt` | Path of Building (MIT) + RePoE | `python -I scripts/gerar-arvore.py` |
| `traducoes-pt.json` | POE2WAY (índice do canal) | `node scripts/gerar-traducoes.js` |
| `craft.json` | POE2WAY crafting (dados do jogo; pesos da comunidade) | `node scripts/gerar-craft.js` |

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
