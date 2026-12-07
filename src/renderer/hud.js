// HUD por cima do jogo: o passo atual da campanha ou as gemas da build para o nível do personagem.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tempo = ms => {
  if (ms == null || ms < 0) return '—';
  const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = s % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(ss).padStart(2, '0');
};
const caixa = document.getElementById('hud');
let chaveAnt = '';
window.medir = () => window.imp.hudAltura(Math.ceil(caixa.getBoundingClientRect().bottom) + 8);   // inclui a barrinha fixa em cima
// largura mudada pelo canto: o texto se reorganiza e a altura da janela acompanha
new ResizeObserver(() => window.medir()).observe(caixa);

// speedrun: tempo total da corrida comparado com a referência do ato atual (verde abaixo, vermelho acima)
function srConteudo(E) {
  if (!E.campanha.inicio) return `<span class="sr-r">${window.L === 'en' ? '🏁 Campaign run · press ▶ Start' : '🏁 Corrida da campanha · aperte ▶ Iniciar'}${E.cfg.atalhos.corridaIniciar ? ' (' + esc(E.cfg.atalhos.corridaIniciar) + ')' : ''}</span>`;
  const c = E.campanha, total = c.inicio ? (c.pausa || E.agora) - c.inicio : null, ref = refAtual(E);
  const cls = total != null && ref != null ? (total <= ref ? 'sr-verde' : 'sr-vermelho') : '';
  const st = c.parado ? tsT('parado') : c.pausa ? tsT('pausado') : '';
  return `<b class="sr-t ${cls}">${tempoSR(total)}</b>${st ? `<span class="sr-r sr-st">${st}</span>` : ''}${ref != null && total != null ? `<span class="sr-d ${cls}">${difSR(total - ref)}</span><span class="sr-r">ref ${tempoSR(ref)}</span>` : ''}`;
}
// os botões ficam fora da parte que muda a cada segundo (para o clique nunca se perder)
const srLinha = E => E.cfg.speedrun && E.cfg.speedrun.ativo ? `<div class="sr sr-com-bt"><span class="sr-din" id="sr">${srConteudo(E)}</span><span class="tm-bs">${botoesCorrida(E.campanha)}</span></div>` : '';

