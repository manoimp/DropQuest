// Drop Builder › Path of Exile 2: planejador de build com o motor do Path of Building PoE2 (os mesmos números do PoB).
// O motor roda num processo à parte (src/builder); esta tela só monta a build e mostra o resultado.
// Personagem (classe, ascendência, nível) · importar código do PoB · usar o equipamento do Crafting · escolher a
// habilidade principal · Cálculos (dano, vida, defesas, maior golpe, resistências e atributos) · exportar o código.
(function () {
  const esc = window.esc;
  const T = {
    pt: { tit: 'Drop Builder', jogo: 'Path of Exile 2', sub: 'O Drop Builder é completamente inspirado no Path of Building PoE2 e usa a fonte dele: o mesmo código de cálculo do PoB, rodando dentro do DropQuest, com o nosso visual.',
      motor: 'Motor', instalar: 'Instalar o motor', instalarDica: 'Baixa o Path of Building PoE2 (código aberto, licença MIT) direto do GitHub oficial: cerca de 36 MB, uma vez só. Depois funciona sem internet.',
      baixando: p => `Baixando o motor… ${Math.round(p * 100)}%`, testando: 'Conferindo o motor com os testes do próprio Path of Building…', abrindo: 'Abrindo o motor…',
      validado: (v, n) => `Path of Building PoE2 ${v} · validado com ${n} testes do próprio PoB`, nova: v => `Nova versão do Path of Building: ${v}`, atualizar: 'Atualizar o Drop Builder', procurar: 'Procurar atualização',
      mbImportada: n => `Build importada e guardada em Minhas builds: ${n}. Troque o nome e clique em Salvar alterações se quiser.`, mbJaExiste: n => `Essa build já está em Minhas builds: ${n}. Abri ela aqui (sem duplicar).`, colarSemSlot: 'Este item não tem encaixe no Drop Builder: joia entra pela árvore de passivas do Path of Building.', criar: 'CRIAR', bNoHud: n => `${n} está no HUD: as gemas e a árvore de cada fase aparecem por cima do jogo (Builds Importadas › selo DROP BUILDER).`, bSemHud: 'Essa build ainda não tem árvore nem gemas para o HUD: monte a árvore ou ligue o Crafting.', bImportarSujo: 'Você está editando com mudanças não salvas: clique em Salvar tudo ou ✕ Cancelar edição antes de colar outro código.', bSalveAntes: 'Você está editando: clique em Salvar tudo primeiro (o código e o HUD levam a build salva).', abaAtlasB: 'Atlas', atSelTit: 'Estratégia do Atlas desta build', atMinhas: 'Minhas estratégias', atNenhuma: '— Nenhuma —', atCriar: '＋ Criar estratégia', atCole: 'Ou cole', atColePh: 'Código DQA1-… ou link do planner do Maxroll', atImportar: 'Importar', atColeAntes: 'Cole o código DQA1-… ou o link do Maxroll no campo ao lado.', atImportando: 'Importando a estratégia…', atImportado: (n, ed) => `Estratégia importada: ${n}.` + (ed ? ' Ela já está escolhida para esta build: clique em Salvar Atlas na build.' : ' Escolha ela em Minhas estratégias (no ✎ Editar) para ligar a esta build.'), atImpErro: e => e === 'codigo-invalido' ? 'Esse código não abriu: ele chegou incompleto. O WhatsApp e o Discord apagam o "_" do texto; peça um código novo (o DropQuest atualizado não usa mais "_") ou que mandem dentro de um bloco de código.' : e === 'atlas-vazio' ? 'Esse código ou link não tem nenhuma árvore do Atlas.' : 'Não deu para importar: ' + (e || 'erro desconhecido'), atSalvar: 'Salvar Atlas na build', atStatus: (n, a) => `Build ${n} · ${a ? 'Atlas salvo: ' + a : 'sem Atlas ainda'}`, atNaoSalvo: '● Atlas não salvo', atParaTrocar: ' · clique em ✎ Editar para trocar', atSalvo: (n, a) => `Atlas salvo na build ${n}: ${a || 'sem estratégia'}.`, atSemBuild: 'Abra ou crie uma build em Minhas builds para ligar uma estratégia a ela.', atLista: (n, f) => `${n} · ${f ? 'Feita no DropQuest' : 'Importada'}`, bNova: '＋ Nova build', bEditar: '✎ Editar', bNomeRot: 'Nome da build', bNomePh: 'Ex.: Monge Tempestade · Nível 40', bCancelarEd: '✕ Cancelar edição', bSalvarTudo: 'Salvar tudo', bDeletar: '🗑 Deletar', bCalcular: 'Calcular PoB', bGerarDQ: '◆ Gerar código DQ',
      bNovaTit: 'Nova build', bNovaPh: 'Nome da build (ex.: Duelista Crítico)', bNovaDica: 'A build nasce vazia e já em edição: monte a árvore em Árvore de passivas, o Atlas na aba Atlas e o equipamento no Crafting. Depois, Salvar tudo.', bCriar: 'Criar e editar', bCancelar: 'Cancelar',
      bApagarTxt: n => `Apagar "${n}"? Isso apaga a build inteira: a árvore de passivas, o Atlas e o equipamento dela também.`, bApagarBtn: 'Apagar build', bTrocarTxt: (n, p) => `A build "${n}" tem mudanças não salvas (${p}).`, bSalvarAbrir: 'Salvar e abrir a outra', bDescartar: 'Descartar', bVoltar: 'Voltar',
      bSelo: 'Build', bEditando: 'EDITANDO', bNaoSalvo: '● não salvo', bSemAberta: 'Nenhuma build aberta', bEditarDica: 'Editando: as abas Build, Árvore de passivas e Atlas ficam liberadas. Cada aba tem o seu Salvar; Salvar tudo grava tudo.', bSalvoTudo: n => `Build "${n}" salva inteira.`, bCancelado: 'Edição cancelada: a build voltou a como estava.',
      bImportou: (n, a, i, j, g) => `Build importada e salva: ${n} · ${a} passivas na árvore, ${i} itens, ${j} joias e ${g} habilidades.`, bJaSalvo: n => `Esse código já estava salvo: ${n} foi aberta (sem duplicar).`, bFora: n => ` ${n} passivas não existem mais na árvore atual.`, bDqOk: n => `Código DQ da build inteira copiado (${n} caracteres): leva Build, Árvore de passivas, Atlas e equipamento.`, bSemBuild: 'Abra ou crie uma build primeiro.', partesNomes: { arvore: 'árvore', atlas: 'Atlas', equip: 'equipamento' },
      mbTit: 'Minhas builds', mbNova: 'Criar nova build', mbNome: 'Nome da build', mbSalvar: 'Salvar build', mbAtualizar: 'Salvar alterações', mbVazio: 'Nenhuma build salva ainda. Crie do zero ou importe um código do PoB e clique em Salvar build.', mbApagar: 'Apagar esta build', mbConfirma: n => `Apagar a build "${n}"? Não dá para desfazer.`, mbSalva: n => `Build "${n}" salva.`, mbPadrao: c => `Minha build de ${c}`, mbCraft: 'ligada ao Crafting', mbNovaDica: 'Build nova: escolha a classe, o nível, equipe itens (do Crafting ou Ctrl+V) e clique em Salvar build.',
      joiasTit: n => `Joias na árvore (${n})`, raioJ: 'Raio', limitado: n => `Limitado a: ${n}`, joiaSemNo: 'encaixe não alocado', joiasCraft: (p, off, sem, ig) => `Joias do Crafting na árvore: ${p} encaixada${p === 1 ? '' : 's'}` + (ig ? ` · ${ig} já estava${ig === 1 ? '' : 'm'} lá` : '') + (off ? ` · ${off} em encaixe não alocado (aloque o encaixe na Árvore de passivas para valer)` : '') + (sem ? ` · ${sem} sem encaixe livre na árvore` : '') + '.',
      suportes: 'Suportes', campoImportar: 'Código DQ ou PoB', codigoDQ: 'Gerar código DropQuest', codigoDQDica: 'Copia um código com a build inteira (itens, árvore, gemas e o nome): em outro PC, cole em Importar build e clique em Calcular.', codigoDQOk: 'Código copiado! Em outro DropQuest, cole em Importar build e clique em Calcular: a build abre igualzinha e entra em Minhas builds.', codigoDQSem: 'Abra ou monte uma build antes de gerar o código.', codigoDQRuim: 'Esse código do DropQuest está incompleto ou foi copiado errado. Copie de novo.', nenhumaCarregada: 'Nenhuma build carregada.', mbDeletada: n => `Build deletada: ${n}. Nenhuma build carregada: escolha uma em Minhas builds, importe um código do PoB ou crie uma nova.`, gEfeitos: 'Efeitos neste nível (verde ganha · vermelho perde)', slotVazio: 'vazio · clique e Ctrl+V', slotNadaCurto: 'nada copiado: Ctrl+C num item antes', slotColarAgora: 'aperte Ctrl+V para colar o item', slotVazioDica: 'Copie um item no jogo ou no Crafting (mouse em cima + Ctrl+C), clique aqui e aperte Ctrl+V: ele entra na build e os cálculos mostram como fica. Num item já equipado, mouse em cima + Ctrl+V troca o item.', slotColou: s => `Item colado em ${s}: os cálculos já são com ele.`, slotSemItem: 'Nada copiado: copie um item no jogo ou no Crafting (Ctrl+C) e aperte Ctrl+V de novo.', compCraft: 'No Crafting', compPob: 'Na build (Drop Builder)', compDica: 'ALT: comparando com o item do mesmo encaixe no Crafting · em vermelho o que só um dos dois tem', compSem: 'ALT: nenhum item equipado neste encaixe no Crafting',
      importadaDe: c => `Build importada · ${c}`, personagem: 'Personagem', classe: 'Classe', ascendencia: 'Ascendência', semAsc: 'Sem ascendência', semBuild: '— Nenhuma build aberta —', nivel: 'Nível',
      importar: 'Importar build', importarDica: 'Cole o código do Path of Building, um código do DropQuest (DQB1-…) o link do pobb.in, poe.ninja, Maxroll ou Pastebin, ou o JSON do planejador (poe.ninja: Export Build Planner file).',
      abaBuild: 'Build', abaPassivas: 'Árvore de passivas', abaAtlas: 'Árvore do Atlas', conjunto: 'Conjunto da árvore', semPassivas: 'A build ainda não tem passivas: importe um código do Path of Building.',
      atlasDica: 'O código do Path of Building não traz a árvore do Atlas: ela vem dos sites. Cole o link do planner do Maxroll desta build ou escolha o arquivo .build/.zip do Mobalytics.', atlasImportar: 'Importar link', atlasArquivo: 'Arquivo do Mobalytics', atlasVazio: 'Nenhuma árvore do Atlas nesta build ainda.', atlasVariante: 'Variante', atlasLimpar: 'Tirar a árvore do Atlas', atlasDoPlanner: 'Esse link do Maxroll trouxe a árvore do Atlas: ela ficou guardada em Drop Atlas › Passivas do Atlas. Para os cálculos, cole o código do Path of Building.',
      gSuporte: 'Suporte', gHabilidade: 'Habilidade', gNivel: 'Nível', gQual: 'Qualidade', gLineage: 'Gema Lineage', gPrincipal: 'Habilidade principal (o DPS é dela)', gTornar: 'Clique no ◇ para tornar principal', gClique: 'Clique para ver o DPS desta habilidade nos Cálculos',
      erros2: { 'atlas-vazio': 'Esse link ou arquivo não traz árvore do Atlas preenchida.', 'atlas-link': 'Cole um link do planner do Maxroll (maxroll.gg/poe2/planner/…).', 'nao-poe2': 'Esse código não é do Path of Building PoE2. O Drop Builder é só para Path of Exile 2: abra a build no Path of Building PoE2 e copie o código de lá.', 'build-nao-abriu': 'O Path of Building não conseguiu abrir essa build (código cortado ou de uma versão que ele não reconhece). A build anterior continua aberta.', 'link-planner': 'Link do planner do Maxroll não traz o código do PoB: no Maxroll, use Exportar → Path of Building e cole o código ou o link maxroll.gg/poe2/pob/…' },
      confere: (i, t) => `Igual ao Path of Building: ${i} de ${t} números conferidos com os que o PoB salvou neste código`, confereDif: (i, t) => `${i} de ${t} números iguais aos que o PoB salvou neste código. Os diferentes:`, confereDica: 'Diferença costuma ser código salvo numa versão anterior do PoB ou com outra configuração.',
      ctrlc: 'Ctrl+C copia este item para colar no Crafting', itemCopiado: '✓ Copiado! No Crafting → Inventário, aperte Ctrl+V para colar no slot.', raridades: { NORMAL: 'Normal', MAGIC: 'Mágico', RARE: 'Raro', UNIQUE: 'Único', RELIC: 'Relíquia' }, ilvl: 'Nível do item', qualidade: 'Qualidade', req: 'Requer nível', implicito: 'Implícito', corrompido: 'Corrompido', espelhado: 'Espelhado', semSuporte: 'ainda não calculado pelo PoB',
      wFis: 'Dano físico', wEle: 'Dano elemental', wCaos: 'Dano de caos', wCrit: 'Chance de crítico', wAps: 'Ataques por segundo', wDps: 'DPS da arma', dArm: 'Armadura', dEva: 'Evasão', dEs: 'Escudo de energia', dWard: 'Runic Ward', dBloq: 'Chance de bloqueio',
      erros: { 'codigo-invalido': 'Isso não parece um código do Path of Building. Copie o código inteiro (no PoB: Importar/Exportar → Gerar) ou cole o link da build.', 'link-desconhecido': 'Esse link não é de um site de builds conhecido. Use pobb.in, poe.ninja, Maxroll ou Pastebin, ou cole o código.', 'link-falhou': 'Não deu para baixar a build desse link (sem internet ou o link saiu do ar).', 'motor fechado': 'O motor ainda está abrindo: tente de novo em alguns segundos.' }, calcular: 'Calcular', exportar: 'Copiar código do PoB', copiado: 'Código copiado.',
      itens: 'Equipamento', doCrafting: 'Usar meu equipamento do Crafting', doCraftingDica: 'Os itens equipados no Inventário do Crafting vão para a build.', semItens: 'Nada equipado.', tirar: 'Tirar',
      habilidades: 'Habilidades', ascSups: 'Suportes no Crafting', ascSupsDica: 'Abre o Crafting com esta habilidade para encaixar os suportes', daAsc: 'da ascendência', daAscDica: 'Habilidade que a passiva da ascendência dá (Grants Skill)', principal: 'Principal', semGemas: 'Sem gemas: importe um código do PoB para ver as habilidades.',
      calculos: 'Cálculos', arquivoBtn: 'Abrir arquivo .build', arquivoDica: 'Arquivo do planejador do jogo: .build ou .json do poe.ninja (Export Build Planner file), ou o .zip do Mobalytics', jsonLendo: 'Lendo o JSON da build (árvore e gemas)…', jsonInvalido: 'Esse texto parece JSON, mas está incompleto. Copie o arquivo inteiro, do { até o }.', jsonErro: 'Não deu para abrir esse JSON de build', jsonFora: l => `O Path of Building ainda não tem ${l.length === 1 ? 'esta gema nova' : 'estas gemas novas'}, que ficaram fora do cálculo (estão em Builds Importadas): ${l.join(', ')}.`, custoAndando: (f, t) => `Lendo ${f} de ${t}…`, custoVazioCurto: 'Sem itens para precificar', custoVazio: 'Esta build não tem itens mágicos, raros ou únicos para calcular. Importe a build com os itens ou ligue o equipamento do Crafting.', custoItens: 'Por item', custoPouco: 'só 1 anúncio, pode estar fora do preço', custoNada: 'sem anúncio parecido', semPrecoTit: 'Não encontrado na busca', semPrecoTx: 'O trade não tem nenhum anúncio parecido com este item. Procure manualmente no site do trade (pathofexile.com/trade2), afrouxando os afixos.', custoTit: 'Custo total estimado da build', custoBtn: 'Calcular custo', custoLendo: 'Lendo os preços…', custoDe: (q, l) => `Média do trade de ${q} itens · liga ${l}`, custoSem: q => `${q} sem anúncio parecido`, custoErro: 'Não deu para ler os preços agora. Tente de novo em 1 minuto.', custoDica: 'Estimativa: a média do que itens parecidos com os da build custam no trade agora. Não é o preço exato.', lembrete: 'Lembrete: estes números são um rumo, não a verdade absoluta. Uma troca que mostra MENOS DPS aqui pode AUMENTAR o dano da build no conjunto (penetração, mais dano contra inimigo com debuff, efeitos que dependem de chance ou de outra habilidade). Entenda o que cada mudança faz antes de decidir.', dps: 'DPS', habilidade: 'Habilidade', media: 'Dano médio por acerto', vel: 'Ataques/​conjurações por segundo', crit: 'Chance de crítico', mult: 'Multiplicador de crítico', acerto: 'Chance de acertar',
      vida: 'Vida', es: 'Escudo de energia', mana: 'Mana', espirito: 'Espírito', ward: 'Runic Ward', ehp: 'Vida efetiva', armadura: 'Armadura', evasao: 'Evasão', bloqueio: 'Bloqueio', deflexao: 'Deflexão',
      maxHit: 'Maior golpe que você aguenta', fisico: 'Físico', fogo: 'Fogo', frio: 'Frio', raio: 'Raio', caos: 'Caos', resist: 'Resistências', atributos: 'Atributos', forca: 'Força', destreza: 'Destreza', inteligencia: 'Inteligência',
      hud: 'Usar no HUD', hudTit: 'Levar para o HUD', hudNome: 'Nome da build', hudVeio: 'O que veio do Path of Building', hudPara: 'Para onde vai cada conjunto', hudConj: 'Conjunto no PoB', hudArv: 'Árvore', hudGem: 'Gemas', hudNoHud: 'No HUD',
      hudAto: a => `aba ${a} · troca sozinho`, hudFase: f => `fase ${f} (escolha nas Configurações da build)`, hudUnica: f => `fase ${f} · já escolhida`, hudSemTitulo: '(sem título)', hudPassivas: n => `${n} passivas`, hudGrupos: n => `${n} grupo${n === 1 ? '' : 's'}`,
      hudResumo: (c, a, n, ar, cj, h, sp) => `${c}${a ? ' · ' + a : ''} · nível ${n} · ${ar} conjunto${ar === 1 ? '' : 's'} de árvore · ${cj} de gemas · ${h} habilidade${h === 1 ? '' : 's'} · ${sp} suporte${sp === 1 ? '' : 's'}`,
      hudRegra: 'Conjunto com nome de ato (Act 1, Act 2…) vira a aba do ato e troca sozinho na campanha. Outro nome vira uma fase (Early, Mid, Endgame). Build com um conjunto só vira uma fase única.',
      hudJunto: 'Junto vai: ícones e nomes das gemas em PT (EN) · árvore de passivas por ato · checks de gema pega e PRONTO · botão das gemas do controle · o código do PoB guardado.',
      hudSalvar: 'Salvar e usar no HUD', hudSubstituir: 'Já existe uma build com esse nome: salvar substitui.', hudVazia: 'A build está vazia (sem gemas e sem passivas): importe um código do PoB ou monte a build antes de levar para o HUD.', cancelar: 'Cancelar', hudOk: n => `Pronto: "${n}" está nas Builds e ativa no HUD.`, verBuilds: 'Ver nas Builds', hudLendo: 'Lendo a build…',
      defesas: 'Vida e defesas', fonte: 'Cálculos do Path of Building PoE2 (MIT) rodando no DropQuest · sem internet', erro: 'Erro', vazio: 'Escolha a classe ou importe um código do PoB para começar.', movimento: 'Velocidade de movimento' },
    en: { tit: 'Drop Builder', jogo: 'Path of Exile 2', sub: 'Drop Builder is fully inspired by Path of Building PoE2 and uses its source: the same PoB calculation code, running inside DropQuest, in our own look.',
      motor: 'Engine', instalar: 'Install the engine', instalarDica: 'Downloads Path of Building PoE2 (open source, MIT licence) straight from the official GitHub: about 36 MB, once. It works offline afterwards.',
      baixando: p => `Downloading the engine… ${Math.round(p * 100)}%`, testando: 'Checking the engine against Path of Building’s own tests…', abrindo: 'Opening the engine…',
      validado: (v, n) => `Path of Building PoE2 ${v} · validated with ${n} of PoB’s own tests`, nova: v => `New Path of Building version: ${v}`, atualizar: 'Update Drop Builder', procurar: 'Check for updates',
      mbImportada: n => `Build imported and saved to My builds: ${n}. Rename it and click Save changes if you want.`, mbJaExiste: n => `That build is already in My builds: ${n}. Opened it here (no duplicate).`, colarSemSlot: 'This item has no slot in Drop Builder: jewels go in through the Path of Building passive tree.', criar: 'CREATE', bNoHud: n => `${n} is on the HUD: the gems and the tree of each phase show over the game (Imported builds › DROP BUILDER badge).`, bSemHud: 'This build has no tree or gems for the HUD yet: build the tree or link Crafting.', bImportarSujo: 'You are editing with unsaved changes: click Save all or ✕ Cancel editing before pasting another code.', bSalveAntes: 'You are editing: click Save all first (the code and the HUD take the saved build).', abaAtlasB: 'Atlas', atSelTit: 'Atlas strategy of this build', atMinhas: 'My strategies', atNenhuma: '— None —', atCriar: '＋ Create strategy', atCole: 'Or paste', atColePh: 'DQA1-… code or Maxroll planner link', atImportar: 'Import', atColeAntes: 'Paste the DQA1-… code or the Maxroll link in the field beside it.', atImportando: 'Importing the strategy…', atImportado: (n, ed) => `Strategy imported: ${n}.` + (ed ? ' It is already picked for this build: click Save Atlas to the build.' : ' Pick it in My strategies (in ✎ Edit) to link it to this build.'), atImpErro: e => e === 'codigo-invalido' ? 'That code did not open: it arrived incomplete. WhatsApp and Discord remove the "_" from text; ask for a new code (the updated DropQuest no longer uses "_") or to send it inside a code block.' : e === 'atlas-vazio' ? 'That code or link has no Atlas tree.' : 'Could not import: ' + (e || 'unknown error'), atSalvar: 'Save Atlas to the build', atStatus: (n, a) => `Build ${n} · ${a ? 'saved Atlas: ' + a : 'no Atlas yet'}`, atNaoSalvo: '● Atlas not saved', atParaTrocar: ' · click ✎ Edit to change', atSalvo: (n, a) => `Atlas saved to the build ${n}: ${a || 'no strategy'}.`, atSemBuild: 'Open or create a build in My builds to link a strategy to it.', atLista: (n, f) => `${n} · ${f ? 'Made in DropQuest' : 'Imported'}`, bNova: '＋ New build', bEditar: '✎ Edit', bNomeRot: 'Build name', bNomePh: 'E.g.: Storm Monk · Level 40', bCancelarEd: '✕ Cancel editing', bSalvarTudo: 'Save all', bDeletar: '🗑 Delete', bCalcular: 'Calculate PoB', bGerarDQ: '◆ Generate DQ code',
      bNovaTit: 'New build', bNovaPh: 'Build name (e.g. Crit Duelist)', bNovaDica: 'The build starts empty and already in edit mode: set up the tree in Passive tree, the Atlas in the Atlas tab and the gear in Crafting. Then, Save all.', bCriar: 'Create and edit', bCancelar: 'Cancel',
      bApagarTxt: n => `Delete "${n}"? This deletes the whole build: its passive tree, Atlas and gear too.`, bApagarBtn: 'Delete build', bTrocarTxt: (n, p) => `The build "${n}" has unsaved changes (${p}).`, bSalvarAbrir: 'Save and open the other', bDescartar: 'Discard', bVoltar: 'Back',
      bSelo: 'Build', bEditando: 'EDITING', bNaoSalvo: '● unsaved', bSemAberta: 'No build open', bEditarDica: 'Editing: the Build, Passive tree and Atlas tabs are unlocked. Each tab has its own Save; Save all saves everything.', bSalvoTudo: n => `Build "${n}" saved.`, bCancelado: 'Editing cancelled: the build is back as it was.',
      bImportou: (n, a, i, j, g) => `Build imported and saved: ${n} · ${a} passives in the tree, ${i} items, ${j} jewels and ${g} skills.`, bJaSalvo: n => `That code was already saved: ${n} was opened (no duplicate).`, bFora: n => ` ${n} passives no longer exist in the current tree.`, bDqOk: n => `DQ code of the whole build copied (${n} characters): carries Build, Passive tree, Atlas and gear.`, bSemBuild: 'Open or create a build first.', partesNomes: { arvore: 'tree', atlas: 'Atlas', equip: 'gear' },
      mbTit: 'My builds', mbNova: 'Create new build', mbNome: 'Build name', mbSalvar: 'Save build', mbAtualizar: 'Save changes', mbVazio: 'No saved builds yet. Start from scratch or import a PoB code and click Save build.', mbApagar: 'Delete this build', mbConfirma: n => `Delete the build "${n}"? This cannot be undone.`, mbSalva: n => `Build "${n}" saved.`, mbPadrao: c => `My ${c} build`, mbCraft: 'linked to Crafting', mbNovaDica: 'New build: pick the class and level, equip items (from Crafting or Ctrl+V) and click Save build.',
      joiasTit: n => `Jewels in the tree (${n})`, raioJ: 'Radius', limitado: n => `Limited to: ${n}`, joiaSemNo: 'socket not allocated', joiasCraft: (p, off, sem, ig) => `Crafting jewels in the tree: ${p} socketed` + (ig ? ` · ${ig} already there` : '') + (off ? ` · ${off} in an unallocated socket (allocate it in the Passive tree for it to count)` : '') + (sem ? ` · ${sem} with no free socket in the tree` : '') + '.',
      suportes: 'Supports', campoImportar: 'DQ or PoB code', codigoDQ: 'Generate DropQuest code', codigoDQDica: 'Copies a code with the whole build (items, tree, gems and name): on another PC, paste it in Import build and click Calculate.', codigoDQOk: 'Code copied! In another DropQuest, paste it in Import build and click Calculate: the build opens exactly the same and goes into My builds.', codigoDQSem: 'Open or build something before generating the code.', codigoDQRuim: 'That DropQuest code is incomplete or was copied wrong. Copy it again.', nenhumaCarregada: 'No build loaded.', mbDeletada: n => `Build deleted: ${n}. No build loaded: pick one in My builds, import a PoB code or create a new one.`, gEfeitos: 'Effects at this level (green gains · red loses)', slotVazio: 'empty · click and Ctrl+V', slotNadaCurto: 'nothing copied: Ctrl+C an item first', slotColarAgora: 'press Ctrl+V to paste the item', slotVazioDica: 'Copy an item in game or in Crafting (Ctrl+C), click here and press Ctrl+V: it goes into the build and the calculations show the result', slotColou: s => `Item pasted in ${s}: the calculations now use it.`, slotSemItem: 'Nothing copied: copy an item in game or in Crafting (Ctrl+C) and press Ctrl+V again.', compCraft: 'In Crafting', compPob: 'In the build (Drop Builder)', compDica: 'ALT: comparing with the item in the same slot in Crafting · red = only one of the two has it', compSem: 'ALT: no item equipped in this slot in Crafting',
      importadaDe: c => `Imported build · ${c}`, personagem: 'Character', classe: 'Class', ascendencia: 'Ascendancy', semAsc: 'No ascendancy', semBuild: '— No build open —', nivel: 'Level',
      importar: 'Import build', importarDica: 'Paste a Path of Building code, a DropQuest code (DQB1-…) a pobb.in, poe.ninja, Maxroll or Pastebin link, or the planner JSON (poe.ninja: Export Build Planner file).',
      abaBuild: 'Build', abaPassivas: 'Passive tree', abaAtlas: 'Atlas tree', conjunto: 'Tree set', semPassivas: 'The build has no passives yet: import a Path of Building code.',
      atlasDica: 'A Path of Building code does not carry the Atlas tree: it comes from the build sites. Paste this build’s Maxroll planner link or pick the Mobalytics .build/.zip file.', atlasImportar: 'Import link', atlasArquivo: 'Mobalytics file', atlasVazio: 'No Atlas tree for this build yet.', atlasVariante: 'Variant', atlasLimpar: 'Remove the Atlas tree', atlasDoPlanner: 'That Maxroll link brought the Atlas tree (Atlas tree tab). For the calculations, paste the Path of Building code.',
      gSuporte: 'Support', gHabilidade: 'Skill', gNivel: 'Level', gQual: 'Quality', gLineage: 'Lineage gem', gPrincipal: 'Main skill (the DPS is this one)', gTornar: 'Click ◇ to make it the main skill', gClique: 'Click to see this skill’s DPS in the Calculations',
      erros2: { 'atlas-vazio': 'That link or file has no Atlas tree filled in.', 'atlas-link': 'Paste a Maxroll planner link (maxroll.gg/poe2/planner/…).', 'nao-poe2': 'That code is not from Path of Building PoE2. Drop Builder is for Path of Exile 2 only: open the build in Path of Building PoE2 and copy the code from there.', 'build-nao-abriu': 'Path of Building could not open that build (cut-off code or a version it does not recognise). The previous build stays open.', 'link-planner': 'A Maxroll planner link does not carry the PoB code: on Maxroll use Export → Path of Building and paste the code or the maxroll.gg/poe2/pob/… link.' },
      confere: (i, t) => `Same as Path of Building: ${i} of ${t} numbers checked against the ones PoB saved in this code`, confereDif: (i, t) => `${i} of ${t} numbers match the ones PoB saved in this code. The different ones:`, confereDica: 'A difference usually means the code was saved in an older PoB version or with other settings.',
      ctrlc: 'Ctrl+C copies this item to paste in Crafting', itemCopiado: '✓ Copied! In Crafting → Inventory, press Ctrl+V to paste it into the slot.', raridades: { NORMAL: 'Normal', MAGIC: 'Magic', RARE: 'Rare', UNIQUE: 'Unique', RELIC: 'Relic' }, ilvl: 'Item level', qualidade: 'Quality', req: 'Requires level', implicito: 'Implicit', corrompido: 'Corrupted', espelhado: 'Mirrored', semSuporte: 'not calculated by PoB yet',
      wFis: 'Physical damage', wEle: 'Elemental damage', wCaos: 'Chaos damage', wCrit: 'Critical hit chance', wAps: 'Attacks per second', wDps: 'Weapon DPS', dArm: 'Armour', dEva: 'Evasion', dEs: 'Energy shield', dWard: 'Runic Ward', dBloq: 'Block chance',
      erros: { 'codigo-invalido': 'That does not look like a Path of Building code. Copy the whole code (in PoB: Import/Export → Generate) or paste the build link.', 'link-desconhecido': 'That link is not from a known build site. Use pobb.in, poe.ninja, Maxroll or Pastebin, or paste the code.', 'link-falhou': 'Could not download the build from that link (no internet or the link is gone).', 'motor fechado': 'The engine is still opening: try again in a few seconds.' }, calcular: 'Calculate', exportar: 'Copy PoB code', copiado: 'Code copied.',
      itens: 'Equipment', doCrafting: 'Use my Crafting equipment', doCraftingDica: 'The items equipped in the Crafting Inventory go into the build.', semItens: 'Nothing equipped.', tirar: 'Remove',
      habilidades: 'Skills', ascSups: 'Supports in Crafting', ascSupsDica: 'Opens Crafting with this skill to socket the supports', daAsc: 'from the ascendancy', daAscDica: 'Skill granted by the ascendancy passive (Grants Skill)', principal: 'Main', semGemas: 'No gems: import a PoB code to see the skills.',
      calculos: 'Calculations', arquivoBtn: 'Open .build file', arquivoDica: 'Game planner file: .build or .json from poe.ninja (Export Build Planner file), or the Mobalytics .zip', jsonLendo: 'Reading the build JSON (tree and gems)…', jsonInvalido: 'This looks like JSON but it is incomplete. Copy the whole file, from { to }.', jsonErro: 'Could not open this build JSON', jsonFora: l => `Path of Building does not have ${l.length === 1 ? 'this new gem' : 'these new gems'} yet, so ${l.length === 1 ? 'it was' : 'they were'} left out of the calculation (they are in Imported builds): ${l.join(', ')}.`, custoAndando: (f, t) => `Reading ${f} of ${t}…`, custoVazioCurto: 'No items to price', custoVazio: 'This build has no magic, rare or unique items to price. Import the build with its items or link the Crafting gear.', custoItens: 'Per item', custoPouco: 'only 1 listing, may be off', custoNada: 'no similar listing', semPrecoTit: 'Not found in the search', semPrecoTx: 'The trade has no listing similar to this item. Search for it manually on the trade site (pathofexile.com/trade2), loosening the affixes.', custoTit: 'Estimated total build cost', custoBtn: 'Estimate cost', custoLendo: 'Reading prices…', custoDe: (q, l) => `Trade average of ${q} items · ${l} league`, custoSem: q => `${q} with no similar listing`, custoErro: 'Could not read prices right now. Try again in a minute.', custoDica: 'Estimate: the average price of items like the build’s on the trade right now. Not an exact price.', lembrete: 'Reminder: these numbers are a guide, not the absolute truth. A change that shows LESS DPS here can INCREASE the build’s overall damage (penetration, more damage against debuffed enemies, effects that depend on chance or another skill). Understand what each change does before deciding.', dps: 'DPS', habilidade: 'Skill', media: 'Average hit', vel: 'Attacks/​casts per second', crit: 'Crit chance', mult: 'Crit multiplier', acerto: 'Hit chance',
      vida: 'Life', es: 'Energy shield', mana: 'Mana', espirito: 'Spirit', ward: 'Runic Ward', ehp: 'Effective HP', armadura: 'Armour', evasao: 'Evasion', bloqueio: 'Block', deflexao: 'Deflection',
      maxHit: 'Maximum hit taken', fisico: 'Physical', fogo: 'Fire', frio: 'Cold', raio: 'Lightning', caos: 'Chaos', resist: 'Resistances', atributos: 'Attributes', forca: 'Strength', destreza: 'Dexterity', inteligencia: 'Intelligence',
      hud: 'Use on HUD', hudTit: 'Send to the HUD', hudNome: 'Build name', hudVeio: 'What came from Path of Building', hudPara: 'Where each set goes', hudConj: 'Set in PoB', hudArv: 'Tree', hudGem: 'Gems', hudNoHud: 'On the HUD',
      hudAto: a => `${a} tab · switches by itself`, hudFase: f => `${f} phase (pick it in Build settings)`, hudUnica: f => `${f} phase · already picked`, hudSemTitulo: '(untitled)', hudPassivas: n => `${n} passives`, hudGrupos: n => `${n} group${n === 1 ? '' : 's'}`,
      hudResumo: (c, a, n, ar, cj, h, sp) => `${c}${a ? ' · ' + a : ''} · level ${n} · ${ar} tree set${ar === 1 ? '' : 's'} · ${cj} gem set${cj === 1 ? '' : 's'} · ${h} skill${h === 1 ? '' : 's'} · ${sp} support${sp === 1 ? '' : 's'}`,
      hudRegra: 'A set named after an act (Act 1, Act 2…) becomes that act tab and switches by itself during the campaign. Any other name becomes a phase (Early, Mid, Endgame). A build with a single set becomes a single phase.',
      hudJunto: 'Also included: gem icons and names · passive tree per act · gem checks and READY · the controller gems button · the PoB code saved.',
      hudSalvar: 'Save and use on HUD', hudSubstituir: 'A build with this name already exists: saving replaces it.', hudVazia: 'The build is empty (no gems and no passives): import a PoB code or build it before sending it to the HUD.', cancelar: 'Cancel', hudOk: n => `Done: "${n}" is in Builds and active on the HUD.`, verBuilds: 'See in Builds', hudLendo: 'Reading the build…',
      defesas: 'Life and defences', fonte: 'Path of Building PoE2 calculations (MIT) running inside DropQuest · offline', erro: 'Error', vazio: 'Pick a class or import a PoB code to start.', movimento: 'Movement speed' }
  };
  const tx = k => (T[window.L] || T.pt)[k];
  const CLASSES_PT = window.CLASSES_PT || {};
  // slots do Crafting → slots do PoB
  const SLOT_POB = { arma1: 'Weapon 1', sec1: 'Weapon 2', arma2: 'Weapon 1 Swap', sec2: 'Weapon 2 Swap', elmo: 'Helmet', corpo: 'Body Armour', luvas: 'Gloves', botas: 'Boots', cinto: 'Belt', amuleto: 'Amulet', anel1: 'Ring 1', anel2: 'Ring 2' };
  const SLOT_NOME = { 'Weapon 1': ['Arma', 'Weapon'], 'Weapon 2': ['Mão secundária', 'Off hand'], 'Weapon 1 Swap': ['Arma (Swap II)', 'Weapon (Swap II)'], 'Weapon 2 Swap': ['Mão sec. (Swap II)', 'Off hand (Swap II)'], Helmet: ['Elmo', 'Helmet'], 'Body Armour': ['Peitoral', 'Body armour'], Gloves: ['Luvas', 'Gloves'], Boots: ['Botas', 'Boots'], Belt: ['Cinto', 'Belt'], Amulet: ['Amuleto', 'Amulet'], 'Ring 1': ['Anel', 'Ring'], 'Ring 2': ['Anel', 'Ring'], 'Flask 1': ['Frasco de vida', 'Life flask'], 'Flask 2': ['Frasco de mana', 'Mana flask'], 'Charm 1': ['Patuá', 'Charm'], 'Charm 2': ['Patuá', 'Charm'], 'Charm 3': ['Patuá', 'Charm'] };
  const ORDEM_SLOTS = ['Weapon 1', 'Weapon 2', 'Helmet', 'Body Armour', 'Gloves', 'Boots', 'Belt', 'Amulet', 'Ring 1', 'Ring 2', 'Weapon 1 Swap', 'Weapon 2 Swap', 'Flask 1', 'Flask 2', 'Charm 1', 'Charm 2', 'Charm 3'];
  // ícones dos slots (desenhados para o DropQuest, traço fino na cor do texto)
  const P = d => `<svg class="db-slot-ico" viewBox="0 0 20 20" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">${d}</g></svg>`;
  const ICO_SLOT = {
    arma: P('<path d="M4 16 L14.5 5.5"/><path d="M12 3.5 L16.5 3.5 L16.5 8"/><path d="M3 13.5 L6.5 17"/><path d="M4.5 15.5 L2.8 17.2"/>'),
    escudo: P('<path d="M10 2.5 L16 4.8 V9.5 C16 13.5 13.3 16.3 10 17.5 C6.7 16.3 4 13.5 4 9.5 V4.8 Z"/><path d="M10 5.5 V14.5"/>'),
    elmo: P('<path d="M4 13 V9.5 C4 5.9 6.7 3.2 10 3.2 C13.3 3.2 16 5.9 16 9.5 V13"/><path d="M3 13 H17 V15.5 H3 Z"/><path d="M8.2 9 H11.8 V13"/>'),
    corpo: P('<path d="M7 3 L4 5 L3 10 L5.5 10.8 L6 17 H14 L14.5 10.8 L17 10 L16 5 L13 3 C12.3 4.6 7.7 4.6 7 3 Z"/><path d="M10 6.5 V16.5"/>'),
    luvas: P('<path d="M6 17 V10 L4.6 6.8 C4.2 5.8 5.6 5.2 6.2 6.1 L7.2 7.8 V3.6 C7.2 2.6 8.6 2.6 8.6 3.6 V7 V2.9 C8.6 1.9 10 1.9 10 2.9 V7 V3.4 C10 2.4 11.4 2.4 11.4 3.4 V7.4 V4.6 C11.4 3.6 12.8 3.6 12.8 4.6 V11 L12 17 Z"/><path d="M6 14.5 H12.4"/>'),
    botas: P('<path d="M6 2.8 H11 V10.5 L15.6 13 C16.6 13.6 16.4 16.8 15.4 16.8 H4.5 V13.5 L6 10.5 Z"/><path d="M6 7 H11"/>'),
    cinto: P('<path d="M2.5 8 H17.5 V12 H2.5 Z"/><path d="M8 7 H12.5 V13 H8 Z"/><path d="M10.2 10 H12.5"/>'),
    amuleto: P('<path d="M4.5 3 C5 8 7.5 9.6 10 10.4 C12.5 9.6 15 8 15.5 3"/><path d="M10 10.4 L13 13.6 L10 17.4 L7 13.6 Z"/>'),
    anel: P('<circle cx="10" cy="12" r="5"/><path d="M8 5.2 L10 2.8 L12 5.2 L10 7 Z"/>'),
    frasco: P('<path d="M8.2 2.8 H11.8 V6.6 L15 12 C16.3 14.4 14.7 17.2 12 17.2 H8 C5.3 17.2 3.7 14.4 5 12 L8.2 6.6 Z"/><path d="M6 12.5 H14"/>'),
    talisma: P('<path d="M10 2.5 L15.5 7 L13.4 16.5 H6.6 L4.5 7 Z"/><path d="M10 6.5 L12 10 L10 13.5 L8 10 Z"/>')
  };
  const icoSlot = s => ICO_SLOT[/^Weapon 2/.test(s) ? 'escudo' : /^Weapon/.test(s) ? 'arma' : /Helmet/.test(s) ? 'elmo' : /Body/.test(s) ? 'corpo' : /Gloves/.test(s) ? 'luvas' : /Boots/.test(s) ? 'botas' : /Belt/.test(s) ? 'cinto' : /Amulet/.test(s) ? 'amuleto' : /Ring/.test(s) ? 'anel' : /Flask/.test(s) ? 'frasco' : 'talisma'];

  // todo "Path of Building" (e "PoB") escrito na tela vira link para o GitHub oficial do PoB para PoE2
  const URL_POB = 'https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2';
  const RE_POB = /Path of Building(?: PoE2| 2)?|\bPoB\b/g, TEM_POB = /Path of Building|\bPoB\b/;   // TEM_POB sem /g: o teste não guarda posição
  function linksPob(el) {
    if (!el) return;
    const andar = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('button,textarea,select,option,a,[data-link]') || !TEM_POB.test(n.nodeValue) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nos = []; while (andar.nextNode()) nos.push(andar.currentNode);
    for (const no of nos) {
      const f = document.createDocumentFragment(), txt = no.nodeValue; let i = 0;
      txt.replace(RE_POB, (m, pos) => {
        f.appendChild(document.createTextNode(txt.slice(i, pos)));
        const a = document.createElement('a'); a.className = 'db-pob'; a.dataset.link = URL_POB; a.href = '#'; a.title = URL_POB; a.textContent = m; f.appendChild(a);
        i = pos + m.length; return m;
      });
      f.appendChild(document.createTextNode(txt.slice(i)));
      no.replaceWith(f);
    }
  }
  // ícones das habilidades (nome em inglês → arte do poe2db)
  let icones = {};
  const ICO = nome => icones[nome] ? 'https://cdn.poe2db.tw/image/' + icones[nome] + '.webp' : '';
  const icoHtml = (nome, cls) => ICO(nome) ? `<img class="${cls}" src="${ICO(nome)}" alt="" loading="lazy">` : `<i class="${cls} db-sem-ico">◆</i>`;
  // janela "Levar para o HUD": prévia de para onde vai cada conjunto do PoB, o nome e salvar
  const dlgEl = document.createElement('div'); dlgEl.id = 'db-dialogo';
  let dlg = null;   // { nome, previa, salvando, feito }
  let idsBuilds = new Set();
  const idDoNome = n => 'dropbuilder-' + String(n || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  const vazia = p => !p.total.habilidades && !p.mapa.some(m => m.passivas);
  const existe = n => idsBuilds.has(idDoNome((n || '').trim() || 'Drop Builder'));
  const ROT_ATO = k => window.rotAtoBuild ? window.rotAtoBuild(k) : k;
  function desenharDialogo() {
    if (!dlg) { dlgEl.innerHTML = ''; return; }
    const p = dlg.previa;
    const linhas = p ? p.mapa.map(m => `<tr><td>${esc(m.titulo || tx('hudSemTitulo'))}</td><td>${tx('hudPassivas')(m.passivas)}</td><td>${tx('hudGrupos')(m.grupos)}</td>
      <td class="${/^eg/.test(m.para) ? 'db-fase' : 'sr-verde'}">${/^eg/.test(m.para) ? (p.mapa.length === 1 ? tx('hudUnica')(esc(m.fase)) : tx('hudFase')(esc(m.fase))) : tx('hudAto')(esc(ROT_ATO(m.para)))}</td></tr>`).join('') : '';
    dlgEl.innerHTML = `<div class="cf-guia-fundo" data-dlg="fechar"><div class="cf-guia db-dlg" role="dialog" aria-label="${esc(tx('hudTit'))}">
      <div class="cf-guia-topo"><h2>${tx('hudTit')}</h2><button class="cf-mini" data-dlg="fechar" title="${tx('cancelar')}">✕</button></div>
      <div class="cf-guia-corpo">${!p ? `<p class="desc">${tx('hudLendo')}</p>` : dlg.feito ? `<p class="db-ok">✓ ${esc(tx('hudOk')(dlg.feito))}</p><div class="linha-btn"><button class="btn prim" data-dlg="builds">${tx('verBuilds')}</button><button class="btn leve" data-dlg="fechar">OK</button></div>` : `
        <label class="db-dlg-nome">${tx('hudNome')}<input id="db-hud-nome" value="${esc(dlg.nome)}" maxlength="60" spellcheck="false"></label>
        <section><h3>${tx('hudVeio')}</h3><div>${esc(tx('hudResumo')(window.duploTxt ? window.duploTxt(p.classe || '', CLASSES_PT[p.classe]) : p.classe, p.ascendencia && p.ascendencia !== 'None' ? p.ascendencia : '', p.nivel, p.arvores, p.conjuntos, p.total.habilidades, p.total.suportes))}</div></section>
        <section><h3>${tx('hudPara')}</h3><table class="tab-tm db-tab"><thead><tr><th>${tx('hudConj')}</th><th>${tx('hudArv')}</th><th>${tx('hudGem')}</th><th>${tx('hudNoHud')}</th></tr></thead><tbody>${linhas}</tbody></table>
          <p class="desc">${tx('hudRegra')}</p></section>
        <section><div class="desc">${tx('hudJunto')}</div></section>
        <p class="db-erro" id="db-hud-existe" ${existe(dlg.nome) ? '' : 'hidden'}>${tx('hudSubstituir')}</p>
        ${vazia(p) ? `<p class="db-erro">${tx('hudVazia')}</p>` : ''}
        <div class="linha-btn"><button class="btn prim" data-dlg="salvar" ${dlg.salvando || vazia(p) ? 'disabled' : ''}>${tx('hudSalvar')}</button><button class="btn leve" data-dlg="fechar">${tx('cancelar')}</button></div>`}</div></div></div>`;
    linksPob(dlgEl);
  }
  async function abrirDialogo() {
    const r = res || {};
    dlg = { nome: [r.ascendencia && r.ascendencia !== 'None' ? r.ascendencia : r.classe, r.habilidade].filter(Boolean).join(' · ') || 'Drop Builder', previa: null };
    desenharDialogo();
    try { idsBuilds = new Set(((await window.imp.dados()).builds || []).map(b => b.id)); } catch {}
    const p = await window.imp.builder('previaHud', { nome: dlg.nome });
    if (!dlg) return;
    if (p && p.erro) { dlg = null; desenharDialogo(); msg = tx('erro') + ': ' + p.erro; msgErro = true; return desenhar(); }
    dlg.previa = p; desenharDialogo();
  }
  dlgEl.addEventListener('click', async ev => {
    const b = ev.target.closest('[data-dlg]'); if (!b) return;
    if (b.classList.contains('cf-guia-fundo') && ev.target !== b) return;   // o fundo só fecha com o clique nele (fora da janela)
    const a = b.dataset.dlg;
    if (a === 'fechar') { dlg = null; return desenharDialogo(); }
    if (a === 'builds') { dlg = null; desenharDialogo(); return window.irGuia('builds'); }
    if (a === 'salvar' && dlg && dlg.previa && !vazia(dlg.previa)) {
      dlg.nome = (dlgEl.querySelector('#db-hud-nome') || {}).value || dlg.nome; dlg.salvando = true; desenharDialogo();
      const r = await window.imp.builder('paraHud', { nome: dlg.nome.trim() || 'Drop Builder' });
      if (r && r.erro) { dlg.salvando = false; desenharDialogo(); msg = tx('erro') + ': ' + r.erro; msgErro = true; return desenhar(); }
      dlg.feito = r.nome; dlg.salvando = false; desenharDialogo();
    }
  });
  dlgEl.addEventListener('input', ev => { if (ev.target.id === 'db-hud-nome' && dlg) { dlg.nome = ev.target.value; const a = dlgEl.querySelector('#db-hud-existe'); if (a) a.hidden = !existe(dlg.nome); } });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && dlg) { dlg = null; desenharDialogo(); } });
  window.fecharDialogoBuilder = () => { dlg = null; desenharDialogo(); };
  let custo = null, custoLendo = '', arteMbPedida = false, custoAnd = null;
  // andamento do cálculo: só o texto do quadro muda (sem redesenhar a tela inteira a cada item)
  if (window.imp.aoCustoProgresso) window.imp.aoCustoProgresso(p => { custoAnd = p; const el = document.querySelector('.db-custo.lendo .db-custo-and'); if (el) el.textContent = tx('custoAndando')(Math.min(p.feitos + 1, p.total), p.total); });
  let raiz = null, est = null, res = null, classes = null, ocupado = '', msg = '', msgErro = false, codigo = '';
  const n = (v, c = 0) => v == null || isNaN(v) ? '—' : Number(v).toLocaleString(window.L === 'en' ? 'en-US' : 'pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });

  function htmlMotor() {
    const e = est || {};
    if (e.baixando != null) return `<div class="db-motor"><span class="los"></span><span>${tx('baixando')(e.baixando)}</span><div class="db-barra"><i style="width:${Math.round(e.baixando * 100)}%"></i></div></div>`;
    if (e.testando) return `<div class="db-motor"><span class="los"></span><span>${tx('testando')}</span><div class="db-barra corre"><i></i></div></div>`;
    if (!e.ativa) return `<div class="db-instalar"><div><b>${tx('instalar')}</b><p class="desc">${tx('instalarDica')}</p>${e.erro ? `<p class="db-erro">${esc(e.erro)}</p>` : ''}</div><button class="btn prim" data-db="instalar">${tx('instalar')}</button></div>`;
    const v = e.validacao && e.validacao.versao === e.ativa ? tx('validado')(e.ativa, e.validacao.passou) : 'Path of Building PoE2 ' + e.ativa;
    return `<div class="db-motor ${e.novaVersao ? 'nova' : ''}"><span class="los"></span><span>${esc(v)}</span>
      ${e.novaVersao ? `<b class="db-nova">${esc(tx('nova')(e.ultima))}</b><button class="btn prim" data-db="instalar">${tx('atualizar')}</button>` : `<button class="btn leve" data-db="verificar">${tx('procurar')}</button>`}
      ${e.abrindo ? `<em>${tx('abrindo')}</em>` : ''}${e.erro ? `<p class="db-erro">${esc(e.erro)}</p>` : ''}</div>`;
  }
  let slotColar = null, slotSemCopia = null;   // encaixe vazio escolhido para colar um item (Ctrl+V) · aviso de nada copiado nele
  function htmlLado() {
    const r = res || {};
    const classeTxt = c => window.duploTxt ? window.duploTxt(c, CLASSES_PT[c]) : c;
    const rotSlot = s => `<span>${icoSlot(s)}${esc(SLOT_NOME[s] ? SLOT_NOME[s][window.L === 'en' ? 1 : 0] : s)}</span>`;
    const semP = slotsSemPreco(), itens = !r.saida ? '' : ORDEM_SLOTS.map(s => { const it = (r.itens || {})[s]; if (!it) return `<li class="db-slot-vazio ${slotColar === s ? 'on' : ''}" data-colar-slot="${esc(s)}" tabindex="0" title="${esc(tx('slotVazioDica'))}">${rotSlot(s)}<em>${esc(slotSemCopia === s ? tx('slotNadaCurto') : slotColar === s ? tx('slotColarAgora') : tx('slotVazio'))}</em></li>`; return `<li class="r-${esc(String(it.raridade || '').toLowerCase())}${semP.has(s) ? ' db-sem-preco' : ''}" data-item="${esc(s)}"><span>${icoSlot(s)}${esc(SLOT_NOME[s] ? SLOT_NOME[s][window.L === 'en' ? 1 : 0] : s)}</span><b>${esc(it.nome || it.base)}</b><button class="cf-mini" data-tirar="${esc(s)}" title="${tx('tirar')}">✕</button></li>`; }).join('');
    const ativa = minhas.find(b => b.ativa);
    // cada build com a arte redonda oficial da ascendência (ou da classe) no canto direito, esfumada para a esquerda
    const arteMb = b => { const k = window.retratoDe ? window.retratoDe(b.ascendencia, b.classe) : ''; return k ? `<i class="db-mb-arte" style="background-image:url('${esc(k)}')"></i>` : ''; };
    if (!window.ARVORE_JOGO && window.carregarArteJogo && !arteMbPedida) { arteMbPedida = true; window.carregarArteJogo().then(ok => ok && desenhar()); }
    const lista = minhas.map(b => `<li class="${b.ativa ? 'on' : ''}${piscarMb === b.id ? ' db-mb-pisca' : ''}" data-mb="${esc(b.id)}">${arteMb(b)}<div><b>${esc(b.nome)}${b.ativa && DQB.sujoLista().length ? ' <span class="db-nao">●</span>' : ''}</b><small>${esc([b.classe ? classeTxt(b.classe) : '', b.ascendencia && b.ascendencia !== 'None' ? b.ascendencia : '', tx('nivel') + ' ' + (b.nivel || 1)].filter(Boolean).join(' · '))}${b.craft ? ` · <i>${esc(tx('mbCraft'))}</i>` : ''}</small></div>
      <button class="db-lixo" data-mb-apagar="${esc(b.id)}" title="${esc(tx('mbApagar'))}" aria-label="${esc(tx('mbApagar'))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M9.5 7V4.5h5V7"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/></svg></button></li>`).join('');
    // grupo 1: cuidar da build (Nova, Editar, Salvar tudo, Deletar); as três abas e o Crafting usam a build aberta
    const grupo1 = `<div class="linha-btn db-grupo"><button class="btn" data-bu="nova">${tx('bNova')}</button>${ativa ? (DQB.editando ? `<button class="btn" data-bu="cancelar">${tx('bCancelarEd')}</button>` : `<button class="btn" data-bu="editar">${tx('bEditar')}</button>`) : ''}<button class="btn prim" data-bu="salvarTudo" ${ativa && DQB.editando ? '' : 'disabled'}>${tx('bSalvarTudo')}</button>${ativa ? `<button class="btn db-perigo" data-bu="deletar">${tx('bDeletar')}</button>` : ''}</div>`;
    const sj = DQB.sujoLista();
    // no Editar o nome da build fica liberado (vai junto no Salvar tudo)
    const nomeEd = ativa && DQB.editando ? `<label class="db-mb-form db-mb-nomeed"><b>${tx('bNomeRot')}</b><input id="db-mb-nome" type="text" spellcheck="false" maxlength="60" placeholder="${esc(tx('bNomePh'))}" value="${esc(nomeBuild || ativa.nome || '')}"></label>` : '';
    const formB = nomeEd + ( !formMb ? '' : formMb.tipo === 'nova' ? `<div class="db-mb-form"><b>${tx('bNovaTit')}</b><input id="db-bu-nome" type="text" spellcheck="false" maxlength="60" placeholder="${esc(tx('bNovaPh'))}"><p class="desc">${tx('bNovaDica')}</p><div class="linha-btn"><button class="btn prim" data-bu="criar">${tx('bCriar')}</button><button class="btn" data-bu="fechar">${tx('bCancelar')}</button></div></div>`
      : formMb.tipo === 'deletar' && (minhas.find(x => x.id === formMb.id) || ativa) ? `<div class="db-mb-form"><p>${esc(tx('bApagarTxt')((minhas.find(x => x.id === formMb.id) || ativa).nome))}</p><div class="linha-btn"><button class="btn db-perigo" data-bu="apagar">${tx('bApagarBtn')}</button><button class="btn" data-bu="fechar">${tx('bCancelar')}</button></div></div>`
      : formMb.tipo === 'trocar' && ativa ? `<div class="db-mb-form"><p>${esc(tx('bTrocarTxt')(ativa.nome, sj.map(k => tx('partesNomes')[k] || k).join(', ')))}</p><div class="linha-btn"><button class="btn prim" data-bu="trocarSalvar">${tx('bSalvarAbrir')}</button><button class="btn" data-bu="trocarDescartar">${tx('bDescartar')}</button><button class="btn" data-bu="fechar">${tx('bVoltar')}</button></div></div>` : '');
    const minhasHtml = `<div class="db-bloco db-minhas"><div class="rot">${tx('mbTit')}</div>${grupo1}${formB}
        ${minhas.length ? `<ul class="db-mb-lista">${lista}</ul>` : `<p class="desc">${tx('mbVazio')}</p>`}</div>`;
    return `${minhasHtml}<div class="db-bloco"><div class="rot">${tx('importar')}</div><p class="desc">${tx('importarDica')}</p>
        <textarea id="db-codigo" spellcheck="false" rows="3" placeholder="${esc(tx('campoImportar'))}">${esc(codigo)}</textarea>
        <div class="linha-btn db-grupo"><button class="btn prim" data-db="calcular">${tx('bCalcular')}</button><button class="btn" data-db="arquivoBuild" title="${esc(tx('arquivoDica'))}">${tx('arquivoBtn')}</button><button class="btn prim" data-db="hud">➜ ${tx('hud')}</button><button class="btn" data-db="codigoDQ" title="${esc(tx('codigoDQDica'))}">${tx('bGerarDQ')}</button></div>${msg ? `<div class="cf-msg ${msgErro ? 'erro' : ''}">${esc(msg)}</div>` : ''}</div>
      <div class="db-bloco"><div class="rot">${tx('itens')}</div><button class="btn" data-db="crafting" title="${esc(tx('doCraftingDica'))}">${tx('doCrafting')}</button>
        <ul class="db-itens">${itens || `<li class="vazio">${tx('semItens')}</li>`}</ul></div>`;
  }
  // nome da gema no idioma do app (PT-BR do POE2WAY; sem tradução, o inglês)
  let ptGemas = {};
  // nome PT-BR: a tradução das gemas; senão o nome PT da lista completa de gemas (gemas novas e as da ascendência)
  let npGemas = {}; window.imp.gemasLista().then(l => { for (const g of l || []) if (g && g.np) npGemas[g.n] = g.np; }).catch(() => {});
  const nomeG = nm => window.L === 'en' ? nm : (ptGemas[nm] || npGemas[nm] || nm);
  // habilidades: uma linha por habilidade, a principal com as suportes na frente; passar o mouse mostra a gema
  // habilidades que as passivas da ascendência dão ("Grants Skill"), lidas da própria árvore: aparecem mesmo quando o
  // motor do PoB ainda não conhece a passiva (ascendência nova da 1.0)
  let skAsc = [], skAscChave = '';
  // suportes que o jogador encaixou no Crafting para cada habilidade da ascendência (a linha de gemas com essa habilidade)
  let supsAsc = {}, supsAscChave = '';
  // (as gemas são da build: lidas da build aberta, em equip.gemas, que o Crafting grava)
  function lerSupsAsc() {
    const b = DQB.ativa(); if (!b) { supsAsc = {}; supsAscChave = ''; return; }
    window.imp.dropBuilds('ler', { id: b.id }).then(x => {
      const m = {}; for (const g of ((x && !x.erro && x.equip && x.equip.gemas) || [])) if (g && g.hab) m[g.hab] = (g.sups || []).filter(Boolean);
      const k = b.id + JSON.stringify(m); if (k !== supsAscChave) { supsAscChave = k; supsAsc = m; if (aba === 'build') desenhar(); }
    }).catch(() => {});
  }
  function lerSkillsAsc() {
    lerSupsAsc();
    if (!window.dqSkillsDaArvore) return;
    window.dqSkillsDaArvore().then(l => { const k = JSON.stringify((l || []).map(x => x.nome)); if (k !== skAscChave) { skAscChave = k; skAsc = l || []; if (aba === 'build') desenhar(); } }).catch(() => {});
  }
  function htmlHabilidades() {
    lerSkillsAsc();
    let gs = (res || {}).grupos || [];
    if (!gs.length && DQB.salva && DQB.salva.equip && DQB.salva.equip.gemas) gs = DQB.salva.equip.gemas.map(g => ({ principal: g.principal, gemas: [{ nome: g.hab }, ...g.sups.map(n => ({ nome: n, suporte: true }))] }));
    const linhas = gs.map((g, i) => {
      const ativaI = Math.max(0, g.gemas.findIndex(x => !x.suporte)), ativa = g.gemas[ativaI] || {};
      const chip = (x, j, grande) => `<span class="db-g ${grande ? 'ativa' : ''} ${x.lineage ? 'lin' : ''} ${x.ativa === false ? 'off' : ''}" data-gema="${i}:${j}">${icoHtml(x.nome, grande ? 'db-gi' : 'db-gi s')}<b>${esc(nomeG(x.nome))}</b></span>`;
      return `<li class="${g.principal ? 'on' : ''}" data-grupo="${i + 1}" title="${esc(g.principal ? tx('gPrincipal') : tx('gClique'))}"><button data-principal="${i + 1}" title="${esc(g.principal ? tx('gPrincipal') : tx('gTornar'))}">${g.principal ? '◆' : '◇'}</button>
        ${chip(ativa, ativaI, true)}<div class="db-sups2">${g.gemas.map((x, j) => x.suporte ? chip(x, j, false) : '').join('')}</div></li>`;
    }).join('');
    const temNome = n => gs.some(g => g.gemas.some(x => x.nome === n));
    const daAsc = skAsc.filter(x => !temNome(x.nome)).map(x => `<li class="db-hab-asc" title="${esc(tx('daAscDica'))}"><span class="db-g ativa"><span class="db-gi"><img src="https://cdn.poe2db.tw/image/${esc(String(x.ic || '').replace(/\.dds$/i, ''))}.webp" alt=""></span><b>${esc(nomeG(x.nome))}</b></span><div class="db-sups2">${(supsAsc[x.nome] || []).map(n => `<span class="db-g">${icoHtml(n, 'db-gi s')}<b>${esc(nomeG(n))}</b></span>`).join('')}<small class="db-asc-de">${esc(tx('daAsc'))}</small><button class="btn db-asc-craft" data-db="ascCraft" title="${esc(tx('ascSupsDica'))}">＋ ${esc(tx('ascSups'))}</button></div></li>`).join('');
    // cabeçalho alinhado às colunas: HABILIDADES em cima das habilidades, SUPORTES em cima dos suportes
    return `<div class="rot db-hab-cab" style="margin-top:16px"><span>${tx('habilidades')}</span><span>${tx('suportes')}</span></div><ul class="db-hab">${linhas || (daAsc ? '' : `<li class="vazio">${tx('semGemas')}</li>`)}${daAsc}</ul>`;
  }
  // descrição da gema no idioma do app: PT-BR oficial (poe2db) ou a do Path of Building em inglês
  let descricoes = { pt: {}, en: {} };
  const descGema = x => (window.L !== 'en' && descricoes.pt[x.nome]) || descricoes.en[x.nome] || x.descricao || '';
  function cartaoGema(x) {
    const ic = ICO(x.nome), pt = window.L !== 'en' && ptGemas[x.nome];
    return `<div class="db-gc ${x.lineage ? 'lin' : ''}"><div class="db-gc-cab">${ic ? `<img src="${ic}" alt="">` : ''}<div><b>${esc(pt || x.nome)}</b>${pt && pt !== x.nome ? `<small>${esc(x.nome)}</small>` : ''}
      <em>${x.suporte ? tx('gSuporte') : tx('gHabilidade')}${x.lineage ? ` · <i class="db-lin">${tx('gLineage')}</i>` : ''}</em></div></div>
      ${x.tags ? `<div class="db-gc-tags">${esc(window.L !== 'en' ? x.tags.split(', ').map(t => (descricoes.tags || {})[t] || t).join(', ') : x.tags)}</div>` : ''}
      <div class="db-gc-n">${x.nivel ? `${tx('gNivel')} <b>${x.nivel}</b>` : ''}${x.qualidade ? ` · ${tx('gQual')} <b>+${x.qualidade}%</b>` : ''}</div>
      ${descGema(x) ? `<p>${esc(descGema(x))}</p>` : ''}${htmlEfeitos(x)}</div>`;
  }
  // efeitos da gema (do PoB): o que ganha em verde, o que perde em vermelho ("less", "reduced", número negativo)
  function htmlEfeitos(x) {
    const ls = (x.efeitos || []).filter(l => l && !/^\s*$/.test(l)); if (!ls.length) return '';
    const neg = l => /\b(less|reduced|lower|slower)\b/i.test(l) || /(^|\s)-\d/.test(l) || /^(Cost|Cooldown)/i.test(l);
    const pos = l => /\b(more|increased|additional|gains?|grants?)\b/i.test(l) || /(^|\s)\+\d/.test(l);
    return `<div class="db-gc-ef"><small>${tx('gEfeitos')}</small><ul>${ls.map(l => `<li class="${neg(l) ? 'neg' : pos(l) ? 'pos' : ''}">${esc(window.trLinha ? window.trLinha(l) : l)}</li>`).join('')}</ul></div>`;
  }
  // raridade em qualquer formato (PoB: RARE; Crafting e textos em português: raro, mágico, único…)
  const RAR_CUSTO = { RARO: 'RARE', MAGICO: 'MAGIC', 'MÁGICO': 'MAGIC', UNICO: 'UNIQUE', 'ÚNICO': 'UNIQUE', RELIQUIA: 'RELIC', 'RELÍQUIA': 'RELIC' };
  const rarCusto = r => { const x = String(r || '').trim().toUpperCase(); return RAR_CUSTO[x] || x; };
  function itensCusto() {
    if (!res) return [];
    const l = Object.entries(res.itens || {}).map(([slot, it]) => ({ slot, it })).concat((res.joias || []).map((it, i) => ({ slot: 'j:' + i, it })));
    return l.filter(({ it }) => it && /^(RARE|MAGIC|UNIQUE|RELIC)$/.test(rarCusto(it.raridade))).map(({ slot, it }) => ({ slot, nome: it.nome, base: it.base, raridade: rarCusto(it.raridade), linhas: (it.linhas || []).map(x => ({ k: x.k, t: x.t, sem: x.sem })) }));
  }
  // slots que o último cálculo não achou no trade: piscam em vermelho e a dica manda procurar à mão
  function slotsSemPreco() {
    if (!custo || !custo.itens || (custo.erro && custo.erro !== 'sem preço')) return new Set();
    if (custo.chave !== chaveCusto(itensCusto())) return new Set();
    return new Set(custo.itens.filter(x => x.valor == null).map(x => x.slot));
  }
  const avisoSemPreco = () => `<div class="db-sem-aviso"><b>⚠ ${esc(tx('semPrecoTit'))}</b><span>${esc(tx('semPrecoTx'))}</span></div>`;
  const cartaoSlot = (slot, it) => (slotsSemPreco().has(slot) ? avisoSemPreco() : '') + cartaoPob(it);
  const chaveCusto = l => JSON.stringify(l.map(x => [x.slot, x.nome, x.base, x.linhas.map(y => y.t)]));
  function htmlCusto() {
    // toda build carregada mostra o quadro; sem item que dê para precificar, ele explica o porquê
    const l = itensCusto(); if (!l.length) return `<div class="db-custo vazio" title="${esc(tx('custoVazio'))}"><span>${tx('custoTit')}</span><button class="btn db-custo-b" disabled>◆ ${tx('custoBtn')}</button><small>${esc(tx('custoVazioCurto'))}</small></div>`;
    const ch = chaveCusto(l);
    if (custoLendo === ch) return `<div class="db-custo lendo" title="${esc(tx('custoDica'))}"><span>${tx('custoTit')}</span><div class="db-custo-l"><i class="db-girando" title="${esc(tx('custoLendo'))}"></i><em class="db-custo-and">${custoAnd ? esc(tx('custoAndando')(Math.min(custoAnd.feitos + 1, custoAnd.total), custoAnd.total)) : esc(tx('custoLendo'))}</em></div></div>`;
    if (custo && custo.chave === ch && !custo.erro) {
      const ic = custo.icone ? `<img src="https://web.poecdn.com${esc(custo.icone)}" alt="">` : '';
      // a dica mostra o valor de cada item e quantos anúncios havia (1 só = pode estar fora do preço)
      const porItem = (custo.itens || []).map(x => `${x.nome || x.slot}: ${x.valor == null ? tx('custoNada') : n(x.valor, x.valor < 10 ? 1 : 0) + ' div'}${x.valor != null && x.anuncios === 1 ? ' (' + tx('custoPouco') + ')' : ''}`).join('\n');
      return `<div class="db-custo" title="${esc(tx('custoDica') + '\n\n' + tx('custoItens') + ':\n' + porItem)}"><span>${tx('custoTit')}</span><div class="db-custo-v">${ic}<b>${n(custo.total, custo.total < 10 ? 1 : 0)}</b><em>Divines</em><button class="db-custo-r" data-db="custo" title="${esc(tx('custoBtn'))}">↻</button></div><small>${esc(tx('custoDe')(custo.itens.length - custo.semPreco, custo.liga))}${custo.semPreco ? ' · ' + esc(tx('custoSem')(custo.semPreco)) : ''}</small></div>`;
    }
    return `<div class="db-custo" title="${esc(tx('custoDica'))}"><span>${tx('custoTit')}</span><button class="btn db-custo-b" data-db="custo">◆ ${tx('custoBtn')}</button>${custo && custo.chave === ch && custo.erro ? `<small class="erro">${esc(tx('custoErro'))}</small>` : ''}</div>`;
  }
  async function calcularCusto() {
    const l = itensCusto(); if (!l.length || custoLendo) return;
    const ch = chaveCusto(l); custoLendo = ch; custoAnd = null; desenhar();
    let r = null; try { r = await window.imp.custoBuild(l); } catch (e) { r = { erro: String(e.message || e) }; }
    custoLendo = ''; custo = { ...(r || { erro: 'sem resposta' }), chave: ch };
    if (!r || r.erro || !r.itens || !r.itens.length || r.semPreco === r.itens.length) custo.erro = custo.erro || 'sem preço';
    desenhar();
  }
  function htmlCalculos() {
    if (!res) return `<p class="desc">${ocupado === 'abrindo' ? '◆ ' + tx('abrindo') : semBuild ? '<b>' + tx('nenhumaCarregada') + '</b> ' + tx('vazio') : tx('vazio')}</p>`;
    const s = res.saida || {};
    const IC = window.ICONES_CALC || {};
    // rótulo e ícone na mesma linha, lado a lado: rótulo comprido quebra a linha e o ícone nunca fica em cima dele
    const card = (k, v, extra = '') => `<div class="db-num"><div class="db-num-cab"><span>${tx(k)}</span>${IC[k] ? `<i class="db-ic">${IC[k]}</i>` : ''}</div><b>${v}</b>${extra}</div>`;
    const res4 = [['fogo', 'Fire'], ['frio', 'Cold'], ['raio', 'Lightning'], ['caos', 'Chaos']].map(([k, P]) => {
      const v = s[P + 'Resist'], tot = s[P + 'ResistTotal'], w = Math.max(0, Math.min(100, ((v || 0) / 75) * 100));
      return `<div class="cf-res db-res res-${k === 'fogo' ? 'fire' : k === 'frio' ? 'cold' : k === 'raio' ? 'light' : 'chaos'}"><i class="db-ic-res">${IC[k] || ''}</i><span>${tx(k)}</span><div class="cf-res-b"><i style="width:${w}%"></i></div><b class="${(v || 0) >= 75 ? 'max' : ''}">${n(v)}%${s[P + 'ResistOverCap'] ? `<small>+${n(s[P + 'ResistOverCap'])}</small>` : ''}</b><em>${tot != null && tot !== v ? `(${n(tot)}%)` : ''}</em></div>`;
    }).join('');
    const dps = s.CombinedDPS || s.TotalDPS || 0;
    const cf = res.confere, NOME_CF = { CombinedDPS: 'DPS', TotalDPS: 'DPS', Life: tx('vida'), EnergyShield: tx('es'), Mana: tx('mana'), Spirit: tx('espirito'), Armour: tx('armadura'), Evasion: tx('evasao'), TotalEHP: tx('ehp'), FireResist: tx('fogo'), ColdResist: tx('frio'), LightningResist: tx('raio'), ChaosResist: tx('caos'), Str: tx('forca'), Dex: tx('destreza'), Int: tx('inteligencia') };
    const htmlCf = !cf ? '' : !cf.dif.length ? `<div class="db-confere ok">✓ ${tx('confere')(cf.iguais, cf.total)}</div>`
      : `<div class="db-confere">◆ ${tx('confereDif')(cf.iguais, cf.total)} ${cf.dif.map(d => `<span>${esc(NOME_CF[d.k] || d.k)}: PoB ${n(d.pob, d.pob % 1 ? 1 : 0)} · ${n(d.nosso, d.nosso % 1 ? 1 : 0)}</span>`).join('')}<small>${tx('confereDica')}</small></div>`;
    return `<div class="db-dps"><div class="db-dps-h">${icoHtml(res.habilidade, 'db-ico-g')}<div><span>${tx('habilidade')}</span><b>${esc(res.habilidade ? nomeG(res.habilidade) : '—')}</b></div></div>${htmlCusto()}<div class="db-dps-v"><span>${tx('dps')}</span><b>${n(dps, 1)}</b></div></div>${htmlCf}
      <p class="db-lembrete"><b>!</b>${esc(tx('lembrete'))}</p>
      <div class="db-grade">${card('media', n(s.AverageDamage || s.AverageHit, 1))}${card('vel', n(s.Speed, 2))}${card('crit', n(s.CritChance, 2) + '%')}${card('mult', n((s.CritMultiplier || 0) * 100) + '%')}${card('acerto', n(s.HitChance) + '%')}</div>
      <div class="rot" style="margin-top:14px">${tx('defesas')}</div>
      <div class="db-grade">${card('vida', n(s.Life))}${card('es', n(s.EnergyShield))}${card('mana', n(s.Mana))}${card('espirito', n(s.Spirit))}${card('ehp', n(s.TotalEHP))}
        ${card('armadura', n(s.Armour))}${card('evasao', n(s.Evasion))}${card('bloqueio', n(s.EffectiveBlockChance ?? s.BlockChance) + '%')}${s.Ward ? card('ward', n(s.Ward)) : ''}${card('movimento', n(((s.EffectiveMovementSpeedMod || 1) - 1) * 100) + '%')}</div>
      <div class="rot" style="margin-top:14px">${tx('maxHit')}</div>
      <div class="db-grade">${card('fisico', n(s.PhysicalMaximumHitTaken))}${card('fogo', n(s.FireMaximumHitTaken))}${card('frio', n(s.ColdMaximumHitTaken))}${card('raio', n(s.LightningMaximumHitTaken))}${card('caos', n(s.ChaosMaximumHitTaken))}</div>
      <div class="rot" style="margin-top:14px">${tx('resist')}</div>${res4}
      <div class="rot" style="margin-top:14px">${tx('atributos')}</div>
      <div class="db-grade">${card('forca', n(s.Str), s.ReqStrString ? `<small>/ ${esc(String(s.ReqStrString))}</small>` : '')}${card('destreza', n(s.Dex), s.ReqDexString ? `<small>/ ${esc(String(s.ReqDexString))}</small>` : '')}${card('inteligencia', n(s.Int), s.ReqIntString ? `<small>/ ${esc(String(s.ReqIntString))}</small>` : '')}</div>
      ${htmlJoias(true)}${htmlHabilidades()}`;   // as joias da árvore numa faixa reta, entre os atributos e as habilidades
  }
  function desenhar() {
    dicaEl.hidden = true;
    if (!raiz || !raiz.isConnected) return;
    const pronto = est && est.ativa && est.baixando == null && !est.testando;
    raiz.innerHTML = `<div class="db-topo"><div><div class="rot db-rot"><span class="los"></span>${tx('jogo')}</div><h1>${tx('tit')}</h1></div></div>
      <p class="sub">${tx('sub')}</p><div id="db-motor-c">${htmlMotor()}</div>
      ${pronto ? `<div class="db-topo-abas">${htmlSelo()}</div><div class="db-abas">${[['build', 'abaBuild'], ['passivas', 'abaPassivas'], ['atlas', 'abaAtlasB']].map(([k, r]) => `<button data-aba="${k}" class="${aba === k ? 'on' : ''}">${tx(r)}${k === 'passivas' ? `<em class="db-criar">${tx('criar')}</em>` : ''}</button>`).join('')}</div>
      ${aba === 'build' ? `<div class="db-corpo ${ocupado ? 'ocupado' : ''}"><div class="db-col">${htmlLado()}</div><div class="db-col db-calc"><div class="rot">${tx('calculos')}</div>${htmlCalculos()}</div></div>` : aba === 'atlas' ? htmlAtlasAba() : window.htmlEditorArvore ? window.htmlEditorArvore() : htmlPassivas()}
      ${aba === 'build' ? '' : `<div class="cf-msg ${msgErro ? 'erro' : ''}">${esc(msg)}</div>`}` : ''}`;   // na aba Build a mensagem sai logo abaixo dos botões (Usar no HUD, Calcular…)
    linksPob(raiz);
    if (pronto && aba === 'atlas') ligarAtlasAba();
    if (pronto && aba === 'passivas') { if (window.ligarEditorArvore) window.ligarEditorArvore(raiz); else ligarPassivas(); }
  }
  // ---------- aba Árvore de passivas: a mesma tela de árvore das Builds, com as passivas da build aberta ----------
  let aba = 'build', arvB = null, arvSel = '', arvPedida = false;
  function htmlPassivas() {
    if (!arvB) { if (!arvPedida) { arvPedida = true; Promise.all([window.imp.builder('arvoreBuild'), window.carregarArvore()]).then(([r]) => { arvB = r && !r.erro ? r : { arvore: {}, mapa: [] }; desenhar(); }); } return `<div class="cartao"><p class="desc">◆ ${tx('abrindo')}</p></div>`; }
    const chaves = Object.keys(arvB.arvore || {}).filter(k => (arvB.arvore[k] || []).length);
    if (!chaves.length) return `<div class="cartao"><p class="desc">${tx('semPassivas')}</p></div>`;
    if (!chaves.includes(arvSel)) arvSel = chaves[chaves.length - 1];
    const rot = k => { const m = (arvB.mapa || []).find(x => x.para === k); return m && m.titulo ? m.titulo : tx('conjunto') + ' ' + (+k.slice(1) + 1); };
    const b = { id: 'drop-builder', joias: (res && res.joias) || [], semNovos: true, ascendencia: arvB.ascendencia, atos: { [arvSel]: [] }, arvore: { [arvSel]: arvB.arvore[arvSel] } };
    return `${chaves.length > 1 ? `<div class="db-arv-sel"><span class="rot">${tx('conjunto')}</span>${chaves.map(k => `<button class="aba-b ${k === arvSel ? 'on' : ''}" data-arvsel="${esc(k)}">${esc(rot(k))}</button>`).join('')}</div>` : ''}
      <div class="db-arv">${window.htmlArvore({ cfg: { atalhos: {} }, cdn: true }, b, arvSel, { semJogo: true })}</div>`;
  }
  function ligarPassivas() {
    const av = raiz.querySelector('.db-arv .av'); if (!av || !arvB) return;
    // as joias encaixadas aparecem dentro do encaixe certo (ícone do item, anel na cor da raridade)
    const joias = {};
    for (const j of (res && res.joias) || []) {
      const rar = String(j.raridade || '').toLowerCase(), ic = (/unique|relic/.test(rar) && unicos[j.nome]) || ((basesIco || {})[j.base] || {}).ic;
      // o cartão completo da joia (modificadores) vai junto: aparece no mouse em cima do encaixe na árvore
      if (j.no) joias[j.no] = { rar, ic: srcIco(ic), nome: j.nome || j.base, base: j.base, html: cartaoPob(j) };
    }
    window.ligarArvore(av, { semNovos: true, ascendencia: arvB.ascendencia, atos: { [arvSel]: [] }, arvore: { [arvSel]: arvB.arvore[arvSel] }, joias }, arvSel);
  }
  // pedido ao motor: mostra "ocupado", guarda o resultado e redesenha
  // depois de deletar a build aberta: nenhuma build carregada (a tela não reabre a build vazia do motor sozinha)
  let semBuild = false;
  async function pedir(acao, dados) {
    ocupado = acao; msg = ''; msgErro = false; desenhar();
    const r = await window.imp.builder(acao, dados);
    ocupado = '';
    if (r && r.erro) { msg = { ...(tx('erros') || {}), ...(tx('erros2') || {}) }[r.erro] || tx('erro') + ': ' + r.erro; msgErro = true; }
    else if (r && r.saida) { res = r; arvB = null; arvPedida = false; semBuild = false; }
    desenhar(); return r;
  }
  let gemasVer = null;   // banco de dados atualizado (bancoVer): ícones e nomes PT-BR das gemas são pedidos de novo
  async function preparar() {
    const bv = window.__bancoVer || 1; if (gemasVer !== bv) { gemasVer = bv; icones = {}; ptGemas = {}; }
    if (!Object.keys(icones).length) icones = (await window.imp.iconesGemas()) || {};
    if (!Object.keys(ptGemas).length) { try { ptGemas = (await window.imp.dados()).ptGemas || {}; } catch {} }
    if (!Object.keys(descricoes.en).length) { try { descricoes = (await window.imp.descricoes()) || descricoes; } catch {} }
    est = await window.imp.builder('estado');
    if (est.ativa && est.baixando == null && !est.testando) {
      if (!res) { ocupado = 'abrindo'; desenhar(); }   // a tela já aparece; o motor pode levar alguns segundos para abrir
      if (!classes) { const c = await window.imp.builder('classes'); if (Array.isArray(c)) classes = c; }
      await carregarMinhas();
      // veio das Builds Importadas ("Abrir no Drop Builder"): calcula o código do PoB guardado na build e guarda em Minhas builds
      if (window.__pobPendente) {
        const pp = window.__pobPendente; window.__pobPendente = null; jaAbriuAtiva = true; aba = 'build';
        // a build já foi jogada antes (mesma origem nas Builds Importadas, ou o mesmo nome): não duplica, só abre e pisca na lista
        const ja = minhas.find(b => pp.origem && b.origem === pp.origem) || minhas.find(b => !b.origem && b.nome === pp.nome);
        if (ja) {
          await abrirMinha(ja.id); msg = tx('mbJaExiste')(ja.nome); msgErro = false; piscarMb = ja.id; ocupado = ''; desenhar();
          const li = raiz.querySelector(`[data-mb="${CSS.escape(ja.id)}"]`); if (li) li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          setTimeout(() => { if (piscarMb === ja.id) { piscarMb = null; const l2 = raiz && raiz.querySelector('.db-mb-pisca'); if (l2) l2.classList.remove('db-mb-pisca'); } }, 2400);
          return;
        }
        codigo = pp.codigo;
        const r = await pedir('calcular', { codigo });
        if (r && !r.erro) { await window.imp.dropBuilds('nova'); const sv = await window.imp.dropBuilds('salvar', { nome: pp.nome, origem: pp.origem, classe: r.classe, ascendencia: r.ascendencia, nivel: r.nivel }); if (sv && sv.lista) minhas = sv.lista; codigo = ''; msg = tx('mbImportada')(pp.nome); msgErro = false; }
        ocupado = ''; desenhar(); return;
      }
      // abriu o app: o motor começa com uma build vazia; a build que estava aberta (Minhas builds) volta sozinha
      const ativa = minhas.find(b => b.ativa);
      if (ativa && !jaAbriuAtiva) { jaAbriuAtiva = true; const r0 = await window.imp.builder('atual'); const vazia = !r0 || !((r0.itens && Object.keys(r0.itens).length) || (r0.grupos && r0.grupos.length)); const aindaEla = DQB.ativa() && DQB.ativa().id === ativa.id && !DQB.editando; if (vazia && aindaEla) { await abrirMinha(ativa.id); ocupado = ''; desenhar(); return; } }
      // sempre a build que está aberta no motor (ela pode ter mudado enquanto a tela estava fechada)
      if (!semBuild) await pedir('atual');
      // "Atualizar a build" do Crafting com o Drop Builder ainda fechado: os itens entram agora (e o código é gravado)
      const at2 = minhas.find(b => b.ativa);
      if (craftPendente && at2 && at2.id === craftPendente && res) { craftPendente = null; await usarCrafting(); if (res && res.saida) await salvarMinha(true); }
    }
    ocupado = ''; desenhar();
  }
  // itens equipados no Inventário do Crafting → texto do jogo → equipados no PoB
  // minhas builds (lista do Drop Builder)
  let minhas = [], nomeBuild = '', jaAbriuAtiva = false, piscarMb = null;   // piscarMb: build que já existia (pisca na lista)
  // ---------- a BUILD ABERTA (uma só para Build, Árvore de passivas, Atlas e Crafting) ----------
  // Cada aba registra a sua parte (DQB.registrar): estado() = o que está na tela, carregar(build) = mostra a build.
  // Sem Editar, nada muda por clique; "Salvar tudo" grava o PoB e todas as partes; cada aba também tem o seu Salvar.
  let formMb = null, tCodigo = 0;   // formulário dentro de Minhas builds: nova, deletar, trocar (com mudança não salva)
  const DQB = window.DQB = {
    editando: false, salva: null, partes: {},
    ativa: () => minhas.find(b => b.ativa) || null,
    registrar(nome, prov) { this.partes[nome] = prov; if (this.salva && prov.carregar) prov.carregar(this.salva); },
    sujoLista() { if (!this.salva) return []; return Object.entries(this.partes).filter(([k, p]) => p.estado && JSON.stringify(p.estado() ?? null) !== JSON.stringify((p.salvo ? p.salvo(this.salva) : this.salva[k]) ?? null)).map(([k]) => k); },
    // so = só essas partes voltam ao salvo (as outras abas guardam o que ainda não foi salvo); sem so = todas
    async recarregar(so) { const b = this.ativa(); this.salva = b ? await window.imp.dropBuilds('ler', { id: b.id }) : null; if (this.salva && this.salva.erro) this.salva = null; for (const [k, p] of Object.entries(this.partes)) if (p.carregar && (!so || so.includes(k))) p.carregar(this.salva); avisarTelas(); },
    podeEditar() { if (this.editando && this.ativa()) return true; this.aviso(this.ativa() ? tx('bEditarDica') : tx('bSemBuild')); return false; },
    // grava uma ou mais partes de uma vez e só depois recarrega (recarregar antes desfaria o que ainda não foi gravado)
    async salvarParte(partes) { const b = this.ativa(); if (!b) return; const ks = [].concat(partes).filter(k => this.partes[k]); const estados = ks.map(k => [k, this.partes[k].estado()]); for (const [k, v] of estados) await window.imp.dropBuilds('salvarParte', { id: b.id, parte: k, dados: v }); await carregarMinhas(); await this.recarregar(ks); },
    aviso(t) { msg = t; msgErro = false; if (raiz && raiz.isConnected) desenhar(); }
  };
  // as outras telas (Crafting, árvore por cima do jogo) ouvem quando a build aberta muda
  const avisarTelas = () => { try { window.dispatchEvent(new CustomEvent('dq-build')); } catch {} if (raiz && raiz.isConnected) desenhar(); };
  // retrato oficial da ascendência (poe2db), senão o da classe
  const RETRATOS = new Set('abyssal-lich acolyte-of-chayula amazon assassin blood-mage chronomancer deadeye disciple-of-varashta duelist gemling-legionnaire infernalist infiltrator invoker knight lich marauder martial-artist master-at-arms oracle pathfinder ritualist shadow shaman smith-of-kitava spirit-walker stormweaver tactician templar titan warbringer witchhunter'.split(' '));
  const slugR = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  window.retratoDe = (asc, classe) => { for (const k of [slugR(asc), slugR(String(classe || '').replace(/\d+$/, ''))]) if (k && RETRATOS.has(k)) return '../../assets/arvore-jogo/retratos/' + k + '.webp'; const A = (window.ARVORE_JOGO || {}).arteAsc || {}, a = A[asc] || A[String(classe || '').replace(/\d+$/, '')]; return a ? '../../assets/arvore-jogo/' + a : ''; };
  window.atualizarSeloBuilder = () => { const el = raiz && raiz.querySelector('.db-topo-abas'); if (el) el.innerHTML = htmlSelo(); const g = raiz && raiz.querySelector('.db-grupo'); void g; };
  function htmlSelo() {
    const b = DQB.ativa(); if (!b) return `<div class="db-selo"><span>${tx('bSemAberta')}</span></div>`;
    const r = window.retratoDe(b.ascendencia, b.classe);
    return `<div class="db-selo">${r ? `<i style="background-image:url('${esc(r)}')"></i>` : ''}<span>${tx('bSelo')}: <b>${esc(b.nome)}</b></span>${DQB.editando ? `<em>${tx('bEditando')}</em>` : ''}${DQB.sujoLista().length ? `<span class="db-nao">${tx('bNaoSalvo')}</span>` : ''}</div>`;
  }
  // ---------- aba ATLAS: a tela de estratégia do Drop Atlas, ligada à build aberta ----------
  // A tela é a mesma do Drop Atlas (montarAtlasPassivas) com a coluna da lista escondida; em cima, o seletor da build.
  let atlasBox = null, atlasL = { lista: [], ativa: null }, atlasSel = null, atlasMsg = '', atlasErro = false;
  const atlasEstado = () => atlasSel ? { id: atlasSel.id, nome: atlasSel.nome } : null;
  function htmlAtlasAba() {
    const b = DQB.ativa(), sj = DQB.sujoLista().includes('atlas');
    return `<div class="cartao db-at-sel"><div class="rot"><span class="los"></span>${tx('atSelTit')}</div>
      <div class="db-at-l"><label>${tx('atMinhas')}<select id="db-at-escolha"><option value="">${tx('atNenhuma')}</option>${atlasL.lista.map(a => `<option value="${esc(a.id)}" ${atlasSel && atlasSel.id === a.id ? 'selected' : ''}>${esc(tx('atLista')(a.nome, a.propria))}</option>`).join('')}</select></label>
        <button class="btn" data-dat="criar">${tx('atCriar')}</button>
        <label class="db-at-cola">${tx('atCole')}<input id="db-at-cod" type="text" spellcheck="false" placeholder="${esc(tx('atColePh'))}"></label><button class="btn" data-dat="importar">${tx('atImportar')}</button></div>
      <div class="db-at-salvar"><span>${b ? esc(tx('atStatus')(b.nome, DQB.salva && DQB.salva.atlas ? DQB.salva.atlas.nome : '')) + (sj ? ` <span class="db-nao">${tx('atNaoSalvo')}</span>` : '') + (DQB.editando ? '' : tx('atParaTrocar')) : tx('atSemBuild')}</span><button class="btn prim" data-dat="salvar" ${b && DQB.editando && sj ? '' : 'disabled'}>${tx('atSalvar')}</button></div>
      ${atlasMsg ? `<div class="cf-msg ${atlasErro ? 'erro' : ''}">${esc(atlasMsg)}</div>` : ''}</div><div class="db-atlas-host"></div>`;
  }
  async function ligarAtlasAba() {
    if (!atlasBox) { atlasBox = document.createElement('div'); atlasBox.className = 'db-atlas-tela'; }
    const host = raiz.querySelector('.db-atlas-host'); if (!host) return; host.appendChild(atlasBox);
    if (!atlasBox.querySelector('#atlas-passivas') && window.montarAtlasPassivas) { await window.montarAtlasPassivas(atlasBox); atlasMostrado = null; }
    const l = await window.imp.builder('atlasLista').catch(() => null); if (l && !l.erro) { const mudou = JSON.stringify(l.lista.map(x => x.id)) !== JSON.stringify(atlasL.lista.map(x => x.id)); atlasL = l; if (mudou && aba === 'atlas') { const sel = raiz.querySelector('#db-at-escolha'); if (sel) sel.innerHTML = `<option value="">${tx('atNenhuma')}</option>` + atlasL.lista.map(a => `<option value="${esc(a.id)}" ${atlasSel && atlasSel.id === a.id ? 'selected' : ''}>${esc(tx('atLista')(a.nome, a.propria))}</option>`).join(''); } }
    const sec = atlasBox.querySelector('#atlas-passivas'); if (sec && window.atlasUsar && window.atlasUsar(sec)) atlasMostrado = null;   // o Drop Atlas usou a tela no meio tempo
    const quer = atlasSel ? atlasSel.id : '';
    if (atlasMostrado !== quer) abrirEstrategia(quer);
  }
  // mostra a estratégia da build na tela (sem trocar a ativa do Drop Atlas); só quando a escolha muda
  let atlasMostrado = null;
  async function abrirEstrategia(id) { if (window.atlasVer && await window.atlasVer(id)) atlasMostrado = id || ''; }
  DQB.registrar('atlas', { estado: atlasEstado, salvo: s => s && s.atlas ? { id: s.atlas.id, nome: s.atlas.nome } : null, carregar: b => { atlasSel = b && b.atlas ? { id: b.atlas.id, nome: b.atlas.nome } : null; atlasMsg = ''; } });
  // colar um código (PoB, DQB1, DQB2 ou link de site do PoB): a build entra JÁ SALVA em Minhas builds; o mesmo código abre a que já existe
  let ultimoCodigo = '';
  async function importarCodigo(txt, clicou) {
    const t = String(txt || '').trim(); if (t.replace(/\s+/g, '').length < 40 && !/^https?:\/\//i.test(t)) { if (clicou && res && DQB.ativa()) return pedir('atual'); return; }
    if (!clicou && t === ultimoCodigo) return; ultimoCodigo = t;
    if (/maxroll\.gg\/poe2\/[a-z0-9-]*planner\//i.test(t)) { const r = await window.imp.builder('atlasLink', { link: t }); if (r && !r.erro) { msg = tx('atlasDoPlanner'); msgErro = false; return desenhar(); } }
    let texto = t, nomeJson = '', foraJson = [];
    // JSON do planejador do jogo colado (poe.ninja "Export Build Planner file", Mobalytics): vira build do PoB
    if (/^\{[\s\S]*"(passives|skills)"[\s\S]*\}$/.test(t)) {
      ocupado = 'abrindo'; msg = tx('jsonLendo'); msgErro = false; desenhar();
      const j = await window.imp.importarBuildTexto(t); ocupado = '';
      if (!j || j.erro || !j.codigo) { msg = j && j.erro === 'json-invalido' ? tx('jsonInvalido') : tx('jsonErro') + (j && j.erro ? ' (' + j.erro + ')' : ''); msgErro = true; return desenhar(); }
      texto = j.codigo; nomeJson = j.nome || ''; foraJson = j.gemasFora || [];
    }
    if (/^https?:\/\//i.test(t)) { const r = await pedir('calcular', { codigo: t }); if (!r || r.erro) return; texto = await window.imp.builder('exportar'); if (typeof texto !== 'string') return; }
    if (DQB.editando && DQB.sujoLista().length) { ultimoCodigo = ''; msg = tx('bImportarSujo'); msgErro = true; return desenhar(); }   // não joga fora a edição
    const r = await window.imp.dropBuilds('importar', { texto, nome: nomeJson || undefined });
    if (!r || r.erro) { msg = { ...(tx('erros') || {}), ...(tx('erros2') || {}) }[r && r.erro] || tx('codigoDQRuim'); msgErro = true; return desenhar(); }
    minhas = r.lista; codigo = ''; DQB.editando = false;
    await abrirMinha(r.id, true);   // o 'abrir' também cuida da build sem código do PoB (motor vazio na classe dela)
    msg = r.ja ? tx('bJaSalvo')(r.nome) : tx('bImportou')(r.nome, Object.keys((DQB.salva && DQB.salva.arvore && DQB.salva.arvore.eg1) || {}).length, r.itens || 0, r.joias || 0, r.gemas || 0) + (r.fora ? tx('bFora')(r.fora) : '');
    if (foraJson.length) msg += ' ' + tx('jsonFora')(foraJson);
    msgErro = false; desenhar();
  }
  async function carregarMinhas() { const l = await window.imp.dropBuilds('listar'); if (Array.isArray(l)) minhas = l; }
  async function salvarMinha(quieto) {
    const r0 = res || {}, at = minhas.find(b => b.ativa);
    if (quieto && (!at || !res)) return;
    const nome = (((raiz && raiz.querySelector('#db-mb-nome')) || {}).value || '').trim() || (at && at.nome) || tx('mbPadrao')(r0.classe ? (CLASSES_PT[r0.classe] && window.L !== 'en' ? CLASSES_PT[r0.classe] : r0.classe) : 'Build');
    const r = await window.imp.dropBuilds('salvar', { id: at && at.id, nome, classe: r0.classe, ascendencia: r0.ascendencia, nivel: r0.nivel });
    if (r && r.erro) { msg = tx('erro') + ': ' + r.erro; msgErro = true; } else { minhas = r.lista; nomeBuild = ''; if (!quieto) { msg = tx('mbSalva')(nome); msgErro = false; } }
    if (!quieto) desenhar();
  }
  async function abrirMinha(id, direto) {
    const at = DQB.ativa();
    if (!direto && at && at.id !== id && DQB.editando && DQB.sujoLista().length) { formMb = { tipo: 'trocar', para: id }; return desenhar(); }
    formMb = null; DQB.editando = false;
    ocupado = 'calcular'; msg = ''; desenhar();
    const r = await window.imp.dropBuilds('abrir', { id }); ocupado = '';
    if (r && r.erro) { msg = tx('erro') + ': ' + r.erro; msgErro = true; }
    else if (r) { res = r.saida ? r : null; arvB = null; arvPedida = false; codigo = ''; nomeBuild = ''; slotColar = null; joiasMudaram = false; }   // build sem cálculo ainda: a tela fica limpa (nada da build anterior)
    await carregarMinhas(); await DQB.recarregar(); desenhar();
    if (r && r.craft) { await usarCrafting(); if (res && res.saida) await salvarMinha(true); desenhar(); }   // build ligada ao Crafting: o equipamento de lá entra nela (e fica gravado no código dela)
  }
  // ---------- Crafting › "Ligar este equipamento a uma build": o equipamento, as joias e as gemas do Crafting viram a
  // parte "equip" da build (o mesmo formato do código do PoB: itens por slot, joias, grupos de gemas) ----------
  function itemDoTextoJogo(texto) {
    const ls = String(texto || '').split('\n').map(l => l.trim()).filter(l => l && l !== '--------'); let i = 0;
    while (i < ls.length && /^Item Class:/i.test(ls[i])) i++;
    const rar = ((ls[i] || '').match(/^Rarity:\s*(\w+)/i) || [])[1]; if (rar) i++;
    const nome = ls[i++] || '', base = /rare|unique|relic/i.test(rar || '') ? (ls[i++] || nome) : nome, linhas = [];
    for (; i < ls.length; i++) { const l = ls[i]; if (/^(Item Level|Requires|Quality|Sockets|Corrupted|Level|Stack Size|Requirements|Str|Dex|Int)\b.*:/i.test(l) || /^Corrupted$/i.test(l)) continue; linhas.push({ t: l.replace(/\s*\((implicit|enchant|rune|crafted)\)\s*$/i, ''), imp: /\(implicit\)$/i.test(l) }); }
    return { nome, base, rar: String(rar || 'normal').toLowerCase(), linhas };
  }
  // a árvore do editor (aba Árvore de passivas) vai para o motor do PoB: a aba Build recalcula e mostra o que as
  // passivas dão, inclusive as habilidades das ascendências ("Grants Skill", ex.: Hollow Form do Martial Artist)
  window.dqAplicarArvore = async (classe, ascendencia, nos) => {
    if (!est || !est.ativa || semBuild) return null;
    const r = await window.imp.builder('arvore', { classe, ascendencia, nos }).catch(() => null);
    if (r && r.saida) { res = r; arvB = null; arvPedida = false; if (aba === 'build') desenhar(); }
    return r;
  };
  // ---------- encaixe de joia da árvore (aba Árvore de passivas): escolher uma joia criada no Crafting ----------
  // as joias do inventário do Crafting (equipadas ou no baú), no formato do jogo, com nome, base, raridade e ícone
  window.dqJoiasCrafting = async () => {
    const [D, inv] = await Promise.all([window.imp.craft(), window.imp.craftInv('ler')]); if (!D || !inv) return [];
    await carregarIcones();
    const M = window.CraftMotor(D), X = window.CraftTexto(D, M), idx = new Map(D.bases.map((b, i) => [b.id, i])), lista = [];
    for (const [uid, reg] of Object.entries(inv.itens || {})) {
      const bi = reg && reg.item && idx.get(reg.item.base); if (bi == null || D.bases[bi].cls !== 'jewels') continue;
      let texto = ''; try { texto = X.escrever({ ...reg.item, base: bi }); } catch { continue; }
      const it = itemDoTextoJogo(texto), b = D.bases[bi], en = b.nome && (b.nome.en || b.nome);
      lista.push({ uid, texto, nome: it.nome, base: it.base, rar: it.rar, linhas: it.linhas.filter(l => !l.imp).map(l => l.t), ic: srcIco(((basesIco || {})[en] || {}).ic || b.icone) });
    }
    return lista;
  };
  // põe (ou tira, sem texto) a joia no encaixe do nó; a aba Build recalcula. Vai para a build no "Salvar tudo"
  let joiasMudaram = false;
  window.dqJoiaNoEncaixe = async (no, texto) => {
    if (!est || !est.ativa || semBuild) return { erro: 'sem-build' };
    const r = await window.imp.builder('joiaNo', { no: +no, texto: texto || '' }).catch(e => ({ erro: String(e) }));
    if (r && r.saida) { res = r; arvB = null; arvPedida = false; joiasMudaram = true; if (aba === 'build') desenhar(); }
    return r;
  };
  // a joia que está no encaixe agora (a do motor, mesmo antes de salvar)
  window.dqJoiaNaArvore = no => { const j = ((res && res.joias) || []).find(x => String(x.no) === String(no)); return j ? { nome: j.nome || j.base, base: j.base, rar: String(j.raridade || '').toLowerCase(), linhas: (j.linhas || []).map(l => ({ t: l.t || l.texto || l })) } : null; };
  window.equipDoCrafting = async () => {
    const [D, inv] = await Promise.all([window.imp.craft(), window.imp.craftInv('ler')]); if (!D || !inv) return null;
    const M = window.CraftMotor(D), X = window.CraftTexto(D, M), idx = new Map(D.bases.map((b, i) => [b.id, i])), eq = { itens: {}, joias: [], gemas: [] };
    const texto = uid => { const reg = uid && inv.itens && inv.itens[uid]; if (!reg) return null; const base = idx.get(reg.item.base); if (base == null) return null; try { return X.escrever({ ...reg.item, base }); } catch { return null; } };
    for (const [k, uid] of Object.entries(inv.equip || {})) { const t = texto(uid); if (!t) continue; if (/^joia\d+$/.test(k)) eq.joias.push(itemDoTextoJogo(t)); else if (SLOT_POB[k]) eq.itens[SLOT_POB[k]] = itemDoTextoJogo(t); }
    (inv.patuas || []).forEach((uid, i) => { const t = i < 3 && texto(uid); if (t) eq.itens['Charm ' + (i + 1)] = itemDoTextoJogo(t); });
    const linhas = ((inv.gemas || {}).linhas || []).filter(l => l && l.h);
    linhas.forEach((l, i) => eq.gemas.push({ hab: l.h, sups: (l.s || []).filter(Boolean).slice(0, 5), principal: i === 0 }));
    return eq;
  };
  // chamado pelo Crafting ao escolher a build: grava o equipamento nela e, se for a aberta aqui, já mostra e recalcula
  let craftPendente = null;
  window.ligarCraftNaBuild = async id => {
    if (!id) return null;
    const eq = await window.equipDoCrafting(); if (!eq) return null;
    // junta com o que a build já tem: o slot que o Crafting tem substitui; o que o Crafting não tem continua igual
    const atual = await window.imp.dropBuilds('ler', { id }), velho = (atual && !atual.erro && atual.equip) || { itens: {}, joias: [], gemas: [] };
    const junto = { itens: { ...(velho.itens || {}), ...eq.itens }, joias: eq.joias.length ? eq.joias : (velho.joias || []), gemas: eq.gemas.length ? eq.gemas : (velho.gemas || []) };
    const r = await window.imp.dropBuilds('salvarParte', { id, parte: 'equip', dados: junto, de: 'craft' });
    if (r && r.lista) minhas = r.lista;
    // build aberta no Drop Builder: os itens entram no motor do PoB e o código da build é gravado com eles (antes só
    // ficava no motor, e o item sumia ao reabrir ou levar para o HUD)
    if (DQB.ativa() && DQB.ativa().id === id) { await DQB.recarregar([]); if (est && est.ativa && res) { await usarCrafting(); if (res && res.saida) await salvarMinha(true); desenhar(); } else craftPendente = id; } else craftPendente = minhas.length ? null : id;
    return { itens: Object.keys(eq.itens).length, joias: eq.joias.length, gemas: eq.gemas.length };
  };
  async function usarCrafting() {
    const [D, inv] = await Promise.all([window.imp.craft(), window.imp.craftInv('ler')]);
    if (!D || !inv) { msg = tx('semItens'); msgErro = true; return desenhar(); }
    const M = window.CraftMotor(D), X = window.CraftTexto(D, M), idx = new Map(D.bases.map((b, i) => [b.id, i]));
    let r = null; const joias = [];
    for (const [k, uid] of Object.entries(inv.equip || {})) {
      const reg = inv.itens && inv.itens[uid]; if (!reg) continue;
      const base = idx.get(reg.item.base); if (base == null) continue;
      // joias (encaixes joia1…joia18 do Crafting) vão juntas para os encaixes de joia da árvore, no fim
      if (/^joia\d+$/.test(k)) { try { joias.push(X.escrever({ ...reg.item, base })); } catch {} continue; }
      const slot = SLOT_POB[k]; if (!slot) continue;
      r = await pedir('equipar', { texto: X.escrever({ ...reg.item, base }), slot });
      if (r && r.erro) return;
    }
    if (joias.length) {
      r = await pedir('joias', { textos: joias });
      if (r && r.erro) return;
      if (r) { msg = tx('joiasCraft')(r.joiasPostas || 0, r.joiasSemAlocar || 0, r.joiasSemEncaixe || 0, r.joiasIguais || 0); msgErro = !!r.joiasSemEncaixe; desenhar(); }
    }
    if (!r) { msg = tx('semItens'); msgErro = true; desenhar(); }
  }
  // janela do item ao passar o mouse na lista do equipamento (mesmo cartão do Crafting, com os dados do PoB)
  let basesIco = null;
  const unicos = {};   // arte dos únicos (poe2db), pedida uma vez por nome
  const dicaEl = document.createElement('div'); dicaEl.id = 'db-dica'; dicaEl.hidden = true;
  let basesIcoVer = null;
  async function carregarIcones() { if (basesIco && basesIcoVer === (window.__bancoVer || 1)) return; basesIcoVer = window.__bancoVer || 1; basesIco = {}; try { const D = await window.imp.craft(); for (const b of (D && D.bases) || []) { const en = b.nome && (b.nome.en || b.nome); if (en && b.icone) basesIco[en] = { ic: b.icone, pt: b.nome.pt }; } } catch {} }
  const fx = (v, c) => v == null ? '' : Number(v).toLocaleString(window.L === 'en' ? 'en-US' : 'pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
  const CLS_LINHA = { fraturado: 'frat', profanado: 'prof', criado: 'criado', mutado: 'prof', explicito: '' };
  // joias encaixadas na árvore de passivas (qualquer raridade): ícone, nome na cor da raridade; o cartão no mouse
  const itemDe = slot => !res ? null : String(slot).startsWith('j:') ? (res.joias || [])[+String(slot).slice(2)] : (res.itens || {})[slot];
  const srcIco = ic => !ic ? '' : /^(https?:|file:)/.test(ic) ? ic : 'https://cdn.poe2db.tw/image/' + ic + '.webp';
  function icoJoia(j) {
    const rar = String(j.raridade || '').toUpperCase();
    if ((rar === 'UNIQUE' || rar === 'RELIC') && !(j.nome in unicos)) { unicos[j.nome] = null; window.imp.iconeUnico(j.nome, j.base).then(ic => { unicos[j.nome] = ic; if (ic) desenhar(); }); }
    const ic = (rar === 'UNIQUE' || rar === 'RELIC') && unicos[j.nome] || ((basesIco || {})[j.base] || {}).ic;
    return ic ? `<img src="${esc(srcIco(ic))}" alt="">` : '<i class="db-joia-sem">◇</i>';
  }
  function htmlJoias(faixa) {
    const js = (res && res.joias) || []; if (!js.length) return '';
    const semP = slotsSemPreco();
    const li = (j, i) => `<li class="r-${esc(String(j.raridade || '').toLowerCase())}${semP.has('j:' + i) ? ' db-sem-preco' : ''}" data-item="j:${i}">${icoJoia(j)}<span><b>${esc(j.nome || j.base)}</b><small>${esc([j.base, j.raio ? tx('raioJ') + ' ' + j.raio : '', j.ativo ? '' : tx('joiaSemNo')].filter(Boolean).join(' · '))}</small></span></li>`;
    return `<div class="db-bloco db-joias ${faixa ? 'faixa' : ''}"><div class="rot">${tx('joiasTit')(js.length)}</div><ul>${js.map(li).join('')}</ul></div>`;
  }
  // REGRA GLOBAL: todo encaixe de joia (Jewel Socket) com joia mostra a joia (ícone + cartão completo) em qualquer
  // árvore do app. As outras telas (Builds Importadas) usam isto para montar o mesmo { nó: { rar, ic, nome, base, html } }
  window.joiasNaArvore = async lista => {
    await carregarIcones();
    const m = {};
    for (const j of lista || []) {
      if (!j || !j.no) continue;
      const rar = String(j.raridade || '').toLowerCase();
      if (/unique|relic/.test(rar) && !(j.nome in unicos)) { try { unicos[j.nome] = await window.imp.iconeUnico(j.nome, j.base); } catch { unicos[j.nome] = null; } }
      const ic = (/unique|relic/.test(rar) && unicos[j.nome]) || ((basesIco || {})[j.base] || {}).ic;
      m[j.no] = { rar, ic: srcIco(ic), nome: j.nome || j.base, base: j.base, html: cartaoPob(j) };
    }
    return m;
  };
  const soqCache = {};
  function cartaoPob(it) {
    const rar = String(it.raridade || 'NORMAL').toUpperCase(), cls = rar === 'RELIC' ? 'unique' : rar.toLowerCase(), bi = (basesIco || {})[it.base] || {}, ic = (rar === 'UNIQUE' || rar === 'RELIC') && unicos[it.nome] || bi.ic;
    const ptB = bi.pt || (window.trBase && window.trBase(it.base)), baseTxt = window.L !== 'en' && ptB && window.duploTxt ? window.duploTxt(it.base, ptB) : it.base;
    const props = [], a = it.arma, d = it.defesa || {};
    if (a) {
      if (a.fisMax) props.push(`<div>${tx('wFis')}: <b>${a.fisMin}–${a.fisMax}</b></div>`);
      const el = [['fogo', '#ff7a3d'], ['frio', '#6ab8ff'], ['raio', '#ffd84a']].filter(([k]) => a[k]).map(([k, cor]) => `<b style="color:${cor}">${a[k].join('–')}</b>`);
      if (el.length) props.push(`<div>${tx('wEle')}: ${el.join(', ')}</div>`);
      if (a.caos) props.push(`<div>${tx('wCaos')}: <b style="color:#d06bff">${a.caos.join('–')}</b></div>`);
      props.push(`<div>${tx('wCrit')}: <b>${fx(a.crit, 2)}%</b></div><div>${tx('wAps')}: <b>${fx(a.aps, 2)}</b></div>`);
      if (a.dps) props.push(`<div>${tx('wDps')}: <b class="aum">${fx(a.dps, 1)}</b></div>`);
    }
    for (const [k, r] of [['bloqueio', 'dBloq'], ['armadura', 'dArm'], ['evasao', 'dEva'], ['es', 'dEs'], ['ward', 'dWard']]) if (d[k]) props.push(`<div>${tx(r)}: <b>${d[k]}${k === 'bloqueio' ? '%' : ''}</b></div>`);
    const L = it.linhas || [], grupo = ks => L.filter(l => ks.includes(l.k));
    // soquetes com o que está dentro (ícone, nome e efeito), igual ao Crafting: montado uma vez por item e guardado
    let soqHtml = '';
    if (grupo(['runa']).length && window.cfSoquetesHtml) {
      const k = textoDoJogo(it);
      if (k in soqCache) soqHtml = soqCache[k]; else { soqCache[k] = ''; window.cfSoquetesHtml(k).then(h => { soqCache[k] = h || ''; const sl = dicaEl.dataset.slot, it2 = h && !dicaEl.hidden && sl ? itemDe(sl) : null; if (it2 && textoDoJogo(it2) === k) dicaEl.innerHTML = cartaoSlot(sl, it2); }); }   // só troca o cartão aberto (sem redesenhar a tela, que fecharia a dica)
    }
    const enc = grupo(soqHtml ? ['encant'] : ['encant', 'runa']), imp = grupo(['implicito']), exp = L.filter(l => !['encant', 'runa', 'implicito'].includes(l.k));
    const lin = l => `${esc(window.trLinha ? window.trLinha(String(l.t).replace(/\s*\(Not supported in PoB yet\)/gi, '')) : l.t)}${l.sem ? ` <i>· ${tx('semSuporte')}</i>` : ''}`;
    return `<div class="cf-item r-${cls} ${it.corrompido ? 'corr' : ''}">
      <div class="cf-cab">${ic ? `<img src="${esc(srcIco(ic))}" alt="">` : ''}<div>${it.nome && it.nome !== it.base ? `<b>${esc(it.nome)}</b>` : ''}<b>${esc(baseTxt || '')}</b><small>${esc((tx('raridades') || {})[rar] || rar)}${it.ilvl ? ` · ${tx('ilvl')} ${it.ilvl}` : ''}</small></div></div>
      ${props.length || it.qualidade ? `<div class="cf-props">${it.qualidade ? `<div>${tx('qualidade')}: <b class="aum">+${it.qualidade}%</b></div>` : ''}${props.join('')}</div>` : ''}
      ${it.req ? `<div class="cf-req">${tx('req')} ${it.req}</div>` : ''}${it.limite || it.raio ? `<div class="cf-req">${[it.limite ? tx('limitado')(it.limite) : '', it.raio ? tx('raioJ') + ': ' + esc(it.raio) : ''].filter(Boolean).join(' · ')}</div>` : ''}
      ${enc.length ? `<div class="cf-ench">${enc.map(lin).join('<br>')}</div>` : ''}${soqHtml}
      ${imp.length ? `<div class="cf-imp"><small>${tx('implicito')}</small>${imp.map(lin).join('<br>')}</div>` : ''}
      ${exp.length ? `<ul class="cf-mods">${exp.map(l => `<li class="cf-mod ${CLS_LINHA[l.k] || ''} ${l.sem ? 'extra' : ''}"><span>${lin(l)}</span></li>`).join('')}</ul>` : ''}
      ${it.corrompido ? `<div class="cf-flag">${tx('corrompido')}</div>` : ''}${it.espelhado ? `<div class="cf-flag esp">${tx('espelhado')}</div>` : ''}
      <div class="db-ctrlc">${tx('ctrlc')}</div>
    </div>`;
  }
  // o item no mesmo formato do Ctrl+C do jogo (o Crafting lê igual): Item Class, raridade, nome, base, propriedades,
  // nível do item, encantamentos/runas, implícitos e explícitos
  function textoDoJogo(it) {
    const rar = String(it.raridade || 'NORMAL').toUpperCase(), R2 = { NORMAL: 'Normal', MAGIC: 'Magic', RARE: 'Rare', UNIQUE: 'Unique', RELIC: 'Unique' }[rar] || 'Normal';
    const bl = [], d = it.defesa || {}, a = it.arma;
    const cab = [`Item Class: ${it.tipo || ''}`, `Rarity: ${R2}`]; if ((rar === 'RARE' || rar === 'UNIQUE' || rar === 'RELIC') && it.nome && it.nome !== it.base) cab.push(it.nome); cab.push(it.base || ''); bl.push(cab);
    const props = []; if (it.qualidade) props.push(`Quality: +${it.qualidade}%`);
    if (a) { if (a.fisMax) props.push(`Physical Damage: ${a.fisMin}-${a.fisMax}`); if (a.crit) props.push(`Critical Hit Chance: ${Number(a.crit).toFixed(2)}%`); if (a.aps) props.push(`Attacks per Second: ${Number(a.aps).toFixed(2)}`); }
    for (const [k, n] of [['bloqueio', 'Block chance'], ['armadura', 'Armour'], ['evasao', 'Evasion Rating'], ['es', 'Energy Shield'], ['ward', 'Runic Ward']]) if (d[k]) props.push(`${n}: ${d[k]}${k === 'bloqueio' ? '%' : ''}`);
    if (props.length) bl.push(props);
    if (it.req) bl.push([`Requires: Level ${it.req}`]);
    if (it.ilvl) bl.push([`Item Level: ${it.ilvl}`]);
    const L = it.linhas || [], de = k => L.filter(l => l.k === k);
    const enc = [...de('encant').map(l => l.t + ' (enchant)'), ...de('runa').map(l => l.t + ' (rune)')]; if (enc.length) bl.push(enc);
    const imp = de('implicito').map(l => l.t + ' (implicit)'); if (imp.length) bl.push(imp);
    const exp = L.filter(l => !['encant', 'runa', 'implicito'].includes(l.k)).map(l => l.t); if (exp.length) bl.push(exp);
    if (it.corrompido) bl.push(['Corrupted']);
    return bl.map(b => b.join('\n')).join('\n--------\n');
  }
  window.textoDoJogoPob = textoDoJogo;   // o Crafting usa para comparar com os itens do PoB
  document.addEventListener('click', ev => {
    if (!raiz || !raiz.isConnected) return;
    const v = ev.target.closest && ev.target.closest('[data-colar-slot]');
    if (v) { slotColar = v.dataset.colarSlot; desenhar(); const n = raiz.querySelector(`[data-colar-slot="${slotColar}"]`); if (n) n.focus(); return; }
    if (slotColar && raiz.contains(ev.target)) { slotColar = null; desenhar(); }
  });
  // o encaixe certo pelo "Item Class" do texto do jogo (anel no anel livre, patuá no patuá livre, frasco no frasco...)
  function slotDoTexto(texto) {
    const cls = ((/^Item Class:\s*(.+)$/im.exec(String(texto || '')) || [])[1] || '').trim(), itens = (res && res.itens) || {};
    const livre = (...ss) => ss.find(s => !itens[s]) || ss[0];
    if (!cls || /jewel/i.test(cls)) return null;
    if (/ring/i.test(cls)) return livre('Ring 1', 'Ring 2');
    if (/charm/i.test(cls)) return livre('Charm 1', 'Charm 2', 'Charm 3');
    if (/mana flask/i.test(cls)) return 'Flask 2';
    if (/flask/i.test(cls)) return 'Flask 1';
    if (/amulet/i.test(cls)) return 'Amulet';
    if (/belt/i.test(cls)) return 'Belt';
    if (/helmet/i.test(cls)) return 'Helmet';
    if (/body armour/i.test(cls)) return 'Body Armour';
    if (/gloves/i.test(cls)) return 'Gloves';
    if (/boots/i.test(cls)) return 'Boots';
    if (/shield|buckler|foci|focus|quiver/i.test(cls)) return 'Weapon 2';
    return 'Weapon 1';
  }
  // cola o item: no encaixe escolhido (clicado / mouse em cima) ou, sem escolha, no encaixe do tipo dele
  async function colarItem(texto, escolhido) {
    if (!texto || !/^Item Class:|^Rarity:/m.test(texto)) {
      if (!escolhido) return;
      msg = tx('slotSemItem'); msgErro = true; slotSemCopia = escolhido; desenhar(); setTimeout(() => { if (slotSemCopia === escolhido) { slotSemCopia = null; desenhar(); } }, 4000); return;
    }
    const slot = escolhido || slotDoTexto(texto);
    if (!slot) { msg = tx('colarSemSlot'); msgErro = true; return desenhar(); }
    slotColar = null; slotSemCopia = null; dicaEl.hidden = true;
    const r = await pedir('equipar', { texto, slot });
    if (r && !r.erro) { msg = tx('slotColou')(SLOT_NOME[slot] ? SLOT_NOME[slot][window.L === 'en' ? 1 : 0] : slot); msgErro = false; desenhar(); }
  }
  const slotEscolhido = () => { const ds = !dicaEl.hidden && dicaEl.dataset.slot; return slotColar || (ds && !/^(g|j:)/.test(ds) && ((res || {}).itens || {})[ds] ? ds : null); };
  // Ctrl+V em qualquer lugar do Drop Builder (fora dos campos de texto)
  document.addEventListener('keydown', async ev => {
    if (!ev.ctrlKey || ev.key.toLowerCase() !== 'v' || !raiz || !raiz.isConnected || !res || aba !== 'build') return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test((ev.target || {}).tagName || '')) return;
    ev.preventDefault();
    const slot = slotEscolhido();
    colarItem(await window.imp.itemCopiado().catch(() => ''), slot);
  });
  // colar pelo menu/área de transferência do sistema (evento paste) segue a mesma regra
  document.addEventListener('paste', ev => {
    if (!raiz || !raiz.isConnected || !res || aba !== 'build' || /^(INPUT|TEXTAREA|SELECT)$/.test((ev.target || {}).tagName || '')) return;
    const t = (ev.clipboardData && ev.clipboardData.getData('text')) || ''; if (!/^Item Class:|^Rarity:/m.test(t)) return;
    ev.preventDefault(); colarItem(t, slotEscolhido());
  });
  document.addEventListener('keydown', ev => {
    if (!ev.ctrlKey || ev.key.toLowerCase() !== 'c' || dicaEl.hidden || !res || !res.itens) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test((ev.target || {}).tagName || '')) return;
    const it = itemDe(dicaEl.dataset.slot); if (!it) return;
    ev.preventDefault();
    window.imp.copiarTexto(textoDoJogo(it));
    let av = dicaEl.querySelector('.db-copiado'); if (!av) { av = document.createElement('div'); av.className = 'db-copiado'; (dicaEl.firstElementChild || dicaEl).appendChild(av); }
    av.textContent = tx('itemCopiado');
  });
  // ALT com o mouse num item do Equipamento: compara com o item do mesmo encaixe equipado no Crafting (lado a lado;
  // as linhas que só um dos dois tem ficam destacadas). Solta o ALT e volta a janela normal.
  let altComp = false, ultimoMouse = null;
  document.addEventListener('mousemove', ev => { ultimoMouse = ev; }, { passive: true });
  async function itemDoCrafting(slotPob) {
    const [D, inv] = await Promise.all([window.imp.craft(), window.imp.craftInv('ler')]);
    if (!D || !inv) return null;
    const k = Object.keys(SLOT_POB).find(s => SLOT_POB[s] === slotPob); if (!k) return null;
    // o Crafting guarda as armas do Swap I em arma1/sec1 e as do Swap II em arma2/sec2, que no PoB são os encaixes "Swap"
    const reg = inv.itens && inv.itens[(inv.equip || {})[k]]; if (!reg) return null;
    const M = window.CraftMotor(D), X = window.CraftTexto(D, M), base = D.bases.findIndex(b => b.id === reg.item.base); if (base < 0) return null;
    return X.escrever({ ...reg.item, base });
  }
  // o item do Crafting (texto do jogo) no mesmo formato do item do PoB: assim os dois lados usam o mesmo cartão do app
  function itemDeTexto(texto) {
    const blocos = String(texto || '').split(/\n-{4,}\n/).map(b => b.split('\n').filter(Boolean)), cab = blocos.shift() || [];
    const val = (l, k) => (l.find(x => x.startsWith(k + ':')) || '').slice(k.length + 1).trim();
    const rar = (val(cab, 'Rarity') || 'Normal').toUpperCase(), nomes = cab.filter(l => !/^(Item Class|Rarity):/.test(l));
    const it = { tipo: val(cab, 'Item Class'), raridade: rar, nome: nomes.length > 1 ? nomes[0] : '', base: nomes[nomes.length - 1] || '', defesa: {}, linhas: [] };
    const DEF = { 'Armour': 'armadura', 'Evasion Rating': 'evasao', 'Energy Shield': 'es', 'Block chance': 'bloqueio', 'Runic Ward': 'ward' };
    for (const l of blocos.flat()) {
      let m;
      if ((m = /^Quality: \+?(\d+)/.exec(l))) it.qualidade = +m[1];
      else if ((m = /^Item Level: (\d+)/.exec(l))) it.ilvl = +m[1];
      else if ((m = /^Requires:.*?Level (\d+)/.exec(l))) it.req = +m[1];
      else if (l === 'Corrupted') it.corrompido = true;
      else if ((m = /^([A-Za-z ]+): ([\d.]+)%?$/.exec(l)) && DEF[m[1]]) it.defesa[DEF[m[1]]] = +m[2];
      else if (/^[A-Za-z ]+: /.test(l) && !/\(/.test(l)) continue;
      else { const k = / \(implicit\)$/.test(l) ? 'implicito' : / \(enchant\)$/.test(l) ? 'encant' : / \(rune\)$/.test(l) ? 'runa' : 'explicito'; it.linhas.push({ k, t: l.replace(/ \((implicit|enchant|rune|crafted|fractured)\)$/, '') }); }
    }
    return it;
  }
  // marca nos dois cartões os modificadores que só um dos dois tem
  function marcarDiferencas(raizComp) {
    const lados = [...raizComp.querySelectorAll('.db-comp-lado')]; if (lados.length < 2) return;
    const txts = lados.map(ld => [...ld.querySelectorAll('.cf-mod span')].map(e => e.textContent.trim()));
    lados.forEach((ld, i) => { const outro = new Set(txts[1 - i]); ld.querySelectorAll('.cf-mod').forEach(li => { if (!outro.has(li.querySelector('span').textContent.trim())) li.classList.add('db-dif'); }); });
  }
  async function mostrarComparacao() {
    const slot = dicaEl.dataset.slot, it = slot && !/^(g|j:)/.test(slot) && itemDe(slot); if (!it || dicaEl.hidden) return;
    altComp = true;
    const tCraft = await itemDoCrafting(slot);
    if (!altComp || dicaEl.dataset.slot !== slot) return;
    dicaEl.classList.add('comp');
    const lado = (t, html) => `<div class="db-comp-lado"><div class="rot">${esc(t)}</div>${html}</div>`;
    dicaEl.innerHTML = tCraft
      ? `<div class="db-comp">${lado(tx('compCraft'), cartaoPob(itemDeTexto(tCraft)))}${lado(tx('compPob'), cartaoPob(it))}</div><div class="db-ctrlc db-comp-rodape">${tx('compDica')}</div>`
      : `<div class="db-comp">${lado(tx('compPob'), cartaoPob(it))}</div><div class="db-ctrlc db-comp-rodape">${tx('compSem')}</div>`;
    marcarDiferencas(dicaEl);
    if (ultimoMouse) posicionarDica(ultimoMouse);
  }
  function tirarComparacao() {
    if (!altComp) return; altComp = false; dicaEl.classList.remove('comp');
    const it = itemDe(dicaEl.dataset.slot); if (it && !dicaEl.hidden) { dicaEl.innerHTML = cartaoPob(it); if (ultimoMouse) posicionarDica(ultimoMouse); }
  }
  document.addEventListener('keydown', ev => { if (ev.key !== 'Alt' || !raiz || !raiz.isConnected) return; ev.preventDefault(); if (!altComp) mostrarComparacao(); });
  document.addEventListener('keyup', ev => { if (ev.key !== 'Alt') return; ev.preventDefault(); tirarComparacao(); });
  window.addEventListener('blur', tirarComparacao);
  function posicionarDica(ev) {
    const w = dicaEl.offsetWidth, h = dicaEl.offsetHeight, m = 16;
    let x = ev.clientX + m, y = ev.clientY - 24;
    if (x + w > innerWidth - 8) x = Math.max(8, ev.clientX - w - m);
    y = Math.max(8, Math.min(y, innerHeight - h - 8));
    dicaEl.style.left = x + 'px'; dicaEl.style.top = y + 'px';
  }
  let dicaFixa = false;
  document.addEventListener('pointerdown', ev => {
    if (!dicaFixa) return;
    if (dicaEl.contains(ev.target) || (ev.target.closest && ev.target.closest('.db-itens li[data-item], .db-joias li[data-item]'))) return;
    dicaFixa = false; dicaEl.classList.remove('fixa'); dicaEl.hidden = true;
  }, true);
  function fixarDica(ev) {
    const li = ev.target.closest && ev.target.closest('.db-itens li[data-item], .db-joias li[data-item]'); if (!li || ev.target.closest('[data-tirar]')) return false;
    dicaFixa = false; moverDica(ev); if (dicaEl.hidden) return false;
    dicaFixa = true; dicaEl.classList.add('fixa'); return true;
  }
  function moverDica(ev) {
    if (dicaFixa) return;   // janela do item presa: fica até clicar fora
    const gm = ev.target.closest && ev.target.closest('[data-gema]');
    if (gm && res && res.grupos) {
      const [i, j] = gm.dataset.gema.split(':').map(Number), x = ((res.grupos[i] || {}).gemas || [])[j];
      if (x) { if (dicaEl.dataset.slot !== 'g' + gm.dataset.gema || dicaEl.hidden) { dicaEl.dataset.slot = 'g' + gm.dataset.gema; dicaEl.innerHTML = cartaoGema(x); dicaEl.hidden = false; } posicionarDica(ev); return; }
    }
    const li = ev.target.closest && ev.target.closest('.db-itens li[data-item], .db-joias li[data-item]');
    const it = li && itemDe(li.dataset.item);
    if (!it || ev.target.closest('[data-tirar]')) { dicaEl.hidden = true; return; }
    if (dicaEl.dataset.slot !== li.dataset.item || dicaEl.hidden) { dicaEl.dataset.slot = li.dataset.item; dicaEl.innerHTML = cartaoSlot(li.dataset.item, it); dicaEl.hidden = false; if (altComp || ev.altKey) { altComp = false; mostrarComparacao(); } }
    if (/UNIQUE|RELIC/i.test(it.raridade || '') && !(it.nome in unicos)) {
      unicos[it.nome] = null;
      window.imp.iconeUnico(it.nome, it.base).then(ic => { unicos[it.nome] = ic; if (ic && !dicaEl.hidden && dicaEl.dataset.slot === li.dataset.item) { dicaEl.innerHTML = cartaoSlot(li.dataset.item, it); } });
    }
    posicionarDica(ev);
  }
  async function cliques(ev) {
    const q = s => ev.target.closest(s); let e;
    if ((e = q('a[data-link]'))) { ev.preventDefault(); return window.imp.abrirLink(e.dataset.link); }
    if ((e = q('[data-aba]'))) { aba = e.dataset.aba; msg = ''; return desenhar(); }
    if ((e = q('[data-arvsel]'))) { arvSel = e.dataset.arvsel; return desenhar(); }
    if ((e = q('[data-db]'))) {
      const a = e.dataset.db;
      if (a === 'custo') return calcularCusto();
      if (a === 'instalar') { await window.imp.builder('instalar'); classes = null; res = null; return preparar(); }
      if (a === 'verificar') { est = await window.imp.builder('verificar'); return desenhar(); }
      if (a === 'arquivoBuild') {   // arquivo do planejador (.build/.json do poe.ninja, .zip do Mobalytics): o mesmo caminho do JSON colado
        const f = await window.imp.lerArquivoBuild(); if (!f || f.cancelado) return;
        if (f.erro || !f.texto) { msg = tx('jsonErro') + (f.erro ? ' (' + f.erro + ')' : ''); msgErro = true; return desenhar(); }
        return importarCodigo(f.texto, true);
      }
      if (a === 'calcular') { codigo = (raiz.querySelector('#db-codigo') || {}).value || ''; return importarCodigo(codigo, true); }
      if (a === 'codigoDQ') {
        const b = DQB.ativa(); if (!b) { msg = tx('bSemBuild'); msgErro = true; return desenhar(); }
        if (DQB.editando) { msg = tx('bSalveAntes'); msgErro = true; return desenhar(); }   // o código leva a build SALVA
        const r = await window.imp.dropBuilds('codigoDQB2', { id: b.id });
        if (r && r.codigo) { window.imp.copiarTexto(r.codigo); msg = tx('bDqOk')(r.codigo.length); msgErro = false; } else { msg = tx('codigoDQSem'); msgErro = true; }
        return desenhar();
      }
      if (a === 'exportar') { const c = await window.imp.builder('exportar'); if (typeof c === 'string') { await navigator.clipboard.writeText(c).catch(() => {}); msg = tx('copiado'); msgErro = false; desenhar(); } return; }
      if (a === 'crafting') return usarCrafting();
      if (a === 'ascCraft') { if (window.irGuia) window.irGuia('craft'); return; }   // suportes da habilidade da ascendência: no Crafting
      if (a === 'hud') {   // a build aberta (árvore de cada fase + gemas) vai para o HUD
        const b = DQB.ativa(); if (!b) { msg = tx('bSemBuild'); msgErro = true; return desenhar(); }
        if (DQB.editando) { msg = tx('bSalveAntes'); msgErro = true; return desenhar(); }
        const r = await window.imp.dropBuilds('usarNoHud', { id: b.id });
        msg = r && r.ok ? tx('bNoHud')(b.nome) : tx('bSemHud'); msgErro = !(r && r.ok); return desenhar();
      }
    }
    if ((e = q('[data-tirar]'))) return pedir('tirar', { slot: e.dataset.tirar });
    if ((e = q('.db-joias.faixa li[data-item]')) && !e.closest('.db-calc')) {   // aba da árvore: leva até o encaixe (na aba Build o clique fixa o cartão)
      const j = itemDe(e.dataset.item), pal = raiz.querySelector('.db-arv .av-palco, .db-arv .av'); const alvo = raiz.querySelector('.db-arv canvas'); const palco = alvo && alvo.parentElement; if (j && palco && palco.focarNo) { palco.focarNo(j.no); palco.scrollIntoView({ block: 'center', behavior: 'smooth' }); } void pal; return; }
    if ((e = q('[data-dat]'))) {
      const a = e.dataset.dat, b = DQB.ativa();
      if (a === 'salvar' && b) { await DQB.salvarParte('atlas'); atlasMsg = tx('atSalvo')(b.nome, atlasSel && atlasSel.nome); return desenhar(); }
      if (a === 'criar') { const n = atlasBox && atlasBox.querySelector('[data-da="nova"]'); if (n) n.click(); return; }
      // Importar: o código DQA1-… ou o link do Maxroll vira uma estratégia; o aviso sai aqui (deu certo ou o motivo do erro)
      // e, no Editar, ela já fica escolhida para a build
      if (a === 'importar') {
        const v = ((raiz.querySelector('#db-at-cod') || {}).value || '').trim();
        if (!v) { atlasMsg = tx('atColeAntes'); atlasErro = true; return desenhar(); }
        atlasMsg = tx('atImportando'); atlasErro = false; desenhar();
        const antes = new Set(atlasL.lista.map(x => x.id));
        const r = await window.imp.builder('atlasLink', { link: v }).catch(e => ({ erro: String((e && e.message) || e) }));
        if (!r || r.erro) { atlasMsg = tx('atImpErro')(r && r.erro); atlasErro = true; return desenhar(); }
        const l = await window.imp.builder('atlasLista').catch(() => null); if (l && !l.erro) atlasL = l;
        const novo = atlasL.lista.find(x => !antes.has(x.id)) || atlasL.lista[0];
        if (novo && DQB.editando) atlasSel = { id: novo.id, nome: novo.nome };
        atlasMsg = tx('atImportado')((novo && novo.nome) || '', !!(novo && DQB.editando)); atlasErro = false;
        const cod = raiz.querySelector('#db-at-cod'); if (cod) cod.value = '';
        desenhar(); if (novo) abrirEstrategia(novo.id); return;
      }
    }
    if ((e = q('[data-bu]'))) {
      const a = e.dataset.bu, b = DQB.ativa();
      if (a === 'nova') { formMb = { tipo: 'nova' }; desenhar(); const i = raiz.querySelector('#db-bu-nome'); if (i) i.focus(); return; }
      if (a === 'fechar') { formMb = null; return desenhar(); }
      if (a === 'criar') {
        const nome = ((raiz.querySelector('#db-bu-nome') || {}).value || '').trim() || tx('mbPadrao')(res && res.classe ? (CLASSES_PT[res.classe] && window.L !== 'en' ? CLASSES_PT[res.classe] : res.classe) : 'Build');
        // build nova começa ZERADA: sem a classe, os cálculos, o código, os itens, a árvore e o Atlas da build anterior;
        // abre em Editar (a árvore, a classe e o Atlas já ficam liberados para mexer)
        const r = await window.imp.dropBuilds('criar', { nome, classe: '', ascendencia: '' });
        if (r && r.lista) {
          minhas = r.lista; formMb = null; DQB.editando = false;
          res = null; codigo = ''; ultimoCodigo = ''; nomeBuild = ''; arvB = null; arvPedida = false; slotColar = null; joiasMudaram = false; aba = 'build'; semBuild = false;
          // o Editar liga NA HORA (antes esperava o motor do PoB abrir, e a árvore ficava travada nesse tempo)
          DQB.editando = true; await DQB.recarregar(); msg = tx('bNovaDica'); msgErro = false; desenhar();
          const rv = await pedir('vazia'); if (rv && !rv.erro && !rv.saida) res = null;
          if (DQB.ativa() && DQB.ativa().id === r.id) { DQB.editando = true; msg = tx('bNovaDica'); msgErro = false; }
        }
        return desenhar();
      }
      if (a === 'editar' && b) { DQB.editando = true; msg = tx('bEditarDica'); msgErro = false; return avisarTelas(); }
      if (a === 'cancelar' && b) { DQB.editando = false; nomeBuild = ''; joiasMudaram = false; await abrirMinha(b.id, true); msg = tx('bCancelado'); msgErro = false; return desenhar(); }
      if (a === 'salvarTudo' && b) { const nn = ((raiz.querySelector('#db-mb-nome') || {}).value || '').trim(); if (nn && nn !== b.nome) { const rn = await window.imp.dropBuilds('renomear', { id: b.id, nome: nn }); if (rn && rn.lista) { minhas = rn.lista; b.nome = nn; } } nomeBuild = ''; await salvarMinha(true);
        // joias postas nos encaixes da árvore: a parte "equip" da build guarda cada uma com o nó do encaixe
        if (joiasMudaram && res) { joiasMudaram = false; const at = await window.imp.dropBuilds('ler', { id: b.id }), v = (at && !at.erro && at.equip) || { itens: {}, joias: [], gemas: [] }; await window.imp.dropBuilds('salvarParte', { id: b.id, parte: 'equip', dados: { ...v, joias: (res.joias || []).map(j => ({ ...j, rar: String(j.raridade || '').toLowerCase() })) }, de: at && at.equipDe === 'craft' ? 'craft' : 'codigo' }); } for (const k of Object.keys(DQB.partes)) await window.imp.dropBuilds('salvarParte', { id: b.id, parte: k, dados: DQB.partes[k].estado() }); DQB.editando = false; await carregarMinhas(); await DQB.recarregar(); msg = tx('bSalvoTudo')(b.nome); msgErro = false; return desenhar(); }
      if (a === 'deletar' && b) { formMb = { tipo: 'deletar' }; return desenhar(); }
      if (a === 'apagar' && formMb && formMb.id && (!b || formMb.id !== b.id)) { const o = minhas.find(x => x.id === formMb.id); formMb = null; minhas = await window.imp.dropBuilds('apagar', { id: o ? o.id : '' }); msg = o ? tx('mbDeletada')(o.nome) : ''; msgErro = false; return desenhar(); }   // outra build da lista: a aberta continua
      if (a === 'apagar' && b) { formMb = null; DQB.editando = false; minhas = await window.imp.dropBuilds('apagar', { id: b.id }); semBuild = true; res = null; codigo = ''; nomeBuild = ''; arvB = null; arvPedida = false; slotColar = null; aba = 'build'; await window.imp.builder('vazia').catch(() => {}); await DQB.recarregar(); msg = tx('mbDeletada')(b.nome); msgErro = false; return desenhar(); }
      if (a === 'trocarSalvar' && formMb) { const para = formMb.para; if (res) await salvarMinha(true); await DQB.salvarParte(DQB.sujoLista()); return abrirMinha(para, true); }
      if (a === 'trocarDescartar' && formMb) return abrirMinha(formMb.para, true);
      return;
    }
    if ((e = q('[data-mb-apagar]'))) { ev.stopPropagation(); formMb = { tipo: 'deletar', id: e.dataset.mbApagar }; return desenhar(); }
    if ((e = q('[data-mb-apagar-velho]'))) { const b = minhas.find(x => x.id === e.dataset.mbApagar); if (b && confirm(tx('mbConfirma')(b.nome))) {
      minhas = await window.imp.dropBuilds('apagar', { id: b.id });
      // a build aberta foi deletada: a tela zera (sem cálculos, equipamento, gemas e árvore) e o motor fica vazio
      if (!minhas.some(x => x.ativa)) { semBuild = true; res = null; codigo = ''; nomeBuild = ''; arvB = null; arvPedida = false; slotColar = null; aba = 'build'; await window.imp.builder('vazia').catch(() => {}); msg = tx('mbDeletada')(b.nome); msgErro = false; }
      desenhar();
    } return; }
    if ((e = q('[data-mb-nova]'))) { minhas = await window.imp.dropBuilds('nova'); codigo = ''; nomeBuild = ''; await pedir('vazia'); msg = tx('mbNovaDica'); msgErro = false; return desenhar(); }
    if ((e = q('[data-mb-salvar]'))) return salvarMinha();
    if ((e = q('[data-mb]'))) return abrirMinha(e.dataset.mb);   // sempre abre (a marcada também: o motor pode ter começado vazio)
    if ((e = q('[data-principal]'))) return pedir('principal', { grupo: +e.dataset.principal });
    // clicar em qualquer lugar da linha da habilidade: ela vira a principal e os Cálculos mostram o DPS dela
    if ((e = q('.db-hab li[data-grupo]')) && !e.classList.contains('on')) { const dps = raiz.querySelector('.db-dps'); if (dps) dps.scrollIntoView({ block: 'start', behavior: 'smooth' }); return pedir('principal', { grupo: +e.dataset.grupo }); }
  }
  async function mudancas(ev) {
    const t = ev.target;
    // outra classe: começa uma build NOVA e limpa daquela classe (nada da build importada fica: itens, gemas, árvore)
    if (t.id === 'db-classe') { if (!t.value) return; window.imp.dropBuilds('nova').then(l => { if (Array.isArray(l)) minhas = l; }); codigo = ''; return pedir('novaClasse', { classe: t.value }); }
    if (t.id === 'db-at-escolha') {
      if (!DQB.podeEditar()) { t.value = atlasSel ? atlasSel.id : ''; return; }
      const a = atlasL.lista.find(x => x.id === t.value); atlasSel = a ? { id: a.id, nome: a.nome } : null; abrirEstrategia(a ? a.id : '');
      const st = raiz.querySelector('.db-at-salvar'); if (st) { const tmp = document.createElement('div'); tmp.innerHTML = htmlAtlasAba(); st.replaceWith(tmp.querySelector('.db-at-salvar')); } window.atualizarSeloBuilder(); return;
    }
    if (t.id === 'db-asc') return pedir('classe', { classe: (res || {}).classe, ascendencia: t.value || undefined });
    if (t.id === 'db-nivel') return pedir('nivel', { nivel: Math.max(1, Math.min(100, +t.value || 1)) });
  }
  // o painel chama a cada estado novo: só o cartão do motor muda (andamento do download e do teste)
  window.atualizarBuilder = e => {
    if (!raiz || !raiz.isConnected || !e) return;
    const antes = est; est = e;
    const virou = antes && ((antes.baixando != null || antes.testando) && e.baixando == null && !e.testando);
    if (virou) return preparar();
    const c = raiz.querySelector('#db-motor-c'); if (c) { c.innerHTML = htmlMotor(); linksPob(c); }
  };
  window.montarBuilder = async el => {
    raiz = document.createElement('section'); raiz.id = 'builder'; raiz.className = 'builder'; raiz.dataset.l = window.L;
    el.innerHTML = ''; el.appendChild(raiz);
    raiz.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('.db-itens li[data-item], .db-joias:not(.faixa) li[data-item], .db-calc .db-joias li[data-item]') && !ev.target.closest('[data-tirar]')) fixarDica(ev); });
    raiz.addEventListener('click', cliques); raiz.addEventListener('change', mudancas); raiz.addEventListener('input', ev => { if (ev.target.id === 'db-mb-nome') nomeBuild = ev.target.value; if (ev.target.id === 'db-codigo') { codigo = ev.target.value; clearTimeout(tCodigo); tCodigo = setTimeout(() => importarCodigo(codigo, false), 500); } });
    raiz.addEventListener('mousemove', moverDica); raiz.addEventListener('mouseleave', () => { dicaEl.hidden = true; });
    if (!dicaEl.isConnected) document.body.appendChild(dicaEl);
    carregarIcones();
    if (!dlgEl.isConnected) document.body.appendChild(dlgEl);
    desenhar(); await preparar();
  };
})();
