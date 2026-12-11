// Ajustes → Banco de Dados: o botão "Atualizar Banco de Dados" (src/banco-dados.js faz o trabalho no processo
// principal). Mostra o progresso por fonte (RePoE, POE2WAY, poe2db, Path of Exile 2 Wiki, vaal.tools) e, no fim, o
// resumo do que entrou de novo por categoria, com os ícones. painel.js chama window.secaoBanco() e window.ligarBanco().
(() => {
  const TX = {
    pt: {
      tit: 'Banco de Dados', sub: 'Saiu patch novo? Atualize aqui os itens do app: bases, únicos, gemas, runas, núcleos de alma, ídolos, currencies, essências e presságios, com ícone, descrição e tudo o que cada um tem.',
      btn: 'Atualizar Banco de Dados', rodando: 'Atualizando…', parar: 'Parar', reiniciar: 'Reiniciar o app', pasta: 'Abrir pasta', restaurar: 'Voltar aos dados do app',
      restaurarConf: 'Apagar o banco baixado e voltar aos dados que vêm com o app?',
      nunca: 'Usando os dados que vêm com o app.', ultima: (q, v) => `Última atualização: ${q}${v ? ' · jogo ' + v : ''}`,
      calma: 'Baixa com calma, um pedido por vez, e guarda na sua pasta de dados. Leva alguns minutos; se uma fonte falhar, os dados dela continuam os de antes.',
      st: { espera: 'na fila', rodando: 'baixando', ok: 'pronto', parcial: 'pronto, com falhas', falhou: 'falhou · dados anteriores mantidos', pulou: 'pulada' },
      fonteDesc: { repoe: 'arte dos itens e gemas', poe2way: 'crafting, únicos e nomes em PT-BR', poe2db: 'descrições e tags em PT-BR', wiki: 'ficha completa de cada item', vaal: 'versão do jogo e novidades do patch' },
      itens: n => `${n} itens`, faltam: n => `faltam ${n} descrições: continuam na próxima vez`,
      fim: 'Banco atualizado.', fimReiniciar: 'O Price check e a Economia usam os dados novos depois de reiniciar o app.',
      cancelado: 'Atualização parada. Nada foi trocado.', erro: e => `Não deu para atualizar (${e}). Os dados de antes continuam valendo.`,
      novos: 'O que entrou de novo', semNovos: 'Nenhum item novo desde a última atualização.', primeira: 'Comparado com os dados que vêm com o app.',
      alterados: n => `${n} alterados`, total: n => `${n} no total`, mais: n => `+${n}`,
      patch: (r, n, a, x) => `Patch ${r}: ${n} novos · ${a} alterados · ${x} removidos (vaal.tools)`,
      cat: { bases: 'Bases', unicos: 'Únicos', gemas: 'Gemas', runas: 'Runas', nucleos: 'Núcleos de alma', idolos: 'Ídolos', currencies: 'Currencies', essencias: 'Essências', pressagios: 'Presságios' },
      credito: 'Fontes: RePoE, POE2WAY, poe2db, Path of Exile 2 Wiki e vaal.tools. Path of Exile 2 é da Grinding Gear Games.'
    },
    en: {
      tit: 'Database', sub: 'New patch out? Update the app items here: bases, uniques, gems, runes, soul cores, idols, currencies, essences and omens, with icon, description and everything each one has.',
      btn: 'Update Database', rodando: 'Updating…', parar: 'Stop', reiniciar: 'Restart the app', pasta: 'Open folder', restaurar: 'Back to the app data',
      restaurarConf: 'Delete the downloaded database and go back to the data bundled with the app?',
      nunca: 'Using the data bundled with the app.', ultima: (q, v) => `Last update: ${q}${v ? ' · game ' + v : ''}`,
      calma: 'Downloads calmly, one request at a time, and saves to your data folder. Takes a few minutes; if a source fails, its previous data stays.',
      st: { espera: 'queued', rodando: 'downloading', ok: 'done', parcial: 'done, with failures', falhou: 'failed · previous data kept', pulou: 'skipped' },
      fonteDesc: { repoe: 'item art and gems', poe2way: 'crafting, uniques and PT-BR names', poe2db: 'PT-BR descriptions and tags', wiki: 'full sheet of each item', vaal: 'game version and patch news' },
      itens: n => `${n} items`, faltam: n => `${n} descriptions left: next time`,
      fim: 'Database updated.', fimReiniciar: 'Price check and Economy use the new data after restarting the app.',
      cancelado: 'Update stopped. Nothing was replaced.', erro: e => `Could not update (${e}). The previous data still applies.`,
      novos: 'What is new', semNovos: 'No new items since the last update.', primeira: 'Compared with the data bundled with the app.',
      alterados: n => `${n} changed`, total: n => `${n} total`, mais: n => `+${n}`,
      patch: (r, n, a, x) => `Patch ${r}: ${n} new · ${a} changed · ${x} removed (vaal.tools)`,
      cat: { bases: 'Bases', unicos: 'Uniques', gemas: 'Gems', runas: 'Runes', nucleos: 'Soul cores', idolos: 'Idols', currencies: 'Currencies', essencias: 'Essences', pressagios: 'Omens' },
      credito: 'Sources: RePoE, POE2WAY, poe2db, Path of Exile 2 Wiki and vaal.tools. Path of Exile 2 belongs to Grinding Gear Games.'
    }
  };
  const FONTES = [['repoe', 'RePoE'], ['poe2way', 'POE2WAY'], ['poe2db', 'poe2db'], ['wiki', 'PoE2 Wiki'], ['vaal', 'vaal.tools']];
  const CATS = ['bases', 'unicos', 'gemas', 'runas', 'nucleos', 'idolos', 'currencies', 'essencias', 'pressagios'];
  const tx = () => TX[window.L === 'en' ? 'en' : 'pt'];
  const esc = s => window.esc(s);
  const icoUrl = ic => !ic ? '' : /^(https?|file):/.test(ic) ? ic : 'https://cdn.poe2db.tw/image/' + String(ic).replace(/\.dds$/i, '') + '.webp';
  let est = null;

  function htmlFontes(e) {
    const T = tx();
    return `<div class="bd-fontes">${FONTES.map(([id, nome]) => {
      const f = (e && e.fontes && e.fontes[id]) || { estado: 'espera', feito: 0, total: 0 };
      const pct = f.estado === 'ok' || f.estado === 'parcial' || f.estado === 'falhou' ? 100 : f.total ? Math.round(f.feito / f.total * 100) : 0;
      const det = f.estado === 'rodando' && e.fonte === id && e.nome ? esc(e.nome) : f.estado === 'falhou' || (f.estado === 'parcial' && f.msg) ? `<span class="en">${esc(f.msg || '')}</span>` : f.itens ? T.itens(f.itens) + (f.faltam ? ' · ' + T.faltam(f.faltam) : '') : T.fonteDesc[id];
      return `<div class="bd-fonte ${f.estado}"><div class="bd-f-top"><b>${nome}</b><span class="bd-st">${T.st[f.estado] || ''}</span></div>
        <div class="bd-pb"><i style="width:${pct}%"></i></div><div class="bd-f-det">${det}</div></div>`;
    }).join('')}</div>`;
  }
  function htmlResumo(r) {
    const T = tx(), c = r.catalogo;
    let h = `<div class="bd-resumo"><h3>${T.novos}</h3>`;
    if (c) {
      const total = CATS.reduce((s, k) => s + (c.contagem[k] || 0), 0);
      if (!total) h += `<p class="desc">${T.semNovos}</p>`;
      if (r.primeira && total) h += `<p class="desc">${T.primeira}</p>`;
      h += `<div class="bd-cats">${CATS.map(k => {
        const n = c.contagem[k] || 0, lista = (c.novos[k] || []).slice(0, 14);
        return `<div class="bd-cat ${n ? 'tem' : ''}"><div class="bd-cat-top"><span class="bd-n">${n}</span><b>${T.cat[k]}</b><small>${T.total(c.totais[k] || 0)}${c.alterados[k] ? ' · ' + T.alterados(c.alterados[k]) : ''}</small></div>
          ${lista.length ? `<div class="bd-itens">${lista.map(x => `<span class="bd-item" title="${esc(window.L === 'en' ? x.nome.en : x.nome.pt + ' (' + x.nome.en + ')')}">${x.icone ? `<img src="${esc(icoUrl(x.icone))}" alt="">` : ''}<em>${esc(window.L === 'en' ? x.nome.en : x.nome.pt)}</em></span>`).join('')}${n > lista.length ? `<span class="bd-mais">${T.mais(n - lista.length)}</span>` : ''}</div>` : ''}</div>`;
      }).join('')}</div>`;
    }
    if (r.patch && r.patch.release) h += `<p class="desc bd-patch">${esc(T.patch(r.patch.release.replace(/^release-/, '').replace('-', '.'), r.patch.novo, r.patch.alterado, r.patch.removido))}</p>`;
    return h + '</div>';
  }
  window.secaoBanco = () => {
    const T = tx(), e = est || {}, m = e.meta;
    const quando = m && m.quando ? new Date(m.quando).toLocaleString(window.L === 'en' ? 'en-US' : 'pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '';
    let st = '';
    if (e.erro === 'cancelado') st = `<p class="desc aviso">${T.cancelado}</p>`;
    else if (e.erro) st = `<p class="desc aviso">${esc(T.erro(e.erro))}</p>`;
    else if (!e.rodando && e.resumo) st = `<p class="desc ok">${T.fim} ${T.fimReiniciar}</p>`;
    // sem atualização rodando, as fontes mostram como foi a última vez (banco-meta.json)
    const fontesDe = e.rodando || e.erro ? e : (e.resumo || m) ? { fontes: Object.fromEntries(Object.entries((e.resumo || m).fontes || {}).map(([k, v]) => [k, { ...v, feito: 1, total: 1 }])) } : null;
    const resumo = !e.rodando && (e.resumo || m) ? htmlResumo(e.resumo || m) : '';
    return `<div class="secao cartao" id="sec-banco"><h2>${T.tit}</h2><p class="desc">${T.sub}</p>
      <div class="campo"><div><div>${m ? esc(T.ultima(quando, m.versaoJogo)) : T.nunca}</div><div class="desc">${T.calma}</div></div>
        <div class="linha-btn">${e.rodando ? `<button class="btn" id="bd-parar">${T.parar}</button>` : ''}<button class="btn prim" id="bd-atualizar" ${e.rodando ? 'disabled' : ''}>${e.rodando ? T.rodando : T.btn}</button></div></div>
      ${fontesDe ? htmlFontes(fontesDe) : ''}${st}${resumo}
      <div class="linha-btn bd-acoes">${!e.rodando && e.resumo ? `<button class="btn prim" id="bd-reiniciar">${T.reiniciar}</button>` : ''}<button class="btn" id="bd-pasta">${T.pasta}</button>${m && !e.rodando ? `<button class="btn" id="bd-restaurar">${T.restaurar}</button>` : ''}</div>
      <p class="trad-credito">${T.credito}</p></div>`;
  };
  // troca só a seção (sem redesenhar a tela inteira a cada passo do download)
  function redesenhar() { const s = document.querySelector('#sec-banco'); if (s) { s.outerHTML = window.secaoBanco(); window.ligarBanco(); } }
  window.mostrarBancoDados = e => { est = { ...e, meta: e.meta !== undefined ? e.meta : est && est.meta }; redesenhar(); };
  window.ligarBanco = () => {
    // ícone que não carregou some (sem handler inline: a política de segurança da tela não deixa)
    document.querySelectorAll('#sec-banco .bd-item img').forEach(i => i.addEventListener('error', () => i.remove(), { once: true }));
    const on = (sel, fn) => { const el = document.querySelector(sel); if (el) el.onclick = fn; };
    on('#bd-atualizar', async () => { est = await window.imp.bancoDados('atualizar'); redesenhar(); });
    on('#bd-parar', () => window.imp.bancoDados('cancelar'));
    on('#bd-reiniciar', () => window.imp.bancoDados('reiniciar'));
    on('#bd-pasta', () => window.imp.bancoDados('pasta'));
    on('#bd-restaurar', async () => { if (!confirm(tx().restaurarConf)) return; est = await window.imp.bancoDados('restaurar'); redesenhar(); });
  };
  if (window.imp && window.imp.aoBancoDados) window.imp.aoBancoDados(e => window.mostrarBancoDados(e));
  if (window.imp && window.imp.bancoDados) window.imp.bancoDados('estado').then(e => { est = e; redesenhar(); }).catch(() => {});
})();