// ---------------- modo Só timer ----------------
// Só o tempo da campanha, grande, e embaixo o tempo de cada ato (registrado quando o ato termina).
// "+" verde = no ritmo da sua melhor corrida; "−" vermelho = acima dela. ▶ começa/continua, ❚❚ pausa, ↺ zera e fica parado.
const TXT_TS = {
  pt: { parado: 'Parado · ▶ começa outra', parar: 'Parar (congela o tempo)', tit: '🏁 Corrida da campanha', espera: 'Aperte ▶ para começar', pausado: 'Pausado · aperte ▶', play: 'Começar / continuar', pausar: 'Pausar', zerar: 'Zerar (fica parado até o ▶)', total: 'Total', ref: 'melhor' },
  en: { parado: 'Stopped · ▶ starts a new one', parar: 'Stop (freezes the time)', tit: '🏁 Campaign run', espera: 'Press ▶ to start', pausado: 'Paused · press ▶', play: 'Start / resume', pausar: 'Pause', zerar: 'Reset (stays stopped until ▶)', total: 'Total', ref: 'best' }
};
const tsT = k => (TXT_TS[window.L] || TXT_TS.pt)[k];
const sinalTs = (v, ref) => ref == null || v == null ? { cls: '', txt: tempo(v) } : v <= ref ? { cls: 'tm-verde', txt: '+' + tempo(v) } : { cls: 'tm-vermelho', txt: '−' + tempo(v) };
// botões da corrida conforme o estado: sem corrida ▶ · rodando ❚❚ ■ ↺ · pausada ▶ ■ ↺ · parada ▶ ↺
function botoesCorrida(c) {
  const bt = (acao, ico, dica) => `<button class="tm-b clicavel" data-ts="corrida-${acao}" title="${dica}">${ico}</button>`;
  if (!c.inicio) return bt('iniciar', '▶', tsT('play'));
  if (c.parado) return bt('iniciar', '▶', tsT('play')) + bt('resetar', '↺', tsT('zerar'));
  return (c.pausa ? bt('continuar', '▶', tsT('play')) : bt('pausar', '❚❚', tsT('pausar'))) + bt('parar', '■', tsT('parar')) + bt('resetar', '↺', tsT('zerar'));
}
function tsDin(E) {
  const c = E.campanha, agora = c.pausa || E.agora, total = c.inicio ? agora - c.inicio : null;
  const ref = E.cfg.speedrun && E.cfg.speedrun.ref, refAtos = ref ? ref.atos || {} : {};
  const tot = sinalTs(total, refAtual(E));
  let antRef = 0;
  const linhas = E.atos.map((a, i) => {
    const tt = c.temposAto[a.id], dur = tt ? (tt.fim || agora) - tt.ini : null;
    const rCum = refAtos[a.id], rDur = rCum != null ? rCum - antRef : null; if (rCum != null) antRef = rCum;
    const st = !tt ? 'espera' : tt.fim ? 'feito' : 'agora', s = tt && tt.fim ? sinalTs(dur, rDur) : { cls: '', txt: tempo(dur) };
    return `<li class="ts-${st}"><span>${st === 'feito' ? '✓' : st === 'agora' ? '▸' : '·'} ${esc(rotA(a))}</span><b class="${s.cls}">${tt ? s.txt : '—'}</b></li>`;
  }).join('');
  return `<div class="ts-tot"><b class="tm-t ts-t ${tot.cls}">${c.inicio ? tot.txt : '0:00'}</b><span class="tm-ref">${!c.inicio ? tsT('espera') : c.parado ? tsT('parado') : c.pausa ? tsT('pausado') : refAtual(E) != null ? tsT('ref') + ' ' + tempo(refAtual(E)) : ''}</span></div>
    <ol class="ts-atos">${linhas}</ol>`;
}
// versão compacta para o modo Build + timer: o tempo, os botões e os atos numa linha
function tsCompacto(E) {
  const c = E.campanha, agora = c.pausa || E.agora, tot = sinalTs(c.inicio ? agora - c.inicio : null, refAtual(E));
  const atos = E.atos.map(a => { const tt = c.temposAto[a.id]; return tt ? `<span class="${tt.fim ? '' : 'ts-ag'}">${esc(rotA(a).replace(/^Interlúdio · |^Interlude · /, 'Int. '))} ${tempo((tt.fim || agora) - tt.ini)}</span>` : ''; }).filter(Boolean).join('');
  return `<div class="tsc-l"><b class="tm-t tsc-t ${tot.cls}">${c.inicio ? tot.txt : '0:00'}</b><span class="tm-ref">${!c.inicio ? tsT('espera') : c.parado ? tsT('parado') : c.pausa ? tsT('pausado') : ''}</span></div>${atos ? `<div class="tsc-atos">${atos}</div>` : ''}`;
}
function timerCompacto(E) {
  const c = E.campanha, botoes = botoesCorrida(c);
  return `<div class="tsc"><div class="tsc-din" id="tsc-din">${tsCompacto(E)}</div><span class="tm-bs">${botoes}</span></div>`;
}
function timerSo(E) {
  const c = E.campanha, botoes = botoesCorrida(c);
  return `<div class="topo"><span class="los"></span>${tsT('tit')}<span class="ts-bs">${botoes}</span></div><div id="ts-din">${tsDin(E)}</div>`;
}

