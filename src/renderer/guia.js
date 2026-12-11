// Guia do DropQuest: o Jarvimp (lanterna com um espírito de chama) flutuando no canto do app. Clique = abre a conversa (ele acende e sai da
// lanterna); fechada, ela dorme. Responde pelo vocabulário (guia-busca.js), explica termos do jogo (guia-glossario.js)
// e, se a pessoa colocou a chave da OpenAI nos Ajustes, pergunta à IA o que não souber. "Me leve lá" abre a tela
// certa e acende o botão com neon vermelho.
(function () {
  const esc = window.esc;
  const T = {
    pt: { exFora: ['o que é a Witchhunter?', 'quando sai a nova liga?', 'como funciona o abismo?'], tourBt: 'Fazer o tour do app', tourTxt: 'Bora! Eu te levo tela por tela e mostro o que cada uma faz.', modoPerg: 'Oi, eu sou o Jarvimp! Você quer saber algo do DropQuest ou de fora (do jogo)?', mApp: 'Do DropQuest', mFora: 'De fora (Path of Exile 2)', mAppOk: 'Show! Pergunta como usar qualquer parte do app (ex.: “como importo uma build?”).', mForaOk: 'Fechou! Pergunta qualquer coisa do Path of Exile 2: classe, currency, mecânica, liga nova… Se eu não souber de cabeça, eu pesquiso rapidinho nos sites de confiança.', espera: 'Espera aí, vou dar uma pesquisada rapidinho…', achei: 'Olha, pesquisei rapidinho aqui e encontrei isso:', emIngles: 'Resumo da wiki do PoE2 (em inglês):', doPoe2db: 'Do poe2db (texto oficial em PT-BR):', naoAchei: 'Ei, essa palavra em PT-BR não consegui ainda encontrar, tente escrever ela em inglês, vamos testar!', noticiasTit: 'Notícias oficiais mais recentes (pathofexile.com):', diablo: 'Por enquanto eu só conheço o Path of Exile 2. O Diablo IV chega no DropQuest em breve (o menu já está lá, marcado como “em breve”).', verWiki: 'Wiki do PoE2', verDb: 'poe2db', verNoticia: 'Abrir notícia', fonteOff: 'sem internet agora',
      nome: 'Jarvimp', sub: 'guia do DropQuest', subIA: 'guia do DropQuest · ChatGPT ligado', ola: 'Oi, eu sou o Jarvimp! Tá com alguma dúvida? Me pergunta como usar qualquer parte do app ou o que é alguma coisa do jogo (tipo “o que é uma Orbe Divina?”) que eu te ajudo!', chama: 'Oi, eu sou o Jarvimp! Tá com alguma dúvida? Me acende que te ajudo!',
      ph: 'Pergunte algo…', enviar: 'Enviar', ir: 'Me leve lá', naoSei: 'Hmm, não entendi essa. Me ajuda escolhendo uma opção ou perguntando de outro jeito:', quis: 'Você quis dizer:', menus: 'Ir direto para um menu:', comoPerg: 'Pergunte com o nome do menu ou da coisa. Exemplos (clique para testar):', exemplos: ['como importo uma build?', 'onde vejo o tempo dos mapas?', 'como marco a gema que peguei?', 'o que é uma Orbe Divina?'], dicaIA: 'Dica: com a sua chave da OpenAI em Ajustes → Guia, eu respondo qualquer pergunta.',
      pensando: 'Pensando…', erroIA: 'Não consegui falar com o ChatGPT agora', noJogo: 'No jogo', tipos: { currency: 'Currency', essence: 'Essência', alloy: 'Liga', liquid: 'Emoção líquida', catalyst: 'Catalisador', quality: 'Qualidade', augment: 'Aumento', abyss: 'Osso do Abismo', omen: 'Presságio', rune: 'Runa', gema: 'Gema de habilidade', suporte: 'Gema de suporte', notavel: 'Passiva notável', pedra: 'Pedra angular' },
      fechar: 'Fechar', trancada: (n, nv) => `A tela ${n} faz parte do modo ${nv}. Quer liberar só ela? O resto do app continua igual.`, liberarBt: 'Liberar e abrir', liberadaOk: 'Pronto, liberei. Para trancar de novo, é só ir em Ajustes.', abrir: 'Jarvimp · guia do DropQuest (clique para acender)',
      ajTit: 'Guia (Jarvimp)', ajDica: 'O Jarvimp responde pelo próprio vocabulário, sem internet. Se quiser que ele responda qualquer pergunta, coloque a sua chave da API da OpenAI (platform.openai.com → API keys). A chave fica guardada criptografada neste PC e só a pergunta vai para a OpenAI; o uso é cobrado na sua conta da OpenAI (à parte da assinatura do ChatGPT).',
      ajChave: 'Chave da API da OpenAI', ajModelo: 'Modelo', ajSalvar: 'Testar e salvar', ajTirar: 'Tirar a chave', ajLigada: 'ChatGPT ligado ao guia ✓', ajDesligada: 'Sem chave: o Jarvimp usa só o vocabulário dele.', ajTestando: 'Testando a chave…',
      erros: { 'chave-invalida': 'Essa chave não parece uma chave da OpenAI (começa com sk-).', 'sem-cripto': 'O Windows não liberou a criptografia para guardar a chave.', 'sem-chave': 'Sem chave da OpenAI.' } },
    en: { exFora: ['what is the Witchhunter?', 'when is the new league?', 'how does the abyss work?'], tourBt: 'Take the app tour', tourTxt: 'Let’s go! I’ll take you screen by screen and show what each one does.', modoPerg: 'Hi, I\'m Jarvimp! Do you want to know something about DropQuest or from outside (the game)?', mApp: 'About DropQuest', mFora: 'Outside (Path of Exile 2)', mAppOk: 'Cool! Ask how to use any part of the app (e.g. “how do I import a build?”).', mForaOk: 'Deal! Ask anything about Path of Exile 2: class, currency, mechanic, new league… If I don\'t know it by heart, I\'ll quickly search trusted sites.', espera: 'Hold on, let me do a quick search…', achei: 'Look, I did a quick search and found this:', emIngles: 'Summary from the PoE2 wiki:', doPoe2db: 'From poe2db:', naoAchei: "Hey, I couldn’t find that one in my database yet. The word may be misspelled, or it’s not there yet: check the spelling and try again!", noticiasTit: 'Latest official news (pathofexile.com):', diablo: 'For now I only know Path of Exile 2. Diablo IV is coming to DropQuest soon (its menu is already there, marked “soon”).', verWiki: 'PoE2 wiki', verDb: 'poe2db', verNoticia: 'Open news', fonteOff: 'offline right now',
      nome: 'Jarvimp', sub: 'DropQuest guide', subIA: 'DropQuest guide · ChatGPT on', ola: 'Hi, I\'m Jarvimp! Got a question? Ask me how to use any part of the app or what something in the game is (like “what is a Divine Orb?”) and I\'ll help!', chama: 'Hi, I\'m Jarvimp! Got a question? Light me up and I\'ll help!',
      ph: 'Ask something…', enviar: 'Send', ir: 'Take me there', naoSei: 'Hmm, I didn\'t get that one. Help me by picking an option or asking another way:', quis: 'Did you mean:', menus: 'Go straight to a menu:', comoPerg: 'Ask with the menu name or the thing. Examples (click to try):', exemplos: ['how do I import a build?', 'where is my map time?', 'how do I check a gem I got?', 'what is a Divine Orb?'], dicaIA: 'Tip: with your OpenAI key in Settings → Guide, I can answer anything.',
      pensando: 'Thinking…', erroIA: 'Couldn\'t reach ChatGPT right now', noJogo: 'In game', tipos: { currency: 'Currency', essence: 'Essence', alloy: 'Alloy', liquid: 'Liquid emotion', catalyst: 'Catalyst', quality: 'Quality', augment: 'Augment', abyss: 'Abyss bone', omen: 'Omen', rune: 'Rune', gema: 'Skill gem', suporte: 'Support gem', notavel: 'Notable passive', pedra: 'Keystone' },
      fechar: 'Close', trancada: (n, nv) => `The ${n} screen is part of ${nv} mode. Want to unlock just this one? The rest of the app stays the same.`, liberarBt: 'Unlock and open', liberadaOk: 'Done, unlocked. To lock it again, go to Settings.', abrir: 'Jarvimp · DropQuest guide (click to light up)',
      ajTit: 'Guide (Jarvimp)', ajDica: 'Jarvimp answers from his own vocabulary, offline. If you want him to answer anything, add your OpenAI API key (platform.openai.com → API keys). The key is stored encrypted on this PC and only the question goes to OpenAI; usage is billed to your OpenAI account (separate from a ChatGPT subscription).',
      ajChave: 'OpenAI API key', ajModelo: 'Model', ajSalvar: 'Test and save', ajTirar: 'Remove the key', ajLigada: 'ChatGPT connected to the guide ✓', ajDesligada: 'No key: Jarvimp uses only his vocabulary.', ajTestando: 'Testing the key…',
      erros: { 'chave-invalida': 'That doesn\'t look like an OpenAI key (it starts with sk-).', 'sem-cripto': 'Windows did not allow encryption to store the key.', 'sem-chave': 'No OpenAI key.' } }
  };
  const tx = k => (T[window.L] || T.pt)[k];
  let modo = '', classesEn = {};   // modo: 'app' (DropQuest) ou 'fora' (o jogo); classes/ascendências PT → EN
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
  // clicar em qualquer lugar fora da lanterna apaga o balão (ele não fica preso na tela se o mouse sair sem o app perceber)
  document.addEventListener('pointerdown', e => { if (!balao.hidden && !caixa.contains(e.target)) { esconderBalao(); if (!aberto) humor('dormindo'); } }, true);
  window.addEventListener('blur', () => { if (!aberto) esconderBalao(); });
  caixa.addEventListener('click', () => (aberto ? fechar() : abrir()));

  async function carregar() {
    if (busca) return;
    const [b, A, d, C, I, DS] = await Promise.all([window.imp.guia('base'), window.imp.arvore().catch(() => null), window.imp.dados().catch(() => ({})), window.imp.craft().catch(() => null), window.imp.guia('ia'), window.imp.descricoes().catch(() => null)]);
    busca = window.GuiaBusca.criar(b.guia);
    gloss = window.GuiaGlossario.criar({ craft: C, arvore: A, gemas: b.gemas, ptGemas: (d || {}).ptGemas, descricoes: DS });
    if (I && !I.erro) ia = I;
    // nomes de classe e ascendência (PT e EN) → o nome em inglês, que é o que a wiki usa
    const add = (en, pt) => { if (!en) return; classesEn[window.GuiaBusca.norm(en)] = en; if (pt) classesEn[window.GuiaBusca.norm(pt)] = en; };
    for (const [en, pt] of Object.entries(window.CLASSES_PT || {})) add(en, pt);
    for (const [en, pt] of Object.entries((d || {}).ascPt || {})) if (!/\d$/.test(en)) add(en, pt);
  }
  const tela = () => window.__tela || 'campanha';
  function abrir() {
    aberto = true; caixa.classList.add('on'); humor('acesa'); caixa.title = ''; esconderBalao();
    chat.hidden = false;
    if (!msgs.length && !modo) msgs.push({ de: 'ela', txt: tx('modoPerg'), escolha: true });   // veio de um botão do app com o assunto já escolhido: não pergunta
    desenhar(); carregar().then(desenhar);
    setTimeout(() => { const i = chat.querySelector('input'); i && i.focus(); }, 60);
  }
  function fechar() { aberto = false; caixa.classList.remove('on'); chat.hidden = true; humor('dormindo'); }
  window.abrirGuia = abrir;
  window.fecharGuia = () => { if (aberto) fechar(); else humor('dormindo'); };   // o app fechou pela barra do jogo: o Jarvimp volta a dormir

  // ---------- boas-vindas (primeira vez) e o tour do Jarvimp pelas telas ----------
  const TOUR = {
    pt: { bvTit: 'Vamos começar juntos!', bvTxt: 'Temos o Jarvimp, que te mostra o app tela por tela, ou você pode ir no manual. Como quer fazer?', bvJarvimp: 'Com o Jarvimp', bvManual: 'Vou no manual',
      prox: 'Próximo', volta: 'Voltar', sair: 'Sair do tour', fim: 'Bora jogar!', passo: (i, n) => `${i} de ${n}`,
      passos: [
        ['campanha', '#avancar', 'Campanha', 'Aqui fica o roteiro de cada ato: onde ir, o que fazer e os chefes. Ele avança sozinho lendo o log do jogo, e o HUD mostra o passo por cima do jogo.'],
        ['builds', '#importar-build', 'Builds Importadas', 'As builds que você importou. O recomendado aqui é importar o arquivo do Mobalytics (Download Build File): vêm as gemas de cada ato e a árvore de passivas. Depois é só Usar no HUD.'],
        ['mapas', '.md-agora', 'Drop Atlas', 'No endgame, o Drop Atlas mede o tempo de cada mapa do Atlas, compara com o anterior e faz as médias de 5, 10, 15 e 20 mapas. Também dá para ligar o HUD do Drop Atlas.'],
        ['builder', '#db-codigo, .db-instalar, .db-motor', 'Drop Builder', 'O planejador com o motor do Path of Building: cole o código ou link do PoB e veja DPS, vida, defesas, a árvore de passivas e a do Atlas.'],
        ['craft', '.cf-cats', 'Crafting', 'Simulador de craft: escolha a base, clique numa currency e use no item (botão direito ou arrastando). Ctrl+C no jogo traz o seu item para cá.'],
        ['ajustes', '#sec-mapeamento', 'Ajustes', 'Aqui ficam o HUD, os atalhos, o controle (mapeamento por jogo, automático pelo jogo aberto) e a chave do ChatGPT para mim.'],
        [null, '#lanterninha', 'Eu, o Jarvimp', 'Sempre que tiver dúvida, é só me acender aqui no canto. E se quiser ver este tour de novo, me pede: “fazer o tour”.']
      ] },
    en: { bvTit: 'Let’s start together!', bvTxt: 'Jarvimp can show you the app screen by screen, or you can go manual. How do you want to do it?', bvJarvimp: 'With Jarvimp', bvManual: 'I’ll go manual',
      prox: 'Next', volta: 'Back', sair: 'Leave tour', fim: 'Let’s play!', passo: (i, n) => `${i} of ${n}`,
      passos: [
        ['campanha', '#avancar', 'Campaign', 'Each act’s route: where to go, what to do and the bosses. It moves on by itself reading the game log, and the HUD shows the step over the game.'],
        ['builds', '#importar-build', 'Imported builds', 'The builds you imported. The recommended import here is the Mobalytics file (Download Build File): it brings each act’s gems and the passive tree. Then just Use on HUD.'],
        ['mapas', '.md-agora', 'Drop Atlas', 'In the endgame, Drop Atlas times each Atlas map, compares it with the previous one and averages 5, 10, 15 and 20 maps. You can also turn on the Drop Atlas HUD.'],
        ['builder', '#db-codigo, .db-instalar, .db-motor', 'Drop Builder', 'The planner running the Path of Building engine: paste a PoB code or link and see DPS, life, defences, the passive tree and the Atlas tree.'],
        ['craft', '.cf-cats', 'Crafting', 'Crafting simulator: pick the base, click a currency and use it on the item (right-click or drag). Ctrl+C in game brings your item here.'],
        ['ajustes', '#sec-mapeamento', 'Settings', 'HUD, shortcuts, controller (mapping per game, automatic by the open game) and the ChatGPT key for me.'],
        [null, '#lanterninha', 'Me, Jarvimp', 'Whenever you have a question, just light me up here in the corner. To see this tour again, ask me: “take the tour”.']
      ] }
  };
  const tt = k => (TOUR[window.L] || TOUR.pt)[k];
  const cartaoTour = document.createElement('div'); cartaoTour.id = 'jarvimp-tour'; cartaoTour.hidden = true; document.body.appendChild(cartaoTour);
  let passoTour = -1;
  function acenderTour(sel) {
    document.querySelectorAll('.guia-neon').forEach(e => e.classList.remove('guia-neon'));
    let n = 0; const tenta = () => { const el = sel.split(',').map(x => document.querySelector(x.trim())).find(Boolean); if (!el) { if (n++ < 6) setTimeout(tenta, 400); return; } el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.add('guia-neon'); };
    tenta();
  }
  // o tour mostra só as telas que o nível do jogador vê (sem cadeado e sem tela oculta)
  const passosTour = () => tt('passos').filter(p => !p[0] || !window.Niveis || !window.__E || window.Niveis.podeVer(window.__E.cfg.nivel, p[0], window.__E.cfg.telasLiberadas));
  let listaTour = [];
  function mostrarPasso() {
    const ps = listaTour, p = ps[passoTour]; if (!p) return fimTour();
    if (p[0]) window.irGuia(p[0], p[1] && p[1].startsWith('#sec-') ? p[1].slice(1) : undefined);
    setTimeout(() => acenderTour(p[1]), p[0] ? 450 : 0);
    humor(passoTour === ps.length - 1 ? 'comemorar' : 'falar', 2.4);
    const ult = passoTour === ps.length - 1;
    cartaoTour.innerHTML = `<div class="jt-cab"><b>${esc(p[2])}</b><span>${tt('passo')(passoTour + 1, ps.length)}</span></div><p>${esc(p[3])}</p>
      <div class="jt-bts">${passoTour ? `<button class="btn leve" data-tour="volta">${tt('volta')}</button>` : ''}<button class="btn leve" data-tour="sair">${tt('sair')}</button><button class="btn prim" data-tour="prox">${ult ? tt('fim') : tt('prox')}</button></div>`;
    cartaoTour.hidden = false;
  }
  function iniciarTour() { fechar(); passoTour = 0; listaTour = passosTour(); caixa.classList.add('on'); humor('acesa'); mostrarPasso(); }
  function fimTour() { passoTour = -1; cartaoTour.hidden = true; document.querySelectorAll('.guia-neon').forEach(e => e.classList.remove('guia-neon')); caixa.classList.remove('on'); humor('dormindo'); }
  cartaoTour.addEventListener('click', ev => {
    const b = ev.target.closest('[data-tour]'); if (!b) return;
    if (b.dataset.tour === 'prox') { passoTour++; mostrarPasso(); } else if (b.dataset.tour === 'volta') { passoTour = Math.max(0, passoTour - 1); mostrarPasso(); } else fimTour();
  });
  window.iniciarTour = iniciarTour;
  // boas-vindas: só na primeira vez (instalação nova), logo depois que o app carrega
  const bv = document.createElement('div'); bv.id = 'jarvimp-bv'; bv.hidden = true; document.body.appendChild(bv);
  // instalação nova: primeiro "como você joga?" (o nível), depois "com o Jarvimp ou no manual?"
  function boasVindas() {
    if (window.__E && window.__E.cfg.nivelEscolhido) bv.dataset.nivel = bv.dataset.nivel || window.__E.cfg.nivel;   // já escolheu antes (fechou o app no meio)
    if (window.Niveis && !bv.dataset.nivel) {
      const tg = (...a) => window.t(...a);
      bv.innerHTML = `<div class="jbv-caixa jbv-nivel"><div class="rot"><span class="los"></span>DropQuest</div><h2>${esc(tg('bvNivTit'))}</h2><p>${esc(tg('bvNivTxt'))}</p>
        <div class="nv-opcoes">${window.Niveis.NIVEIS.map(n => `<button class="nv-op" data-bv-nivel="${n}"><b>${esc(tg('bvNiv_' + n))}</b><small>${esc(tg('nivelDesc_' + n))}</small></button>`).join('')}</div>
        <p class="jbv-dica">${esc(tg('bvNivDica'))}</p></div>`;
      bv.hidden = false; humor('espiar'); return;
    }
    bv.innerHTML = `<div class="jbv-caixa"><div class="rot"><span class="los"></span>DropQuest</div><h2>${tt('bvTit')}</h2><p>${tt('bvTxt')}</p>
      <div class="jbv-bts"><button class="btn prim" data-bv="jarvimp">${tt('bvJarvimp')}</button><button class="btn" data-bv="manual">${tt('bvManual')}</button></div></div>`;
    bv.hidden = false; humor('espiar');
  }
  bv.addEventListener('click', ev => {
    const nv = ev.target.closest('[data-bv-nivel]');
    if (nv) { bv.dataset.nivel = nv.dataset.bvNivel; if (window.mudarNivel) window.mudarNivel(nv.dataset.bvNivel, true); return boasVindas(); }
    const b = ev.target.closest('[data-bv]'); if (!b) return;
    bv.hidden = true; window.imp.guia('boasVindasFeita');
    if (b.dataset.bv === 'jarvimp') iniciarTour(); else humor('dormindo');
  });
  window.abrirBoasVindas = boasVindas;
  setTimeout(() => window.imp.guia('boasVindas').then(r => { if (r && r.mostrar) boasVindas(); }).catch(() => {}), 1500);

  // ---------- a conversa ----------
  const tipoTxt = t => (tx('tipos') || {})[t] || t;
  // os menus do app (o "Me leve lá" de cada um abre a tela)
  const MENUS = [['campanha', 'Campanha', 'Campaign'], ['builds', 'Builds Importadas', 'Imported builds'], ['drop-atlas', 'Drop Atlas', 'Drop Atlas'], ['drop-builder', 'Drop Builder', 'Drop Builder'], ['crafting', 'Crafting', 'Crafting'], ['menu-ajustes', 'Ajustes', 'Settings']];
  function htmlMsg(m) {
    if (m.de === 'eu') return `<div class="gm eu">${esc(m.txt)}</div>`;
    let h = `<div class="gm ela">${m.txt ? `<p>${esc(m.txt)}</p>` : ''}`;
    if (m.termo) {
      const t = m.termo, pt = window.L !== 'en' && t.pt && t.pt !== t.en ? t.pt : null;
      h += `<div class="gm-termo">${t.icone ? `<img src="https://cdn.poe2db.tw/image/${esc(String(t.icone).replace(/\.dds$/i, ''))}.webp" alt="" onerror="this.remove()">` : ''}<div><b>${esc(pt || t.en)}</b>${pt ? `<small>${esc(t.en)}</small>` : ''}<em>${esc(tipoTxt(t.tipo))}</em></div></div>
        ${t.exp ? `<p>${esc(t.exp[window.L === 'en' ? 1 : 0])}</p>` : ''}
        ${(window.L !== 'en' && t.jogoPt) ? `<p class="gm-jogo"><span>${tx('noJogo')}</span>${esc(t.jogoPt)}</p>` : t.jogo ? `<p class="gm-jogo"><span>${tx('noJogo')}</span>${esc(t.jogo)}</p>` : ''}`;
    }
    if (m.escolha) h += `<div class="gm-modo"><button class="btn prim" data-guia-modo="app">${tx('mApp')}</button><button class="btn" data-guia-modo="fora">${tx('mFora')}</button><button class="btn leve" data-guia-tour>${tx('tourBt')}</button></div>`;
    if (m.tour) h += `<button class="gm-ir" data-guia-tour>➜ ${tx('tourBt')}</button>`;
    if (m.wiki) h += `<div class="gm-wiki"><b>${esc(m.wiki.titulo)}</b><small>${m.wiki.pt ? tx('doPoe2db') : tx('emIngles')}</small><p>${esc(m.wiki.texto)}</p><div class="gm-links"><a data-link="${esc(m.wiki.wiki)}">${tx('verWiki')} ↗</a><a data-link="${esc(m.wiki.poe2db)}">${tx('verDb')} ↗</a></div></div>`;
    if (m.noticias) h += `<div class="gm-wiki"><small>${tx('noticiasTit')}</small>${m.noticias.map(n => `<a class="gm-not" data-link="${esc(n.url)}"><b>${esc(n.titulo)}</b><span>${esc(new Date(n.data).toLocaleDateString(window.L === 'en' ? 'en-US' : 'pt-BR'))}</span></a>`).join('')}</div>`;
    if (m.ir) h += `<button class="gm-ir" data-guia-ir="${esc(m.ir)}">➜ ${tx('ir')}</button>`;
    if (m.liberar) h += `<button class="gm-ir" data-guia-liberar="${esc(m.liberar)}">➜ ${tx('liberarBt')}</button>`;
    if (m.sug && m.sug.length) h += `<div class="gm-sug"><span>${tx('quis')}</span>${m.sug.map(s => `<button data-guia-perg="${esc(s.q)}">${esc(s.q)}</button>`).join('')}</div>`;
    if (m.ajuda) {
      const menus = MENUS.map(([id, pt, en]) => `<button class="gm-menu" data-guia-ir="${id}">${esc(window.L === 'en' ? en : pt)}</button>`).join('');
      h += `<div class="gm-sug"><span>${tx('menus')}</span>${menus}</div><div class="gm-sug"><span>${tx('comoPerg')}</span>${tx('exemplos').map(q => `<button data-guia-perg="${esc(q)}">${esc(q)}</button>`).join('')}</div>`;
    }
    if (m.dica) h += `<p class="gm-dica">${esc(m.dica)}</p>`;
    return h + '</div>';
  }
  function desenhar() {
    if (!aberto) return;
    const sugs = modo === 'fora' ? tx('exFora') : busca ? busca.sugestoesDaTela(tela(), window.L) : [];
    chat.innerHTML = `<header><div><b>${tx('nome')}</b><small>${ia.tem ? tx('subIA') : tx('sub')}</small></div><button class="gm-x" data-guia-fechar title="${tx('fechar')}">✕</button></header>
      <div class="gm-lista">${msgs.map(htmlMsg).join('')}${ocupado ? `<div class="gm ela pensa">${tx('pensando')}</div>` : ''}</div>
      ${sugs.length ? `<div class="gm-chips">${sugs.map(s => `<button data-guia-perg="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : ''}
      <form class="gm-form"><input type="text" maxlength="300" placeholder="${tx('ph')}" autocomplete="off"><button class="btn prim" type="submit">${tx('enviar')}</button></form>`;
    const l = chat.querySelector('.gm-lista'); l.scrollTop = l.scrollHeight;
  }
  const textoDe = it => (window.L === 'en' ? it.e : it.p);
  // palavras-chave: o jogo, as notícias oficiais e o que é do app
  const RE_DIABLO = /\b(diablo|d4|diablo ?iv|diablo ?4)\b/;
  const RE_POE2 = /\b(path of exile ?2|poe ?2|poe2)\b/;
  const RE_NOTICIA = /\b(liga|ligas|league|leagues|lancamento|lanca|launch|release|patch|patch notes|notas de atualizacao|novidade|novidades|noticia|noticias|news|anuncio|anuncios|announcement|temporada|season|quando sai|data|evento|expansao|expansion|proxima liga|nova liga|next league|new league)\b/;
  const LIMPA_Q = /\b(o que e|o que sao|oque|que e|qual|quais|como|onde|quando|me fala|explica|explique|sobre|what is|what are|what s|how|where|when|tell me about|explain|about|o|a|os|as|um|uma|de|do|da|no|na|em|the|a|an|of|in|on|is|e|funciona|funcionam|funcionamento|work|works|working|does|do|did|can|i|my|me|you|is there|tem|ter|existe|path of exile ?2|poe ?2|poe2|no jogo|in game|pra|para|serve|faz)\b/g;
  // palavras principais do jogo em PT → o termo em inglês que a wiki usa (frases antes das palavras soltas)
  const PT_EN = [['arvore de passivas', 'passive skill tree'], ['arvore do atlas', 'atlas passive tree'], ['escudo de energia', 'energy shield'], ['carga de furia', 'frenzy charge'], ['carga de poder', 'power charge'],
    ['carga de vigor', 'endurance charge'], ['carga de resistencia', 'endurance charge'], ['chance de critico', 'critical hit chance'], ['dano critico', 'critical damage bonus'], ['pedra angular', 'keystone'],
    ['abismo', 'abyss'], ['fenda', 'breach'], ['delirio', 'delirium'], ['expedicao', 'expedition'], ['incursao', 'incursion'], ['ritual', 'ritual'], ['mapa', 'map'], ['mapas', 'map'], ['chefe', 'boss'], ['chefes', 'boss'],
    ['ascendencia', 'ascendancy'], ['ascendencias', 'ascendancy'], ['gema', 'gem'], ['gemas', 'gem'], ['suporte', 'support gem'], ['espirito', 'spirit'], ['armadura', 'armour'], ['evasao', 'evasion'],
    ['resistencia', 'resistance'], ['resistencias', 'resistance'], ['vida', 'life'], ['critico', 'critical hit'], ['sangramento', 'bleeding'], ['veneno', 'poison'], ['ignicao', 'ignite'], ['congelamento', 'freeze'],
    ['congelar', 'freeze'], ['choque', 'shock'], ['eletrificar', 'shock'], ['atordoamento', 'stun'], ['lacaio', 'minion'], ['lacaios', 'minion'], ['moeda', 'currency'], ['essencia', 'essence'], ['pressagio', 'omen'],
    ['runa', 'rune'], ['joia', 'jewel'], ['joias', 'jewel'], ['frasco', 'flask'], ['frascos', 'flask'], ['amuleto', 'amulet'], ['anel', 'ring'], ['cinto', 'belt'], ['elmo', 'helmet'], ['luvas', 'gloves'], ['botas', 'boots'],
    ['arco', 'bow'], ['besta', 'crossbow'], ['lanca', 'spear'], ['cajado', 'staff'], ['varinha', 'wand'], ['escudo', 'shield'], ['espada', 'sword'], ['machado', 'axe'], ['maca', 'mace'], ['bordao', 'quarterstaff'],
    ['corrupcao', 'corrupted'], ['corrompido', 'corrupted'], ['qualidade', 'quality'], ['nivel do item', 'item level'], ['santuario', 'sanctum'], ['provacao', 'trial'], ['provacoes', 'trial'], ['torre', 'tower'], ['pedra de caminho', 'waystone'], ['pedras guia', 'waystone'], ['pedra guia', 'waystone'], ['tabua', 'tablet']];
  const paraIngles = q => { let x = ' ' + q + ' '; for (const [pt, en] of PT_EN) x = x.replace(new RegExp(' ' + pt + ' ', 'g'), ' ' + en + ' '); return x.trim(); };
  async function pesquisar(q) {
    ocupado = true; msgs.push({ de: 'ela', txt: tx('espera') }); humor('pensar'); desenhar();
    let r = null; try { r = await window.imp.guia('pesquisar', { q, L: window.L }); } catch { r = null; }
    ocupado = false;
    if (r && r.titulo) { msgs.push({ de: 'ela', txt: tx('achei'), wiki: r }); humor('falar', 2.6); }
    else { msgs.push({ de: 'ela', txt: tx('naoAchei') + (r && r.erro ? ` (${tx('fonteOff')})` : ''), ajuda: true }); humor('acesa'); }
    desenhar();
  }
  async function perguntar(q) {
    q = String(q || '').trim(); if (!q || ocupado) return;
    await carregar();
    msgs.push({ de: 'eu', txt: q });
    const n = window.GuiaBusca.norm(q);
    // pedir o tour de novo ("fazer o tour", "tutorial", "me mostra o app")
    if (/\b(tour|tutorial|passo a passo|me mostra o app|me ensina|aprender a usar|guia do app|show me the app|walkthrough)\b/.test(n)) { msgs.push({ de: 'ela', txt: tx('tourTxt'), tour: true }); humor('falar', 2); return desenhar(); }
    // 0) o jogo pela palavra-chave: Diablo (ainda não) · Path of Exile 2 / PoE2 = de fora
    if (RE_DIABLO.test(n)) { msgs.push({ de: 'ela', txt: tx('diablo') }); humor('falar', 2); return desenhar(); }
    const doJogo = RE_POE2.test(n) || modo === 'fora';
    // 1) notícias oficiais (liga nova, lançamento, patch)
    if (RE_NOTICIA.test(n) && (doJogo || !busca.buscar(q, tela()).melhor)) {
      ocupado = true; msgs.push({ de: 'ela', txt: tx('espera') }); humor('pensar'); desenhar();
      let r = null; try { r = await window.imp.guia('noticias'); } catch { r = null; }
      ocupado = false;
      if (r && r.itens && r.itens.length) { msgs.push({ de: 'ela', txt: tx('achei'), noticias: r.itens }); humor('falar', 2.4); }
      else { msgs.push({ de: 'ela', txt: tx('naoAchei') + ` (${tx('fonteOff')})`, ajuda: true }); humor('acesa'); }
      return desenhar();
    }
    // 2) "o que é X" com o glossário do jogo (sem internet)
    const termo = gloss.buscar(q), r = busca.buscar(q, tela());
    if (termo && (gloss.pedeDefinicao(q) || doJogo || !r.melhor)) { msgs.push({ de: 'ela', termo }); humor('falar', 2.2); return desenhar(); }
    // 3) classe ou ascendência pela palavra principal → resumo da wiki do PoE2
    // aceita gênero e erro de digitação ("Mercenária" = Mercenário = Mercenary)
    const palavrasQ = n.split(' '), semGenero = w => w.replace(/(a|o|as|os)$/, '');
    // o nome mais longo primeiro (Witchhunter antes de Witch); erro de digitação vale, prefixo não
    const classe = Object.keys(classesEn).sort((x, y) => y.length - x.length).find(k => k.split(' ').every(p => palavrasQ.some(w => w === p || (p.length >= 5 && semGenero(w) === semGenero(p)) || window.GuiaBusca.casa(w, p) === 1)));
    if (classe && (doJogo || gloss.pedeDefinicao(q) || !r.melhor)) return pesquisar(classesEn[classe]);
    // 4) uma tela/função do app (a menos que a pessoa escolheu "de fora")
    if (r.melhor && !(modo === 'fora' && !r.melhor.tela)) { if (!(modo === 'fora' && r.nota < 4)) { msgs.push({ de: 'ela', txt: textoDe(r.melhor), ir: (r.melhor.tela || r.melhor.alvo) ? r.melhor.id : null }); humor('falar', 2.4); return desenhar(); } }
    const sug = r.sugestoes.map(s => ({ q: ((window.L === 'en' ? s.se : s.s) || [])[0] })).filter(s => s.q);
    // 5) com a chave da OpenAI: a IA responde
    if (ia.tem) {
      ocupado = true; humor('pensar'); desenhar();
      // as últimas mensagens da conversa (só desta sessão) vão junto, para ele lembrar do que já foi falado
      const historico = msgs.slice(0, -1).filter(m => m.txt && !m.escolha).slice(-6).map(m => ({ de: m.de, txt: String(m.txt).slice(0, 400) }));
      const resp = await window.imp.guia('perguntar', { pergunta: q, tela: tela(), historico });
      ocupado = false;
      if (resp && !resp.erro && resp.resposta) { const it = resp.intencao && busca.porId(resp.intencao); msgs.push({ de: 'ela', txt: resp.resposta, ir: it ? it.id : null }); humor('falar', 2.6); return desenhar(); }
    }
    // 6) do jogo e sem resposta pronta: pesquisa nos sites de confiança (wiki do PoE2 + poe2db)
    const chave = n.replace(LIMPA_Q, ' ').replace(/\s+/g, ' ').trim();
    if ((doJogo || !r.melhor) && chave.length >= 3 && modo !== 'app') return pesquisar(paraIngles(chave));
    msgs.push({ de: 'ela', txt: tx('naoSei'), sug, ajuda: true, dica: ia.tem ? '' : tx('dicaIA') }); humor('acesa'); desenhar();
  }
  // "Me leve lá": abre a tela e acende o botão/campo com neon (ou a seção)
  function levar(id) {
    const it = busca && busca.porId(id); if (!it) return;
    const E = window.__E;
    if (it.tela && E && window.Niveis && !window.Niveis.podeVer(E.cfg.nivel, it.tela, E.cfg.telasLiberadas)) return window.irGuia(it.tela);   // trancada: só o aviso, sem clicar em abas de outra tela
    humor('comemorar', 1.6);
    if (it.tela) window.irGuia(it.tela, it.secao);
    document.querySelectorAll('.guia-neon').forEach(e => e.classList.remove('guia-neon'));
    // o botão pode demorar a aparecer (tela que carrega dados): tenta de novo algumas vezes antes de acender o título
    const acender = (tentativa = 0) => {
      // vários alvos separados por vírgula: o primeiro da lista que existir (ordem de preferência)
      const alvo = (it.alvo && it.alvo.split(',').map(x => document.querySelector(x.trim())).find(Boolean)) || (it.secao && document.getElementById(it.secao));
      if (!alvo && it.alvo && tentativa < 4) return setTimeout(() => acender(tentativa + 1), 450);
      const el = alvo || (it.tela && document.querySelector('#conteudo h1, .corpo h1, section h1'));
      if (!el) return;
      el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.remove('guia-neon'); void el.offsetWidth; el.classList.add('guia-neon');
      setTimeout(() => el.classList.remove('guia-neon'), 3600);
    };
    // a aba ou vista certa (Drop Builder: Build/Árvore/Atlas · Builds: Gemas/Árvore · Crafting: Bancada/Inventário)
    setTimeout(() => {
      const ab = it.abrir && document.querySelector(it.abrir);
      if (ab && !ab.classList.contains('on')) { ab.click(); setTimeout(() => acender(), 500); } else acender();
    }, it.tela ? 380 : 0);
  }
  window.__guiaLevar = levar;
  // rodapé "Pergunte ao Jarvimp" e Glossário: clicar numa palavra faz o Jarvimp responder com o texto do vocabulário,
  // mesmo que a pessoa nunca tenha aberto o guia. O "Me leve lá" continua sendo um clique dela (nada abre sozinho).
  window.guiaResponder = async (id, rotulo) => {
    await carregar();
    const it = busca && busca.porId(id); if (!it) return;
    if (!modo) modo = 'app';   // veio de um menu do app: não precisa perguntar "app ou jogo?"
    msgs.push({ de: 'eu', txt: rotulo || ((window.L === 'en' ? it.se : it.s) || [])[0] || id }, { de: 'ela', txt: textoDe(it), ir: (it.tela || it.alvo) ? it.id : null });
    if (!aberto) abrir(); else desenhar();
    humor('falar', 2.4);
  };
  // "Tenho uma dúvida": um tópico do jogo vira pergunta ao Jarvimp (glossário do jogo, wiki ou a IA, se ligada)
  window.guiaPerguntar = q => {
    if (!modo) modo = 'fora';
    if (!aberto) abrir();
    return perguntar(q);
  };
  // "O que é?" de uma tela (ex.: Fim de jogo): o Jarvimp responde com a explicação pronta daquela tela, sem internet
  window.guiaExplicar = (pergunta, txt) => {
    if (!modo) modo = 'fora';
    msgs.push({ de: 'eu', txt: pergunta }, { de: 'ela', txt });
    if (!aberto) abrir(); else desenhar();
    humor('falar', 2.4);
  };
  // tela trancada pelo nível do jogador: o Jarvimp avisa e oferece destrancar só ela
  window.guiaTrancada = (tela, nome, nivelNome) => {
    if (!modo) modo = 'app';
    const ult = msgs[msgs.length - 1];
    if (!(ult && ult.liberar === tela)) msgs.push({ de: 'ela', txt: tx('trancada')(nome, nivelNome), liberar: tela });   // clicou de novo: não repete
    if (!aberto) abrir(); else desenhar();
    humor('falar', 2);
  };
  chat.addEventListener('submit', ev => { ev.preventDefault(); const i = chat.querySelector('input'); const q = i.value; i.value = ''; perguntar(q).then(() => { const n = chat.querySelector('input'); n && n.focus(); }); });
  chat.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-guia-fechar')) return fechar();
    if (b.dataset.guiaPerg) return perguntar(b.dataset.guiaPerg);
    if (b.dataset.guiaIr) return levar(b.dataset.guiaIr);
    if (b.dataset.guiaLiberar) { const tl = b.dataset.guiaLiberar; b.disabled = true; msgs.push({ de: 'ela', txt: tx('liberadaOk') }); humor('comemorar', 1.6); desenhar(); return window.liberarTela && window.liberarTela(tl); }
    if (b.hasAttribute('data-guia-tour')) return iniciarTour();
    if (b.dataset.guiaModo) { modo = b.dataset.guiaModo; msgs.push({ de: 'eu', txt: modo === 'app' ? tx('mApp') : tx('mFora') }, { de: 'ela', txt: modo === 'app' ? tx('mAppOk') : tx('mForaOk') }); humor('falar', 2); return desenhar(); }
  });
  // links dos sites (wiki, poe2db, notícias): abrem no navegador
  chat.addEventListener('click', ev => { const a = ev.target.closest('a[data-link]'); if (a) { ev.preventDefault(); window.imp.abrirLink(a.dataset.link); } });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && aberto) fechar(); });
  // trocou o idioma: os textos fixos acompanham
  window.atualizarGuia = () => { if (!balao.hidden) balao.textContent = tx('chama'); if (!bv.hidden) boasVindas(); desenhar(); };   // a pergunta de boas-vindas acompanha o idioma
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
