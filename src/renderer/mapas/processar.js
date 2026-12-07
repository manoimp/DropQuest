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

  // Estilo "só contorno": a partir do mapa já processado, deixa fundo e piso transparentes e desenha
  // só a borda da área em vermelho neon (#FF0037) com brilho. Ícones oficiais e nomes ficam como estão.
  async function contornarMapa(fonte) {
    const img = new Image(); img.src = fonte; await img.decode();
    const W = img.naturalWidth, H = img.naturalHeight, N = W * H;
    const c0 = document.createElement('canvas'); c0.width = W; c0.height = H;
    const x0 = c0.getContext('2d'); x0.drawImage(img, 0, 0);
    const px = x0.getImageData(0, 0, W, H).data;
    const L = new Float32Array(N), icone = new Uint8Array(N), branco = new Uint8Array(N), piso0 = new Uint8Array(N);
    for (let i = 0; i < N; i++) {
      const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      const l = 0.299 * r + 0.587 * g + 0.114 * b, sat = mx ? (mx - mn) / mx : 0;
      L[i] = l; piso0[i] = l > 30 ? 1 : 0;
      if (sat > 0.35 && mx > 80) icone[i] = 1;
      else if (l > 175 && sat < 0.2) branco[i] = 1;
    }
    // piso sem ruído (maioria 5x5) e borda = piso menos o piso encolhido 2 px
    const soma = (m, raio) => {
      const o = new Uint16Array(N), lin = new Uint16Array(N);
      for (let y = 0; y < H; y++) { let a = 0; for (let x = -raio; x < W; x++) { if (x + raio < W) a += m[y * W + x + raio]; if (x - raio - 1 >= 0) a -= m[y * W + x - raio - 1]; if (x >= 0) lin[y * W + x] = a; } }
      for (let x = 0; x < W; x++) { let a = 0; for (let y = -raio; y < H; y++) { if (y + raio < H) a += lin[(y + raio) * W + x]; if (y - raio - 1 >= 0) a -= lin[(y - raio - 1) * W + x]; if (y >= 0) o[y * W + x] = a; } }
      return o;
    };
    const s1 = soma(piso0, 2), piso = new Uint8Array(N);
    for (let i = 0; i < N; i++) piso[i] = s1[i] >= 13 ? 1 : 0;
    const s2 = soma(piso, 2), borda = new Uint8Array(N);
    for (let i = 0; i < N; i++) borda[i] = piso[i] && s2[i] < 25 ? 1 : 0;
    // nomes e símbolos: só grupos brancos com 60 px ou mais (tira os pontinhos soltos)
    const grande = new Uint8Array(N), vis = new Uint8Array(N);
    for (let i = 0; i < N; i++) {
      if (!branco[i] || vis[i]) continue;
      const fila = [i], grupo = []; vis[i] = 1;
      while (fila.length) { const k = fila.pop(); grupo.push(k); const x = k % W, y = (k / W) | 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = ny * W + nx; if (branco[j] && !vis[j]) { vis[j] = 1; fila.push(j); } } }
      if (grupo.length >= 60) for (const k of grupo) grande[k] = 1;
    }
    // camada da linha
    const cl = document.createElement('canvas'); cl.width = W; cl.height = H;
    const xl = cl.getContext('2d'), dl = xl.createImageData(W, H), q = dl.data;
    for (let i = 0; i < N; i++) if (borda[i]) { q[i * 4] = 255; q[i * 4 + 1] = 0; q[i * 4 + 2] = 55; q[i * 4 + 3] = 255; }
    xl.putImageData(dl, 0, 0);
    // resultado: brilho (linha borrada) + linha + nomes + ícones
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.filter = 'blur(6px)'; x.globalAlpha = 0.9; x.drawImage(cl, 0, 0); x.drawImage(cl, 0, 0);
    x.filter = 'none'; x.globalAlpha = 1; x.drawImage(cl, 0, 0);
    const fim = x.getImageData(0, 0, W, H), f = fim.data;
    for (let i = 0; i < N; i++) {
      if (icone[i]) { f[i * 4] = px[i * 4]; f[i * 4 + 1] = px[i * 4 + 1]; f[i * 4 + 2] = px[i * 4 + 2]; f[i * 4 + 3] = 255; }
      else if (grande[i] && !borda[i]) { f[i * 4] = 242; f[i * 4 + 1] = 242; f[i * 4 + 2] = 242; f[i * 4 + 3] = 255; }
    }
    x.putImageData(fim, 0, 0);
    return { png: c.toDataURL('image/png') };
  }
  window.contornarMapa = contornarMapa;
})();
