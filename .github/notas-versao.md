# DROP QUEST v1.2.0 · Beta · Impstudio

O companheiro gratuito do canal Mano Imp para **Path of Exile 2**.

> **Versão Beta.** O DropQuest segue em Beta até o lançamento oficial, o **DropQuest 2.0**. Tudo já funciona, e cada atualização continua chegando pelo botão **Atualizar**.

## O que mudou na 1.2.0

### Um DropQuest para cada jogador: Iniciante, Intermediário e Avançado
Na primeira vez que abre, o app pergunta **"Como você joga?"** e mostra só o que faz sentido para você. Dá para trocar quando quiser em **Ajustes → Nível do jogador**, sem perder nada. Quem já usava o app continua no **Avançado**, com tudo como antes.

- **Iniciante:** a tela **Meu próximo passo** mostra o passo da campanha em frase simples, a sua build e como saber se um item presta. O **Jarvimp** fica grande do lado, lembrando do que fazer pelo log do jogo (subiu de nível, voltou à cidade, área perigosa) e montando a lista **"antes de sair da cidade"**. E tem o menu **Tenho uma dúvida**, com 40 perguntas de iniciante por assunto.
- **Intermediário:** a tela **Meu farm** junta o ciclo do farm: o **Top 5** do mercado com "Farmar esta", a **estratégia ativa** passo a passo, a média dos últimos mapas, o **loot que você checou hoje** com o Price Check e o resumo da build com aviso de resistência baixa. Ao terminar a campanha, o Jarvimp oferece o Intermediário.
- **Avançado:** o app completo. Ao subir de nível, um cartão mostra tudo que foi liberado e as palavras-chave de cada menu para perguntar ao Jarvimp.
- Telas de outro nível ficam no menu com **cadeado**: clique e o Jarvimp oferece liberar só aquela tela.

### Receitas de craft
Aprenda o craft do **Básico ao Avançado**, passo a passo, com as mesmas regras do simulador: mágico para subir de nível, raro do zero, Essência, trocar o modificador ruim, Presságios, Divina, Fratura, Essência perfeita, Abismo com facção e Vaal. Cada passo tem **"O que é?"** e o botão para testar no simulador (no Iniciante, ele libera o Crafting para você praticar).

### Glossário e "Pergunte ao Jarvimp"
- **Glossário:** todas as palavras que o Jarvimp entende, separadas pela tela para onde cada uma leva, com busca sem acento e com erro de digitação.
- **Rodapé "Pergunte ao Jarvimp"** em toda tela: clique numa palavra e o Jarvimp explica, mesmo sem abrir o guia.
- O Jarvimp aprendeu Economia, Top 5, Price Check, Comparar item, regex, Tábuas, Genesis Tree, Mestres do Atlas e Receitas.

### Visual e detalhes
- Borda fina de neon no menu clicado, selo do modo no topo e a seção **Ajuda** no menu.
- **Versão Beta**: o selo da versão mostra **BETA** até o lançamento oficial do DropQuest 2.0.
- A barra no jogo mostra só as telas do seu nível. Nada abre sozinho: toda tela abre pelo seu clique.
- O histórico completo fica no [CHANGELOG.md](https://github.com/manoimp/DropQuest/blob/main/CHANGELOG.md).

## Qual arquivo baixar

| Sistema | Arquivo | Situação |
|---|---|---|
| **Windows 10/11 (64 bits)** | `DropQuest-Setup-1.2.0.exe` | **Versão principal** (Beta), completa |
| Linux (64 bits) | `DropQuest-1.2.0-linux-x86_64.AppImage` | ⚠️ **Teste**: pode apresentar bugs |
| Mac com chip Apple (M1 a M4) | `DropQuest-1.2.0-mac-arm64.zip` | ⚠️ **Teste**: pode apresentar bugs |
| Mac com processador Intel | `DropQuest-1.2.0-mac-x64.zip` | ⚠️ **Teste**: pode apresentar bugs |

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
