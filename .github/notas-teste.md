**Versão de TESTE do DropQuest.** Não é a versão oficial: quem usa a versão oficial não recebe esta pelo botão Atualizar.

## Qual arquivo baixar

| Sistema | Arquivo |
|---|---|
| Windows 10/11 (64 bits) | `DropQuest-Setup-…exe` |
| Linux (64 bits, qualquer distribuição) | `DropQuest-…-linux-x86_64.AppImage` |
| Mac com chip Apple (M1, M2, M3, M4) | `DropQuest-…-mac-arm64.zip` |
| Mac com processador Intel | `DropQuest-…-mac-x64.zip` |

## O que funciona em cada sistema

- **Windows:** tudo, como na versão oficial.
- **Linux e Mac (primeiro teste):** as telas, Crafting, Drop Atlas, Estratégia de Atlas, tradução lida do jogo instalado e o guia.
  Ainda **não** funcionam: a detecção do jogo e das teclas (HUD e barra por cima do jogo) e o Drop Builder (o motor do
  Path of Building ainda é só para Windows).

## Como abrir

- **Windows:** o Windows pode avisar "O Windows protegeu o computador" porque o instalador não é assinado: clique em
  *Mais informações* → *Executar assim mesmo*.
- **Linux:** dê permissão de execução (`chmod +x DropQuest-*.AppImage`) e abra com dois cliques ou pelo terminal.
- **Mac:** o app não é assinado pela Apple. Descompacte o .zip, arraste o DropQuest para Aplicativos e, na primeira vez, clique com o botão
  direito → *Abrir*. Se aparecer "está danificado", rode no Terminal:
  `xattr -cr /Applications/DropQuest.app` (e, se ainda não abrir, `codesign --force --deep --sign - /Applications/DropQuest.app`).

## Mandar retorno

Abra uma *Issue* no GitHub dizendo o sistema (Windows/Linux/Mac, versão) e o que aconteceu. Se der erro, o arquivo
`erros.log` fica na pasta de dados do app.

Código sob GPL-3.0-or-later. Nome, marca e visual do DropQuest © Mano Imp.
