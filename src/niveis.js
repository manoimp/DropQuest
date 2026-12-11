// Níveis do jogador (Iniciante, Intermediário, Avançado): o que cada um vê no painel.
// Uma tabela só decide o que aparece; as telas não mudam e nada é apagado. Trocar de nível não mexe em build,
// cronômetro, estratégia nem progresso. Quem já usava o app (sem "nivel" no config.json) continua no Avançado,
// que é o app completo como sempre foi. O jogador também pode destrancar uma tela só, sem trocar de nível.
// Puro (sem Electron): roda no processo principal, no painel e nos testes (scripts/check.js).
(function (raiz) {
  const NIVEIS = ['iniciante', 'intermediario', 'avancado'];
  const PADRAO = 'avancado';
  // tela → níveis que veem a tela sem precisar destrancar. Tela fora da tabela (ajustes, apoio, glossário) é de todos.
  const TELAS = {
    campanha: NIVEIS,
    builds: NIVEIS,
    mapas: ['intermediario', 'avancado'],
    craft: ['intermediario', 'avancado'],
    mecanicas: ['intermediario', 'avancado'],
    economia: ['intermediario', 'avancado'],
    builder: ['avancado'],
    inicio: ['iniciante'],
    farm: ['intermediario'],
    receitas: NIVEIS,   // Básico > Intermediário > Avançado: uma faixa para cada nível
    duvidas: ['iniciante', 'intermediario']
  };
  // telas feitas para um nível: nos níveis de cima elas nem aparecem no menu (não ficam com cadeado)
  const OCULTAS = { inicio: ['intermediario', 'avancado'], farm: ['iniciante', 'avancado'], duvidas: ['avancado'] };
  // tela inicial de cada nível (quando o app abre)
  const INICIAL = { iniciante: 'inicio', intermediario: 'farm' };
  // telas que qualquer nível vê sempre (o app inteiro depende delas)
  const SEMPRE = ['ajustes', 'apoio', 'glossario', 'parceiros'];
  const normalizar = n => NIVEIS.includes(n) ? n : PADRAO;
  // a partir de qual nível a tela aparece sozinha (para o aviso "essa tela é do modo X")
  const nivelDaTela = tela => (TELAS[tela] || NIVEIS)[0];
  function podeVer(nivel, tela, liberadas) {
    if (SEMPRE.includes(tela) || !TELAS[tela]) return true;
    if (Array.isArray(liberadas) && liberadas.includes(tela)) return true;
    return TELAS[tela].includes(normalizar(nivel));
  }
  // lista de telas destrancadas à mão: só nomes conhecidos, sem repetir
  const limparLiberadas = l => [...new Set((Array.isArray(l) ? l : []).filter(t => Object.prototype.hasOwnProperty.call(TELAS, t)))];
  // como a tela aparece no menu: 'ver', 'trancada' (com cadeado, dá para liberar) ou 'oculta'
  function mostrar(nivel, tela, liberadas) {
    if (podeVer(nivel, tela, liberadas)) return 'ver';
    return (OCULTAS[tela] || []).includes(normalizar(nivel)) ? 'oculta' : 'trancada';
  }
  const telaInicial = nivel => INICIAL[normalizar(nivel)] || 'campanha';
  const api = { NIVEIS, PADRAO, TELAS, SEMPRE, OCULTAS, normalizar, nivelDaTela, podeVer, mostrar, telaInicial, limparLiberadas };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.Niveis = api;
})(typeof window !== 'undefined' ? window : globalThis);