// ---------------- cronômetro do mapa ----------------
// Tempo no mapa atual, grande. Com um melhor tempo gravado para a área: "+" verde = no ritmo do speedrun (igual ou
// abaixo do melhor), "−" vermelho = acima do melhor. Botões: pausar/continuar, parar (grava agora) e recomeçar.
const TXT_TM = {
  pt: { mapa: 'Tempo deste mapa', espera: 'Cronômetro do mapa · entre numa área', pausado: 'Pausado · aperte ▶', cidade: 'Na cidade · parado', parado: 'Gravado · aperte ▶', zerado: 'Zerado · aperte ▶', melhor: 'melhor', semRef: 'primeira vez', ultimo: 'Último', recorde: 'Recorde!', pausar: 'Pausar o cronômetro do mapa', continuar: 'Continuar', parar: 'Parar e gravar o tempo deste mapa', zerar: 'Zerar (fica parado até o ▶)', iniciar: 'Começar do zero neste mapa' },
  en: { mapa: 'This map time', espera: 'Map timer · enter an area', pausado: 'Paused · press ▶', cidade: 'In town · stopped', parado: 'Saved · press ▶', zerado: 'Reset · press ▶', melhor: 'best', semRef: 'first time', ultimo: 'Last', recorde: 'Record!', pausar: 'Pause the map timer', continuar: 'Resume', parar: 'Stop and save this map time', zerar: 'Reset (stays stopped until ▶)', iniciar: 'Start from zero on this map' }
};
const tmT = k => (TXT_TM[window.L] || TXT_TM.pt)[k];
// sinal e cor em relação ao melhor tempo da área
function tmComp(tempoMs, ref) {
  if (ref == null || tempoMs == null) return { cls: '', txt: tempo(tempoMs) };
  return tempoMs <= ref ? { cls: 'tm-verde', txt: '+' + tempo(tempoMs) } : { cls: 'tm-vermelho', txt: '−' + tempo(tempoMs) };
}
function tmStatus(s) { return s.parado ? tmT(s.zerado ? 'zerado' : 'parado') : s.pausado ? tmT('pausado') : s.naCidade ? tmT('cidade') : ''; }
function tmBloco(E, faixa) {
  const s = E.timerMapa;
  if (!s || !s.area) return faixa ? '' : `<div class="tm tm-vazio">⏱ ${tmT('espera')}</div>`;
  const c = tmComp(s.tempo, s.ref), u = s.ultimo;
  const bt = (acao, ico, dica) => `<button class="tm-b clicavel" data-tm="${acao}" title="${dica}">${ico}</button>`;
  const botoes = s.parado ? bt('continuar', '▶', tmT('iniciar')) + (s.zerado ? '' : bt('zerar', '↺', tmT('zerar')))
    : (s.pausado ? bt('continuar', '▶', tmT('continuar')) : bt('pausar', '❚❚', tmT('pausar'))) + bt('parar', '■', tmT('parar')) + bt('zerar', '↺', tmT('zerar'));
  if (faixa) return `<span class="tm-f"><b class="tm-t ${c.cls}" id="tm-t">${c.txt}</b>${botoes}</span>`;
  const uc = u ? tmComp(u.tempo, u.ref) : null;
  return `<div class="tm ${s.pausado || s.parado || s.naCidade ? 'tm-quieto' : ''}">
    <div class="tm-l1"><span>⏱ ${tmT('mapa')} · ${esc(s.area)}</span><em id="tm-st">${tmStatus(s)}</em></div>
    <div class="tm-l2"><b class="tm-t ${c.cls}" id="tm-t">${c.txt}</b><span class="tm-ref">${s.ref != null ? tmT('melhor') + ' ' + tempo(s.ref) : tmT('semRef')}</span><span class="tm-bs">${botoes}</span></div>
    ${u ? `<div class="tm-u">${tmT('ultimo')} · ${esc(u.area)} <b class="${uc.cls}">${uc.txt}</b>${u.recorde && u.ref != null ? ` <i>${tmT('recorde')}</i>` : ''}</div>` : ''}
  </div>`;
}
// a cada segundo: só o número e o status mudam (os botões ficam, para o clique nunca se perder)
function tmTique(E) {
  const s = E.timerMapa, el = document.getElementById('tm-t'); if (!s || !el) return;
  const c = tmComp(s.tempo, s.ref); el.textContent = c.txt; el.className = 'tm-t ' + c.cls;
  const st = document.getElementById('tm-st'); if (st) st.textContent = tmStatus(s);
}
// onde ficam os botões: o app deixa o clique passar só neles (com o PIN ligado o resto vai para o jogo)
let zonasAnt = '';
function enviarZonas() {
  const z = [...document.querySelectorAll('.clicavel,[data-gema^="h:"]')].map(e => e.getBoundingClientRect()).filter(r => r.width && r.height)
    .map(r => [Math.floor(r.left) - 2, Math.floor(r.top) - 2, Math.ceil(r.width) + 4, Math.ceil(r.height) + 4]);
  const k = JSON.stringify(z); if (k === zonasAnt) return; zonasAnt = k; window.imp.janela('hud', 'zonas', z);
}

