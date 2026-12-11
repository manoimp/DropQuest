// Ajustes → Conta do trade (src/conta-poe.js no processo principal). O botão abre a página OFICIAL de login da GGG
// numa janela do app; o DropQuest nunca vê a senha nem o cookie, só pergunta "está conectado? qual o nome da conta?".
// O cartão se redesenha sozinho quando a conta muda (entrou na janela de login, saiu, sessão venceu).
(function () {
  let st = null, pedido = false;
  // bolinha do estado (verde = conectado), no mesmo desenho dos Ajustes
  const css = document.createElement('style');
  css.textContent = '.ct-status{display:inline-flex;align-items:center;gap:8px;color:var(--gelo);font-weight:600}.ct-status i{width:8px;height:8px;border-radius:50%;background:var(--texto3);flex:none}.ct-status.on i{background:var(--verde);box-shadow:0 0 6px var(--verde)}#sec-conta-trade .linha-btn .btn{white-space:nowrap}';
  document.head.appendChild(css);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function conferir() { if (pedido) return; pedido = true; window.imp.contaTrade('estado').then(r => { st = r; trocar(); }).catch(() => {}).finally(() => { pedido = false; }); }
  window.htmlContaTrade = function () {
    const t = window.t;
    if (!st) setTimeout(conferir);
    const on = st && st.conectado;
    const status = !st ? t('ctConferindo') : on ? t('ctConectado', st.nome || '') : t('ctDesconectado');
    return `<div class="secao cartao" id="sec-conta-trade"><h2>${t('ctTit')}</h2><p class="desc">${t('ctDica')}</p>
      <div class="campo"><div><span class="ct-status ${on ? 'on' : ''}"><i></i>${esc(status)}</span>
        <div class="desc">${on ? t('ctConectadoDica') : st && st.janela ? t('ctAberta') : t('ctEntrarDica')}</div></div>
        <div class="linha-btn">${on ? `<button class="btn" data-ct="sair">${t('ctSair')}</button>` : `<button class="btn prim" data-ct="entrar">${t('ctEntrar')}</button>`}</div></div></div>`;
  };
  function trocar() { const s = document.getElementById('sec-conta-trade'); if (s) s.outerHTML = window.htmlContaTrade(); }
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-ct]'); if (!b) return;
    if (b.dataset.ct === 'entrar') window.imp.contaTrade('entrar').then(r => { st = r; trocar(); });
    if (b.dataset.ct === 'sair' && confirm(window.t('ctSairConf'))) window.imp.contaTrade('sair').then(r => { st = r; trocar(); });
  });
  if (window.imp && window.imp.aoContaTrade) window.imp.aoContaTrade(r => { st = r; trocar(); });
})();
