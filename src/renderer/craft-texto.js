// Clonar item: lê o texto que o Path of Exile 2 copia com Ctrl+C em cima de um item (ou Ctrl+Alt+C, o avançado)
// e monta o mesmo item para o Crafting: base, raridade, nível, qualidade, soquetes, implícitos e cada modificador
// com o valor que ele tem. O modificador é achado pelo texto do próprio arquivo de dados (inglês, como o jogo copia):
// o número que bate na faixa de um tier decide o tier. Linha que não bate com nada fica guardada como texto.
// Puro: roda no app e nos testes (scripts/check.js). Uso: CraftTexto(D, M).ler(texto) → { ok, item, avisos } | { ok:false, msg }
(function (raiz) {
  function CraftTexto(D, M) {
    const MODS = D.mods, BASES = D.bases;
    const NUM = '([+-]?\\d+(?:\\.\\d+)?)';
    const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const INV = { negate: v => -v, divide_by_one_hundred: v => Math.round(v * 100), divide_by_ten_1dp_if_required: v => Math.round(v * 10),
      per_minute_to_per_second: v => Math.round(v * 60), per_minute_to_per_second_2dp_if_required: v => Math.round(v * 60) };

    // modelos de linha de cada modificador (inglês): [{ re, stats, handlers }]
    const cacheModelo = {};
    function modelos(id) {
      if (cacheModelo[id]) return cacheModelo[id];
      const d = MODS[id], ds = (d.mostra && d.mostra.en) || [];
      return (cacheModelo[id] = ds.map(x => {
        const ordem = [];
        const re = escRe(x.text).replace(/\\\{(\d+)(?::[^}]*)?\\\}/g, (_, n) => { ordem.push(+n); return NUM; });
        return { re: new RegExp('^' + re + '$', 'i'), ordem, stats: x.stats, handlers: x.handlers || [] };
      }));
    }
    // tenta casar as linhas do item (a partir de "i") com um modificador; devolve os valores e quantas linhas usou
    function casar(id, linhas, i) {
      const ms = modelos(id); if (!ms.length || i + ms.length > linhas.length) return null;
      const d = MODS[id], v = d.stats.map(s => null);
      for (let k = 0; k < ms.length; k++) {
        const m = ms[k].re.exec(linhas[i + k]); if (!m) return null;
        ms[k].ordem.forEach((n, j) => {
          const idx = ms[k].stats[n]; if (idx == null || idx < 0) return;
          let val = parseFloat(m[j + 1]);
          for (const h of ms[k].handlers) if (INV[h.name] && (h.index == null || h.index === n)) val = INV[h.name](val);
          v[idx] = val;
        });
      }
      // stats que não aparecem no texto (fixos): o meio da faixa
      d.stats.forEach((s, k) => { if (v[k] == null) v[k] = s[1] === s[2] ? s[1] : Math.round((s[1] + s[2]) / 2); });
      // o valor precisa caber na faixa do tier (com folga de arredondamento)
      const cabe = d.stats.every((s, k) => v[k] >= Math.min(s[1], s[2]) - 1 && v[k] <= Math.max(s[1], s[2]) + 1);
      return { id, v, usa: ms.length, cabe };
    }
    function acharMod(linhas, i, cands) {
      let melhor = null;
      for (const id of cands) {
        const r = casar(id, linhas, i); if (!r) continue;
        if (r.cabe && (!melhor || !melhor.cabe || r.usa > melhor.usa)) melhor = r; else if (!melhor) melhor = r;
      }
      return melhor;
    }

    // cabeçalho do Ctrl+Alt+C (Advanced Item Description): { Prefix Modifier "Nome" (Tier: 3) — Tags }
    // → lado, tier, nome e o tipo (implícito, único, encantamento, runa, profano, criado, fraturado)
    function lerCab(l) {
      const m = /^\{\s*([^"{}]*?)\bModifier\b\s*(?:"([^"]*)")?\s*(?:\((?:Tier|Rank|Nível|Nivel):\s*(\d+)\))?/i.exec(l);
      if (!m) return null;
      const w = m[1].toLowerCase();
      return { lado: /prefix/.test(w) ? 'prefix' : /suffix/.test(w) ? 'suffix' : null, tier: m[3] ? +m[3] : null, nome: m[2] || '',
        tipo: /implicit|corruption/.test(w) ? 'implicit' : /unique/.test(w) ? 'unique' : /enchant/.test(w) ? 'enchant' : /rune|socket/.test(w) ? 'rune' : null,
        profano: /desecrated/.test(w), criado: /crafted/.test(w), frat: /fractured/.test(w) };
    }
    // "+75(70-84) to maximum Life" (Ctrl+Alt+C traz a faixa do tier colada no número) → "+75 to maximum Life"
    const semFaixa = l => l.replace(/(\d)\(\s*[+-]?\d+(?:\.\d+)?\s*[-–—]\s*[+-]?\d+(?:\.\d+)?\s*\)/g, '$1');
    // texto de descrição do jogo (não é modificador): joia, patuá, frasco, relíquia...
    const DESCRICAO = /^(Place into an allocated|Right click to|Can only hold charges|Refill at Wells|Used when|Can be used|Charms are|Item modifiers affect|Only one|Travel to this Map|Place in a|This item can be)/i;
    // texto do patuá/frasco pelo nome da base (o patuá vai para os encaixes de patuá do Crafting)
    function lerPatua(nomes, classe) {
      if (!/charm/i.test(classe)) return null;
      const alvo = nomes.join(' ').toLowerCase();
      let melhor = null;
      for (const p of D.patuas || []) { const n = String((p.nome || {}).en || '').toLowerCase(); if (n && alvo.includes(n) && (!melhor || n.length > melhor.n.length)) melhor = { p, n }; }
      return melhor ? melhor.p : null;
    }
    // runa / núcleo de alma por trás de uma linha "(rune)": o texto da runa nesta base, com o número igual ou
    // multiplicado (duas runas iguais no mesmo item somam numa linha só)
    const nums = s => (String(s).match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
    const molde = s => String(s).replace(/[+-]?\d+(?:\.\d+)?/g, '#').toLowerCase().trim();
    // a runa (ou núcleo de alma, ídolo) de uma linha "(rune)": compara o texto com cada runa na classe do item.
    // "N% increased effect of Socketed Items" no item aumenta o número (5% vira 6% com +29%); "Bound: ..." é o mesmo efeito
    // vinculado. Mais de um soquete com a mesma runa vem somado numa linha só (k soquetes).
    function acharRuna(it, l, livres, mult = 1) {
      if (!M.runaTexto || !M.RUNAS) return null;
      const lt = String(l).replace(/^(Bound|Bonded):\s*/i, ''), mo = molde(lt), nv = nums(lt); let melhor = null;
      for (const rid of Object.keys(M.RUNAS)) {
        const ls = M.runaTexto(rid, it, 'en'); if (ls.length !== 1 || molde(ls[0]) !== mo) continue;
        const rv = nums(ls[0]); if (rv.length !== nv.length || !rv.length) continue;
        for (let k = 1; k <= livres; k++) {
          const bate = [1, mult].some(m => rv.every((x, j) => Math.abs(Math.floor(x * k * m + 1e-9) - nv[j]) < 0.01 || Math.abs(x * k * m - nv[j]) < 0.01 || Math.abs(Math.round(x * k * m) - nv[j]) < 0.01));
          if (bate) { if (!melhor || k < melhor.k) melhor = { rid, k }; break; }
        }
      }
      if (melhor) return melhor;
      // runa de distorção (Warping): "Can roll Destruction modifiers" = a runa que liga a influência no item
      const dist = /^Can roll (.+?) modifiers$/i.exec(lt);
      if (dist) { const src = 'RuneWarping' + dist[1].replace(/\s+/g, '') + 'Influence', r = Object.values(M.RUNAS).find(x => x.src === src); if (r) return { rid: r.id, k: 1 }; }
      // fora da lista da classe do item (dados que ainda não marcam a classe): a runa cujo efeito, em qualquer classe, dá
      // exatamente esse texto, se houver uma só (ou uma só vinculada, quando a linha vem com "Bound:")
      const bound = /^(Bound|Bonded):/i.test(String(l)), achou = new Set();
      for (const r of Object.values(M.RUNAS)) for (const e of r.efeitos || []) {
        const ls = M.linhas ? M.linhas(e, e.stats.map(x => x[1]), 'en') : []; if (ls.length !== 1 || molde(ls[0]) !== mo) continue;
        const rv = nums(ls[0]); if (rv.length === nv.length && [1, mult].some(m => rv.every((x, j) => Math.abs(Math.round(x * m) - nv[j]) < 0.01 || Math.abs(Math.floor(x * m + 1e-9) - nv[j]) < 0.01))) achou.add(r.id);
      }
      let cand = [...achou]; if (bound && cand.some(id => M.RUNAS[id].vinculada)) cand = cand.filter(id => M.RUNAS[id].vinculada);
      return cand.length === 1 ? { rid: cand[0], k: 1 } : null;
    }

    function ler(texto) {
      // linha recuada no tooltip do PoB vem com um espaço invisível (U+3164) na frente: some junto com os espaços
      const bruto = String(texto || '').replace(/\r/g, '').split('\n').map(l => l.replace(/\s*\(Not supported in PoB yet\)/gi, '').replace(/^[\sㅤ⠀ᅟᅠ]+|[\sㅤ⠀]+$/g, ''));   // o aviso do PoB não é do jogo: sai
      if (!bruto.some(l => /^Item Class:|^Rarity:/i.test(l))) return { ok: false, msg: 'nao-e-item' };
      const blocos = []; let atual = [];
      for (const l of bruto) { if (/^-{4,}$/.test(l)) { if (atual.length) blocos.push(atual); atual = []; } else if (l) atual.push(l); }
      if (atual.length) blocos.push(atual);
      const cab = blocos[0] || [], ral = (cab.find(l => /^Rarity:/i.test(l)) || '').split(':')[1] || '';
      const raridade = { normal: 'normal', magic: 'magic', rare: 'rare', unique: 'unique' }[ral.trim().toLowerCase()] || 'normal';
      const nomes = cab.filter(l => !/^(Item Class|Rarity):/i.test(l));
      const classeTxt = ((cab.find(l => /^Item Class:/i.test(l)) || '').split(':')[1] || '').trim();
      // patuá (Charm) e frasco (Flask) não são bases do Crafting: o patuá vai para os encaixes de patuá
      const patua = lerPatua(nomes, classeTxt);
      if (patua) return { ok: true, patua, nome: nomes[0] || patua.nome.en, avisos: [] };
      if (/charm/i.test(classeTxt)) return { ok: false, msg: 'patua-desconhecido' };
      if (/flask/i.test(classeTxt)) return { ok: false, msg: 'frasco' };
      // a base: no raro é a 2ª linha; no mágico o nome tem prefixo/sufixo em volta da base (a mais longa que cabe)
      const porNome = new Map(BASES.map((b, i) => [b.nome.en.toLowerCase(), i]));
      let base = -1;
      for (const n of [...nomes].reverse()) { const i = porNome.get(n.toLowerCase()); if (i != null) { base = i; break; } }
      if (base < 0) {
        const alvo = nomes.join(' ').toLowerCase();
        let melhor = '';
        for (const [n, i] of porNome) if (alvo.includes(n) && n.length > melhor.length) { melhor = n; base = i; }
      }
      if (base < 0) return { ok: false, msg: 'base-desconhecida' };
      const b = BASES[base], it = M.novo(base, 82);
      it.raridade = raridade; it.mods = []; it.extras = []; it.nomeJogo = raridade === 'rare' || raridade === 'unique' ? nomes[0] : '';
      const avisos = [];
      const cands = [...b.mods.filter(id => MODS[id]), ...Object.keys(MODS).filter(id => MODS[id].tipo !== 'natural' && !b.mods.includes(id))];
      const avancado = bruto.some(l => lerCab(l));   // copiado com Ctrl+Alt+C
      it.afixosTexto = [];
      for (const bl0 of blocos.slice(1)) {
        const bl = bl0.map(semFaixa);
        // descrição do jogo (joia: "Place into an allocated Jewel Socket..."): não é modificador
        if (bl.every(l => DESCRICAO.test(l))) continue;
        // no Ctrl+Alt+C, um bloco sem nenhum cabeçalho nem marca (implicit/rune...) depois dos modificadores é o texto de lore do único
        if (avancado && raridade === 'unique' && !bl.some(l => /^\{/.test(l) || /\((implicit|enchant|rune|crafted|fractured|desecrated)\)$/i.test(l)) && !bl.some(l => /^[^:]+:\s*\S/.test(l)) && !bl.some(l => /^(Corrupted|Mirrored|Unidentified)$/i.test(l))) continue;
        // propriedades e requisitos: só o que o Crafting usa
        if (bl.some(l => /^Item Level:/i.test(l))) { const m = /^Item Level:\s*(\d+)/i.exec(bl.find(l => /^Item Level:/i.test(l))); it.ilvl = +m[1]; continue; }
        if (/^Requires|^Requirements:/i.test(bl[0])) { const m = /Level:?\s*(\d+)/i.exec(bl.join(' ')); if (m) it.reqTexto = +m[1]; continue; }
        if (/^Sockets:/i.test(bl[0])) { it.soquetes = (bl[0].match(/\bS\b/g) || []).length; continue; }
        if (bl.some(l => /^Quality:/i.test(l)) || bl.some(l => /^(Armour|Evasion Rating|Energy Shield|Physical Damage|Attacks per Second|Critical Hit Chance|Block chance|Spirit|Elemental Damage|Chaos Damage|Reload Time|Charm Slots|Limited to|Radius):/i.test(l))) {
          const q = bl.find(l => /^Quality:/i.test(l)); if (q) it.qualidade = Math.min(30, parseInt(q.replace(/[^\d]/g, ''), 10) || 0);
          // os valores do item como vieram (armadura, evasão, escudo...): o cartão mostra igual enquanto o item não for mexido
          const pt = bl.filter(l => !/^Quality:/i.test(l) && /^[^:]+:\s*\S/.test(l)).map(l => l.replace(/\s*\((augmented|unmet)\)\s*$/i, ''));
          if (pt.length) it.propsTexto = [...(it.propsTexto || []), ...pt];
          continue;
        }
        if (bl.every(l => /^(Corrupted|Mirrored|Unidentified|Note:|Split)/i.test(l))) { it.corrompido = bl.some(l => /^Corrupted/i.test(l)); it.espelhado = bl.some(l => /^Mirrored/i.test(l)); continue; }
        // implícitos, encantamentos e runas: (implicit) (enchant) (rune)
        const linhas = bl.map(l => l.replace(/\s*—\s*Unscalable Value$/i, ''));
        const MARCAS = /\s*\((fractured|desecrated|crafted|augmented)\)$/i;
        let cabMod = null;   // o cabeçalho do Ctrl+Alt+C que vale para as linhas de baixo (até o próximo)
        for (let i = 0; i < linhas.length;) {
          const l = linhas[i];
          const h = lerCab(l);
          if (h || /^\{/.test(l)) { cabMod = h; i++; continue; }
          if (DESCRICAO.test(l)) { i++; continue; }
          // implícito, encantamento e runa: ficam exatamente como vieram (a cópia sai igual ao item original)
          const marca = /\((implicit|enchant|rune)\)$/i.exec(l), kCab = cabMod && { implicit: 'implicito', enchant: 'encant', rune: 'runa' }[cabMod.tipo];
          if (marca || kCab) { const k = marca ? { implicit: 'implicito', enchant: 'encant', rune: 'runa' }[marca[1].toLowerCase()] : kCab; (it.fixas = it.fixas || []).push({ t: l.replace(/\s*\((implicit|enchant|rune)\)$/i, ''), k }); i++; continue; }
          if (/^(Corrupted|Mirrored|Unidentified|Fractured Item|Desecrated Item)$/i.test(l)) { it.corrompido = it.corrompido || /Corrupted/i.test(l); it.espelhado = it.espelhado || /Mirrored/i.test(l); i++; continue; }
          const frat = /\(fractured\)$/i.test(l) || !!(cabMod && cabMod.frat), prof = /\(desecrated\)$/i.test(l) || !!(cabMod && cabMod.profano), crafted = /\(crafted\)$/i.test(l) || !!(cabMod && cabMod.criado);
          // modificador do único: o texto dele (o cartão mostra traduzido, sem itálico)
          if (raridade === 'unique' || (cabMod && cabMod.tipo === 'unique')) { it.extras.push(l.replace(MARCAS, '')); i++; continue; }
          const limpas = linhas.map(x => x.replace(MARCAS, '').replace(/^\{.*\}$/, ''));
          const lado = cabMod && cabMod.lado;
          const ok = acharMod(limpas, i, lado ? cands.filter(id => MODS[id].lado === lado) : cands);
          if (ok) {
            it.mods.push({ id: ok.id, v: ok.v, ...(frat ? { fraturado: true } : {}), ...(prof ? { profano: true } : {}), ...(crafted ? { criado: true } : {}), ...(cabMod && cabMod.tier ? { tierJogo: cabMod.tier } : {}), ...(cabMod && cabMod.nome ? { nomeJogo: cabMod.nome } : {}) });
            if (!ok.cabe) avisos.push('valor-fora: ' + l);
            i += ok.usa;
          } else if (lado) {
            // classificado pelo cabeçalho (prefixo/sufixo e tier), mas sem modificador conhecido nos dados: fica com a
            // marca P/S e o tier, e as linhas dele até o próximo cabeçalho
            const lin = []; while (i < linhas.length && !/^\{/.test(linhas[i])) lin.push(linhas[i++].replace(MARCAS, ''));
            it.afixosTexto.push({ lado, tier: cabMod.tier || null, nome: cabMod.nome || '', linhas: lin, ...(frat ? { fraturado: true } : {}), ...(prof ? { profano: true } : {}), ...(crafted ? { criado: true } : {}) });
          } else { it.extras.push(l.replace(MARCAS, '')); i++; }
        }
      }
      // runas e núcleos de alma: cada linha "(rune)" vira a runa engastada no soquete (o cartão mostra o conteúdo de cada um)
      const rs = (it.fixas || []).filter(x => x.k === 'runa');
      const mEf = /(\d+(?:\.\d+)?)% increased effect of Socketed Items/i.exec(bruto.join('\n')), multSoq = mEf ? 1 + +mEf[1] / 100 : 1;
      if (rs.length) {
        it.runas = []; delete it.runasTxt; const sobra = [];
        for (const x of rs) {
          const livres = Math.max(it.soquetes || 0, rs.length) - it.runas.length;
          const r = livres > 0 ? acharRuna(it, x.t, livres, multSoq) : null;
          // o texto colado fica junto (com o número do jogo, já com o efeito aumentado do item)
          if (r) for (let k = 0; k < r.k; k++) { it.runas.push(r.rid); (it.runasTxt = it.runasTxt || [])[it.runas.length - 1] = x.t; } else sobra.push(x);
        }
        it.fixas = (it.fixas || []).filter(x => x.k !== 'runa' || sobra.includes(x));
        it.soquetes = Math.max(it.soquetes || 0, it.runas.length + sobra.length);
      }
      // implícito colado: o valor dele vai para o cálculo (em vez do sorteado pela base nova)
      const ims = (it.fixas || []).filter(x => x.k === 'implicito'), est = (b.eq && b.eq.implicitStats) || [];
      if (ims.length && est.length === ims.length && ims.every(x => nums(x.t).length === 1)) it.implicitos = ims.map(x => nums(x.t)[0]);
      if (!it.afixosTexto.length) delete it.afixosTexto;
      // sem dados do Crafting para único: fica só como texto (dá para guardar e comparar, não para craftar)
      if (raridade === 'magic' && it.mods.length > 2) it.raridade = 'rare';
      return { ok: true, item: it, avisos };
    }
    // o caminho de volta: o item do Crafting escrito como o jogo copia (Ctrl+C), em inglês, para o Drop Builder
    // (o Path of Building lê esse texto do mesmo jeito que lê um item colado do jogo)
    function escrever(it) {
      const b = BASES[it.base], L = 'en', R = { normal: 'Normal', magic: 'Magic', rare: 'Rare', unique: 'Unique' }[it.raridade] || 'Normal';
      const blocos = [];
      const cab = ['Item Class: ' + b.classe.en, 'Rarity: ' + R];
      if (it.raridade === 'rare' || it.raridade === 'unique') cab.push(it.nomeJogo || 'DropQuest Craft');
      cab.push(b.nome.en); blocos.push(cab);
      if (it.qualidade) blocos.push(['Quality: +' + it.qualidade + '%']);
      if (it.soquetes) blocos.push(['Sockets: ' + Array(it.soquetes).fill('S').join(' ')]);
      blocos.push(['Item Level: ' + it.ilvl]);
      const fx = it.fixas || [], de = k => fx.filter(x => x.k === k).map(x => x.t);
      const imp = fx.length ? de('implicito') : M.implicitosTexto(it, L); if (imp.length) blocos.push(imp.map(l => l + ' (implicit)'));
      if (de('runa').length) blocos.push(de('runa').map(l => l + ' (rune)'));
      if (de('encant').length) blocos.push(de('encant').map(l => l + ' (enchant)'));
      const ench = (it.enchants || []).flatMap(e => M.linhas(D.enchants[e.id], e.v, L)); if (ench.length) blocos.push(ench.map(l => l + ' (enchant)'));
      const runas = (it.runas || []).flatMap(r => M.runaTexto(r, it, L)); if (runas.length) blocos.push(runas.map(l => l + ' (rune)'));
      const lado = m => m.lado || (MODS[m.id] || {}).lado;
      const mods = it.mods.filter(m => !m.oculto && MODS[m.id]).sort((x, y) => (lado(x) === 'prefix' ? 0 : 1) - (lado(y) === 'prefix' ? 0 : 1))
        .flatMap(m => M.linhas(MODS[m.id], m.v, L).map(l => l + (m.fraturado ? ' (fractured)' : m.profano ? ' (desecrated)' : '')));
      // afixos do Ctrl+Alt+C sem modificador nos dados: entram com os outros (prefixos antes dos sufixos)
      for (const a of (it.afixosTexto || []).slice().sort((x, y) => (x.lado === 'prefix' ? 0 : 1) - (y.lado === 'prefix' ? 0 : 1)))
        mods.push(...a.linhas.map(l => l + (a.fraturado ? ' (fractured)' : a.profano ? ' (desecrated)' : '')));
      const uni = it.naoId ? ['Unidentified'] : (it.uLinhas || []).map(l => l.en + (l.encanto ? ' (enchant)' : l.profano ? ' (desecrated)' : ''));
      const linhas = [...mods, ...uni.filter(l => l !== 'Unidentified'), ...(it.extras || [])]; if (linhas.length) blocos.push(linhas);
      if (it.naoId) blocos.push(['Unidentified']);
      if (it.corrompido) blocos.push(['Corrupted']);
      return blocos.map(x => x.join(String.fromCharCode(10))).join(String.fromCharCode(10) + '--------' + String.fromCharCode(10));
    }
    // "Vincular ao slot": as linhas que ficaram sem classificação tentam de novo com todos os modificadores dos dados
    // (inclusive fora da base e fora da faixa); o que achar vira prefixo/sufixo com o tier; o resto continua como texto
    function encaixar(item) {
      const it = JSON.parse(JSON.stringify(item)), linhas = (it.extras || []).map(semFaixa), b = BASES[it.base];
      const todos = [...b.mods.filter(id => MODS[id]), ...Object.keys(MODS).filter(id => !b.mods.includes(id))];
      it.extras = []; it.afixosTexto = it.afixosTexto || [];
      for (let i = 0; i < linhas.length;) {
        const r = acharMod(linhas, i, todos);
        if (r) { it.mods.push({ id: r.id, v: r.v }); i += r.usa; } else { it.extras.push(linhas[i]); i++; }
      }
      if (!it.afixosTexto.length) delete it.afixosTexto;
      if (it.raridade === 'magic' && it.mods.length > 2) it.raridade = 'rare';
      return it;
    }
    // ---------- jogo em português ----------
    // O Ctrl+C do jogo em PT-BR ("Classe do Item: Lanças", "Raridade: Raro", linhas em português) volta para o texto do
    // jogo em inglês, linha por linha, para o mesmo leitor acima. pt = { moldes, bases, chave } (itens-pt.json + o molde).
    // Linha sem molde fica como veio (aparece igual, só não vira modificador conhecido).
    function dePortugues(texto, pt) {
      const linhas = String(texto || '').replace(/\r/g, '').split('\n');
      if (!linhas.some(l => /^(Classe d[eo] Item|Raridade)\s*:/i.test(l.trim()))) return texto;   // já está em inglês
      const moldes = (pt && pt.moldes) || {}, chave = (pt && pt.chave) || (t => t), sem = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
      // molde PT → chave EN e a ordem dos números
      const inv = new Map();
      for (const [en, p] of Object.entries(moldes)) { const ordem = []; String(p).replace(/\{(\d+)\}/g, (m, i) => { ordem.push(+i); return m; }); const k = chave(String(p).replace(/\{\d+\}/g, '0')); if (!inv.has(k)) inv.set(k, { en, ordem }); }
      const NUM = /\(\s*[+-]?\d+(?:[.,]\d+)?\s*[–-]\s*[+-]?\d+(?:[.,]\d+)?\s*\)|[+-]?\d+(?:[.,]\d+)?/g;
      const modEn = l => {
        const x = inv.get(chave(l)); if (!x) return l;
        const ns = l.match(NUM) || [], en = []; x.ordem.forEach((i, k) => { en[i] = ns[k]; });
        let n = 0; const r = x.en.replace(/#/g, () => { const v = en[n++]; return v != null ? String(v).replace(/^\+/, '').replace(/(\d),(\d)/g, '$1.$2') : '0'; });
        return r.charAt(0).toUpperCase() + r.slice(1);   // o molde guarda em minúsculas
      };
      // nomes: bases e classes do Crafting (pt → en), mais as bases do itens-pt.json
      const base = new Map(), classe = new Map();
      for (const b of D.bases) { if (b.nome && b.nome.pt) base.set(sem(b.nome.pt), b.nome.en); if (b.classe && b.classe.pt) classe.set(sem(b.classe.pt), b.classe.en); }
      for (const [en, p] of Object.entries((pt && pt.bases) || {})) if (!base.has(sem(p))) base.set(sem(p), en);
      const RAR = { normal: 'Normal', magico: 'Magic', magica: 'Magic', raro: 'Rare', rara: 'Rare', unico: 'Unique', unica: 'Unique' };
      const PROP = { qualidade: 'Quality', 'dano fisico': 'Physical Damage', 'dano elemental': 'Elemental Damage', 'dano de caos': 'Chaos Damage', 'dano de fogo': 'Fire Damage', 'dano de frio': 'Cold Damage', 'dano de raio': 'Lightning Damage',
        'chance de acerto critico': 'Critical Hit Chance', 'chance de critico': 'Critical Hit Chance', 'ataques por segundo': 'Attacks per Second', 'tempo de recarga': 'Reload Time', armadura: 'Armour', 'evasao': 'Evasion Rating', 'indice de evasao': 'Evasion Rating',
        'escudo de energia': 'Energy Shield', 'chance de bloqueio': 'Block chance', 'espirito': 'Spirit', 'salvaguarda runica': 'Runic Ward', 'limitado a': 'Limited to', raio: 'Radius', soquetes: 'Sockets', engastes: 'Sockets' };
      const MARCA = { 'implicito': 'implicit', runa: 'rune', encantamento: 'enchant', fraturado: 'fractured', criado: 'crafted', profanado: 'desecrated', aumentado: 'augmented' };
      const out = []; let bloco = 0, nomes = 0;
      for (const bruta of linhas) {
        const l = bruta.trim();
        if (/^-{4,}$/.test(l)) { bloco++; out.push(bruta); continue; }
        let m;
        if ((m = /^(?:Classe d[eo] Item)\s*:\s*(.+)$/i.exec(l))) { out.push('Item Class: ' + (classe.get(sem(m[1])) || m[1])); continue; }
        if ((m = /^Raridade\s*:\s*(.+)$/i.exec(l))) { out.push('Rarity: ' + (RAR[sem(m[1])] || m[1])); continue; }
        if (bloco === 0) { nomes++; out.push(base.get(sem(l)) || l); continue; }   // nome do item e base
        if ((m = /^(?:N[ií]vel do Item)\s*:\s*(.+)$/i.exec(l))) { out.push('Item Level: ' + m[1]); continue; }
        if ((m = /^(?:Requer|Requisitos)\s*:?\s*(.*)$/i.exec(l))) { out.push('Requires: ' + m[1].replace(/N[ií]vel/gi, 'Level').replace(/\bFor\b/g, 'Str').replace(/\bDes\b/g, 'Dex').replace(/\bInt\b/g, 'Int')); continue; }
        if (/^Corrompid[oa]$/i.test(l)) { out.push('Corrupted'); continue; }
        if ((m = /^\{(.*)\}$/.exec(l))) {   // cabeçalho do Ctrl+Alt+C
          let h = m[1].replace(/\b(?:Modificador\s+)?Prefixo(?:\s+Modificador)?\b/i, 'Prefix Modifier').replace(/\b(?:Modificador\s+)?Sufixo(?:\s+Modificador)?\b/i, 'Suffix Modifier')
            .replace(/\b(?:Modificador\s+)?Impl[ií]cito(?:\s+Modificador)?\b/i, 'Implicit Modifier').replace(/\b(?:Modificador\s+)?[ÚU]nico(?:\s+Modificador)?\b/i, 'Unique Modifier').replace(/\b(?:Modificador\s+de\s+)?Runa\b/i, 'Rune Modifier')
            .replace(/\b(?:Grau|Classifica[çc][ãa]o|N[ií]vel)\s*:/gi, 'Tier:').replace(/\bCriado\b/i, 'Crafted').replace(/\bProfanado\b/i, 'Desecrated').replace(/\bFraturado\b/i, 'Fractured');
          out.push('{' + h + '}'); continue;
        }
        // propriedade "Nome: valor"
        if ((m = /^([^:{}]{2,40}):\s*(.+)$/.exec(l)) && PROP[sem(m[1])]) { out.push(PROP[sem(m[1])] + ': ' + m[2].replace(/\(aumentad[oa]\)/i, '(augmented)').replace(/(\d)\.(\d{3})/g, '$1$2').replace(/(\d),(\d)/g, '$1.$2')); continue; }
        // linha de modificador, com a marca do fim ("(runa)", "(implícito)"...) e "Vinculado:" na frente
        const mk = /\s*\(([^()]+)\)$/.exec(l), marca = mk && MARCA[sem(mk[1])];
        let corpo = marca ? l.slice(0, mk.index) : l, pre = '';
        const vi = /^Vinculad[oa]\s*:\s*(.+)$/i.exec(corpo); if (vi) { pre = 'Bonded: '; corpo = vi[1]; }
        out.push(pre + corpo.split(' / ').map(modEn).join(' / ') + (marca ? ' (' + marca + ')' : ''));
      }
      return out.join('\n');
    }
    return { ler, escrever, encaixar, dePortugues };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { CraftTexto }; else raiz.CraftTexto = CraftTexto;
})(typeof window !== 'undefined' ? window : globalThis);
