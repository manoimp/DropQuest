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

    function ler(texto) {
      // linha recuada no tooltip do PoB vem com um espaço invisível (U+3164) na frente: some junto com os espaços
      const bruto = String(texto || '').replace(/\r/g, '').split('\n').map(l => l.replace(/^[\sㅤ⠀ᅟᅠ]+|[\sㅤ⠀]+$/g, ''));
      if (!bruto.some(l => /^Item Class:|^Rarity:/i.test(l))) return { ok: false, msg: 'nao-e-item' };
      const blocos = []; let atual = [];
      for (const l of bruto) { if (/^-{4,}$/.test(l)) { if (atual.length) blocos.push(atual); atual = []; } else if (l) atual.push(l); }
      if (atual.length) blocos.push(atual);
      const cab = blocos[0] || [], ral = (cab.find(l => /^Rarity:/i.test(l)) || '').split(':')[1] || '';
      const raridade = { normal: 'normal', magic: 'magic', rare: 'rare', unique: 'unique' }[ral.trim().toLowerCase()] || 'normal';
      const nomes = cab.filter(l => !/^(Item Class|Rarity):/i.test(l));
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
      let ladoAvancado = null;
      for (const bl of blocos.slice(1)) {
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
        for (let i = 0; i < linhas.length;) {
          let l = linhas[i];
          const av = /^\{\s*(Prefix|Suffix|Implicit|Desecrated|Unique|Corruption)?\s*Modifier/i.exec(l);   // Ctrl+Alt+C
          if (av || /^\{/.test(l)) { ladoAvancado = av && /prefix/i.test(av[1] || '') ? 'prefix' : av && /suffix/i.test(av[1] || '') ? 'suffix' : null; i++; continue; }
          // implícito, encantamento e runa: ficam exatamente como vieram (a cópia sai igual ao item original)
          if (/\((implicit|enchant|rune)\)$/i.test(l)) { const k = /\(implicit\)$/i.test(l) ? 'implicito' : /\(enchant\)$/i.test(l) ? 'encant' : 'runa'; (it.fixas = it.fixas || []).push({ t: l.replace(/\s*\((implicit|enchant|rune)\)$/i, ''), k }); i++; continue; }
          if (/^(Corrupted|Mirrored|Unidentified)$/i.test(l)) { it.corrompido = it.corrompido || /Corrupted/i.test(l); it.espelhado = it.espelhado || /Mirrored/i.test(l); i++; continue; }
          const frat = /\(fractured\)$/i.test(l), prof = /\(desecrated\)$/i.test(l), crafted = /\(crafted\)$/i.test(l);
          const limpas = linhas.map(x => x.replace(/\s*\((fractured|desecrated|crafted|augmented)\)$/i, '').replace(/^\{.*\}$/, ''));
          const ok = raridade === 'unique' ? null : acharMod(limpas, i, ladoAvancado ? cands.filter(id => MODS[id].lado === ladoAvancado) : cands);
          if (ok) {
            it.mods.push({ id: ok.id, v: ok.v, ...(frat ? { fraturado: true } : {}), ...(prof ? { profano: true } : {}), ...(crafted ? { criado: true } : {}) });
            if (!ok.cabe) avisos.push('valor-fora: ' + l);
            i += ok.usa;
          } else { it.extras.push(l.replace(/\s*\((fractured|desecrated|crafted)\)$/i, '')); i++; }
          ladoAvancado = null;
        }
      }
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
      const uni = it.naoId ? ['Unidentified'] : (it.uLinhas || []).map(l => l.en + (l.encanto ? ' (enchant)' : l.profano ? ' (desecrated)' : ''));
      const linhas = [...mods, ...uni.filter(l => l !== 'Unidentified'), ...(it.extras || [])]; if (linhas.length) blocos.push(linhas);
      if (it.naoId) blocos.push(['Unidentified']);
      if (it.corrompido) blocos.push(['Corrupted']);
      return blocos.map(x => x.join(String.fromCharCode(10))).join(String.fromCharCode(10) + '--------' + String.fromCharCode(10));
    }
    return { ler, escrever };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { CraftTexto }; else raiz.CraftTexto = CraftTexto;
})(typeof window !== 'undefined' ? window : globalThis);
