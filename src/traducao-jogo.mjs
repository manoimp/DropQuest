// Tradução PT-BR ↔ EN lida dos arquivos do Path of Exile 2 instalado (só leitura): nomes das tabelas do jogo
// (bases, únicos, gemas, passivas, áreas) e os moldes dos modificadores (data/statdescriptions/*.csd).
// Sai no mesmo formato do itens-pt.json que o app já usa. O mapa de colunas das tabelas é o dat-schema da comunidade.
import { abrirIndice, lerArquivo } from './jogo-arquivos.mjs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { molde } = require('./renderer/itens-pt-molde.js');

const LARG = { bool: 1, i16: 2, u16: 2, i32: 4, u32: 4, f32: 4, string: 8, row: 8, foreignrow: 16, enumrow: 4 };
const MAGICO = 0xbbbbbbbbbbbbbbbbn;
// idiomas do jogo: código do app → pasta das tabelas e nome do idioma nos moldes
export const IDIOMAS_JOGO = {
  pt: ['portuguese', 'Portuguese'], es: ['spanish', 'Spanish'], fr: ['french', 'French'], de: ['german', 'German'],
  ru: ['russian', 'Russian'], ja: ['japanese', 'Japanese'], ko: ['korean', 'Korean'], th: ['thai', 'Thai'], 'zh-TW': ['traditional chinese', 'Traditional Chinese']
};
const limpar = s => String(s || '').replace(/\[([^|\]]*\|)?([^\]]*)\]/g, '$2').replace(/\s+/g, ' ').trim();

// tabela .datc64: linhas de largura fixa + seção de dados (textos UTF-16)
function lerTabela(buf, tabela) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength), n = dv.getUint32(0, true);
  let ini = -1; for (let i = 4; i + 8 <= buf.length; i++) if (buf[i] === 0xbb && dv.getBigUint64(i, true) === MAGICO) { ini = i; break; }
  if (ini < 0) throw new Error('tabela sem seção de dados');
  const largLinha = n ? (ini - 4) / n : 0, cols = {}; let o = 0;
  for (const c of tabela.columns) {
    const w = c.array ? 16 : (LARG[c.type] || 0) * (c.interval ? 2 : 1);
    if (c.name) cols[c.name] = { o, c }; o += w;
  }
  if (o > largLinha) throw new Error(`mapa de colunas não confere (${o} > ${largLinha})`);
  const texto = off => {
    const p = ini + Number(off); if (p < ini || p >= buf.length) return '';
    let z = p; while (z + 3 < buf.length && !(buf[z] === 0 && buf[z + 1] === 0 && buf[z + 2] === 0 && buf[z + 3] === 0 && ((z - p) % 2 === 0))) z += 2;
    return Buffer.from(buf.subarray(p, z)).toString('utf16le');
  };
  return { n, ler: (i, nome) => { const k = cols[nome]; if (!k) return ''; return texto(dv.getBigUint64(4 + i * largLinha + k.o, true)); } };
}

// pares EN → PT de uma coluna de texto, linha a linha (a tabela em português tem as mesmas linhas)
function pares(ix, schema, nome, coluna, lang = 'portuguese', pasta = 'data/balance/') {
  const t = schema.tables.find(x => x.name === nome && (x.validFor & 2)); if (!t) return {};
  const arq = nome.toLowerCase() + '.datc64';
  const en = lerArquivo(ix, pasta + arq), pt = lerArquivo(ix, pasta + lang + '/' + arq); if (!en || !pt) return {};
  const A = lerTabela(en, t), B = lerTabela(pt, t), out = {};
  // nome repetido em várias linhas: vale a mais nova que tem tradução de verdade (diferente do inglês)
  for (let i = 0; i < Math.min(A.n, B.n); i++) { const a = limpar(A.ler(i, coluna)), b = limpar(B.ler(i, coluna)); if (a && b && (!(a in out) || (b !== a))) out[a] = b; }
  return out;
}

// moldes: cada "description" tem as variantes em inglês e, mais abaixo, as mesmas variantes em cada idioma
function moldesDe(txt, saidas) {
  for (const bloco of txt.split(/\r?\ndescription\b/).slice(1)) {
    const partes = bloco.split(/\r?\n\s*lang "([^"]+)"/);   // [inglês, idioma, bloco, idioma, bloco...]
    const linhas = s => [...s.matchAll(/^\s*\S.*?"((?:[^"\\]|\\.)*)"/gm)].map(m => m[1]);
    const en = linhas(partes[0]);
    for (const [lg, saida] of Object.entries(saidas)) {
    const i = partes.indexOf(lg); if (i < 0) continue;
    const pt = linhas(partes[i + 1]);
    en.forEach((e, k) => {
      if (!pt[k]) return; const r = molde(limpar(e), limpar(pt[k])); if (!r) return;
      if (!(r.chave in saida)) saida[r.chave] = r.pt;
      // "{0:+d}" vira "+5" ou "-5" no jogo: a versão negativa da linha também entra
      if (r.chave.includes('+#')) { const k2 = r.chave.replace(/\+#/g, '-#'); if (!(k2 in saida)) saida[k2] = r.pt.replace(/\+\{(\d+)\}/g, '-{$1}'); }
    });
    }
  }
}

// devolve um pacote por idioma ({ pt: {...}, es: {...}, ... }), cada um no formato do itens-pt.json
export async function gerarDoJogo({ pastaJogo, schema, idiomas = Object.keys(IDIOMAS_JOGO), aviso = () => {} }) {
  const t0 = Date.now(); aviso({ fase: 'indice' });
  const ix = abrirIndice(pastaJogo);
  aviso({ fase: 'nomes' });
  const out = {};
  for (const cod of idiomas) {
    const [pasta] = IDIOMAS_JOGO[cod]; if (!pasta) continue;
    const P = (t, c) => pares(ix, schema, t, c, pasta);
    const passivas = P('PassiveSkills', 'Name');
    out[cod] = {
      fonte: 'Arquivos do Path of Exile 2 instalado (só leitura) · ' + cod + ' e en', origem: 'jogo', idioma: cod,
      gerado: new Date().toISOString(), bases: { ...P('BaseItemTypes', 'Name'), ...P('ActiveSkills', 'DisplayedName'), ...P('Words', 'Text2') },
      moldes: {}, classes: P('ItemClasses', 'Name'), areas: P('WorldAreas', 'Name'),
      arvores: { passivas: { nomes: passivas }, 'atlas-passives': { nomes: passivas } }, sem: []
    };
  }
  aviso({ fase: 'moldes' });
  const saidas = Object.fromEntries(Object.keys(out).map(c => [IDIOMAS_JOGO[c][1], out[c].moldes]));
  const csds = ix.caminhos.filter(c => /^data\/statdescriptions\/[^/]+\.csd$/.test(c));
  for (const c of csds) { const b = lerArquivo(ix, c); if (!b) continue; moldesDe(Buffer.from(b).toString(b[0] === 0xff && b[1] === 0xfe ? 'utf16le' : 'utf8'), saidas); }
  for (const p of Object.values(out)) { p.tempo = Date.now() - t0; p.arquivosMoldes = csds.length; }
  return out;
}