// progresso do ato e prêmios importantes já feitos no ato
function progressoAto(E) {
  const c = E.campanha, a = E.atos[c.ato];
  const imp = a.passos.map((p, j) => ({ j, imp: premioImportante(p.premio || p.premio_en) })).filter(x => x.imp);
  const feitos = imp.filter(x => x.j < c.passo).length;
  return `<div class="prog-ato"><div class="pa-barra"><i style="width:${Math.round((c.passo + 1) / c.total * 100)}%"></i>${imp.map(x => `<b class="${x.j < c.passo ? 'ok' : ''}" style="left:${(x.j + 0.5) / c.total * 100}%"></b>`).join('')}</div>
    <span class="pa-txt">${imp.length ? `◆ ${feitos}/${imp.length}` : ''}</span></div>`;
}
// sinal: a quest importante que acabou de ser concluída (fica 8 s no HUD)
let sinalVisto = 0;
function sinalMarco(E) {
  const m = (E.vivo.marcos || [])[0];
  if (!m || E.agora - m.hora > 8000) return '';
  const pr = window.L === 'en' ? (m.premio_en || m.premio) : m.premio;
  const ja = sinalVisto === m.hora; sinalVisto = m.hora;          // anima só na primeira vez que aparece
  return `<div class="sinal${ja ? ' visto' : ''}">${iconesPremio(pr, '../../')}<div><b>${window.L === 'en' ? 'Important quest done' : 'Quest importante concluída'}</b><span>${esc(pr)}</span></div></div>`;
}
function campanha(E) {
  const c = E.campanha, p = c.atual, a = E.atos[c.ato], tt = c.temposAto[a.id];
  return `<div class="topo"><span class="los"></span>${esc(rotA(a))} · ${c.passo + 1}/${c.total}<span class="t" id="t">${tt ? tempo((tt.fim || E.campanha.pausa || E.agora) - tt.ini) : ''}</span></div>
    ${sinalMarco(E)}
    ${tmBloco(E)}
    ${srLinha(E)}
    ${(E.treinos || []).length ? `<div class="treinos-h" id="treinos-h">${treinosH(E)}</div>` : ''}
    <div class="area">${esc(nomeP(p))}</div>
    ${progressoAto(E)}
    ${E.cfg.hud.mapa && E.cfg.hud.posicao !== 'meio' && mapaP(p, E) ? '' : etapasP(p).length ? `<ol class="et">${etapasP(p).slice(0, 6).map(x => `<li>${marcar(x)}</li>`).join('')}</ol>` : `<div class="txt">${esc(textoP(p))}</div>`}
    ${p.chefe ? p.chefe.split(' · ').map(n => { const ch = (E.chefes || {})[n]; return `<div class="mini chefe">${t('chefe')} · <b>${esc(n)}</b>${ch && ch.fraco.length ? ` ${ch.fraco.map(k => `<span class="fraca">${esc(t('fracoA') + ' ' + el(k))}</span>`).join(' ')}` : ''}${ch && ch.forte.length ? ` · ${t('forteEm').toLowerCase()} ${ch.forte.map(k => esc(el(k))).join(', ')}` : ''}</div>`; }).join('') : ''}
    ${premioP(p) ? `<div class="mini premio">${iconesPremio(premioP(p), '../../')}${esc(premioP(p))}</div>` : ''}
    ${E.cfg.hud.mapa && E.cfg.hud.posicao !== 'meio' && mapaP(p, E) ? htmlMapa(mapaP(p, E), E, 'mapa') : ''}
    ${c.proximo ? `<div class="dep">${t('depois')} · ${esc(nomeP(c.proximo))}</div>` : ''}`;
}

