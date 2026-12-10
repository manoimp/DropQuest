// Leitura (só leitura) dos arquivos do Path of Exile 2 instalado: o índice dos pacotes (Bundles2/_.index.bin), os
// pacotes compactados (Oodle) e a lista de caminhos. Nada no jogo é alterado: o app só abre os arquivos para ler.
// Formato documentado pela comunidade (poe-dat-viewer / LibBundle). Descompactação: ooz-wasm.
import fs from 'node:fs';
import path from 'node:path';
import { decompress } from 'ooz-wasm';

// pacote: cabeçalho + blocos de até "granularidade" bytes, cada um compactado
export function abrirPacote(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const tamanho = Number(dv.getBigUint64(4 * 3 + 8, true));           // uncompressed_size (u64)
  const blocos = dv.getUint32(4 * 3 + 8 + 16, true);
  const gran = dv.getUint32(4 * 3 + 8 + 20, true);
  const ini = 4 * 3 + 8 + 24 + 16;                                     // depois de 4 u32 desconhecidos
  const tams = []; for (let i = 0; i < blocos; i++) tams.push(dv.getUint32(ini + i * 4, true));
  const saida = new Uint8Array(tamanho); let p = ini + blocos * 4, o = 0;
  for (let i = 0; i < blocos; i++) {
    const cru = Math.min(gran, tamanho - o);
    saida.set(decompress(buf.subarray(p, p + tams[i]), cru), o); p += tams[i]; o += cru;
  }
  return saida;
}

// índice: pacotes, arquivos (hash → pacote/posição/tamanho) e os caminhos
export function abrirIndice(pastaJogo) {
  const pasta = path.join(pastaJogo, 'Bundles2');
  const idx = abrirPacote(fs.readFileSync(path.join(pasta, '_.index.bin')));
  const dv = new DataView(idx.buffer, idx.byteOffset, idx.byteLength), dec = new TextDecoder();
  let p = 0; const u32 = () => { const v = dv.getUint32(p, true); p += 4; return v; }, u64 = () => { const v = dv.getBigUint64(p, true); p += 8; return v; };
  const pacotes = []; for (let i = u32(); i > 0; i--) { const n = u32(); pacotes.push(dec.decode(idx.subarray(p, p + n))); p += n; u32(); }
  const arquivos = new Map(); for (let i = u32(); i > 0; i--) { const h = u64(); arquivos.set(h, { pacote: u32(), pos: u32(), tam: u32() }); }
  const pastas = []; for (let i = u32(); i > 0; i--) { u64(); pastas.push({ pos: u32(), tam: u32() }); u32(); }
  const rep = abrirPacote(idx.subarray(p));
  // caminhos: cada pasta guarda pedaços; "0" alterna entre montar a base e gerar os caminhos completos
  const caminhos = [];
  for (const d of pastas) {
    let base = false, tmp = [], q = d.pos; const fim = d.pos + d.tam, rv = new DataView(rep.buffer, rep.byteOffset, rep.byteLength);
    while (q < fim) {
      let n = rv.getUint32(q, true); q += 4;
      if (n === 0) { base = !base; if (base) tmp = []; continue; }
      n -= 1; let z = q; while (rep[z] !== 0) z++;
      let s = dec.decode(rep.subarray(q, z)); q = z + 1;
      if (n < tmp.length) s = tmp[n] + s;
      if (base) tmp.push(s); else caminhos.push(s);
    }
  }
  return { pasta, pacotes, arquivos, caminhos, cache: new Map() };
}

// hash do caminho (MurmurHash64A, semente 0x1337b33f, caminho em minúsculas), como o jogo faz desde 2023
export function hashCaminho(c) {
  const dados = Buffer.from(c.toLowerCase(), 'utf8'), m = 0xc6a4a7935bd1e995n, r = 47n, M = (1n << 64n) - 1n;
  let h = (0x1337b33fn ^ (BigInt(dados.length) * m)) & M;
  const n8 = dados.length >> 3;
  for (let i = 0; i < n8; i++) {
    let k = dados.readBigUInt64LE(i * 8); k = (k * m) & M; k ^= k >> r; k = (k * m) & M; h ^= k; h = (h * m) & M;
  }
  const resto = dados.length & 7;
  if (resto) { let t = 0n; for (let i = resto - 1; i >= 0; i--) t = (t << 8n) | BigInt(dados[n8 * 8 + i]); h ^= t; h = (h * m) & M; }
  h ^= h >> r; h = (h * m) & M; h ^= h >> r;
  return h;
}

// um arquivo do jogo pelo caminho (os pacotes abertos ficam guardados enquanto o índice estiver aberto)
export function lerArquivo(ix, caminho) {
  const a = ix.arquivos.get(hashCaminho(caminho)); if (!a) return null;
  let pac = ix.cache.get(a.pacote);
  if (!pac) { pac = abrirPacote(fs.readFileSync(path.join(ix.pasta, ix.pacotes[a.pacote] + '.bundle.bin'))); ix.cache.set(a.pacote, pac); if (ix.cache.size > 6) ix.cache.delete(ix.cache.keys().next().value); }
  return pac.subarray(a.pos, a.pos + a.tam);
}
