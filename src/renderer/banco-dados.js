// Ajustes → Banco de Dados: o botão "Atualizar Banco de Dados" (src/banco-dados.js faz o trabalho no processo
// principal). Enquanto atualiza, só uma barrinha "Atualizando o Banco de Dados do DropQuest" (sem dizer de onde vêm os
// dados: os créditos ficam no GitHub) e, no fim, o resumo do que entrou de novo por categoria, com os ícones. painel.js chama window.secaoBanco() e window.ligarBanco().
(() => {
  const TX = {
    pt: {
      tit: 'Banco de Dados', sub: 'Saiu patch novo? Atualize aqui os itens do app: bases, únicos, gemas, runas, núcleos de alma, ídolos, currencies, essências e presságios, com ícone, descrição e tudo o que cada um tem.',
      btn: 'Atualizar Banco de Dados', rodando: 'Atualizando…', parar: 'Parar', reiniciar: 'Reiniciar o app', pasta: 'Abrir pasta', restaurar: 'Voltar aos dados do app',
      restaurarConf: 'Apagar o banco baixado e voltar aos dados que vêm com o app?',
      nunca: 'Usando os dados que vêm com o app.', ultima: (q, v) => `Última atualização: ${q}${v ? ' · jogo ' + v : ''}`,
      calma: 'Leva alguns minutos e guarda na sua pasta de dados. O que não puder ser atualizado continua como estava.',
      barra: 'Atualizando o Banco de Dados do DropQuest',
      fim: 'Banco atualizado.', fimReiniciar: 'O Price check e a Economia usam os dados novos depois de reiniciar o app.',
      cancelado: 'Atualização parada. Nada foi trocado.', erro: e => `Não deu para atualizar (${e}). Os dados de antes continuam valendo.`,
      novos: 'O que entrou de novo', semNovos: 'Nenhum item novo desde a última atualização.', primeira: 'Comparado com os dados que vêm com o app.',
      alterados: n => `${n} alterados`, total: n => `${n} no total`, mais: n => `+${n}`,
      cat: { bases: 'Bases', unicos: 'Únicos', gemas: 'Gemas', runas: 'Runas', nucleos: 'Núcleos de alma', idolos: 'Ídolos', currencies: 'Currencies', essencias: 'Essências', pressagios: 'Presságios' },
      credito: 'Path of Exile 2 é da Grinding Gear Games.'
    },
    en: {
      tit: 'Database', sub: 'New patch out? Update the app items here: bases, uniques, gems, runes, soul cores, idols, currencies, essences and omens, with icon, description and everything each one has.',
      btn: 'Update Database', rodando: 'Updating…', parar: 'Stop', reiniciar: 'Restart the app', pasta: 'Open folder', restaurar: 'Back to the app data',
      restaurarConf: 'Delete the downloaded database and go back to the data bundled with the app?',
      nunca: 'Using the data bundled with the app.', ultima: (q, v) => `Last update: ${q}${v ? ' · game ' + v : ''}`,
      calma: 'Takes a few minutes and saves to your data folder. Anything that cannot be updated stays as it was.',
      barra: 'Updating the DropQuest Database',
      fim: 'Database updated.', fimReiniciar: 'Price check and Economy use the new data after restarting the app.',
      cancelado: 'Update stopped. Nothing was replaced.', erro: e => `Could not update (${e}). The previous data still applies.`,
      novos: 'What is new', semNovos: 'No new items since the last update.', primeira: 'Compared with the data bundled with the app.',
      alterados: n => `${n} changed`, total: n => `${n} total`, mais: n => `+${n}`,
      cat: { bases: 'Bases', unicos: 'Uniques', gemas: 'Gems', runas: 'Runes', nucleos: 'Soul cores', idolos: 'Idols', currencies: 'Currencies', essencias: 'Essences', pressagios: 'Omens' },
      credito: 'Path of Exile 2 belongs to Grinding Gear Games.'
    }
  };
  const CATS = ['bases', 'unicos', 'gemas', 'runas', 'nucleos', 'idolos', 'currencies', 'essencias', 'pressagios'];
  const tx = () => TX[window.L === 'en' ? 'en' : 'pt'];
  const esc = s => window.esc(s);
  const icoUrl = ic => !ic ? '' : /^(https?|file):/.test(ic) ? ic : 'https://cdn.poe2db.tw/image/' + String(ic).replace(/\.dds$/i, '') + '.webp';
  let est = null;

  // uma barrinha só, com a porcentagem (sem fonte nem nome de item)
  function htmlBarra(e) {
    const pct = e.total ? Math.min(100, Math.round(e.feito / e.total * 100)) : 0;
    return `<div class="bd-barra"><div class="bd-b-top"><b>${tx().barra}</b><span>${pct}%</span></div><div class="bd-pb"><i style="width:${pct}%"></i></div></div>`;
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
    return h + '</div>';
  }
  window.secaoBanco = () => {
    const T = tx(), e = est || {}, m = e.meta;
    const quando = m && m.quando ? new Date(m.quando).toLocaleString(window.L === 'en' ? 'en-US' : 'pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '';
    let st = '';
    if (e.erro === 'cancelado') st = `<p class="desc aviso">${T.cancelado}</p>`;
    else if (e.erro) st = `<p class="desc aviso">${esc(T.erro(e.erro))}</p>`;
    else if (!e.rodando && e.resumo) st = `<p class="desc ok">${T.fim} ${T.fimReiniciar}</p>`;
    const resumo = !e.rodando && (e.resumo || m) ? htmlResumo(e.resumo || m) : '';
    return `<div class="secao cartao" id="sec-banco"><h2>${T.tit}</h2><p class="desc">${T.sub}</p>
      <div class="campo"><div><div>${m ? esc(T.ultima(quando, m.versaoJogo)) : T.nunca}</div><div class="desc">${T.calma}</div></div>
        <div class="linha-btn">${e.rodando ? `<button class="btn" id="bd-parar">${T.parar}</button>` : ''}<button class="btn prim" id="bd-atualizar" ${e.rodando ? 'disabled' : ''}>${e.rodando ? T.rodando : T.btn}</button></div></div>
      ${e.rodando ? htmlBarra(e) : ''}${st}${resumo}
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
