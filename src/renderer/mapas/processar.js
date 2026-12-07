// Processador do mapa: recebe o cartão do POE2WAY, recorta só o desenho da área, acha os marcadores
// (marco azul, porta laranja da saída e X da entrada), apaga, passa o mapa para os tons do canal
// e desenha os ícones próprios por cima. Roda numa janela escondida do app (canvas).
(function () {
  const ESCALA = 2;           // sai em 2x para os ícones ficarem nítidos no HUD
  const ICONE = 26;           // tamanho do ícone em pixels do mapa original

  function hsv(r, g, b) {
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    let h = 0;
    if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60; if (h < 0) h += 360;
    return [h, mx ? d / mx : 0, mx / 255];
  }

  // moldura do mapa no cartão: a linha fina (42,31,16) em x=24; maior trecho vertical dela
  function acharMoldura(px, W, H) {
    const borda = (x, y) => { const i = (y * W + x) * 4; return Math.abs(px[i] - 42) < 10 && Math.abs(px[i + 1] - 31) < 10 && Math.abs(px[i + 2] - 16) < 10; };
    let melhor = [0, 0], ini = -1;
    for (let y = 0; y <= H; y++) {
      if (y < H && borda(24, y)) { if (ini < 0) ini = y; }
      else if (ini >= 0) { if (y - ini > melhor[1] - melhor[0]) melhor = [ini, y]; ini = -1; }
    }
    if (melhor[1] - melhor[0] < 120) return null;
    let dir = W - 1; const ym = (melhor[0] + melhor[1]) >> 1;
    while (dir > W / 2 && !borda(dir, ym)) dir--;
    const m = 2; // fica dentro da borda; as cantoneiras do cartão são apagadas depois
    return { x: 24 + m, y: melhor[0] + m, w: dir - 24 - 2 * m, h: melhor[1] - melhor[0] - 2 * m };
  }
  // grupos de pixels marcados (8 vizinhos), com junção por distância
  function grupos(mask, W, H, juntar) {
    const vis = new Uint8Array(W * H), lista = [];
    for (let i = 0; i < W * H; i++) {
      if (!mask[i] || vis[i]) continue;
      const fila = [i]; vis[i] = 1; const g = { n: 0, x0: W, y0: H, x1: 0, y1: 0, pts: [] };
      while (fila.length) {
        const k = fila.pop(), x = k % W, y = (k / W) | 0;
        g.n++; g.pts.push(k);
        if (x < g.x0) g.x0 = x; if (x > g.x1) g.x1 = x; if (y < g.y0) g.y0 = y; if (y > g.y1) g.y1 = y;
        for (let dy = -juntar; dy <= juntar; dy++) for (let dx = -juntar; dx <= juntar; dx++) {
          const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const j = ny * W + nx; if (mask[j] && !vis[j]) { vis[j] = 1; fila.push(j); }
        }
      }
      g.w = g.x1 - g.x0 + 1; g.h = g.y1 - g.y0 + 1; g.cx = (g.x0 + g.x1) / 2; g.cy = (g.y0 + g.y1) / 2;
      lista.push(g);
    }
    return lista;
  }

  // apaga uma área preenchendo de fora para dentro com a média dos vizinhos (camada por camada)
  function apagar(px, W, H, x0, y0, x1, y1) {
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(W - 1, x1); y1 = Math.min(H - 1, y1);
    const buraco = new Uint8Array(W * H);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) buraco[y * W + x] = 1;
    let falta = (x1 - x0 + 1) * (y1 - y0 + 1), voltas = 0;
    while (falta > 0 && voltas++ < 200) {
      const agora = [];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const k = y * W + x; if (!buraco[k]) continue;
        let r = 0, g = 0, b = 0, n = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const j = ny * W + nx; if (buraco[j]) continue;
          r += px[j * 4]; g += px[j * 4 + 1]; b += px[j * 4 + 2]; n++;
        }
        if (n) agora.push([k, r / n, g / n, b / n]);
      }
      for (const [k, r, g, b] of agora) { px[k * 4] = r; px[k * 4 + 1] = g; px[k * 4 + 2] = b; buraco[k] = 0; falta--; }
    }
  }

  async function processarMapa(fonte) {
    await window.iconesProntos;
    const img = new Image(); img.src = fonte; await img.decode();
    const W0 = img.naturalWidth, H0 = img.naturalHeight;
    const c0 = document.createElement('canvas'); c0.width = W0; c0.height = H0;
    const x0 = c0.getContext('2d'); x0.drawImage(img, 0, 0);
    const mold = acharMoldura(x0.getImageData(0, 0, W0, H0).data, W0, H0);
    if (!mold) throw new Error('moldura do mapa não encontrada');
    const { w: W, h: H } = mold;
    const dados = x0.getImageData(mold.x, mold.y, W, H), px = dados.data;
    // apaga as cantoneiras douradas do cartão do POE2WAY (cantos de 24 px)
    for (const [cx, cy] of [[0, 0], [W - 24, 0], [0, H - 24], [W - 24, H - 24]])
      for (let y = cy; y < cy + 24; y++) for (let x = cx; x < cx + 24; x++) { const i = (y * W + x) * 4; const [h, s] = hsv(px[i], px[i + 1], px[i + 2]); if (s > 0.25) { px[i] = 10; px[i + 1] = 8; px[i + 2] = 5; } }

    // máscaras: azul do marco, laranja forte da porta/X e amarelo do brilho do X
    const azul = new Uint8Array(W * H), azulForte = new Uint8Array(W * H), laranja = new Uint8Array(W * H), amarelo = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) {
      const [h, s, v] = hsv(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]);
      if (h >= 185 && h <= 245 && s > 0.16 && v > 0.42) azul[i] = 1; // inclui o brilho azul claro
      if (h >= 205 && h <= 228 && s > 0.65 && v > 0.55) azulForte[i] = 1; // o azul do próprio marco
      if (h >= 8 && h <= 30 && s > 0.75 && v > 0.55) laranja[i] = 1;
      if (h > 30 && h <= 60 && s > 0.4 && v > 0.62) amarelo[i] = 1;
    }
    const marcas = [];
    for (const g of grupos(azul, W, H, 3)) if (g.n > 40 && g.w < 90 && g.h < 80 && g.pts.reduce((n, k) => n + azulForte[k], 0) >= 25) marcas.push({ tipo: 'marco', x: g.cx, y: g.cy, caixa: g });
    const quente = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) quente[i] = laranja[i] | amarelo[i];
    for (const g of grupos(quente, W, H, 2)) {
      if (g.n < 25 || g.w > 60 || g.h > 60 || g.w < 8 || g.h < 10) continue;
      let am = 0, la = 0; for (const k of g.pts) { am += amarelo[k]; la += laranja[k]; }
      if (la < 15) continue;
      const enche = g.n / (g.w * g.h), quadrado = g.w / g.h > 0.7 && g.w / g.h < 1.45;
      if (am / g.n > 0.12 || (quadrado && enche < 0.55)) marcas.push({ tipo: 'entrada', x: g.cx, y: g.cy, caixa: g });
      else if (g.h > g.w * 1.05 && g.h >= 14 && g.h <= 46) marcas.push({ tipo: 'saida', x: g.cx, y: g.cy, caixa: g });
    }
    // os marcadores já são ícones oficiais do jogo: guarda as cores originais deles antes de tingir o mapa
    const original = new Uint8ClampedArray(px);
    const manter = new Uint8Array(W * H);
    for (const m of marcas) { const b = m.caixa, f = 3; for (let y = Math.max(0, b.y0 - f); y <= Math.min(H - 1, b.y1 + f); y++) for (let x = Math.max(0, b.x0 - f); x <= Math.min(W - 1, b.x1 + f); x++) { const i = y * W + x; const [, s, v] = hsv(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]); if (s > 0.22 && v > 0.3) manter[i] = 1; } }

    // tons do canal: claridade do pixel vira uma mistura do Fundo (#0B0807) com o Texto (#E8E3E0)
    const A = [11, 8, 7], B = [232, 227, 224];
    for (let i = 0; i < W * H; i++) {
      if (manter[i]) continue;
      const l = (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) / 255;
      const t = Math.min(1, Math.pow(l, 0.92) * 1.08);
      px[i * 4] = A[0] + (B[0] - A[0]) * t; px[i * 4 + 1] = A[1] + (B[1] - A[1]) * t; px[i * 4 + 2] = A[2] + (B[2] - A[2]) * t;
    }
    const c1 = document.createElement('canvas'); c1.width = W; c1.height = H; c1.getContext('2d').putImageData(dados, 0, 0);
    const c2 = document.createElement('canvas'); c2.width = W * ESCALA; c2.height = H * ESCALA;
    const x2 = c2.getContext('2d'); x2.imageSmoothingQuality = 'high'; x2.drawImage(c1, 0, 0, W * ESCALA, H * ESCALA);
    // por cima, o mesmo ícone oficial em alta resolução (marco = Waypoint, saída = Entrance) para ficar nítido
    for (const m of marcas) {
      const ic = (window.ICONES_JOGO || {})[m.tipo]; if (!ic) continue;
      const L = (m.tipo === 'marco' ? 34 : 28) * ESCALA;
      x2.drawImage(ic, m.x * ESCALA - L / 2, m.y * ESCALA - L / 2, L, L);
    }
    return { png: c2.toDataURL('image/png'), largura: c2.width, altura: c2.height, marcas: marcas.map(m => ({ tipo: m.tipo, x: +(m.x / W).toFixed(4), y: +(m.y / H).toFixed(4) })) };
  }

  window.processarMapa = processarMapa;

  // ---------------- Estilo "só contorno" (aprovado 07/12/2026) ----------------
  // A partir do mapa já processado: fundo e piso transparentes, só a borda da área em vermelho neon (#FF0037)
  // com brilho. Os NOMES escritos no mapa não recebem contorno: o app lê cada um (OCR do Windows, corrigido
  // pela lista de áreas e chefes) e escreve de novo com a fonte do app (Poppins), em preto numa placa branca.
  // Os seletinhos de letra ("a", "C") viram placa branca com a letra preta. Ícones oficiais ficam como estão.

  // grupos de pixels marcados (8 vizinhos): rótulo de cada pixel + caixa e tamanho de cada grupo
  function rotular(mask, W, H) {
    const lab = new Int32Array(W * H), grupos = [{}]; let n = 0;
    const fila = new Int32Array(W * H);
    for (let i = 0; i < W * H; i++) {
      if (!mask[i] || lab[i]) continue;
      n++; let ini = 0, fim = 0; fila[fim++] = i; lab[i] = n;
      const g = { n: 0, x0: W, y0: H, x1: 0, y1: 0 };
      while (ini < fim) {
        const k = fila[ini++], x = k % W, y = (k / W) | 0; g.n++;
        if (x < g.x0) g.x0 = x; if (x > g.x1) g.x1 = x; if (y < g.y0) g.y0 = y; if (y > g.y1) g.y1 = y;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const j = ny * W + nx; if (mask[j] && !lab[j]) { lab[j] = n; fila[fim++] = j; }
        }
      }
      g.w = g.x1 - g.x0 + 1; g.h = g.y1 - g.y0 + 1; grupos.push(g);
    }
    return { lab, grupos };
  }
  // soma dos vizinhos numa janela (2rx+1) x (2ry+1)
  function soma(m, W, H, rx, ry) {
    const o = new Uint16Array(W * H), lin = new Uint16Array(W * H);
    for (let y = 0; y < H; y++) { let a = 0; for (let x = -rx; x < W; x++) { if (x + rx < W) a += m[y * W + x + rx]; if (x - rx - 1 >= 0) a -= m[y * W + x - rx - 1]; if (x >= 0) lin[y * W + x] = a; } }
    for (let x = 0; x < W; x++) { let a = 0; for (let y = -ry; y < H; y++) { if (y + ry < H) a += lin[(y + ry) * W + x]; if (y - ry - 1 >= 0) a -= lin[(y - ry - 1) * W + x]; if (y >= 0) o[y * W + x] = a; } }
    return o;
  }
  // preenche os buracos de uma máscara (o que não é alcançado pela borda da imagem)
  function encherBuracos(m, W, H) {
    const fora = new Uint8Array(W * H), fila = [];
    for (let x = 0; x < W; x++) for (const y of [0, H - 1]) { const i = y * W + x; if (!m[i] && !fora[i]) { fora[i] = 1; fila.push(i); } }
    for (let y = 0; y < H; y++) for (const x of [0, W - 1]) { const i = y * W + x; if (!m[i] && !fora[i]) { fora[i] = 1; fila.push(i); } }
    while (fila.length) { const k = fila.pop(), x = k % W, y = (k / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = ny * W + nx; if (!m[j] && !fora[j]) { fora[j] = 1; fila.push(j); } } }
    const o = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) o[i] = fora[i] ? 0 : 1; return o;
  }

  // caixasDadas: posições dos nomes já conhecidas (lista revisada à mão); sem elas, o app procura os nomes sozinho
  async function prepararMapa(fonte, caixasDadas) {
    const img = new Image(); img.src = fonte; await img.decode();
    const W = img.naturalWidth, H = img.naturalHeight, N = W * H;
    const c0 = document.createElement('canvas'); c0.width = W; c0.height = H;
    const x0c = c0.getContext('2d'); x0c.drawImage(img, 0, 0);
    const px = x0c.getImageData(0, 0, W, H).data;
    const L = new Float32Array(N), S = new Float32Array(N), icone = new Uint8Array(N), branco = new Uint8Array(N), cinza = new Uint8Array(N), piso0 = new Uint8Array(N);
    for (let i = 0; i < N; i++) {
      const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      const l = 0.299 * r + 0.587 * g + 0.114 * b, sat = mx ? (mx - mn) / mx : 0;
      L[i] = l; S[i] = sat; piso0[i] = l > 30 ? 1 : 0;
      if (sat > 0.35 && mx > 80) icone[i] = 1;
      if (l > 175 && sat < 0.2) branco[i] = 1;
      if (l > 85 && l < 175 && sat < 0.25) cinza[i] = 1;
    }
    const { lab, grupos } = rotular(branco, W, H);
    // letras: o contorno claro das letras passa de 200 de brilho (a borda do piso nunca passa), então as letras
    // não grudam no piso mesmo quando o nome fica em cima dele. Juntando na horizontal viram nomes.
    const claro = new Uint8Array(N); for (let i = 0; i < N; i++) claro[i] = L[i] > 200 && S[i] < 0.2 ? 1 : 0;
    const rl = rotular(claro, W, H);
    const tamLetra = g => g.n && g.h >= 12 && g.h <= 60 && g.w <= 70 && g.n >= 15;
    const ehLetra = rl.grupos.map(tamLetra), ehLetraB = grupos.map(tamLetra);
    // letra = pedaço do tamanho de uma letra pelos dois jeitos (contorno claro ou branco); o que achar primeiro vale
    const letra = new Uint8Array(N), qual = new Int32Array(N);
    for (let i = 0; i < N; i++) {
      if (rl.lab[i] && ehLetra[rl.lab[i]]) { letra[i] = 1; qual[i] = rl.lab[i]; }
      else if (lab[i] && ehLetraB[lab[i]]) { letra[i] = 1; qual[i] = -lab[i]; }
    }
    const sl = soma(letra, W, H, 10, 2), perto = new Uint8Array(N); for (let i = 0; i < N; i++) perto[i] = sl[i] ? 1 : 0;
    const rp = rotular(perto, W, H);
    const caixas = rp.grupos.map(() => ({ x0: W, y0: H, x1: -1, y1: -1, letras: new Set() }));
    for (let i = 0; i < N; i++) if (letra[i]) { const c = caixas[rp.lab[i]], x = i % W, y = (i / W) | 0; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y; c.letras.add(qual[i]); }
    const coluna = (m, y0, y1, xa, xb) => { for (let y = y0; y <= y1; y++) for (let x = Math.max(0, xa); x < Math.min(W, xb); x++) if (m[y * W + x]) return true; return false; };
    const placas = [];
    for (const c of caixas) {
      if (c.x1 < 0 || c.letras.size < 3) continue;
      let { x0, y0, x1, y1 } = c; x1++; y1++;
      if (x1 - x0 < 1.6 * (y1 - y0)) continue;                       // nome é mais largo que alto
      while (x1 < W - 1 && coluna(claro, y0, y1 - 1, x1, x1 + 6) && !coluna(icone, y0, y1 - 1, x1, x1 + 6)) x1 += 6;
      while (x0 > 0 && coluna(claro, y0, y1 - 1, x0 - 6, x0) && !coluna(icone, y0, y1 - 1, x0 - 6, x0)) x0 -= 6;
      // altura típica das letras deste nome (para escrever do mesmo tamanho)
      const hs = [...c.letras].map(k => (k > 0 ? rl.grupos[k] : grupos[-k]).h).sort((a, b) => a - b);
      placas.push({ x0, y0, x1: Math.min(W, x1), y1, altLetra: hs[Math.floor(hs.length * 0.75)] || (y1 - y0) });
    }
    // pedaços do mesmo nome na mesma linha (o OCR leria duas vezes): vira um só
    for (let i = 0; i < placas.length; i++) for (let j = 0; j < placas.length; j++) {
      const a = placas[i], b = placas[j]; if (i === j || !a || !b) continue;
      const sobreV = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0), h = Math.min(a.y1 - a.y0, b.y1 - b.y0);
      const vao = Math.max(a.x0, b.x0) - Math.min(a.x1, b.x1);
      if (sobreV > 0.5 * h && vao < 1.6 * h) { placas[i] = { x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1), altLetra: Math.max(a.altLetra, b.altLetra) }; placas[j] = null; }
    }
    for (let i = placas.length - 1; i >= 0; i--) if (!placas[i]) placas.splice(i, 1);
    // nomes de duas linhas ("Mausoleum of the / Praetor"): linhas uma embaixo da outra viram uma placa só
    placas.sort((a, b) => a.y0 - b.y0);
    for (let i = 0; i < placas.length; i++) for (let j = i + 1; j < placas.length; j++) {
      const a = placas[i], b = placas[j]; if (!a || !b) continue;
      const h = Math.min(a.y1 - a.y0, b.y1 - b.y0), gap = b.y0 - a.y1;
      const sobre = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
      // a linha de baixo com o próprio ícone na frente (caveira, porta...) é outro nome, não a 2ª linha
      // (um ícone só ocupando as duas linhas, como a porta de "Ogham / Farmlands", é o mesmo nome)
      // ícones na frente das duas linhas: conta quantos blocos de ícone separados há na altura das duas
      const xi0 = Math.max(0, Math.min(a.x0, b.x0) - 45), xi1 = Math.min(a.x0, b.x0) - 2;
      let blocos = 0, dentro = false, vazio = 0;
      for (let y = a.y0; y < b.y1; y++) {
        const tem = coluna(icone, y, y, xi0, xi1);
        if (tem) { if (!dentro) blocos++; dentro = true; vazio = 0; } else if (dentro && ++vazio >= 3) dentro = false;
      }
      const iconeNaFrente = blocos >= 2;
      if (!iconeNaFrente && gap >= -2 && gap < h * 0.9 && sobre > 0.2 * Math.min(a.x1 - a.x0, b.x1 - b.x0)) {
        placas[i] = { x0: Math.min(a.x0, b.x0), y0: a.y0, x1: Math.max(a.x1, b.x1), y1: b.y1, linhas: (a.linhas || 1) + (b.linhas || 1), altLetra: Math.max(a.altLetra, b.altLetra) }; placas[j] = null;
      }
    }
    for (let i = placas.length - 1; i >= 0; i--) if (!placas[i]) placas.splice(i, 1);
    const bloq = new Uint8Array(N);
    const bloquear = (x0, y0, x1, y1, px_, py_) => { for (let y = Math.max(0, y0 - py_); y < Math.min(H, y1 + py_); y++) for (let x = Math.max(0, x0 - px_); x < Math.min(W, x1 + px_); x++) bloq[y * W + x] = 1; };
    if (caixasDadas) { placas.length = 0; for (const c of caixasDadas) placas.push({ x0: c[0], y0: c[1], x1: c[2], y1: c[3] }); }
    for (const p of placas) bloquear(p.x0, p.y0, p.x1, p.y1, 10, 8);
    // seletinhos de letra: quadrado cinza com uma letra branca dentro
    const quadM = new Uint8Array(N); for (let i = 0; i < N; i++) quadM[i] = cinza[i] | branco[i];
    const quad = encherBuracos(quadM, W, H), rq = rotular(quad, W, H), selos = [];
    rq.grupos.forEach((g, k) => {
      if (!k || g.h < 20 || g.h > 60 || g.w / g.h <= 0.75 || g.w / g.h >= 1.4) return;
      let n = 0, nb = 0, nc = 0, ocupado = false;
      for (let y = g.y0; y <= g.y1; y++) for (let x = g.x0; x <= g.x1; x++) { const i = y * W + x; if (bloq[i]) ocupado = true; if (rq.lab[i] !== k) continue; n++; nb += branco[i]; nc += cinza[i]; }
      if (ocupado || n / (g.w * g.h) < 0.84 || nb / n <= 0.06 || nb / n >= 0.45 || nc / n < 0.3) return;
      selos.push({ k, ...g }); bloquear(g.x0, g.y0, g.x1 + 1, g.y1 + 1, 6, 6);
    });
    // contorno do piso (sem os nomes e seletinhos)
    const s1 = soma(piso0, W, H, 2, 2), piso = new Uint8Array(N);
    for (let i = 0; i < N; i++) piso[i] = s1[i] >= 13 ? 1 : 0;
    // neon fino (aprovado): linha de 1 px na borda do piso
    const s2 = soma(piso, W, H, 1, 1), borda = new Uint8Array(N);
    for (let i = 0; i < N; i++) borda[i] = piso[i] && s2[i] < 9 && !bloq[i] ? 1 : 0;
    const cl = document.createElement('canvas'); cl.width = W; cl.height = H;
    const xl = cl.getContext('2d'), dl = xl.createImageData(W, H), q = dl.data;
    for (let i = 0; i < N; i++) if (borda[i]) { q[i * 4] = 255; q[i * 4 + 1] = 0; q[i * 4 + 2] = 55; q[i * 4 + 3] = 255; }
    xl.putImageData(dl, 0, 0);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.filter = 'blur(2.5px)'; x.globalAlpha = 0.5; x.drawImage(cl, 0, 0);   // brilho leve e curto
    x.filter = 'none'; x.globalAlpha = 1; x.drawImage(cl, 0, 0);
    const fim = x.getImageData(0, 0, W, H), f = fim.data;
    for (let i = 0; i < N; i++) {
      if (bloq[i]) { if (!icone[i]) continue; }
      if (icone[i]) { f[i * 4] = px[i * 4]; f[i * 4 + 1] = px[i * 4 + 1]; f[i * 4 + 2] = px[i * 4 + 2]; f[i * 4 + 3] = 255; }
      else if (lab[i] && grupos[lab[i]].n >= 60 && !borda[i]) { f[i * 4] = 242; f[i * 4 + 1] = 242; f[i * 4 + 2] = 242; f[i * 4 + 3] = 255; }   // símbolos brancos
    }
    for (const s of selos) for (let y = s.y0; y <= s.y1; y++) for (let xx = s.x0; xx <= s.x1; xx++) {
      const i = y * W + xx; if (rq.lab[i] !== s.k) continue;
      const preto = L[i] > 175; f[i * 4] = preto ? 5 : 242; f[i * 4 + 1] = preto ? 4 : 242; f[i * 4 + 2] = preto ? 3 : 242; f[i * 4 + 3] = 255;
    }
    x.putImageData(fim, 0, 0);
    // recortes de cada nome para a leitura do Windows (ampliados 3x): letras pretas no branco, original invertido
    // e original em cinza; o app fica com a leitura que bater melhor com a lista de nomes conhecidos
    const ampliar = (cc, fundo) => {
      const big = document.createElement('canvas'); big.width = (cc.width + 40) * 3; big.height = (cc.height + 40) * 3;
      const xb = big.getContext('2d'); xb.fillStyle = fundo; xb.fillRect(0, 0, big.width, big.height);
      xb.imageSmoothingQuality = 'high'; xb.drawImage(cc, 60, 60, cc.width * 3, cc.height * 3); return big.toDataURL('image/png');
    };
    const recortes = (caixasDadas ? [] : placas).map(p => {
      const rx0 = Math.max(0, p.x0 - 8), ry0 = Math.max(0, p.y0 - 5), rw = Math.min(W, p.x1 + 8) - rx0, rh = Math.min(H, p.y1 + 5) - ry0;
      let mn = 255, mx = 0;
      for (let y = 0; y < rh; y++) for (let xx = 0; xx < rw; xx++) { const l = L[(ry0 + y) * W + rx0 + xx]; if (l < mn) mn = l; if (l > mx) mx = l; }
      const versoes = {};
      for (const v of ['preto', 'inv', 'cinza']) {
        const cc = document.createElement('canvas'); cc.width = rw; cc.height = rh;
        const xc = cc.getContext('2d'), d = xc.createImageData(rw, rh), e = d.data;
        for (let y = 0; y < rh; y++) for (let xx = 0; xx < rw; xx++) {
          const i = (ry0 + y) * W + rx0 + xx, o = (y * rw + xx) * 4;
          let g;
          if (v === 'preto') { const dentro = (ry0 + y) >= p.y0 && (ry0 + y) < p.y1 && (rx0 + xx) >= p.x0 && (rx0 + xx) < p.x1; g = dentro && L[i] > 95 && L[i] < 185 && S[i] < 0.3 ? 5 : 242; }
          else { const n = (L[i] - mn) / Math.max(1, mx - mn) * 255; g = v === 'inv' ? 255 - n : n; }
          e[o] = e[o + 1] = e[o + 2] = g; e[o + 3] = 255;
        }
        xc.putImageData(d, 0, 0);
        versoes[v] = ampliar(cc, v === 'cinza' ? '#000' : '#fff');
        if (v === 'preto') {
          // nome não confirmado: fica o desenho original do mapa (só sem o fundo escuro), sem inventar texto
          const co = document.createElement('canvas'); co.width = rw; co.height = rh;
          const xo = co.getContext('2d'), od = xo.createImageData(rw, rh), oe = od.data;
          for (let y = 0; y < rh; y++) for (let xx = 0; xx < rw; xx++) {
            const i = (ry0 + y) * W + rx0 + xx, o = (y * rw + xx) * 4, l = L[i];
            oe[o] = px[i * 4]; oe[o + 1] = px[i * 4 + 1]; oe[o + 2] = px[i * 4 + 2];
            oe[o + 3] = l < 80 ? 0 : l < 110 ? Math.round((l - 80) / 30 * 255) : 255;   // só as letras (o piso cinza some)
          }
          xo.putImageData(od, 0, 0); versoes.pixel = co.toDataURL('image/png');
        }
      }
      return { ocr: versoes, pixel: versoes.pixel, x: rx0, y: ry0 };
    });
    if (caixasDadas) return { base: c.toDataURL('image/png'), placas: [], largura: W, altura: H };
    return { base: c.toDataURL('image/png'), largura: W, altura: H, placas: placas.map((p, k) => ({ ...p, ...recortes[k] })) };
  }

  // escreve os nomes com a Poppins (preto numa placa branca); nome não reconhecido fica como estava no mapa
  let poppins = null;
  async function escreverNomes(baseURL, placas) {
    if (!poppins) { poppins = new FontFace('Poppins', 'url(../../../assets/fontes/Poppins-SemiBold.ttf)', { weight: '600' }); await poppins.load(); document.fonts.add(poppins); }
    const img = new Image(); img.src = baseURL; await img.decode();
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    // um tamanho só por mapa: a altura das letras originais (maiúscula ≈ 0,72 do tamanho da fonte)
    const alts = placas.filter(p => p.partes).map(p => p.altLetra).sort((a, b) => a - b);
    const TAM = Math.max(12, Math.min(40, Math.round((alts.length ? alts[alts.length >> 1] : 18) / 0.74)));
    x.font = `600 ${TAM}px Poppins`; x.textBaseline = 'alphabetic';
    const cap = x.measureText('A').actualBoundingBoxAscent;
    for (const p of placas) {
      if (!p.partes) {                                   // não reconhecido: as letras originais, em preto na placa branca
        const im = new Image(); im.src = p.pixel; await im.decode();
        x.drawImage(im, p.x, p.y); continue;
      }
      const desc = p.partes.map(t => x.measureText(t).actualBoundingBoxDescent);
      const esp = Math.round(TAM * 0.08), alturas = desc.map(d => cap + d);
      const altTxt = alturas.reduce((a, b) => a + b, 0) + esp * (p.partes.length - 1);
      const larg = Math.max(...p.partes.map(t => x.measureText(t).width));
      const P = 7, topo = Math.max(P, Math.min(c.height - altTxt - P, (p.y0 + p.y1) / 2 - altTxt / 2));
      const xt = Math.max(P, Math.min(p.x0, c.width - larg - P - 1));      // nunca passa da borda do mapa
      x.fillStyle = '#F2F2F2'; x.beginPath(); x.roundRect(xt - P, topo - P + 1, larg + 2 * P, altTxt + 2 * P - 1, 4); x.fill();
      x.fillStyle = '#050403'; let y = topo;
      p.partes.forEach((t, k) => { x.fillText(t, xt, y + cap); y += alturas[k] + esp; });
    }
    return c.toDataURL('image/png');
  }
  window.prepararMapa = prepararMapa;
  window.escreverNomes = escreverNomes;
  window.larguraTexto = async (t, px) => { if (!poppins) { poppins = new FontFace('Poppins', 'url(../../../assets/fontes/Poppins-SemiBold.ttf)', { weight: '600' }); await poppins.load(); document.fonts.add(poppins); } const c = document.createElement('canvas').getContext('2d'); c.font = `600 ${px}px Poppins`; return c.measureText(t).width; };
})();