// posição Meio: uma faixa só, embaixo da tela (o mapa vai para a janela do centro)
function faixa(E) {
  const c = E.campanha, p = c.atual, a = E.atos[c.ato], tt = c.temposAto[a.id];
  const et = etapasP(p).slice(0, 2).map(x => marcar(x)).join(' <span class="sep">›</span> ') || esc(textoP(p));
  const ch = p.chefe ? p.chefe.split(' · ')[0] : '', info = ch && (E.chefes || {})[ch];
  return `<div class="faixa"><span class="los"></span><span class="fn">${esc(nomeP(p))}</span><span class="sep">·</span><span class="fe">${et}</span>
    ${ch ? `<span class="sep">·</span><b>${esc(ch)}</b>${info && info.fraco.length ? ` <span class="fraca">${esc(t('fracoA') + ' ' + el(info.fraco[0]))}</span>` : ''}` : ''}
    ${E.cfg.speedrun && E.cfg.speedrun.ativo ? `<span class="sep">·</span><span class="sr sr-faixa" id="sr">${srConteudo(E)}</span>` : ''}${tmBloco(E, true) ? `<span class="sep">·</span>${tmBloco(E, true)}` : ''}<span class="sep">·</span><span class="ft" id="t">${c.passo + 1}/${c.total}${tt ? ' · ' + tempo((tt.fim || E.campanha.pausa || E.agora) - tt.ini) : ''}</span></div>`;
}

let hudGema = -1;
function build(E) {
  const b = E.builds.find(x => x.id === E.cfg.buildAtiva) || E.builds[0];
  if (!b) return `<div class="topo"><span class="los"></span>Build</div><div class="txt">${t('hudEscolha')}</div>`;
  // build importada por ato: mostra o ato em que você está; clicar na gema abre as suportes
  if (b.formato === 'atos') {
    const k = atoBuildAtual(E, b);
    return `<div class="topo"><span class="los"></span>Build · ${esc(rotAtoBuild(k))}<span class="t">${t('nv')} ${E.vivo.nivel ?? '?'}</span></div>
      <div class="area" style="font-size:24px">${esc(b.nome)}</div><div class="gemas-h">${listaGemas(E, b.atos[k] || [], hudGema, 'h')}</div>`;
  }
  const nv = E.vivo.nivel || 1;
  const f = (b.fases || []).find(f => nv >= f.de && nv <= f.ate) || (b.fases || [])[0];
  return `<div class="topo"><span class="los"></span>${esc((window.L === 'en' && b.nome_en) || b.nome)}<span class="t">${t('nv')} ${E.vivo.nivel ?? '?'}</span></div>
    ${f ? `<div class="mini" style="color:var(--texto3)">${t('faixa', f.de, f.ate)} · ${esc((window.L === 'en' && f.titulo_en) || f.titulo || '')}</div>
    ${(f.gemas || []).map(g => `<div class="g"><div class="h"><span class="los" style="width:6px;height:6px"></span>${esc(g.habilidade)}</div>
      <div class="s">${(g.suportes || []).map(s => esc(s.nome)).join(' · ')}</div></div>`).join('')}` : ''}`;
}

