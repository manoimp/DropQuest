# DROP QUEST v1.3.1 · Beta · Impstudio

O companheiro gratuito do canal Mano Imp para **Path of Exile 2**.

> **Versão Beta.** O DropQuest segue em Beta até o lançamento oficial, o **DropQuest 2.0**. Tudo já funciona, e cada atualização continua chegando pelo botão **Atualizar**.

## O que mudou na 1.3.1

- **Barra no jogo e HUD clicáveis de novo em monitores 2K e 4K (e com a escala do Windows acima de 100%)**: na 1.3.1 a barra crescia junto com a tela, mas o clique ainda era conferido no tamanho antigo, e os ícones da direita (Jarvimp, HUD e Ajustes) deixavam o clique passar para o jogo. Agora o clique acompanha a escala.
- O HUD acerta o tamanho sozinho quando a área da tela muda (por exemplo, quando a barra de tarefas some com o jogo em tela cheia).

### Da 1.3.0
- **Fim de jogo** no Meu próximo passo: o primeiro contato com o endgame em 12 passos, com "O que é?" pelo Jarvimp.
- **O app do tamanho certo em qualquer monitor**: 1080p, 2K, 4K e ultrawide.
- O histórico completo fica no [CHANGELOG.md](https://github.com/manoimp/DropQuest/blob/main/CHANGELOG.md).

## Qual arquivo baixar

| Sistema | Arquivo | Situação |
|---|---|---|
| **Windows 10/11 (64 bits)** | `DropQuest-Setup-1.3.1.exe` | **Versão principal** (Beta), completa |
| Linux (64 bits) | `DropQuest-1.3.1-linux-x86_64.AppImage` | ⚠️ **Teste**: pode apresentar bugs |
| Mac com chip Apple (M1 a M4) | `DropQuest-1.3.1-mac-arm64.zip` | ⚠️ **Teste**: pode apresentar bugs |
| Mac com processador Intel | `DropQuest-1.3.1-mac-x64.zip` | ⚠️ **Teste**: pode apresentar bugs |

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
