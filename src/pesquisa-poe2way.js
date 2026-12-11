// Pesquisa do "Pergunte ao Jarvimp" (o que é X?): só o POE2WAY, a mesma fonte do banco de dados e da tradução.
//  1) o item no catálogo do app (Atualizar Banco de Dados, ou o que vem com o app): nome em PT-BR ou inglês, a
//     descrição ou os modificadores no idioma do app, e o link da ficha no POE2WAY;
//  2) senão, o termo do jogo (Poison, Bleeding, Stun…) na página de palavras-chave do POE2WAY.
// Resultados guardados por 1 h. Sem internet, o item do catálogo continua aparecendo.
const P2W = 'https://www.poe2way.com/db/';
const slug = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const norm = s => slug(s).replace(/-/g, ' ');
const ent = s => String(s).replace(/&quot;/g, '"').replace(/&#0?39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const frases = (t, n = 3) => { const s = String(t || '').replace(/\s+/g, ' ').trim(); return ((s.match(/[^.!?]+[.!?]+/g) || [s]).slice(0, n).map(x => x.trim()).join(' ') || s).slice(0, 600); };

// o item do catálogo que mais combina com a pergunta (nome igual > começa com > contém)
function acharNoCatalogo(cat, q) {
  const alvo = norm(q); if (alvo.length < 2) return null;
  let melhor = null;
  for (const [k, lista] of Object.entries((cat && cat.categorias) || {})) for (const x of lista || []) {
    if (!x || !x.nome || !x.nome.en) continue;
    const nomes = [norm(x.nome.en), norm(x.nome.pt)];
    const nota = nomes.includes(alvo) ? 3 : nomes.some(n => n.startsWith(alvo + ' ')) ? 2 : alvo.length >= 4 && nomes.some(n => n.includes(alvo)) ? 1 : 0;
    if (nota && (!melhor || nota > melhor.nota || (nota === melhor.nota && x.nome.en.length < melhor.x.nome.en.length))) melhor = { nota, k, x };
  }
  return melhor;
}
function respostaDoItem({ k, x }, L) {
  const en = L === 'en';
  const txtL = o => (o ? (en ? o.en : o.pt || o.en) : '');
  let texto = txtL(x.desc), pt = !en && !!(x.desc && x.desc.pt && x.desc.pt !== x.desc.en);
  const linhas = x.linhas ? (en ? x.linhas.en : (x.linhas.pt && x.linhas.pt.length ? x.linhas.pt : x.linhas.en)) || [] : [];
  if (!texto && linhas.length) { texto = linhas.join(' · '); pt = !en && !!(x.linhas.pt && x.linhas.pt.length); }
  if (k === 'unicos' && x.base) texto = (en ? 'Unique ' + x.base.en : 'Único · ' + (x.base.pt || x.base.en)) + (texto ? ' — ' + texto : '');
  const link = P2W + (k === 'unicos' ? 'unique/' : 'item/') + slug(x.nome.en) + '/' + (en ? 'en' : 'pt-BR');
  return { titulo: en ? x.nome.en : x.nome.pt || x.nome.en, texto: frases(texto, 4), pt, link };
}
// página de palavra-chave: o título (h1) e a definição (o parágrafo logo abaixo, sem as dicas de cada palavra)
function lerTermo(html) {
  const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html);
  const p = /<p class="[^"]*whitespace-pre-line[^"]*">([\s\S]*?)<\/p>/.exec(html);
  if (!h1 || !p) return null;
  const def = ent(p[1].replace(/<span role="tooltip"[^>]*><b[^>]*>[\s\S]*?<\/b><span[^>]*>[\s\S]*?<\/span><\/span>/g, '').replace(/<[^>]+>/g, ''));
  const titulo = ent(h1[1].replace(/<[^>]+>/g, '')).trim();
  return titulo && def.trim() ? { titulo, texto: frases(def) } : null;
}
// termoEn(q): o termo em inglês de uma palavra em PT-BR (veneno → Poison), pelas tags das gemas
function criarPesquisa({ catalogo, pegarTexto, termoEn = () => '' }) {
  const cache = new Map();
  return async function pesquisar(q, L) {
    q = String(q || '').trim().slice(0, 120); if (!q) return null;
    const k = L + ':' + q.toLowerCase(), c = cache.get(k); if (c && Date.now() - c.t < 3600e3) return c.v;
    let v = null;
    const item = acharNoCatalogo(catalogo(), q);
    if (item && item.nota >= 3) v = respostaDoItem(item, L);   // nome exato: o item; parecido: antes tenta o termo
    if (!v) {
      const lg = L === 'en' ? 'en' : 'pt-BR';
      const cands = [slug(termoEn(q)), slug(q)].filter(Boolean).flatMap(s => [s, s.replace(/s$/, ''), s + 's']);
      for (const cand of [...new Set(cands)].filter(Boolean)) {
        const html = await pegarTexto(P2W + 'keyword/' + cand + '/' + lg).catch(() => '');
        const t = html && lerTermo(html);
        if (t) { v = { ...t, pt: false, link: P2W + 'keyword/' + cand + '/' + lg }; break; }
      }
    }
    if (!v && item) v = respostaDoItem(item, L);
    cache.set(k, { t: Date.now(), v });
    return v;
  };
}
module.exports = { criarPesquisa, acharNoCatalogo, respostaDoItem, lerTermo };
