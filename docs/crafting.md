# Crafting no DropQuest: o que a tela faz e como funciona

Dados: o simulador do POE2WAY (montado a partir dos arquivos do jogo), baixados uma vez por `node scripts/gerar-craft.js`
e guardados em `data/craft.json` (versão do jogo e data ficam no arquivo). O app do jogador não acessa o site.
Pesos (chances): estimativa da comunidade (poe2db, Krakenbul, Prohibited Library). O jogo não publica os pesos reais.
Regras: `src/renderer/craft-motor.js` (testado em `scripts/check.js`). Tela: `src/renderer/craft.js`.

## Mapa das funcionalidades (POE2WAY → DropQuest)

| Parte | No POE2WAY | No DropQuest (versão 1) |
|---|---|---|
| Escolher item | Choose item (tipo + base) e item level | Tipo de item, base (com nível exigido) e nível do item (1–100); "Novo item" |
| Item no estilo do jogo | Raridade, requisitos, implícitos, modificadores | Igual: nome, tipo, raridade (cor do jogo), defesa/dano da base, qualidade, requisito, implícito, encantamento de corrupção, soquetes e runas, P/S e tier de cada modificador, fraturado, profano, essence/liga, corrompido, espelhado |
| Contadores | Prefix x / y · Suffix x / y | Igual (mágico 1/1, raro 3/3, joia 2/2) |
| Currency por categoria | Orbs, Essences, Omens, Abyss, Catalysts, Liquid Emotions, Quality, Sockets, Runes/Soul cores, Alloys, Special | As mesmas 11 abas, com ícone, nome no idioma do app e descrição ao passar o mouse; "Greater/Perfect" mostram o nível mínimo (35+, 50+...) |
| Só o que dá para usar | Usable currency only | "Só as que dá para usar agora" |
| Omens | Ficam ativos e são gastos pela currency certa | Clicar liga/desliga; a lista "Presságios ativos" mostra os ligados; somem quando usados |
| Chance de cada modificador | Modifier pool (All / Prefix / Suffix / Eligible only) com a chance por tentativa | Igual, agrupado por tipo (soma dos tiers) com os tiers dentro; chance calculada para a currency escolhida (com omens e nível mínimo) |
| Alvos | Target modifiers | Marcar ☆ no tipo ou no tier; a aba Alvos mostra a chance de cada orb (que dá para usar agora) acertar um alvo na próxima tentativa |
| Histórico | History | Cada passo, com "voltar para aqui"; Desfazer; Recomeçar (volta ao item original) |
| Montar o item | Set modifiers / Practice item | "Montar à mão": clicar num modificador da lista põe no item; ✕ tira; 🔒 fratura |
| Gasto | Total spent em Ex/Div (preços do mercado) | Contagem de cada currency usada (sem preço, por enquanto) |
| Preço | Price check / Methods & cost | **Fora desta versão** (pedido do Imp) |
| Importar item | Import item (texto do jogo) | **Clonar item** (Ctrl+C no jogo) |
| Guia | — | Botão 📖 Guia: 11 seções (começar, raridade, orbes, Maior/Perfeito, essências, presságios, Abismo, qualidade/soquetes, chances e alvos, montar à mão, busca) com busca própria |
| Busca | Busca de currency e modificadores | Texto ou regex (PT e EN) na currency (todas as categorias), nos modificadores e no guia; regex com erro vira texto |
| Regex para o jogo | — | Aba Alvos: "Copiar regex para o jogo" monta a busca da caixa do PoE2 (baú/vendedor) com o trecho exato do texto de cada alvo |
| Projetos | Project (salvar crafts) | **Ainda não** |

## Versão 2 (09/12/2026): inventário, calculadora e interação
| Parte | Como funciona |
|---|---|
| Baú (currency) | Clique = escolhe e abre a **caixa de descrição** (o que faz, categoria com o ícone da mecânica, nível mínimo, se dá para usar agora, botão Usar) · **botão direito** = usa no item da bancada · **segurar e arrastar** até um item = usa nele (o alvo acende com a linha fina vermelha neon) |
| Ícones das mecânicas | Originais do poe2db (minimapa): Abismo, Poço das Almas, Essência, Ritual (presságios), Breach (catalisadores), Delirium (emoções líquidas), nas categorias, abas e no item |
| Item | Implícito no topo, depois os prefixos (P vermelho chapado) e os sufixos (S vazado); o profano escondido aparece em **verde** com o ícone do Poço das Almas |
| Cálculo | `craft-calc.js` (mesmas fórmulas do Path of Building PoE2 `Item.lua`, conferidas no Solved Exile em 09/12/2026: a qualidade multiplica à parte e o arredondamento é para o mais próximo): dano físico/elemental/caos, ataques por segundo, crítico e DPS; armadura, evasão, escudo de energia, Ward, bloqueio e espírito; base ao lado, ▲ verde neon / ▼ vermelho e a mudança do último passo |
| Abismo por facção | Aba Abismo: Ulaman, Amanamu e Kurgal (ícone do presságio de cada uma) com os profanos desta base em Prefixo e Sufixo; o que o nível do item ainda não alcança fica apagado |
| Inventário | Vista Inventário: boneco com Swap I e II, slots com borda vermelha neon quando equipados e VAZIO/EMPTY quando não; em volta de cada item as currencies usadas em sequência e dentro a faixa de cores; inventário de 40 casas embaixo (arrastar, botão direito equipa/guarda, ✕ apaga); Shift compara com o equipado |
| Conjunto | Vida, armadura, evasão, escudo de energia, Ward, mana, espírito, atributos e resistências (fogo, frio, raio, caos) com barra até o máximo (75% + máximo extra) |
| Clonar item | Ctrl+C no jogo → botão Clonar item: base, raridade, nome, nível, qualidade, soquetes, corrompido e cada modificador pelo texto (o valor escolhe o tier); linhas sem modificador conhecido ficam como texto; único fica só para guardar e comparar |

