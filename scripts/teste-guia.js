// Teste do guia (Jarvimp): perguntas reais → a intenção certa. Uso: node scripts/teste-guia.js
const G = require('../src/renderer/guia-busca'); const base = require('../data/guia.json'); const g = G.criar(base);
const casos = [
  ['como importo minha build do mobalytics', 'importar-build'], ['onde coloco o codigo do pob', 'pob-codigo'], ['cola link do pobb.in onde?', 'pob-codigo'],
  ['como calculo o dps', 'drop-builder'], ['quanto de dano minha build da', 'drop-builder'], ['ver resistencias da build', 'drop-builder'],
  ['onde vejo o tempo dos mapas', 'drop-atlas'], ['media dos mapas', 'drop-atlas'], ['map device', 'drop-atlas'],
  ['como uso o cronometro', 'cronometro'], ['pausar o timer', 'cronometro'], ['quero fazer speedrun', 'speedrun'],
  ['como mostro o hud', 'hud'], ['esconder o overlay', 'hud'], ['mudar posição do hud', 'hud'],
  ['app nao detecta o jogo', 'log'], ['onde fica o client.txt', 'log'], ['esta esperando o jogo e nao muda', 'log'],
  ['como marco a gema que peguei', 'marcar-gema'], ['marcar proxima gema no controle', 'marcar-gema'], ['ctrl f8 faz o que', 'marcar-gema'],
  ['onde vejo as gemas da build', 'gemas-build'], ['quais suportes usar', 'gemas-build'], ['gema lineage', 'gemas-build'],
  ['trocar para endgame', 'fase-build'], ['fase early mid', 'fase-build'],
  ['ver a arvore de passivas', 'arvore-hud'], ['arvore por cima do jogo', 'arvore-hud'], ['quanto de forca a arvore da', 'arvore-hud'], ['passive tree', 'arvore-hud'],
  ['como funciona o crafting', 'crafting'], ['como uso um exalted orb', 'crafting'], ['simulador de craft', 'crafting'], ['craftar um anel', 'crafting'],
  ['trazer item do jogo', 'clonar'], ['ctrl+c no item', 'clonar'], ['clonar item', 'clonar'],
  ['comparar dois itens', 'inventario'], ['apagar item do inventario', 'inventario'], ['swap de arma no inventario', 'inventario'],
  ['como funciona o abismo', 'abismo'], ['ossos do abyss', 'abismo'], ['kurgal', 'abismo'],
  ['dps da arma no craft', 'calc-item'], ['qualidade aumenta defesa?', 'calc-item'],
  ['trocar atalho', 'atalhos'], ['mudar as teclas', 'atalhos'], ['hotkeys', 'atalhos'],
  ['configurar controle de xbox', 'controle'], ['meu dualsense', 'controle'], ['mapear botoes', 'controle'],
  ['mudar para ingles', 'idioma'], ['change language', 'idioma'],
  ['atualizar o app', 'atualizar'], ['tem versao nova?', 'atualizar'],
  ['como doar', 'apoio'], ['pix', 'apoio'],
  ['como funciona o aplicativo', 'dropquest'], ['como funciona o overlay', 'dropquest'], ['o que é o dropquest', 'dropquest'], ['pra que serve esse programa', 'dropquest'], ['como funciona o software', 'dropquest'], ['how does the app work', 'dropquest'],
  ['isso da ban?', 'seguranca'], ['é seguro usar?', 'seguranca'], ['le a memoria do jogo?', 'seguranca'],
  ['conectar chatgpt', 'guia-ia'], ['colocar chave da openai', 'guia-ia'],
  ['como funciona a campanha', 'campanha'], ['proximo passo do ato 2', 'campanha'], ['onde ir agora', 'campanha'],
  ['usar build no hud', 'builds'], ['trocar de build', 'builds'],
  ['levar build do pob para o hud', 'builder-hud'], ['arvore do atlas da build', 'builder-atlas'], ['ver item da build', 'builder-itens'],
  ['improtar bild', 'importar-build'], ['cronometo', 'cronometro'], ['controli', 'controle'], ['crafitng', 'crafting'],
  ['how do i import a build', 'importar-build'], ['how to check gems', 'marcar-gema'], ['where is the passive tree', 'arvore-hud'], ['map timer', 'drop-atlas'],
  ['quanto vale o divino hoje', 'economia'], ['onde vejo os precos das moedas', 'economia'], ['historico de preco', 'economia'],
  ['o que vale farmar agora', 'top5'], ['qual mecanica da mais lucro', 'top5'], ['top 5 mecanicas', 'top5'],
  ['quanto vale esse item', 'price-check'], ['como uso o ctrl+d', 'price-check'], ['price check', 'price-check'],
  ['esse item e melhor que o meu', 'comparar-item'], ['comparar item do chao', 'comparar-item'], ['ctrl+shift+d', 'comparar-item'],
  ['waystone', 'waystones'], ['waystones', 'waystones'], ['pedra guia', 'waystones'], ['pedra-guia', 'waystones'], ['pedras guia', 'waystones'], ['pedras-guia', 'waystones'],
  ['Pedra-guia', 'waystones'], ['o que e uma pedra guia', 'waystones'], ['como rolar as pedras-guia', 'waystones'], ['what is a waystone', 'waystones'], ['tempo do mapa', 'drop-atlas'],
  ['o que e regex', 'regex'], ['onde colo o regex', 'regex'], ['regex das waystones', 'regex'],
  ['como funcionam as tabuas', 'tabuas'], ['tabua nas torres', 'tabuas'],
  ['onde fica a genesis tree', 'genesis'], ['codigo dqg1', 'genesis'],
  ['quem sao os mestres do atlas', 'mestres'], ['doryani', 'mestres'],
  ['o que eu faco agora', 'meu-passo'], ['tenho uma duvida', 'tenho-duvida'], ['menu de duvidas', 'tenho-duvida'],
  ['como comeco a farmar', 'meu-farm'], ['minha estrategia ativa', 'meu-farm'],
  ['tem receita de craft', 'receitas'], ['receitas de craft', 'receitas'],
  ['terminei a campanha e agora', 'fim-de-jogo'], ['como começar no endgame', 'fim-de-jogo'], ['I finished the campaign, now what?', 'fim-de-jogo'],
  ['qual o melhor jogo do mundo', null], ['bom dia', null], ['quanto custa uma pizza', null]
];
let ok = 0; const erros = [];
for (const [q, esperado] of casos) {
  const r = g.buscar(q), id = r.melhor ? r.melhor.id : null;
  if (id === esperado) ok++; else erros.push(`  "${q}" → ${id} (esperado ${esperado}; sugestões: ${r.sugestoes.map(s => s.id).join(', ')})`);
}
console.log(`guia: ${ok}/${casos.length} perguntas na intenção certa`); if (erros.length) console.log(erros.join('\n'));
process.exit(erros.length ? 1 : 0);
