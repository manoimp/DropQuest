// Árvore de passivas de cada ato da build importada (lista de passivas que vem no .build do planejador do jogo).
// Desenha a árvore inteira apagada e acende o que a build pega: vermelho = já pego, branco = novo neste ato.
// Anel azul/âmbar = vale só no conjunto de arma 1/2. Roda do mouse aproxima, arrastar move, clique duplo volta.
// Visual no modelo do Solved Exile: o brilho de cada nó é um degradê pintado uma vez e só carimbado (rápido), o caminho
// pego tem um brilho largo embaixo e a linha forte em cima. Na PRIMEIRA leitura de uma árvore (build/ato/código novo), o
// caminho acende a partir do início da classe, ligação por ligação, e o painel do lado entra em cascata (▶ repete).
// Usada nas Builds Importadas e no Drop Builder.
// Dados: data/arvore.json (Path of Building, MIT, + nomes internos do RePoE), pedido uma vez ao app.
(function () {
  const esc = window.esc;
  const T = {
    pt: { pontos: 'pontos', neste: 'neste ato', novos: 'Novos neste ato', raio: 'Raio', nenhumNovo: 'Nada novo: mesma árvore do ato anterior.', pequenas: n => `+ ${n} passiva${n === 1 ? '' : 's'} pequena${n === 1 ? '' : 's'}`,
      notaveis: 'Notáveis da build neste ato', asc: 'Ascendência', semArvore: 'Esta build foi importada antes da árvore existir no app: importe o arquivo de novo para ver a árvore.',
      carregando: 'Carregando a árvore…', legPego: 'pego', legNovo: 'novo neste ato', legArma: n => `Arma ${n === 1 ? 'I' : 'II'}`, todas: 'Todas', atrib: 'Atributos da árvore', forca: 'Força', destreza: 'Destreza', inteligencia: 'Inteligência', livres: n => `+${n} em "qualquer atributo" (a escolha não veio na build)`, dica: 'Roda do mouse aproxima · arraste para mover · clique duplo volta', rever: 'Ver a árvore acender de novo', reverCurto: 'Animar', pedra: 'Pedra angular', notavel: 'Notável', joia: 'Encaixe de joia', fonte: 'Árvore: Path of Building (MIT) · dados do jogo: RePoE' },
    en: { pontos: 'points', neste: 'this act', novos: 'New this act', raio: 'Radius', nenhumNovo: 'Nothing new: same tree as the previous act.', pequenas: n => `+ ${n} small passive${n === 1 ? '' : 's'}`,
      notaveis: 'Build notables this act', asc: 'Ascendancy', semArvore: 'This build was imported before the app had the tree: import the file again to see it.',
      carregando: 'Loading the tree…', legPego: 'taken', legNovo: 'new this act', legArma: n => `Weapon ${n === 1 ? 'I' : 'II'}`, todas: 'All', atrib: 'Tree attributes', forca: 'Strength', destreza: 'Dexterity', inteligencia: 'Intelligence', livres: n => `+${n} in "any Attribute" (the choice did not come with the build)`, dica: 'Mouse wheel zooms · drag to move · double-click resets', rever: 'Watch the tree light up again', reverCurto: 'Animate', pedra: 'Keystone', notavel: 'Notable', joia: 'Jewel socket', fonte: 'Tree: Path of Building (MIT) · game data: RePoE' }
  };
  const tx = k => (T[window.L] || T.pt)[k];
  // ícone de cada passiva (arte do jogo pelo poe2db), carregado uma vez e guardado; sem internet a árvore fica com os círculos
  const ICONES = new Map();
  // ---------- arte oficial da árvore ("modo jogo", Drop Builder) ----------
  // Folhas geradas por scripts/gerar-arvore-jogo.py a partir do Path of Building (molduras, ícones e efeitos do jogo).
  // Carregadas uma vez; a versão apagada dos ícones (cinza e escura, como no jogo) é feita uma vez numa tela guardada.
  const JOGO = { pronto: false, folhas: [], cinza: null, pedido: null };
  const BASE_JOGO = '../../assets/arvore-jogo/';
  window.carregarArteJogo = () => JOGO.pedido || (JOGO.pedido = new Promise(res => {
    // versão cinza (passiva não pega) de cada folha de ícones: icones.webp e a dos ícones novos da GGG (icones-ggg.webp)
    const fim = ok => { if (ok) { JOGO.cinza = {}; window.ARVORE_JOGO.folhas.forEach((nome, i) => { if (!/^icones/.test(nome)) return; try { const f = JOGO.folhas[i], c = document.createElement('canvas'); c.width = f.naturalWidth; c.height = f.naturalHeight; const g = c.getContext('2d'); g.filter = 'grayscale(1) brightness(.5)'; g.drawImage(f, 0, 0); JOGO.cinza[i] = c; } catch {} }); JOGO.pronto = true; } res(ok); };
    const sc = document.createElement('script'); sc.src = BASE_JOGO + 'mapa.js';
    sc.onload = () => { const M = window.ARVORE_JOGO; if (!M) return fim(false); let falta = M.folhas.length; JOGO.folhas = M.folhas.map(f => { const im = new Image(); im.onload = () => { if (--falta === 0) fim(true); }; im.onerror = () => fim(false); im.src = BASE_JOGO + f; return im; }); };
    sc.onerror = () => fim(false); document.head.appendChild(sc);
  }));
  // tamanhos do Path of Building (metade da largura, em unidades da árvore): ícone, moldura e efeito de cada tipo
  const TAM_JOGO = { 0: [37, 54], 1: [54, 80, 380], 2: [82, 120, 380], 3: [0, 76], 5: [37, 80], 6: [54, 100], 7: [0, 50] };
  const MOLDURA_JOGO = (tp, asc, on) => tp === 0 ? (on ? 'PSSkillFrameActive' : 'PSSkillFrame') : tp === 1 ? 'NotableFrame' + (on ? 'Allocated' : 'Unallocated')
    : tp === 2 ? 'KeystoneFrame' + (on ? 'Allocated' : 'Unallocated') : tp === 3 ? 'JewelFrame' + (on ? 'Allocated' : 'Unallocated')
    : tp === 5 ? asc + 'FrameSmall' + (on ? 'Allocated' : 'Normal') : tp === 6 ? asc + 'FrameLarge' + (on ? 'Allocated' : 'Normal') : tp === 7 ? 'AscendancyMiddle' : null;
  // desenha uma passiva com a arte do jogo em (x, y); esc = pixels por unidade da árvore. Devolve false se falta arte.
  // artAsc: outra arte para a mesma ascendência (ex.: Abyssal Lich usa as passivas da Lich com as molduras dela)
  window.desenharNoJogo = (ctx, x, y, esc, h, n, on, artAsc) => {
    const M = window.ARVORE_JOGO, t = TAM_JOGO[n[2]]; if (!JOGO.pronto || !M || !t) return false;
    const sp = (nome, meia, cinza) => { const p = M.s[nome]; if (!p) return false; ctx.drawImage((cinza && JOGO.cinza && JOGO.cinza[p[0]]) || JOGO.folhas[p[0]], p[1], p[2], p[3], p[4], x - meia * esc, y - meia * esc, meia * 2 * esc, meia * 2 * esc); return true; };
    if (on && t[2] && M.efeito[h]) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= .85; sp(M.efeito[h], t[2]); ctx.restore(); }
    // ascendência ou passiva nova (patch novo) sem a arte gerada ainda: volta ao desenho comum em vez de sumir
    let fr = MOLDURA_JOGO(n[2], (n[6] && artAsc) || n[6], on);
    // ascendência sem moldura própria (as novas da 1.0): a moldura genérica de ascendência do jogo
    if (fr && !M.s[fr] && (n[2] === 5 || n[2] === 6)) fr = 'AscendancyFrame' + (n[2] === 6 ? 'Notable' : 'Normal') + (on ? 'Allocated' : 'Unallocated');
    if (!(fr && M.s[fr]) && !(t[0] && n[5] && M.s[n[5]])) return false;
    if (t[0] && n[5]) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, t[0] * 1.3 * esc, 0, 2 * Math.PI); ctx.clip(); sp(n[5], t[0], !on); ctx.restore(); }
    if (fr) sp(fr, t[1]);
    return true;
  };
  window.iconeArvore = (caminho, aoCarregar) => {
    if (!caminho) return null;
    let e = ICONES.get(caminho);
    if (!e) {
      e = { img: new Image(), ok: false, cinza: null, esperando: [] }; ICONES.set(caminho, e);
      e.img.onload = () => {
        // a versão apagada (cinza) é desenhada uma vez numa tela guardada: o filtro de cinza é lento e travava a árvore
        try { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.filter = 'grayscale(1)'; g.drawImage(e.img, 0, 0, 64, 64); e.cinza = c; } catch { e.cinza = null; }
        e.ok = true; e.esperando.splice(0).forEach(f => f());
      };
      e.img.src = 'https://cdn.poe2db.tw/image/' + caminho.replace(/\.dds$/i, '') + '.webp';
    }
    if (e.ok) return e.img;
    if (aoCarregar && !e.esperando.includes(aoCarregar)) e.esperando.push(aoCarregar);
    return null;
  };
  // desenha uma passiva: ícone recortado no círculo + anel na cor do estado (o mesmo para as duas árvores)
  window.desenharNo = (ctx, x, y, r, caminho, anel, larg, aceso, redesenhar) => {
    const img = r >= 6 && window.iconeArvore(caminho, redesenhar);
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fillStyle = '#0b0807'; ctx.fill();
    if (img) {
      ctx.clip(); ctx.globalAlpha *= aceso ? 1 : 0.32;
      const fonte = !aceso && ICONES.get(caminho) && ICONES.get(caminho).cinza || img;
      ctx.drawImage(fonte, x - r, y - r, r * 2, r * 2);
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.lineWidth = larg; ctx.strokeStyle = anel; ctx.stroke();
  };
  let A = null, pedindo = null;
  const carregar = () => A ? Promise.resolve(A) : (pedindo = pedindo || window.imp.arvore().then(d => (A = d)));
  window.carregarArvore = carregar;

  // o que a build pega no ato `ato` e o que é novo em relação ao ato anterior que a build tem
  function analisar(b, ato) {
    const ordem = window.variantesDe(b).filter(k => (b.arvore || {})[k]);
    const lista = (b.arvore || {})[ato] || [], ant = ordem[ordem.indexOf(ato) - 1];
    const res = l => new Map(l.map(([id, ws]) => [A.ids[id], ws]).filter(([h]) => h != null && A.nos[h]));
    const pegos = res(lista), antes = ant ? res(b.arvore[ant]) : new Map();
    // b.semNovos (Drop Builder): uma árvore só, sem comparar com ato anterior → tudo é "pego"
    const novos = b.semNovos ? new Set() : new Set([...pegos.keys()].filter(h => !antes.has(h)));
    return { pegos, novos, ant };
  }
  // Força, Destreza e Inteligência que as passivas pegas dão (somando as linhas "+N to ..." de cada uma).
  // "+N to any Attribute": vai para o atributo que a build escolheu (vem do PoB); sem a escolha, fica como livre.
  const ATR = { Strength: 's', Dexterity: 'd', Intelligence: 'i' };
  function somarAtributos(b, ato) {
    const t = { s: 0, d: 0, i: 0, livre: 0 }, escolha = new Map(((b.arvore || {})[ato] || []).map(x => [A.ids[x[0]], x[2]]));
    for (const h of escolha.keys()) {
      const n = A.nos[h]; if (!n) continue;
      for (const l of n[4]) {
        let m;
        if ((m = /^\+(\d+) to (Strength|Dexterity|Intelligence)$/.exec(l))) t[ATR[m[2]]] += +m[1];
        else if ((m = /^\+(\d+) to (Strength|Dexterity|Intelligence) and (Strength|Dexterity|Intelligence)$/.exec(l))) { t[ATR[m[2]]] += +m[1]; t[ATR[m[3]]] += +m[1]; }
        else if ((m = /^\+(\d+) to all Attributes$/.exec(l))) { t.s += +m[1]; t.d += +m[1]; t.i += +m[1]; }
        else if ((m = /^\+(\d+) to any Attribute$/.exec(l))) { const e = escolha.get(h); if (e) t[e] += +m[1]; else t.livre += +m[1]; }
      }
    }
    return t;
  }
  const htmlAtributos = (b, ato) => {
    const t = somarAtributos(b, ato);
    return `<div class="av-atr"><span class="rot">${tx('atrib')}</span>${[['s', 'forca'], ['d', 'destreza'], ['i', 'inteligencia']].map(([k, r]) => `<div class="av-atr-c a-${k}"><span>${tx(r)}</span><b>+${t[k]}</b></div>`).join('')}${t.livre ? `<p>${tx('livres')(t.livre)}</p>` : ''}</div>`;
  };
  // nome e bônus no idioma do app (PT do POE2WAY; sem tradução, inglês)
  const ptNo = h => ((A.pt || {})[h] || [])[0] || (A.nos[h][2] === 3 ? 'Encaixe de Joia' : null);
  const nomeNo = h => window.duplo(A.nos[h][3], ptNo(h), esc);
  const bonus = h => (window.L !== 'en' && ((A.pt || {})[h] || [])[1]) || A.nos[h][4];
  // ícone da passiva: o guardado com a build do HUD; no Drop Builder (E.cdn), direto do poe2db
  // ícone que não está na pasta (build do app, importada sem internet ou baixa que falhou) cai no poe2db (onerror), nunca fica o círculo vazio
  const icoCdn = ic => 'https://cdn.poe2db.tw/image/' + ic.replace(/\.dds$/i, '') + '.webp';
  const icone = (E, ic) => !ic ? '' : E.cdn || !E.pastaBuildsUrl ? icoCdn(ic) : E.pastaBuildsUrl + '/icones/' + ic.split('/').pop() + '.webp';
  // (o CSP do painel bloqueia onerror inline: a troca é feita por um ouvinte de erro na captura)
  const imgNo = (E, ic) => `<img src="${esc(icone(E, ic))}" alt=""${E.cdn || !E.pastaBuildsUrl ? '' : ` data-cdn="${esc(icoCdn(ic))}"`}>`;
  document.addEventListener('error', ev => { const im = ev.target; if (im && im.tagName === 'IMG' && im.dataset && im.dataset.cdn) { const u = im.dataset.cdn; im.removeAttribute('data-cdn'); im.src = u; } }, true);
  const tipoTxt = t => t === 2 ? tx('pedra') : t === 1 || t === 6 ? tx('notavel') : t === 3 ? tx('joia') : '';
  // regra global: encaixe de joia com joia mostra a joia (nome na cor da raridade, base e modificadores), não "Encaixe de Joia"
  const cartaoJoia = (h, novo, jo) => {
    const L = (jo.linhas || []).map(l => esc(window.trLinha ? window.trLinha(l.t) : l.t));
    return `<div class="av-n av-n-joia r-${esc(String(jo.raridade || '').toLowerCase())} ${novo ? 'novo' : ''}"><span class="av-ic" data-joia-no="${esc(String(h))}"><i class="av-joia"></i></span>
      <div><b>${esc(jo.nome || jo.base || '')}</b><em class="av-joia-base">${esc([jo.base !== jo.nome ? jo.base : '', jo.raio ? tx('raio') + ' ' + jo.raio : ''].filter(Boolean).join(' · '))}</em><small>${L.join('<br>')}</small></div></div>`;
  };
  const cartaoNo = (E, h, novo, jo) => {
    const n = A.nos[h];
    if (jo && n[2] === 3) return cartaoJoia(h, novo, jo);
    return `<div class="av-n ${novo ? 'novo' : ''}"><span class="av-ic">${n[2] === 3 ? '<i class="av-joia"></i>' : n[5] ? imgNo(E, n[5]) : ''}</span>
      <div><b>${nomeNo(h)}</b>${n[2] === 2 ? `<em>${tx('pedra')}</em>` : ''}<small>${bonus(h).map(esc).join('<br>')}</small></div></div>`;
  };

  // HTML da aba "Árvore" de um ato (o desenho é ligado depois, por ligarArvore)
  // op.semJogo: sobra da árvore por cima do jogo (saiu na 1.3.2); o Drop Builder ainda passa, sem efeito
  window.htmlArvore = (E, b, ato, op = {}) => {
    if (!b.arvore || !Object.keys(b.arvore).length) return `<div class="cartao"><p class="desc">${tx('semArvore')}</p></div>`;
    if (!A) { carregar().then(() => window.redesenharBuild && window.redesenharBuild()); return `<div class="cartao"><p class="desc">${tx('carregando')}</p></div>`; }
    const { pegos, novos, ant } = analisar(b, ato);
    const normais = [...pegos.keys()].filter(h => !A.nos[h][6]), asc = [...pegos.keys()].filter(h => A.nos[h][6]);
    const grandes = hs => hs.filter(h => [1, 2, 3].includes(A.nos[h][2]));
    const novosN = normais.filter(h => novos.has(h)), novosG = grandes(novosN), novosP = novosN.length - novosG.length;
    const ascG = asc.filter(h => A.nos[h][2] === 6), nomeAsc = asc.length ? A.nos[asc[0]][6] : '';
    const joDe = h => Array.isArray(b.joias) ? b.joias.find(j => j && String(j.no) === String(h)) : null;   // a joia encaixada neste nó
    const nomeChip = h => { const jo = A.nos[h][2] === 3 && joDe(h); return jo ? `<b class="av-chip-joia r-${esc(String(jo.raridade || '').toLowerCase())}">${esc(jo.nome || jo.base)}</b>` : nomeNo(h); };
    return `<div class="av ${b.jogo !== false ? 'av-modo-jogo' : ''}">
      <div class="av-palco"><canvas class="av-canvas"></canvas><div class="av-dica">${tx('dica')}</div><button class="av-rever" title="${esc(tx('rever'))}">▶ ${tx('reverCurto')}</button><div class="av-tip" hidden></div>
        <div class="av-leg"><span><i class="l-pego"></i>${tx('legPego')}</span>${b.semNovos ? '' : `<span><i class="l-novo"></i>${tx('legNovo')}</span>`}<span><i class="l-a1"></i>${tx('legArma')(1)}</span><span><i class="l-a2"></i>${tx('legArma')(2)}</span></div>
        <div class="av-ws">${[[0, tx('todas')], [1, tx('legArma')(1)], [2, tx('legArma')(2)]].map(([k, r]) => `<button data-ws="${k}" class="${k === 0 ? 'on' : ''} ws${k}">${r}</button>`).join('')}</div></div>
      <div class="av-lado">
        ${htmlAtributos(b, ato)}
        <div class="av-tot"><b>${normais.length}</b> ${tx('pontos')}${ant ? ` <span class="av-mais">+${novosN.length} ${tx('neste')}</span>` : ''}</div>
        ${b.semNovos ? '' : `<div class="rot">${tx('novos')}</div>
        ${novosG.length ? novosG.map(h => cartaoNo(E, h, true, joDe(h))).join('') : novosP ? '' : `<p class="desc">${tx('nenhumNovo')}</p>`}
        ${novosP ? `<p class="av-peq">${tx('pequenas')(novosP)}</p>` : ''}`}
        ${ascG.length ? `<div class="rot" style="margin-top:14px">${tx('asc')} · ${window.duplo(nomeAsc, (A.ascPt || {})[nomeAsc], esc)} <span class="av-q">${asc.filter(h => A.nos[h][2] !== 7).length} ${tx('pontos')}</span></div>${ascG.map(h => cartaoNo(E, h, novos.has(h))).join('')}` : ''}
        <div class="rot" style="margin-top:14px">${tx('notaveis')}</div>
        <div class="av-chips">${grandes(normais).filter(h => !novos.has(h)).map(h => `<span title="${esc(bonus(h).join(' · '))}">${nomeChip(h)}</span>`).join('') || '—'}</div>
        
      </div></div>`;
  };

  // liga o desenho no <canvas> que htmlArvore criou
  window.ligarArvore = (raiz, b, ato) => {
    // ícone que não carregou some (sem o quadradinho de imagem quebrada)
    // (antes de sumir, o ícone que não está na pasta da build tenta o poe2db: data-cdn; só some se o poe2db também falhar)
    const tirarOuCdn = i => { if (i.dataset.cdn) { const u = i.dataset.cdn; i.removeAttribute('data-cdn'); i.src = u; } else i.remove(); };
    raiz.querySelectorAll('.av-ic img').forEach(i => { if (i.complete && !i.naturalWidth) tirarOuCdn(i); i.addEventListener('error', () => { if (!i.dataset.cdn && i.complete && !i.naturalWidth) i.remove(); }); });   // o ouvinte da captura já trocou para o poe2db (carregando = complete falso)
    const cv = raiz.querySelector('.av-canvas'); if (!cv || !A) return;
    const palco = cv.parentElement, tip = palco.querySelector('.av-tip'), ctx = cv.getContext('2d');
    const { pegos, novos } = analisar(b, ato);
    const nos = A.nos, normais = Object.keys(nos).filter(h => !nos[h][6]);
    // modo jogo (molduras, ícones e efeitos oficiais, caminho dourado): o padrão em todas as árvores (Builds Importadas e
    // Drop Builder); b.jogo === false volta ao visual neon antigo
    const jogo = b.jogo !== false, OURO = '#EAD09A', NOVO_JOGO = '#FFD38A';
    // ---------- brilho pronto: um degradê redondo por cor, pintado uma vez numa telinha de 64 px e só carimbado ----------
    const HALO = window.__avHalo || (window.__avHalo = new Map());
    const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
    const halo = cor => {
      let c = HALO.get(cor); if (c) return c;
      c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, rgba(cor, .62)); gr.addColorStop(.42, rgba(cor, .26)); gr.addColorStop(1, rgba(cor, 0));
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64); HALO.set(cor, c); return c;
    };
    // ---------- animação da primeira leitura ----------
    // ordem = distância (em ligações) desde o início da classe, andando só pelas passivas pegas; cada degrau acende depois
    // do anterior. A "assinatura" (build + ato + passivas) fica guardada: a mesma árvore não anima de novo sozinha.
    const pegasN = [...pegos.keys()].filter(h => nos[h] && !nos[h][6]);
    const assin = (() => { const t = (b.id || 'b') + '|' + ato + '|' + pegasN.slice().sort((x, y) => x - y).join(','); let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + t.length; })();
    const VISTAS = 'dq-arvore-animadas', vistas = (() => { try { return JSON.parse(localStorage.getItem(VISTAS) || '[]'); } catch { return []; } })();
    const marcarVista = () => { try { localStorage.setItem(VISTAS, JSON.stringify([assin, ...vistas.filter(x => x !== assin)].slice(0, 400))); } catch {} };
    function ordemAnim() {
      const viz = new Map(pegasN.map(h => [h, []]));
      for (const l of A.lig) if (viz.has(l[0]) && viz.has(l[1])) { viz.get(l[0]).push(l[1]); viz.get(l[1]).push(l[0]); }
      const ini = pegasN.find(h => nos[h][2] === 4) ?? pegasN.slice().sort((x, y) => Math.hypot(nos[x][0], nos[x][1]) - Math.hypot(nos[y][0], nos[y][1]))[0];
      const dist = new Map(); if (ini == null) return { dist, max: 0 };
      dist.set(ini, 0); const fila = [ini];
      while (fila.length) { const h = fila.shift(); for (const v of viz.get(h)) if (!dist.has(v)) { dist.set(v, dist.get(h) + 1); fila.push(v); } }
      let max = 0; for (const d of dist.values()) max = Math.max(max, d);
      for (const h of pegasN) if (!dist.has(h)) dist.set(h, max + 1);   // ilhas (ex.: só com joia): acendem no fim
      return { dist, max: max + 1 };
    }
    let anim = null;
    const iniciarAnim = (t0) => {
      const { dist, max } = ordemAnim(); if (!dist.size) return;
      const passo = Math.max(30, Math.min(220, 2800 / (max + 1)));   // ~2,5 a 3 s no total, seja a árvore curta ou longa
      anim = { dist, max, passo, total: (max + 4) * passo, t0: t0 || performance.now() };   // +2 degraus: a ascendência acende no fim
      window.__avAnim = { assin, t0: anim.t0 };
      entrarLado(); redesenhar();
    };
    // o painel do lado entra em cascata e os números contam junto com a árvore
    function entrarLado() {
      const lado = raiz.querySelector('.av-lado'); if (!lado) return;
      [...lado.children].forEach((el, i) => { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = `av-entra .5s cubic-bezier(.2,.8,.2,1) ${80 + i * 70}ms both`; });
      const dur = anim ? anim.total : 1200;
      lado.querySelectorAll('.av-atr-c b, .av-tot > b').forEach(el => {
        const alvo = +String(el.textContent).replace(/[^0-9]/g, '') || 0, mais = /^\+/.test(el.textContent) ? '+' : '', t0 = performance.now();
        const passo = () => { const p = Math.min(1, (performance.now() - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = mais + Math.round(alvo * e); if (p < 1 && el.isConnected) requestAnimationFrame(passo); };
        passo();
      });
    }
    // enquadra a parte da árvore que a build usa (com folga); sem nada, a árvore inteira
    const alvo = [...pegos.keys()].filter(h => !nos[h][6]); const base = alvo.length ? alvo : normais;
    const xs = base.map(h => nos[h][0]), ys = base.map(h => nos[h][1]);
    // a visão inicial pega as passivas da build e o círculo do centro (onde fica o retrato da ascendência)
    const rc0 = 1450;
    const caixa = [Math.min(-rc0, ...xs), Math.min(-rc0, ...ys), Math.max(rc0, ...xs), Math.max(rc0, ...ys)];
    let W = 0, H = 0, esc0 = 1, cam = null;
    const enquadrar = () => {
      const fx = caixa[2] - caixa[0] + 1400, fy = caixa[3] - caixa[1] + 1400;
      esc0 = Math.min(W / fx, H / fy);
      cam = { s: esc0, x: (caixa[0] + caixa[2]) / 2, y: (caixa[1] + caixa[3]) / 2 };
    };
    const tela = (x, y) => [(x - cam.x) * cam.s + W / 2, (y - cam.y) * cam.s + H / 2];
    const mundo = (px, py) => [(px - W / 2) / cam.s + cam.x, (py - H / 2) / cam.s + cam.y];
    const RAIO = [34, 52, 72, 46, 80, 34, 52, 34];   // tamanho das passivas na árvore do jogo (pequena, notável, pedra angular, joia, início, ascendência)
    // cores do jogo: passiva normal = gelo, só Arma I = vermelho, só Arma II = verde; "novo neste ato" = brilho em volta
    const COR = { 0: '#F2F2F2', 1: '#FF0037', 2: '#3DD68C' };
    let verWs = 0;   // seletor Todas · Arma I · Arma II (igual ao jogo): o outro conjunto fica apagado
    const visivel = h => { const ws = pegos.get(+h) || 0; return !verWs || !ws || ws === verWs; };
    let pedido = 0; const redesenhar = () => { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; desenhar(); }); };
    // o retrato da ascendência (ou da classe) no círculo do centro da árvore, como no jogo
    let retrato = null;
    // a ascendência sai das passivas de ascendência que a build pegou (vale para qualquer build); sem ela, a classe
    const ascPega = [...pegos.keys()].map(h => nos[h] && nos[h][6]).find(Boolean);
    // variantes que só trocam a arte de uma ascendência e usam as passivas dela (no Path of Building: "replace")
    const VARIANTE_ASC = { 'Abyssal Lich': 'Lich' }, INTERNO_ASC = { Witch3b: 'Abyssal Lich' };
    const ascBruto = INTERNO_ASC[b.ascendencia] || b.ascendencia || '';
    const variante = VARIANTE_ASC[ascBruto] ? ascBruto : null;
    const ascArq = ascBruto && !/\d$/.test(ascBruto) && ascBruto !== 'None' ? (VARIANTE_ASC[ascBruto] || ascBruto) : '';
    const nomeRetrato = variante || b.ascendenciaNome || ascPega || ascArq || String(b.classeNome || b.classe || '').replace(/\d+$/, '');
    // sem a arte da variante na wiki, usa a da ascendência base
    const pedirRetrato = (nome, reserva) => window.imp.retrato(nome).then(u => { if (!u) { if (reserva) pedirRetrato(reserva); return; } const im = new Image(); im.onload = () => { retrato = im; redesenhar(); }; im.src = u; });
    // modo jogo: a arte redonda oficial da ascendência (ou da classe), já centralizada para o círculo do meio, que vem
    // com o app (assets/arvore-jogo/ascendencias); sem ela, o retrato da wiki
    const usarRetrato = () => { if (nomeRetrato && window.imp.retrato) pedirRetrato(nomeRetrato, variante ? VARIANTE_ASC[variante] : null); };
    if (b.jogo !== false && nomeRetrato) window.carregarArteJogo().then(ok => {
      const artes = ok && (window.ARVORE_JOGO || {}).arteAsc || {}, arq = artes[nomeRetrato] || (variante && artes[VARIANTE_ASC[variante]]);
      if (!arq) return usarRetrato();
      const im = new Image(); im.onload = () => { retrato = im; redesenhar(); }; im.onerror = usarRetrato; im.src = '../../assets/arvore-jogo/' + arq;
    });
    else usarRetrato();
    // raio do círculo do centro: a passiva normal mais perto do meio da árvore
    // um pouco menor, para não cobrir as passivas de início que ficam em volta do círculo
    const raioCentro = Math.min(...normais.map(h => Math.hypot(nos[h][0], nos[h][1]))) * 0.8;
    // ascendência no círculo do centro, como no Solved Exile: no jogo as passivas de ascendência ficam longe do meio da
    // árvore; aqui a ascendência INTEIRA é redesenhada dentro do círculo, por cima da arte: as passivas que a build pega
    // acesas (com brilho) e as outras apagadas, com o ícone de cada uma quando há espaço. O mouse em cima mostra a dica.
    const ascNome = ascPega || ascArq;
    const ascDes = (() => {
      if (!ascNome) return null;
      const todos = Object.keys(nos).filter(h => nos[h][6] === ascNome); if (!todos.length) return null;
      const pegas = new Set([...pegos.keys()].map(String).filter(h => nos[h] && nos[h][6] === ascNome));
      const xs = todos.map(h => nos[h][0]), ys = todos.map(h => nos[h][1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const ts = new Set(todos), ligs = (A.ligAsc || []).filter(l => ts.has(String(l[0])) && ts.has(String(l[1])));
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, alcance = Math.max(1, ...todos.map(h => Math.hypot(nos[h][0] - mx, nos[h][1] - my)));
      return { todos, pegas, ligs, mx, my, alcance };
    })();
    let ascTela = [];   // onde cada passiva da ascendência ficou na tela (para a dica do mouse)
    // joias encaixadas (b.joias = { nó: { ic, rar } }): a imagem de cada uma desenhada dentro do encaixe
    const joias = (b.joias && !Array.isArray(b.joias) && b.joias) || {}, imgJoia = {};
    // o ícone de cada joia também nos cartões ao lado da árvore (Novos neste ato)
    raiz.querySelectorAll('[data-joia-no]').forEach(el => { const j = joias[el.dataset.joiaNo]; if (j && j.ic) el.innerHTML = '<img src="' + esc(j.ic) + '" alt="">'; });
    for (const [h, j] of Object.entries(joias)) if (j.ic) { const im = new Image(); im.onload = () => { imgJoia[h] = im; redesenhar(); }; im.src = j.ic; }
    let foco = null;   // nó em destaque (clicou na joia da lista): pulsa por alguns segundos
    function desenhar() {
      if (!cam || !W) return;   // ainda sem tamanho (a animação pode pedir um quadro antes do palco ser medido)
      const dpr = window.devicePixelRatio || 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      // frac < 1: só um pedaço da ligação, saindo do primeiro nó (ou do segundo, com inverso) — a animação do caminho
      const traco = (l, cor, larg, frac = 1, inverso = false) => {
        const [a, b2] = inverso ? [nos[l[1]], nos[l[0]]] : [nos[l[0]], nos[l[1]]]; ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.beginPath();
        if (l.length > 2) {
          const [cx, cy, r] = [l[2], l[3], l[4]]; let a1 = Math.atan2(a[1] - cy, a[0] - cx), a2 = Math.atan2(b2[1] - cy, b2[0] - cx);
          let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
          const [sx, sy] = tela(cx, cy); ctx.arc(sx, sy, r * cam.s, a1, a1 + d * frac, d < 0);
        } else { const p = tela(a[0], a[1]), q = tela(b2[0], b2[1]); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + (q[0] - p[0]) * frac, p[1] + (q[1] - p[1]) * frac); }
        ctx.stroke();
      };
      const tA = anim ? performance.now() - anim.t0 : Infinity;
      const degrau = h => anim ? (anim.dist.get(+h) ?? anim.max) : 0;
      const chegou = h => !anim || degrau(h) * anim.passo <= tA;
      const lg = Math.max(1.2, Math.min(4, cam.s * 10));
      ascTela = [];
      if (retrato || ascDes) {
        const [cx, cy] = tela(0, 0), r = raioCentro * cam.s;
        if (r > 6) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * Math.PI); ctx.clip(); ctx.globalAlpha = 0.92;
          // a arte inteira, centralizada: o personagem (no meio da arte) aparece de corpo todo dentro do círculo
          ctx.fillStyle = '#0b0909'; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
          if (retrato) { const k = Math.max(2 * r / retrato.width, 2 * r / retrato.height), w2 = retrato.width * k, h2 = retrato.height * k; ctx.drawImage(retrato, cx - w2 / 2, cy - h2 / 2, w2, h2); }
          if (ascDes && r > 40) {
            // véu escuro para a ascendência aparecer em cima da arte
            ctx.globalAlpha = 1; ctx.fillStyle = jogo ? 'rgba(8,6,6,.22)' : 'rgba(8,6,6,.55)'; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);   // a arte oficial já é escura: véu mais leve
            const k = (r * 0.8) / ascDes.alcance, pt = h =>   // a passiva mais longe do centro fica a 80% do raio: tudo cabe no círculo
               [cx + (nos[h][0] - ascDes.mx) * k, cy + (nos[h][1] - ascDes.my) * k];
            // na animação, a ascendência acende depois do caminho da árvore principal
            const tAsc = anim ? tA - anim.max * anim.passo : Infinity, acesa = h => ascDes.pegas.has(String(h)) && tAsc >= 0;
            const popAsc = anim && tAsc >= 0 && tAsc < 420 ? 1 - tAsc / 420 : 0;
            const arco = (l, frac = 1) => {
              const a = pt(l[0]), b2 = pt(l[1]); ctx.beginPath();
              if (l.length > 2) {   // arco: o mesmo centro e raio do jogo, na escala da miniatura
                const c0 = [cx + (l[2] - ascDes.mx) * k, cy + (l[3] - ascDes.my) * k];
                let a1 = Math.atan2(a[1] - c0[1], a[0] - c0[0]), a2 = Math.atan2(b2[1] - c0[1], b2[0] - c0[0]), d = a2 - a1;
                while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
                ctx.arc(c0[0], c0[1], l[4] * k, a1, a1 + d * frac, d < 0);
              } else { ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] + (b2[0] - a[0]) * frac, a[1] + (b2[1] - a[1]) * frac); }
              ctx.stroke();
            };
            const lgA = jogo ? Math.max(1.2, k * 9) : Math.max(1.2, r * 0.012); ctx.lineCap = 'round';   // modo jogo: a grossura da ligação do jogo
            for (const l of ascDes.ligs) { if (acesa(l[0]) && acesa(l[1])) continue; ctx.strokeStyle = 'rgba(205,195,190,.5)'; ctx.lineWidth = lgA; arco(l); }
            const fracA = anim ? Math.max(0, Math.min(1, tAsc / (anim.passo * 2))) : 1;
            for (const l of ascDes.ligs) {
              if (!(acesa(l[0]) && acesa(l[1]))) continue;
              ctx.globalAlpha = .34; ctx.strokeStyle = jogo ? '#FFB45A' : '#FF0037'; ctx.lineWidth = lgA * 4; arco(l, fracA);
              ctx.globalAlpha = 1; ctx.strokeStyle = jogo ? OURO : '#F2F2F2'; ctx.lineWidth = lgA * 1.4; arco(l, fracA);
            }
            for (const h of ascDes.todos) {
              const [x, y] = pt(h), tp = nos[h][2], not = tp === 6 || tp === 1 || tp === 2, ini = tp === 7, on = acesa(h);
              const rr = Math.max(not ? 4 : 2.5, r * (not ? 0.062 : ini ? 0.05 : 0.034));
              ascTela.push({ h, x, y, rr });
              if (jogo && JOGO.pronto) {   // modo jogo: a arte oficial em qualquer tamanho (de longe não vira mais bolinha branca)
                if (on && popAsc > 0) { const tam = rr * (3 + popAsc * 2.2); ctx.globalAlpha = popAsc; ctx.drawImage(halo('#FFD38A'), x - tam / 2, y - tam / 2, tam, tam); ctx.globalAlpha = 1; }
                if (window.desenharNoJogo(ctx, x, y, k, h, nos[h], on, variante)) continue;
              }
              if (on) { const tam = rr * (3 + popAsc * 2.2); ctx.globalAlpha = .85; ctx.drawImage(halo('#FF0037'), x - tam / 2, y - tam / 2, tam, tam); ctx.globalAlpha = 1; }
              if (rr >= 7 && nos[h][5]) window.desenharNo(ctx, x, y, rr, nos[h][5], on ? (not ? '#FF0037' : '#F2F2F2') : 'rgba(190,178,172,.75)', on ? (not ? 2.5 : 1.8) : 1.2, on, redesenhar);
              else { ctx.beginPath(); ctx.arc(x, y, rr, 0, 2 * Math.PI); ctx.fillStyle = on ? (not ? '#FF0037' : '#F2F2F2') : 'rgba(170,158,152,.85)'; ctx.fill(); if (on && not) { ctx.lineWidth = Math.max(1, rr * .3); ctx.strokeStyle = '#F2F2F2'; ctx.stroke(); } }
            }
          }
          ctx.restore(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * Math.PI); ctx.lineWidth = Math.max(1, r * 0.03); ctx.strokeStyle = jogo ? 'rgba(234,208,154,.55)' : 'rgba(255,0,55,.55)'; ctx.stroke(); }
      }
      const modoJogo = jogo && JOGO.pronto && cam.s * 54 >= 2.6, ligSolta = modoJogo ? 'rgba(170,152,118,.38)' : 'rgba(120,104,98,.28)';
      for (const l of A.lig) if (!(pegos.has(l[0]) && pegos.has(l[1]))) traco(l, ligSolta, modoJogo ? Math.max(1, cam.s * 7) : 1);
      ctx.lineCap = 'round';
      for (const l of A.lig) {
        if (!(pegos.has(l[0]) && pegos.has(l[1]))) continue;
        let frac = 1, inverso = false;
        if (anim) {
          const da = degrau(l[0]), db = degrau(l[1]); inverso = db < da;
          frac = Math.max(0, Math.min(1, (tA - Math.min(da, db) * anim.passo) / anim.passo));
          if (frac <= 0) { traco(l, ligSolta, modoJogo ? Math.max(1, cam.s * 7) : 1); continue; }
        }
        const ws = pegos.get(l[0]) || pegos.get(l[1]) || 0, vis = visivel(l[0]) && visivel(l[1]), cor = jogo && !ws ? OURO : COR[ws], novo = novos.has(l[0]) || novos.has(l[1]);
        // brilho largo e suave embaixo (mais forte no que é novo neste ato) e a linha forte em cima
        const lgL = modoJogo ? Math.max(1.6, cam.s * 14) : lg;   // no modo jogo a ligação tem a grossura da árvore do jogo
        if (modoJogo) {
          // novo neste ato: um brilho dourado largo por baixo (o que já vinha do ato anterior fica só com a borda escura)
          if (novo) { ctx.globalAlpha = (vis ? 1 : 0.18) * .38; traco(l, ws ? cor : NOVO_JOGO, lgL * 4.2, frac, inverso); }
          ctx.globalAlpha = (vis ? 1 : 0.18) * .45; traco(l, ws ? cor : '#8A6A3A', lgL * 1.9, frac, inverso);
        }   // borda escura da ligação, como no jogo
        else { ctx.globalAlpha = (vis ? 1 : 0.18) * (novo ? .5 : .32); traco(l, ws ? cor : jogo ? '#FFB45A' : '#FF0037', lgL * (novo ? 4.6 : 3.8), frac, inverso); }
        ctx.globalAlpha = vis ? 1 : 0.18; traco(l, cor, lgL, frac, inverso); ctx.globalAlpha = 1;
      }
      ctx.lineCap = 'butt';
      for (const h of normais) {
        const n = nos[h], [x, y] = tela(n[0], n[1]); if (x < -40 || y < -40 || x > W + 40 || y > H + 40) continue;
        const pego = pegos.has(+h) && chegou(h), r = Math.max(pego ? 3 : 1.5, RAIO[n[2]] * cam.s), grande = n[2] === 1 || n[2] === 2;
        // início da classe: no jogo não tem ícone nem moldura própria, é só o ponto de onde o caminho sai. Aqui vira um
        // anel (dourado no modo jogo, gelo no neon) com um losango no meio; nada do ícone provisório que vinha nos dados
        if (n[2] === 4) {
          if (x < -40 || y < -40 || x > W + 40 || y > H + 40) continue;
          const rr = Math.max(3, 30 * cam.s), cor = jogo ? OURO : '#F2F2F2';
          if (pego) { const tam = rr * 3.2; ctx.globalAlpha = .7; ctx.drawImage(halo(jogo ? '#FFB45A' : '#FF0037'), x - tam / 2, y - tam / 2, tam, tam); ctx.globalAlpha = 1; }
          ctx.beginPath(); ctx.arc(x, y, rr, 0, 2 * Math.PI); ctx.fillStyle = '#0b0807'; ctx.fill();
          ctx.lineWidth = Math.max(1.2, rr * .22); ctx.strokeStyle = pego ? cor : 'rgba(170,152,118,.6)'; ctx.stroke();
          if (rr >= 5) { const d = rr * .45; ctx.beginPath(); ctx.moveTo(x, y - d); ctx.lineTo(x + d, y); ctx.lineTo(x, y + d); ctx.lineTo(x - d, y); ctx.closePath(); ctx.fillStyle = pego ? cor : 'rgba(170,152,118,.6)'; ctx.fill(); }
          continue;
        }
        if (modoJogo) {
          // arte do jogo: efeito colorido (notável pego), ícone (cinza se não pego) e a moldura do tipo; o "pop" dourado ao acender
          const idade = anim && pego ? tA - degrau(h) * anim.passo : 9999, pop = idade < 420 ? 1 - idade / 420 : 0;
          if (pop > 0) { const tam = (TAM_JOGO[n[2]] || [0, 54])[1] * cam.s * (3 + pop * 2); ctx.globalAlpha = pop; ctx.drawImage(halo('#FFD38A'), x - tam / 2, y - tam / 2, tam, tam); ctx.globalAlpha = 1; }
          if (pego && novos.has(+h) && visivel(h)) { const tam = (TAM_JOGO[n[2]] || [0, 54])[1] * cam.s * 3.4; ctx.globalAlpha = .8; ctx.drawImage(halo(NOVO_JOGO), x - tam / 2, y - tam / 2, tam, tam); ctx.globalAlpha = 1; }
          ctx.globalAlpha = !pego || visivel(h) ? 1 : 0.3;
          if (window.desenharNoJogo(ctx, x, y, cam.s, h, n, pego)) { ctx.globalAlpha = 1; continue; }
          ctx.globalAlpha = 1;
        }
        if (pego && visivel(h)) {
          // halo do nó pego; ao acender na animação ele nasce grande e volta ao tamanho ("pop")
          const idade = anim ? tA - degrau(h) * anim.passo : 9999, pop = idade < 420 ? 1 - idade / 420 : 0;
          const tam = r * ((novos.has(+h) ? 3.6 : grande ? 3.2 : 2.6) + pop * 2.4), cor = (pegos.get(+h) || 0) ? COR[pegos.get(+h)] : '#FF0037';
          ctx.globalAlpha = Math.min(1, (novos.has(+h) ? .95 : .7) + pop * .3); ctx.drawImage(halo(cor), x - tam / 2, y - tam / 2, tam, tam);
          if (pop > 0) { ctx.globalAlpha = pop; ctx.drawImage(halo('#F2F2F2'), x - tam * .4, y - tam * .4, tam * .8, tam * .8); }
          ctx.globalAlpha = 1;
        }
        if (r < 6) {   // longe: só os círculos
          ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI);
          if (pego) { ctx.globalAlpha = visivel(h) ? 1 : 0.2; ctx.fillStyle = COR[pegos.get(+h) || 0]; ctx.fill(); ctx.globalAlpha = 1; }
          else { ctx.fillStyle = n[2] === 2 ? 'rgba(170,150,140,.55)' : n[2] === 1 ? 'rgba(150,132,124,.45)' : n[2] === 4 ? 'rgba(242,242,242,.5)' : 'rgba(120,104,98,.4)'; ctx.fill(); }
          continue;
        }
        // perto: o ícone da passiva no círculo, com o anel na cor do estado
        const ws = pegos.get(+h) || 0, vis = !pego || visivel(h);
        ctx.globalAlpha = vis ? 1 : 0.25;
        window.desenharNo(ctx, x, y, r, n[5], pego ? COR[ws] : 'rgba(120,104,98,.55)', pego ? (grande ? 3 : 2) : 1, pego, redesenhar);
        ctx.shadowBlur = 0; ctx.globalAlpha = 1;
      }
      const CORJ = { unique: '#e6823c', relic: '#e6823c', rare: '#ffd45a', magic: '#8db4ff', normal: '#F2F2F2' };
      for (const [h, j] of Object.entries(joias)) {
        const n = nos[h]; if (!n) continue; const [x, y] = tela(n[0], n[1]); if (x < -60 || y < -60 || x > W + 60 || y > H + 60) continue;
        const r = Math.max(11, RAIO[3] * cam.s * 1.15), cor = CORJ[j.rar] || '#F2F2F2';
        ctx.beginPath(); ctx.arc(x, y, r + 5, 0, 2 * Math.PI); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fillStyle = '#0b0807'; ctx.fill(); ctx.clip();
        if (imgJoia[h]) ctx.drawImage(imgJoia[h], x - r * 0.95, y - r * 0.95, r * 1.9, r * 1.9);
        ctx.restore(); ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.lineWidth = Math.max(2, r * 0.14); ctx.strokeStyle = cor; ctx.shadowColor = cor; ctx.shadowBlur = 14; ctx.stroke(); ctx.shadowBlur = 0;
        if (!imgJoia[h]) { ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(x, y - r * .5); ctx.lineTo(x + r * .4, y); ctx.lineTo(x, y + r * .5); ctx.lineTo(x - r * .4, y); ctx.closePath(); ctx.fill(); }
        if (j.nome && r >= 16) { ctx.font = '600 ' + Math.round(Math.min(14, r * .5)) + 'px Poppins, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.strokeText(j.nome, x, y + r + 14); ctx.fillStyle = cor; ctx.fillText(j.nome, x, y + r + 14); ctx.textAlign = 'start'; }
      }
      if (anim) { if (tA > anim.total + 500) { anim = null; marcarVista(); window.__avAnim = null; } redesenhar(); }
      if (foco && nos[foco.h] && performance.now() < foco.ate) {
        const n = nos[foco.h], [x, y] = tela(n[0], n[1]), t = (performance.now() % 900) / 900, r = Math.max(10, RAIO[3] * cam.s * 1.05) * (1.4 + t);
        ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.lineWidth = 3; ctx.strokeStyle = `rgba(255,0,55,${1 - t})`; ctx.stroke();
        redesenhar();
      }
    }
    // clicar numa joia da lista: a árvore vai até o encaixe dela e ele pulsa
    palco.focarNo = h => {
      const n = nos[h]; if (!n || !cam) return;
      cam.x = n[0]; cam.y = n[1]; cam.s = Math.max(cam.s, esc0 * 4.5);
      foco = { h: String(h), ate: performance.now() + 3200 }; desenhar();
    };
    // ir até o círculo do centro (o retrato da ascendência)
    palco.focarCentro = () => { if (!cam) return; cam.x = 0; cam.y = 0; cam.s = Math.max(cam.s, (H * 0.42) / Math.max(1, raioCentro)); desenhar(); };
    palco.querySelectorAll('[data-ws]').forEach(bt => bt.addEventListener('click', () => {
      verWs = +bt.dataset.ws; palco.querySelectorAll('[data-ws]').forEach(x => x.classList.toggle('on', x === bt)); desenhar();
    }));
    if (jogo) window.carregarArteJogo().then(ok => { if (ok) redesenhar(); });
    palco.querySelector('.av-rever')?.addEventListener('click', () => { enquadrar(); iniciarAnim(); });
    {
      const calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, ja = window.__avAnim;
      if (ja && ja.assin === assin && performance.now() - ja.t0 < 6000) iniciarAnim(ja.t0);   // a tela foi refeita no meio: continua
      else if (!calmo && pegasN.length && !vistas.includes(assin)) iniciarAnim(performance.now() + 350);
    }
    function medir() {
      const r = palco.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      W = Math.round(r.width); H = Math.round(r.height); cv.width = W * dpr; cv.height = H * dpr;
      if (!cam) enquadrar(); desenhar();
    }
    const ro = new ResizeObserver(() => { if (!palco.isConnected) return ro.disconnect(); medir(); }); ro.observe(palco);
    cv.addEventListener('wheel', ev => {
      ev.preventDefault();
      const r = cv.getBoundingClientRect(), px = ev.clientX - r.left, py = ev.clientY - r.top, [mx, my] = mundo(px, py);
      cam.s = Math.max(esc0 * 0.35, Math.min(esc0 * 14, cam.s * (ev.deltaY < 0 ? 1.18 : 1 / 1.18)));
      cam.x = mx - (px - W / 2) / cam.s; cam.y = my - (py - H / 2) / cam.s; desenhar();
    }, { passive: false });
    let arr = null;
    cv.addEventListener('pointerdown', ev => { arr = { x: ev.clientX, y: ev.clientY, cx: cam.x, cy: cam.y }; cv.setPointerCapture(ev.pointerId); cv.classList.add('arrastando'); });
    cv.addEventListener('pointerup', () => { arr = null; cv.classList.remove('arrastando'); });
    cv.addEventListener('dblclick', () => { enquadrar(); desenhar(); });
    cv.addEventListener('pointermove', ev => {
      if (arr) { cam.x = arr.cx - (ev.clientX - arr.x) / cam.s; cam.y = arr.cy - (ev.clientY - arr.y) / cam.s; desenhar(); tip.hidden = true; return; }
      // dica do nó mais perto do cursor
      const r = cv.getBoundingClientRect(), px = ev.clientX - r.left, py = ev.clientY - r.top;
      let melhor = null, dm = 14 * 14;
      for (const a of ascTela) { const d = (a.x - px) ** 2 + (a.y - py) ** 2, lim = (a.rr + 5) ** 2; if (d < lim && d < dm) { dm = d; melhor = a.h; } }
      if (!melhor) for (const h of normais) { const n = nos[h], [x, y] = tela(n[0], n[1]), d = (x - px) ** 2 + (y - py) ** 2; if (d < dm) { dm = d; melhor = h; } }
      if (!melhor) { tip.hidden = true; return; }
      const n = nos[melhor], pego = pegos.has(+melhor), jo = joias[melhor];
      const icT = window.iconeArvore(n[5]);
      tip.classList.toggle('com-joia', !!(jo && jo.html));
      tip.innerHTML = jo && jo.html ? `<div class="av-tip-card">${jo.html}</div><small class="av-tip-enc">${nomeNo(melhor)}${pego ? ' · ' + tx('legPego') : ''}</small>` : `${jo && jo.nome ? `<div class="av-tip-joia">${jo.ic ? `<img src="${esc(jo.ic)}" alt="">` : ''}<span><b>${esc(jo.nome)}</b><small>${esc(jo.base || '')}</small></span></div>` : ''}${icT ? `<img class="av-tip-ic" src="${esc(icT.src)}" alt="">` : ''}<b>${nomeNo(melhor)}</b>${tipoTxt(n[2]) ? `<em>${tipoTxt(n[2])}</em>` : ''}${n[4].length ? `<small>${bonus(melhor).map(esc).join('<br>')}</small>` : ''}${pego ? `<i>${novos.has(+melhor) ? tx('legNovo') : tx('legPego')}${pegos.get(+melhor) ? ' · ' + tx('legArma')(pegos.get(+melhor)) : ''}</i>` : ''}`;
      tip.hidden = false;
      const tw = tip.offsetWidth, th = tip.offsetHeight;
      tip.style.left = Math.min(W - tw - 8, px + 16) + 'px'; tip.style.top = Math.min(H - th - 8, py + 16) + 'px';
    });
    cv.addEventListener('pointerleave', () => { tip.hidden = true; });
  };
})();
