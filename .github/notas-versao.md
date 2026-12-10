# DROP QUEST v1.1.7 · Impstudio

Itens sem preço destacados no Drop Builder e a volta da versão de teste para Mac no DropQuest, o companheiro gratuito do canal Mano Imp para **Path of Exile 2**.

## O que mudou na 1.1.7

- **Itens sem preço destacados** no Drop Builder: depois do **Calcular custo**, o item que o trade não achou (nenhum anúncio parecido) pisca em vermelho no slot. Passe o mouse: o aviso diz que ele não entrou na conta e deve ser procurado à mão no site do trade, afrouxando os afixos.
- **Idiomas**: por enquanto o app fica em português e inglês. Os outros idiomas aparecem no menu apagados, com **EM BREVE**.
- **Mac de teste de volta**: os arquivos de Mac (chip Apple e Intel) voltam a sair em toda versão.

## Na 1.1.6

- **Gemas no Crafting**: abaixo da Cor da Brasa, até 15 linhas de gema, cada uma com a habilidade e os 5 suportes; o **(criar)** libera uma linha nova.
- **Janela de escolher gema**: filtros por tipo (Habilidades, Espírito, Meta-gemas, De itens e armas, Suportes), cor, tag e ordem (Tier ou Nome A–Z), com nome em PT-BR, tags, tier e a descrição ao passar o mouse (dados do poe2db).
- **Engastes de joia** em linha reta no lugar dos antigos soquetes de gema: arraste a joia do inventário até o engaste.
- Equipamento com mais espaço entre os slots e patuás menores.
- **Drop Atlas**: os Mestres do Atlas subiram para logo depois da dificuldade, o painel das habilidades abre com animação a partir do Jado e cada habilidade mostra a descrição no ponteiro. O campo de Notas saiu.

## Na 1.1.5

- **Custo da build até 8x mais rápido**: numa build de 13 itens a primeira leitura caiu de cerca de 8 minutos para cerca de 1 minuto (o trade aceita 15 buscas por minuto; o app agora espera só o necessário). A tela mostra **Lendo N de M** enquanto calcula, e frascos e patuás mágicos não entram na conta.
- O quadro do custo aparece em **todas as builds**, de código do DropQuest ou do PoB; sem itens para precificar, ele avisa.
- **Minhas builds** com a arte da ascendência de cada build no canto direito.

## Na 1.1.4

- **Custo total estimado da build** no Drop Builder: o botão **Calcular custo** faz o price check de todos os itens da build (únicos pelo poe.ninja ou pelo trade; raros e mágicos pelo trade, pela base e pelos principais afixos) e mostra o total em Divines. Passe o mouse para ver o valor de cada item; item com só 1 anúncio vem marcado.

## Na 1.1.3

- **Árvore de passivas no visual do jogo** (Builds Importadas e Drop Builder): as molduras, ícones e efeitos oficiais de cada passiva, o caminho da build em dourado e o que é novo no ato com brilho dourado.
- **Ascendência no centro da árvore**, com a arte redonda oficial de cada ascendência (inclusive a Abyssal Lich) e as molduras próprias dela: o que a build pega aceso, o resto apagado.
- **Animação na primeira leitura**: quando a árvore de uma build aparece pela primeira vez, o caminho acende a partir do início da classe e os atributos e pontos contam juntos. O botão **▶ Animar** repete.

## Na 1.1.2

- **HUD do meio do tamanho que você quiser:** com o PIN solto, puxe as alças das laterais para esticar ou encolher a caixa pelos dois lados (ela continua centralizada), ou use o botão **↔** da barrinha para passar pelos tamanhos prontos. O tamanho fica salvo.
- A tela de carregamento agora diz **IMPSTUDIO · OVERLAY**.

## Na 1.1.1

- A Economia sempre abre em Moedas, e o seletor de Liga foi refeito no visual do app.

## Qual arquivo baixar

| Sistema | Arquivo | Situação |
|---|---|---|
| **Windows 10/11 (64 bits)** | `DropQuest-Setup-1.1.7.exe` | **Versão oficial**, completa |
| Linux (64 bits) | `DropQuest-1.1.7-linux-x86_64.AppImage` | ⚠️ **Teste**: pode apresentar bugs |
| Mac com chip Apple (M1 a M4) | `DropQuest-1.1.7-mac-arm64.zip` | ⚠️ **Teste**: pode apresentar bugs |
| Mac com processador Intel | `DropQuest-1.1.7-mac-x64.zip` | ⚠️ **Teste**: pode apresentar bugs |

Quem já tem o DropQuest no Windows recebe esta versão pelo botão **Atualizar**.

## O que tem na 1.0

- **Campanha** que avança sozinha pelo log do jogo, com mapas das áreas, chefes e speedrun.
- **Builds Importadas**, **Drop Builder** (cálculos do Path of Building) e **Drop Atlas** com a Estratégia de Atlas, Genesis Tree e Mestres do Atlas.
- **Crafting** com as chances de cada orbe (na Alquimia, a chance de cada modificador vir no item), Anulação e Fratura com a chance de cada modificador, inventário e comparação.
- **Top 5 mecânicas**: onde o mercado está pagando mais agora (poe.ninja), com o guia de farm de cada uma.
- **Backup** das suas informações numa pasta sua, para carregar de volta quando precisar.
- **Modo nuvem (em teste)** para quem joga pelo GeForce Now, Boosteroid ou Shadow, com guia de uso.
- Lembretes de que os números (DPS, chances, preços) são um rumo, não uma verdade absoluta.

## Linux e Mac: versões de teste

As versões de Linux e Mac **ainda estão em teste e podem apresentar bugs**; o app mostra esse aviso no alto do painel.

- **Funciona:** as telas do painel, a leitura do log da Steam, o guia Jarvimp e o backup.
- **Em teste:** a detecção do jogo e o HUD por cima dele (Linux: precisa do `xdotool` numa sessão X11; Mac: pede permissão de Automação na primeira vez).
- **Ainda não funciona:** o Drop Builder e segurar ESC para abrir o painel por cima do jogo.
- **Linux:** `chmod +x DropQuest-*.AppImage` e abra o arquivo.
- **Mac:** o app não é assinado pela Apple. Descompacte o .zip, arraste para Aplicativos e, na primeira vez, clique com o botão direito → **Abrir**. Se aparecer "está danificado": `xattr -cr /Applications/DropQuest.app` no Terminal. O botão Atualizar abre a página da versão nova.

## Como abrir no Windows

O Windows pode mostrar "O Windows protegeu o computador" porque o instalador não tem assinatura paga: clique em **Mais informações → Executar assim mesmo**.

## Achou um problema?

Abra uma *Issue* aqui no GitHub dizendo o sistema e o que aconteceu. O arquivo `erros.log` fica na pasta de dados do app.

Código sob GPL-3.0-or-later. Nome, marca e visual do DropQuest © Mano Imp.
