// Nome de uma tecla apertada no formato dos atalhos do app ("Ctrl+Shift+E", "Ctrl+Enter", "F5", "Ctrl+Up").
// Um só jeito de ler a tecla para quem GRAVA o atalho (Ajustes → Mapeamentos) e para quem RESPONDE a ele (a janelinha
// do Price check): letras e números pela posição no teclado (ev.code), então Shift+1 é "Shift+1" e não "!", e o
// teclado ABNT ou US dá o mesmo nome. Roda nas telas e nos testes (scripts/check.js).
(function (raiz) {
  const NOME = { ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right', ' ': 'Space', '+': 'Plus' };
  const MODS = ['Control', 'Shift', 'Alt', 'Meta', 'AltGraph'];
  // só a tecla (sem Ctrl/Alt/Shift); null se for só um modificador
  function tecla(ev) {
    if (MODS.includes(ev.key)) return null;
    const code = ev.code || '';
    if (NOME[ev.key]) return NOME[ev.key];
    if (/^F\d{1,2}$/.test(ev.key)) return ev.key;
    if (code.startsWith('Key')) return code.slice(3);
    if (code.startsWith('Digit')) return code.slice(5);
    if (code === 'Space') return 'Space';
    return ev.key && ev.key.length === 1 ? ev.key.toUpperCase() : ev.key;
  }
  // a combinação inteira, na ordem Ctrl, Alt, Shift (a mesma que o app grava)
  function combo(ev) {
    const k = tecla(ev); if (!k) return null;
    return [ev.ctrlKey && 'Ctrl', ev.altKey && 'Alt', ev.shiftKey && 'Shift', k].filter(Boolean).join('+');
  }
  const api = { tecla, combo };
  if (typeof module === 'object' && module.exports) module.exports = api; else raiz.Teclas = api;
})(typeof window !== 'undefined' ? window : globalThis);