let vezHud = 0, layoutAnt = '';
function treinosH(E) {
  const tr = E.treinos || []; if (!tr.length) return '';
  return tr.map(x => `<span class="clicavel ${x.desde ? '' : 'pausado'}" data-treino-h="${x.id}" data-rodando="${x.desde ? 1 : ''}" title="${x.desde ? (window.L === 'en' ? 'Click to pause' : 'Clique para pausar') : (window.L === 'en' ? 'Click to resume' : 'Clique para continuar')}">${x.desde ? '' : '❚❚ '}${esc(x.nome)} <b>${tempo(x.acumulado + (x.desde ? E.agora - x.desde : 0))}</b></span>`).join('');
}
function desenhar(E) {
  window.L = E.cfg.idioma || 'pt';
  caixa.style.setProperty('--op', E.cfg.hud.opacidade);
  const modo = E.cfg.hud.modo;
  const m0 = (E.vivo.marcos || [])[0];
  const chave = JSON.stringify([m0 && E.agora - m0.hora <= 8000 ? m0.hora : 0, E.cfg.speedrun && E.cfg.speedrun.ativo, E.cfg.speedrun && E.cfg.speedrun.ref, E.ver, E.cfg.hud.posicao, window.L, modo, E.campanha.ato, E.campanha.passo, E.cfg.buildAtiva, E.vivo.nivel, (modo === 'timer' || modo === 'buildtimer' || (E.cfg.speedrun && E.cfg.speedrun.ativo)) && [!!E.campanha.inicio, !!E.campanha.pausa, !!E.campanha.parado, Object.keys(E.campanha.temposAto || {}).length], E.cfg.hud.opacidade, E.cfg.hud.mapa, E.cfg.giros, (E.treinos || []).map(x => !!x.desde), hudGema, E.timerMapa && [E.timerMapa.area, E.timerMapa.pausado, E.timerMapa.parado, E.timerMapa.zerado, E.timerMapa.naCidade, E.timerMapa.ref, E.timerMapa.ultimo && E.timerMapa.ultimo.hora]]);
  if (chave !== chaveAnt) {
    chaveAnt = chave;
    const meio = E.cfg.hud.posicao === 'meio' && modo === 'campanha';
    // Sem piscar: monta o novo conteúdo fora da tela, espera as imagens (mapa, ícones) ficarem prontas
    // e só então troca de uma vez. A animação de entrada só roda quando muda o modo ou a posição do HUD.
    const novo = document.createElement('div');
    novo.innerHTML = modo === 'build' ? build(E) : modo === 'buildtimer' ? timerCompacto(E) + build(E) : modo === 'timer' ? timerSo(E) : meio ? faixa(E) : campanha(E);
    const vez = ++vezHud, layout = modo + '|' + E.cfg.hud.posicao;
    Promise.all([...novo.querySelectorAll('img')].map(i => i.decode().catch(() => {}))).then(() => {
      if (vez !== vezHud) return;                     // chegou outra atualização no meio: vale a mais nova
      caixa.classList.toggle('em-faixa', meio);
      caixa.replaceChildren(...novo.childNodes);
      if (layout !== layoutAnt) { layoutAnt = layout; caixa.classList.remove('troca'); void caixa.offsetWidth; caixa.classList.add('troca'); }
      window.medir(); enviarZonas();
    });
  } else {
    const sr = document.getElementById('sr'); if (sr) sr.innerHTML = srConteudo(E);
    const th = document.getElementById('treinos-h'); if (th) th.querySelectorAll('[data-treino-h] b').forEach((b, i) => { const x = (E.treinos || [])[i]; if (x) b.textContent = tempo(x.acumulado + (x.desde ? E.agora - x.desde : 0)); });
    tmTique(E); enviarZonas();
    const td = document.getElementById('ts-din'); if (td) { td.innerHTML = tsDin(E); }
    const tc = document.getElementById('tsc-din'); if (tc) { tc.innerHTML = tsCompacto(E); }
    const rel = document.getElementById('t'), a = E.atos[E.campanha.ato], tt = E.campanha.temposAto[a.id];
    if (rel && tt) rel.textContent = rel.classList.contains('ft') ? `${E.campanha.passo + 1}/${E.campanha.total} · ${tempo((tt.fim || E.campanha.pausa || E.agora) - tt.ini)}` : tempo((tt.fim || E.campanha.pausa || E.agora) - tt.ini);
  }
}

let D = null;
async function receber(e) { if (!D || D.ver !== e.dadosVer) D = await window.imp.dados(); desenhar({ ...e, ...D }); }
window.imp.aoMudar(receber);
window.imp.estado().then(receber);

// clicar numa gema da build no HUD abre/fecha as suportes
caixa.addEventListener('click', ev => {
  const tsb = ev.target.closest('[data-ts]'); if (tsb) { window.imp.treino(tsb.dataset.ts); return; }
  const tb = ev.target.closest('[data-tm]'); if (tb) { window.imp.timerMapa(tb.dataset.tm); return; }
  const tr = ev.target.closest('[data-treino-h]'); if (tr) { window.imp.treino(tr.dataset.rodando ? 'pausar' : 'continuar', +tr.dataset.treinoH); return; }
  const g = ev.target.closest('[data-gema^="h:"]'); if (!g) return;
  const i = +g.dataset.gema.split(':')[1]; hudGema = hudGema === i ? -1 : i;
  window.imp.estado().then(e => receber(e));
});
