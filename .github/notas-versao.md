# DROP QUEST v1.5.0 · Beta · Impstudio

O companheiro gratuito do canal Mano Imp para **Path of Exile 2**.

> **Versão Beta.** O DropQuest segue em Beta até o lançamento oficial, o **DropQuest 2.0**. Tudo já funciona, e cada atualização continua chegando pelo botão **Atualizar**.

## O que mudou na 1.5.0

### Price Check com o trade completo
- **👁 Ver o item do vendedor:** cada anúncio tem um olho que abre, ao lado, o item completo de quem vende (afixos, tier, runas, preço, vendedor e há quanto tempo está listado).
- **🏠 Ir ao hideout:** nos anúncios de compra instantânea, a casinha leva você ao hideout do vendedor e mostra a aba, a coluna e a linha onde o item está. Para isso, entre uma vez na sua conta em **Ajustes → Conta do trade**, pela página oficial da GGG. O DropQuest nunca vê a sua senha, e "Sair da conta" apaga a sessão.
- **Filtros completos:** Parecido ou Igual, compra instantânea ou qualquer anúncio, só online, moeda, esta base ou qualquer do tipo, raridade, corrompido, e mínimo/máximo de DPS físico, elemental e total, ataques por segundo, crítico, armadura, evasão, escudo de energia, bloqueio, qualidade, nível do item, nível requerido, soquetes, tier da Pedra-guia e cada afixo.
- **O atalho sempre responde:** se o item não for lido, a janelinha tenta de novo e avisa, em vez de não mostrar nada.
- Itens do jogo em português agora acham os afixos no trade; "(cold)" e o quadradinho dos únicos corrigidos; ícone do item maior.

### Barra no jogo
- A descrição dos ícones não pula mais de um lado para o outro.

### Da 1.4.2
- Crafting: os Patuás ficam dentro do quadro do equipamento, embaixo do cinto.

### Da 1.4.0

Uma varredura completa do app, tela por tela e botão por botão, com tudo testado em 1080p, 2K, 4K, ultrawide e notebook.

### No jogo
- **A barra e o HUD seguram o clique:** clicar num ícone da barra ou num botão do HUD não chega mais ao jogo (o personagem não anda nem usa skill). O clique também funciona em monitores 2K/4K e com a escala do Windows acima de 100%.
- **Tamanho do HUD:** o ↔, o canto e o novo "Tamanho do HUD" (em Ajustes) aumentam ou diminuem tudo junto, textos e ícones, sem quebrar o layout.
- **Gemas de suporte** marcam direto no HUD; listas grandes rolam por dentro sem cortar.
- **Price Check:** a janelinha fica do tamanho do item, sem cortar; afixos com prefixo/sufixo, tier, criado, profanado, talhado, runas e núcleos; textos em PT-BR quando há tradução.
- **Comparar item** voltou a pegar o item embaixo do mouse.
- Saiu a árvore da build por cima do jogo (Ctrl+F9).

### No painel
- **Tamanho do app** em Ajustes: Automático (pela sua tela) ou de 80% a 200%.
- **Meu farm:** ciclo de 1 a 5 em ordem, Jarvimp 3D, ícones das mecânicas e do loot, "Escolher no Top 5" leva ao Top 5 e "Criar estratégia" abre a Nova estratégia.
- **Meu próximo passo:** botão "Terminei a campanha"; o cartão do Intermediário ganhou o Jarvimp dando parabéns e os ícones dos menus.
- **Drop Atlas:** dificuldade muda na hora, botão para apagar variante, Mestres sem rolagem, árvores do Atlas, das mecânicas e a Genesis Tree em PT-BR.
- **Crafting e Drop Builder:** item colado com Ctrl+V mostra prefixo, sufixo, tier, implícito e o que está nos soquetes; Patuá entra no slot certo; o "+" das joias não pula a tela; o ✕ e os ícones do equipamento alinhados; o Drop Builder volta a instalar o Path of Building.
- **Builds Importadas:** "Jogar essa build para o Drop Builder" não duplica mais; os ícones das passivas aparecem.
- **Jarvimp** entende "Pedra-guia" e leva para a aba certa; "Pedra-guia" em PT-BR em todo o app (Waystone em inglês).
- Menu com a seleção fininha e o desenho do controle centralizado nos Ajustes.

- O histórico completo fica no [CHANGELOG.md](https://github.com/manoimp/DropQuest/blob/main/CHANGELOG.md).

## Qual arquivo baixar

| Sistema | Arquivo | Situação |
|---|---|---|
| **Windows 10/11 (64 bits)** | `DropQuest-Setup-1.5.0.exe` | **Versão principal** (Beta), completa |
| Linux (64 bits) | `DropQuest-1.5.0-linux-x86_64.AppImage` | ⚠️ **Teste**: pode apresentar bugs |
| Mac com chip Apple (M1 a M4) | `DropQuest-1.5.0-mac-arm64.zip` | ⚠️ **Teste**: pode apresentar bugs |
| Mac com processador Intel | `DropQuest-1.5.0-mac-x64.zip` | ⚠️ **Teste**: pode apresentar bugs |

Quem já tem o DropQuest no Windows recebe esta versão pelo botão **Atualizar**.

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
