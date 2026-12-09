// Guia (Jarvimp) · o "cérebro" local: acha a resposta pela pergunta, sem internet.
// Cada intenção de data/guia.json tem palavras-chave (PT e EN, frases ou palavras). A pergunta é normalizada (sem
// acento, minúsculas, sem pontuação) e cada palavra-chave soma pontos: frase inteira presente vale mais, palavra
// igual vale bem, e palavra parecida (erro de digitação ou plural) vale menos. Abaixo do mínimo = "não sei".
(function (raiz) {
  const PARADAS = new Set('o a os as um uma uns umas de do da dos das no na nos nas em e ou que como onde qual quais quando porque por pra para pro com sem eu me meu minha voce vc tem ter ser esta esse essa isso isto ai la aqui e the a an of to in on is are how where what which do does i my me can you it for with'.split(' '));
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9.]+/g, ' ').replace(/\s+/g, ' ').trim();
  const palavras = s => norm(s).split(' ').filter(w => w && !PARADAS.has(w));
  // distância de edição (para erro de digitação), com corte: acima de `max` já desiste
  function dist(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let ant = Array.from({ length: b.length + 1 }, (_, i) => i), ant2 = ant;
    for (let i = 1; i <= a.length; i++) {
      const cur = [i]; let menor = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(ant[j] + 1, cur[j - 1] + 1, ant[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], ant2[j - 2] + 1);   // letras trocadas
        if (cur[j] < menor) menor = cur[j];
      }
      if (menor > max) return max + 1;
      ant2 = ant; ant = cur;
    }
    return ant[b.length];
  }
  const tolerancia = w => w.length >= 8 ? 2 : w.length >= 4 ? 1 : 0;
  // a pergunta casa com a palavra-chave? 3 = igual · 2 = começa igual (plural, "craftar"/"crafting") · 1 = parecida
  function casa(w, k) {
    if (w === k) return 3;
    if (w === k + 's' || k === w + 's' || w === k + 'es') return 2;   // plural
    if (k.length >= 4 && w.length >= 4 && (w.startsWith(k.slice(0, Math.max(4, k.length - 2))) || k.startsWith(w.slice(0, Math.max(4, w.length - 2))))) return 2;
    const t = Math.min(tolerancia(w), tolerancia(k));
    return t && dist(w, k, t) <= t ? 1 : 0;
  }
  function criar(base) {
    const ints = (base.intencoes || []).map(it => ({ ...it, chaves: (it.k || []).map(k => ({ frase: norm(k), ps: palavras(k) })).filter(x => x.ps.length) }));
    // pontua cada intenção; telaAtual dá um empurrãozinho nas intenções da tela em que a pessoa está
    function buscar(pergunta, telaAtual) {
      const texto = ' ' + norm(pergunta) + ' ', ws = palavras(pergunta);
      if (!ws.length) return { melhor: null, sugestoes: [] };
      const notas = ints.map(it => {
        let nota = 0; const usadas = new Set();
        for (const c of it.chaves) {
          if (c.ps.length > 1) {   // frase: todas as palavras aparecem (exatas ou quase)
            if (texto.includes(' ' + c.frase + ' ')) { nota += 3 * c.ps.length; c.ps.forEach(p => usadas.add(p)); continue; }
            const ms = c.ps.map(p => Math.max(0, ...ws.map(w => casa(w, p))));
            if (ms.every(m => m >= 2)) { nota += 2 * c.ps.length; c.ps.forEach(p => usadas.add(p)); }
            else if (ms.every(m => m >= 1)) { nota += 1.2 * c.ps.length; c.ps.forEach(p => usadas.add(p)); }
            continue;
          }
          const p = c.ps[0]; if (usadas.has(p)) continue;
          const m = Math.max(0, ...ws.map(w => casa(w, p)));
          if (m) { nota += m === 3 ? 2.2 : m === 2 ? 1.6 : 1.3; usadas.add(p); }
        }
        if (nota && telaAtual && it.tela === telaAtual) nota += 0.4;
        return { it, nota };
      }).filter(x => x.nota > 0).sort((a, b) => b.nota - a.nota);
      const top = notas[0];
      // precisa de um mínimo e de alguma folga sobre a segunda (senão vira "você quis dizer…")
      const folga = !notas[1] || top.nota - notas[1].nota >= 0.6;
      const firme = top && ((top.nota >= 2 && (folga || top.nota >= 5)) || (top.nota >= 1.3 && folga));
      return { melhor: firme ? top.it : null, nota: top ? top.nota : 0, sugestoes: notas.slice(firme ? 1 : 0, firme ? 3 : 4).map(x => x.it) };
    }
    const sugestoesDaTela = (tela, L) => ints.filter(it => it.tela === tela).flatMap(it => (L === 'en' ? it.se : it.s) || []).slice(0, 3);
    return { buscar, sugestoesDaTela, intencoes: ints, porId: id => ints.find(i => i.id === id) };
  }
  const api = { criar, norm, casa };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.GuiaBusca = api;
})(typeof window !== 'undefined' ? window : globalThis);
