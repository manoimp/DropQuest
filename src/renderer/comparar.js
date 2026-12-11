// Janelinha do Comparar item (abre ao lado do mouse, por cima do jogo). Recebe do processo principal o resultado do
// motor do PoB (src/comparar-item.js): os números da build antes e depois de trocar o item em cada slot em que ele
// cabe. Mostra o que melhora (▲ verde) e o que piora (▼ vermelho) e um selo por slot: Melhor, Pior ou Troca.
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const T = {
    pt: { rot: 'Comparar item', fechar: 'Fechar (Esc)', noLugar: 'no lugar de', vazio: 'slot vazio', melhor: 'Melhor', pior: 'Pior', troca: 'Troca', igual: 'Igual',
      nada: 'Nenhuma diferença nos números principais.', carregando: 'Comparando com a sua build…',
      rodape: (b, h) => `Cálculo do Path of Building com a build ${b ? `<b>${esc(b)}</b>` : 'do Drop Builder'}${h ? ` · ${esc(h)}` : ''}. Não muda a build: a troca é só na conta.`,
      erros: { naoItem: 'Nenhum item embaixo do mouse. Aponte para um item no jogo e aperte o atalho de novo.', semTeclado: 'Não deu para copiar o item agora.',
        semBuild: 'Abra ou importe uma build no Drop Builder: é com ela que o item é comparado.', semMotor: 'O motor do Drop Builder não está instalado. Instale em Drop Builder e tente de novo.',
        naoReconhecido: 'O Path of Building não reconheceu este item.', naoEquipavel: 'Este item não se equipa (moeda, gema ou fragmento): nada para comparar.' },
      slots: { 'Weapon 1': 'Arma', 'Weapon 2': 'Mão secundária', Helmet: 'Elmo', 'Body Armour': 'Peitoral', Gloves: 'Luvas', Boots: 'Botas', Belt: 'Cinto', Amulet: 'Amuleto', 'Ring 1': 'Anel 1', 'Ring 2': 'Anel 2', Flask: 'Frasco', Charm: 'Patuá' },
      stats: { CombinedDPS: 'DPS total', TotalEHP: 'Vida efetiva (EHP)', Life: 'Vida', EnergyShield: 'Escudo de energia', Mana: 'Mana', Spirit: 'Espírito', Armour: 'Armadura', Evasion: 'Evasão',
        FireResist: 'Resistência a fogo', ColdResist: 'Resistência a frio', LightningResist: 'Resistência a raio', ChaosResist: 'Resistência a caos', BlockChance: 'Bloqueio',
        EffectiveMovementSpeedMod: 'Velocidade de movimento', CritChance: 'Chance de crítico', Speed: 'Ataques/conjurações por s', Str: 'Força', Dex: 'Destreza', Int: 'Inteligência' } },
    en: { rot: 'Compare item', fechar: 'Close (Esc)', noLugar: 'replacing', vazio: 'empty slot', melhor: 'Better', pior: 'Worse', troca: 'Trade-off', igual: 'Same',
      nada: 'No change in the main numbers.', carregando: 'Comparing with your build…',
      rodape: (b, h) => `Path of Building calculation with ${b ? `the <b>${esc(b)}</b> build` : 'the Drop Builder build'}${h ? ` · ${esc(h)}` : ''}. The build does not change: the swap is only in the math.`,
      erros: { naoItem: 'No item under the mouse. Point at an item in the game and press the hotkey again.', semTeclado: 'Could not copy the item right now.',
        semBuild: 'Open or import a build in the Drop Builder: the item is compared with it.', semMotor: 'The Drop Builder engine is not installed. Install it in the Drop Builder and try again.',
        naoReconhecido: 'Path of Building did not recognise this item.', naoEquipavel: 'This item cannot be equipped (currency, gem or fragment): nothing to compare.' },
      slots: { 'Weapon 1': 'Weapon', 'Weapon 2': 'Off hand', Helmet: 'Helmet', 'Body Armour': 'Body armour', Gloves: 'Gloves', Boots: 'Boots', Belt: 'Belt', Amulet: 'Amulet', 'Ring 1': 'Ring 1', 'Ring 2': 'Ring 2', Flask: 'Flask', Charm: 'Charm' },
      stats: { CombinedDPS: 'Total DPS', TotalEHP: 'Effective HP (EHP)', Life: 'Life', EnergyShield: 'Energy shield', Mana: 'Mana', Spirit: 'Spirit', Armour: 'Armour', Evasion: 'Evasion',
        FireResist: 'Fire resistance', ColdResist: 'Cold resistance', LightningResist: 'Lightning resistance', ChaosResist: 'Chaos resistance', BlockChance: 'Block',
        EffectiveMovementSpeedMod: 'Movement speed', CritChance: 'Crit chance', Speed: 'Attacks/casts per s', Str: 'Strength', Dex: 'Dexterity', Int: 'Intelligence' } }
  };
  // ordem e formato de cada número (pct: é porcentagem; mult: multiplicador que vira %; forte: linha maior)
  const STATS = [['CombinedDPS', { forte: true, rel: true }], ['TotalEHP', { forte: true, rel: true }], ['Life', {}], ['EnergyShield', {}], ['Mana', {}], ['Spirit', {}],
    ['Armour', {}], ['Evasion', {}], ['FireResist', { pct: true }], ['ColdResist', { pct: true }], ['LightningResist', { pct: true }], ['ChaosResist', { pct: true }],
    ['BlockChance', { pct: true }], ['EffectiveMovementSpeedMod', { mult: true }], ['CritChance', { pct: true }], ['Speed', { dec: true }], ['Str', {}], ['Dex', {}], ['Int', {}]];
  let L = 'pt';
  const tx = k => T[L][k];
  const raiz = document.getElementById('cmp');
  const num = (v, casas) => Number(v).toLocaleString(L === 'en' ? 'en-US' : 'pt-BR', { maximumFractionDigits: casas, minimumFractionDigits: 0 });

  function linhas(antes, depois) {
    const out = [];
    for (const [k, o] of STATS) {
      const a = +antes[k] || 0, b = +depois[k] || 0;
      let d = b - a;
      if (o.mult) d *= 100;
      if (Math.abs(d) < (o.pct || o.mult ? 0.05 : o.dec ? 0.005 : 0.5)) continue;
      const sobe = d > 0, rel = o.rel && a > 0 ? ` <small>${sobe ? '+' : '−'}${num(Math.abs(d / a * 100), 1)}%</small>` : '';
      const casas = o.dec ? 2 : o.pct || o.mult ? 1 : 0, suf = o.pct || o.mult ? '%' : '';
      out.push({ k, sobe, forte: !!o.forte, html: `${sobe ? '+' : '−'}${num(Math.abs(d), casas)}${suf}${rel}` });
    }
    return out;
  }
  // selo do slot: DPS e EHP mandam; o resto desempata
  function selo(ls) {
    if (!ls.length) return 'igual';
    const de = k => { const x = ls.find(l => l.k === k); return x ? (x.sobe ? 1 : -1) : 0; };
    const forte = de('CombinedDPS') + de('TotalEHP');
    const resto = ls.filter(l => !l.forte).reduce((s, l) => s + (l.sobe ? 1 : -1), 0);
    if (forte > 0 && !ls.some(l => l.forte && !l.sobe)) return 'melhor';
    if (forte < 0 && !ls.some(l => l.forte && l.sobe)) return 'pior';
    if (forte === 0 && resto) return resto > 0 && !ls.some(l => !l.sobe) ? 'melhor' : resto < 0 && !ls.some(l => l.sobe) ? 'pior' : 'troca';
    return 'troca';
  }
  function desenhar(d) {
    L = d.idioma === 'en' ? 'en' : 'pt';
    document.documentElement.lang = L === 'en' ? 'en' : 'pt-BR';
    const it = d.item || {}, lido = d.lido || {};
    const base0 = (lido.raridade === 'Magic' ? '' : lido.base) || it.base || '';
    const nome = lido.nome || it.nome || '', base = L !== 'en' && lido.basePt && base0 === lido.base ? `${lido.basePt} (${base0})` : base0, rar = String(it.raridade || lido.raridade || '').toLowerCase();
    const cab = `<header class="cmp-cab r-${esc(rar)}"><div class="cmp-tit"><div class="cmp-rot">◆ ${tx('rot')}</div>${nome ? `<h1>${esc(nome)}</h1>` : ''}${base && base !== nome ? `<small>${esc(base)}${it.ilvl ? ' · ilvl ' + esc(it.ilvl) : ''}</small>` : ''}</div><button class="cmp-x" data-a="fechar" title="${esc(tx('fechar'))}">✕</button></header>`;
    let corpo = '';
    if (d.carregando) corpo = `<section><p class="cmp-msg"><span class="cmp-girando"></span>${tx('carregando')}</p></section>`;
    else if (d.erro) corpo = `<section><p class="cmp-msg">${esc(tx('erros')[d.erro] || d.msg || d.erro)}</p></section>`;
    else {
      let i = 0;
      corpo = (d.slots || []).map(s => {
        const ls = linhas(d.antes || {}, s.depois || {}), sl = selo(ls);
        const atual = s.atual ? `${tx('noLugar')} <b>${esc(s.atual.nome)}</b>` : tx('vazio');
        return `<section><div class="cmp-slot-cab"><span class="cmp-rot">${esc(tx('slots')[s.slot] || s.slot)}</span><span class="cmp-troca">${atual}</span><span class="cmp-selo ${sl}">${tx(sl)}</span></div>
          ${ls.length ? `<ul class="cmp-linhas">${ls.map(l => `<li class="${l.sobe ? 'sobe' : 'desce'}${l.forte ? ' forte' : ''}" style="--i:${i++}"><i>${l.sobe ? '▲' : '▼'}</i><span>${esc(tx('stats')[l.k])}</span><b>${l.html}</b></li>`).join('')}</ul>` : `<p class="cmp-nada">${tx('nada')}</p>`}</section>`;
      }).join('') + `<footer>${tx('rodape')((d.build || {}).nome, (d.build || {}).habilidade)}</footer>`;
    }
    raiz.innerHTML = cab + corpo;
    raiz.hidden = false;
    raiz.classList.remove('entra'); void raiz.offsetWidth; raiz.classList.add('entra');
    // altura do conteúdo inteiro em px de CSS (scrollHeight: sem o corte do max-height nem o scale(.98) da entrada); +2 borda, +24 respiro
    requestAnimationFrame(() => window.imp.comparar('altura', raiz.scrollHeight + 2 + 24));
  }
  window.imp.aoComparar(desenhar);
  raiz.addEventListener('click', e => { if (e.target.closest('[data-a="fechar"]')) window.imp.comparar('fechar'); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') window.imp.comparar('fechar'); });
})();
