// Painel principal do DropQuest (a janela grande). O menu da esquerda troca a "guia" (aba) e desenhar() monta a tela:
//   campanha  · Campanha: o passo atual do ato, prêmios, chefes e mapa da área, cronômetros e corrida (speedrun)
//   builds    · Builds Importadas: as builds do planejador do jogo / Mobalytics, gemas e passivas por ato
//   builder   · Drop Builder: o Path of Building PoE2 dentro do app (tela em builder.js)
//   craft     · Crafting: bancada de craft e inventário do personagem (tela em craft.js)
//   mapas     · Drop Atlas: métricas dos mapas, Passivas do Atlas (atlas-passivas.js) e Waystones (waystones.js)
//   mecanicas · Top 5 mecânicas lucrativas pelo mercado (mecanicas.js)
//   ajustes   · Ajustes: idioma, atalhos, controle, HUD, dados, tradução, backup, Modo nuvem e "Sobre"
//   apoio     · Vale um Café?: formas de apoiar o projeto e as redes do Mano Imp
// As telas grandes (Crafting, Drop Builder, Drop Atlas, Mecânicas) são montadas uma vez por visita pelo próprio
// arquivo delas (window.montarX); as outras são refeitas aqui só quando o conteúdo muda. Textos PT-BR/EN em i18n.js.
// Teste do modo de resgate: abrir com ?quebrar faz o painel falhar de propósito (o app tem que se recuperar).
if (location.search.includes('quebrar')) throw new Error('teste de resgate');
const $ = s => document.querySelector(s);
const esc = window.esc;
const tempo = window.tempo;

let E = null, guia = 'campanha', verAto = null, verBuild = null, chaveAnt = '', ctlAnt = '', abaAnt = '';
// Drop Atlas tem duas subcategorias: Mapas (tempos dos mapas) e Passivas do Atlas (árvores do Maxroll, atlas-passivas.js)
let mapasAba = 'mapas';
window.irMapas = a => { mapasAba = a === 'passivas' || a === 'waystones' ? a : 'mapas'; desenhar(true); };

