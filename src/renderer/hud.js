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
  if (!E.campanha.inicio) return `<span class="sr-r">${window.L === 'en' ? 'Speedrun on · press Mark to start' : 'Speedrun ligado · aperte Marcar para começar'}${E.cfg.atalhos.marcar ? ' (' + esc(E.cfg.atalhos.marcar) + ')' : ''}</span>`;
  const c = E.campanha, total = c.inicio ? (c.pausa || E.agora) - c.inicio : null, ref = refAtual(E);
  const cls = total != null && ref != null ? (total <= ref ? 'sr-verde' : 'sr-vermelho') : '';
  return `<b class="sr-t ${cls}">${tempoSR(total)}</b>${ref != null && total != null ? `<span class="sr-d ${cls}">${difSR(total - ref)}</span><span class="sr-r">ref ${tempoSR(ref)}</span>` : ''}`;
}
const srLinha = E => E.cfg.speedrun && E.cfg.speedrun.ativo ? `<div class="sr" id="sr">${srConteudo(E)}</div>` : '';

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
    ${E.cfg.speedrun && E.cfg.speedrun.ativo ? `<span class="sep">·</span><span class="sr sr-faixa" id="sr">${srConteudo(E)}</span>` : ''}<span class="sep">·</span><span class="ft" id="t">${c.passo + 1}/${c.total}${tt ? ' · ' + tempo((tt.fim || E.campanha.pausa || E.agora) - tt.ini) : ''}</span></div>`;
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
  return tr.map(x => `<span class="${x.desde ? '' : 'pausado'}">${esc(x.nome)} <b>${tempo(x.acumulado + (x.desde ? E.agora - x.desde : 0))}</b></span>`).join('');
}
function desenhar(E) {
  window.L = E.cfg.idioma || 'pt';
  caixa.style.setProperty('--op', E.cfg.hud.opacidade);
  const modo = E.cfg.hud.modo;
  const m0 = (E.vivo.marcos || [])[0];
  const chave = JSON.stringify([m0 && E.agora - m0.hora <= 8000 ? m0.hora : 0, E.cfg.speedrun && E.cfg.speedrun.ativo, E.cfg.speedrun && E.cfg.speedrun.ref, E.ver, E.cfg.hud.posicao, window.L, modo, E.campanha.ato, E.campanha.passo, E.cfg.buildAtiva, E.vivo.nivel, E.cfg.hud.opacidade, E.cfg.hud.mapa, E.cfg.giros, (E.treinos || []).length, hudGema]);
  if (chave !== chaveAnt) {
    chaveAnt = chave;
    const meio = E.cfg.hud.posicao === 'meio' && modo !== 'build';
    // Sem piscar: monta o novo conteúdo fora da tela, espera as imagens (mapa, ícones) ficarem prontas
    // e só então troca de uma vez. A animação de entrada só roda quando muda o modo ou a posição do HUD.
    const novo = document.createElement('div');
    novo.innerHTML = modo === 'build' ? build(E) : meio ? faixa(E) : campanha(E);
    const vez = ++vezHud, layout = modo + '|' + E.cfg.hud.posicao;
    Promise.all([...novo.querySelectorAll('img')].map(i => i.decode().catch(() => {}))).then(() => {
      if (vez !== vezHud) return;                     // chegou outra atualização no meio: vale a mais nova
      caixa.classList.toggle('em-faixa', meio);
      caixa.replaceChildren(...novo.childNodes);
      if (layout !== layoutAnt) { layoutAnt = layout; caixa.classList.remove('troca'); void caixa.offsetWidth; caixa.classList.add('troca'); }
      window.medir();
    });
  } else {
    const sr = document.getElementById('sr'); if (sr) sr.innerHTML = srConteudo(E);
    const th = document.getElementById('treinos-h'); if (th) th.innerHTML = treinosH(E);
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
  const g = ev.target.closest('[data-gema^="h:"]'); if (!g) return;
  const i = +g.dataset.gema.split(':')[1]; hudGema = hudGema === i ? -1 : i;
  window.imp.estado().then(e => receber(e));
});