## Regras de cada currency (como o motor aplica)

| Currency | Regra |
|---|---|
| Transmutação | Normal → mágico com 1 modificador |
| Aumento | Mágico com espaço → +1 modificador |
| Regal | Mágico → raro, +1 modificador |
| Alquimia | Normal ou mágico → raro com 4 modificadores |
| Exaltado | Raro → +1 modificador (até 3 prefixos e 3 sufixos) |
| Caos | Raro: tira 1 modificador aleatório e põe 1 novo |
| Anulação | Tira 1 modificador aleatório (nunca o fraturado) |
| Divina | Sorteia de novo os valores (menos o fraturado) e do implícito |
| Fratura | Raro com 4+ modificadores: trava 1 aleatório |
| Greater / Perfect | Igual à versão normal, mas só modificadores de nível 35+/50+ (transmutação e aumento: 44+/70+) |
| Essence (menor, normal, maior) | Mágico → raro com o modificador garantido daquela base |
| Essence perfeita / corrompida, Liga, Emoção líquida | Raro: tira 1 aleatório e põe o garantido (se a família do garantido já existe, troca esse) |
| Qualidade (pedra, lasca, gravador) | +5% no normal, +2% no mágico, +1% no raro, até 20%, só na base certa |
| Infusor Vaal | Passa do máximo em até 10%, com chance de corromper |
| Catalisador | Qualidade de um tipo (vida, mana, ...) em anel/amuleto; troca o tipo anterior |
| Orbe do Artífice | +1 soquete até o máximo da base pelo nível |
| Runa / núcleo | Ocupa um soquete livre, com o efeito para aquele tipo de item |
| Vaal | Corrompe: nada muda, ganha encantamento, valores de novo ou +1 soquete |
| Espelho | Cópia espelhada: não aceita mais nada |
| Osso (Abismo) | Raro: põe um modificador profano escondido (osso certo para arma, joia ou armadura; osso fraco tem nível máximo) |
| Poço das Almas | Revela: 3 opções do grupo profano da base; você escolhe uma |
| Sortear de novo | Só com o Presságio dos Ecos Abissais ativo na hora de revelar (1 vez) |

Modificadores sempre respeitam: nível do item, uma família por item, espaço do lado (prefixo/sufixo) e o peso da base.
No Abismo, o item precisa de 40% do nível do modificador (regra do arquivo de dados).

## Omens (23)

| Omen | Efeito |
|---|---|
| Whittling (Desbaste) | O próximo Caos tira o modificador de menor nível |
| Sinistral / Dextral Erasure | O próximo Caos tira só prefixo / só sufixo |
| Sinistral / Dextral Alchemy | A próxima Alquimia sai com o máximo de prefixos / sufixos |
| Sinistral / Dextral Coronation | O próximo Regal põe só prefixo / só sufixo |
| Greater Exaltation | O próximo Exaltado põe 2 modificadores |
| Sinistral / Dextral Exaltation | O próximo Exaltado põe só prefixo / só sufixo |
| Catalysing Exaltation | O próximo Exaltado usa a qualidade de catalisador para favorecer aquele tipo |
| Greater Annulment | A próxima Anulação tira 2 |
| Sinistral / Dextral Annulment | A próxima Anulação tira só prefixo / só sufixo |
| Light (Luz) | A próxima Anulação tira só modificador profano |
| Sinistral / Dextral Crystallisation | A próxima essence perfeita/corrompida tira só prefixo / só sufixo |
| Sovereign / Liege / Blackblooded | O próximo osso garante Ulaman / Amanamu / Kurgal |
| Sinistral / Dextral Necromancy | O próximo osso põe só prefixo / só sufixo |
| Abyssal Echoes | Ao revelar, permite sortear as opções de novo uma vez |

## Auditoria das regras (08/12/2026)
Conferido contra as descrições do arquivo de dados e as mecânicas do jogo. Corrigido:
- Crânio Conservado (osso de joia) só em joia (antes aceitava qualquer item).
- Osso antigo (40+) só oferece modificadores de nível 40+ no Poço das Almas.
- O profano ainda escondido não sai no Caos nem na Anulação (só saindo revelado).
- Orbe do Artífice só em arma marcial, varinha, cajado e armadura (cetro não).
Tudo coberto por testes em `scripts/check.js`.

## O que ainda é aproximado
- Chances: os pesos são estimativa da comunidade.
- Vaal e infusor: o jogo não publica as chances; usamos chances iguais entre os resultados.
- Catalisador: a quantidade de qualidade segue a regra da pedra de qualidade; o efeito no valor dos modificadores ainda não é mostrado.
- Chance de alvo com Caos: considera o item como está (não desconta o modificador que o Caos tira antes).
