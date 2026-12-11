// Meu farm (nível Intermediário): as contas da tela, sem Electron, para rodar no painel e nos testes.
//   mapas    · média dos últimos 5 mapas, mapas de hoje e o mapa atual (do Drop Atlas, src/map-device.js)
//   loot     · os itens que a pessoa checou hoje com o Price Check (Ctrl+D), com o preço quando houver
//   build    · avisos do resumo do Drop Builder (resistência abaixo do máximo, vida baixa)
//   lembretes· falas do Jarvimp em tom de lembrete ("Hey, se…"); nenhuma abre tela
// O app não sabe tudo o que caiu no mapa: o loot é só o que passou pelo Price Check, nunca "lucro do mapa".
(function (raiz) {
  const diaDe = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  // md: estado do Drop Atlas (mapDevice.estado()); sessao vem do mais novo para o mais velho
  function resumoMapas(md, agora = Date.now()) {
    const s = (md && md.sessao) || [], hoje = diaDe(agora);
    const ult = s.slice(0, 5), media5 = ult.length ? Math.round(ult.reduce((t, r) => t + (r.tempo || 0), 0) / ult.length) : null;
    const ant = s.slice(5, 10), mediaAnt = ant.length === 5 ? Math.round(ant.reduce((t, r) => t + (r.tempo || 0), 0) / 5) : null;
    const deHoje = s.filter(r => r.fim && diaDe(r.fim) === hoje);
    return { media5, n5: ult.length, difAnt: media5 != null && mediaAnt != null ? media5 - mediaAnt : null, hojeN: deHoje.length, hojeMs: deHoje.reduce((t, r) => t + (r.tempo || 0), 0),
      atual: md && md.atual ? { nome: md.atual.nome, nivel: md.atual.nivel, tempo: md.atual.tempo } : null, ultimo: s[0] || null };
  }
  // loot do dia: { dia, itens: [{ nome, raridade, hora, preco: { valor, moeda } | null }] } (mais novo primeiro, até 30)
  function registrarLoot(loot, ev, agora = Date.now()) {
    const dia = diaDe(agora), l = loot && loot.dia === dia ? { dia, itens: [...loot.itens] } : { dia, itens: [] };
    if (!ev) return l;
    if (ev.tipo === 'item' && ev.nome) {
      const nome = String(ev.nome).slice(0, 80), u = l.itens[0];
      if (u && u.nome === nome && agora - u.hora < 15e3) l.itens[0] = { ...u, hora: agora, preco: ev.preco || u.preco };   // Ctrl+D de novo no mesmo item
      else l.itens.unshift({ nome, raridade: ev.raridade || '', hora: agora, preco: ev.preco || null });
    }
    if (ev.tipo === 'preco' && l.itens[0] && ev.preco && ev.preco.valor != null) l.itens[0] = { ...l.itens[0], preco: { valor: ev.preco.valor, moeda: ev.preco.moeda } };
    l.itens = l.itens.slice(0, 30);
    return l;
  }
  const lootDeHoje = (loot, agora = Date.now()) => loot && loot.dia === diaDe(agora) ? loot.itens : [];
  // avisos do resumo da build (as chaves do Path of Building); 75% é o máximo de resistência do PoE2
  const RES = [['FireResist', 'fogo', 'fire'], ['ColdResist', 'gelo', 'cold'], ['LightningResist', 'raio', 'lightning']];
  function avisosBuild(st) {
    if (!st) return [];
    const av = [];
    for (const [k, pt, en] of RES) if (typeof st[k] === 'number' && st[k] < 75) av.push({ id: k, pt: `Resistência a ${pt} em ${Math.round(st[k])}%, abaixo do máximo (75%)`, en: `${en[0].toUpperCase() + en.slice(1)} resistance at ${Math.round(st[k])}%, below the cap (75%)` });
    return av;
  }
  // lembretes do Jarvimp no farm. r: resumoMapas; ativa: id da estratégia; top: ranking do Top 5 (pode faltar)
  // temAtlas: false quando o Drop Atlas não tem nenhuma árvore guardada (undefined = ainda não sabe)
  function lembretes(r, ativa, top, nomeMec, temAtlas) {
    const f = [];
    const u = r && r.ultimo;
    if (u && r.media5 && r.n5 >= 3 && u.tempo - r.media5 > 30e3) f.push({ id: 'lento', pt: `Hey, o último mapa foi ${Math.round((u.tempo - r.media5) / 1000)} s mais lento que a sua média. Se estiver morrendo, confere as resistências.`, en: `Hey, your last map was ${Math.round((u.tempo - r.media5) / 1000)} s slower than your average. If you keep dying, check your resistances.` });
    if (r && r.hojeN >= 8) f.push({ id: 'bau', pt: `Já foram ${r.hojeN} mapas hoje. Se o baú encheu, faz o Price Check do que juntou.`, en: `${r.hojeN} maps today already. If your stash is full, price check what you collected.` });
    const it = ativa && (top || []).find(x => x.id === ativa);
    if (it && it.tendencia < -10) f.push({ id: 'caiu', pt: `Hey, ${nomeMec || ativa} caiu ${Math.round(-it.tendencia)}% na semana. Se quiser, olha o que está subindo no Top 5.`, en: `Hey, ${nomeMec || ativa} dropped ${Math.round(-it.tendencia)}% this week. If you want, check what is rising in Top 5.` });
    if (ativa && temAtlas === false) f.push({ id: 'criar', pt: 'Hey, se ainda não tem uma árvore do Atlas para esse farm, clica em Criar estratégia: eu abro o Drop Atlas na Nova estratégia.', en: 'Hey, if you do not have an Atlas tree for this farm yet, click Create strategy: I open Drop Atlas on New strategy.' });
    if (ativa) f.push({ id: 'atlas', pt: `Se ainda não colocou os pontos de ${nomeMec || ativa} no Atlas, eles aceleram esse farm.`, en: `If you have not put ${nomeMec || ativa} points in the Atlas yet, they speed up this farm.` });
    else f.push({ id: 'escolher', pt: 'Hey, escolha uma mecânica no Top 5 e clique em Farmar esta: eu monto a sua estratégia passo a passo.', en: 'Hey, pick a mechanic in Top 5 and click Farm this: I set up your strategy step by step.' });
    return f;
  }
  // marca curta do código do PoB: o resumo da build só vale para a build que foi calculada
  const hashCodigo = s => { let h = 5381; const t = String(s || '').trim(); for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return t ? (h >>> 0).toString(36) + ':' + t.length : ''; };
  const api = { diaDe, resumoMapas, registrarLoot, lootDeHoje, avisosBuild, lembretes, hashCodigo };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.Farm = api;
})(typeof window !== 'undefined' ? window : globalThis);
