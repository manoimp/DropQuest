// Moldes de tradução das linhas de item (EN → PT-BR), usados pelo gerador (Node) e pelas telas (navegador).
// Um molde troca cada número da linha por um espaço numerado: "+(50–100) to all Attributes" e "+75 to all Attributes"
// dão a mesma chave "+# to all attributes"; o texto em português guarda {0}, {1}... no lugar de cada número.
(function (raiz) {
  const TOK = /\{(\d+)(?::[^}]*)?\}|\(\s*[+-]?\d+(?:[.,]\d+)?\s*[–-]\s*[+-]?\d+(?:[.,]\d+)?\s*\)|\d+(?:[.,]\d+)?/g;
  const limpa = t => String(t || '').replace(/\s+/g, ' ').trim();
  const sinal = t => String(t).replace(/\{(\d+):\+[^}]*\}/g, '+{$1}');   // {0:+d} → +{0}
  const chave = t => limpa(sinal(t)).replace(TOK, '#').toLowerCase();
  // en e pt da mesma linha → { chave, pt } (pt com {i} = i-ésimo número da linha em inglês)
  function molde(en, pt) {
    en = limpa(sinal(en)); pt = limpa(sinal(pt)); if (!en || !pt) return null;
    const toks = []; en.replace(TOK, (m, n) => { toks.push(n != null ? { n } : { num: true }); return m; });
    const nums = toks.map((t, i) => t.num ? i : -1).filter(i => i >= 0);
    let k = 0;
    const ptm = pt.replace(TOK, (m, n) => {
      if (n != null) { const i = toks.findIndex(t => t.n === n); return i >= 0 ? `{${i}}` : m; }
      const i = nums[k++]; return i != null ? `{${i}}` : m;
    });
    return { chave: chave(en), pt: ptm };
  }
  // uma linha concreta (do PoB, do jogo) traduzida pelos moldes; sem molde, devolve a linha como veio
  function traduzir(linha, moldes) {
    const t = limpa(linha), p = moldes && moldes[chave(t)]; if (!p) return linha;
    const nums = t.match(TOK) || [];
    return p.replace(/\{(\d+)\}/g, (m, i) => nums[+i] != null ? nums[+i] : m);
  }
  const api = { molde, traduzir, chave };
  if (typeof module === 'object' && module.exports) module.exports = api; else raiz.ItensPt = api;
})(typeof window !== 'undefined' ? window : this);