// ir para uma aba e, se pedido, rolar até uma seção (a engrenagem das janelinhas usa isso)
// Campanha: o painel do passo (à direita) ocupa só o espaço visível da tela, do ponto onde começa até acima dos botões
// do canto de baixo (idioma e redes). Fica na coluna da direita desde o topo da Campanha, preso no alto da tela.
function ajustarFoco() {
  const f = document.querySelector('.foco'), m = document.getElementById('conteudo'); if (!f || !m) return;
  const cm = m.getBoundingClientRect(), topo = Math.max(f.getBoundingClientRect().top, cm.top + 12);
  const cantos = ['redes', 'idiomas'].map(id => document.getElementById(id)).filter(e => e && e.getClientRects().length).map(e => e.getBoundingClientRect().top), rr = cantos.length ? { top: Math.min(...cantos) } : null;
  const baixo = Math.min(cm.bottom, rr ? rr.top - 8 : cm.bottom) - 12;
  const mh = Math.max(220, Math.round(baixo - topo)) + 'px'; if (f.style.maxHeight !== mh) f.style.maxHeight = mh;
}
document.addEventListener('scroll', e => { if (e.target && e.target.id === 'conteudo') ajustarFoco(); }, true);
window.addEventListener('resize', ajustarFoco);
setInterval(ajustarFoco, 400);   // barato (uma medida); pega também mudanças de layout sem evento (tela entrando, abas, avisos)
document.addEventListener('animationend', e => { if (e.target && e.target.closest && e.target.closest('#conteudo')) ajustarFoco(); }, true);   // a tela terminou de entrar: posição final
// Níveis do jogador (src/niveis.js): o menu mostra as telas de outro nível com cadeado. Clicar numa delas não
// abre a tela: o Jarvimp avisa e oferece destrancar só ela (a pessoa decide). Quem já usava o app está no Avançado.
const liberadasAgora = new Set();   // destrancada agora há pouco (antes do estado novo chegar do processo principal)
const telaLiberada = g => !E || !window.Niveis || window.Niveis.podeVer(E.cfg.nivel, g, [...(E.cfg.telasLiberadas || []), ...liberadasAgora]);
const NOMES_NIVEL = n => t('nivelNome_' + window.Niveis.normalizar(n));
function avisarTrancada(g) {
  const nome = (document.querySelector(`.nav[data-guia="${g}"]`) || {}).textContent || g;
  if (window.guiaTrancada) window.guiaTrancada(g, nome.trim(), NOMES_NIVEL(window.Niveis.nivelDaTela(g)));
}
// trocar de nível (sempre um clique da pessoa): subir para o Intermediário mostra o cartão do que foi liberado
window.mudarNivel = async (n, abrirInicial) => {
  const antes = E && window.Niveis ? window.Niveis.normalizar(E.cfg.nivel) : null;
  try { await window.imp.nivel({ nivel: n }); } catch { return; }
  // espera o estado novo chegar do processo principal antes de trocar de tela (senão a tela nova ainda parece trancada)
  for (let i = 0; i < 20 && E && window.Niveis && window.Niveis.normalizar(E.cfg.nivel) !== n; i++) await new Promise(r => setTimeout(r, 100));
  if (abrirInicial && window.Niveis) window.irGuia(window.Niveis.telaInicial(n));
  if (n === 'intermediario' && antes === 'iniciante') { if (window.cartaoIntermediario) window.cartaoIntermediario(); else cartaoNivel(n); }   // o mesmo desenho do Avançado (cartao-avancado.js)
  else if (n === 'avancado' && antes && antes !== 'avancado' && window.cartaoAvancado) window.cartaoAvancado();
};
function cartaoNivel(n) {
  const fundo = document.createElement('div'); fundo.className = 'nv-cartao-fundo';
  const novos = [['navFarm', 'nvcFarm'], ['navMapas', 'nvcAtlas'], ['navCraft', 'nvcCraft'], ['navMecanicas', 'nvcTop'], ['navEconomia', 'nvcEco'], ['nvcPrecoT', 'nvcPreco']];
  fundo.innerHTML = `<div class="nv-cartao" role="dialog" aria-modal="true" aria-labelledby="nvc-tit"><div class="rot"><span class="los"></span>${esc(t('nvcRot'))}</div>
    <h2 id="nvc-tit">${esc(t('nvcTit'))}<em>${esc(t('nvcLiberado'))}</em></h2>
    <div class="rot">${esc(t('nvcEntram'))}</div>
    <div class="nv-novos">${novos.map(([a, b], i) => `<div style="animation-delay:${(0.15 + i * 0.07).toFixed(2)}s"><b>${esc(t(a))}</b>${esc(t(b))}</div>`).join('')}</div>
    <div class="rot">${esc(t('nvcMuda'))}</div>
    <div class="nv-muda">${['nvcM1', 'nvcM2', 'nvcM3'].map(k => `<span>${esc(t(k))}</span>`).join('')}</div>
    <div class="linha-btn"><button class="btn prim" data-nvc="farm">${esc(t('nvcIr'))}</button><button class="btn" data-nvc="fechar">${esc(t('nvcFechar'))}</button></div></div>`;
  const fechar = () => { fundo.remove(); document.removeEventListener('keydown', esc_); };
  const esc_ = ev => { if (ev.key === 'Escape') fechar(); };
  fundo.addEventListener('click', ev => { const b = ev.target.closest('[data-nvc]'); if (ev.target === fundo || (b && b.dataset.nvc === 'fechar')) return fechar(); if (b) { fechar(); window.irGuia('farm'); } });
  document.addEventListener('keydown', esc_);
  document.body.appendChild(fundo);
  setTimeout(() => fundo.querySelector('[data-nvc="farm"]')?.focus(), 50);
}
window.liberarTela = async g => { liberadasAgora.add(g); try { await window.imp.nivel({ liberar: g }); } catch {} window.irGuia(g); };
// Voltar e Avançar como numa janela: os botões laterais do mouse (e Alt+← / Alt+→) andam pelas telas que a pessoa abriu
const HIST = { pilha: [], pos: -1, andando: false };
function andarHistorico(passo) {
  let p = HIST.pos + passo;
  while (p >= 0 && p < HIST.pilha.length && (HIST.pilha[p] === guia || !telaLiberada(HIST.pilha[p]))) p += passo;   // pula tela trancada ou repetida
  if (p < 0 || p >= HIST.pilha.length) return;
  HIST.pos = p; HIST.andando = true;
  try { window.irGuia(HIST.pilha[p]); } finally { HIST.andando = false; }
}
window.addEventListener('mousedown', ev => { if (ev.button === 3 || ev.button === 4) ev.preventDefault(); });
window.addEventListener('mouseup', ev => { if (ev.button === 3) { ev.preventDefault(); andarHistorico(-1); } else if (ev.button === 4) { ev.preventDefault(); andarHistorico(1); } });
window.addEventListener('keydown', ev => { if (ev.altKey && !ev.ctrlKey && !ev.shiftKey && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight')) { ev.preventDefault(); andarHistorico(ev.key === 'ArrowLeft' ? -1 : 1); } });
window.irGuia = (g, secao) => {
  if (!telaLiberada(g)) return avisarTrancada(g);
  if (g !== 'craft' && window.fecharGuiaCraft) window.fecharGuiaCraft();
  if (g !== 'builder' && window.fecharDialogoBuilder) window.fecharDialogoBuilder();
  if (!HIST.andando) {   // tela nova: entra no histórico (e o "avançar" de antes deixa de valer, como num navegador)
    if (HIST.pos < 0) { HIST.pilha = [guia]; HIST.pos = 0; }
    if (HIST.pilha[HIST.pos] !== g) { HIST.pilha = HIST.pilha.slice(0, HIST.pos + 1); HIST.pilha.push(g); if (HIST.pilha.length > 60) HIST.pilha.shift(); HIST.pos = HIST.pilha.length - 1; }
  }
  guia = g; window.__tela = g; desenhar(true);
  if (window.imp.telaAtual) window.imp.telaAtual(g);
  if (secao) setTimeout(() => { const el = document.getElementById(secao); if (el) { el.scrollIntoView({ block: 'start', behavior: 'smooth' }); el.classList.remove('realce'); void el.offsetWidth; el.classList.add('realce'); } }, 60);
};
// menu lateral por jogo: cada jogo tem um grupo (ícone + nome + setinha) com os menus dele; Ajustes e o Café são do
// app todo. Clicar num menu de outro jogo troca o jogo; clicar no nome do jogo seleciona o jogo e abre o grupo.
document.querySelectorAll('.grupo-itens').forEach(g => g.querySelectorAll('.nav').forEach(n => { n.dataset.grupoNav = n.dataset.grupoNav || g.dataset.pai; }));
const jogoAtual = () => (E && E.cfg && E.cfg.jogo) || 'poe2';
document.querySelectorAll('.nav').forEach(b => b.onclick = () => { const g = b.dataset.grupoNav; if (g && g !== jogoAtual() && telaLiberada(b.dataset.guia)) window.imp.jogo(g); irGuia(b.dataset.guia); });
// abrir/fechar o grupo de um jogo (a setinha); aberto ou fechado fica lembrado neste PC
function submenu(pai, aberto) {
  const seta = document.querySelector(`.nav-seta[data-sub="${pai}"]`); if (!seta) return;
  seta.classList.toggle('fechado', !aberto); seta.setAttribute('aria-expanded', String(aberto));
  document.querySelectorAll(`.grupo-itens[data-pai="${pai}"]`).forEach(s => s.classList.toggle('recolhido', !aberto));
  try { localStorage.setItem('navSub:' + pai, aberto ? '1' : '0'); } catch {}
}
document.querySelectorAll('.nav-seta').forEach(seta => {
  const alternar = ev => { ev.stopPropagation(); ev.preventDefault(); submenu(seta.dataset.sub, seta.classList.contains('fechado')); };
  seta.addEventListener('click', alternar);
  seta.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') alternar(ev); });
  let salvo = null; try { salvo = localStorage.getItem('navSub:' + seta.dataset.sub); } catch {}
  submenu(seta.dataset.sub, salvo === null ? seta.dataset.sub === 'poe2' : salvo !== '0');   // de início: o PoE2 aberto
});
document.querySelectorAll('.jogo-cab').forEach(c => c.onclick = () => {
  const j = c.dataset.jogo; submenu(j, true);
  if (j !== jogoAtual()) window.imp.jogo(j);
  if (j === 'd4' || guia === 'ajustes' || guia === 'apoio' || guia === 'parceiros') irGuia('campanha');
});
// ícone de tradutor: abre a lista de todos os idiomas do jogo. PT e EN mudam também a interface; nos outros a
// interface fica em inglês e os textos do jogo (itens, modificadores, gemas, passivas) saem no idioma escolhido.
const IDIOMAS = [['pt', 'Português (Brasil)', 'PT'], ['en', 'English', 'EN'], ['es', 'Español', 'ES'], ['fr', 'Français', 'FR'], ['de', 'Deutsch', 'DE'],
  ['ru', 'Русский', 'RU'], ['ja', '日本語', 'JA'], ['ko', '한국어', 'KO'], ['th', 'ไทย', 'TH'], ['zh-TW', '繁體中文', 'ZH']];
// bandeira de cada idioma (desenho simples, 28x20)
const BANDEIRA = {
  pt: '<rect width="28" height="20" fill="#2E8B57"/><path d="M14 3 25 10 14 17 3 10z" fill="#E8C547"/><circle cx="14" cy="10" r="4.3" fill="#1F3F7A"/><path d="M9.9 9.2c2.8-.6 5.7-.2 8.2 1.1" stroke="#EDEDED" stroke-width=".9" fill="none"/>',
  en: '<rect width="28" height="20" fill="#EDEDED"/><g fill="#B8434F"><rect width="28" height="1.54"/><rect y="3.08" width="28" height="1.54"/><rect y="6.15" width="28" height="1.54"/><rect y="9.23" width="28" height="1.54"/><rect y="12.3" width="28" height="1.54"/><rect y="15.38" width="28" height="1.54"/><rect y="18.46" width="28" height="1.54"/></g><rect width="12" height="10.77" fill="#2B3E6B"/>',
  es: '<rect width="28" height="20" fill="#C1272D"/><rect y="5" width="28" height="10" fill="#F1BF00"/>',
  fr: '<rect width="28" height="20" fill="#EDEDED"/><rect width="9.33" height="20" fill="#1F4E9C"/><rect x="18.67" width="9.33" height="20" fill="#D33A44"/>',
  de: '<rect width="28" height="20" fill="#1A1A1A"/><rect y="6.67" width="28" height="6.67" fill="#D0262E"/><rect y="13.33" width="28" height="6.67" fill="#F2C531"/>',
  ru: '<rect width="28" height="20" fill="#EDEDED"/><rect y="6.67" width="28" height="6.67" fill="#2450A0"/><rect y="13.33" width="28" height="6.67" fill="#D2333B"/>',
  ja: '<rect width="28" height="20" fill="#EDEDED"/><circle cx="14" cy="10" r="5.5" fill="#C8102E"/>',
  ko: '<rect width="28" height="20" fill="#EDEDED"/><path d="M9.5 10a4.5 4.5 0 0 1 9 0z" fill="#CD2E3A"/><path d="M9.5 10a4.5 4.5 0 0 0 9 0z" fill="#0047A0"/><circle cx="11.75" cy="10" r="2.25" fill="#CD2E3A"/><circle cx="16.25" cy="10" r="2.25" fill="#0047A0"/><g stroke="#1A1A1A" stroke-width="1.1"><path d="M3.5 4.5l2.5 -1.7M4.3 5.7l2.5-1.7M5.1 6.9l2.5-1.7M20.4 13.1l2.5 1.7M21.2 11.9l2.5 1.7M22 10.7l2.5 1.7M3.5 15.5l2.5 1.7M4.3 14.3l2.5 1.7M5.1 13.1l2.5 1.7M20.4 6.9l2.5-1.7M21.2 8.1l2.5-1.7M22 9.3l2.5-1.7"/></g>',
  th: '<rect width="28" height="20" fill="#A51931"/><rect y="3.33" width="28" height="13.33" fill="#F4F5F8"/><rect y="6.67" width="28" height="6.67" fill="#2D2A4A"/>',
  'zh-TW': '<rect width="28" height="20" fill="#D52B1E"/><rect width="14" height="10" fill="#1F3A8F"/><circle cx="7" cy="5" r="2.4" fill="#EDEDED"/>'
};
// só PT e EN prontos por enquanto: os outros ficam no menu, apagados e sem clique, com "em breve"
const IDIOMAS_LIBERADOS = ['pt', 'en'];
const bandeira = c => `<svg class="im-band" viewBox="0 0 28 20" width="24" height="17" aria-hidden="true">${BANDEIRA[c] || ''}</svg>`;
const menuIdiomas = () => {
  const atual = (E && E.cfg && (E.cfg.idiomaJogo || E.cfg.idioma)) || 'pt', m = $('#idiomas-menu');
  const ii = E && E.cfg && E.cfg.idiomaItem, dif = !!ii && ii !== window.L, nomeI = ((IDIOMAS.find(x => x[0] === ii) || [])[1]) || '';
  m.innerHTML = `<div class="im-tit">${window.L === 'en' ? 'Language' : 'Idioma'}</div>` + (dif ? `<p class="im-aviso">${window.L === 'en' ? `The item you copied is in <b>${nomeI}</b>: pick it below for the right translation.` : `O item que você copiou está em <b>${nomeI}</b>: escolha abaixo para a tradução certa.`}</p>` : '') + IDIOMAS.map(([c, n, s]) => IDIOMAS_LIBERADOS.includes(c)
    ? `<button role="menuitemradio" aria-checked="${c === atual}" class="${c === atual ? 'on' : ''} ${dif && c === ii ? 'jogo' : ''}" data-idioma="${c}">${bandeira(c)}<span class="im-nome">${n}</span><span class="im-cod">${dif && c === ii ? (window.L === 'en' ? 'GAME' : 'JOGO') : s}</span>${c === atual ? '<i>✓</i>' : ''}</button>`
    : `<button role="menuitemradio" aria-checked="false" aria-disabled="true" class="off" disabled title="${window.L === 'en' ? 'Coming soon' : 'Em breve'}">${bandeira(c)}<span class="im-nome">${n}</span><span class="im-breve">${window.L === 'en' ? 'SOON' : 'EM BREVE'}</span></button>`).join('')
    + `<p class="im-nota">${window.L === 'en' ? 'Portuguese and English for now. The other languages are coming soon.' : 'Por enquanto, português e inglês. Os outros idiomas chegam em breve.'}</p>`;
};
const abrirIdiomas = abrir => { const m = $('#idiomas-menu'), b = $('#tradutor'); if (abrir) menuIdiomas(); m.hidden = !abrir; b.setAttribute('aria-expanded', String(!!abrir)); b.classList.toggle('on', !!abrir); };
$('#tradutor').onclick = ev => { ev.stopPropagation(); abrirIdiomas($('#idiomas-menu').hidden); };
$('#idiomas-menu').onclick = ev => { const b = ev.target.closest('[data-idioma]'); if (!b || b.disabled) return; abrirIdiomas(false); window.imp.idioma(b.dataset.idioma); };
document.addEventListener('click', ev => { if (!ev.target.closest('#idiomas')) abrirIdiomas(false); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape') abrirIdiomas(false); });

// estado muda a cada segundo; os dados grandes só são pedidos de novo quando a versão deles muda
let D = null;
async function receber(e, forcar) { if (e && e.bancoVer) window.__bancoVer = e.bancoVer; if (!D || D.ver !== e.dadosVer) { D = await window.imp.dados(); forcar = true; } E = { ...e, ...D }; desenhar(forcar); }
window.imp.aoMudar(e => receber(e));
window.imp.estado().then(e => receber(e, true));

function desenhar(forcar) {
  if (!E) return;
  window.L = E.cfg.idioma || 'pt'; window.IDIOMA_ITEM = E.cfg.idiomaItem || null; { const lj = E.cfg.idiomaJogo || window.L; if (lj !== window.LJ) { window.LJ = lj; if (window.carregarItensPt) Promise.resolve(window.carregarItensPt()).then(() => { if (typeof desenhar === 'function') desenhar(true); }); } }
  document.documentElement.lang = window.L === 'en' ? 'en' : 'pt-BR';
  { const c = E.cfg.idiomaJogo || window.L, it = IDIOMAS.find(x => x[0] === c); $('#tradutor-cod').textContent = it ? it[2] : 'PT'; $('#tradutor-band').innerHTML = bandeira(it ? it[0] : 'pt'); $('#tradutor').title = (it ? it[1] : '') + ' · ' + (window.L === 'en' ? 'Language' : 'Idioma');
    // o item copiado do jogo veio em outro idioma: a caixinha avisa qual escolher para a tradução certa
    const ii = E.cfg.idiomaItem, dif = !!ii && ii !== window.L, nomeI = ((IDIOMAS.find(x => x[0] === ii) || [])[1]) || '';
    $('#tradutor').classList.toggle('aviso-idioma', dif);
    if (dif) $('#tradutor').title = window.L === 'en' ? `Your game is in ${nomeI}: switch DropQuest to ${nomeI} for the right translation` : `Seu jogo está em ${nomeI}: mude o DropQuest para ${nomeI} para a tradução certa`; }
  const nomesNav = { campanha: t('navCampanha'), builds: t('navBuilds'), mapas: t('navMapas'), craft: t('navCraft'), mecanicas: t('navMecanicas'), economia: t('navEconomia'), ajustes: t('navAjustes'), glossario: t('navGlossario'), inicio: t('navInicio'), duvidas: t('navDuvidas'), farm: t('navFarm'), receitas: t('navReceitas'), parceiros: t('navParceiros'), filtro: t('navFiltro') };
  document.querySelectorAll('.nav').forEach(b => { b.classList.toggle('ativo', b.dataset.guia === guia && (!b.dataset.grupoNav || b.dataset.grupoNav === jogoAtual())); if (nomesNav[b.dataset.guia] && !b.dataset.fixo) { const tn = [...b.childNodes].reverse().find(n => n.nodeType === 3); if (tn) tn.textContent = nomesNav[b.dataset.guia]; } });   // o texto do botão (o cadeado, quando tem, fica depois dele)
  $('#apoio-nome').textContent = t('apoioNav'); $('#apoio-sub').textContent = t('apoioSub');
  // selo do nível no topo (clicar leva para Ajustes → Nível) e o rótulo "Ajuda" do menu
  { const sn = $('#selo-nivel'); if (sn && window.Niveis) { const nv = window.Niveis.normalizar(E.cfg.nivel); sn.hidden = false; sn.dataset.nivel = nv; sn.textContent = t('nivelSelo', t('nivelNome_' + nv)); sn.title = t('nivelSeloDica'); } }
  { const ra = $('#rot-ajuda'); if (ra) ra.textContent = t('menuAjuda'); }
  // níveis: cadeado nas telas de outro nível (só as do PoE2; o Diablo IV ainda é "em breve")
  document.querySelectorAll('.nav[data-guia]').forEach(b => {
    const doPoe2 = !b.dataset.grupoNav || b.dataset.grupoNav === 'poe2';
    const como = doPoe2 && window.Niveis ? window.Niveis.mostrar(E.cfg.nivel, b.dataset.guia, [...(E.cfg.telasLiberadas || []), ...liberadasAgora]) : 'ver';
    b.hidden = como === 'oculta';   // tela feita para outro nível (ex.: Meu próximo passo no Avançado): nem aparece
    const tranc = como === 'trancada';
    b.classList.toggle('trancada', tranc);
    let cad = b.querySelector('.cadeado');
    if (tranc && !cad) { b.insertAdjacentHTML('beforeend', '<svg class="cadeado" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="12" rx="1.5" fill="currentColor"/><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>'); b.title = t('nivelTrancadaDica'); }
    else if (!tranc && cad) { cad.remove(); b.title = ''; }
  });
  // primeira vez que o estado chega: o Iniciante começa no Meu próximo passo
  if (!window.__telaInicialFeita) { window.__telaInicialFeita = true; const ini = window.Niveis && window.Niveis.telaInicial(E.cfg.nivel); if (ini && ini !== guia && guia === 'campanha') { guia = ini; window.__tela = guia; } }
  if (!telaLiberada(guia)) { guia = window.Niveis ? window.Niveis.telaInicial(E.cfg.nivel) : 'campanha'; window.__tela = guia; }
  window.__E = E; if (window.atualizarInicio) window.atualizarInicio(E); if (window.atualizarFarm) window.atualizarFarm(E);
  document.body.classList.toggle('tela-inicio', guia === 'inicio' && E.cfg.jogo !== 'd4');   // trocou para um nível que não vê esta tela
  document.body.classList.toggle('tela-farm', guia === 'farm' && E.cfg.jogo !== 'd4');       // Meu farm: o Jarvimp do topo é o único (a lanterninha do canto some)
  if (window.atualizarRodape) window.atualizarRodape(guia, E.cfg.jogo === 'd4' && guia !== 'ajustes' && guia !== 'apoio' && guia !== 'parceiros');
  if (window.atualizarParceiros) window.atualizarParceiros();
  { const sb = $('#selo-beta'); if (sb) { const v = String((E.appAtual && E.appAtual.atual) || '1.0.0').replace(/-.*$/, ''); sb.innerHTML = 'v' + v.replace(/^(\d+\.\d+)\.0$/, '$1') + ' <em>BETA</em>'; sb.title = t('seloVersaoDica'); } }   // Beta até o lançamento oficial (2.0)
  // Linux e Mac: versões de teste, com aviso fixo no alto do painel
  { const so = $('#aviso-so'), teste = E.plataforma && E.plataforma !== 'win32'; if (so) { so.hidden = !teste; if (teste) so.innerHTML = `<b>${t('soTesteTag')}</b><span>${esc(t('soTeste', E.plataforma === 'darwin' ? 'Mac' : 'Linux'))}</span>`; } }
  desenharRedes();
  const st = $('#status');
  st.className = 'status ' + (E.vivo.lendo ? 'ok' : 'falta');
  st.innerHTML = E.vivo.lendo
    ? `<span class="ponto"></span>${t('lendo')}<small>${esc(E.vivo.personagem ? E.vivo.personagem + ' · ' + t('nivel') + ' ' + (E.vivo.nivel ?? '?') : E.vivo.persNovo ? t('persNovo') : t('esperando'))}</small>`
    : `<span class="ponto"></span>${t('semLog')}<small>${t('semLogDica')}</small>`;

  desenharAtualizacao();
  desenharSelo();
  // Mapeamento automático ("Definir layout" da Steam): o botão aceso no desenho espera ser apertado;
  // a primeira entrada nova do controle vira aquele botão. Precisa soltar antes do próximo.
  if (window.__ident && E.vivo.controle) {
    const id = window.__ident, atuais = E.vivo.controle.entradas || [];
    if (E.vivo.controle.id !== id.pad) window.__ident = null;
    else {
      const nova = atuais.find(x => !id.antes.has(x) && !(x in id.lay));
      if (nova) { id.lay[nova] = window.__ORDEM_STEAM[id.passo]; id.antes = new Set(atuais); proximoIdent(); }
      else id.antes = new Set([...id.antes].filter(x => atuais.includes(x)));
    }
  }
  desenharJogos();
  const nb = E.vivo.marcosNovos || 0, navC = document.querySelector('.nav[data-guia="campanha"]');
  if (navC) { let b = navC.querySelector('.sinal-nav'); if (nb && guia !== 'campanha') { if (!b) { b = document.createElement('i'); b.className = 'sinal-nav'; navC.appendChild(b); } b.textContent = nb; } else if (b) b.remove(); }
  if (nb && guia === 'campanha' && document.hasFocus()) window.imp.marcosVistos();
  const c = E.campanha;
  // Sem piscar: a tela inteira só é refeita quando o conteúdo muda, e a animação de entrada só roda ao trocar de aba.
  // Botões do controle (Ajustes) refazem só o cartão do controle. A rolagem fica onde estava.
  const chave = JSON.stringify([E.cfg.nivel, (E.cfg.telasLiberadas || []).join(), E.cfg.buildFase, E.campanha.ato, E.cfg.buildAtiva, atoBuild, vistaBuild, gemaAberta, window.__importMsg, (E.treinos || []).map(x => [x.id, !!x.desde]), E.campanha.pausa, E.campanha.parado, E.timerMapa && [E.timerMapa.area, E.timerMapa.pausado, E.timerMapa.parado, E.timerMapa.zerado, E.timerMapa.ref], Object.keys(E.temposMapa || {}).length, E.timerMapa && E.timerMapa.ultimo && E.timerMapa.ultimo.hora, !!E.vivo.controle, E.cfg.jogo, E.parciais, E.ultimaCorrida, D && D.ver, E.atualizacao, guia, verAto, verBuild, c.ato, c.passo, c.feitos.length, E.vivo.area, E.vivo.nivel, E.vivo.nivelArea, E.vivo.lendo, E.cfg, E.builds.map(b => b.id), E.mapDevice && [E.mapDevice.total, E.mapDevice.feitos, E.mapDevice.atual && [E.mapDevice.atual.nome, E.mapDevice.atual.rodando]], guia === 'builder' && E.builder]);
  const chaveCtl = JSON.stringify([window.__ident && window.__ident.passo, window.__autoFim, window.__slotSel, window.__tecla, guia === 'ajustes' ? E.vivo.controle : 0]);
  const m = $('#conteudo');
  if (forcar || chave !== chaveAnt) {
    chaveAnt = chave; ctlAnt = chaveCtl;
    const d4 = E.cfg.jogo === 'd4' && guia !== 'ajustes' && guia !== 'apoio' && guia !== 'parceiros';
    const novaAba = guia + E.cfg.jogo !== abaAnt; abaAnt = guia + E.cfg.jogo;
    if (guia !== 'parceiros' && window.sairParceiros) window.sairParceiros();
    // Parceiros: montada uma vez por visita; quem está ao vivo chega sozinho do main (src/twitch-ao-vivo.js)
    if (guia === 'parceiros') { const pv = $('#parceiros'); if (novaAba || !pv || pv.dataset.l !== window.L) { window.montarParceiros(m, novaAba); if (novaAba) setTimeout(() => m.firstElementChild?.classList.add('entra')); } relogios(); return; }
    // Crafting: montado uma vez por visita (a tela cuida dela mesma; não acompanha o relógio do app)
    // Drop Builder: montado uma vez por visita (a tela conversa com o motor sozinha); o estado só atualiza o cartão do motor
    if (guia === 'builder' && !d4) { const bd = $('#builder'); if (novaAba || !bd || bd.dataset.l !== window.L) { window.montarBuilder(m); if (novaAba) setTimeout(() => m.firstElementChild?.classList.add('entra')); } else window.atualizarBuilder(E.builder); relogios(); return; }
    if (guia === 'mapas' && mapasAba === 'passivas' && !d4) { const ap = $('#atlas-passivas'); if (novaAba || !ap || ap.dataset.l !== window.L) { window.montarAtlasPassivas(m); if (novaAba) setTimeout(() => m.firstElementChild?.classList.add('entra')); } relogios(); return; }
    if (guia === 'mapas' && mapasAba === 'waystones' && !d4) { const ws = $('#waystones'); if (novaAba || !ws || ws.dataset.l !== window.L) { window.montarWaystones(m); if (novaAba) setTimeout(() => m.firstElementChild?.classList.add('entra')); } relogios(); return; }
    if (guia === 'mecanicas' && !d4) { const mc = $('#mecanicas'); if (novaAba || !mc || mc.dataset.l !== window.L) { window.montarMecanicas(m); if (novaAba) setTimeout(() => m.firstElementChild?.classList.add('entra')); } relogios(); return; }
    // Filtro: guia do FilterBlade, montado uma vez por visita (só ensina; tudo é feito no site)
    if (guia === 'filtro' && !d4) { const fb = $('#filtro'); if (novaAba || !fb || fb.dataset.l !== window.L) { window.montarFiltro(m); if (novaAba) setTimeout(() => m.firstElementChild?.classList.add('entra')); } relogios(); return; }
    if (guia === 'economia' && !d4) { const ec = $('#economia'); if (novaAba || !ec || ec.dataset.l !== window.L) { window.montarEconomia(m, novaAba); if (novaAba) setTimeout(() => m.firstElementChild?.classList.add('entra')); } relogios(); return; }
    if (guia === 'inicio' && !d4) { const ii = $('#inicio'); if (novaAba || !ii || ii.dataset.l !== window.L) { window.montarInicio(m); if (novaAba) setTimeout(() => m.firstElementChild?.classList.add('entra')); } relogios(); return; }
    if (guia === 'farm' && !d4) { const fm = $('#farm'); if (novaAba || !fm || fm.dataset.l !== window.L) { window.montarFarm(m); if (novaAba) setTimeout(() => m.firstElementChild?.classList.add('entra')); } else window.atualizarFarm(E); relogios(); return; }
    if (guia === 'receitas' && !d4) { const rc = $('#receitas'); if (novaAba || !rc || rc.dataset.l !== window.L) { window.montarReceitas(m); if (novaAba) setTimeout(() => m.firstElementChild?.classList.add('entra')); } relogios(); return; }
    if (guia === 'duvidas' && !d4) { const dv = $('#duvidas'); if (novaAba || !dv || dv.dataset.l !== window.L) { window.montarDuvidas(m); if (novaAba) setTimeout(() => m.firstElementChild?.classList.add('entra')); } relogios(); return; }
    if (guia === 'glossario' && !d4) { const gl = $('#glossario'); if (novaAba || !gl || gl.dataset.l !== window.L) { window.montarGlossario(m); if (novaAba) setTimeout(() => m.firstElementChild?.classList.add('entra')); } relogios(); return; }
    if (guia === 'craft' && !d4) { const cr = $('#craft'); if (novaAba || !cr || cr.dataset.l !== window.L || cr.dataset.bv !== String(window.__bancoVer || 1)) { window.montarCraft(m); if (novaAba) setTimeout(() => m.firstElementChild?.classList.add('entra')); } relogios(); return; }
    const rol = novaAba ? null : [m.scrollTop, ($('.foco') || {}).scrollTop];
    m.innerHTML = d4 ? telaEmBreve() : guia === 'campanha' ? telaCampanha() : guia === 'builds' ? telaBuilds() : guia === 'mapas' ? telaMapas() : guia === 'apoio' ? telaApoio() : telaAjustes();
    if (novaAba) m.firstElementChild?.classList.add('entra');
    else { m.scrollTop = rol[0]; const f = $('.foco'); if (f && rol[1] != null) f.scrollTop = rol[1]; }
    ajustarFoco(); requestAnimationFrame(ajustarFoco); setTimeout(ajustarFoco, 450); setTimeout(ajustarFoco, 1200);
    ligar();
  } else if (chaveCtl !== ctlAnt) {
    ctlAnt = chaveCtl;
    const sec = $('#sec-controle');
    if (sec) { const y = m.scrollTop, tmp = document.createElement('div'); tmp.innerHTML = window.guiaControle(E, t, esc); sec.replaceWith(tmp.firstElementChild); m.scrollTop = y; ligar(); }
  }
  relogios();
  if (!window.__telaOk) { window.__telaOk = true; window.imp.telaOk(); }
}

// Primeira vez: orienta a ajustar os comandos do jeito mais confortável (controle e teclado), antes de começar.
function orientacao() {
  if ((E.cfg.controle || {}).orientado) return '';
  const v = E.vivo.controle;
  return `<div class="orient cartao"><span class="los"></span><div><b>${v ? t('orientTitCtl', esc(v.id.split('(')[0].trim())) : t('orientTit')}</b>
    <p>${v ? t('orientCtl') : t('orientTec')}</p></div>
    <div class="linha-btn"><button class="btn prim" id="orient-ajustar">${t('orientAjustar')}</button><button class="btn" id="orient-depois">${t('orientDepois')}</button></div></div>`;
}

// captura da tecla nova (Ajustes → Atalhos): precisa ter Ctrl, Alt ou Shift, ou ser uma tecla F
document.addEventListener('keydown', async ev => {
  if (!window.__tecla) return;
  ev.preventDefault(); ev.stopPropagation();
  if (ev.key === 'Escape') { window.__tecla = null; window.imp.pausarAtalhos(false); return desenhar(true); }
  const k = window.Teclas.tecla(ev); if (!k) return;   // só Ctrl/Alt/Shift: espera a tecla (mesma leitura da janelinha do Price check)
  const mods = [ev.ctrlKey && 'Ctrl', ev.altKey && 'Alt', ev.shiftKey && 'Shift'].filter(Boolean);
  if (!mods.length && !/^F\d{1,2}$/.test(k)) { window.__teclaErro = 'sozinha'; return desenhar(true); }
  const acc = [...mods, k].join('+'), alvo = window.__tecla;
  let erro = await window.imp.atalho(alvo, acc);
  window.__mapAviso = '';
  if (erro && erro.startsWith('movido:')) { const nm = nomesAtalhos(); window.__mapAvisoOnde = ATALHOS_PC.includes(alvo) ? 'pc' : 'teclado'; window.__mapAviso = t('movidoTecla', acc, nm[erro.slice(7)] || erro.slice(7), nm[alvo] || alvo); erro = ''; }
  window.__teclaErro = erro; if (!erro) { window.__tecla = null; window.imp.pausarAtalhos(false); }
  desenhar(true);
}, true);

function proximoIdent() {
  const id = window.__ident; id.passo++;
  if (id.passo >= window.__ORDEM_STEAM.length) {
    const c = E.cfg.controle || {};
    window.imp.controleCfg({ layouts: { ...(c.layouts || {}), [id.pad]: id.lay } });
    window.__ident = null; window.__autoFim = true;
    setTimeout(() => { window.__autoFim = false; desenhar(true); }, 15000);
  }
  desenhar(true);
}

// cronômetros de treino: vários ao mesmo tempo; pausar, continuar, resetar e deletar. Zeram ao abrir o app.
const tempoTreino = (t, E) => t.acumulado + (t.desde ? E.agora - t.desde : 0);
function cronometros() {
  const c = E.campanha, sr = E.cfg.speedrun && E.cfg.speedrun.ativo, tr = E.treinos || [];
  const bt = (acao, id, ico, dica, cls = '') => `<button class="btn cr-b ${cls}" data-treino="${acao}" data-id="${id ?? ''}" title="${dica}">${ico}</button>`;
  // corrida: sem corrida ▶ · rodando ❚❚ ■ ↺ · pausada ▶ ■ ↺ · parada ▶ ↺ (o ▶ não avança a quest)
  const btC = c.inicio ? (c.parado ? bt('corrida-iniciar', '', '▶', t('crComecar')) + bt('corrida-resetar', '', '↺', t('crResetar'))
    : (c.pausa ? bt('corrida-continuar', '', '▶', t('crContinuar')) : bt('corrida-pausar', '', '❚❚', t('crPausar'))) + bt('corrida-parar', '', '■', t('crParar')) + bt('corrida-resetar', '', '↺', t('crResetar')))
    : `<span class="desc">${t('crEsperando')}</span>` + bt('corrida-iniciar', '', '▶', t('crComecar'));
  const corrida = sr ? `<div class="cr-l"><span class="cr-n">${t('crCorrida')}<span class="desc cr-desc">${t('crDesc', esc(E.cfg.atalhos.corridaIniciar || 'Ctrl+F10'))}</span></span><b class="cr-t" id="cr-corrida">—</b>
      ${c.parado ? `<span class="desc">${t('crParado')}</span>` : ''}${btC}</div>` : '';
  const linhas = tr.map(x => `<div class="cr-l"><span class="cr-n">${esc(x.nome)}</span><b class="cr-t" data-cr="${x.id}">—</b>
      ${x.desde ? bt('pausar', x.id, '❚❚', t('crPausar')) : bt('continuar', x.id, '▶', t('crContinuar'))}
      ${bt('resetar', x.id, '↺', t('crResetar'))}${bt('deletar', x.id, '✕', t('crDeletar'), 'cr-del')}</div>`).join('');
  // cronômetro do mapa (o mesmo do HUD)
  const tm = E.timerMapa, mapa = tm && tm.area ? `<div class="cr-l"><span class="cr-n">⏱ ${t('tmMapa')} · ${esc(tm.area)} <span class="desc">· ${tm.ref != null ? t('tmMelhorMin') + ' ' + tempo(tm.ref) : t('tmPrimeira')}</span><span class="desc cr-desc">${t('tmDesc')}</span></span><b class="cr-t" id="cr-mapa">—</b>
      ${tm.parado ? bt('continuar', '', '▶', t('tmIniciar')).replace('data-treino', 'data-tmp') : tm.pausado ? bt('continuar', '', '▶', t('crContinuar')).replace('data-treino', 'data-tmp') : bt('pausar', '', '❚❚', t('crPausar')).replace('data-treino', 'data-tmp')}
      ${tm.parado ? '' : bt('parar', '', '■', t('tmParar')).replace('data-treino', 'data-tmp')}${tm.zerado ? '' : bt('zerar', '', '↺', t('tmZerar')).replace('data-treino', 'data-tmp')}</div>` : '';
  return `<div class="cartao cronos"><div class="cr-topo"><div class="rot">${t('crTit')}</div>
      <button class="btn" data-treino="adicionar">＋ ${t('crAdicionar')}</button></div>
    ${mapa}${corrida}${linhas}${!mapa && !corrida && !linhas ? `<p class="desc">${t('crVazio')}</p>` : ''}
    <p class="desc cr-dica">${t('crDica')}</p></div>`;
}

// tempos gravados de cada mapa: o mais recente primeiro, com o melhor e o último
function temposMapa() {
  const lista = Object.entries(E.temposMapa || {}).sort((a, b) => (b[1].quando || 0) - (a[1].quando || 0));
  if (!lista.length) return '';
  const cor = (v, ref) => v == null || ref == null ? '' : v <= ref ? 'sr-verde' : 'sr-vermelho';
  return `<div class="cartao cronos tmapas"><div class="cr-topo"><div class="rot">${t('tmTit')}</div><button class="btn" data-tmp="apagar">${t('tmApagar')}</button></div>
    <table class="tab-tm"><thead><tr><th>${t('tmArea')}</th><th>${t('tmUltimo')}</th><th>${t('tmMelhor')}</th><th>${t('tmVezes')}</th></tr></thead><tbody>
    ${lista.slice(0, 40).map(([n, r]) => `<tr><td>${esc(n)}</td><td class="${cor(r.ultimo, r.melhor)}">${r.ultimo === r.melhor ? '+' : '−'}${tempo(r.ultimo)}</td><td>${tempo(r.melhor)}</td><td>${r.vezes || 1}</td></tr>`).join('')}</tbody></table>
    <p class="desc cr-dica">${t('tmDica')}</p></div>`;
}

function relogios() {
  const md = E.mapDevice, mt = $('#md-t');
  if (mt && md && md.atual) { mt.textContent = tempo(md.atual.tempo); mt.className = 'md-t ' + (md.atual.cor === 'verde' ? 'sr-verde' : 'sr-vermelho'); }
  const rm = $('#cr-mapa'), tmx = E.timerMapa;
  if (rm && tmx) { rm.textContent = (tmx.ref != null ? (tmx.tempo <= tmx.ref ? '+' : '−') : '') + tempo(tmx.tempo); rm.className = 'cr-t' + (tmx.ref != null ? (tmx.tempo <= tmx.ref ? ' sr-verde' : ' sr-vermelho') : ''); }
  const rc = $('#cr-corrida'), c0 = E.campanha;
  if (rc) rc.textContent = c0.inicio ? tempo((c0.pausa || E.agora) - c0.inicio) : '—';
  document.querySelectorAll('[data-cr]').forEach(el => { const x = (E.treinos || []).find(t => t.id === +el.dataset.cr); if (x) el.textContent = tempo(tempoTreino(x, E)); });
  const c = E.campanha, a = E.atos[c.ato], tt = c.temposAto[a.id];
  const r = $('#rel-corrida'), ra = $('#rel-ato');
  if (r) {
    r.textContent = c.inicio ? tempo((c.pausa || E.agora) - c.inicio) : '—';
    const ref = E.cfg.speedrun && E.cfg.speedrun.ativo ? refAtual(E) : null, tot = c.inicio ? (c.pausa || E.agora) - c.inicio : null;
    r.className = 'val' + (ref != null && tot != null ? (tot <= ref ? ' sr-verde' : ' sr-vermelho') : '');
  }
  if (ra) ra.textContent = tt ? tempo((tt.fim || E.campanha.pausa || E.agora) - tt.ini) : '—';
}

const nome2 = p => { const o = outroP(p); return esc(nomeP(p)) + (o ? ` <span class="en">${esc(o)}</span>` : ''); };

// ---------------- Drop Atlas: métricas dos mapas do Atlas ----------------
// cada mapa: verde se ficou abaixo da referência, vermelho se acima. Referência: o mapa anterior até o 5º;
// depois a média dos 5, dos 10, dos 15 e por fim dos 20 mapas (fixa a partir daí).
function refTexto(ref) {
  if (!ref || ref.valor == null) return t('mdPrimeiro');
  return ref.tipo === 'media' ? t('mdRefMedia', ref.n, tempo(ref.valor)) : t('mdRefAnterior', tempo(ref.valor));
}
function telaMapas() {
  const md = E.mapDevice || { medias: [], sessao: [], feitos: 0, ref: null };
  const a = md.atual;
  const agora = a ? `<div class="cartao md-agora"><div class="rot"><span class="los" style="width:6px;height:6px;margin-right:8px"></span>${t('mdAgora')}${a.rodando ? '' : ` · <span class="md-pausa">${t('mdPausado')}</span>`}</div>
      <div class="md-linha"><div><div class="md-nome">${esc(a.nome)}</div><div class="desc">${a.nivel ? t('mdNivel', a.nivel) + ' · ' : ''}${t('mdNumero', md.feitos + 1)}</div></div>
      <div class="md-dir"><b class="md-t ${a.cor === 'verde' ? 'sr-verde' : 'sr-vermelho'}" id="md-t">${tempo(a.tempo)}</b><div class="desc">${esc(refTexto(md.ref))}</div></div></div></div>`
    : `<div class="cartao md-agora vazio"><div class="rot">${t('mdAgora')}</div><p class="desc">${t('mdEspera')}</p></div>`;
  // o HUD no jogo: reposicionar daqui mesmo (esquerda, meio, direita) ou abrir os ajustes do HUD
  const h = E.cfg.hud, posHud = `<div class="md-hud"><span class="rot">${t('mdHudPos')}</span>${['esquerda', 'meio', 'direita'].map(p => `<button class="btn ${h.posicao === p && !h.manual ? 'prim' : ''}" data-pos="${p}">${t('pos_' + p)}</button>`).join('')}<button class="btn leve" data-md-hud>${t('mdHudMais')}</button></div>`;
  const medias = `<div class="md-medias">${md.medias.map(m => `<div class="md-media ${m.valor != null ? 'ok' : ''} ${md.ref && md.ref.tipo === 'media' && md.ref.n === m.n ? 'ativa' : ''}"><span>${t('mdMediaDe', m.n)}</span>
      <b>${m.valor != null ? tempo(m.valor) : '—'}</b><small>${m.valor != null ? (md.ref && md.ref.n === m.n && md.ref.tipo === 'media' ? t('mdEmUso') : t('mdFeita')) : t('mdFaltam', m.n - md.feitos)}</small></div>`).join('')}</div>`;
  const dif = r => r.ref == null ? '' : (r.tempo <= r.ref ? '−' : '+') + tempo(Math.abs(r.tempo - r.ref));
  const linhas = md.sessao.map(r => `<tr class="${r.cor}"><td>${r.n}</td><td>${esc(r.nome)}</td><td>${r.nivel || '—'}</td><td class="md-cor">${tempo(r.tempo)}</td>
      <td>${r.ref == null ? t('mdPrimeiroCurto') : (r.refTipo === 'media' ? t('mdMediaDe', r.refN) : t('mdAnterior')) + ' · ' + tempo(r.ref)}</td><td class="md-cor">${dif(r)}</td></tr>`).join('');
  return `<section><h1>${t('navMapas')}</h1><p class="sub">${t('mdSub')}</p>
    ${window.abasDropAtlas ? window.abasDropAtlas('mapas') : ''}
    ${agora}${posHud}
    <div class="rot" style="margin-top:18px">${t('mdMedias')}</div>${medias}
    <div class="cartao" style="margin-top:16px"><div class="cr-topo"><div class="rot">${t('mdSessao', md.feitos)}</div>
      <div class="linha-btn"><button class="btn" data-md="sessao">${t('mdNovaSessao')}</button><button class="btn leve" data-md="apagar">${t('mdApagar')}</button></div></div>
      <p class="md-msg" id="md-msg" ${window.__mdMsg && window.__mdMsg.ate > Date.now() ? '' : 'hidden'}>${esc(window.__mdMsg && window.__mdMsg.ate > Date.now() ? window.__mdMsg.txt : '')}</p>
      ${linhas ? `<table class="tab-tm tab-md"><thead><tr><th>#</th><th>${t('mdMapa')}</th><th>${t('mdNivelCurto')}</th><th>${t('mdTempo')}</th><th>${t('mdComparado')}</th><th>Δ</th></tr></thead><tbody>${linhas}</tbody></table>` : `<p class="desc">${t('mdSemMapas')}</p>`}
      <p class="desc cr-dica">${t('mdDica')}</p></div></section>`;
}

// ---------------- Campanha ----------------
function telaCampanha() {
  const c = E.campanha;
  const ia = verAto ?? c.ato;
  const ato = E.atos[ia];
  const nPassos = E.atos.reduce((n, a) => n + a.passos.length, 0);
  const v = E.vivo;
  const passos = ato.passos.map((p, j) => {
    const k = `${ato.id}:${j}`, atual = ia === c.ato && j === c.passo;
    const cls = atual ? 'atual' : c.feitos.includes(k) ? 'feito' : '';
    const pr = premioP(p), mc = E.cfg.speedrun && E.cfg.speedrun.ativo && c.marcas ? c.marcas[k] : null;
    const rf = mc != null && E.cfg.speedrun.ref && E.cfg.speedrun.ref.marcas ? E.cfg.speedrun.ref.marcas[k] : null;
    const split = mc != null ? `<span class="split">${tempo(mc)}${rf != null ? ` <b class="${mc <= rf ? 'sr-verde' : 'sr-vermelho'}">${difSR(mc - rf)}</b>` : ''}</span>` : '';
    return `<li class="passo ${cls}" data-a="${ia}" data-p="${j}"><span class="marca"></span><div>
      <div class="nome">${nome2(p)}${split}</div>
      <div class="txt">${esc(textoP(p))}</div>${pr ? `<div class="pr premio ${premioImportante(pr) ? 'imp' : ''} ${cls === 'feito' ? 'pego' : ''}">${iconesPremio(pr, '../../')}${esc(pr)}${cls === 'feito' && premioImportante(pr) ? `<span class="ck-pego">✓ ${t('pego')}</span>` : ''}</div>` : ''}</div></li>`;
  }).join('');
  const atual = c.atual, prox = c.proximo, prA = premioP(atual), outro = outroP(atual);
  return `<section><div class="grade camp-grade"><div class="camp-esq">
    <h1>${t('navCampanha')}</h1><p class="sub">${t('campSub')} ${t('liga')} ${esc(String(E.versao).replace(/^\D+/, ''))}.</p>
    ${orientacao()}
    <div class="agora">
      <div><div class="rot">${t('areaAgora')}</div><div class="val peq">${esc(v.area || '—')}${v.nivelArea ? ` <span class="en">${t('nivel')} ${v.nivelArea}</span>` : ''}</div></div>
      <div><div class="rot">${t('personagem')}</div><div class="val">${v.nivel ? t('nv') + ' ' + v.nivel : '—'}</div></div>
      ${E.cfg.speedrun && E.cfg.speedrun.ativo ? `<div><div class="rot">${t('tempoAto')}</div><div class="val" id="rel-ato">—</div></div>
      <div><div class="rot">${t('corrida')} · ${Math.round(c.feitos.length / nPassos * 100)}%</div><div class="val" id="rel-corrida">—</div></div>`
      : `<div><div class="rot">${t('progresso')}</div><div class="val">${Math.round(c.feitos.length / nPassos * 100)}%</div></div>
      <div><div class="rot">${t('srTit')}</div><div class="val peq desligado">${t('srDesligado')}</div></div>`}
    </div>
    ${cronometros()}
    ${temposMapa()}
    ${tabelaSR()}
    <div class="atos">${E.atos.map((a, i) => `<button class="ato ${i === ia ? 'ver' : ''} ${i === c.ato ? 'aqui' : ''} ${i < c.ato ? 'completo' : ''}" data-ato="${i}">${esc(rotA(a))}</button>`).join('')}</div>
      <ol class="passos">${passos}</ol></div>
      <aside class="foco cartao">
        <div class="rot"><span class="los" style="width:6px;height:6px;margin-right:8px"></span>${esc(rotA(E.atos[c.ato]))} · ${t('passoDe', c.passo + 1, c.total)}</div>
        <div class="area">${esc(nomeP(atual))}</div>${outro ? `<div class="en">${esc(outro)}</div>` : ''}
        ${etapasP(atual).length ? `<ol class="etapas">${etapasP(atual).map(x => `<li>${marcar(x)}</li>`).join('')}</ol>` : `<p class="txt">${esc(textoP(atual))}</p>`}
        ${prA ? `<dl><dt>${t('premio')}</dt><dd class="premio">${iconesPremio(prA, '../../')}${esc(prA)}</dd></dl>` : ''}
        ${fichaChefes(atual)}
        ${fichaArea(atual)}
        ${notasP(atual).length ? `<div class="bloco"><div class="rot">${t('dicas')}</div><ul class="notas">${notasP(atual).map(x => `<li>${marcar(x)}</li>`).join('')}</ul></div>` : ''}
        ${prox ? `<div class="depois"><span class="rot">${t('depois')}</span><br>${esc(nomeP(prox))}</div>` : ''}
        <div class="linha-btn"><button class="btn" id="voltar">${t('voltar')}</button><button class="btn prim" id="avancar">${t('avancar')}</button>${E.cfg.speedrun && E.cfg.speedrun.ativo ? `<button class="btn" data-quest="marcar" title="${esc(E.cfg.atalhos.marcar || '')}">${E.campanha.inicio ? t('marcarQuest') : t('iniciarCorrida')}</button>` : ''}</div>
        <p class="dica">${t('dicaPasso')}</p>
      </aside>
    </div></section>`;
}

// ficha dos chefes do passo (poe2db): fraquezas, resistências e tipo de dano
const lista = ks => ks.map(k => `<span class="el">${esc(el(k))}</span>`).join(', ');
const fracas = ks => ks.map(k => `<span class="fraca">${esc(el(k))}</span>`).join(' ');
function fichaChefes(p) {
  if (!p.chefe) return '';
  const nomes = p.chefe.split(' · ');
  return `<div class="bloco"><div class="rot">${t('chefe')}</div>${nomes.map(n => {
    const c = (E.chefes || {})[n];
    return `<div class="chefe-f"><div class="cn">${esc(n)}</div>${c ? `<div class="ci">
      ${c.fraco.length ? `<span><em>${t('fracoA')}</em> ${fracas(c.fraco)}</span>` : ''}
      ${c.forte.length ? `<span><em>${t('forteEm')}</em> ${lista(c.forte)}</span>` : ''}
      ${c.dano.length ? `<span><em>${t('dano')}</em> ${lista(c.dano)}</span>` : ''}</div>` : ''}</div>`;
  }).join('')}</div>`;
}
// monstros da área (poe2db): o que cada um resiste ou não
function resumoRes(r) {
  const fortes = Object.keys(r).filter(k => r[k] >= 25), fracos = Object.keys(r).filter(k => r[k] < 0);
  if (!fortes.length && !fracos.length) return `<span class="en">${t('semRes')}</span>`;
  return [fortes.length ? `<span><em>${t('resiste')}</em> ${lista(fortes)}</span>` : '', fracos.length ? `<span><em>${t('fraco')}</em> ${lista(fracos)}</span>` : ''].join(' ');
}
function fichaArea(p) {
  const a = (E.areas || {})[p.en];
  if (!a || !a.monstros.length) return '';
  const chefes = new Set((p.chefe || '').split(' · '));
  const ms = a.monstros.filter(m => !chefes.has(m.nome));
  if (!ms.length) return '';
  return `<details class="bloco mons"><summary><span class="rot">${t('monstros')} · ${ms.length}</span><span class="en">${t('nivelArea')} ${a.nivel ?? '?'}</span></summary>
    ${ms.map(m => `<div class="mon"><span>${esc(m.nome)}${m.unico ? ` <span class="en">· ${t('unico')}</span>` : ''}</span><span class="mr">${resumoRes(m.res)}</span></div>`).join('')}</details>`;
}

// ---------------- Builds ----------------
// a árvore da build com as joias encaixadas (regra global: encaixe com joia mostra a joia, igual ao Drop Builder).
// O cartão de cada joia é montado uma vez por build e guardado; sem joias, liga na hora.
const joiasCache = {};
function ligarArvoreBuild(av, b, ver) {
  const lista = b.joias || [];
  if (!lista.length || !window.joiasNaArvore) return ligarArvore(av, { ...b, joias: {} }, ver);
  const k = b.id + '|' + window.L + '|' + lista.length;
  if (joiasCache[k]) return ligarArvore(av, { ...b, joias: joiasCache[k] }, ver);
  window.joiasNaArvore(lista).then(m => { joiasCache[k] = m; if (av.isConnected) ligarArvore(av, { ...b, joias: m }, ver); }).catch(() => { if (av.isConnected) ligarArvore(av, { ...b, joias: {} }, ver); });
}
// build importada (por ato): abas Ato 1..4 / Interlúdio; abre no ato em que você está; clicar na gema abre as suportes
let atoBuild = null, gemaAberta = null, vistaBuild = 'gemas', faseHudAnt = '';
window.redesenharBuild = () => desenhar(true);
function telaBuildAtos(b) {
  // trocou a fase ou o ato no HUD (ou o jogo mudou de ato): a aba aqui volta a seguir o que o HUD mostra
  const chaveHud = JSON.stringify([b.id, (E.cfg.buildFase || {})[b.id], E.campanha.ato, atoBuildAtual(E, b)]);
  if (chaveHud !== faseHudAnt) { faseHudAnt = chaveHud; atoBuild = null; }
  const atual = atoBuildAtual(E, b), ver = b.atos[atoBuild] ? atoBuild : atual;
  const abas = variantesDe(b).map(k => `<button class="aba-b ${k === ver ? 'on' : ''} ${/^eg/.test(k) ? 'eg' : ''}" data-ato-build="${k}">${k === atual ? '<i class="aqui"></i>' : ''}${esc(rotAtoBuild(k, b))}</button>`).join('');
  // Configurações da build: o que o HUD e a árvore mostram (automático pelo ato, ou uma fase fixa: Early, Mid, Endgame)
  const fase = (E.cfg.buildFase || {})[b.id] || 'auto', egs = variantesDe(b).filter(k => /^eg/.test(k));
  const conf = `<div class="cartao conf-b"><div class="rot">${t('bConf')}</div><p class="desc">${t('bConfDica')}</p>
    <div class="fases-b"><button class="${fase === 'auto' ? 'on' : ''}" data-fase-build="auto">${t('bFaseAuto')}</button>${egs.map(k => `<button class="${fase === k ? 'on' : ''}" data-fase-build="${k}">${esc(rotAtoBuild(k, b))}</button>`).join('')}</div>
    ${egs.length ? '' : `<p class="desc">${t('bSemEndgame')}</p>`}
    ${((E.cfg.gemasPegas || {})[b.id] || []).length ? `<button class="btn leve" data-limpar-gemas="${esc(b.id)}" style="margin-top:10px">${t('bLimparGemas')}</button>` : ''}</div>`;
  window.__av = { b, ver };
  const vistas = `<div class="vistas-b"><button class="${vistaBuild === 'gemas' ? 'on' : ''}" data-vista-build="gemas">${t('vGemas')}</button><button class="${vistaBuild === 'arvore' ? 'on' : ''}" data-vista-build="arvore">${t('vArvore')}</button></div>`;
  return `${conf}<div class="rot" style="margin-top:16px">${t('gemasPorAto', rotAtoBuild(atual, b))}</div><div class="abas-b">${abas}</div>${vistas}
    ${vistaBuild === 'arvore' ? htmlArvore(E, b, ver) : `<div class="cartao">${listaGemas(E, b.atos[ver], gemaAberta && gemaAberta.k === b.id + ver ? gemaAberta.i : -1, 'p', b.id)}</div>
    <p class="dica">${t('gemasDica')}</p>`}`;
}
// Árvore do Atlas da build do canal (veio no arquivo do Mobalytics): uma aba por variante do arquivo
// ascendência da build no idioma do app; o código cru do arquivo ("Monk1") não aparece
const ascTxt = b => !b.ascendencia || /\d$/.test(b.ascendencia) || b.ascendencia === 'None' ? '' : window.duploTxt(b.ascendencia, (E.ascPt || {})[b.ascendencia]);
function telaBuilds() {
  const bs = E.builds, en = window.L === 'en';
  const b = bs.find(x => x.id === verBuild) || bs.find(x => x.id === E.cfg.buildAtiva) || bs[0];
  const lista = bs.map(x => `<button class="item-b ${b && x.id === b.id ? 'ver' : ''} ${x.id === E.cfg.buildAtiva ? 'em-uso' : ''}" data-build="${esc(x.id)}">
      <div>${esc((en && x.nome_en) || x.nome)}</div><div class="cl">${esc([x.classe && classeTxt(x.classe), ascTxt(x)].filter(Boolean).join(' · '))}</div>
      ${x.id === E.cfg.buildAtiva ? `<div class="hud">${t('noHud')}</div>` : ''}</button>`).join('');
  let det = `<p class="sub">${t('semBuild')}</p>`;
  if (b) {
    const resumo = (en && b.resumo_en) || b.resumo;
    det = b.erro ? `<p class="sub">${esc(b.erro)}</p>` : `
      <div class="cartao"><h2>${esc((en && b.nome_en) || b.nome)}${b.exemplo ? `<span class="selo">${t('exemplo')}</span>` : ''}${b.origem === 'dropbuilder' ? '<span class="selo selo-db">DROP BUILDER</span>' : ''}</h2>
        <p class="sub">${esc([b.classe && classeTxt(b.classe), ascTxt(b)].filter(Boolean).join(' · '))}</p>
        ${resumo ? `<p style="margin-top:10px">${esc(resumo)}</p>` : ''}
        <div class="linha-btn" style="margin-top:14px">
          <button class="btn ${b.id === E.cfg.buildAtiva ? '' : 'prim'}" data-usar="${esc(b.id)}">${b.id === E.cfg.buildAtiva ? t('estaNoHud') : t('usarNoHud')}</button>
          ${b.video?.url ? `<button class="btn leve" data-link="${esc(b.video.url)}">${t('verVideo')}</button>` : ''}
          ${b.pob || (b.classe && (window.CLASSES_PT || {})[b.classe]) ? `<button class="btn" data-jogar-builder="${esc(b.id)}" title="${esc(t('jogarBuilderDica'))}">${t('jogarBuilder')}</button>` : ''}
          <button class="btn apagar-b" data-apagar-build="${esc(b.id)}" title="${t('apagarBuildDica')}">🗑 ${t('apagarBuild')}</button>
        </div></div>
      ${b.formato === 'atos' ? telaBuildAtos(b) : ''}
      ${(b.fases || []).map(f => `<div class="fase"><div class="rot">${t('faixa', f.de, f.ate)} · ${esc((en && f.titulo_en) || f.titulo || '')}</div>
        ${(f.gemas || []).map(g => `<div class="grupo"><div class="hab"><span class="los"></span>${esc(g.habilidade)}</div>
          <div class="sups">${(g.suportes || []).map(s => `<div class="sup"><b>${esc(s.nome)}</b><span>${esc(descS(s) || '')}</span></div>`).join('')}</div>
          ${g.nota ? `<p class="dica">${esc((en && g.nota_en) || g.nota)}</p>` : ''}</div>`).join('')}
        ${f.passivas ? `<p class="sub"><b>${t('passivas')}:</b> ${esc((en && f.passivas_en) || f.passivas)}</p>` : ''}
        ${((en && f.dicas_en) || f.dicas || []).map(d => `<p class="sub">· ${esc(d)}</p>`).join('')}</div>`).join('')}
      `;
  }
  return `<section><h1>${t('navBuilds')}</h1>
    <p class="sub">${t('buildsSub', esc(E.cfg.atalhos.modo))}</p>
    <p class="desc builds-como">${t('buildsComo')}</p>
    <div class="builds"><div class="lista-b">${lista}
      <button class="btn prim" id="importar-build" style="margin-top:8px">＋ ${t('importarBuild')}</button>
      ${window.__importMsg ? `<p class="desc" style="margin-top:6px">${esc(window.__importMsg)}</p>` : ''}
      <button class="btn leve" id="pasta-builds" style="margin-top:8px">${t('pastaBuilds')}</button></div>
      <div>${det}</div></div></section>`;
}

// ---------------- Ajustes ----------------
// Ajustes: cada seção encolhe/abre pela seta vermelha no canto (fica lembrado). As regras ficam numa <style> à parte,
// então valem mesmo com a tela sendo redesenhada a cada atualização.
const secFechadas = new Set(JSON.parse(localStorage.getItem('secFechadas') || '[]'));
const estiloSec = document.createElement('style'); document.head.appendChild(estiloSec);
function aplicarSecoes() { estiloSec.textContent = [...secFechadas].map(id => `#${id}>*:not(h2){display:none!important}#${id}>h2{margin-bottom:0}#${id}>h2::after{transform:rotate(-45deg);margin-top:-6px}`).join(''); }
aplicarSecoes();
document.addEventListener('click', ev => {
  const h = ev.target.closest && ev.target.closest('.secao.cartao[id]>h2'); if (!h || !h.closest('#conteudo, main, body')) return;
  const id = h.parentElement.id; if (secFechadas.has(id)) secFechadas.delete(id); else secFechadas.add(id);
  localStorage.setItem('secFechadas', JSON.stringify([...secFechadas])); aplicarSecoes();
});
// nomes de todas as ações de teclado (app e price check): usados nas listas e no aviso de "saiu de lá"
const ATALHOS_PC = ['precoItem', 'compararItem', 'pcBuscar', 'pcTrade', 'pcEconomia'];
function nomesAtalhos() {
  return { painel: t('aPainel'), hud: t('aHud'), avancar: t('aAvancar'), voltar: t('aVoltar'), marcar: t('aMarcar'), corridaIniciar: t('cCorIniciar'), corridaPausar: t('cCorPausar'), corridaParar: t('cCorParar'), corridaResetar: t('cCorResetar'), mapaIniciar: t('cMapIniciar'), mapaPausar: t('cMapPausar'), mapaParar: t('cMapParar'), mapaZerar: t('cMapZerar'), gemaProxima: t('cGemaProx'), gemaDesfazer: t('cGemaDesf'), posicao: t('aPosicao'), modo: t('aModo'), precoItem: t('aPrecoItem'), compararItem: t('aCompararItem'), pcBuscar: t('pcBuscar'), pcTrade: t('pcTrade'), pcEconomia: t('pcEconomia') };
}
// uma linha de tecla (Alterar / gravando / erro)
function linhaTecla(k, n, at) {
  return `<div class="campo"><div>${n}${window.__tecla === k && window.__teclaErro ? `<div class="desc erro">${t('teclaErro_' + window.__teclaErro)}</div>` : ''}</div>
    <div class="linha-btn"><kbd class="${window.__tecla === k ? 'gravando' : ''}">${window.__tecla === k ? t('teclaAperte') : esc(at[k] || t('cNada'))}</kbd>
    <button class="btn" data-tecla="${k}">${window.__tecla === k ? t('cCancelar') : t('teclaAlterar')}</button></div></div>`;
}
const avisoMap = () => window.__mapAviso ? `<p class="map-aviso">${esc(window.__mapAviso)}</p>` : '';
// Ajustes → Nível do jogador (o primeiro cartão dos Ajustes). Quem já usava o app continua no Avançado.
function secaoNivel() {
  if (!window.Niveis) return '';
  const atual = window.Niveis.normalizar(E.cfg.nivel), lib = E.cfg.telasLiberadas || [];
  const nomes = { campanha: t('navCampanha'), builds: t('navBuilds'), mapas: t('navMapas'), builder: 'Drop Builder', craft: t('navCraft'), mecanicas: t('navMecanicas'), economia: t('navEconomia') };
  return `<div class="secao cartao" id="sec-nivel"><h2>${t('nivelTit')}</h2><p class="desc">${t('nivelDica')}</p>
    <div class="nv-opcoes">${window.Niveis.NIVEIS.map(n => `<button class="nv-op ${n === atual ? 'on' : ''}" data-nivel-set="${n}" aria-pressed="${n === atual}"><b>${t('nivelNome_' + n)}</b><small>${t('nivelDesc_' + n)}</small></button>`).join('')}</div>
    ${lib.length ? `<div class="nv-lib">${t('nivelLiberadas')} <b>${lib.map(x => esc(nomes[x] || x)).join(', ')}</b><button class="btn" data-nivel-trancar>${t('nivelTrancar')}</button></div>` : ''}</div>`;
}
document.addEventListener('click', ev => {
  if (ev.target.closest('#selo-nivel')) return window.irGuia('ajustes', 'sec-nivel');
  const b = ev.target.closest('[data-nivel-set], [data-nivel-trancar]'); if (!b) return;
  if (b.dataset.nivelSet) window.mudarNivel(b.dataset.nivelSet);
  else { liberadasAgora.clear(); window.imp.nivel({ trancarTudo: true }); }
});
function telaAjustes() {
  const h = E.cfg.hud, at = E.cfg.atalhos;
  const chave = (id, on) => `<button class="chave ${on ? 'on' : ''}" id="${id}" aria-pressed="${on}"></button>`;
  const nomes = nomesAtalhos(), _nomesAntigos = { painel: t('aPainel'), hud: t('aHud'), avancar: t('aAvancar'), voltar: t('aVoltar'), marcar: t('aMarcar'), arvore: t('aArvore'), corridaIniciar: t('cCorIniciar'), corridaPausar: t('cCorPausar'), corridaParar: t('cCorParar'), corridaResetar: t('cCorResetar'), mapaIniciar: t('cMapIniciar'), mapaPausar: t('cMapPausar'), mapaParar: t('cMapParar'), mapaZerar: t('cMapZerar'), gemaProxima: t('cGemaProx'), gemaDesfazer: t('cGemaDesf'), posicao: t('aPosicao'), modo: t('aModo'), precoItem: t('aPrecoItem') };
  return `<section><h1>${t('navAjustes')}</h1>
    ${secaoNivel()}
    <div class="secao cartao" id="sec-log"><h2>${t('logJogo')}</h2>
      <div class="campo"><div><div class="cam">${esc(E.cfg.logPath || t('naoEncontrado'))}</div>
        <div class="desc">${t('logSeguro')}</div></div>
        <div class="linha-btn"><button class="btn" id="achar">${t('procurar')}</button><button class="btn" id="escolher">${t('escolher')}</button></div></div></div>
    ${secaoDados()}
    ${window.secaoBanco ? window.secaoBanco() : ''}
    ${secaoTamanho()}
    <div class="secao cartao" id="sec-hud"><h2>${t('hudTitulo')}</h2>
      <div class="campo pares-campo"><div>${t('tamHud')}<div class="desc">${t('tamHudDica')}</div></div>
        <div class="tam-opcoes">${[0.85, 1, 1.2, 1.45, 1.75].map(v => `<button class="${Math.abs((h.tamanho || 1) - v) < 0.03 ? 'on' : ''}" data-tam-hud="${v}">${Math.round(v * 100)}%</button>`).join('')}</div></div>
      <div class="campo pos-campo"><div>${t('posTit')}<div class="desc">${t('posDica')}${h.manual ? ' ' + t('manual') : ''}</div></div>
        <div class="posicoes">${['esquerda', 'meio', 'direita'].map(p => `<button class="pos ${h.posicao === p && !h.manual ? 'on' : ''}" data-pos="${p}"><span class="tela ${p}"><i></i><b></b></span>${t('pos_' + p)}</button>`).join('')}</div></div>
      <div class="campo"><div>${t('mostrarHud')}<div class="desc">${t('mostrarHudDica')}</div></div>${chave('h-vis', h.visivel)}</div>
      <div class="campo"><div>${t('soJogo')}<div class="desc">${t('soJogoDica')}</div></div>${chave('h-sojogo', h.soJogo !== false)}</div>
      <div class="campo"><div>${t('travar')}<div class="desc">${t('travarDica')}</div></div>${chave('h-trava', h.travado)}</div>
      <div class="campo pares-campo"><div>${t('hudPar')}<div class="desc">${t('hudParDica', esc(at.modo || 'Ctrl+F4'))}</div></div>
        <div class="pares-h">${['iniciante', 'correr', 'atlas'].map(p => `<button class="${(h.par || 'iniciante') === p ? 'on' : ''}" data-par-hud="${p}"><b>${t('par_' + p)}</b><small>${t('par_' + p + '_telas')}</small></button>`).join('')}</div></div>
      <div class="campo"><div>${t('barraJogo')}<div class="desc">${t('barraJogoDica')}</div></div>${chave('h-barra', (E.cfg.barra || {}).ligada !== false)}</div>
      <div class="campo"><div>${t('barraLugar')}<div class="desc">${t('barraLugarDica')}</div></div><button class="btn" id="barra-padrao">${t('barraPadrao')}</button></div>
      <div class="campo"><div>${t('barraOp')}</div><input type="range" id="barra-op" min="0.2" max="1" step="0.05" value="${(E.cfg.barra || {}).opacidade ?? 1}"></div>
      <div class="campo"><div>${t('autoAtlas')}<div class="desc">${t('autoAtlasDica')}</div></div>${chave('h-autoatlas', !!h.autoAtlas)}</div>
      <div class="campo pares-campo"><div>${t('atlasModo')}<div class="desc">${t('atlasModoDica')}</div></div>
        <div class="pares-h">${['gemas', 'cronometro'].map(m => `<button class="${(h.atlasModo || 'gemas') === m ? 'on' : ''}" data-atlas-modo="${m}"><b>${t('atlasModo_' + m)}</b><small>${t('atlasModo_' + m + '_d')}</small></button>`).join('')}</div></div>
      <div class="campo"><div>${t('opacidade')}</div><input type="range" id="h-op" min="0.5" max="1" step="0.02" value="${h.opacidade}"></div></div>
    ${secaoSR()}
    ${secaoTraducao()}
    <div class="map-cat" id="sec-mapeamentos"><div class="map-cat-cab"><h2>${t('mapCatTit')}</h2><p class="desc">${t('mapCatDica')}</p></div>
    ${secaoMapeamento()}
    ${window.guiaControle(E, t, esc)}
    <div class="secao cartao" id="sec-atalhos"><h2>${t('uiTeclado')}</h2><p class="desc" style="margin-bottom:6px">${t('teclasDica')}</p>${window.__mapAvisoOnde === 'teclado' ? avisoMap() : ''}
      <div class="campo"><div>${t('escSegurar')}<div class="desc">${t('escDica')}</div></div><kbd>ESC</kbd></div>
      ${Object.entries(nomes).filter(([k]) => !ATALHOS_PC.includes(k)).map(([k, n]) => linhaTecla(k, n, at)).join('')}
      <div class="rot" style="margin-top:14px">${t('mouseTit')}</div><p class="desc">${t('mouseDica')}</p>
      <div class="linha-btn" style="margin-top:12px"><button class="btn" id="teclas-padrao">${t('teclasPadrao')}</button></div></div>
    <div class="secao cartao" id="sec-atalhos-pc"><h2>${t('uiPc')}</h2><p class="desc" style="margin-bottom:6px">${t('pcTeclasDica')}</p>${window.__mapAvisoOnde === 'pc' ? avisoMap() : ''}
      ${ATALHOS_PC.map(k => linhaTecla(k, nomes[k], at)).join('')}
      <div class="campo"><div>${t('pcEsc')}</div><kbd>ESC</kbd></div>
      <div class="rot" style="margin-top:14px">${t('pcMouseTit')}</div>
      <div class="campo"><div>${t('pcMouse1')}</div><kbd>${t('mouseTit')}</kbd></div><div class="campo"><div>${t('pcMouse2')}</div><kbd>${t('mouseTit')}</kbd></div></div>
    </div>
    ${window.htmlContaTrade ? window.htmlContaTrade() : ''}
    ${secaoNuvem()}
    ${secaoBackup()}
    <div class="secao cartao" id="sec-zerar"><h2>${t('zerarTit')}</h2>
      <div class="campo"><div>${t('zerarRot')}<div class="desc">${t('zerarDica')}</div></div><button class="btn" id="zerar">${t('zerar')}</button></div></div>
    ${window.htmlGuiaAjustes ? window.htmlGuiaAjustes() : ''}
    ${secaoSobre()}
    <p class="dica">${t('ggg')}</p>
  </section>`;
}

// Tamanho do app: Automático (pela tela) ou um tamanho fixo; 100% = o tamanho num monitor 1080p
function secaoTamanho() {
  const v = E.cfg.tamanhoApp ?? 'auto', auto = Math.round((E.cfg.tamanhoAuto || 1) * 100);
  const ops = ['auto', 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2];
  return `<div class="secao cartao" id="sec-tamanho"><h2>${t('tamAppTit')}</h2><p class="desc">${t('tamAppDica')}</p>
    <div class="tam-opcoes tam-app">${ops.map(o => `<button class="${String(v) === String(o) ? 'on' : ''}" data-tam-app="${o}" aria-pressed="${String(v) === String(o)}">${o === 'auto' ? `<b>${t('tamAppAuto')}</b><small>${t('tamAppAgora', auto)}</small>` : Math.round(o * 100) + '%'}</button>`).join('')}</div></div>`;
}
function secaoDados() {
  const u = E.atualizacao, m = E.meta;
  const quando = m ? new Date(m.quando).toLocaleString(window.L === 'en' ? 'en-US' : 'pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '';
  const pct = u.total ? Math.round(u.feito / u.total * 100) : 0;
  let st = '';
  if (u.rodando) st = `<div class="prog"><div class="pb"><i style="width:${pct}%"></i></div><div class="desc">${t('etapa_' + u.etapa) || ''}${u.nome ? ' · ' + esc(u.nome) : ''} · ${u.feito}/${u.total}</div></div>`;
  else if (u.etapa === 'erro') st = `<div class="desc aviso">${t('erroAtual')} <span class="en">(${esc(u.erro)})</span></div>`;
  else if (u.etapa === 'pronto') st = `<div class="desc ok">${t('pronto')}${m && m.erros && m.erros.length ? ' ' + t('falhas', m.erros.length) : ''}</div>`;
  return `<div class="secao cartao" id="sec-dados"><h2>${t('dadosTit')}</h2>
    <div class="campo"><div><div>${m ? `${t('ultima')}: ${quando}` : t('nunca')}</div>${st}</div>
      <button class="btn prim" id="atualizar" ${u.rodando ? 'disabled' : ''}>${u.rodando ? t('atualizando') : t('atualizarBtn')}</button></div>
    <div class="campo"><div>${t('autoAtual')}<div class="desc">${t('autoAtualDica')}</div></div><button class="chave ${E.cfg.atualizarSozinho ? 'on' : ''}" id="auto-atual"></button></div></div>`;
}

// ---------------- ações ----------------
function ligar() {
  if (window.ligarBanco) window.ligarBanco();   // Ajustes → Banco de Dados (banco-dados.js)
  document.querySelectorAll('.em-breve [data-jogo]').forEach(b => b.onclick = () => window.imp.jogo(b.dataset.jogo));
  const on = (sel, fn) => document.querySelectorAll(sel).forEach(el => el.onclick = () => fn(el));
  on('.ato', el => { verAto = +el.dataset.ato === E.campanha.ato ? null : +el.dataset.ato; desenhar(true); });
  on('.passo', el => { window.imp.ir(+el.dataset.a, +el.dataset.p); verAto = null; });
  on('#avancar', () => { verAto = null; window.imp.avancar(); });
  on('#voltar', () => { verAto = null; window.imp.voltar(); });
  on('[data-build]', el => { verBuild = el.dataset.build; desenhar(true); });
  on('[data-usar]', el => window.imp.build(el.dataset.usar));
  on('[data-link]', el => window.imp.abrirLink(el.dataset.link));
  on('[data-copiar]', el => { window.imp.copiarTexto(el.dataset.copiar); window.__ppCopiado = true; desenhar(true); setTimeout(() => { window.__ppCopiado = false; desenhar(true); }, 2200); });
  // build feita no Drop Builder: reabre lá para editar (o código do PoB fica guardado na build)
  on('[data-abrir-db]', async el => { const b = E.builds.find(x => x.id === el.dataset.abrirDb); if (!b || !b.pob) return; el.disabled = true; await window.imp.builder('calcular', { codigo: b.pob }); irGuia('builder'); });
  on('#pasta-builds', () => window.imp.abrirPastaBuilds());
  on('#importar-build', async () => {
    const r = await window.imp.importarBuild();
    if (r.ok) {
      verBuild = r.id; window.__importMsg = t('importOk', r.nome, r.atos.map(rotAtoBuild).join(', '));
      // a build importada também entra em Minhas builds do Drop Builder, com o nome dela (precisa do motor do PoB instalado)
      try {
        const e = await window.imp.builder('estado');
        if (e && e.ativa) {
          const p = await window.imp.builder('daBuildImportada', { id: r.id });
          const d = p && p.codigo ? await window.imp.dropBuilds('importar', { texto: p.codigo, nome: r.nome }) : null;
          if (d && d.ok) window.__importMsg += ' ' + t('importNoBuilder', r.nome);
        }
      } catch {}
    }
    else if (r.erro) window.__importMsg = t('importErro', r.erro);
    desenhar(true);
  });
  // build que veio do Drop Builder: volta para ele (o código do PoB está guardado nela)
  on('[data-da-aba]', el => window.irMapas(el.dataset.daAba));
  // Jogar essa build para o Drop Builder: com o código do PoB (veio de lá) ou montada da classe, árvore e gemas de cada fase
  on('[data-jogar-builder]', async el => {
    const rot = el.textContent; el.disabled = true; el.textContent = t('jogarBuilderAbrindo');
    const r = await window.imp.builder('daBuildImportada', { id: el.dataset.jogarBuilder }).catch(e => ({ erro: String(e) }));
    el.disabled = false; el.textContent = rot;
    if (!r || r.erro || !r.codigo) { window.__importMsg = t('jogarBuilderErro') + (r && r.erro ? ': ' + r.erro : ''); return desenhar(true); }
    window.__pobPendente = { codigo: r.codigo, nome: r.nome, origem: el.dataset.jogarBuilder }; irGuia('builder');   // origem: o Drop Builder não duplica a build
  });
  on('[data-apagar-build]', async el => {
    const b = E.builds.find(x => x.id === el.dataset.apagarBuild); if (!b) return;
    if (!confirm(t(b._usuario ? 'apagarBuildConf' : 'apagarBuildConfApp', b.nome))) return;
    const r = await window.imp.apagarBuild(b.id);
    if (r && r.ok) { verBuild = null; atoBuild = null; window.__importMsg = t('apagarBuildOk', b.nome); } else if (r && r.erro) window.__importMsg = r.erro;
    desenhar(true);
  });
  on('[data-vista-build]', el => { vistaBuild = el.dataset.vistaBuild; desenhar(true); });
  { const av = document.querySelector('.av'); if (av && window.__av) ligarArvoreBuild(av, window.__av.b, window.__av.ver); }
  on('[data-ato-build]', el => { atoBuild = el.dataset.atoBuild; gemaAberta = null; desenhar(true); });
  on('[data-fase-build]', el => { atoBuild = null; window.imp.buildFase(window.__av.b.id, el.dataset.faseBuild); });
  on('[data-ck]', el => window.imp.gemaPega(el.dataset.bid, el.dataset.ck, el.dataset.sups ? el.dataset.sups.split(',') : null));
  on('[data-limpar-gemas]', el => { if (confirm(t('bLimparConf'))) window.imp.gemaPega(el.dataset.limparGemas, '*limpar'); });
  on('[data-gema^="p:"]', el => {
    const b = E.builds.find(x => x.id === verBuild) || E.builds.find(x => x.id === E.cfg.buildAtiva) || E.builds[0];
    const ver = b && b.atos && b.atos[atoBuild] ? atoBuild : b && atoBuildAtual(E, b), i = +el.dataset.gema.split(':')[1];
    gemaAberta = gemaAberta && gemaAberta.k === b.id + ver && gemaAberta.i === i ? null : { k: b.id + ver, i };
    desenhar(true);
  });
  on('[data-md]', el => {
    const md = E.mapDevice || {}, vazio = !md.atual && !md.feitos, msg = txt => { window.__mdMsg = { txt, ate: Date.now() + 7000 }; const m = $('#md-msg'); if (!m) return; m.textContent = txt; m.hidden = false; clearTimeout(msg.t); msg.t = setTimeout(() => { const n = $('#md-msg'); if (n) n.hidden = true; }, 7000); };
    if (el.dataset.md === 'sessao' && vazio) return msg(t('mdSemMapasSessao'));
    if (el.dataset.md === 'apagar' && !md.total && !md.atual) return msg(t('mdSemHistorico'));
    if (el.dataset.md !== 'apagar' || confirm(t('mdApagarConf'))) window.imp.mapDevice(el.dataset.md).then(() => setTimeout(() => msg(el.dataset.md === 'sessao' ? t('mdSessaoNova') : t('mdApagado')), 150));
  });
  on('[data-md-hud]', () => irGuia('ajustes', 'sec-hud'));
  on('[data-map-jogo]', el => window.imp.mapeamento({ jogo: el.dataset.mapJogo }));
  on('[data-map-modo]', el => window.imp.mapeamento({ modo: el.dataset.mapModo }));
  on('[data-trad]', el => { tradEst = { rodando: true, idioma: el.dataset.trad, feito: 0, total: 34 }; const s = document.querySelector('#sec-traducao'); if (s) s.outerHTML = secaoTraducao(); window.imp.atualizarTraducao(el.dataset.trad); });
  on('#map-clique', () => window.imp.hud({ marcarClique: E.cfg.hud.marcarClique === false }));
  on('#achar', () => window.imp.acharLog());
  on('#escolher', () => window.imp.escolherLog());
  on('#h-vis', () => window.imp.hud({ visivel: !E.cfg.hud.visivel }));
  on('#h-sojogo', () => window.imp.hud({ soJogo: !(E.cfg.hud.soJogo !== false) }));
  on('#barra-padrao', () => window.imp.barra('lugar-padrao'));
  on('#h-barra', () => window.imp.barra('cfg', { ligada: (E.cfg.barra || {}).ligada === false }));
  { const op = document.querySelector('#barra-op'); if (op && !op.dataset.ok) { op.dataset.ok = '1'; op.addEventListener('input', () => window.imp.barra('cfg', { opacidade: +op.value })); } }
  on('[data-atlas-modo]', el => window.imp.hud({ atlasModo: el.dataset.atlasModo }));
  on('#h-autoatlas', () => window.imp.hud({ autoAtlas: !E.cfg.hud.autoAtlas }));
  on('#h-trava', () => window.imp.hud({ travado: !E.cfg.hud.travado }));
  on('[data-tam-app]', el => window.imp.tamanhoApp(el.dataset.tamApp === 'auto' ? 'auto' : +el.dataset.tamApp));
  on('[data-tam-hud]', el => window.imp.janela('hud', 'tamanho', +el.dataset.tamHud));
  on('[data-par-hud]', el => window.imp.hud({ par: el.dataset.parHud }));
  on('[data-tmp]', el => { if (el.dataset.tmp !== 'apagar' || confirm(t('tmApagarConf'))) window.imp.timerMapa(el.dataset.tmp); });
  on('[data-treino]', el => window.imp.treino(el.dataset.treino, el.dataset.id ? +el.dataset.id : undefined));
  on('#c-auto', () => {
    const v = E.vivo.controle; if (!v) return;
    window.__autoFim = false; window.__ident = { passo: 0, pad: v.id, lay: {}, antes: new Set(v.entradas || []) }; desenhar(true);
    setTimeout(() => { const g = $('.guia-c'); g && g.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 50);
  });
  on('#c-pular', () => window.__ident && proximoIdent());
  on('#c-auto-cancelar', () => { window.__ident = null; desenhar(true); });
  on('#c-refresh', el => { el.classList.add('girando'); window.atualizarControles && window.atualizarControles(); window.imp.controleCfg({ refresh: ((E.cfg.controle || {}).refresh || 0) + 1 }); });
  on('#c-padrao', () => { if (confirm(t('cPadraoConf'))) window.imp.controleCfg({ botoes: {}, layouts: {}, padId: '' }); });
  // clique num botão do desenho: marca a linha dele na lista de comandos (como na Steam)
  document.querySelectorAll('.ctl .bt').forEach(g => g.onclick = () => {
    window.__slotSel = +g.dataset.slot; desenhar(true);
    const l = document.querySelector(`[data-linha="${window.__slotSel}"]`); if (l) { l.scrollIntoView({ block: 'center', behavior: 'smooth' }); const s = l.querySelector('select'); s && s.focus(); }
  });
  // trocar o comando de um botão: cada ação fica num botão só (a que estava em outro sai de lá)
  document.querySelectorAll('select[data-botao]').forEach(sel => sel.onchange = () => {
    const bt = window.botoesCfg(E.cfg.controle), slot = sel.dataset.botao, acao = sel.value, novo = {};
    // aviso: o que estava neste botão sai, e a ação que estava em outro botão sai de lá
    const nomeB = i => window.nomeBotaoControle ? window.nomeBotaoControle(E, i) : i, nomeA = a => window.nomeAcaoControle ? window.nomeAcaoControle(a, t) : a;
    const antes = bt[slot], deOnde = acao ? Object.keys(bt).find(i => i !== slot && bt[i] === acao) : null;
    window.__mapAvisoOnde = 'controle'; window.__mapAviso = deOnde != null ? t('movidoAcao', nomeA(acao), nomeB(deOnde), nomeB(slot)) : antes && antes !== acao && acao ? t('movidoBotao', nomeB(slot), nomeA(antes), nomeA(acao)) : '';
    for (let i = 0; i <= 16; i++) novo[i] = bt[i] && bt[i] !== acao ? bt[i] : '';
    novo[slot] = acao;
    window.__slotSel = +slot; window.imp.controleCfg({ botoes: novo });
  });
  // teclado: clique em Alterar e aperte a combinação nova
  on('[data-tecla]', el => { window.__tecla = window.__tecla === el.dataset.tecla ? null : el.dataset.tecla; window.__teclaErro = ''; window.imp.pausarAtalhos(!!window.__tecla); desenhar(true); });
  on('#teclas-padrao', () => window.imp.atalho('hud', null));
  on('[data-map-aba]', el => { window.__mapAba = el.dataset.mapAba; window.__mapAviso = ''; desenhar(true); });
  on('#orient-ajustar', () => { window.imp.controleCfg({ orientado: true }); irGuia('ajustes', E.vivo.controle ? 'sec-controle' : 'sec-atalhos'); });
  on('#orient-depois', () => window.imp.controleCfg({ orientado: true }));
  on('[data-quest]', el => el.dataset.quest === 'voltar' ? window.imp.voltar() : window.imp.marcar());
  on('#c-calibrar', () => { const gp = [...navigator.getGamepads()].find(p => p && p.connected); if (gp) window.imp.controleCfg({ zero: gp.axes.map(v => Math.abs(v) < 0.5 ? Math.round(v * 100) / 100 : 0) }); });
  on('#c-steam', () => window.imp.abrirSteam());
  on('[data-pad]', el => window.imp.controleCfg({ padId: el.dataset.pad }));
  on('[data-estilo]', el => window.imp.controleCfg({ estilo: el.dataset.estilo }));
  on('#c-ativo', () => window.imp.controleCfg({ ativo: !(E.cfg.controle && E.cfg.controle.ativo !== false) }));
  on('[data-pos]', el => window.imp.posicao(el.dataset.pos));
  on('#sr-ativo', () => window.imp.speedrun({ ativo: !(E.cfg.speedrun && E.cfg.speedrun.ativo) }));
  on('#sr-apagar', () => { if (confirm(t('srConfApagar'))) window.imp.speedrun({ apagarRef: true }); });
  on('#sr-encerrar', () => { if (confirm(t('srConfEncerrar'))) window.imp.speedrun({ encerrar: true }); });
  on('#atualizar', () => window.imp.atualizar());
  on('#auto-atual', () => window.imp.atualizarSozinho(!E.cfg.atualizarSozinho));
  on('#zerar',() => { if (confirm(t('zerarConf'))) window.imp.zerar(); });
  ligarBackup();
  on('#nv-ativo', () => window.imp.nuvem(!(E.cfg.nuvem || {}).ativo));
  { const g = document.querySelector('#sec-nuvem .nv-guia'); if (g) g.ontoggle = () => { window.__nvAberto = g.open; }; }
  const op = $('#h-op'); if (op) op.onchange = () => window.imp.hud({ opacidade: +op.value });
}



// botão Atualizar do app: travado sem versão nova; aceso (vermelho) quando o GitHub tem versão nova
let chaveApp = '';
function desenharAtualizacao() {
  const a = E.appAtual || { estado: 'nada', atual: '' };
  const k = JSON.stringify([a, window.L]);
  if (k === chaveApp) return;
  chaveApp = k;
  const pode = a.estado === 'disponivel';
  const msg = a.estado === 'disponivel' ? t('appDisp', a.versao) : a.estado === 'verificando' ? t('appVerif') : a.estado === 'baixando' ? t('appBaixando', a.pct)
    : a.estado === 'instalando' ? t('appInst') : a.estado === 'erro' ? t('appErro') : a.estado === 'dev' ? t('appDev') : t('appSem');
  const ocupado = ['verificando', 'baixando', 'instalando'].includes(a.estado);
  $('#app-atual').innerHTML = `<div class="app-linha"><button class="btn ${pode ? 'prim' : ''}" id="btn-app" ${pode ? '' : 'disabled'}>${t('appBtn')}</button>
    <button class="btn app-ref ${a.estado === 'verificando' ? 'girando' : ''}" id="btn-app-ref" title="${esc(t('appRef'))}" aria-label="${esc(t('appRef'))}" ${ocupado ? 'disabled' : ''}><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg></button></div>
    <small class="${pode ? 'tem' : ''}">${esc(msg)}</small><small>${esc(t('appVersao', a.atual || ''))}</small>`;
  $('#btn-app').onclick = () => window.imp.atualizarApp();
  $('#btn-app-ref').onclick = () => window.imp.procurarAtualizacaoApp();
  const av = $('#aviso-app');
  av.hidden = !pode;
  if (pode) av.innerHTML = `<span class="los"></span>${esc(t('appAviso', a.versao))}`;
}

// ---------------- speedrun ----------------
function tabelaSR() {
  const s = E.cfg.speedrun || {};
  if (!s.ativo) return '';
  const ref = s.ref, parc = E.parciais || {}, u = E.ultimaCorrida;
  const linhas = E.atos.map(a => {
    const tmp = parc[a.id], r = ref ? ref.atos[a.id] : null;
    const cls = tmp != null && r != null ? (tmp <= r ? 'sr-verde' : 'sr-vermelho') : '';
    return `<div class="sr-l"><span>${esc(rotA(a))}</span><b>${tmp != null ? tempo(tmp) : '—'}</b><span class="en">${r != null ? tempo(r) : '—'}</span><b class="${cls}">${tmp != null && r != null ? difSR(tmp - r) : ''}</b></div>`;
  }).join('');
  const fim = u ? `<div class="sr-fim ${u.recorde ? 'sr-verde' : ''}">${t('srUltima')}: <b>${tempo(u.total)}</b>${u.recorde ? ' · ' + t('srRecorde') : u.refAntes ? ' · ' + difSR(u.total - u.refAntes) : ''}</div>` : '';
  return `<div class="cartao sr-tab"><div class="rot">${t('srParciais')}</div>
    <div class="sr-l sr-cab"><span>${t('srAto')}</span><span>${t('srTempo')}</span><span>${t('srRef')}</span><span>${t('srDif')}</span></div>${linhas}${fim}</div>`;
}
// Modo nuvem: jogar pelo GeForce Now, Boosteroid ou Shadow (o painel pode ficar no segundo monitor)
function secaoNuvem() {
  const on = !!(E.cfg.nuvem || {}).ativo;
  return `<div class="secao cartao" id="sec-nuvem"><h2>${t('nvTit')} <span class="nv-teste">${t('nvTag')}</span></h2><p class="desc">${t('nvSub')}</p>
    <p class="nv-aviso"><b>!</b>${t('nvAviso')}</p>
    <div class="campo"><div>${t('nvUsar')}<div class="desc">${t('nvDica')}</div></div><button class="chave ${on ? 'on' : ''}" id="nv-ativo" aria-pressed="${on}"></button></div>
    ${on ? `<p class="desc">${t('nvComo', esc((E.cfg.atalhos || {}).marcar || 'Ctrl+F7'))}</p>` : ''}
    <details class="nv-guia" ${window.__nvAberto ? 'open' : ''}><summary>${t('nvGuiaTit')}</summary>
      ${t('nvGuia').map(([tit, itens]) => `<div class="nv-g"><b>${tit}</b><ol>${itens.map(i => `<li>${i}</li>`).join('')}</ol></div>`).join('')}
    </details></div>`;
}
// backup: salvar as informações do usuário numa pasta e carregar de volta
let msgBackup = null;
function secaoBackup() {
  const m = msgBackup;
  return `<div class="secao cartao" id="sec-backup"><h2>${t('bkTit')}</h2><p class="desc">${t('bkSub')}</p>
    <div class="campo"><div>${t('bkSalvar')}<div class="desc">${t('bkSalvarDica')}</div></div><button class="btn prim" id="bk-salvar">${t('bkSalvarBtn')}</button></div>
    <div class="campo"><div>${t('bkCarregar')}<div class="desc">${t('bkCarregarDica')}</div></div><button class="btn" id="bk-carregar">${t('bkCarregarBtn')}</button></div>
    ${m ? `<p class="desc ${m.erro ? 'erro' : ''}" style="margin-top:8px">${esc(m.texto)}</p>` : ''}</div>`;
}
async function fazerBackup(acao) {
  if (acao === 'carregar' && !confirm(t('bkConf'))) return;
  const r = await window.imp.backup(acao);
  if (!r || r.cancelado) return;
  msgBackup = r.erro ? { erro: true, texto: r.erro === 'nao-e-backup' ? t('bkNaoE') : t('bkErro', r.erro) } : { texto: acao === 'salvar' ? t('bkSalvo', r.pasta) : t('bkCarregado') };
  const s = document.querySelector('#sec-backup'); if (s) { s.outerHTML = secaoBackup(); ligarBackup(); }
}
function ligarBackup() {
  const a = document.querySelector('#bk-salvar'), b = document.querySelector('#bk-carregar');
  if (a) a.onclick = () => fazerBackup('salvar');
  if (b) b.onclick = () => fazerBackup('carregar');
}
function secaoSR() {
  const s = E.cfg.speedrun || {};
  return `<div class="secao cartao" id="sec-speedrun"><h2>${t('srTit')}</h2>
    <div class="campo"><div>${t('srUsar')}<div class="desc">${t('srDica')}</div></div><button class="chave ${s.ativo ? 'on' : ''}" id="sr-ativo"></button></div>
    <div class="campo"><div>${t('srRef')}<div class="desc">${s.ref ? tempo(s.ref.total) : t('srSemRef')}</div></div><button class="btn" id="sr-apagar" ${s.ref ? '' : 'disabled'}>${t('srApagar')}</button></div>
    <div class="campo"><div>${t('srEncerrar')}<div class="desc">${t('srEncerrarDica')}</div></div><button class="btn" id="sr-encerrar" ${E.campanha.inicio ? '' : 'disabled'}>${t('srEncerrar')}</button></div></div>`;
}

// ---------------- identidade: selo e "Sobre" ----------------
// Escudo com o losango do canal: marca de que o visual é do Mano Imp e de que a versão é a oficial.
const ESCUDO = '<svg viewBox="0 0 24 28" class="escudo"><path d="M12 1 22 5v8c0 7-4.6 11.6-10 14C6.6 24.6 2 20 2 13V5z" fill="none" stroke="#FF0037" stroke-width="2"/><path d="M12 9l4 4-4 4-4-4z" fill="#FF0037"/></svg>';
let chaveSelo = '';
function desenharSelo() {
  const k = JSON.stringify([E.origem, window.L]); if (k === chaveSelo) return; chaveSelo = k;
  const o = E.origem || {};
  $('#selo-id').innerHTML = `${ESCUDO}<div><b>DROP<i>QUEST</i> © MANO IMP</b><small>${t('seloTxt')}</small></div>`;
  $('#selo-id').classList.toggle('nao-oficial', o.oficial === false);
}
// mapeamento por jogo: escolher o jogo que vai configurar e se o app troca sozinho pelo jogo aberto
// tradução dos itens (nomes das bases e linhas de modificador): baixa de novo os textos em PT-BR e EN-US
let tradEst = null;
if (window.imp.aoTraducao) window.imp.aoTraducao(d => { tradEst = d; if (!d.rodando && window.imp.traducaoInfo) window.imp.traducaoInfo().then(i => { tradInfo = i; }).catch(() => {}); if (!d.rodando && d.fim && window.carregarItensPt) window.carregarItensPt(); const s = document.querySelector('#sec-traducao'); if (s) s.outerHTML = secaoTraducao(); });
let tradInfo = null;
if (window.imp.traducaoInfo) window.imp.traducaoInfo().then(i => { tradInfo = i; const s = document.querySelector('#sec-traducao'); if (s) s.outerHTML = secaoTraducao(); }).catch(() => {});
function secaoTraducao() {
  // regra: a tradução vem do banco de dados do POE2WAY (textos oficiais do jogo); o app não lê os arquivos do jogo
  // (Termos de Uso da GGG). O botão "Atualizar tradução" baixa de novo só quando o site mudou.
  const d = tradEst, I = tradInfo || {};
  const msg = !d ? t('tradDica') : d.rodando ? t('tradBaixando', d.feito, d.total) : d.erro ? t('tradErro', d.erro)
    : d.emDia ? (d.fim && d.fim.origem === 'jogo' ? t('tradEmDiaJogo') : t('tradEmDia', d.fim.versao)) : d.fim ? t('tradPronta', d.fim.bases, d.fim.linhas) : t('tradDica');
  const ultima = (d && d.fim && d.fim.data) || I.data || '', versao = (d && d.fim && d.fim.versao) || I.versao || '';
  const origem = (d && d.fim && d.fim.origem) || I.origem || '', dias = ultima ? Math.floor((Date.now() - Date.parse(ultima)) / 86400e3) : null;
  const mudou = !!I.mudou && !(d && d.fim && !d.rodando);
  const info = `<div class="trad-info ${mudou ? 'velha' : ''}"><span>${ultima ? t('tradUltima', new Date(ultima).toLocaleDateString(window.L === 'en' ? 'en-US' : 'pt-BR'), dias) : t('tradNunca')}${origem ? ' · ' + t(origem === 'jogo' ? 'tradOrigemJogo' : 'tradOrigemSite') : ''}${versao && origem === 'jogo' ? ' · ' + esc(versao) : versao ? ' · ' + t('tradVersao', versao) : ''}</span><b>${mudou ? t('tradMudou') : t('tradRegra')}</b></div>`;
  const rodando = d && d.rodando;
  return `<div class="secao cartao" id="sec-traducao"><h2>${t('tradTit')}</h2><p class="desc">${t('tradSub')}</p>
    ${info}<div class="linha-btn"><button class="btn ${rodando ? '' : 'prim'}" data-trad="pt" ${rodando ? 'disabled' : ''}>${rodando ? '◌ ' : '⟳ '}${t('tradPt')}</button></div>
    <p class="desc ${d && d.erro ? 'erro' : ''}" style="margin-top:8px">${esc(msg)}</p>
    <p class="trad-credito">${t('tradCredito')} <a href="https://www.poe2way.com/db/pt-BR" target="_blank">POE2WAY</a></p></div>`;
}
function secaoMapeamento() {
  const m = E.cfg.mapeamento || { modo: 'auto', jogo: 'poe2' }, ativo = E.cfg.perfilAtivo || 'poe2', frente = E.vivo.jogoFrente;
  const jogos = [['poe2', 'Path of Exile 2', '../../assets/jogos/poe2.png'], ['d4', 'Diablo IV', '../../assets/jogos/d4.png']];
  return `<div class="secao cartao" id="sec-mapeamento"><h2>${t('mapTit')}</h2><p class="desc">${t('mapDica')}</p>
    <div class="campo"><div>${t('mapJogo')}<div class="desc">${t('mapJogoDica')}</div></div>
      <div class="map-jogos">${jogos.map(([id, n, ic]) => `<button class="map-jogo ${ativo === id ? 'on' : ''}" data-map-jogo="${id}"><img src="${ic}" alt="">${n}${frente === id ? `<em>${t('mapAberto')}</em>` : ''}</button>`).join('')}</div></div>
    <div class="campo"><div>${t('mapModo')}<div class="desc">${m.modo === 'manual' ? t('mapManualDica') : t('mapAutoDica')}</div></div>
      <div class="map-modo">${['auto', 'manual'].map(k => `<button class="${m.modo === k ? 'on' : ''}" data-map-modo="${k}">${t(k === 'auto' ? 'mapAuto' : 'mapManual')}</button>`).join('')}</div></div>
    <p class="desc map-st">${t('mapEmUso', ativo === 'd4' ? 'Diablo IV' : 'Path of Exile 2')}</p>
    ${ativo === 'poe2' ? `<div class="campo map-poe2"><div><span class="map-tag">Path of Exile 2</span>${t('mapClique')}<div class="desc">${t('mapCliqueDica')}</div></div><button class="chave ${E.cfg.hud.marcarClique !== false ? 'on' : ''}" id="map-clique" aria-pressed="${E.cfg.hud.marcarClique !== false}"></button></div>` : ''}</div>`;
}
function secaoSobre() {
  const o = E.origem || {};
  const status = o.oficial === true ? `<span class="oficial">${ESCUDO} ${t('oficialSim')}</span>`
    : o.oficial === false ? `<span class="nao">${t('oficialNao')} <b>github.com/manoimp/DropQuest</b></span>` : `<span>${t('oficialDev')}</span>`;
  return `<div class="secao cartao" id="sec-sobre"><h2>${t('sobreTit')}</h2>
    <p class="sobre">${t('sobreTxt')}</p>
    <div class="campo"><div>${status}<div class="desc">${t('repoOficial')}: github.com/manoimp/DropQuest · © 2026 Mano Imp</div></div>
      <button class="btn leve" data-link="https://github.com/manoimp/DropQuest">GitHub</button></div></div>`;
}

// ---------------- Me pague um Café (Apoie o Projeto) e as redes sociais do rodapé ----------------
const REDES = [
  { id: 'youtube', nome: 'YouTube', url: 'https://www.youtube.com/@manoimp', cor: '#FF0033', svg: '<path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15V9l5.8 3z"/>' },
  { id: 'twitch', nome: 'Twitch', url: 'https://www.twitch.tv/mano_imp', cor: '#9146FF', svg: '<path d="M4.3 1 2 5v15h5v3h3l3-3h4l5-5V1zm15.7 13-3 3h-5l-3 3v-3H5V3h15zM16 6.5h-2v6h2zm-5 0H9v6h2z"/>' },
  { id: 'kick', nome: 'Kick', url: 'https://kick.com/mano_imp', cor: '#53FC18', svg: '<path d="M3 2h6v6h2V5h2V2h8v7h-2v2h-2v2h2v2h2v7h-8v-3h-2v-3H9v6H3z"/>' },
  { id: 'instagram', nome: 'Instagram', url: 'https://www.instagram.com/manoimp', cor: '#E1306C', svg: '<path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM12 1c-3 0-3.4 0-4.6.1C3.2 1.3 1.3 3.2 1.1 7.4 1 8.6 1 9 1 12s0 3.4.1 4.6c.2 4.2 2.1 6.1 6.3 6.3 1.2.1 1.6.1 4.6.1s3.4 0 4.6-.1c4.2-.2 6.1-2.1 6.3-6.3.1-1.2.1-1.6.1-4.6s0-3.4-.1-4.6c-.2-4.2-2.1-6.1-6.3-6.3C15.4 1 15 1 12 1zm0 2c2.9 0 3.3 0 4.5.1 3 .1 4.3 1.5 4.4 4.4.1 1.2.1 1.5.1 4.5s0 3.3-.1 4.5c-.1 2.9-1.5 4.3-4.4 4.4-1.2.1-1.5.1-4.5.1s-3.3 0-4.5-.1c-3-.1-4.3-1.5-4.4-4.4C3 15.3 3 15 3 12s0-3.3.1-4.5C3.2 4.6 4.6 3.2 7.5 3.1 8.7 3 9.1 3 12 3z"/>' },
  { id: 'tiktok', nome: 'TikTok', url: 'https://www.tiktok.com/@manoimp', cor: '#25F4EE', svg: '<path d="M16.6 1h-3.7v14.6a3.1 3.1 0 1 1-3.1-3.1c.3 0 .6 0 .9.1V8.8a6.9 6.9 0 1 0 5.9 6.8V8.2a8.4 8.4 0 0 0 4.9 1.6V6.1a4.9 4.9 0 0 1-4.9-5.1z"/>' },
  { id: 'x', nome: 'X', url: 'https://x.com/manoimp', cor: '#F2F2F2', svg: '<path d="M17.8 2h3.4l-7.4 8.5L22.5 22h-6.8l-5.3-7-6.1 7H.9l7.9-9.1L.5 2h7l4.8 6.4zm-1.2 18h1.9L6.5 3.9h-2z"/>' }
];
const icoRede = (r, cls) => `<svg viewBox="0 0 24 24" class="${cls}" fill="currentColor" aria-hidden="true">${r.svg}</svg>`;
let chaveRedes = '';
function desenharRedes() {
  if (chaveRedes === window.L) return; chaveRedes = window.L;
  $('#redes').innerHTML = `<span>${t('redes')}</span>` + REDES.map(r => `<button class="rede" data-link="${r.url}" title="${r.nome}" aria-label="${r.nome}" style="--rc:${r.cor}">${icoRede(r, 'ri')}</button>`).join('');
  $('#redes').querySelectorAll('[data-link]').forEach(b => b.onclick = () => window.imp.abrirLink(b.dataset.link));
}
// outras formas de doar (pedido do Mano Imp, 10/12/2026): gorjeta pelo StreamLabs e PayPal pelo e-mail
const APOIO = { streamlabs: 'https://streamlabs.com/mano_imp1/tip', paypal: 'maikonsarroche@gmail.com',
  // membro do canal no YouTube: plano base (Membro Nível 1), conferido na página de membros em 11/12/2026
  membroUrl: 'https://www.youtube.com/@manoimp/join', membroValor: 'R$ 3,99' };
const ICO_DOAR = {
  streamlabs: '<svg class="ci" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.9c0 5.6-7.5 10-7.5 10z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  paypal: '<svg class="ci" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m3.5 6.5 8.5 6 8.5-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'
};
function telaApoio() {
  const yt = REDES[0], tw = REDES[1];
  return `<div class="tela-apoio"><h1>☕ ${t('apoioTit')}</h1><p class="sub">${t('apoioIntro')}</p>
    <div class="apoio-retorno"><span class="los"></span><div><b>${t('apoioRetTit')}</b><p>${t('apoioRetTxt')}</p></div></div>
    <div class="apoio-grade">
      <div class="cartao apoio-pix"><div class="rot">${t('apoioPixTit')}</div>
        <div class="qr-moldura"><img src="../../assets/apoio-pix.png" alt="QR Code Pix"></div>
        <div class="apoio-cam"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 18h4"/></svg><p>${t('apoioPixTxt')}</p></div>
        <div class="apoio-valeu">${t('apoioPixObrig')}</div></div>
      <div class="cartao apoio-outra"><div class="rot">${t('apoioOutraTit')}</div>
        <p>${t('apoioOutraTxt')}</p>
        <div class="apoio-canais">
          <button class="canal" data-link="${yt.url}" style="--rc:${yt.cor}">${icoRede(yt, 'ci')}<span><b>YouTube</b><small>${t('apoioYt')}</small></span></button>
          <button class="canal" data-link="${tw.url}" style="--rc:${tw.cor}">${icoRede(tw, 'ci')}<span><b>Twitch</b><small>${t('apoioTw')}</small></span></button>
        </div>
        <div class="apoio-membro" style="--rc:${yt.cor}">${icoRede(yt, 'ci')}
          <div class="am-txt"><p>${t('apoioMembroTxt')}</p><div class="am-valor"><b>${APOIO.membroValor}</b><span>${t('apoioMembroMes')}</span></div></div>
          <button class="btn am-btn" data-link="${APOIO.membroUrl}">${t('apoioMembroBt')}<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
        </div>
        <div class="rot apoio-doar-tit">${t('apoioDoarTit')}</div>
        <p>${t('apoioDoarTxt')}</p>
        <div class="apoio-canais">
          <button class="canal" data-link="${APOIO.streamlabs}" style="--rc:#31C3A2">${ICO_DOAR.streamlabs}<span><b>StreamLabs</b><small>${t('apoioSl')}</small></span></button>
          <button class="canal" data-copiar="${APOIO.paypal}" style="--rc:#0070E0">${ICO_DOAR.paypal}<span><b>PayPal</b><small id="apoio-pp">${window.__ppCopiado ? t('apoioPpCopiado') : APOIO.paypal}</small></span></button>
        </div>
        <p class="apoio-pp-dica">${t('apoioPpDica')}</p></div>
    </div>
    <div class="apoio-aviso"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 10.5v6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="7.4" r="1.2" fill="currentColor"/></svg><p>${t('apoioAviso')}</p></div></div>`;
}

// ---------------- jogos: Path of Exile 2 e Diablo IV ----------------
const JOGOS = [{ id: 'poe2', nome: 'Path of Exile 2', icone: '../../assets/jogos/poe2.png' }, { id: 'd4', nome: 'Diablo IV', icone: '../../assets/jogos/d4.png', breve: true }];
let chaveJogos = '';
function desenharJogos() {
  const atual = E.cfg.jogo || 'poe2', k = atual + window.L; if (k === chaveJogos) return; chaveJogos = k;
  document.querySelectorAll('.jogo-cab').forEach(c => c.classList.toggle('on', c.dataset.jogo === atual));
  const eb = $('#d4-breve'); if (eb) eb.textContent = t('emBreve');
  const ei = $('#d4-item'); if (ei) ei.textContent = t('emBreve') + '…';
  $('#jogo-nome').textContent = (JOGOS.find(g => g.id === atual) || JOGOS[0]).nome;
}
function telaEmBreve() {
  return `<section class="em-breve">
    <img class="eb-icone" src="../../assets/jogos/d4.png" alt="Diablo IV">
    <div class="rot"><span class="los"></span>${t('emBreveRot')}</div>
    <div class="eb-tit">${t('emBreveTit')} <b>${t('emBreveBloco')}</b></div>
    <div class="eb-traco"></div>
    <p class="eb-txt">${t('emBreveTxt')}</p>
    <button class="btn" data-jogo="poe2">${t('voltarPoe')}</button>
  </section>`;
}

// "estou viva" para o app: se a tela travar, ele percebe e recarrega só ela (sem precisar fechar o app)
setInterval(() => { try { window.imp.batida(); } catch {} }, 2000);
