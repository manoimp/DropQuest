// Identidade visual (nome DropQuest, marca e sÃ­mbolo de membros do Mano Imp, Ã­cone, paleta, telas e layouts)
// Â© 2026 Mano Imp. NÃ£o estÃ¡ coberta pela licenÃ§a MIT do cÃ³digo: ver IDENTIDADE-VISUAL.md.
// DropQuest (by Mano Imp): processo principal (janelas, bandeja, atalhos, log do jogo e estado).
const { app, BrowserWindow, Tray, Menu, globalShortcut, ipcMain, dialog, shell, nativeImage, screen } = require('electron');
const fs = require('fs');
const path = require('path');
const { LogWatcher, acharLog } = require('./logwatcher');
const { Campanha } = require('./campanha');
const { atualizar, lerDados } = require('./atualizador');
const { processarMapa, fecharTrabalhador } = require('./mapas');
const { pathToFileURL } = require('url');

// ---------- atualizaÃ§Ã£o do prÃ³prio app (versÃµes publicadas no GitHub) ----------
// O app confere o GitHub ao abrir e a cada 30 min. Com versÃ£o nova, avisa e libera o botÃ£o Atualizar;
// sem versÃ£o nova, o botÃ£o fica travado. SÃ³ funciona no app instalado (nÃ£o no modo de desenvolvimento).
const appAtual = { estado: app.isPackaged ? 'nada' : 'dev', versao: '', atual: app.getVersion(), pct: 0, erro: '' };
let updater = null;
// ---------- resgate: o app nÃ£o conseguiu abrir direito â†’ atualiza sozinho, sem depender do painel ----------
let resgate = false;
function modoResgate(motivo) {
  if (resgate || PRINT) return;
  resgate = true;
  console.error('[resgate] ' + motivo);
  appAtual.erro = String(motivo).slice(0, 160);
  if (!updater) return avisoResgate(false);
  // procura versÃ£o nova; se houver, baixa e instala sozinho (o evento update-available cuida do download)
  updater.checkForUpdates().then(r => { if (!r || !r.isUpdateAvailable) avisoResgate(false); }).catch(() => avisoResgate(false));
}
function avisoResgate(temVersao) {
  const en = cfg && cfg.idioma === 'en';
  if (temVersao) { if (tray) tray.displayBalloon({ title: 'DropQuest', content: en ? 'Something went wrong. Downloading the fixed versionâ€¦' : 'Algo deu errado. Baixando a versÃ£o corrigidaâ€¦' }); return; }
  dialog.showMessageBox({ type: 'warning', title: 'DropQuest', buttons: [en ? 'Open download page' : 'Abrir pÃ¡gina de download', en ? 'Close' : 'Fechar'], defaultId: 0,
    message: en ? 'DropQuest could not open correctly.' : 'O DropQuest nÃ£o conseguiu abrir direito.',
    detail: en ? 'Download the latest version on GitHub and install it over this one. Your settings are kept.' : 'Baixe a versÃ£o mais nova no GitHub e instale por cima desta. As suas configuraÃ§Ãµes ficam guardadas.' })
    .then(r => { if (r.response === 0) shell.openExternal('https://github.com/manoimp/DropQuest/releases/latest'); });
}
function iniciarAtualizador() {
  if (!app.isPackaged || PRINT) return;
  try { updater = require('electron-updater').autoUpdater; } catch { return; }
  updater.autoDownload = false;
  updater.autoInstallOnAppQuit = false;
  const muda = m => { Object.assign(appAtual, m); enviar(); };
  updater.on('checking-for-update', () => { if (appAtual.estado !== 'disponivel') muda({ estado: 'verificando' }); });
  updater.on('update-available', i => {
    muda({ estado: 'disponivel', versao: i.version, erro: '' });
    montarMenu();
    // no resgate a atualizaÃ§Ã£o vai sozinha: baixa e instala sem precisar do botÃ£o do painel
    if (resgate) { avisoResgate(true); muda({ estado: 'baixando', pct: 0 }); updater.downloadUpdate().catch(() => avisoResgate(false)); return; }
    if (tray) tray.displayBalloon({ title: 'DropQuest', content: (cfg.idioma === 'en' ? 'New version available: ' : 'AtualizaÃ§Ã£o disponÃ­vel: ') + 'v' + i.version });
  });
  updater.on('update-not-available', () => muda({ estado: 'nada', erro: '' }));
  updater.on('download-progress', p => muda({ estado: 'baixando', pct: Math.round(p.percent || 0) }));
  updater.autoInstallOnAppQuit = true; // se o app fechar com a versÃ£o jÃ¡ baixada, ela instala ao sair
  updater.on('update-downloaded', () => { muda({ estado: 'instalando' }); setTimeout(() => { app.saindo = true; updater.quitAndInstall(true, true); }, 800); });
  updater.on('error', e => muda({ estado: appAtual.estado === 'baixando' ? 'erro' : 'nada', erro: String(e && e.message || e).slice(0, 160) }));
  const conferir = () => updater.checkForUpdates().catch(() => {});
  setTimeout(conferir, 4000);
  setInterval(conferir, 30 * 60 * 1000);
}

