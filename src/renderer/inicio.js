// Meu próximo passo (só no nível Iniciante): uma tela só com o que o iniciante precisa agora.
//   esquerda · o passo da campanha em frase simples, a build e como saber se um item presta
//   direita  · o Jarvimp grande (o mesmo avatar 3D do guia) falando pelo balão, e a lista "antes de sair da cidade"
// As falas e a lista vêm de src/sugestoes.js (só o log do jogo e o guia da campanha). O Jarvimp fala como lembrete
// ("Hey, se…") e nada abre sozinho: todo botão daqui é a pessoa quem clica.
// Duas abas: Início do jogo (a campanha) e Fim de jogo (o primeiro contato com o endgame, src/renderer/fim-de-jogo-dados.js).
// A tela abre na aba da fase do jogador; depois do clique, vale a aba que a pessoa escolheu.
(function (raiz) {
  const esc = raiz.esc, t = (...a) => raiz.t(...a);
  const en = () => raiz.L === 'en';
  // a coluna do Jarvimp é criada uma vez só (um avatar 3D por app): sai e volta para a tela, sem recriar o WebGL
  let col = null, palco = null, avatar = null, falas = [], iFala = 0, timerFala = 0, chaveLista = '', chaveFalas = '';
  const feitos = new Set();
  let ofertaFechada = false;   // "Agora não" na oferta do Intermediário: não pergunta de novo nesta sessão   // itens marcados da lista, valem só para esta visita à cidade
  let visitaAtual = null;
  // ---------- aba Fim de jogo ----------
  const FJ = () => raiz.FIM_JOGO;
  const guardado = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch { return null; } };
  const fjFeitos = new Set(guardado('fimjogo:feitos') || []);   // passos marcados com "Já fiz"
  let abaEscolhida = guardado('inicio:aba');                     // null = a aba da fase do jogador
  // chegou aos mapas: o Drop Atlas já contou um mapa, ou a área é de endgame (nível 65+)
  const nosMapasDe = E => { const md = E && E.mapDevice; return !!(md && (md.atual || md.feitos > 0 || md.total > 0)) || ((E && E.vivo && E.vivo.nivelArea) || 0) >= 65; };
  const abaDe = E => abaEscolhida || (nosMapasDe(E) ? 'fim' : 'inicio');
  function criarColuna() {
    col = document.createElement('aside'); col.className = 'in-jv';
    col.innerHTML = `<div class="in-jv-top"><b>JARVIMP</b><span class="in-jv-st"></span></div>
      <div class="in-lista"></div>
      <button class="btn prim in-duvida" data-in-ir="duvidas"></button>`;
    // o Jarvimp fica fora da caixa, grande, embaixo dela na coluna da direita (termina junto com os blocos da esquerda)
    palco = document.createElement("div"); palco.className = "in-palco";
    palco.innerHTML = `<div class="in-cb"><span class="in-ras"><i></i><i></i><i></i></span><div class="in-cb-top"><b>Jarvimp</b><span></span></div><div class="in-sw"><div class="in-bal"><svg class="in-rabo" viewBox="0 0 34 30" aria-hidden="true"><path d="M30 0 C26 14 16 24 0 30 C16 30 28 26 34 18 Z" fill="currentColor"/></svg><span class="in-txt"></span></div></div></div>

        <div class="in-lant"><canvas aria-label="Jarvimp"></canvas></div><p class="in-dica-jv"></p>`;
    const cv = palco.querySelector('canvas');
    cv.addEventListener('click', () => { if (avatar) avatar.mudar('comemorar', 1.6, 'acesa'); if (raiz.abrirGuia) raiz.abrirGuia(); });   // clicar nele abre a conversa (é um clique da pessoa)
    col.addEventListener('keydown', ev => { const li = ev.target.closest('[data-in-item]'); if (li && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); li.click(); } });
    col.addEventListener('click', ev => {
      const li = ev.target.closest('[data-in-item]'); if (!li) return;
      const id = li.dataset.inItem; feitos.has(id) ? feitos.delete(id) : feitos.add(id);
      chaveLista = ''; raiz.atualizarInicio(raiz.__E);
      const todos = [...col.querySelectorAll('[data-in-item]')].every(x => feitos.has(x.dataset.inItem));
      if (todos) { dizer(t('inTudoPronto')); avatar && avatar.mudar('comemorar', 3, 'acesa'); } else if (feitos.has(id)) dizer(t('inUmMenos'));
    });
  }
  function ligarAvatar() {
    if (avatar || !raiz.LanterninhaAvatar) return;
    try { avatar = raiz.LanterninhaAvatar.criar(palco.querySelector('canvas')); avatar.mudar('acesa'); if (raiz.LanterninhaAvatar.prenderBalao) raiz.LanterninhaAvatar.prenderBalao(palco.querySelector('.in-cb'), palco.querySelector('canvas'), avatar); } catch { avatar = null; }
  }
  raiz.addEventListener && raiz.addEventListener('lanterninha-pronta', () => { if (col && col.isConnected) ligarAvatar(); });
  // balão: estoura do rabicho, o texto entra palavra por palavra, balança devagar e sai antes da próxima fala
  function dizer(txt) {
    const cb = palco && col && col.isConnected && palco.querySelector('.in-cb'); if (!cb) return;
    cb.classList.add('sai');
    setTimeout(() => {
      const w = String(txt).split(' ');
      cb.querySelector('.in-txt').innerHTML = w.map((p, k) => `<span style="animation-delay:${(0.25 + k * 0.05).toFixed(2)}s">${esc(p)}</span>`).join(' ');
      cb.classList.toggle('longo', w.length > 22);
      cb.classList.remove('sai', 'on'); void cb.offsetWidth; cb.classList.add('on');
      if (avatar) avatar.mudar('falar', Math.min(3.2, 0.6 + w.length * 0.08), 'acesa');
    }, cb.classList.contains('on') ? 280 : 0);
  }
  function rodarFalas() {
    clearInterval(timerFala);
    timerFala = setInterval(() => {
      if (!col || !col.isConnected) return clearInterval(timerFala);
      if (document.hidden || !falas.length) return;
      iFala = (iFala + 1) % falas.length; dizer(falas[iFala][en() ? 'en' : 'pt']);
    }, 7500);
  }
  const kbd = s => String(s || '').split('+').map(k => `<kbd>${esc(k)}</kbd>`).join('+');
  raiz.montarInicio = m => {
    if (!col) criarColuna();
    m.innerHTML = `<section id="inicio" data-l="${raiz.L}"><h1>${esc(t('navInicio'))}</h1><p class="sub">${esc(t('inSub'))}</p>
      <div class="in-abas" role="tablist"><button class="in-aba" role="tab" data-in-aba="inicio">${esc(t('inAbaInicio'))}<small></small></button><button class="in-aba" role="tab" data-in-aba="fim">${esc(t('inAbaFim'))}<span class="in-novo" hidden>${esc(t('inAbaNovo'))}</span></button></div>
      <div class="in-corpo"><div class="in-esq">
        <div class="cartao in-oferta" hidden></div>
        <div class="cartao in-agora"></div>
        <div class="in-g2"><div class="cartao in-build"></div><div class="cartao in-item"></div></div>
      </div><div class="fj" hidden></div><div class="in-dir"></div></div></section>`;
    m.querySelector('.in-dir').append(col, palco);
    col.querySelector('.in-duvida').textContent = t('navDuvidas');
    palco.querySelector('.in-cb-top span').textContent = '· ' + t('inAgora');
    col.querySelector('.in-jv-top b').textContent = 'JARVIMP';
    palco.querySelector('.in-dica-jv').textContent = t('inConversar');
    ligarAvatar(); if (avatar) avatar.pausar(false);
    if (avatar && raiz.LanterninhaAvatar.prenderBalao) raiz.LanterninhaAvatar.prenderBalao(palco.querySelector('.in-cb'), palco.querySelector('canvas'), avatar);   // o balão sai do foguinho
    chaveLista = ''; chaveFalas = ''; iFala = 0;
    m.querySelector('#inicio').addEventListener('click', ev => {
      const ab = ev.target.closest('[data-in-aba]');
      if (ab) { abaEscolhida = ab.dataset.inAba; guardado('inicio:aba', abaEscolhida); raiz.atualizarInicio(raiz.__E, true); (document.getElementById('conteudo') || {}).scrollTop = 0; return; }   // a chave das falas já muda com a aba: o Jarvimp troca de assunto na hora
      if (fjClique(ev)) return;
      const o = ev.target.closest('[data-in-oferta]');
      if (o) { if (o.dataset.inOferta === 'sim') raiz.mudarNivel && raiz.mudarNivel('intermediario'); else { ofertaFechada = true; raiz.atualizarInicio(raiz.__E, true); } return; }
      if (ev.target.closest('[data-in-terminei]')) return raiz.mudarNivel && raiz.mudarNivel('intermediario', true);   // clique da pessoa: sobe de nível e mostra o cartão
      const b = ev.target.closest('[data-in-ir], [data-in-feito]'); if (!b) return;
      if (b.dataset.inIr) return raiz.irGuia(b.dataset.inIr);
      raiz.imp.avancar();
    });
    raiz.atualizarInicio(raiz.__E, true);
    if (falas.length) dizer(falas[0][en() ? 'en' : 'pt']);
    rodarFalas();
  };
  // a caixa do Jarvimp tem a mesma altura do primeiro bloco da esquerda (as bordas de baixo ficam na mesma linha)
  function alinhar() {
    const el = document.getElementById('inicio'); if (!el || !col) return;
    if (el.querySelector('.in-corpo').classList.contains('fim')) { col.style.minHeight = ''; return; }   // Fim de jogo: a coluna acompanha a rolagem
    const pri = [...el.querySelectorAll('.in-esq > .cartao')].find(c => !c.hidden);
    el.querySelectorAll('.in-esq > .cartao').forEach(c => { if (c !== pri) c.style.minHeight = ''; });
    col.style.minHeight = ''; if (!pri) return; pri.style.minHeight = '';
    const h = Math.max(pri.offsetHeight, col.offsetHeight) + 'px';   // os dois ficam com a altura do maior
    col.style.minHeight = h; pri.style.minHeight = h;
  }
  raiz.addEventListener && raiz.addEventListener('resize', alinhar);
  // avisos de resistência da build (o mesmo resumo do Meu farm: só a build ativa calculada no Drop Builder)
  function avisosRes(E) {
    const F = raiz.Farm; if (!F || !E) return [];
    const bd = (E.builds || []).find(x => x.id === E.cfg.buildAtiva), rb = E.cfg.resumoBuild;
    const st = rb && bd && bd.pob && rb.cod === F.hashCodigo(bd.pob) ? rb : null;
    return F.avisosBuild(st);
  }
  // o que o log confirma: chegou aos mapas, fez o primeiro mapa, fez os 10 primeiros mapas
  function fjAuto(passo, E) {
    const md = E.mapDevice || {}, n = md.total || md.feitos || 0;
    if (passo.auto === 'atlas') return nosMapasDe(E);
    if (passo.auto === 'mapa') return n > 0 || !!md.atual;
    if (passo.auto === 'tiers') return n >= FJ().META_MAPAS;
    return false;
  }
  const fjFeito = (passo, E) => fjAuto(passo, E) || fjFeitos.has(passo.id);
  function fjMapas(E) {
    const md = E.mapDevice || {}, s = md.sessao || [], n = md.total || md.feitos || 0;
    const niveis = s.map(r => r.nivel).concat(md.atual ? [md.atual.nivel] : []).filter(v => typeof v === 'number');
    const tier = niveis.length ? Math.max(0, Math.max(...niveis) - 64) : 0;
    const r = raiz.Farm ? raiz.Farm.resumoMapas(md) : {};
    return { n, tier, media: r.media5 };
  }
  const tempo = ms => { if (!ms) return '–'; const sx = Math.round(ms / 1000), mm = Math.floor(sx / 60); return mm ? `${mm} min ${sx % 60} s` : `${sx} s`; };
  function desenharFim(el, E, forcar) {
    const box = el.querySelector('.fj'), D = FJ(); if (!D) return;
    const ingl = en(), L = ingl ? 'en' : 'pt', mp = fjMapas(E), av = avisosRes(E);
    const estados = D.PASSOS.map(ps => fjFeito(ps, E)), nf = estados.filter(Boolean).length, agora = estados.indexOf(false);
    const k = JSON.stringify([raiz.L, estados, mp, av.map(a => a.id), [...fjFeitos], raiz.Niveis && E.cfg.nivel]);
    if (!forcar && box.dataset.k === k) return;
    box.dataset.k = k;
    const cartao = (ps, i) => {
      const tx = ps[L], feito = estados[i], auto = ps.auto && fjAuto(ps, E), st = feito ? 'feito' : i === agora ? 'agora' : 'afazer';
      let chip = '';
      if (ps.auto === 'tiers' && !feito) chip = `<span class="fj-chip log"><i></i>${esc(t('fjMapasN', Math.min(mp.n, D.META_MAPAS), D.META_MAPAS) + (mp.tier ? t('fjTierN', mp.tier) : ''))}</span>`;
      else if (auto) chip = `<span class="fj-chip log"><i></i>${esc(t('fjLogOk'))}</span>`;
      else if (ps.res && av.length) chip = `<span class="fj-chip av"><i></i>${esc(t('fjRes', av.length))}</span>`;
      // botão extra (Top 5 ou oferta do Intermediário) + "Já fiz" em todo passo que o log não confirma sozinho
      const extra = ps.oferta && !feito && E.cfg.nivel === 'iniciante' ? `<button class="btn prim" data-fj-oferta>${esc(t('fjLiberar'))}</button>`
        : ps.ir ? `<button class="btn" data-fj-ir="${esc(ps.ir)}">${esc(t('fjTop5'))}</button>` : '';
      const bt = extra + (auto ? '' : `<button class="btn" data-fj-feito="${esc(ps.id)}">${esc(t(feito ? 'fjDesmarcar' : 'fjJaFiz'))}</button>`);
      const bar = ps.auto === 'tiers' && !feito ? `<div class="fj-barra"><i style="width:${Math.round(100 * Math.min(mp.n, D.META_MAPAS) / D.META_MAPAS)}%"></i></div>` : '';
      const mecs = ps.mecs ? `<div class="fj-mecs">${D.MECS.map(m => `<span>${esc(ingl || m[0] === m[1] ? m[0] : `${m[0]} (${m[1]})`)}</span>`).join('')}</div>` : '';
      return `<div class="fj-cx fj-${st}"><div class="fj-cab"><span class="fj-num">${i + 1}</span><span class="fj-st">${esc(t('fjSt_' + st))}</span></div>
        <b class="fj-tit">${esc(tx.t)}${!ingl && tx.n ? ` <span>(${esc(tx.n)})</span>` : ''}</b><p>${esc(tx.d)}</p>${bar}${mecs}
        <div class="fj-pe">${chip}${bt}<button class="fj-oq" data-fj-oq="${i}">${esc(t('fjOque'))}</button></div></div>`;
    };
    let html = `<div class="fj-cx fj-bv"><div class="rot">${esc(t('fjRot'))}</div><b class="fj-grande">${esc(t('fjTit'))}</b><p>${esc(t('fjTxt'))}</p>
        <div class="fj-pe"><button class="btn prim" data-fj-video>▶ ${esc(t('fjVideo'))}</button><span class="fj-chip">${esc(t('fjVideoNota'))}</span></div></div>
      <div class="fj-cx fj-prog"><div class="rot">${esc(t('fjProgRot'))}</div><b class="fj-big">${esc(t('fjDeN', nf, D.PASSOS.length))}<small>${esc(t('fjPassos'))}</small></b>
        <div class="fj-barra"><i style="width:${Math.round(100 * nf / D.PASSOS.length)}%"></i></div>
        <ul><li>${esc(t('fjMapas'))}<b>${mp.n}</b></li><li>${esc(t('fjTier'))}<b>${mp.tier || '–'}</b></li><li>${esc(t('fjMedia'))}<b>${esc(tempo(mp.media))}</b></li></ul>
        <div class="fj-pe"><span class="fj-chip log"><i></i>${esc(t('fjLog'))}</span></div></div>`;
    D.PARTES.forEach((pt, j) => {
      const idx = D.PASSOS.map((ps, i) => ps.parte === j + 1 ? i : -1).filter(i => i >= 0);
      html += `<div class="fj-parte"><div class="rot">${esc(pt[L])}</div><em>${esc(t('fjDeN', idx.filter(i => estados[i]).length, idx.length))}</em></div>` + idx.map(i => cartao(D.PASSOS[i], i)).join('');
    });
    box.innerHTML = `<div class="fj-grade">${html}</div>`;
  }
  // cliques da aba Fim de jogo (todos da pessoa)
  function fjClique(ev) {
    const b = ev.target.closest('[data-fj-feito], [data-fj-oq], [data-fj-ir], [data-fj-oferta], [data-fj-video]'); if (!b) return false;
    const D = FJ(), E = raiz.__E;
    if (b.dataset.fjFeito) { const id = b.dataset.fjFeito; fjFeitos.has(id) ? fjFeitos.delete(id) : fjFeitos.add(id); guardado('fimjogo:feitos', [...fjFeitos]); if (fjFeitos.has(id)) dizer(t('inUmMenos')); raiz.atualizarInicio(E, true); return true; }
    if (b.dataset.fjOq != null) { const ps = D.PASSOS[+b.dataset.fjOq], tx = ps[en() ? 'en' : 'pt']; if (raiz.guiaExplicar) raiz.guiaExplicar(t('fjOqPerg', tx.t), tx.x); return true; }
    if (b.dataset.fjIr) { const g = b.dataset.fjIr, ok = !E || !raiz.Niveis || raiz.Niveis.podeVer(E.cfg.nivel, g, E.cfg.telasLiberadas); ok ? raiz.irGuia(g) : raiz.liberarTela(g); return true; }
    if (b.hasAttribute('data-fj-oferta')) { raiz.mudarNivel && raiz.mudarNivel('intermediario'); return true; }
    if (b.hasAttribute('data-fj-video')) { raiz.imp.abrirLink(D.VIDEO); return true; }
    return false;
  }
  // chamado a cada estado novo (uma vez por segundo): só refaz o pedaço que mudou
  raiz.atualizarInicio = (E, forcar) => {
    const el = document.getElementById('inicio'); if (!el || !E) { if (avatar && col && !col.isConnected) avatar.pausar(true); return; }
    const c = E.campanha || {}, p = c.atual || {}, ingl = en();
    const aba = abaDe(E), fim = aba === 'fim', corpo = el.querySelector('.in-corpo');
    corpo.classList.toggle('fim', fim);
    el.querySelector('.in-esq').hidden = fim; el.querySelector('.fj').hidden = !fim;
    el.querySelectorAll('[data-in-aba]').forEach(b => { const on = b.dataset.inAba === aba; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    el.querySelector('[data-in-aba="inicio"] small').textContent = t('inAbaCamp', (c.passo || 0) + 1, c.total || 0);
    if (fim) guardado('fimjogo:visto', true);
    el.querySelector('.in-novo').hidden = fim || !nosMapasDe(E) || !!guardado('fimjogo:visto');
    if (fim) desenharFim(el, E, forcar);
    const ag = el.querySelector('.in-agora'), k1 = JSON.stringify([raiz.L, c.ato, c.passo, E.vivo && E.vivo.area]);
    if (forcar || ag.dataset.k !== k1) {
      ag.dataset.k = k1;
      ag.innerHTML = `<div class="rot">${esc(t('inAgoraRot', (ingl && E.atos && E.atos[c.ato] && E.atos[c.ato].rotulo_en) || c.rotulo || '', (c.passo || 0) + 1, c.total || 0))}</div>
        <div class="in-passo">${esc((ingl ? p.texto_en : p.texto) || p.texto || '')}</div>
        ${p.chefe ? `<p class="in-linha"><span>${esc(t('inChefe'))}</span>${esc(p.chefe)}</p>` : ''}
        ${(ingl ? p.premio_en : p.premio) ? `<p class="in-linha"><span>${esc(t('inPremio'))}</span>${esc(ingl ? p.premio_en : p.premio)}</p>` : ''}
        <p class="in-dica">${esc(t('inMudaSozinho'))}</p>
        <div class="linha-btn"><button class="btn prim" data-in-feito>${esc(t('inJaFiz'))}</button><button class="btn" data-in-ir="campanha">${esc(t('inVerCampanha'))}</button><button class="btn" data-in-terminei title="${esc(t('inTermineiDica'))}">${esc(t('inTerminei'))}</button></div>`;
    }
    // chegou aos mapas (o Drop Atlas já contou um mapa, ou a área é de endgame): o Jarvimp oferece o Intermediário.
    // Só oferece; nada muda sem o clique da pessoa.
    const md = E.mapDevice, nosMapas = !!(md && (md.atual || md.feitos > 0)) || ((E.vivo && E.vivo.nivelArea) || 0) >= 65;
    const of = el.querySelector('.in-oferta'), mostrarOf = nosMapas && !ofertaFechada;
    if (of.hidden === mostrarOf || forcar) {
      of.hidden = !mostrarOf;
      of.innerHTML = mostrarOf ? `<div class="rot">${esc(t('inOfertaRot'))}</div><b class="in-nome">${esc(t('inOfertaTit'))}</b><p>${esc(t('inOfertaTxt'))}</p><div class="linha-btn"><button class="btn prim" data-in-oferta="sim">${esc(t('inOfertaSim'))}</button><button class="btn" data-in-oferta="nao">${esc(t('inOfertaNao'))}</button></div>` : '';
    }
    const bd = el.querySelector('.in-build'), b = (E.builds || []).find(x => x.id === E.cfg.buildAtiva), k2 = JSON.stringify([raiz.L, b && b.id]);
    if (forcar || bd.dataset.k !== k2) {
      bd.dataset.k = k2;
      bd.innerHTML = `<div class="rot">${esc(t('inBuildRot'))}</div>${b ? `<b class="in-nome">${esc(b.nome || b.id)}</b><p>${esc(t('inBuildTem'))}</p><button class="btn" data-in-ir="builds">${esc(t('inVerGemas'))}</button>` : `<p>${esc(t('inBuildSem'))}</p><button class="btn prim" data-in-ir="builds">${esc(t('inEscolherBuild'))}</button>`}`;
    }
    const it = el.querySelector('.in-item'), at = E.cfg.atalhos || {}, k3 = JSON.stringify([raiz.L, at.precoItem, at.compararItem]);
    if (forcar || it.dataset.k !== k3) {
      it.dataset.k = k3;
      it.innerHTML = `<div class="rot">${esc(t('inItemRot'))}</div>
        <ol class="in-passos"><li>${esc(t('inItem1'))}</li><li>${t('inItem2', kbd(at.precoItem || 'Ctrl+D'))}</li><li>${esc(t('inItem3'))}</li></ol>
        <p class="in-dica">${t('inItemComparar', kbd(at.compararItem || 'Ctrl+Shift+D'))}</p>
        <button class="btn" data-in-ir="receitas">${esc(t('inAprenderCraft'))}</button>`;
    }
    // falas e lista do Jarvimp (src/sugestoes.js)
    const sg = raiz.Sugestoes ? raiz.Sugestoes.sugerir({ ini: E.vivo && E.vivo.ini, nivel: E.vivo && E.vivo.nivel, nivelArea: E.vivo && E.vivo.nivelArea, passo: p, agora: Date.now() }) : { checklist: [], falas: [] };
    const visita = E.vivo && E.vivo.ini && E.vivo.ini.cidade ? JSON.stringify(E.vivo.ini.visita) : null;
    if (visita !== visitaAtual) { visitaAtual = visita; feitos.clear(); chaveLista = ''; }
    const fl = fim ? FJ().FALAS : sg.falas;
    const kf = JSON.stringify([raiz.L, aba, fl.map(f => f.id)]);
    if (kf !== chaveFalas) { const novas = chaveFalas !== ''; chaveFalas = kf; falas = fl; iFala = 0; if (novas && falas.length) dizer(falas[0][ingl ? 'en' : 'pt']); }
    const av = fim ? avisosRes(E) : [];
    const kl = JSON.stringify([raiz.L, aba, sg.checklist.map(x => x.id + x.motivo.pt), [...feitos], av.map(a => a.id)]);
    if (forcar || kl !== chaveLista) {
      chaveLista = kl;
      const st = col.querySelector('.in-jv-st'), nv = E.vivo && E.vivo.nivel;
      st.textContent = t('inLendo') + (nv ? ' · ' + t('nivel') + ' ' + nv : '');
      col.querySelector('.in-lista').innerHTML = fim
        ? `<div class="rot">${esc(t('fjLembretes'))}</div><div class="fj-lemb">${FJ().LEMBRETES.concat(av.slice(0, 1).map(a => ({ pt: [a.pt + '.', t('fjVerPasso9')], en: [a.en + '.', t('fjVerPasso9')] }))).map(x => `<div><b>${esc(x[ingl ? 'en' : 'pt'][0])}</b> ${esc(x[ingl ? 'en' : 'pt'][1])}</div>`).join('')}</div>`
        : sg.checklist.length
        ? `<div class="rot">${esc(t('inAntesSair'))}</div><ul>${sg.checklist.map(x => `<li class="${feitos.has(x.id) ? 'feito' : ''}" data-in-item="${esc(x.id)}" role="checkbox" aria-checked="${feitos.has(x.id)}" tabindex="0"><span class="in-ck"></span><span>${esc(ingl ? x.en : x.pt)}<small>${esc(x.motivo[ingl ? 'en' : 'pt'])}</small></span></li>`).join('')}</ul>`
        : `<p class="in-vazio">${esc(t('inSemLista'))}</p>`;
    }
    alinhar();
  };
})(window);
