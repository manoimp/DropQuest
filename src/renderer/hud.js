// HUD por cima do jogo. Três telas: 1 Campanha (quests escritas), 2 Build (gemas) e 3 Corrida (tempo de cada ato).
// O jogador escolhe um par e a troca (Ctrl+F4 ou o botão do controle) alterna só entre as duas telas dele:
//   Iniciante = Campanha + Build (em cima, fixo: ⏱ Tempo deste mapa)
//   Correr nos mapas = Build + Corrida (em cima, fixo: 🏁 Corrida da campanha)
// As duas telas do par ficam montadas e a troca só mostra uma e esconde a outra: é instantânea.
const esc = window.esc;
const tempo = window.tempo;
const caixa = document.getElementById('hud');
// altura do conteúdo inteiro (scrollHeight + bordas), mesmo quando a caixa está limitada à tela e rola por dentro;
// o app limita a janela à tela. A barrinha fica dentro da caixa (aparece com o mouse).
window.medir = () => window.imp.hudAltura(Math.ceil(caixa.getBoundingClientRect().top + caixa.scrollHeight + 2) + 8);
// largura mudada pelo canto: o texto se reorganiza e a altura da janela acompanha
new ResizeObserver(() => window.medir()).observe(caixa);
// rolou a lista: as zonas de clique acompanham (função declarada mais abaixo)
// a janela mudou de altura (o app ajustou ao conteúdo) ou a lista rolou: a parte visível mudou, as zonas também
const rezonear = () => { clearTimeout(caixa.tRol); caixa.tRol = setTimeout(() => enviarZonas(), 60); };
caixa.addEventListener('scroll', rezonear, { passive: true });
window.addEventListener('resize', rezonear);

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
function tsAgora(E) { const c = E.campanha; return { c, agora: c.pausa || E.agora, total: c.inicio ? (c.pausa || E.agora) - c.inicio : null }; }
// faixa fixa do par Correr: o tempo da corrida, grande, com os botões
function faixaCorrida(E) {
  return `<div class="topo"><span class="los"></span>${tsT('tit')}<span class="ts-bs" id="ts-bs">${botoesCorrida(E.campanha)}</span></div><div id="ts-tot">${tsTot(E)}</div>`;
}
function tsTot(E) {
  const { c, total } = tsAgora(E), tot = sinalTs(total, refAtual(E));
  return `<div class="ts-tot"><b class="tm-t ts-t ${tot.cls}">${c.inicio ? tot.txt : '0:00'}</b><span class="tm-ref">${!c.inicio ? tsT('espera') : c.parado ? tsT('parado') : c.pausa ? tsT('pausado') : refAtual(E) != null ? tsT('ref') + ' ' + tempo(refAtual(E)) : ''}</span></div>`;
}
// tela 3: o tempo de cada ato (registrado quando o ato termina)
function tsAtos(E) {
  const { c, agora } = tsAgora(E), ref = E.cfg.speedrun && E.cfg.speedrun.ref, refAtos = ref ? ref.atos || {} : {};
  let antRef = 0;
  return E.atos.map(a => {
    const tt = c.temposAto[a.id], dur = tt ? (tt.fim || agora) - tt.ini : null;
    const rCum = refAtos[a.id], rDur = rCum != null ? rCum - antRef : null; if (rCum != null) antRef = rCum;
    const st = !tt ? 'espera' : tt.fim ? 'feito' : 'agora', v = tt && tt.fim ? sinalTs(dur, rDur) : { cls: '', txt: tempo(dur) };
    return `<li class="ts-${st}"><span>${st === 'feito' ? '✓' : st === 'agora' ? '▸' : '·'} ${esc(rotA(a))}</span><b class="${v.cls}">${tt ? v.txt : '—'}</b></li>`;
  }).join('');
}
function telaCorrida(E) {
  return `<div class="topo"><span class="los"></span>${window.L === 'en' ? 'Act times' : 'Tempo de cada ato'}</div><ol class="ts-atos" id="ts-atos">${tsAtos(E)}</ol>`;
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
// Drop Atlas: mapa do Atlas em andamento (verde abaixo da referência, vermelho acima)
const MD_T = { pt: { tit: 'Drop Atlas', num: n => `${n}º mapa`, pausa: 'esconderijo · pausado', ant: 'anterior', media: n => `média ${n}`, prim: 'primeiro mapa' },
  en: { tit: 'Drop Atlas', num: n => `map #${n}`, pausa: 'hideout · paused', ant: 'previous', media: n => `${n}-map avg`, prim: 'first map' } };
const mdT = (k, ...a) => { const v = (MD_T[window.L] || MD_T.pt)[k]; return typeof v === 'function' ? v(...a) : v; };
// tela Drop Atlas do HUD: o mapa de agora em destaque, os últimos mapas da sessão e as médias
const MDA_T = { pt: { vazio: 'Entre num mapa do Atlas: o tempo começa sozinho.', ultimos: 'Últimos mapas', sessao: n => `${n} mapa${n === 1 ? '' : 's'} nesta sessão`, melhor: 'melhor' },
  en: { vazio: 'Enter an Atlas map: the timer starts by itself.', ultimos: 'Last maps', sessao: n => `${n} map${n === 1 ? '' : 's'} this session`, melhor: 'best' } };
function telaAtlas(E) {
  const T = MDA_T[window.L] || MDA_T.pt, md = E.mapDevice || {}, s = (md.sessao || []).slice(0, 8);
  const melhor = s.length ? Math.min(...s.map(r => r.tempo)) : null;
  const lista = s.length ? `<div class="mda-rot">${T.ultimos} · ${T.sessao(md.feitos || 0)}</div><ul class="mda-lista">${s.map(r => `<li class="${r.tempo === melhor ? 'melhor' : ''}"><i>${r.n}</i><span>${esc(r.nome || '')}</span><b>${tempo(r.tempo)}</b>${r.tempo === melhor ? `<em>${T.melhor}</em>` : ''}</li>`).join('')}</ul>` : '';
  return `<div class="mda">${mdBloco(E) || `<div class="tm md tm-quieto"><div class="tm-l1"><span>◈ ${mdT('tit')}</span></div><p class="mda-vazio">${T.vazio}</p></div>`}${lista}</div>`;
}
function mdBloco(E) {
  const md = E.mapDevice, a = md && md.atual; if (!a) return '';
  const r = md.ref, ref = !r || r.valor == null ? mdT('prim') : (r.tipo === 'media' ? mdT('media', r.n) : mdT('ant')) + ' ' + tempo(r.valor);
  return `<div class="tm md ${a.rodando ? '' : 'tm-quieto'}"><div class="tm-l1"><span>◈ ${mdT('tit')} · ${esc(a.nome)}</span><em>${a.rodando ? mdT('num', md.feitos + 1) : mdT('pausa')}</em></div>
    <div class="tm-l2"><b class="tm-t ${a.cor === 'verde' ? 'tm-verde' : 'tm-vermelho'}" id="md-t">${tempo(a.tempo)}</b><span class="tm-ref">${esc(ref)}</span></div>
    <div class="md-ms">${md.medias.map(m => `<span class="${m.valor != null ? 'ok' : ''} ${r && r.tipo === 'media' && r.n === m.n ? 'on' : ''}">${m.n}<b>${m.valor != null ? tempo(m.valor) : '—'}</b></span>`).join('')}</div></div>`;
}
// aviso do comando de gema (teclado ou controle): o que marcou/desmarcou e qual é a próxima
const AVG = { pt: { marcou: 'Marcada', desmarcou: 'Desmarcada', proxima: 'próxima', completa: 'Build completa: todas as gemas deste ato estão marcadas', 'sem-build': 'Escolha uma build com gemas para o HUD (Builds → Usar no HUD)', nada: 'Nenhuma gema marcada para desmarcar' },
  en: { marcou: 'Checked', desmarcou: 'Unchecked', proxima: 'next', completa: 'Build complete: every gem of this act is checked', 'sem-build': 'Pick a build with gems for the HUD (Builds → Use on HUD)', nada: 'No checked gem to uncheck' } };
let avisoAnt = '';
function avisoGema(E) {
  const a = E.vivo.gemaAviso, el = document.getElementById('gema-aviso'), T = AVG[window.L] || AVG.pt;
  const vivo = a && E.agora - a.hora < 4000;
  const nomeGema = n => window.duploTxt(n || '', (E.ptGemas || {})[n]);   // PT-BR: nome em português (inglês)
  const html = !vivo ? '' : a.tipo === 'marcou' || a.tipo === 'desmarcou'
    ? `<b class="${a.tipo}">${a.tipo === 'marcou' ? '✓' : '↺'} ${T[a.tipo]}</b> ${esc(nomeGema(a.nome))}${a.proxima ? `<span>${T.proxima}: ${esc(nomeGema(a.proxima))}</span>` : ''}`
    : `<b>${a.tipo === 'completa' ? '✓' : '◆'}</b> ${T[a.tipo] || ''}`;
  if (html === avisoAnt) return false;
  avisoAnt = html; el.hidden = !html; el.innerHTML = html; el.className = vivo ? 'g-av-' + a.tipo : '';
  // some sozinho em 4 s (o app não manda estado novo a cada segundo quando nada está contando)
  clearTimeout(avisoGema.t);
  if (vivo) avisoGema.t = setTimeout(() => { el.hidden = true; el.innerHTML = ''; avisoAnt = ''; window.medir(); window.imp.estado().then(e => enviarZonas && enviarZonas()); }, Math.max(200, 4000 - (E.agora - a.hora)));
  return true;
}
function tmTique(E) {
  const md = E.mapDevice, mt = document.getElementById('md-t');
  if (mt && md && md.atual) { mt.textContent = tempo(md.atual.tempo); mt.className = 'tm-t ' + (md.atual.cor === 'verde' ? 'tm-verde' : 'tm-vermelho'); }
  const s = E.timerMapa, el = document.getElementById('tm-t'); if (!s || !el) return;
  const c = tmComp(s.tempo, s.ref); el.textContent = c.txt; el.className = 'tm-t ' + c.cls;
  const st = document.getElementById('tm-st'); if (st) st.textContent = tmStatus(s);
}
// onde ficam os botões: o app deixa o clique passar só neles (com o PIN ligado o resto vai para o jogo)
let zonasAnt = '';
function enviarZonas() {
  // botões do HUD: cronômetros, corrida, treinos, gemas (abrir as suportes) e as bolinhas de marcar (habilidade E suportes)
  // com a caixa rolando, só vale a parte visível de cada botão (o que rolou para fora não recebe clique)
  const cx = caixa.getBoundingClientRect();
  const z = [...document.querySelectorAll('.clicavel,[data-gema^="h:"],button[data-ck]')].map(e => e.getBoundingClientRect())
    .map(r => { const t = Math.max(r.top, cx.top), b = Math.min(r.bottom, cx.bottom); return { left: r.left, top: t, width: r.width, height: b - t }; })
    .filter(r => r.width > 0 && r.height > 0)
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
    ${(E.treinos || []).length ? `<div class="treinos-h" id="treinos-h">${treinosH(E)}</div>` : ''}
    <div class="area">${esc(nomeP(p))}</div>
    ${progressoAto(E)}
    ${etapasP(p).length ? `<ol class="et">${etapasP(p).slice(0, 6).map(x => `<li>${marcar(x)}</li>`).join('')}</ol>` : `<div class="txt">${esc(textoP(p))}</div>`}
    ${p.chefe ? p.chefe.split(' · ').map(n => { const ch = (E.chefes || {})[n]; return `<div class="mini chefe">${t('chefe')} · <b>${esc(n)}</b>${ch && ch.fraco.length ? ` ${ch.fraco.map(k => `<span class="fraca">${esc(t('fracoA') + ' ' + el(k))}</span>`).join(' ')}` : ''}${ch && ch.forte.length ? ` · ${t('forteEm').toLowerCase()} ${ch.forte.map(k => esc(el(k))).join(', ')}` : ''}</div>`; }).join('') : ''}
    ${premioP(p) ? `<div class="mini premio">${iconesPremio(premioP(p), '../../')}${esc(premioP(p))}</div>` : ''}
    ${c.proximo ? `<div class="dep">${t('depois')} · ${esc(nomeP(c.proximo))}</div>` : ''}`;
}


let hudGema = -1;
function build(E) {
  const b = E.builds.find(x => x.id === E.cfg.buildAtiva) || E.builds[0];
  if (!b) return `<div class="topo"><span class="los"></span>Build</div><div class="txt">${t('hudEscolha')}</div>`;
  // build importada por ato: mostra o ato em que você está; clicar na gema abre as suportes
  if (b.formato === 'atos') {
    const k = atoBuildAtual(E, b);
    return `<div class="topo"><span class="los"></span>Build · ${esc(rotAtoBuild(k, b))}<span class="t">${t('nv')} ${E.vivo.nivel ?? '?'}</span></div>
      <div class="area" style="font-size:24px">${esc(b.nome)}</div><div class="gemas-h">${listaGemas(E, b.atos[k] || [], hudGema, 'h', b.id)}</div>`;
  }
  const nv = E.vivo.nivel || 1;
  const f = (b.fases || []).find(f => nv >= f.de && nv <= f.ate) || (b.fases || [])[0];
  return `<div class="topo"><span class="los"></span>${esc((window.L === 'en' && b.nome_en) || b.nome)}<span class="t">${t('nv')} ${E.vivo.nivel ?? '?'}</span></div>
    ${f ? `<div class="mini" style="color:var(--texto3)">${t('faixa', f.de, f.ate)} · ${esc((window.L === 'en' && f.titulo_en) || f.titulo || '')}</div>
    ${(f.gemas || []).map(g => `<div class="g"><div class="h"><span class="los" style="width:6px;height:6px"></span>${esc(g.habilidade)}</div>
      <div class="s">${(g.suportes || []).map(s => esc(s.nome)).join(' · ')}</div></div>`).join('')}` : ''}`;
}

function treinosH(E) {
  const tr = E.treinos || []; if (!tr.length) return '';
  return tr.map(x => `<span class="clicavel ${x.desde ? '' : 'pausado'}" data-treino-h="${x.id}" data-rodando="${x.desde ? 1 : ''}" title="${x.desde ? (window.L === 'en' ? 'Click to pause' : 'Clique para pausar') : (window.L === 'en' ? 'Click to resume' : 'Clique para continuar')}">${x.desde ? '' : '❚❚ '}${esc(x.nome)} <b>${tempo(x.acumulado + (x.desde ? E.agora - x.desde : 0))}</b></span>`).join('');
}
// partes do HUD: a faixa fixa de cronômetro e as duas telas do par (cada uma só é refeita quando o conteúdo dela muda)
const PARES = { iniciante: ['campanha', 'build'], correr: ['build', 'corrida'], atlas: ['atlas', 'build'] };
const parDe = E => PARES[E.cfg.hud.par] ? E.cfg.hud.par : 'iniciante';
const telaDe = E => { const par = PARES[parDe(E)]; return par.includes(E.cfg.hud.tela) ? E.cfg.hud.tela : par[0]; };
caixa.innerHTML = '<div id="gema-aviso" hidden></div><div id="faixa-t"></div><div class="tela" data-tela="campanha" hidden></div><div class="tela" data-tela="build" hidden></div><div class="tela" data-tela="corrida" hidden></div><div class="tela" data-tela="atlas" hidden></div>';
const parte = id => caixa.querySelector(id);
const chaves = {};
function trocarParte(el, chave, html) {
  if (chaves[el.id || el.dataset.tela] === chave) return false;
  chaves[el.id || el.dataset.tela] = chave; el.innerHTML = html; return true;
}
let telaAnt = '', trocaAnt = 0;
function desenhar(E) {
  window.L = E.cfg.idioma || 'pt'; window.IDIOMA_ITEM = E.cfg.idiomaItem || null; { const lj = E.cfg.idiomaJogo || window.L; if (lj !== window.LJ) { window.LJ = lj; if (window.carregarItensPt) window.carregarItensPt(); } }
  caixa.style.setProperty('--op', E.cfg.hud.opacidade);
  const par = parDe(E), tela = telaDe(E), c = E.campanha, tm = E.timerMapa, m0 = (E.vivo.marcos || [])[0];
  // troca de tela pelo controle: as gemas de habilidade já aparecem com os suportes abertos
  if (E.vivo.troca && E.vivo.troca.hora !== trocaAnt) { trocaAnt = E.vivo.troca.hora; if (tela === 'build') hudGema = E.vivo.troca.por === 'controle' ? 'todas' : -1; }
  const base = [window.L, E.ver, E.cfg.speedrun && E.cfg.speedrun.ref];
  let mudou = false;
  // faixa fixa
  const fx = parte('#faixa-t');
  const mdA = E.mapDevice && E.mapDevice.atual, mdK = mdA && [mdA.nome, mdA.rodando, E.mapDevice.feitos, E.mapDevice.ref];
  // par Drop Atlas: a faixa de cima fica vazia (o mapa já está grande na tela)
  if (par === 'atlas') mudou = trocarParte(fx, JSON.stringify([...base, 'atlas']), '') || mudou;
  else if (par === 'correr') mudou = trocarParte(fx, JSON.stringify([...base, 'correr', !!c.inicio, !!c.pausa, !!c.parado, mdK]), faixaCorrida(E) + mdBloco(E)) || mudou;
  else mudou = trocarParte(fx, JSON.stringify([...base, 'ini', mdK, E.cfg.speedrun && E.cfg.speedrun.ativo, !!c.inicio, !!c.pausa, !!c.parado, (E.treinos || []).map(x => !!x.desde), tm && [tm.area, tm.pausado, tm.parado, tm.zerado, tm.naCidade, tm.ref, tm.ultimo && tm.ultimo.hora]]),
    (mdA ? mdBloco(E) : tmBloco(E)) + srLinha(E) + ((E.treinos || []).length ? `<div class="treinos-h" id="treinos-h">${treinosH(E)}</div>` : '')) || mudou;
  // as duas telas do par (a escondida também fica pronta)
  for (const t of PARES[par]) {
    const el = parte(`[data-tela="${t}"]`);
    if (t === 'campanha') mudou = trocarParte(el, JSON.stringify([...base, m0 && E.agora - m0.hora <= 8000 ? m0.hora : 0, c.ato, c.passo]), campanha(E)) || mudou;
    else if (t === 'build') mudou = trocarParte(el, JSON.stringify([...base, E.cfg.hud.marcarClique, E.cfg.buildAtiva, E.vivo.nivel, c.ato, hudGema, E.cfg.buildFase, (E.cfg.gemasPegas || {})[E.cfg.buildAtiva]]), build(E)) || mudou;
    else if (t === 'atlas') mudou = trocarParte(el, JSON.stringify([...base, 'atlas', mdK, E.mapDevice && [E.mapDevice.feitos, E.mapDevice.total, (E.mapDevice.medias || []).map(m => m.valor)]]), telaAtlas(E)) || mudou;
    else mudou = trocarParte(el, JSON.stringify([...base, 'corrida']), telaCorrida(E)) || mudou;
  }
  // HUD no Atlas: "Só o cronômetro" esconde as gemas da build no par Drop Atlas e enquanto um mapa está rodando
  const soCron = E.cfg.hud.atlasModo === 'cronometro' && (par === 'atlas' || !!mdA);
  const visivel = soCron ? (par === 'atlas' ? 'atlas' : '') : tela;
  caixa.querySelectorAll('.tela').forEach(el => { el.hidden = el.dataset.tela !== visivel; });
  if (visivel !== telaAnt) { telaAnt = visivel; mudou = true; }
  // a cada segundo: só os números
  const sr = document.getElementById('sr'); if (sr) sr.innerHTML = srConteudo(E);
  const th = document.getElementById('treinos-h'); if (th) th.querySelectorAll('[data-treino-h] b').forEach((b, i) => { const x = (E.treinos || [])[i]; if (x) b.textContent = tempo(x.acumulado + (x.desde ? E.agora - x.desde : 0)); });
  tmTique(E);
  if (avisoGema(E)) mudou = true;
  const tt2 = document.getElementById('ts-tot'); if (tt2) tt2.innerHTML = tsTot(E);
  const ta = document.getElementById('ts-atos'); if (ta) ta.innerHTML = tsAtos(E);
  const rel = document.getElementById('t'), a = E.atos[c.ato], ta2 = c.temposAto[a.id];
  if (rel && ta2) rel.textContent = tempo((ta2.fim || c.pausa || E.agora) - ta2.ini);
  if (mudou) window.medir();
  enviarZonas();
}

let D = null;
async function receber(e) { if (!D || D.ver !== e.dadosVer) D = await window.imp.dados(); desenhar({ ...e, ...D }); }
window.imp.aoMudar(receber);
window.imp.estado().then(receber);

// clicar numa gema da build no HUD abre/fecha as suportes
caixa.addEventListener('click', ev => {
  const tsb = ev.target.closest('[data-ts]'); if (tsb) { window.imp.treino(tsb.dataset.ts); return; }
  const tb = ev.target.closest('[data-tm]'); if (tb) { window.imp.timerMapa(tb.dataset.tm); return; }
  const ck = ev.target.closest('[data-ck]'); if (ck) { window.imp.gemaPega(ck.dataset.bid, ck.dataset.ck, ck.dataset.sups ? ck.dataset.sups.split(',') : null); return; }
  const tr = ev.target.closest('[data-treino-h]'); if (tr) { window.imp.treino(tr.dataset.rodando ? 'pausar' : 'continuar', +tr.dataset.treinoH); return; }
  const g = ev.target.closest('[data-gema^="h:"]'); if (!g) return;
  const i = +g.dataset.gema.split(':')[1]; hudGema = hudGema === i ? -1 : i;
  window.imp.estado().then(e => receber(e));
});

// "estou viva" para o app: se a tela travar, ele percebe e recarrega só ela (sem precisar fechar o app)
setInterval(() => { try { window.imp.batida(); } catch {} }, 2000);