const RAIZ = path.join(__dirname, '..');
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
const PRINT = process.env.MIP_PRINT || '';   // pasta para prints de conferÃªncia (teste)
// no modo de prints usa dados Ã  parte e nÃ£o esbarra no app que jÃ¡ estÃ¡ aberto
if (PRINT) { app.setPath('userData', path.join(PRINT, 'dados-teste')); app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion'); app.commandLine.appendSwitch('disable-renderer-backgrounding'); }
else if (process.env.MIP_MAPAS) app.setPath('userData', path.join(process.env.MIP_MAPAS, 'dados-teste'));
else {
  // o app se chamava "Mano Imp PoE2": a pasta de dados continua a mesma (config, progresso e mapas)
  app.setPath('userData', path.join(app.getPath('appData'), 'Mano Imp PoE2'));
  if (!app.requestSingleInstanceLock()) app.quit();
}

// ---------- configuraÃ§Ã£o guardada ----------
const ARQ_CFG = () => path.join(app.getPath('userData'), 'config.json');
const PASTA_BUILDS = () => path.join(app.getPath('userData'), 'builds');
const PADRAO = {
  logPath: '', idioma: 'pt', jogo: 'poe2', atualizarSozinho: true, controle: { ativo: true, estilo: 'auto' }, speedrun: { ativo: false, ref: null }, hud: { visivel: true, travado: false, opacidade: 0.92, x: null, y: null, manual: false, soJogo: true, posicao: 'esquerda', modo: 'campanha', mapa: false },
  buildAtiva: '', progresso: {}, atalhos: {
    hud: 'Ctrl+F1', painel: 'Ctrl+F2', avancar: 'Ctrl+F3', voltar: 'Ctrl+Shift+F3', modo: 'Ctrl+F4', layout: 'Ctrl+F5', posicao: 'Ctrl+F6'
  }
};
let cfg = PADRAO;
function lerCfg() {
  try { const c = JSON.parse(fs.readFileSync(ARQ_CFG(), 'utf8')); cfg = { ...PADRAO, ...c, hud: { ...PADRAO.hud, ...c.hud }, atalhos: { ...PADRAO.atalhos, ...c.atalhos }, controle: { ...PADRAO.controle, ...c.controle }, speedrun: { ...PADRAO.speedrun, ...c.speedrun } }; }
  catch { cfg = JSON.parse(JSON.stringify(PADRAO)); }
}
let tSalvar = null;
function salvarCfg() {
  clearTimeout(tSalvar);
  tSalvar = setTimeout(() => {
    cfg.progresso = campanha.progresso();
    fs.mkdirSync(path.dirname(ARQ_CFG()), { recursive: true });
    fs.writeFileSync(ARQ_CFG(), JSON.stringify(cfg, null, 2));
  }, 300);
}

// ---------- dados ----------
// dados do jogo: os baixados pelo botÃ£o Atualizar (pasta do usuÃ¡rio) ou, se nÃ£o houver, os que vÃªm com o app
const PASTA_DADOS = () => path.join(app.getPath('userData'), 'dados');
let dados = null, dadosVer = 1, buildsCache = [], campanha;
function carregarDados() {
  const baixados = lerDados(PASTA_DADOS());
  const embutida = JSON.parse(fs.readFileSync(path.join(RAIZ, 'data', 'campanha.json'), 'utf8'));
  dados = baixados || { campanha: embutida, areas: {}, chefes: {}, meta: null };
  if (!dados.campanha.cidades || !dados.campanha.cidades.length) dados.campanha.cidades = embutida.cidades;
  dados.porId = {};
  for (const [nome, a] of Object.entries(dados.areas)) dados.porId[a.id] = nome;
  buildsCache = lerBuilds(); dadosVer++;
}
const atual = { rodando: false, etapa: '', feito: 0, total: 0, nome: '', erro: '' };
async function rodarAtualizacao(poe2db) {
  if (atual.rodando) return;
  Object.assign(atual, { rodando: true, etapa: 'poe2way', feito: 0, total: 1, nome: '', erro: '' });
  enviar();
  try {
    await atualizar({ pasta: PASTA_DADOS(), poe2db, anterior: { ...dados, cidades: dados.campanha.cidades }, aviso: a => { Object.assign(atual, a); enviar(); }, processarMapa });
    fecharTrabalhador();
    const prog = campanha.progresso();
    carregarDados();
    campanha = new Campanha(dados.campanha, prog);
    salvarCfg();
  } catch (e) { atual.erro = String(e.message || e); }
  atual.rodando = false; atual.etapa = atual.erro ? 'erro' : 'pronto';
  enviar();
}
function lerBuilds() {
  const lista = [];
  for (const pasta of [path.join(RAIZ, 'data', 'builds'), PASTA_BUILDS()]) {
    if (!fs.existsSync(pasta)) continue;
    for (const f of fs.readdirSync(pasta).filter(f => f.endsWith('.json'))) {
      try { const b = JSON.parse(fs.readFileSync(path.join(pasta, f), 'utf8')); b._arquivo = path.join(pasta, f); lista.push(b); }
      catch (e) { lista.push({ id: f, nome: f, erro: 'Arquivo com erro: ' + e.message, fases: [] }); }
    }
  }
  return lista;
}

// ---------- speedrun ----------
// A corrida atual fica sÃ³ atÃ© o fim da campanha. No fim, se for o melhor tempo (ou o primeiro), os tempos de cada ato
// viram a referÃªncia; depois a corrida Ã© apagada. A referÃªncia Ã© a Ãºnica coisa guardada e tem botÃ£o para apagar.
let ultimaCorrida = null; // sÃ³ na memÃ³ria: some ao fechar o app
function fimDaCampanha(hora, completa = true) {
  const parc = campanha.parciais(hora), total = hora - campanha.inicio;
  const ref = cfg.speedrun.ref;
  const recorde = completa && (!ref || total < ref.total);
  ultimaCorrida = completa ? { total, parciais: parc, recorde, refAntes: ref ? ref.total : null } : null;
  if (cfg.speedrun.ativo && recorde) cfg.speedrun.ref = { total, atos: parc };
  campanha.zerar(); salvarCfg(); enviar();
}

// ---------- estado ao vivo ----------
const vivo = { marcos: [], marcosNovos: 0, foco: 'outro', jogoFrente: null, jogo: false, controle: null, lendo: false, caminho: '', area: '', nivelArea: null, areaId: '', personagem: '', classe: '', nivel: null };
const log = new LogWatcher();
log.on('status', s => { vivo.lendo = s.lendo; vivo.caminho = s.caminho; enviar(); });
log.on('inicial', u => {
  if (u.area) vivo.area = u.area.nome;
  if (u.gerada) { vivo.nivelArea = u.gerada.nivelArea; vivo.areaId = u.gerada.id; }
  if (u.nivel) { vivo.personagem = u.nivel.personagem; vivo.classe = u.nivel.classe; vivo.nivel = u.nivel.nivel; }
  enviar();
});
log.on('evento', e => {
  if (e.tipo === 'gerada' && dados.porId[e.id] && campanha.entrou(dados.porId[e.id], e.hora)) salvarCfg();
  if (e.tipo === 'area') { vivo.area = e.nome; const r = campanha.entrou(e.nome, e.hora); if (r === 'fim') fimDaCampanha(e.hora); else if (r) salvarCfg(); }
  else if (e.tipo === 'gerada') { vivo.nivelArea = e.nivelArea; vivo.areaId = e.id; }
  else if (e.tipo === 'nivel') { vivo.personagem = e.personagem; vivo.classe = e.classe; vivo.nivel = e.nivel; }
  enviar();
});

// selo de versÃ£o oficial: o app instalado guarda de onde vÃªm as atualizaÃ§Ãµes (app-update.yml)
// repositÃ³rio oficial (renomeado de guia-poe2-mano-imp para DropQuest; os dois nomes valem)
const REPO_OFICIAL = 'manoimp/DropQuest';
const REPOS_OFICIAIS = ['manoimp/dropquest', 'manoimp/guia-poe2-mano-imp'];
function origemApp() {
  if (!app.isPackaged) return { oficial: null, repo: REPO_OFICIAL };
  try {
    const y = fs.readFileSync(path.join(process.resourcesPath, 'app-update.yml'), 'utf8');
    const campo = k => ((y.split(String.fromCharCode(10)).find(l => l.startsWith(k + ':')) || '').slice(k.length + 1).trim());
    const dono = campo('owner'), repo = campo('repo');
    return { oficial: REPOS_OFICIAIS.includes(`${dono}/${repo}`.toLowerCase()), repo: `${dono}/${repo}` };
  } catch { return { oficial: false, repo: '' }; }
}
const ORIGEM = { v: null };
function estadoCompleto() {
  return {
    vivo, cfg: { jogo: cfg.jogo, idioma: cfg.idioma, logPath: cfg.logPath, hud: cfg.hud, buildAtiva: cfg.buildAtiva, atalhos: cfg.atalhos, atualizarSozinho: cfg.atualizarSozinho, controle: cfg.controle, speedrun: cfg.speedrun },
    parciais: campanha.parciais(), ultimaCorrida,
    campanha: campanha.estado(), atualizacao: atual, appAtual, intro, origem: ORIGEM.v || (ORIGEM.v = origemApp()), dadosVer, agora: Date.now()
  };
}
// a parte grande (atos, Ã¡reas, chefes, builds) sÃ³ vai para as telas quando muda
function pacoteDados() {
  const c = dados.campanha;
  return { ver: dadosVer, atos: c.atos, versao: c.versao, fonte: c.fonte, fonteEn: c.fonte_en, areas: dados.areas, chefes: dados.chefes, pastaDadosUrl: pathToFileURL(PASTA_DADOS()).href, meta: dados.meta, builds: buildsCache, pastaBuilds: PASTA_BUILDS() };
}
// quest importante concluída (passiva, espírito, resistência, vida, mana): vira um sinal no HUD e no menu
const PREMIO_IMPORTANTE = /passiva|passive skill point|esp[ií]rito|spirit|resist|vida m[aá]xima|maximum life|mana m[aá]xima|maximum mana/i;
let feitosAntes = null;
function checarMarcos() {
  if (!campanha) return;
  const agora = new Set(campanha.feitos);
  if (feitosAntes && agora.size > feitosAntes.size) {
    for (const k of agora) {
      if (feitosAntes.has(k)) continue;
      const [id, j] = k.split(':'); const a = dados.campanha.atos.find(x => x.id === id); const p = a && a.passos[+j];
      if (p && PREMIO_IMPORTANTE.test((p.premio || '') + ' ' + (p.premio_en || ''))) {
        vivo.marcos.unshift({ pt: p.pt, en: p.en, premio: p.premio, premio_en: p.premio_en, hora: Date.now() });
        vivo.marcos = vivo.marcos.slice(0, 12); vivo.marcosNovos++;
      }
    }
  }
  feitosAntes = agora;
}
function enviar() {
  checarMarcos();
  const e = estadoCompleto();
  for (const w of [painel, hud, mapaCentro, introJan]) if (w && !w.isDestroyed()) w.webContents.send('estado', e);
}

// ---------- janelas ----------
let painel = null, hud = null, tray = null;
const COR = { fundo: '#0B0807', simbolo: '#BDB6B0' };

function criarPainel() {
  if (painel && !painel.isDestroyed()) { painel.show(); painel.focus(); return; }
  painel = new BrowserWindow({
    width: 1180, height: 760, minWidth: 900, minHeight: 600, show: false, backgroundColor: COR.fundo,
    title: 'DropQuest', icon: path.join(RAIZ, 'assets', 'icone.png'),
    titleBarStyle: 'hidden', titleBarOverlay: { color: COR.fundo, symbolColor: COR.simbolo, height: 38 },
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  // MIP_QUEBRAR=1 (sÃ³ teste): o painel quebra de propÃ³sito para conferir o resgate
  painel.loadFile(path.join(__dirname, 'renderer', 'painel.html'), process.env.MIP_QUEBRAR ? { search: 'quebrar' } : undefined);
  // o painel nÃ£o abre sozinho: sÃ³ pela bandeja ou Ctrl+F2 (ou se o log do jogo nÃ£o for achado)
  painel.on('focus', () => { const b = lerBuilds(); if (JSON.stringify(b) !== JSON.stringify(buildsCache)) { buildsCache = b; dadosVer++; enviar(); } });
  painel.webContents.on('render-process-gone', (_, d) => !app.saindo && d.reason !== 'killed' && modoResgate('tela do painel caiu: ' + d.reason));
  painel.webContents.on('did-fail-load', (_, c, desc) => modoResgate('painel nÃ£o carregou: ' + desc));
  painel.on('close', e => { if (!app.saindo) { e.preventDefault(); esconderSobreJogo(); } });
}

// ---------- HUD: trÃªs posiÃ§Ãµes (esquerda, meio, direita) ----------
// esquerda e direita ficam longe do minimapa e das missÃµes do jogo; no meio, uma faixa embaixo
// e o mapa grande no centro (janela prÃ³pria, transparente, que o mouse atravessa)
const LARG = { esquerda: 360, direita: 300 };
let mapaCentro = null, introJan = null, movendoPorCodigo = false;
// ---------- tela de introduÃ§Ã£o: barra de leitura do log que termina com o check ----------
const intro = { pct: 0, etapa: 'inicio', ok: false, erro: false, personagem: '', nivel: null };
function criarIntro() {
  introJan = new BrowserWindow({ width: 760, height: 430, frame: false, resizable: false, show: false, center: true, skipTaskbar: false,
    backgroundColor: '#0B0807', title: 'DropQuest', icon: path.join(RAIZ, 'assets', 'icone.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false } });
  introJan.loadFile(path.join(__dirname, 'renderer', 'intro.html'));
  introJan.once('ready-to-show', () => introJan.show());
  introJan.on('closed', () => { introJan = null; });
}
function passoIntro(m) { Object.assign(intro, m); enviar(); }
async function rodarIntro() {
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const t0 = Date.now();
  passoIntro({ etapa: 'log', pct: 12 }); await espera(500);
  passoIntro({ pct: 38 }); await espera(450);
  if (vivo.lendo) passoIntro({ etapa: 'personagem', pct: 64, personagem: vivo.personagem, nivel: vivo.nivel });
  else passoIntro({ etapa: 'semlog', pct: 100, erro: true });
  await espera(450);
  if (!intro.erro) { passoIntro({ etapa: 'dados', pct: 86 }); await espera(450); passoIntro({ etapa: 'pronto', pct: 100, ok: true }); }
  await espera(Math.max(900, 2800 - (Date.now() - t0)));
  if (introJan) { introJan.webContents.send('sair'); await espera(420); if (introJan) introJan.close(); }
  // aberto pelo Ã­cone: o painel aparece depois da introduÃ§Ã£o; fechar o painel manda o app para a bandeja
  criarPainel();
  if (intro.erro) painel.webContents.executeJavaScript("window.irGuia && window.irGuia('ajustes')");
}
const ORDEM_POS = ['esquerda', 'meio', 'direita'];
function acaoControle(a) {
  if (cfg.controle.ativo === false) return;
  if (a === 'avancar') campanha.avancar();
  else if (a === 'voltar') campanha.voltar();
  else if (a === 'mapa') { cfg.hud.mapa = !cfg.hud.mapa; atualizarMapaCentro(); }
  else if (a === 'hud') return alternarHud();
  else if (a === 'modo') cfg.hud.modo = cfg.hud.modo === 'build' ? 'campanha' : 'build';
  else if (a === 'posProxima' || a === 'posAnterior') { const i = ORDEM_POS.indexOf(cfg.hud.posicao); return escolherPosicao(ORDEM_POS[(i + (a === 'posProxima' ? 1 : 2)) % 3]); }
  salvarCfg(); enviar();
}
function areaJogo() { return screen.getPrimaryDisplay().workArea; }
function larguraHud() { const a = areaJogo(); return cfg.hud.posicao === 'meio' ? Math.min(980, Math.round(a.width * 0.56)) : LARG[cfg.hud.posicao] || 360; }
function lugarHud(altura) {
  const a = areaJogo(), w = larguraHud(), p = cfg.hud.posicao;
  if (cfg.hud.manual && cfg.hud.x != null) return { x: cfg.hud.x, y: cfg.hud.y, w };
  // direita: logo abaixo das missÃµes do jogo, mas sem descer atÃ© o texto de Mana/EspÃ­rito (72% da altura)
  if (p === 'direita') return { x: a.x + a.width - w - 24, y: a.y + Math.max(Math.round(a.height * 0.30), Math.min(Math.round(a.height * 0.455), Math.round(a.height * 0.72) - altura)), w };
  if (p === 'meio') return { x: a.x + Math.round((a.width - w) / 2), y: a.y + a.height - Math.round(a.height * 0.14) - altura, w };
  return { x: a.x + 24, y: a.y + Math.round(a.height * 0.157), w };
}
function posicionarHud(altura) {
  if (!hud) return;
  const h = altura || hud.getSize()[1], l = lugarHud(h);
  movendoPorCodigo = true;
  hud.setBounds({ x: l.x, y: l.y, width: l.w, height: h });
  setTimeout(() => { movendoPorCodigo = false; }, 300);
  atualizarMapaCentro();
}
function criarHud() {
  const l = lugarHud(300);
  hud = new BrowserWindow({
    width: l.w, height: 300, x: l.x, y: l.y,
    frame: false, transparent: true, resizable: false, skipTaskbar: true, alwaysOnTop: true, focusable: false,
    hasShadow: false, show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, backgroundThrottling: false }
  });
  hud.setAlwaysOnTop(true, 'screen-saver');
  hud.setVisibleOnAllWorkspaces(true);
  hud.loadFile(path.join(__dirname, 'renderer', 'hud.html'));
  hud.once('ready-to-show', () => { aplicarVisibilidade(); aplicarTrava(); });
  // arrastar o HUD com a mÃ£o guarda o lugar; escolher uma posiÃ§Ã£o nos Ajustes volta para ela
  hud.on('moved', () => { if (movendoPorCodigo) return; const [x, y] = hud.getPosition(); Object.assign(cfg.hud, { x, y, manual: true }); salvarCfg(); });
}
function criarMapaCentro() {
  const a = areaJogo(), w = Math.round(a.height * 0.62), h = Math.round(w * 0.73);
  mapaCentro = new BrowserWindow({
    width: w, height: h, x: a.x + Math.round((a.width - w) / 2), y: a.y + Math.round((a.height - h) / 2) - Math.round(a.height * 0.03),
    frame: false, transparent: true, resizable: false, skipTaskbar: true, alwaysOnTop: true, focusable: false, hasShadow: false, show: false,
    // webSecurity desligado sÃ³ aqui: a janela lÃª os pixels do mapa local para tirar o fundo escuro
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, webSecurity: false }
  });
  mapaCentro.setAlwaysOnTop(true, 'screen-saver');
  mapaCentro.setIgnoreMouseEvents(true);
  mapaCentro.loadFile(path.join(__dirname, 'renderer', 'mapa-centro.html'));
}
// o HUD sÃ³ aparece com o Path of Exile 2 aberto (ou sempre, se o Imp desligar essa opÃ§Ã£o nos Ajustes)
function dentroDoJogo() { return vivo.foco === 'jogo' || (vivo.foco === 'app' && !!vivo.jogoFrente); }
function hudLiberado() { return cfg.hud.visivel && (cfg.hud.soJogo ? dentroDoJogo() && vivo.jogoFrente === 'poe2' : true); }
function aplicarVisibilidade() {
  if (hud && !hud.isDestroyed() && !PRINT) {
    const jogo = cfg.hud.soJogo ? dentroDoJogo() && vivo.jogoFrente === 'poe2' : true;
    if (!jogo) { if (hud.isVisible()) hud.hide(); }
    else {
      if (!hud.isVisible()) hud.showInactive();
      // escondido pelo atalho: fica transparente e o mouse atravessa (o controle ainda consegue mostrar de novo)
      hud.setOpacity(cfg.hud.visivel ? 1 : 0);
      hud.setIgnoreMouseEvents(!cfg.hud.visivel || !!cfg.hud.travado, { forward: true });
    }
  }
  atualizarMapaCentro();
}
const { execFile } = require('child_process');
const { janelaNaFrente, jogoDoExe } = require('./janela-jogo');
// ---------- dentro do jogo: quem estÃ¡ na frente? ----------
// 'jogo' = PoE2 ou Diablo IV na frente (casado pelo executÃ¡vel); 'app' = o prÃ³prio DropQuest; 'outro' = qualquer outro programa
let painelSobreJogo = false, abertoEm = 0;
function vigiarFoco() {
  let f = null; try { f = janelaNaFrente(); } catch {}
  if (!f) return;
  const g = jogoDoExe(f.exe);
  const foco = g ? 'jogo' : f.pid === process.pid ? 'app' : 'outro';
  const mudou = foco !== vivo.foco || (g && g !== vivo.jogoFrente);
  if (g) {
    vivo.jogoFrente = g;
    if (cfg.jogo !== g) { cfg.jogo = g; salvarCfg(); }   // casa o separador com o jogo aberto
  } else if (foco === 'outro') vivo.jogoFrente = null;
  vivo.foco = foco;
  // clicou de volta no jogo (saiu do DropQuest e voltou para o jogo): o painel que estava por cima some.
  // Logo depois de abrir (1,5 s) não esconde, para dar tempo do Windows passar o foco para o painel.
  if (foco === 'jogo' && painelSobreJogo && vivo.foco === 'app' && Date.now() - abertoEm > 1500) esconderSobreJogo();
  if (mudou) { aplicarVisibilidade(); ajustarAtalhos(); enviar(); }
}
// atalhos do teclado sÃ³ valem dentro do jogo (fora dele, Ctrl+F1 etc. ficam livres para os outros programas)
let atalhosLigados = null;
function ajustarAtalhos() {
  const ligar = dentroDoJogo() || !cfg.hud.soJogo;
  if (ligar === atalhosLigados) return;
  atalhosLigados = ligar;
  if (ligar) registrarAtalhos(); else globalShortcut.unregisterAll();
}
// abre o painel por cima do jogo (como segurar ESC no Guia do Exilado / Exile-UI)
function abrirSobreJogo() {
  criarPainel();
  painel.setAlwaysOnTop(true, 'screen-saver');
  painel.show(); painel.moveTop(); painel.focus();
  painelSobreJogo = true; abertoEm = Date.now();
}
function esconderSobreJogo() {
  painelSobreJogo = false;
  if (painel && !painel.isDestroyed()) { painel.setAlwaysOnTop(false); painel.hide(); }
}
// segurar ESC (meio segundo) com o jogo na frente abre o DropQuest; um toque rÃ¡pido continua indo para o jogo
let escDesde = 0, escTimer = null, teclado = null;
function iniciarTeclado() {
  if (PRINT) return;
  try { teclado = require('uiohook-napi'); } catch (e) { console.error('[teclado] ' + e.message); return; }
  const { uIOhook, UiohookKey } = teclado;
  uIOhook.on('keydown', e => {
    if (e.keycode !== UiohookKey.Escape || escDesde) return;
    escDesde = Date.now();
    escTimer = setTimeout(() => {
      if (!escDesde) return;
      if (painelSobreJogo) esconderSobreJogo();
      else if (vivo.foco === 'jogo') abrirSobreJogo();
    }, 500);
  });
  uIOhook.on('keyup', e => { if (e.keycode === UiohookKey.Escape) { escDesde = 0; clearTimeout(escTimer); } });
  try { uIOhook.start(); } catch (e) { console.error('[teclado] ' + e.message); }
}
function conferirJogo() {
  execFile('tasklist', ['/FO', 'CSV', '/NH'], { windowsHide: true }, (err, out) => {
    if (err) return;
    const aberto = /"pathofexile[^"]*.exe"/i.test(out);
    if (aberto !== vivo.jogo) { vivo.jogo = aberto; aplicarVisibilidade(); enviar(); }
  });
}
function atualizarMapaCentro() {
  if (!mapaCentro || mapaCentro.isDestroyed()) return;
  const ver = hudLiberado() && cfg.hud.mapa && cfg.hud.posicao === 'meio';
  if (ver && !PRINT) mapaCentro.showInactive(); else mapaCentro.hide();
}
function escolherPosicao(p) {
  cfg.hud.posicao = ['esquerda', 'meio', 'direita'].includes(p) ? p : 'esquerda';
  cfg.hud.manual = false; cfg.hud.x = null; cfg.hud.y = null;
  salvarCfg(); enviar(); posicionarHud();
}
function aplicarTrava() { if (hud) hud.setIgnoreMouseEvents(!cfg.hud.visivel || !!cfg.hud.travado, { forward: true }); }
function alternarHud(v) {
  cfg.hud.visivel = v ?? !cfg.hud.visivel;
  aplicarVisibilidade();
  salvarCfg(); enviar(); montarMenu();
}

const MENU = {
  pt: { abrir: 'Abrir painel', esconder: 'Esconder HUD', mostrar: 'Mostrar HUD', destravar: 'Destravar HUD (poder arrastar)', travar: 'Travar HUD (clique passa pelo HUD)', sair: 'Sair' },
  en: { abrir: 'Open panel', esconder: 'Hide HUD', mostrar: 'Show HUD', destravar: 'Unlock HUD (drag it)', travar: 'Lock HUD (clicks go through)', sair: 'Quit' }
};
function montarMenu() {
  if (!tray) return;
  const T = MENU[cfg.idioma] || MENU.pt;
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: T.abrir, click: criarPainel },
    appAtual.estado === 'disponivel'
      ? { label: (cfg.idioma === 'en' ? 'Update to v' : 'Atualizar para v') + appAtual.versao, click: () => baixarAtualizacao() }
      : { label: cfg.idioma === 'en' ? 'Check for updates' : 'Procurar atualizaÃ§Ã£o', enabled: !!updater, click: () => updater && updater.checkForUpdates().catch(() => {}) },
    { type: 'separator' },
    { label: cfg.hud.visivel ? T.esconder : T.mostrar, click: () => alternarHud() },
    { label: cfg.hud.travado ? T.destravar : T.travar, click: () => { cfg.hud.travado = !cfg.hud.travado; aplicarTrava(); salvarCfg(); enviar(); montarMenu(); } },
    { type: 'separator' },
    { label: T.sair, click: () => { app.saindo = true; app.quit(); } }
  ]));
}

