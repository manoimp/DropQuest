// Guia do DropQuest: o Jarvimp (lanterna com um espírito de chama) flutuando no canto do app. Clique = abre a conversa (ele acende e sai da
// lanterna); fechada, ela dorme. Responde pelo vocabulário (guia-busca.js), explica termos do jogo (guia-glossario.js)
// e, se a pessoa colocou a chave da OpenAI nos Ajustes, pergunta à IA o que não souber. "Me leve lá" abre a tela
// certa e acende o botão com neon vermelho.
(function () {
  const esc = window.esc;
  const T = {
    pt: { nome: 'Jarvimp', sub: 'guia do DropQuest', subIA: 'guia do DropQuest · ChatGPT ligado', ola: 'Oi, eu sou o Jarvimp! Tá com alguma dúvida? Me pergunta como usar qualquer parte do app ou o que é alguma coisa do jogo (tipo “o que é uma Orbe Divina?”) que eu te ajudo!', chama: 'Oi, eu sou o Jarvimp! Tá com alguma dúvida? Me acende que te ajudo!',
      ph: 'Pergunte algo…', enviar: 'Enviar', ir: 'Me leve lá', naoSei: 'Hmm, isso não está no meu vocabulário.', quis: 'Você quis dizer:', dicaIA: 'Dica: com a sua chave da OpenAI em Ajustes → Guia, eu respondo qualquer pergunta.',
      pensando: 'Pensando…', erroIA: 'Não consegui falar com o ChatGPT agora', noJogo: 'No jogo', tipos: { currency: 'Currency', essence: 'Essência', alloy: 'Liga', liquid: 'Emoção líquida', catalyst: 'Catalisador', quality: 'Qualidade', augment: 'Aumento', abyss: 'Osso do Abismo', omen: 'Presságio', rune: 'Runa', gema: 'Gema de habilidade', suporte: 'Gema de suporte', notavel: 'Passiva notável', pedra: 'Pedra angular' },
      fechar: 'Fechar', abrir: 'Jarvimp · guia do DropQuest (clique para acender)',
      ajTit: 'Guia (Jarvimp)', ajDica: 'O Jarvimp responde pelo próprio vocabulário, sem internet. Se quiser que ele responda qualquer pergunta, coloque a sua chave da API da OpenAI (platform.openai.com → API keys). A chave fica guardada criptografada neste PC e só a pergunta vai para a OpenAI; o uso é cobrado na sua conta da OpenAI (à parte da assinatura do ChatGPT).',
      ajChave: 'Chave da API da OpenAI', ajModelo: 'Modelo', ajSalvar: 'Testar e salvar', ajTirar: 'Tirar a chave', ajLigada: 'ChatGPT ligado ao guia ✓', ajDesligada: 'Sem chave: o Jarvimp usa só o vocabulário dele.', ajTestando: 'Testando a chave…',
      erros: { 'chave-invalida': 'Essa chave não parece uma chave da OpenAI (começa com sk-).', 'sem-cripto': 'O Windows não liberou a criptografia para guardar a chave.', 'sem-chave': 'Sem chave da OpenAI.' } },
    en: { nome: 'Jarvimp', sub: 'DropQuest guide', subIA: 'DropQuest guide · ChatGPT on', ola: 'Hi, I\'m Jarvimp! Got a question? Ask me how to use any part of the app or what something in the game is (like “what is a Divine Orb?”) and I\'ll help!', chama: 'Hi, I\'m Jarvimp! Got a question? Light me up and I\'ll help!',
      ph: 'Ask something…', enviar: 'Send', ir: 'Take me there', naoSei: 'Hmm, that\'s not in my vocabulary.', quis: 'Did you mean:', dicaIA: 'Tip: with your OpenAI key in Settings → Guide, I can answer anything.',
      pensando: 'Thinking…', erroIA: 'Couldn\'t reach ChatGPT right now', noJogo: 'In game', tipos: { currency: 'Currency', essence: 'Essence', alloy: 'Alloy', liquid: 'Liquid emotion', catalyst: 'Catalyst', quality: 'Quality', augment: 'Augment', abyss: 'Abyss bone', omen: 'Omen', rune: 'Rune', gema: 'Skill gem', suporte: 'Support gem', notavel: 'Notable passive', pedra: 'Keystone' },
      fechar: 'Close', abrir: 'Jarvimp · DropQuest guide (click to light up)',
      ajTit: 'Guide (Jarvimp)', ajDica: 'Jarvimp answers from his own vocabulary, offline. If you want him to answer anything, add your OpenAI API key (platform.openai.com → API keys). The key is stored encrypted on this PC and only the question goes to OpenAI; usage is billed to your OpenAI account (separate from a ChatGPT subscription).',
      ajChave: 'OpenAI API key', ajModelo: 'Model', ajSalvar: 'Test and save', ajTirar: 'Remove the key', ajLigada: 'ChatGPT connected to the guide ✓', ajDesligada: 'No key: Jarvimp uses only his vocabulary.', ajTestando: 'Testing the key…',
      erros: { 'chave-invalida': 'That doesn\'t look like an OpenAI key (it starts with sk-).', 'sem-cripto': 'Windows did not allow encryption to store the key.', 'sem-chave': 'No OpenAI key.' } }
  };
  const tx = k => (T[window.L] || T.pt)[k];
  let busca = null, gloss = null, ia = { tem: false, modelo: 'gpt-4o-mini' }, avatar = null, aberto = false, msgs = [], ocupado = false;

  // ---------- o Jarvimp solto no canto ----------
  const caixa = document.createElement('div'); caixa.id = 'lanterninha'; caixa.title = '';
  caixa.innerHTML = '<canvas aria-hidden="true"></canvas>';
  const chat = document.createElement('section'); chat.id = 'guia-chat'; chat.hidden = true;
  // balãozinho "Me acende que te ajudo!": aparece ao passar o mouse (com o guia fechado) e uma vez quando o app abre
  const balao = document.createElement('div'); balao.id = 'jarvimp-balao'; balao.hidden = true;
  document.body.append(caixa, chat, balao);
  let balaoT = 0;
  const mostrarBalao = (ms) => { if (aberto) return; balao.textContent = tx('chama'); balao.hidden = false; balao.classList.remove('sai'); clearTimeout(balaoT); if (ms) balaoT = setTimeout(esconderBalao, ms); };
  const esconderBalao = () => { clearTimeout(balaoT); if (balao.hidden) return; balao.classList.add('sai'); balaoT = setTimeout(() => { balao.hidden = true; balao.classList.remove('sai'); }, 220); };
  // a conversa e o "oi" vivem só na memória desta sessão: fechou o app por completo, o Jarvimp começa do zero
  setTimeout(() => { if (!aberto && !window.__jarvimpOi) { window.__jarvimpOi = true; humor('espiar'); mostrarBalao(6000); setTimeout(() => { if (!aberto) humor('dormindo'); }, 6000); } }, 4000);
  const iniciarAvatar = () => { if (!avatar && window.LanterninhaAvatar) avatar = window.LanterninhaAvatar.criar(caixa.querySelector('canvas')); };
  window.addEventListener('lanterninha-pronta', iniciarAvatar); iniciarAvatar();
  const humor = (e, dur, volta) => avatar && avatar.mudar(e, dur, volta);
  caixa.addEventListener('mouseenter', () => { if (!aberto) { humor('espiar'); mostrarBalao(); } });
  caixa.addEventListener('mouseleave', () => { if (!aberto) { humor('dormindo'); esconderBalao(); } });
  caixa.addEventListener('click', () => (aberto ? fechar() : abrir()));

  async function carregar() {
    if (busca) return;
    const [b, A, d, C, I] = await Promise.all([window.imp.guia('base'), window.imp.arvore().catch(() => null), window.imp.dados().catch(() => ({})), window.imp.craft().catch(() => null), window.imp.guia('ia')]);
    busca = window.GuiaBusca.criar(b.guia);
    gloss = window.GuiaGlossario.criar({ craft: C, arvore: A, gemas: b.gemas, ptGemas: (d || {}).ptGemas });
    if (I && !I.erro) ia = I;
  }
  const tela = () => window.__tela || 'campanha';
  function abrir() {
    aberto = true; caixa.classList.add('on'); humor('acesa'); caixa.title = ''; esconderBalao();
    chat.hidden = false;
    if (!msgs.length) msgs.push({ de: 'ela', txt: tx('ola') });
    desenhar(); carregar().then(desenhar);
    setTimeout(() => { const i = chat.querySelector('input'); i && i.focus(); }, 60);
  }
  function fechar() { aberto = false; caixa.classList.remove('on'); chat.hidden = true; humor('dormindo'); }
  window.abrirGuia = abrir;

  // ---------- a conversa ----------
  const tipoTxt = t => (tx('tipos') || {})[t] || t;
  function htmlMsg(m) {
    if (m.de === 'eu') return `<div class="gm eu">${esc(m.txt)}</div>`;
    let h = `<div class="gm ela">${m.txt ? `<p>${esc(m.txt)}</p>` : ''}`;
    if (m.termo) {
      const t = m.termo, pt = window.L !== 'en' && t.pt && t.pt !== t.en ? t.pt : null;
      h += `<div class="gm-termo">${t.icone ? `<img src="https://cdn.poe2db.tw/image/${esc(String(t.icone).replace(/\.dds$/i, ''))}.webp" alt="" onerror="this.remove()">` : ''}<div><b>${esc(pt || t.en)}</b>${pt ? `<small>${esc(t.en)}</small>` : ''}<em>${esc(tipoTxt(t.tipo))}</em></div></div>
        ${t.exp ? `<p>${esc(t.exp[window.L === 'en' ? 1 : 0])}</p>` : ''}
        ${(window.L !== 'en' && t.jogoPt) ? `<p class="gm-jogo"><span>${tx('noJogo')}</span>${esc(t.jogoPt)}</p>` : t.jogo ? `<p class="gm-jogo"><span>${tx('noJogo')}</span>${esc(t.jogo)}</p>` : ''}`;
    }
    if (m.ir) h += `<button class="gm-ir" data-guia-ir="${esc(m.ir)}">➜ ${tx('ir')}</button>`;
    if (m.sug && m.sug.length) h += `<div class="gm-sug"><span>${tx('quis')}</span>${m.sug.map(s => `<button data-guia-perg="${esc(s.q)}">${esc(s.q)}</button>`).join('')}</div>`;
    if (m.dica) h += `<p class="gm-dica">${esc(m.dica)}</p>`;
    return h + '</div>';
  }
  function desenhar() {
    if (!aberto) return;
    const sugs = busca ? busca.sugestoesDaTela(tela(), window.L) : [];
    chat.innerHTML = `<header><div><b>${tx('nome')}</b><small>${ia.tem ? tx('subIA') : tx('sub')}</small></div><button class="gm-x" data-guia-fechar title="${tx('fechar')}">✕</button></header>
      <div class="gm-lista">${msgs.map(htmlMsg).join('')}${ocupado ? `<div class="gm ela pensa">${tx('pensando')}</div>` : ''}</div>
      ${sugs.length ? `<div class="gm-chips">${sugs.map(s => `<button data-guia-perg="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : ''}
      <form class="gm-form"><input type="text" maxlength="300" placeholder="${tx('ph')}" autocomplete="off"><button class="btn prim" type="submit">${tx('enviar')}</button></form>`;
    const l = chat.querySelector('.gm-lista'); l.scrollTop = l.scrollHeight;
  }
  const textoDe = it => (window.L === 'en' ? it.e : it.p);
  async function perguntar(q) {
    q = String(q || '').trim(); if (!q || ocupado) return;
    await carregar();
    msgs.push({ de: 'eu', txt: q });
    // 1) "o que é X" do jogo · 2) uma tela/função do app · 3) IA (se tiver chave) · 4) sugestões
    const termo = gloss.buscar(q), r = busca.buscar(q, tela());
    if (termo && (gloss.pedeDefinicao(q) || !r.melhor)) { msgs.push({ de: 'ela', termo }); humor('falar', 2.2); return desenhar(); }
    if (r.melhor) { msgs.push({ de: 'ela', txt: textoDe(r.melhor), ir: r.melhor.id }); humor('falar', 2.4); return desenhar(); }
    const sug = r.sugestoes.map(s => ({ q: ((window.L === 'en' ? s.se : s.s) || [])[0] })).filter(s => s.q);
    if (ia.tem) {
      ocupado = true; humor('pensar'); desenhar();
      // as últimas mensagens da conversa (só desta sessão) vão junto, para ele lembrar do que já foi falado
      const historico = msgs.slice(0, -1).filter(m => m.txt && m.txt !== tx('ola')).slice(-6).map(m => ({ de: m.de, txt: String(m.txt).slice(0, 400) }));
      const resp = await window.imp.guia('perguntar', { pergunta: q, tela: tela(), historico });
      ocupado = false;
      if (resp && !resp.erro && resp.resposta) { const it = resp.intencao && busca.porId(resp.intencao); msgs.push({ de: 'ela', txt: resp.resposta, ir: it ? it.id : null }); humor('falar', 2.6); }
      else { msgs.push({ de: 'ela', txt: tx('naoSei'), sug, dica: `${tx('erroIA')}: ${(resp && resp.erro) || '—'}` }); humor('acesa'); }
      return desenhar();
    }
    msgs.push({ de: 'ela', txt: tx('naoSei'), sug, dica: tx('dicaIA') }); humor('acesa'); desenhar();
  }
  // "Me leve lá": abre a tela e acende o botão/campo com neon (ou a seção)
  function levar(id) {
    const it = busca && busca.porId(id); if (!it) return;
    humor('comemorar', 1.6);
    window.irGuia(it.tela, it.secao);
    if (it.alvo) setTimeout(() => {
      const el = document.querySelector(it.alvo); if (!el) return;
      el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.remove('guia-neon'); void el.offsetWidth; el.classList.add('guia-neon');
      setTimeout(() => el.classList.remove('guia-neon'), 3600);
    }, 450);
  }
  chat.addEventListener('submit', ev => { ev.preventDefault(); const i = chat.querySelector('input'); const q = i.value; i.value = ''; perguntar(q).then(() => { const n = chat.querySelector('input'); n && n.focus(); }); });
  chat.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-guia-fechar')) return fechar();
    if (b.dataset.guiaPerg) return perguntar(b.dataset.guiaPerg);
    if (b.dataset.guiaIr) return levar(b.dataset.guiaIr);
  });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && aberto) fechar(); });
  // trocou o idioma: os textos fixos acompanham
  window.atualizarGuia = () => { if (!balao.hidden) balao.textContent = tx('chama'); desenhar(); };
  caixa.setAttribute('aria-label', tx('abrir'));
  let ultimoL = window.L;
  window.imp.aoMudar(() => setTimeout(() => { if (window.L !== ultimoL) { ultimoL = window.L; window.atualizarGuia(); } }, 0));

  // ---------- Ajustes → Guia: a chave da OpenAI (opcional) ----------
  let ajMsg = '', ajErro = false;
  window.htmlGuiaAjustes = () => `<div class="secao cartao" id="sec-guia"><h2>${tx('ajTit')}</h2><p class="desc">${tx('ajDica')}</p>
    <p class="gm-aj-st ${ia.tem ? 'on' : ''}">${ia.tem ? tx('ajLigada') : tx('ajDesligada')}</p>
    <div class="gm-aj"><label>${tx('ajChave')}<input id="guia-chave" type="password" autocomplete="off" spellcheck="false" placeholder="${ia.tem ? '••••••••••••' : 'sk-…'}"></label>
      <label>${tx('ajModelo')}<input id="guia-modelo" type="text" spellcheck="false" value="${esc(ia.modelo || 'gpt-4o-mini')}"></label></div>
    <div class="linha-btn"><button class="btn prim" id="guia-salvar">${tx('ajSalvar')}</button>${ia.tem ? `<button class="btn" id="guia-tirar">${tx('ajTirar')}</button>` : ''}</div>
    ${ajMsg ? `<p class="gm-aj-msg ${ajErro ? 'erro' : ''}">${esc(ajMsg)}</p>` : ''}</div>`;
  document.addEventListener('click', async ev => {
    const b = ev.target.closest('#guia-salvar, #guia-tirar'); if (!b) return;
    if (b.id === 'guia-tirar') { await window.imp.guia('apagarChave'); ia.tem = false; ajMsg = ''; return window.irGuia('ajustes', 'sec-guia'); }
    const chave = (document.getElementById('guia-chave') || {}).value || '', modelo = (document.getElementById('guia-modelo') || {}).value || '';
    ajMsg = tx('ajTestando'); ajErro = false; b.disabled = true; const m = document.querySelector('.gm-aj-msg'); if (m) m.textContent = ajMsg; else b.insertAdjacentHTML('afterend', `<p class="gm-aj-msg">${esc(ajMsg)}</p>`);
    const r = await window.imp.guia('salvarChave', { chave, modelo });
    if (r && r.ok) { ia = await window.imp.guia('ia'); ajMsg = tx('ajLigada'); ajErro = false; }
    else { ajMsg = ((tx('erros') || {})[r && r.erro]) || (r && r.erro) || '—'; ajErro = true; }
    window.irGuia('ajustes', 'sec-guia');
  });
  window.imp.guia('ia').then(r => { if (r && !r.erro) ia = r; }).catch(() => {});
})();
