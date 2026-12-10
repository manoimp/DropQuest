# DROP QUEST v1.3.0 · Beta · Impstudio

O companheiro gratuito do canal Mano Imp para **Path of Exile 2**.

> **Versão Beta.** O DropQuest segue em Beta até o lançamento oficial, o **DropQuest 2.0**. Tudo já funciona, e cada atualização continua chegando pelo botão **Atualizar**.

## O que mudou na 1.3.0

### Fim de jogo: o primeiro contato com o endgame
O **Meu próximo passo** ganhou duas abas: **Início do jogo** (a campanha, como antes) e **Fim de jogo**. A aba nova ensina, em 12 passos curtos, o que fazer depois da campanha, no mesmo caminho do guia do canal:

- **Primeiros mapas:** conhecer o Atlas, a Waystone no Map Device, começar pelos tiers baixos e guardar Waystones.
- **Entender o Atlas:** risco e recompensa, Torres Precursoras, árvore do Atlas e escolher uma mecânica.
- **O seu objetivo:** fortalecer a defesa, Fortaleza Precursora e Cidadelas, chefes Pinnacle e escolher o seu caminho.

Cada passo tem **"O que é?"**, que o Jarvimp explica, e **"Já fiz"**. O log confirma sozinho quando você chega ao Atlas, faz o primeiro mapa e os 10 primeiros. As 12 caixas têm o mesmo tamanho, e o Jarvimp acompanha a rolagem com os lembretes do endgame. O botão **"Assistir o guia do Mano Imp"** abre o vídeo no YouTube.

### O app do tamanho certo em qualquer monitor
O DropQuest agora ocupa a mesma proporção da tela em **1080p, 2K, 4K e ultrawide**: o painel, o HUD, a barra no jogo, o Price Check e o Comparar item crescem junto com o monitor (respeitando a escala do Windows). No ultrawide bem largo, o conteúdo fica centralizado.

- O histórico completo fica no [CHANGELOG.md](https://github.com/manoimp/DropQuest/blob/main/CHANGELOG.md).

## Qual arquivo baixar

| Sistema | Arquivo | Situação |
|---|---|---|
| **Windows 10/11 (64 bits)** | `DropQuest-Setup-1.3.0.exe` | **Versão principal** (Beta), completa |
| Linux (64 bits) | `DropQuest-1.3.0-linux-x86_64.AppImage` | ⚠️ **Teste**: pode apresentar bugs |
| Mac com chip Apple (M1 a M4) | `DropQuest-1.3.0-mac-arm64.zip` | ⚠️ **Teste**: pode apresentar bugs |
| Mac com processador Intel | `DropQuest-1.3.0-mac-x64.zip` | ⚠️ **Teste**: pode apresentar bugs |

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