function registrarAtalhos() {
  globalShortcut.unregisterAll();
  const acoes = {
    hud: () => alternarHud(),
    painel: () => (painel && painel.isVisible() ? esconderSobreJogo() : vivo.foco === 'jogo' ? abrirSobreJogo() : criarPainel()),
    avancar: () => { campanha.avancar(); salvarCfg(); enviar(); },
    voltar: () => { campanha.voltar(); salvarCfg(); enviar(); },
    layout: () => { cfg.hud.mapa = !cfg.hud.mapa; atualizarMapaCentro(); salvarCfg(); enviar(); },
    posicao: () => escolherPosicao({ esquerda: 'meio', meio: 'direita', direita: 'esquerda' }[cfg.hud.posicao] || 'esquerda'),
    modo: () => { cfg.hud.modo = cfg.hud.modo === 'campanha' ? 'build' : 'campanha'; salvarCfg(); enviar(); }
  };
  for (const [k, fn] of Object.entries(acoes)) { try { globalShortcut.register(cfg.atalhos[k], fn); } catch {} }
}

// ---------- pedidos das telas ----------
ipcMain.handle('estado', () => estadoCompleto());
function baixarAtualizacao() { if (updater && appAtual.estado === 'disponivel') { appAtual.estado = 'baixando'; appAtual.pct = 0; enviar(); updater.downloadUpdate().catch(() => {}); } }
ipcMain.handle('atualizarApp', () => baixarAtualizacao());
// as telas avisam que desenharam (ok) ou que quebraram (erro) â€” sem o ok em 20 s, entra o resgate
let painelOk = false;
ipcMain.handle('telaOk', () => { painelOk = true; });
ipcMain.handle('telaErro', (_, msg) => { if (!painelOk) modoResgate('erro na tela: ' + msg); });
ipcMain.handle('dados', () => pacoteDados());
ipcMain.handle('atualizar', () => { rodarAtualizacao(true); });
ipcMain.handle('atualizarSozinho', (_, v) => { cfg.atualizarSozinho = !!v; salvarCfg(); enviar(); });
ipcMain.handle('recarregarBuilds', () => { buildsCache = lerBuilds(); dadosVer++; enviar(); });
ipcMain.handle('ir', (_, a, p) => { campanha.ir(a, p); salvarCfg(); enviar(); });
ipcMain.handle('avancar', () => { campanha.avancar(); salvarCfg(); enviar(); });
ipcMain.handle('voltar', () => { campanha.voltar(); salvarCfg(); enviar(); });
ipcMain.handle('zerar', () => { campanha.zerar(); salvarCfg(); enviar(); });
ipcMain.handle('marcosVistos', () => { vivo.marcosNovos = 0; enviar(); });
ipcMain.handle('jogo', (_, j) => { cfg.jogo = j === 'd4' ? 'd4' : 'poe2'; salvarCfg(); enviar(); });
ipcMain.handle('idioma', (_, l) => { cfg.idioma = l === 'en' ? 'en' : 'pt'; salvarCfg(); enviar(); montarMenu(); });
ipcMain.handle('build', (_, id) => { cfg.buildAtiva = id; salvarCfg(); enviar(); });
ipcMain.handle('hud', (_, mudanca) => {
  Object.assign(cfg.hud, mudanca);
  if ('mapa' in mudanca || 'soJogo' in mudanca) aplicarVisibilidade();
  if ('visivel' in mudanca) alternarHud(mudanca.visivel);
  aplicarTrava(); salvarCfg(); enviar(); montarMenu();
});
ipcMain.handle('acharLog', () => { const p = acharLog(); if (p) { cfg.logPath = p; salvarCfg(); log.iniciar(p); } return p; });
ipcMain.handle('escolherLog', async () => {
  const r = await dialog.showOpenDialog(painel, { title: 'Escolha o Client.txt do Path of Exile 2', filters: [{ name: 'Log', extensions: ['txt'] }], properties: ['openFile'] });
  if (r.canceled || !r.filePaths[0]) return '';
  cfg.logPath = r.filePaths[0]; salvarCfg(); log.iniciar(cfg.logPath); return cfg.logPath;
});
ipcMain.handle('abrirPastaBuilds', () => { fs.mkdirSync(PASTA_BUILDS(), { recursive: true }); shell.openPath(PASTA_BUILDS()); });
ipcMain.handle('hudAltura', (_, h) => { posicionarHud(Math.max(60, Math.min(980, Math.round(h)))); });
ipcMain.handle('posicao', (_, p) => escolherPosicao(p));
ipcMain.handle('controleAcao', (_, a) => { if (PRINT) process.stderr.write('[acao] ' + a + '\n'); acaoControle(a); });
ipcMain.handle('controleEstado', (_, e) => { vivo.controle = e; enviar(); });
ipcMain.handle('speedrun', (_, m) => {
  if (m.apagarRef) cfg.speedrun.ref = null;
  if ('ativo' in m) cfg.speedrun.ativo = !!m.ativo;
  if (m.encerrar && campanha.inicio) fimDaCampanha(Date.now(), campanha.noFim());
  if (m.apagarUltima) ultimaCorrida = null;
  salvarCfg(); enviar();
});
ipcMain.handle('controleCfg', (_, m) => { Object.assign(cfg.controle, m); salvarCfg(); enviar(); });
ipcMain.handle('abrirSteam', () => shell.openExternal('steam://open/bigpicture'));
ipcMain.handle('abrirLink', (_, url) => { if (/^https:\/\//.test(url)) shell.openExternal(url); });

// ---------- inÃ­cio ----------
app.whenReady().then(async () => {
  // teste do processador de mapas: MIP_MAPAS=<pasta com PNGs do POE2WAY> grava em <pasta>/saida
  if (process.env.MIP_MAPAS) {
    const { processarMapa } = require('./mapas');
    const pasta = process.env.MIP_MAPAS, saida = path.join(pasta, 'saida');
    fs.mkdirSync(saida, { recursive: true });
    for (const f of fs.readdirSync(pasta).filter(f => f.endsWith('.png'))) {
      try {
        const r = await processarMapa(fs.readFileSync(path.join(pasta, f)));
        fs.writeFileSync(path.join(saida, f), r.png);
        console.log(f, JSON.stringify(r.marcas.map(m => m.tipo)));
      } catch (e) { console.log(f, 'ERRO', e.message); }
    }
    app.exit(0); return;
  }
  lerCfg();
  iniciarAtualizador();
  try {
  // o HUD sempre comeÃ§a fechado: sÃ³ abre quando o Imp aperta o comando (Ctrl+F1 ou View + â†“ no controle)
  if (!PRINT) cfg.hud.visivel = false;
  carregarDados();
  campanha = new Campanha(dados.campanha, cfg.progresso);
  if (!cfg.logPath || !fs.existsSync(cfg.logPath)) cfg.logPath = acharLog();
  criarPainel(); criarHud(); criarMapaCentro();
  if (!PRINT) criarIntro();
  conferirJogo(); setInterval(conferirJogo, 4000);
  if (!PRINT) { setInterval(vigiarFoco, 350); iniciarTeclado(); setTimeout(ajustarAtalhos, 600); }
  tray = new Tray(nativeImage.createFromPath(path.join(RAIZ, 'assets', 'icone-bandeja.png')).resize({ width: 16, height: 16 }));
  tray.setToolTip('DropQuest Â· by Mano Imp');
  tray.on('click', criarPainel);
  montarMenu(); if (PRINT) registrarAtalhos();
  log.iniciar(cfg.logPath);
  if (!PRINT) rodarIntro();
  salvarCfg();
  } catch (e) { modoResgate('erro ao abrir: ' + (e && e.message || e)); if (!tray) { try { tray = new Tray(nativeImage.createFromPath(path.join(RAIZ, 'assets', 'icone-bandeja.png')).resize({ width: 16, height: 16 })); montarMenu(); } catch {} } return; }
  // vigia: se o painel nÃ£o desenhar em 20 s, entra o resgate
  if (!PRINT) setTimeout(() => { if (!painelOk) modoResgate('o painel nÃ£o carregou'); }, 20000);
  setInterval(enviar, 1000); // relÃ³gio da corrida
  const m = dados.meta, agora = Date.now();
  if (process.env.MIP_ATUALIZAR) await rodarAtualizacao(process.env.MIP_ATUALIZAR !== 'mapas');
  else if (!PRINT && cfg.atualizarSozinho && (!m || agora - m.quando > 24 * 3600e3)) rodarAtualizacao(!m || !m.poe2dbQuando || agora - m.poe2dbQuando > 7 * 24 * 3600e3);
  if (PRINT) await tirarPrints();
});
app.on('will-quit', () => { globalShortcut.unregisterAll(); try { teclado && teclado.uIOhook.stop(); } catch {} });
app.on('second-instance', criarPainel);
app.on('window-all-closed', e => e.preventDefault());

// prints de conferÃªncia: MIP_PRINT=<pasta> npm start
async function tirarPrints() {
  const espera = ms => new Promise(r => setTimeout(r, ms));
  fs.mkdirSync(PRINT, { recursive: true });
  for (const w of [painel, hud]) w.webContents.on('console-message', (_e, nivel, msg, linha) => process.stderr.write(`[tela] ${msg} (linha ${linha})\n`));
  const guia = process.env.MIP_GUIA || 'campanha';
  if (guia === 'intro') {
    criarIntro(); introJan.setOpacity(0.01); await espera(1800);
    passoIntro({ etapa: 'log', pct: 38 }); await espera(900);
    fs.writeFileSync(path.join(PRINT, 'intro-lendo.png'), (await introJan.webContents.capturePage()).toPNG());
    passoIntro({ etapa: 'pronto', pct: 100, ok: true, personagem: vivo.personagem, nivel: vivo.nivel }); await espera(1400);
    fs.writeFileSync(path.join(PRINT, 'intro-pronto.png'), (await introJan.webContents.capturePage()).toPNG());
    app.saindo = true; app.quit(); return;
  }
  // as janelas do teste ficam invisÃ­veis (opacidade zero): nada aparece no monitor e o app fecha no fim
  for (const w of [painel, hud, mapaCentro]) w.setOpacity(0.01);
  painel.setBounds({ width: 1180, height: 760 }); painel.showInactive(); hud.showInactive();
  await espera(2500);
  painel.webContents.executeJavaScript(`window.irGuia && window.irGuia(${JSON.stringify(guia)})`);
  if (process.env.MIP_LANG) { cfg.idioma = process.env.MIP_LANG; enviar(); }
  if (process.env.MIP_POS) { escolherPosicao(process.env.MIP_POS); }
  if (process.env.MIP_MARCO) { vivo.marcos.unshift({ pt: 'Campos de Caça', en: 'Hunting Grounds', premio: '+2 Pontos de Passiva', premio_en: '+2 Passive Skill Points', hora: Date.now() }); vivo.marcosNovos = 1; enviar(); }
  if (process.env.MIP_MODO) { cfg.hud.modo = process.env.MIP_MODO; enviar(); }
  await espera(1200);
  if (process.env.MIP_ROLAR) { await painel.webContents.executeJavaScript(`document.querySelector(${JSON.stringify(process.env.MIP_ROLAR)})?.scrollIntoView({block:'start'})`); await espera(400); }
  fs.writeFileSync(path.join(PRINT, `painel-${guia}-${cfg.idioma}.png`), (await painel.webContents.capturePage()).toPNG());
  fs.writeFileSync(path.join(PRINT, `hud-${cfg.hud.posicao}-${cfg.hud.modo}-${cfg.idioma}.png`), (await hud.webContents.capturePage()).toPNG());
  if (cfg.hud.posicao === 'meio' && cfg.hud.mapa) { mapaCentro.showInactive(); await espera(800); fs.writeFileSync(path.join(PRINT, 'mapa-centro.png'), (await mapaCentro.webContents.capturePage()).toPNG()); }
  if (process.env.MIP_SEGURAR) await espera(+process.env.MIP_SEGURAR);   // testes por CDP: segura o app aberto (invisível)
  app.saindo = true; app.quit();
}
