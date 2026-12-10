<img src="assets/icone.png" width="96" align="right" alt="Ícone do DropQuest">

# DropQuest · by Mano Imp

**Guia de campanha e builds para Path of Exile 2**

![DropQuest](docs/imagens/intro.png)

> 🇧🇷 O **DropQuest** é um companheiro gratuito para **Path of Exile 2**, desenvolvido pelo **[Mano Imp](https://www.youtube.com/@ManoImp)**: o guia da campanha que avança sozinho, os mapas das áreas, as fraquezas dos chefes e as builds do canal, tudo num HUD discreto por cima do jogo.
>
> O software é criado e mantido pelo Mano Imp e usa como referência, no desenvolvimento da ferramenta, os bancos de dados públicos da comunidade disponíveis na internet, como **[poe2db](https://poe2db.tw)**, **[POE2WAY](https://www.poe2way.com)**, **[poe.ninja](https://poe.ninja/poe2)**, o **[Path of Building Community](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2)** e o **RePoE**. Os créditos completos estão em [Créditos e fontes](#créditos-e-fontes) e no [NOTICE.md](NOTICE.md).
>
> 🇺🇸 **DropQuest** is a free companion app for **Path of Exile 2**, developed by **Mano Imp**: a campaign guide that follows you through the acts, area maps, boss weaknesses and the channel's builds, in a small overlay on top of the game. The app is in Portuguese and English.
>
> The software is built and maintained by Mano Imp and, as reference for developing the tool, uses the community's public databases available online, such as **poe2db**, **POE2WAY**, **poe.ninja**, **Path of Building Community** and **RePoE**. Full credits are in [NOTICE.md](NOTICE.md).

![Painel da campanha](docs/imagens/painel-campanha.png)

## O nome

**Drop** é o loot, a recompensa de cada área. **Quest** é a missão, o caminho da campanha. O DropQuest junta os dois: te leva pela campanha mostrando o que fazer, onde ir e o que você ganha em cada passo.

## O que o app faz

- **Abre sem atrapalhar.** Uma tela de introdução lê o log do jogo numa barrinha e termina com um check. Depois o app fica só na bandeja, e o HUD aparece sozinho quando o Path of Exile 2 abre.

- **Campanha que anda sozinha.** Os atos 1 a 4 e os três interlúdios, passo a passo. O app lê o arquivo de log do jogo e, quando você entra na próxima área, o passo muda sozinho. Mostra o que fazer, o prêmio permanente, as dicas, o tempo do ato e o tempo total da corrida.
- **Mapa de cada área.** O layout da área com os ícones oficiais de minimapa do jogo (marco e saída), nos tons do canal.
- **Chefes e monstros.** Fraquezas, resistências e tipo de dano de cada chefe, e os monstros da área com o que cada um resiste.
- **Builds do canal.** As gemas (habilidade e suportes) das builds dos vídeos, separadas por faixa de nível. O HUD mostra as gemas certas para o nível do seu personagem.
- **Só dentro do jogo.** O DropQuest reconhece o jogo pelo executável (`PathOfExile*.exe`, `Diablo IV.exe`), troca sozinho o separador do jogo e só mostra o HUD e liga os atalhos com o jogo na frente.
- **Segure ESC no jogo.** Segurar ESC abre o DropQuest por cima do jogo, sem pausar; um toque rápido continua indo para o jogo; clicar de volta no jogo esconde o painel.
- **Progresso do ato e prêmios.** Barra do ato no HUD com os passos que dão prêmio permanente, ícones oficiais dos prêmios (passiva, espírito, resistências, gemas) e um sinal quando você conclui uma quest importante.
- **HUD em três posições.** Esquerda, meio (faixa embaixo + mapa grande no centro) ou direita, longe do minimapa e das missões do jogo.
- **Controle do seu jeito, igual à Steam.** Cabo, receptor sem fio ou Bluetooth. Em Ajustes → Controle você vê os controles conectados (o que está em uso fica aceso, com o botão ↻ para atualizar sem fechar o app), escolhe o que cada botão faz e usa o **Mapeamento automático** (como o Definir layout da Steam: cada botão acende no desenho e você aperta o mesmo), que faz funcionar também os controles fora do padrão.
- **Controle sem fio de verdade.** Além do leitor padrão do Windows, o app lê o controle direto (Bluetooth, receptor ou cabo): PlayStation (DualSense e DualShock 4, inclusive no modo da Steam) sempre pela leitura direta, e os outros (Xbox por Bluetooth, Switch Pro, 8BitDo, genéricos) passam sozinhos para ela quando o leitor padrão não enxerga o controle.
- **Ato certo pelo waypoint.** Entrou na cidade (ou numa área) de outro ato, as quests mudam na hora para aquele ato, no ponto em que você parou nele.
- **Teclas do seu jeito.** Em Ajustes → Atalhos cada atalho pode ser trocado: clique em Alterar e aperte a combinação.
- **Janelinhas no jogo.** O HUD e o mapa central têm uma barrinha que aparece com o mouse: ◀ ▶ para voltar e avançar a quest, PIN para travar no lugar, opacidade, engrenagem para abrir os Ajustes daquela janela e fechar. Com o PIN solto, arraste e mude o tamanho pelo canto.
- **Mapas só com contorno.** O mapa da área aparece só com a linha em vermelho neon, sem fundo, por cima do jogo. Os nomes escritos em cada mapa (lidos e revisados um a um, exatamente como estão) viram blocos brancos com o texto preto na fonte do app, sempre legíveis, até no HUD. O mapa gira de 45° em 45° e espelha (⟲ ⟳ ⇋), e cada área lembra o seu giro; os nomes continuam em pé.
- **Barrinha das janelas.** HUD e mapa central têm uma barrinha fixa em cima da janela, na largura dela: voltar/avançar quest, girar o mapa, PIN, opacidade, engrenagem e fechar.
- **Cronômetros de treino.** Quantos quiser, com pausar, continuar, resetar e deletar; a corrida do speedrun também pausa e reseta. Tudo zera sempre que o app abre ou atualiza.
- **Leve com o jogo aberto.** Sem gancho de teclado ou mouse: o app só lê o arquivo de log. Baixar dados e preparar mapas só acontece com o jogo fechado.
- **Speedrun opcional.** O cronômetro só conta quando ligado; cada quest ganha uma marcação de tempo sozinha (quando o log mostra a próxima área) ou pelo atalho de Marcar quest concluída.
- **Teclado e controle.** Atalhos no teclado e no controle (PS5, Xbox Series, Switch 2 Pro, 8BitDo e genéricos), com um guia desenhado dentro do app.
- **Separadores de jogo.** Path of Exile 2 e Diablo IV (em breve) no alto do menu, com os ícones oficiais dos jogos.
- **Português e inglês.** Troca pelas bandeirinhas, no canto do painel.
- **Temporizador speedrun.** Liga nos Ajustes: marca o tempo de cada ato e compara com o seu melhor tempo (verde abaixo, vermelho acima). A corrida é apagada no fim de cada campanha; só fica o seu melhor tempo como referência.
- **Sempre atualizado.** O botão **Atualizar dados** busca a campanha, os mapas, os chefes e os monstros nas fontes. O botão **Atualizar** avisa quando sai uma versão nova do app aqui no GitHub.

| HUD à esquerda | HUD no meio | HUD à direita |
|---|---|---|
| ![Esquerda](docs/imagens/posicao-esquerda.jpg) | ![Meio](docs/imagens/posicao-meio.jpg) | ![Direita](docs/imagens/posicao-direita.jpg) |

![Guia do controle](docs/imagens/controle.png)

## Como instalar

| Sistema | Arquivo na página de Releases | Situação |
|---|---|---|
| **Windows 10/11 (64 bits)** | `DropQuest-Setup-<versão>.exe` | **Versão oficial**, completa |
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

| Teclado | Controle (segure View / Create / − / Select +) | O que faz |
|---|---|---|
| `Ctrl+F1` | ↓ | Mostra ou esconde o HUD |
| `Ctrl+F2` | | Abre ou esconde o painel |
| `Ctrl+F3` / `Ctrl+Shift+F3` | → / ← | Avança / volta um passo |
| `Ctrl+F4` | botão de cima (Y / △ / X) | HUD com a campanha ou com a build |
| `Ctrl+F5` | ↑ | Liga ou desliga o mapa da área |
| `Ctrl+F6` | RB / LB | Troca a posição do HUD |

## Segurança

O app **só lê**: o arquivo de log do jogo (`Client.txt`) e os botões do controle. Ele não lê a memória do jogo, não lê a tela, não aperta teclas e não automatiza nada no jogo. Não coleta dados de ninguém; só baixa as páginas públicas das fontes abaixo quando você atualiza os dados.

## Créditos e fontes

O DropQuest foi **desenvolvido pelo Mano Imp**, usando referências da internet como base e bancos de dados públicos para alimentar o programa:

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
