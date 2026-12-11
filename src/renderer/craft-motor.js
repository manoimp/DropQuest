// Motor do Crafting: as regras de cada currency, essence, omen e do Abismo aplicadas a um item.
// Puro (sem tela): roda no app e nos testes (scripts/check.js). Os sorteios usam os pesos do arquivo de dados
// (estimativa da comunidade). Uso: const M = CraftMotor(dados); let item = M.novo(indiceDaBase, nivelDoItem);
//   M.aplicar(item, idDaAcao, { omens: [...], rng }) → { item, ok, msg, ... } (o item original não muda)
(function (raiz) {
  function CraftMotor(D) {
    const MODS = D.mods, BASES = D.bases, ACOES = Object.fromEntries(D.acoes.map(a => [a.id, a])), OMENS = Object.fromEntries(D.omens.map(o => [o.id, o]));
    const RUNAS = Object.fromEntries(D.runas.map(r => [r.id, r]));
    const poolDe = new Array(BASES.length);
    D.pools.forEach(p => p.bases.forEach(i => { poolDe[i] = p; }));
    const copia = o => JSON.parse(JSON.stringify(o));
    const sortearInt = (a, b, rng) => a + Math.floor(rng() * (b - a + 1));
    const ERR = (msg) => ({ ok: false, msg });

    // ---------- item ----------
    function novo(base, ilvl = 82) {
      const b = BASES[base];
      return { base, ilvl, raridade: 'normal', mods: [], implicitos: rolarStats((b.eq && b.eq.implicitStats) || [], Math.random), enchants: [], qualidade: 0, tipoQualidade: null,
        soquetes: 0, runas: [], corrompido: false, espelhado: false, gastos: {} };
    }
    function rolarStats(stats, rng) { return stats.map(([, a, b]) => sortearInt(Math.min(a, b), Math.max(a, b), rng)); }
    function novoMod(id, rng, extra) { return { id, v: rolarStats(MODS[id].stats, rng), ...(extra || {}) }; }
    const ehJoia = it => BASES[it.base].cls === 'jewels';
    function limites(it) {
      if (it.raridade === 'magic') return { prefix: 1, suffix: 1 };
      if (it.raridade === 'rare') return ehJoia(it) ? { prefix: 2, suffix: 2 } : { prefix: 3, suffix: 3 };
      return { prefix: 0, suffix: 0 };
    }
    // afixos colados (Ctrl+Alt+C) sem modificador nos dados também ocupam o lugar deles
    const conta = (it, lado) => it.mods.filter(m => (m.lado || MODS[m.id].lado) === lado).length + (it.afixosTexto || []).filter(a => a.lado === lado).length;
    const livre = (it, lado, lim) => (lim || limites(it))[lado] - conta(it, lado);
    const familias = it => new Set(it.mods.flatMap(m => m.oculto ? [] : MODS[m.id].familia));
    function maxSoquetes(it) {
      const sl = (BASES[it.base].eq || {}).socketLevels || []; let n = 0;
      for (const [qtd, nivel] of sl) if (it.ilvl >= nivel) n = Math.max(n, qtd);
      return n;
    }

    // ---------- quais modificadores podem sair, e a chance de cada um ----------
    // opcoes: { lado: 'prefix'|'suffix'|null, min: nível mínimo do modificador (orbs Greater/Perfect), lim: limites de outra raridade, catalisar }
    function elegiveis(it, op = {}) {
      const b = BASES[it.base], pool = poolDe[it.base]; if (!pool) return [];
      const lim = op.lim || limites(it), fam = familias(it);
      const out = [];
      for (const id of b.mods) {
        const m = MODS[id]; if (!m || m.tipo !== 'natural') continue;
        if (op.lado && m.lado !== op.lado) continue;
        if (m.nivel > it.ilvl || m.nivel < (op.min || 0)) continue;
        if (lim[m.lado] - conta(it, m.lado) <= 0) continue;
        if (m.familia.some(f => fam.has(f))) continue;
        let w = pool.pesos[id] || 0; if (w <= 0) continue;
        if (op.catalisar && it.tipoQualidade && it.qualidade > 0) {     // Omen of Catalysing Exaltation
          const q = D.qualidades.find(x => x.id === it.tipoQualidade), c = D.mecanicas.catalysing || {};
          if (q && m.tags.some(t => q.tags.includes(t))) w *= 1 + Math.min(it.qualidade, c.qualityThreshold || 20) * (c.perQuality || 0.2) + Math.max(0, it.qualidade - (c.qualityThreshold || 20)) * (c.perExcessQuality || 0.12);
        }
        out.push({ id, peso: w });
      }
      const tot = out.reduce((s, x) => s + x.peso, 0) || 1;
      out.forEach(x => { x.chance = x.peso / tot; });
      return out;
    }
    function sortear(lista, rng) {
      let r = rng() * lista.reduce((s, x) => s + x.peso, 0);
      for (const x of lista) { r -= x.peso; if (r <= 0) return x; }
      return lista[lista.length - 1];
    }
    function adicionarAleatorio(it, rng, op = {}) {
      const el = elegiveis(it, op); if (!el.length) return null;
      const esc = sortear(el, rng); const m = novoMod(esc.id, rng); it.mods.push(m); return m;
    }
    function remover(it, rng, op = {}) {
      // o fraturado nunca sai; o profano ainda escondido só sai sendo revelado no Poço das Almas
      let cand = it.mods.filter(m => !m.fraturado && !m.oculto);
      if (op.lado) cand = cand.filter(m => (m.lado || MODS[m.id].lado) === op.lado);
      if (op.profano) cand = cand.filter(m => m.profano);
      if (op.menorNivel && cand.length) { const n = Math.min(...cand.map(m => m.oculto ? 0 : MODS[m.id].nivel)); cand = cand.filter(m => (m.oculto ? 0 : MODS[m.id].nivel) === n); }
      if (!cand.length) return null;
      const m = cand[Math.floor(rng() * cand.length)]; it.mods.splice(it.mods.indexOf(m), 1); return m;
    }
    // mod garantido de essence / alloy / liquid emotion para esta base
    function garantidoPara(a, base) { for (const [ms, bs] of a.garantidos || []) if (bs.includes(base)) return ms; return null; }

    // ---------- omens: valem para a ação cujo nome está no gatilho deles ----------
    function omensDaAcao(a, omens) {
      const op = a.op === 'reroll-reveal' ? 'reveal' : a.op;
      return (omens || []).map(id => OMENS[id]).filter(o => o && o.gatilho === op);
    }
    const ef = (os, nome) => os.find(o => o.efeito === nome);
    const ladoDe = os => (os.find(o => /-side$/.test(o.efeito)) || {}).lado || null;

    // ---------- ações ----------
    // devolve o item novo; "usados" = omens gastos; "opcoes" = escolhas do Poço das Almas
    function aplicar(item0, acaoId, o = {}) {
      const a = ACOES[acaoId]; if (!a) return ERR('ação desconhecida');
      const rng = o.rng || Math.random, it = copia(item0), b = BASES[it.base];
      if (it.espelhado) return ERR('espelhado');
      // corrompido: só põe runa e revela profanos (o Presságio da Putrefação deixa o item corrompido com profanos ocultos)
      if (it.corrompido && !['socket', 'reveal', 'reroll-reveal', 'identify'].includes(a.op)) return ERR('corrompido');
      // não identificado: só identificar e corromper (Vaal), como no jogo
      if (it.naoId && !['identify', 'vaal'].includes(a.op)) return ERR('nao-identificado');
      const os = omensDaAcao(a, o.omens), usados = os.map(x => x.id);
      const min = a.min || 0;
      const fim = (extra) => { it.gastos[acaoId] = (it.gastos[acaoId] || 0) + 1; delete it.propsTexto; return { ok: true, item: it, usados, ...(extra || {}) }; };
      switch (a.op) {
        case 'identify':
          if (!it.naoId) return ERR('ja-identificado');
          if (it.unico) rolarUnico(it, rng, true);
          it.naoId = false; return fim();
        case 'transmute':
          if (it.raridade !== 'normal') return ERR('precisa-normal');
          it.raridade = 'magic'; if (!adicionarAleatorio(it, rng, { min })) return ERR('sem-mod'); return fim();
        case 'augment':
          if (it.raridade !== 'magic') return ERR('precisa-magico');
          if (it.mods.length >= 2) return ERR('cheio');
          if (!adicionarAleatorio(it, rng, { min })) return ERR('sem-mod'); return fim();
        case 'regal': {
          if (it.raridade !== 'magic') return ERR('precisa-magico');
          it.raridade = 'rare'; if (!adicionarAleatorio(it, rng, { min, lado: ladoDe(os) })) return ERR('sem-mod'); return fim();
        }
        case 'alchemy': {
          if (it.raridade !== 'normal' && it.raridade !== 'magic') return ERR('precisa-normal-magico');
          it.raridade = 'rare'; it.mods = it.mods.filter(m => m.fraturado);
          const lim = limites(it), max = ladoDe(os);
          if (max) for (let i = 0; i < lim[max] && it.mods.length < 4; i++) adicionarAleatorio(it, rng, { lado: max });
          while (it.mods.length < 4 && adicionarAleatorio(it, rng, {})) {}
          return fim();
        }
        case 'exalt': {
          if (it.raridade !== 'rare') return ERR('precisa-raro');
          const n = (ef(os, 'add-count') || {}).qtd || 1, lado = ladoDe(os), catalisar = !!ef(os, 'catalyse');
          let feitos = 0; for (let i = 0; i < n; i++) if (adicionarAleatorio(it, rng, { min, lado, catalisar })) feitos++;
          if (!feitos) return ERR('cheio');
          if (catalisar) { it.qualidade = 0; it.tipoQualidade = null; }
          return fim();
        }
        case 'chaos': {
          if (it.raridade !== 'rare') return ERR('precisa-raro');
          const lado = ladoDe(os);
          const fora = remover(it, rng, { lado, menorNivel: !!ef(os, 'remove-lowest') }); if (!fora) return ERR('nada-remover');
          adicionarAleatorio(it, rng, { min }); return fim({ removido: fora.id });
        }
        case 'annul': {
          if (it.raridade === 'normal') return ERR('precisa-magico-raro');
          const n = (ef(os, 'remove-count') || {}).qtd || 1, lado = ladoDe(os), profano = !!ef(os, 'remove-desecrated');
          let tirados = 0; for (let i = 0; i < n; i++) if (remover(it, rng, { lado, profano })) tirados++;
          if (!tirados) return ERR('nada-remover'); return fim();
        }
        case 'divine':
          // único: sorteia de novo os valores dos modificadores (as escolhas da lista ficam)
          if (it.unico) { if (!it.uModelo) return ERR('sem-mods'); rolarUnico(it, rng, false); return fim(); }
          if (!it.mods.length) return ERR('sem-mods');
          it.mods.forEach(m => { if (!m.fraturado && !m.oculto) m.v = rolarStats(MODS[m.id].stats, rng); });
          it.implicitos = rolarStats((b.eq && b.eq.implicitStats) || [], rng); return fim();
        case 'fracture': {
          if (it.raridade !== 'rare' || it.mods.length < 4) return ERR('precisa-4-mods');
          if (it.mods.some(m => m.fraturado)) return ERR('ja-fraturado');
          const c = it.mods.filter(m => !m.oculto); c[Math.floor(rng() * c.length)].fraturado = true; return fim();
        }
        case 'essence-upgrade': {
          if (it.raridade !== 'magic') return ERR('precisa-magico');
          const ms = garantidoPara(a, it.base); if (!ms) return ERR('base-errada');
          it.raridade = 'rare'; const id = ms[Math.floor(rng() * ms.length)];
          if (familias(it).has(MODS[id].familia[0]) || livre(it, MODS[id].lado) <= 0) return ERR('sem-espaco');
          it.mods.push(novoMod(id, rng)); return fim();
        }
        case 'essence-replace': case 'alloy': {
          if (it.raridade !== 'rare') return ERR('precisa-raro');
          const ms = garantidoPara(a, it.base); if (!ms) return ERR('base-errada');
          const id = ms[Math.floor(rng() * ms.length)], m = MODS[id];
          const lado = ladoDe(os);
          // tira um aleatório (do lado do omen, se houver); se a família do garantido já está no item, tira esse
          const mesma = it.mods.find(x => !x.fraturado && !x.oculto && MODS[x.id].familia.some(f => m.familia.includes(f)));
          if (mesma) it.mods.splice(it.mods.indexOf(mesma), 1);
          else if (!remover(it, rng, { lado })) return ERR('nada-remover');
          if (livre(it, m.lado) <= 0) { const sobra = remover(it, rng, { lado: m.lado }); if (!sobra) return ERR('sem-espaco'); }
          it.mods.push(novoMod(id, rng, a.op === 'alloy' ? { liga: true } : a.cat === 'liquid' ? { criado: true } : null)); return fim();
        }
        case 'quality': case 'infuse': {
          const alvo = (a.gear || {}).target, cls = b.cls;
          const casa = alvo === 'martial' ? /swords|axes|maces|spears|daggers|quarterstaves|flails|bows|crossbows|talismans/.test(cls)
            : alvo === 'caster' ? /wands|staves|sceptres|foci/.test(cls) : alvo === 'armour' ? /body|helmets|gloves|boots|shields|bucklers/.test(cls) : true;
          if (!casa) return ERR('base-errada');
          const maxQ = (b.eq || {}).maxQuality || 20;
          if (a.op === 'quality') {
            if (it.qualidade >= maxQ) return ERR('qualidade-max');
            it.qualidade = Math.min(maxQ, it.qualidade + (it.raridade === 'normal' ? 5 : it.raridade === 'magic' ? 2 : 1));
          } else {                               // infusor Vaal: passa do máximo em até 10, com chance de corromper
            it.qualidade = Math.min(maxQ + 10, Math.max(it.qualidade, maxQ) + sortearInt(1, 10, rng));
            if (rng() < 0.25) it.corrompido = true;
          }
          return fim();
        }
        case 'catalyst': {
          const q = D.qualidades.find(x => x.id === (a.gear || {}).qualityType);
          if (!q || !q.classes.includes(b.cls)) return ERR('base-errada');
          if (it.tipoQualidade !== q.id) { it.tipoQualidade = q.id; it.qualidade = 0; }
          if (it.qualidade >= 20) return ERR('qualidade-max');
          it.qualidade = Math.min(20, it.qualidade + (it.raridade === 'normal' ? 5 : it.raridade === 'magic' ? 2 : 1));
          return fim();
        }
        case 'socket-add':
          // Orbe do Artífice: arma marcial, varinha, cajado ou armadura (o cetro não)
          if (!/swords|axes|maces|spears|daggers|quarterstaves|flails|bows|crossbows|talismans|wands|staves|body|helmets|gloves|boots|shields|bucklers|foci/.test(b.cls)) return ERR('base-errada');
          if (it.soquetes >= maxSoquetes(it)) return ERR('soquetes-max');
          it.soquetes++; return fim();
        case 'socket': {
          const r = RUNAS[(a.gear || {}).socketable]; if (!r) return ERR('runa');
          if (it.runas.length >= it.soquetes) return ERR('sem-soquete-livre');
          if (!r.efeitos.some(e => e.classes.includes(b.cls))) return ERR('base-errada');
          it.runas.push(r.id); return fim();
        }
        case 'vaal': {
          // resultado imprevisível: nada muda, ganha um encantamento de corrupção, os valores são sorteados de novo
          // ou ganha um soquete a mais (acima do máximo). Em todos os casos o item fica corrompido.
          const r = rng(), en = b.enchants || [];
          let res = 'nada';
          if (r < 0.25) res = 'nada';
          else if (r < 0.5 && en.length) { const id = en[Math.floor(rng() * en.length)]; it.enchants = [{ id, v: rolarStats(D.enchants[id].stats, rng) }]; res = 'encanto'; }
          else if (r < 0.75) { it.mods.forEach(m => { if (!m.fraturado && !m.oculto) m.v = rolarStats(MODS[m.id].stats, rng); }); if (it.unico && it.uModelo) rolarUnico(it, rng, false); res = 'valores'; }
          else if (maxSoquetes(it) > 0 || it.soquetes > 0) { it.soquetes++; res = 'soquete'; }
          it.corrompido = true; return fim({ vaal: res });
        }
        case 'mirror': it.espelhado = true; return fim();
        case 'desecrate': {
          // osso: põe um modificador profano escondido (revelado depois no Poço das Almas)
          if (it.raridade !== 'rare') return ERR('precisa-raro');
          const putrefacao = !!ef(os, 'desecrate-putrefy');
          if (!putrefacao && it.mods.some(m => m.oculto)) return ERR('ja-profano');
          const g = a.alvo, cls = b.cls;
          const casa = g === 'weapon' ? /swords|axes|maces|spears|daggers|quarterstaves|flails|bows|crossbows|talismans|wands|staves|sceptres|quivers/.test(cls)
            : g === 'jewellery' ? /rings|amulets|belts/.test(cls) : g === 'armour' ? /body|helmets|gloves|boots|shields|bucklers|foci/.test(cls) : g === 'jewel' ? cls === 'jewels' : false;
          if (!casa) return ERR('base-errada');
          if (a.max && it.ilvl > a.max) return ERR('nivel-alto');
          if (putrefacao) {
            // Presságio da Putrefação: troca todos os modificadores (o fraturado fica) por profanos ocultos até encher
            // os espaços (até 6) e corrompe o item; cada um é revelado depois no Poço das Almas
            it.mods = it.mods.filter(m => m.fraturado);
            const lim = limites(it);
            for (const ld of ['prefix', 'suffix']) for (let i = livre(it, ld, lim); i > 0; i--) it.mods.push({ id: null, oculto: true, profano: true, lado: ld, faccao: null, ossoMin: a.min || 0 });
            it.corrompido = true; return fim({ putrefacao: true });
          }
          const lado = ladoDe(os) || (livre(it, 'prefix') > 0 && (livre(it, 'suffix') <= 0 || rng() < 0.5) ? 'prefix' : 'suffix');
          if (livre(it, lado) <= 0) return ERR('cheio');
          const fac = (ef(os, 'desecrate-faction') || {}).faccao || null;
          it.mods.push({ id: null, oculto: true, profano: true, lado, faccao: fac, ossoMin: a.min || 0 });
          return fim();
        }
        case 'reveal': case 'reroll-reveal': {
          const oc = it.mods.find(m => m.oculto); if (!oc) return ERR('nada-revelar');
          // Omen of Abyssal Echoes ativo na hora de revelar: dá direito a sortear as opções de novo uma vez
          if (a.op === 'reveal') { if (oc.opcoes) return ERR('ja-revelado'); oc.eco = !!ef(os, 'reveal-reroll'); }
          else if (!oc.eco) return ERR('sem-eco');
          const opcoes = opcoesReveal(it, oc, rng);
          if (a.op === 'reroll-reveal') oc.eco = false;
          oc.opcoes = opcoes; return fim({ opcoes });
        }
        default: return ERR('nao-suportado');
      }
    }
    // ---------- joias únicas ----------
    // caem NÃO identificadas; ao identificar, sorteiam o que vem de lista (notável, pedra angular, gema...) e os valores
    const UNICOS = new Map((D.unicos || []).map(u => [u.id, u])), POOLS = D.poolsUnicos || {};
    function novoUnico(id, ilvl) {
      const u = UNICOS.get(id); if (!u) return null;
      const bi = BASES.findIndex(b => b.id === u.base); if (bi < 0) return null;
      const it = novo(bi, ilvl); it.raridade = 'unique'; it.unico = id; it.nomeJogo = u.nome.en; it.naoId = true; it.corrompido = !!u.corrompido;
      return it;
    }
    const FAIXA = /\((-?\d+(?:\.\d+)?)\s*[-–]\s*(-?\d+(?:\.\d+)?)\)/g;
    // novo = sorteia também as escolhas de lista; senão, só os valores (Orbe Divino, Vaal)
    function rolarUnico(it, rng, novo) {
      const u = UNICOS.get(it.unico); if (!u) return;
      if (novo || !it.uModelo) {
        const mod = u.linhas.map(l => ({ en: l.en, pt: l.pt || null }));
        for (const s of u.sorteios || []) {
          let pool = (POOLS[s.pool] || []).slice();
          for (let i = 0; i < (s.qtd || 1) && pool.length; i++) {
            const k = Math.floor(rng() * pool.length), x = pool.splice(k, 1)[0];
            mod.push({ en: s.en.replace('{x}', x.en), pt: x.pt ? s.pt.replace('{x}', x.pt) : (s.pt === '{x}' ? null : s.pt.replace('{x}', x.en)), profano: !!s.profano, encanto: !!s.encanto });
          }
        }
        it.uModelo = mod;
      }
      // os mesmos números nos dois idiomas, na ordem em que as faixas aparecem
      const nums = [];
      const rola = (lo, hi) => { const a = Math.min(+lo, +hi), b = Math.max(+lo, +hi), dec = /\./.test(lo + hi); const v = a + rng() * (b - a); return dec ? Math.round(v * 10) / 10 : Math.round(v); };
      const en = it.uModelo.map(l => l.en.replace(FAIXA, (m, lo, hi) => { const v = rola(lo, hi); nums.push(v); return String(v); }));
      let k = 0; const pt = it.uModelo.map(l => l.pt ? l.pt.replace(FAIXA, (m, lo, hi) => String(nums[k] != null ? nums[k++] : rola(lo, hi))) : null);
      it.uLinhas = it.uModelo.map((l, i) => ({ en: en[i], pt: pt[i], profano: l.profano, encanto: l.encanto }));
    }
    // Poço das Almas: 3 opções do grupo profano desta base (mesmo lado, sem repetir família, até o nível do item)
    function opcoesReveal(it, oc, rng) {
      const pool = poolDe[it.base]; if (!pool) return [];
      // regra do Abismo: o item só precisa de uma parte do nível do modificador (0,4 = 40%)
      const fracAbismo = (D.mecanicas || {}).abyssMarkMinimumLevelFraction ?? 1;
      const fam = familias(it);
      let cands = Object.entries(pool.profanos || {}).map(([id, w]) => ({ id, peso: w, m: MODS[id] }))
        .filter(x => x.m && x.m.lado === oc.lado && x.m.nivel * fracAbismo <= it.ilvl && x.m.nivel >= (oc.ossoMin || 0) && !x.m.familia.some(f => fam.has(f)) && (!oc.faccao || x.m.faccao === oc.faccao));
      const ops = [];
      for (let i = 0; i < 3 && cands.length; i++) { const e = sortear(cands, rng); ops.push(e.id); cands = cands.filter(x => !x.m.familia.some(f => e.m.familia.includes(f))); }
      return ops;
    }
    // escolher uma das opções reveladas
    function escolherReveal(item0, modId, rng = Math.random) {
      const it = copia(item0), oc = it.mods.find(m => m.oculto); if (!oc || !(oc.opcoes || []).includes(modId)) return ERR('opcao');
      it.mods.splice(it.mods.indexOf(oc), 1, novoMod(modId, rng, { profano: true })); return { ok: true, item: it };
    }
    // modo "montar o item": pôr e tirar modificadores à mão
    function porMod(item0, modId, rng = Math.random) {
      const it = copia(item0), m = MODS[modId]; if (!m) return ERR('mod');
      if (it.raridade === 'normal') it.raridade = 'magic';
      if (livre(it, m.lado) <= 0 && it.raridade === 'magic') it.raridade = 'rare';
      if (livre(it, m.lado) <= 0) return ERR('cheio');
      if (familias(it).has(m.familia[0])) return ERR('familia');
      it.mods.push(novoMod(modId, rng)); return { ok: true, item: it };
    }
    function tirarMod(item0, i) { const it = copia(item0); it.mods.splice(i, 1); if (!it.mods.length && it.raridade !== 'normal') it.raridade = 'normal'; return { ok: true, item: it }; }
    function fraturarMod(item0, i) { const it = copia(item0); if (it.mods[i]) it.mods[i].fraturado = !it.mods[i].fraturado; return { ok: true, item: it }; }

    // ---------- texto dos modificadores ----------
    const H = {
      negate: v => -v, divide_by_one_hundred: v => v / 100, divide_by_ten_1dp_if_required: v => Math.round(v) / 10,
      per_minute_to_per_second: v => Math.round(v / 60 * 10) / 10, per_minute_to_per_second_2dp_if_required: v => Math.round(v / 60 * 100) / 100
    };
    // linhas de um conjunto (mod, encanto, implícito, runa) com os valores sorteados, no idioma pedido
    function linhas(def, valores, L) {
      const ds = (def.mostra && (def.mostra[L] || def.mostra.en)) || null;
      if (!ds) return ((def.texto && (def.texto[L] || def.texto.en)) || []);
      return ds.map(d => d.text.replace(/\{(\d+)(?::([^}]*))?\}/g, (_, n, f) => {
        const k = d.stats[+n]; let v = k != null && k >= 0 ? valores[k] : 0;
        for (const h of d.handlers || []) if (H[h.name] && (h.index == null || h.index === +n)) v = H[h.name](v);
        return f === '+d' ? (v >= 0 ? '+' + v : String(v)) : String(v);
      }));
    }
    const faixa = (def, L) => (def.texto && (def.texto[L] || def.texto.en)) || [];
    // texto de um stat solto (implícito) no idioma: usa o modelo de um modificador que tem só esse stat
    let porStat = null;
    function modeloStat(stat, L) {
      if (!porStat) { porStat = {}; for (const m of Object.values(MODS)) if (m.stats.length === 1 && m.mostra && m.mostra.pt && m.mostra.pt.length === 1 && !(m.stats[0][0] in porStat)) porStat[m.stats[0][0]] = m; }
      return porStat[stat] || null;
    }
    function implicitosTexto(it, L) {
      const b = BASES[it.base], st = (b.eq && b.eq.implicitStats) || [];
      if (!st.length) return (b.implicitos && (b.implicitos[L] || b.implicitos.en)) || [];
      // sem tradução no arquivo: monta pelo modelo do stat (um stat por linha)
      const semTraducao = L !== 'en' && (!b.implicitos || !b.implicitos[L] || b.implicitos[L].join() === (b.implicitos.en || []).join());
      if (semTraducao && st.every(([s]) => modeloStat(s, L))) return st.map(([s], i) => linhas(modeloStat(s, L), [it.implicitos[i]], L)[0]);
      const t = (b.implicitos && (b.implicitos[L] || b.implicitos.en)) || [];
      // o texto do implícito vem com a faixa "(6–15)": troca pela rolagem
      let i = 0; return t.map(l => l.replace(/\((-?\d+(?:\.\d+)?)[–-](-?\d+(?:\.\d+)?)\)/g, () => String(it.implicitos[i++] ?? '')));
    }
    function runaTexto(rid, it, L) {
      const r = RUNAS[rid], e = r && r.efeitos.find(x => x.classes.includes(BASES[it.base].cls));
      return e ? linhas(e, e.stats.map(s => s[1]), L) : [];
    }

    // ---------- chance de acertar um alvo com uma ação (a próxima tentativa) ----------
    // sorteio de número fixo: a mesma conta dá o mesmo resultado toda vez que a janelinha abre
    function rngFixo(seed) {
      let s = seed >>> 0;
      return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    }
    // Alquimia (sorteia 4 modificadores, sem repetir família e respeitando 3 prefixos / 3 sufixos):
    // chance de cada modificador VIR NO ITEM, contada simulando a orbe muitas vezes com as mesmas regras do motor
    const cacheNoItem = new Map();
    function chanceNoItem(it, acaoId, omens, alvos, n = 3000) {
      const a = ACOES[acaoId]; if (!a || a.op !== 'alchemy') return null;
      const chave = JSON.stringify([acaoId, it.base, it.ilvl, it.raridade, it.mods.map(m => [m.id, !!m.fraturado]), omens || [], alvos || []]);
      if (cacheNoItem.has(chave)) return cacheNoItem.get(chave);
      const fixos = new Set(it.mods.filter(m => m.fraturado).map(m => m.id)), vezes = {}, rng = rngFixo(20261209);
      const quer = new Set(alvos || []);
      let ok = 0, acertos = 0;
      if (!podeUsar(it, acaoId)) return null;
      // a mesma regra do caso 'alchemy' de aplicar() (sem repetir família, até 3 prefixos / 3 sufixos), mas com a lista de
      // candidatos calculada uma vez só e sem copiar o item: fica rápido para a janelinha
      const max = ladoDe(omensDaAcao(a, omens)), base0 = it.mods.filter(m => m.fraturado).map(m => ({ id: m.id, lado: m.lado }));
      const x0 = { base: it.base, ilvl: it.ilvl, raridade: 'rare', mods: base0 }, lim = limites(x0);
      const cand = elegiveis(x0).map(c => ({ id: c.id, peso: c.peso, lado: MODS[c.id].lado, fam: MODS[c.id].familia }));
      const lado0 = { prefix: conta(x0, 'prefix'), suffix: conta(x0, 'suffix') };
      for (let i = 0; i < n; i++) {
        const usadas = new Set(), lados = { ...lado0 }, saiu = [];
        const sorteiaUm = soLado => {
          let tot = 0; const ok2 = [];
          for (const c of cand) if ((!soLado || c.lado === soLado) && lados[c.lado] < lim[c.lado] && !c.fam.some(f => usadas.has(f))) { ok2.push(c); tot += c.peso; }
          if (!ok2.length) return false;
          let r = rng() * tot, e = ok2[ok2.length - 1]; for (const c of ok2) { r -= c.peso; if (r <= 0) { e = c; break; } }
          saiu.push(e.id); lados[e.lado]++; e.fam.forEach(f => usadas.add(f)); return true;
        };
        if (max) for (let k = 0; k < lim[max] && base0.length + saiu.length < 4; k++) sorteiaUm(max);
        while (base0.length + saiu.length < 4 && sorteiaUm(null)) {}
        ok++;
        let acertou = false;
        for (const id of saiu) { vezes[id] = (vezes[id] || 0) + 1; if (quer.has(id)) acertou = true; }
        if (acertou) acertos++;
      }
      const out = ok ? { sorteios: Math.max(0, 4 - fixos.size), porMod: Object.fromEntries(Object.entries(vezes).map(([id, c]) => [id, c / ok])), alvo: acertos / ok } : null;
      if (cacheNoItem.size > 40) cacheNoItem.clear();
      cacheNoItem.set(chave, out); return out;
    }
    // Anulação e Fratura: chance de cada modificador do item ser o escolhido (sorteio igual entre os que podem)
    function chanceDeTirar(it, acaoId, omens) {
      const a = ACOES[acaoId]; if (!a || !['annul', 'fracture'].includes(a.op) || !podeUsar(it, acaoId)) return null;
      const os = omensDaAcao(a, omens), out = {};
      if (a.op === 'fracture') { const c = it.mods.map((m, i) => [m, i]).filter(([m]) => !m.oculto); c.forEach(([, i]) => { out[i] = 1 / c.length; }); return out; }
      const n = (ef(os, 'remove-count') || {}).qtd || 1, lado = ladoDe(os), profano = !!ef(os, 'remove-desecrated');
      let c = it.mods.map((m, i) => [m, i]).filter(([m]) => !m.fraturado && !m.oculto);
      if (lado) c = c.filter(([m]) => (m.lado || MODS[m.id].lado) === lado);
      if (profano) c = c.filter(([m]) => m.profano);
      c.forEach(([, i]) => { out[i] = Math.min(n, c.length) / c.length; });
      return out;
    }
    function chanceAlvo(it, acaoId, alvos, omens) {
      const a = ACOES[acaoId]; if (!a || !alvos.length) return null;
      if (a.op === 'alchemy') {     // chance de pelo menos um alvo vir no item (modificadores da mesma família não saem juntos)
        const r = chanceNoItem(it, acaoId, omens, alvos); return r ? r.alvo : null;
      }
      let base = it;
      if (a.op === 'transmute' && it.raridade === 'normal') base = { ...it, raridade: 'magic' };
      else if (a.op === 'regal' && it.raridade === 'magic') base = { ...it, raridade: 'rare' };
      else if (!['augment', 'exalt', 'chaos'].includes(a.op)) return null;
      const os = omensDaAcao(a, omens);
      const el = elegiveis(base, { min: a.min || 0, lado: ladoDe(os), catalisar: !!ef(os, 'catalyse') });
      return el.filter(x => alvos.includes(x.id)).reduce((s, x) => s + x.chance, 0);
    }

    // a ação pode ser usada neste item agora? (para o filtro "só currency utilizável")
    function podeUsar(it, acaoId) { const r = aplicar(it, acaoId, { rng: () => 0.5 }); return r.ok; }

    return { garantidoPara, novoUnico, UNICOS, novo, aplicar, escolherReveal, porMod, tirarMod, fraturarMod, elegiveis, chanceNoItem, chanceDeTirar, limites, maxSoquetes, linhas, faixa, implicitosTexto, runaTexto, chanceAlvo, podeUsar, omensDaAcao,
      MODS, BASES, ACOES, OMENS, RUNAS, poolDe };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { CraftMotor }; else raiz.CraftMotor = CraftMotor;
})(typeof window !== 'undefined' ? window : globalThis);
