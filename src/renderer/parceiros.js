// Aba Parceiros: os canais da Twitch da lista (data/parceiros.json) com a foto, o nome e a bolinha
// verde (ao vivo) ou vermelha (offline). O primeiro canal também ganha o selo no topo do painel.
// Quem consulta a Twitch é o main.js (src/twitch-ao-vivo.js); aqui só se desenha. Nada abre sozinho:
// o canal só abre no navegador quando a pessoa clica em "Assistir".
(function (raiz) {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const en = () => raiz.L === 'en';
  const TW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4.3 1 2 5v15h5v3h3l3-3h4l5-5V1zm15.7 13-3 3h-5l-3 3v-3H5V3h15zM16 6.5h-2v6h2zm-5 0H9v6h2z"/></svg>';
  let lista = [], aberta = false;

  const noAr = m => { const h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0'); return h ? `${h} h ${mm}` : `${m} min`; };
  function status(c) {
    if (c.aoVivo === true) return { cls: 'on', txt: en() ? 'LIVE' : 'AO VIVO' };
    if (c.aoVivo === false) return { cls: 'off', txt: 'OFFLINE' };
    return { cls: 'esp', txt: en() ? 'CHECKING' : 'CONFERINDO' };
  }

  // selo do topo: ícone da Twitch + bolinha + AO VIVO/OFFLINE do primeiro canal (o do Mano Imp)
  function selo() {
    const el = document.getElementById('selo-vivo'); if (!el) return;
    const c = lista[0];
    if (!c || c.aoVivo == null) { el.hidden = true; return; }
    const s = status(c);
    el.hidden = false; el.className = 'selo-vivo ' + s.cls;
    el.innerHTML = `${TW}<i class="pv-bola"></i><span>${s.txt}</span>${c.aoVivo && c.jogo ? `<em class="pv-selo-jogo">${esc(c.jogo)}</em>` : ''}`;
    el.title = c.aoVivo ? `${c.nome} ${en() ? 'is live on Twitch' : 'está ao vivo na Twitch'}${c.jogo ? ' · ' + c.jogo : ''}` : `${c.nome} · ${en() ? 'offline on Twitch' : 'offline na Twitch'}`;
  }
  // bolinha verde no botão do menu quando alguém da lista está no ar
  function sinalMenu() {
    const b = document.querySelector('.nav[data-guia="parceiros"]'); if (!b) return;
    const n = lista.filter(c => c.aoVivo).length;
    let s = b.querySelector('.pv-nav');
    if (n && !s) { s = document.createElement('i'); s.className = 'pv-nav'; b.appendChild(s); }
    if (s) { if (n) s.title = en() ? `${n} live now` : `${n} ao vivo agora`; else s.remove(); }
  }

  function cartao(c) {
    const s = status(c);
    const papel = (c.papel && (en() ? c.papel.en : c.papel.pt)) || '';
    const foto = c.foto ? `<img src="${esc(c.foto)}" alt="">` : `<span class="pv-sem">${esc(c.nome.slice(0, 1))}</span>`;
    // o jogo fica na frente: "Jogando agora" no ar, "Último jogo" fora do ar
    const jogo = c.jogo ? `<div class="pv-jogo"><small>${c.aoVivo ? (en() ? 'Playing now' : 'Jogando agora') : (en() ? 'Last game' : 'Último jogo')}</small><b title="${esc(c.jogo)}">${esc(c.jogo)}</b>${c.aoVivo ? `<small class="pv-tempo">${en() ? 'live for' : 'no ar há'} ${noAr(c.minutos || 0)}</small>` : ''}</div>` : '';
    const info = c.aoVivo
      ? `${jogo}<div class="pv-tit" title="${esc(c.titulo)}">${esc(c.titulo)}</div>`
      : `${jogo}<div class="pv-tit pv-apagado">${c.aoVivo === false ? (en() ? 'Not streaming right now' : 'Fora do ar agora') : (en() ? 'Checking Twitch…' : 'Conferindo a Twitch…')}</div>`;
    return `<div class="cartao pv-card ${s.cls}">
      <div class="pv-foto">${foto}<i class="pv-bola"></i></div>
      <div class="pv-corpo">
        <div class="pv-linha"><b class="pv-nome" title="${esc(c.nome)}">${esc(c.nome)}</b><span class="pv-status"><i class="pv-bola"></i>${s.txt}</span></div>
        <div class="pv-papel">${TW}<span>twitch.tv/${esc(c.twitch)}</span>${papel ? `<span class="pv-ponto">·</span><span>${esc(papel)}</span>` : ''}</div>
        ${info}
      </div>
      <button class="btn ${c.aoVivo ? '' : 'leve'} pv-ver" data-pv-link="${esc(c.url)}">${TW}${c.aoVivo ? (en() ? 'Watch' : 'Assistir') : (en() ? 'Open channel' : 'Ver canal')}</button>
    </div>`;
  }

  function desenharTela() {
    const m = document.getElementById('parceiros'); if (!m) return;
    const g = m.querySelector('.pv-grade'); if (!g) return;
    const on = lista.filter(c => c.aoVivo).length;
    g.innerHTML = lista.length ? lista.map(cartao).join('') : `<p class="sub">${en() ? 'No partners yet.' : 'Nenhum parceiro ainda.'}</p>`;
    const r = m.querySelector('.pv-resumo');
    if (r) r.innerHTML = `<i class="pv-bola ${on ? 'on' : 'off'}"></i>${on ? (en() ? `${on} live now` : `${on} ao vivo agora`) : (en() ? 'Nobody live right now' : 'Ninguém ao vivo agora')}`;
  }

  raiz.montarParceiros = (m, novaAba) => {
    aberta = true;
    m.innerHTML = `<div class="tela-parceiros" id="parceiros" data-l="${raiz.L}">
      <h1>${en() ? 'Partners' : 'Parceiros'}</h1>
      <p class="sub">${en() ? 'DropQuest channels on Twitch. Green means live now, red means offline. Checked every 3 minutes.' : 'Os canais do DropQuest na Twitch. Verde é ao vivo agora, vermelho é offline. Conferido a cada 3 minutos.'}</p>
      <div class="pv-topo"><div class="pv-resumo"></div><button class="btn leve pv-atual" data-pv-atual>${en() ? 'Check now' : 'Conferir agora'}</button></div>
      <div class="pv-grade"></div>
      <p class="pv-fonte">${en() ? 'Live status from Twitch via decapi.me. DropQuest does not sign in to your Twitch account.' : 'Status da Twitch pelo decapi.me. O DropQuest não entra na sua conta da Twitch.'}</p>
    </div>`;
    desenharTela();
    if (novaAba) raiz.imp.aoVivo().then(receber);
  };
  raiz.sairParceiros = () => { aberta = false; };

  function receber(l) {
    if (!Array.isArray(l)) return;
    lista = l; selo(); sinalMenu();
    if (aberta) desenharTela();
  }
  raiz.atualizarParceiros = () => { selo(); sinalMenu(); };   // o painel chama ao trocar de idioma

  document.addEventListener('click', ev => {
    const a = ev.target.closest('[data-pv-link]'); if (a) return raiz.imp.abrirLink(a.dataset.pvLink);
    const v = ev.target.closest('[data-pv-atual]');
    if (v) { v.disabled = true; raiz.imp.aoVivo('verificar').then(receber); setTimeout(() => { v.disabled = false; }, 8000); return; }
    if (ev.target.closest('#selo-vivo')) return raiz.irGuia('parceiros');   // clique da pessoa: leva para a aba
  });
  raiz.imp.aoMudarAoVivo(receber);
  raiz.imp.aoVivo().then(receber);
})(window);
