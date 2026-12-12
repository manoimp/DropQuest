// Identidade visual (nome DropQuest, marca e símbolo de membros do Mano Imp, ícone, paleta, telas e layouts)
// © 2026 Mano Imp. Não está coberta pela licença MIT do código: ver IDENTIDADE-VISUAL.md.
// DropQuest (by Mano Imp): processo principal (janelas, bandeja, atalhos, log do jogo e estado).
// Sumário (seções deste arquivo, na ordem do fluxo do app):
//   1. Atualização do próprio app e modo de resgate
//   2. Configuração guardada (config.json) e migrações
//   3. Dados do jogo: campanha, builds, árvore de passivas, traduções e crafting
//   4. Estado ao vivo: leitura do log, cronômetro do mapa, marcos e envio do estado para as telas
//   5. Corrida e cronômetros: speedrun, treinos e pares de telas do HUD
//   6. Janelas: painel, introdução, HUD e árvore por cima do jogo
//   7. Mouse nas janelinhas: barrinha, PIN, zonas clicáveis, mover e redimensionar
//   8. Jogo na frente: foco, ESC, jogo aberto e tarefas pesadas
//   9. Comandos: ações (controle e teclado), atalhos e menu da bandeja
//   10. Pedidos das telas (IPC)
//   11. Início do app
//   12. Prints de conferência (testes)

const { app, BrowserWindow, Tray, Menu, globalShortcut, ipcMain, dialog, shell, nativeImage, screen, clipboard, safeStorage } = require('electron');
const Escala = require('./escala');   // o app na mesma proporção da tela em 1080p, 2K, 4K e ultrawide
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { LogWatcher, acharLog, logDaPasta, ehLogPoe1 } = require('./logwatcher');
const { TimerMapa } = require('./timer-mapa');
const Niveis = require('./niveis');
const { Contexto: ContextoIniciante } = require('./sugestoes');
const Farm = require('./farm');
const { MapDevice } = require('./map-device');
const { criarBuilder } = require('./builder/builder');
const { Campanha, norm } = require('./campanha');
const { atualizar, lerDados } = require('./atualizador');
const { pathToFileURL } = require('url');
const { janelaNaFrente, jogoDoExe, teclaApertada, jogosAbertos, definirNuvem, hwndDe, hwndNaFrente, focarHwnd } = require('./janela-jogo');
const RAIZ = path.join(__dirname, '..');
// Banco de dados de itens (Ajustes → Atualizar Banco de Dados): o que o jogador baixou fica em <userData>/banco e vale
// mais que o que vem com o app em data/. arqDado('craft.json') devolve o caminho certo. Ver src/banco-dados.js.
let bancoApi = null;
const banco = () => bancoApi || (bancoApi = require('./banco-dados').criarBancoDados({ pastaApp: RAIZ, pastaUsuario: app.getPath('userData'), versao: app.getVersion() }));
const arqDado = nome => banco().arq(nome);
// todo download do app tem tempo limite: um site que não responde não deixa botão nem tela presos em "carregando".
// Os arquivos grandes do Path of Building (GitHub) têm 10 min; o resto, 90 s. Quem já passa o próprio signal fica com ele.
{
  const fetchOrig = globalThis.fetch;
  globalThis.fetch = (url, op = {}) => op.signal ? fetchOrig(url, op)
    : fetchOrig(url, { ...op, signal: AbortSignal.timeout(/github(usercontent)?\.com/.test(String(url)) ? 600000 : 90000) });
}
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
const PRINT = process.env.MIP_PRINT || '';
// modo de teste: nada abre programa, pasta ou site de verdade (Steam, navegador, explorador); só anota no registro
if (PRINT) for (const f of ['openExternal', 'openPath']) { try { Object.defineProperty(shell, f, { value: async u => { process.stderr.write(`[abrir] ${f} ${u}\n`); return ''; }, configurable: true, writable: true }); } catch (e) { process.stderr.write('[abrir] não deu para bloquear ' + f + ': ' + e.message + '\n'); } }
function registrarErro(tipo, e) {
  const linha = new Date().toISOString() + ' [' + tipo + '] ' + String(e && (e.stack || e.message) || e).slice(0, 2000) + String.fromCharCode(10);
  try { const arq = path.join(app.getPath('userData'), 'erros.log'); if (fs.existsSync(arq) && fs.statSync(arq).size > 512 * 1024) fs.renameSync(arq, arq + '.1'); fs.appendFileSync(arq, linha); } catch {}
  if (PRINT || process.env.MIP_DEPURAR) process.stderr.write(linha);
}
process.on('uncaughtException', e => registrarErro('erro', e));
process.on('unhandledRejection', e => registrarErro('promessa', e));   // pasta para prints de conferência (teste)
// no modo de prints usa dados à parte e não esbarra no app que já está aberto
if (PRINT) { app.setPath('userData', path.join(PRINT, 'dados-teste')); app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion'); app.commandLine.appendSwitch('disable-renderer-backgrounding'); }
else {
  // o app se chamava "Mano Imp PoE2": a pasta de dados continua a mesma (config, progresso e mapas)
  app.setPath('userData', path.join(app.getPath('appData'), 'Mano Imp PoE2'));
  if (!app.requestSingleInstanceLock()) app.quit();
}

// ==============================================================================================================
// 1. Atualização do próprio app e modo de resgate
// ==============================================================================================================
// ---------- atualização do próprio app (versões publicadas no GitHub) ----------
// O app confere o GitHub ao abrir e a cada 30 min. Com versão nova, avisa e libera o botão Atualizar;
// sem versão nova, o botão fica travado. Só funciona no app instalado (não no modo de desenvolvimento).
const appAtual = { estado: app.isPackaged ? 'nada' : 'dev', versao: '', atual: app.getVersion(), pct: 0, erro: '' };
let updater = null;
// ---------- resgate: o app não conseguiu abrir direito → atualiza sozinho, sem depender do painel ----------
let resgate = false;
function modoResgate(motivo) {
  if (resgate || PRINT) return;
  resgate = true;
  console.error('[resgate] ' + motivo);
  appAtual.erro = String(motivo).slice(0, 160);
  if (!updater) return avisoResgate(false);
  // procura versão nova; se houver, baixa e instala sozinho (o evento update-available cuida do download)
  updater.checkForUpdates().then(r => { if (!r || !r.isUpdateAvailable) avisoResgate(false); }).catch(() => avisoResgate(false));
}
function avisoResgate(temVersao) {
  const en = cfg && cfg.idioma === 'en';
  if (temVersao) { if (tray) tray.displayBalloon({ title: 'DropQuest', content: en ? 'Something went wrong. Downloading the fixed version…' : 'Algo deu errado. Baixando a versão corrigida…' }); return; }
  dialog.showMessageBox({ type: 'warning', title: 'DropQuest', buttons: [en ? 'Open download page' : 'Abrir página de download', en ? 'Close' : 'Fechar'], defaultId: 0,
    message: en ? 'DropQuest could not open correctly.' : 'O DropQuest não conseguiu abrir direito.',
    detail: en ? 'Download the latest version on GitHub and install it over this one. Your settings are kept.' : 'Baixe a versão mais nova no GitHub e instale por cima desta. As suas configurações ficam guardadas.' })
    .then(r => { if (r.response === 0) shell.openExternal('https://github.com/manoimp/DropQuest/releases/latest'); });
}
// Depois de instalar a versão nova, o app abre de novo sozinho, com o painel na tela. O instalador já tenta
// abrir; esta vigia (um PowerShell solto, escondido) garante: espera o DropQuest.exe ser trocado e, se ninguém
// abriu o app em até 3 min, abre ele.
function reabrirDepoisDeInstalar() {
  if (process.platform !== 'win32') return;   // no Linux e no Mac o próprio atualizador reabre o app
  try {
    cfg.abrirPainelAoIniciar = true; salvarCfg();
    const exe = process.execPath.replace(/'/g, "''"), antes = Date.now();
    const ps = `$exe='${exe}'; $ate=(Get-Date).AddMinutes(3); Start-Sleep 3; while((Get-Date) -lt $ate){ Start-Sleep 2; if(Get-Process -Name 'DropQuest' -ErrorAction SilentlyContinue){ if(((Get-Item $exe).LastWriteTime) -gt [DateTime]::FromFileTimeUtc(${(antes + 11644473600000) * 10000}).ToLocalTime()){ exit } else { continue } }; if(Get-Process | Where-Object { $_.Name -like 'DropQuest-Setup*' -or $_.Name -like 'Un_*' -or $_.Name -like '__uninstaller*' }){ continue }; if(((Get-Item $exe).LastWriteTime) -gt [DateTime]::FromFileTimeUtc(${(antes + 11644473600000) * 10000}).ToLocalTime()){ Start-Process $exe; exit } }`;
    require('child_process').spawn('powershell.exe', ['-NoProfile', '-WindowStyle', 'Hidden', '-ExecutionPolicy', 'Bypass', '-Command', ps], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  } catch {}
}
// Procurar atualização pela bandeja: abre o painel (o cartão Atualizar mostra o resultado) e avisa se já está na mais nova
function procurarAtualizacaoBandeja() {
  criarPainel(); if (painel && !painel.isDestroyed()) { painel.show(); painel.focus(); }
  if (!updater) return;
  updater.checkForUpdates().then(res => {
    if (!res || !res.isUpdateAvailable) { if (tray) tray.displayBalloon({ title: 'DropQuest', content: cfg.idioma === 'en' ? 'You already have the latest version (v' + app.getVersion() + ').' : 'Você já está na versão mais nova (v' + app.getVersion() + ').' }); }
  }).catch(() => {});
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
    // no resgate a atualização vai sozinha: baixa e instala sem precisar do botão do painel
    if (resgate) { avisoResgate(true); muda({ estado: 'baixando', pct: 0 }); updater.downloadUpdate().catch(() => avisoResgate(false)); return; }
    if (tray) tray.displayBalloon({ title: 'DropQuest', content: (cfg.idioma === 'en' ? 'New version available: ' : 'Atualização disponível: ') + 'v' + i.version });
  });
  updater.on('update-not-available', () => muda({ estado: 'nada', erro: '' }));
  updater.on('download-progress', p => muda({ estado: 'baixando', pct: Math.round(p.percent || 0) }));
  updater.autoInstallOnAppQuit = true; // se o app fechar com a versão já baixada, ela instala ao sair
  updater.on('update-downloaded', () => { muda({ estado: 'instalando' }); setTimeout(() => { reabrirDepoisDeInstalar(); app.saindo = true; updater.quitAndInstall(true, true); }, 800); });
  updater.on('error', e => muda({ estado: appAtual.estado === 'baixando' ? 'erro' : 'nada', erro: String(e && e.message || e).slice(0, 160) }));
  const conferir = () => updater.checkForUpdates().catch(() => {});
  setTimeout(conferir, 4000);
  setInterval(conferir, 30 * 60 * 1000);
}

// ==============================================================================================================
// 2. Configuração guardada (config.json) e migrações
// ==============================================================================================================
// ---------- configuração guardada ----------
const ARQ_CFG = () => path.join(app.getPath('userData'), 'config.json');
const ARQ_CFG_RESERVA = () => path.join(app.getPath('userData'), 'config.bak.json');
const PASTA_BUILDS = () => path.join(app.getPath('userData'), 'builds');
const PADRAO = {
  logPath: '', idioma: 'pt', jogo: 'poe2', atualizarSozinho: true, tamanhoApp: 'auto', controle: { ativo: true, estilo: 'auto' }, speedrun: { ativo: false, ref: null }, hud: { visivel: true, travado: false, opacidade: 0.92, x: null, y: null, manual: false, soJogo: true, posicao: 'esquerda', par: 'iniciante', tela: 'campanha' },
  buildAtiva: '', progresso: {}, atalhos: {
    hud: 'Ctrl+F1', painel: 'Ctrl+F2', avancar: 'Ctrl+F3', voltar: 'Ctrl+Shift+F3', modo: 'Ctrl+F4', posicao: 'Ctrl+F6', marcar: 'Ctrl+F7', corridaIniciar: 'Ctrl+F10', corridaPausar: 'Ctrl+F11', corridaParar: 'Ctrl+Shift+F10', corridaResetar: 'Ctrl+Shift+F11', mapaIniciar: 'Ctrl+Alt+F10', mapaPausar: 'Ctrl+Alt+F11', mapaParar: 'Ctrl+Alt+Shift+F10', mapaZerar: 'Ctrl+Alt+Shift+F11', gemaProxima: 'Ctrl+F8', gemaDesfazer: 'Ctrl+Shift+F8', precoItem: 'Ctrl+D', compararItem: 'Ctrl+Shift+D',
    // price check com a janelinha aberta (não são atalhos globais: só valem dentro dela)
    pcBuscar: 'Ctrl+Enter', pcTrade: 'Ctrl+T', pcEconomia: 'Ctrl+E'
  }
};
let cfg = PADRAO;
// Leitura: o config.json; se estiver estragado, a reserva (config.bak.json); só volta ao padrão se os dois falharem.
function lerJsonCfg() {
  for (const arq of [ARQ_CFG(), ARQ_CFG_RESERVA()]) { try { return JSON.parse(fs.readFileSync(arq, 'utf8')); } catch {} }
  return null;
}
function lerCfg() {
  try { const c = lerJsonCfg(); if (!c) throw new Error('sem config'); cfg = { ...PADRAO, ...c, hud: { ...PADRAO.hud, ...c.hud }, atalhos: { ...PADRAO.atalhos, ...c.atalhos }, controle: { ...PADRAO.controle, ...c.controle }, speedrun: { ...PADRAO.speedrun, ...c.speedrun } }; migrarControle(); migrarHud(); migrarSemArvoreJogo();
    if (!cfg.speedrun.regraRegistro) { cfg.speedrun.regraRegistro = true; if (cfg.progresso) { cfg.progresso.inicio = null; cfg.progresso.temposAto = {}; cfg.progresso.marcas = {}; } } }
  catch { cfg = JSON.parse(JSON.stringify(PADRAO)); cfg.boasVindasPendente = true; }   // instalação nova: a tela de boas-vindas aparece
}
// mapeamento antigo (ação -> entrada crua) vira o layout da Steam: a entrada gravada para cada ação passa
// a ser o botão físico onde aquela ação mora no padrão. O comportamento continua igual para o usuário.
// HUD antigo (modos campanha / build / build + timer / só timer) vira o par de telas
function migrarHud() {
  const h = cfg.hud; if (!h.modo) return;
  const m = h.modo; delete h.modo;
  if (m === 'campanha') Object.assign(h, { par: 'iniciante', tela: 'campanha' });
  else if (m === 'build') Object.assign(h, { par: 'iniciante', tela: 'build' });
  else if (m === 'buildtimer') Object.assign(h, { par: 'correr', tela: 'build' });
  else if (m === 'timer') Object.assign(h, { par: 'correr', tela: 'corrida' });
}
// a árvore da build por cima do jogo saiu do app (1.3.2): o atalho e o botão do controle dela ficam livres
function migrarSemArvoreJogo() {
  delete cfg.atalhos.arvore; delete cfg.arvoreJogo;
  const bt = cfg.controle.botoes; if (bt) for (const k of Object.keys(bt)) if (bt[k] === 'arvore') delete bt[k];
}
// Tamanho do app ('auto' ou 0,8 a 2) e tamanho do HUD. O HUD guardava a largura em px da tela (cfg.hud.largura);
// agora guarda o fator de tamanho (cfg.hud.tamanho, 1 = padrão): a janela e o zoom do conteúdo crescem juntos.
// Chamada depois que a tela está pronta (precisa da escala do monitor para converter a largura antiga).
function migrarEscala() {
  cfg.tamanhoApp = Escala.definirTamanho(cfg.tamanhoApp);
  const h = cfg.hud;
  if (h.largura && !h.tamanho) h.tamanho = limitarTamanhoHud(h.largura / (larguraBaseHud() * escalaJogo()));
  delete h.largura;
  if (h.tamanho != null) h.tamanho = limitarTamanhoHud(h.tamanho);
}
function migrarControle() {
  const c = cfg.controle, m = c.mapa;
  if (!m || !Object.keys(m).length) { delete c.mapa; return; }
  const PADRAO_SLOT = { mod: 8, avancar: 15, voltar: 14, arvore: 12, hud: 13, posAnterior: 4, posProxima: 5, modo: 3 };
  const lay = {};
  for (const [acao, ent] of Object.entries(m)) if (ent && PADRAO_SLOT[acao] != null) lay[ent] = PADRAO_SLOT[acao];
  c.layouts = { ...(c.layouts || {}), '*': lay };
  delete c.mapa;
}
let tSalvar = null;
// Gravação sem risco de perda: escreve num arquivo temporário e troca de uma vez (um corte de energia no meio nunca
// deixa o config.json pela metade); antes, a versão boa anterior vira config.bak.json (reserva para a leitura).
function salvarCfgAgora() {
  clearTimeout(tSalvar); tSalvar = null;
  try {
    if (campanha) cfg.progresso = campanha.progresso();
    const arq = ARQ_CFG(), tmp = arq + '.tmp';
    fs.mkdirSync(path.dirname(arq), { recursive: true });
    fs.writeFileSync(tmp, JSON.stringify(cfg, null, 2));
    if (fs.existsSync(arq)) { try { fs.copyFileSync(arq, ARQ_CFG_RESERVA()); } catch {} }
    fs.renameSync(tmp, arq);
  } catch (e) { process.stderr.write('[config] não gravou: ' + e.message + String.fromCharCode(10)); }
}
function salvarCfg() { clearTimeout(tSalvar); tSalvar = setTimeout(salvarCfgAgora, 300); }
// grava um arquivo de dados do jogador sem risco de ficar pela metade (app fechado ou PC desligado no meio):
// escreve num .tmp ao lado e troca de uma vez. Usado nas builds, nas estratégias do Atlas e nas árvores Genesis.
function gravarJson(arq, obj, recuo) { fs.mkdirSync(path.dirname(arq), { recursive: true }); const tmp = arq + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(obj, null, recuo)); fs.renameSync(tmp, arq); }

// ==============================================================================================================
// 3. Dados do jogo: campanha, builds, árvore de passivas, traduções e crafting
// ==============================================================================================================
// ---------- dados ----------
// dados do jogo: os baixados pelo botão Atualizar (pasta do usuário) ou, se não houver, os que vêm com o app
const PASTA_DADOS = () => path.join(app.getPath('userData'), 'dados');
let dados = null, dadosVer = 1, bancoVer = 1, buildsCache = [], campanha;
function carregarDados() {
  const baixados = lerDados(PASTA_DADOS());
  const embutida = JSON.parse(fs.readFileSync(path.join(RAIZ, 'data', 'campanha.json'), 'utf8'));
  dados = baixados || { campanha: embutida, areas: {}, chefes: {}, meta: null };
  // campanha baixada ANTES da que vem com o app (ex.: ainda com os Interlúdios) não passa na frente dela: vale a
  // embutida até o próximo Atualizar. Baixada depois (mais nova), continua valendo mesmo após atualizar o app.
  if (baixados && !(((baixados.meta || {}).quando || 0) > (Date.parse(embutida.gerado || '') || 0))) dados.campanha = embutida;
  if (!dados.campanha.cidades || !dados.campanha.cidades.length) dados.campanha.cidades = embutida.cidades;
  dados.porId = {};
  for (const [nome, a] of Object.entries(dados.areas)) dados.porId[a.id] = nome;
  buildsCache = lerBuilds(); dadosVer++;
  setTimeout(() => baixarIconesBuilds(buildsCache), 8000);
}
const atual = { rodando: false, etapa: '', feito: 0, total: 0, nome: '', erro: '' };
async function rodarAtualizacao(poe2db) {
  if (atual.rodando) return;
  Object.assign(atual, { rodando: true, etapa: 'poe2way', feito: 0, total: 1, nome: '', erro: '' });
  enviar();
  try {
    await atualizar({ pasta: PASTA_DADOS(), versaoApp: app.getVersion(), poe2db, anterior: { ...dados, cidades: dados.campanha.cidades }, aviso: a => { Object.assign(atual, a); enviar(); } });
    const prog = campanha.progresso();
    carregarDados();
    campanha = new Campanha(dados.campanha, { ...prog, cronometro: cronometroLigado() });
    salvarCfg();
  } catch (e) { atual.erro = String(e.message || e); }
  atual.rodando = false; atual.etapa = atual.erro ? 'erro' : 'pronto';
  enviar();
}
// as variantes de endgame do arquivo (Early, Mid, Endgame...) entram como abas iguais às dos atos: eg0, eg1...
function variantesEndgame(b) {
  if (b.formato !== 'atos' || !Array.isArray(b.endgame)) return;
  b.arvore = b.arvore || {}; b.rotulos = {};
  b.endgame.forEach((e, i) => { b.atos['eg' + i] = e.grupos || []; b.arvore['eg' + i] = e.passivas || []; b.rotulos['eg' + i] = e.titulo || 'Endgame'; });
}
// build importada antes do app conhecer uma gema (gema nova do patch, ou dados velhos) ficou sem ícone e com o nome
// tirado do código: completa com o gemas.json de agora e baixa, em segundo plano, os ícones que faltam na pasta
let gemasIco = null, icoBuildsFeito = false;
function completarGemas(b) {
  if (!gemasIco) { try { gemasIco = JSON.parse(fs.readFileSync(arqDado('gemas.json'), 'utf8')); } catch { gemasIco = {}; } }
  const doId = g => g.id.replace(/^(SkillGem|SupportGem)/, '').replace(/([a-z])([A-Z])/g, '$1 $2');
  const fix = g => {
    if (!g || !g.id) return;
    const x = gemasIco[g.id];
    if (x) { if (!g.icone && x.i) g.icone = x.i; if (x.n && (!g.nome || g.nome === doId(g))) g.nome = x.n; }
    if (g.icone && g.nome !== doId(g)) return;
    // gema nova da 1.0 que o gemas.json ainda não tem (Blade of Night, Conceal, Eclipse…) ou habilidade que a
    // ascendência dá (SkillGemAscendancyBloodstalker): acha pelo nome no catálogo do POE2WAY e na árvore
    const c = gemaPeloId(g.id); if (!c) return;
    if (!g.nome || g.nome === doId(g)) g.nome = c.n;
    if (!g.icone && c.ic) g.icone = c.ic;
  };
  for (const gs of [...Object.values(b.atos || {}), ...(b.endgame || []).map(e => e.grupos || [])]) for (const g of gs || []) { fix(g); (g.suportes || []).forEach(fix); }
}
// "SkillGemBladeOfNight" / "SupportGemPersistenceTwo" / "SkillGemAscendancyBloodstalker" → nome e ícone da gema.
// Ícone do catálogo baixado pelo banco de dados (dq-ico) é copiado para a pasta de ícones das builds (a tela das
// builds lê os ícones de lá); arte do jogo (Art/...) é baixada do poe2db como as outras.
let gemasNomeIdx = null;
const chaveNomeGema = t => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '');
function gemaPeloId(id) {
  if (!gemasNomeIdx) {
    gemasNomeIdx = new Map();
    try { for (const g of (((banco().catalogo() || {}).categorias || {}).gemas || [])) if (g && g.nome && g.nome.en && !gemasNomeIdx.has(chaveNomeGema(g.nome.en))) gemasNomeIdx.set(chaveNomeGema(g.nome.en), { n: g.nome.en, ic: g.icone || '' }); } catch {}
    try { for (const [n, ic] of Object.entries(mapaIconesGemas())) if (!gemasNomeIdx.has(chaveNomeGema(n))) gemasNomeIdx.set(chaveNomeGema(n), { n, ic }); } catch {}
  }
  const ROM = { One: 'I', Two: 'II', Three: 'III', Four: 'IV' };
  const base = String(id || '').replace(/^(SkillGem|SupportGem)/, '');
  const cands = [base, base.replace(/^Ascendancy/, '')].map(k => k.replace(/(One|Two|Three|Four)$/, m => ROM[m]));
  for (const k of cands) { const c = gemasNomeIdx.get(chaveNomeGema(k)); if (c) return { n: c.n, ic: iconeParaBuild(c.ic) }; }
  return null;
}
function iconeParaBuild(ic) {
  if (!ic) return '';
  if (/^Art\//.test(ic)) return ic;
  if (/^file:/.test(ic)) {   // ícone do banco de dados no PC: copia para a pasta das builds (uma vez)
    try { const src = require('url').fileURLToPath(ic), nome = path.basename(src), pasta = path.join(PASTA_BUILDS(), 'icones'), dst = path.join(pasta, nome);
      if (!fs.existsSync(dst)) { fs.mkdirSync(pasta, { recursive: true }); fs.copyFileSync(src, dst); }
      return 'dq/' + nome.replace(/\.webp$/i, ''); } catch { return ''; }
  }
  return '';
}
function baixarIconesBuilds(lista) {
  if (icoBuildsFeito) return; icoBuildsFeito = true;
  const imp = require('./importar-build');
  (async () => { for (const b of lista) if (b._usuario && b.atos) await imp.baixarIcones({ atos: b.atos, endgame: b.endgame || [], arvore: b.arvore }, path.join(PASTA_BUILDS(), 'icones'), lerArvore()).catch(() => {}); })();
}
function lerBuilds() {
  const lista = [];
  for (const pasta of [path.join(RAIZ, 'data', 'builds'), PASTA_BUILDS()]) {
    if (!fs.existsSync(pasta)) continue;
    for (const f of fs.readdirSync(pasta).filter(f => f.endsWith('.json'))) {
      try { const b = JSON.parse(fs.readFileSync(path.join(pasta, f), 'utf8')); b._arquivo = path.join(pasta, f); b._usuario = pasta === PASTA_BUILDS(); variantesEndgame(b); if (b._usuario) completarGemas(b); lista.push(b); }
      catch (e) { lista.push({ id: f, nome: f, erro: 'Arquivo com erro: ' + e.message, fases: [] }); }
    }
  }
  return lista;
}
// árvore de passivas (data/arvore.json): carregada só quando alguém abre a árvore de uma build
let arvoreCache = null, tradCache = null;
// nomes e bônus em PT-BR (data/traducoes-pt.json, do POE2WAY): gemas, passivas e ascendências
function lerTraducoes() { if (!tradCache) { try { tradCache = JSON.parse(fs.readFileSync(path.join(RAIZ, 'data', 'traducoes-pt.json'), 'utf8')); } catch { tradCache = { gemas: {}, asc: {}, nos: {} }; } } return tradCache; }
function lerArvore() { if (!arvoreCache) { try { arvoreCache = JSON.parse(fs.readFileSync(path.join(RAIZ, 'data', 'arvore.json'), 'utf8')); const tr = lerTraducoes(); arvoreCache.pt = tr.nos; arvoreCache.ascPt = tr.asc; } catch { arvoreCache = null; } } return arvoreCache; }
ipcMain.handle('arvore', () => lerArvore());
// dados do Crafting (data/craft.json, ~10 MB): lidos só quando a tela de Crafting abre
let craftCache = null;
// arte do item único (o Drop Builder mostra o item na janela): poe2db.tw (permissão do autor), uma vez por único,
// guardada em icones-unicos.json; sem internet ou sem achar, a tela usa a imagem da base
const ARQ_UNICOS = () => path.join(app.getPath('userData'), 'icones-unicos.json');
let unicosCache = null;
// desenho do item único: o do POE2WAY (data/unicos-icones.json), baixado uma vez e guardado nos dados do usuário;
// sem ele no POE2WAY, a arte do poe2db (como antes). Devolve o endereço completo da imagem.
let icoUniMapa = null;
const PASTA_ICO_UNI = () => path.join(app.getPath('userData'), 'unicos-ico');
const baixandoIco = new Map();
async function icoPoe2way(nome, base) {
  if (!icoUniMapa) { try { icoUniMapa = JSON.parse(fs.readFileSync(arqDado('unicos-icones.json'), 'utf8')); } catch { icoUniMapa = { icones: {} }; } }
  const rel = icoUniMapa.icones[nome + '|' + base] || icoUniMapa.icones[nome]; if (!rel || !/^\/db\/icons\/[\w/.-]+\.webp$/.test(rel)) return null;
  const arq = path.join(PASTA_ICO_UNI(), path.basename(rel));
  if (fs.existsSync(arq)) return pathToFileURL(arq).href;
  if (!baixandoIco.has(arq)) baixandoIco.set(arq, (async () => {
    try {
      const r = await fetch('https://www.poe2way.com' + rel, { headers: { 'User-Agent': 'DropQuest (github.com/manoimp/DropQuest)' } }); if (!r.ok) return null;
      fs.mkdirSync(PASTA_ICO_UNI(), { recursive: true }); fs.writeFileSync(arq, Buffer.from(await r.arrayBuffer())); return pathToFileURL(arq).href;
    } catch { return null; } finally { baixandoIco.delete(arq); }
  })());
  return baixandoIco.get(arq);
}
ipcMain.handle('iconeUnico', async (_, nome, base) => {
  nome = String(nome || '').slice(0, 80); base = String(base || '').slice(0, 80);
  if (!/^[\w' ,-]+$/.test(nome)) return null;
  const p2w = await icoPoe2way(nome, base); if (p2w) return p2w;
  if (!unicosCache) { try { unicosCache = JSON.parse(fs.readFileSync(ARQ_UNICOS(), 'utf8')); } catch { unicosCache = {}; } }
  if (nome in unicosCache) { const v = unicosCache[nome]; return v && !/^(https?:|file:)/.test(v) ? 'https://cdn.poe2db.tw/image/' + v + '.webp' : v; }
  try {
    const r = await fetch('https://poe2db.tw/us/' + encodeURIComponent(nome.replace(/'/g, '').replace(/ /g, '_')), { headers: { 'User-Agent': 'DropQuest (github.com/manoimp/DropQuest)' } });
    if (!r.ok) return null;
    const m = /image\/(Art\/2DItems\/[\w/]*\/Uniques\/[\w]+)\.webp/.exec(await r.text());
    unicosCache[nome] = m ? 'https://cdn.poe2db.tw/image/' + m[1] + '.webp' : null;
    fs.writeFile(ARQ_UNICOS(), JSON.stringify(unicosCache), () => {});
    return unicosCache[nome];
  } catch { return null; }
});
// ---------- Guia (Jarvimp) ----------
// O vocabulário (data/guia.json) e o glossário rodam na tela, sem internet. A IA é opcional: a pessoa coloca a
// PRÓPRIA chave da API da OpenAI nos Ajustes; ela fica guardada criptografada pelo Windows (safeStorage) e só a
// pergunta vai para a OpenAI, junto com o manual do app (o mesmo vocabulário), para a resposta ser sobre o DropQuest.
// Memória: só a conversa desta sessão (últimas 6 mensagens, na tela). Nada da conversa é gravado no disco: fechou o
// app por completo, o Jarvimp começa do zero.
let guiaBase = null;
function lerGuia() {
  if (!guiaBase) {
    const g = JSON.parse(fs.readFileSync(path.join(RAIZ, 'data', 'guia.json'), 'utf8')), vistos = new Set(), gemas = [];
    for (const x of Object.values(JSON.parse(fs.readFileSync(arqDado('gemas.json'), 'utf8')))) if (x.n && !vistos.has(x.n)) { vistos.add(x.n); gemas.push(x); }
    for (const x of gemasDoCatalogo()) if (!vistos.has(x.n)) { vistos.add(x.n); gemas.push({ n: x.n, i: x.i, s: x.s }); }   // gemas do patch novo (banco de dados)
    guiaBase = { guia: g, gemas };
  }
  return guiaBase;
}
const chaveIA = () => { const c = (cfg.guiaIA || {}).chave; if (!c) return ''; try { return safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(Buffer.from(c, 'base64')) : ''; } catch { return ''; } };
async function perguntarIA(pergunta, tela, L, chave, modelo, historico) {
  const g = lerGuia().guia, en = L === 'en';
  const manual = g.sobre + '\n' + g.intencoes.map(i => `- [${i.id}] (tela ${i.tela}) ${en ? i.e : i.p}`).join('\n');
  const sistema = `Você é o Jarvimp, o guia do app DropQuest (by Mano Imp), um espírito de chama simpático que mora numa lanterna. Fale como ele: descolado e prestativo. Responda em ${en ? 'inglês (English)' : 'português do Brasil'}, curto (até 4 frases), direto e amigável.
Fale só do DropQuest e de Path of Exile 2 (mecânicas, currencies, itens, classes, termos). Sobre o app, use SOMENTE o manual abaixo; não invente botões nem telas. Sobre o jogo, explique o conceito com o que você sabe e diga quando não tiver certeza. Fora desses assuntos, diga com simpatia que só ajuda com o DropQuest e o Path of Exile 2.
Responda em JSON: {"resposta": "texto", "intencao": "id do manual que leva à tela certa, ou vazio"}.
A pessoa está na tela: ${tela || 'desconhecida'}.
MANUAL DO DROPQUEST:
${manual}`;
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + chave },
    body: JSON.stringify({ model: modelo || 'gpt-4o-mini', messages: [{ role: 'system', content: sistema }, ...(Array.isArray(historico) ? historico.slice(-6).map(m => ({ role: m.de === 'eu' ? 'user' : 'assistant', content: String(m.txt || '').slice(0, 400) })) : []), { role: 'user', content: String(pergunta).slice(0, 600) }], response_format: { type: 'json_object' }, max_tokens: 350, temperature: 0.3 })
  }).catch(e => ({ ok: false, status: 0, json: async () => ({ error: { message: e.message } }) }));
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status));
  let out = {}; try { out = JSON.parse(j.choices[0].message.content); } catch { out = { resposta: (j.choices && j.choices[0] && j.choices[0].message.content) || '' }; }
  return { resposta: String(out.resposta || '').slice(0, 1200), intencao: String(out.intencao || '') };
}
// Pesquisa sem chave: o que é X? pelo POE2WAY (src/pesquisa-poe2way.js: o item do catálogo do app ou a página do termo)
// e as notícias oficiais da GGG (RSS do pathofexile.com: liga nova, patch, anúncios). Resultados guardados por 1 h.
const UA_GUIA = { 'User-Agent': 'DropQuest (github.com/manoimp/DropQuest)' };
const cachePesq = new Map();
const pegarJson = async (url, ms = 8000) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(url, { headers: UA_GUIA, signal: c.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(t); } };
const pegarTexto = async (url, ms = 8000) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(url, { headers: UA_GUIA, signal: c.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.text(); } finally { clearTimeout(t); } };
let termosPt = null;   // palavra em PT-BR → termo em inglês (tags das gemas: Veneno → Poison)
const termoEn = q => { if (!termosPt) { termosPt = {}; try { for (const g of Object.values(JSON.parse(fs.readFileSync(arqDado('gemas-tags.json'), 'utf8')))) (g.tp || []).forEach((t, i) => { if (g.tg && g.tg[i]) termosPt[t.toLowerCase()] = g.tg[i]; }); } catch {} } return termosPt[String(q).toLowerCase().trim()] || ''; };
const pesquisarPoe2way = require('./pesquisa-poe2way').criarPesquisa({ catalogo: () => banco().catalogo(), pegarTexto: u => pegarTexto(u), termoEn });
async function noticiasOficiais() {
  const c = cachePesq.get('rss'); if (c && Date.now() - c.t < 3600e3) return c.v;
  const xml = await pegarTexto('https://www.pathofexile.com/news/rss');
  const tag = (s, n) => { const a = s.indexOf('<' + n + '>'), b = s.indexOf('</' + n + '>', a); if (a < 0 || b < 0) return ''; return s.slice(a + n.length + 2, b).replace(/^<!\[CDATA\[/, '').replace(/\]\]>$/, '').trim(); };
  const itens = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => ({ titulo: tag(m[1], 'title'), url: tag(m[1], 'link'), data: tag(m[1], 'pubDate') }))
    .filter(x => x.titulo && /^https:\/\/(www\.)?pathofexile\.com\//.test(x.url));
  // Path of Exile 2 primeiro (o RSS da GGG traz o PoE1 junto)
  const e2 = x => /Path of Exile 2|PoE ?2\b|Dawn of the Hunt|Fate of the Vaal|0\.\d+\.\d/i.test(x.titulo), e1 = x => /Path of Exile 1|PoE ?1\b|Path of Exile:/i.test(x.titulo) && !e2(x);
  const recente = (a, b) => (Date.parse(b.data) || 0) - (Date.parse(a.data) || 0);
  const v = [...itens.filter(e2).sort(recente), ...itens.filter(x => !e2(x) && !e1(x)).sort(recente), ...itens.filter(e1).sort(recente)].slice(0, 5);
  cachePesq.set('rss', { t: Date.now(), v }); return v;
}
ipcMain.handle('guia', async (_, acao, d = {}) => {
  try {
    if (acao === 'base') return lerGuia();
    if (acao === 'boasVindas') return { mostrar: !!cfg.boasVindasPendente };
    if (acao === 'boasVindasFeita') { delete cfg.boasVindasPendente; salvarCfg(); return { ok: true }; }
    if (acao === 'pesquisar') {
      const w = await pesquisarPoe2way(String(d.q || '').slice(0, 120), d.L === 'en' ? 'en' : 'pt'); if (!w) return { nada: true };
      return w;
    }
    if (acao === 'noticias') return { itens: await noticiasOficiais() };
    if (acao === 'ia') return { tem: !!chaveIA(), modelo: (cfg.guiaIA || {}).modelo || 'gpt-4o-mini', cripto: safeStorage.isEncryptionAvailable() };
    if (acao === 'salvarChave') {
      const chave = String(d.chave || '').trim(), modelo = String(d.modelo || 'gpt-4o-mini').trim().slice(0, 60);
      if (!/^sk-[\w-]{20,}$/.test(chave)) return { erro: 'chave-invalida' };
      if (!safeStorage.isEncryptionAvailable()) return { erro: 'sem-cripto' };
      await perguntarIA('Responda só: ok', '', 'pt', chave, modelo);   // testa antes de guardar
      cfg.guiaIA = { chave: safeStorage.encryptString(chave).toString('base64'), modelo }; salvarCfg();
      return { ok: true };
    }
    if (acao === 'apagarChave') { delete cfg.guiaIA; salvarCfg(); return { ok: true }; }
    if (acao === 'perguntar') { const c = chaveIA(); if (!c) return { erro: 'sem-chave' }; return await perguntarIA(d.pergunta, d.tela, cfg.idioma, c, (cfg.guiaIA || {}).modelo, d.historico); }
    return { erro: 'pedido desconhecido' };
  } catch (e) { return { erro: String(e && e.message || e).slice(0, 300) }; }
});
// descrições oficiais: PT-BR (poe2db, o texto do jogo em português) e EN (Path of Building). O app mostra a do idioma.
let descCache = null;
function lerDescricoes() {
  if (!descCache) { const ler = f => { try { return JSON.parse(fs.readFileSync(arqDado(f), 'utf8')); } catch { return {}; } }; descCache = { pt: ler('descricoes-pt.json'), en: ler('descricoes-en.json'), tags: ler('tags-pt.json') }; }
  return descCache;
}
ipcMain.handle('descricoes', () => lerDescricoes());
// Economia e Price check: preços do servidor do DropQuest (poe.ninja, de hora em hora). Ver src/precos.js.
let precosApi = null;
const precos = () => precosApi || (precosApi = require('./precos').criarPrecos({ pastaUsuario: app.getPath('userData'), pastaApp: RAIZ, arqDado }));
// Price check (atalho precoItem, só com o jogo na frente): ver src/price-check.js
let pcApi = null;
// ligas para escolher: as do poe.ninja (com preço) + as do trade oficial (todas as que existem agora)
// Todas as variações de liga que dá para escolher hoje, em grupos:
//   trade   = ligas com trade (Standard, Hardcore e a liga temporária da vez), com preço do poe.ninja quando ele tem
//   ssf     = Solo Self-Found de cada uma (sem trade: o preço mostrado é o da liga "mãe", só como referência)
//   privada = ligas privadas que o jogador adicionou (têm trade próprio; preço de referência da Standard)
let ligasCache = null;
function ssfDe(id) {
  if (id === 'Standard') return 'Solo Self-Found';
  if (id === 'Hardcore') return 'Hardcore SSF';
  return /^Hardcore /.test(id) ? 'HC SSF ' + id.replace(/^Hardcore /, '') : 'SSF ' + id;
}
async function listaLigas() {
  const comPreco = new Set();
  try { for (const l of (await precos().ligas()).ligas || []) comPreco.add(l.id); } catch {}
  let doTrade = [];
  try { doTrade = (await trade().ligas()).map(l => ({ id: l.id, nome: l.text || l.id })); } catch {}
  if (!doTrade.length) doTrade = [...comPreco].map(id => ({ id, nome: id }));
  const lista = [];
  for (const l of doTrade) lista.push({ id: l.id, nome: l.nome, grupo: 'trade', trade: true, precos: comPreco.has(l.id), precoDe: comPreco.has(l.id) ? l.id : (/Hardcore|HC/.test(l.id) ? 'Hardcore' : 'Standard') });
  for (const l of doTrade) { const id = ssfDe(l.id); lista.push({ id, nome: id, grupo: 'ssf', trade: false, precos: false, precoDe: lista.find(x => x.id === l.id).precoDe }); }
  for (const id of cfg.ligasPrivadas || []) lista.push({ id, nome: id, grupo: 'privada', trade: true, precos: false, precoDe: 'Standard' });
  ligasCache = lista;
  return { ligas: lista, escolhida: cfg.liga || null };
}
const ligaInfo = id => (ligasCache || []).find(l => l.id === id) || null;
let tradeApi = null;
const trade = () => tradeApi || (tradeApi = require('./trade').criarTrade({ pastaUsuario: app.getPath('userData'), versao: app.getVersion() }));
// Conta do trade (Ajustes → Conta do trade): login na página oficial numa sessão própria (src/conta-poe.js)
let contaApi = null;
const contaTrade = () => contaApi || (contaApi = require('./conta-poe').criarConta({ versao: app.getVersion(), screen, escalaPerto: Escala.escalaPerto, aoMudar: st => { if (painel && !painel.isDestroyed()) painel.webContents.send('contaTrade', st); if (pcApi) pcApi.contaMudou(st); } }));
ipcMain.handle('contaTrade', (_, acao) => acao === 'entrar' ? contaTrade().entrar() : acao === 'sair' ? contaTrade().sair() : acao === 'conferir' || !contaTrade().estado().conferido ? contaTrade().conferir() : contaTrade().estado());
const priceCheck = () => pcApi || (pcApi = require('./price-check').criarPriceCheck({ arqDado, conta: contaTrade(), abrirConta: () => { criarPainel(); if (painel) { painel.show(); painel.focus(); painel.webContents.executeJavaScript(`window.irGuia && window.irGuia('ajustes', 'sec-conta-trade')`); } }, precos: precos(), trade: trade(), cfg: () => cfg, listaLigas, ligaInfo: id => ligaInfo(id), definirLiga: id => { cfg.liga = id; salvarCfg(); }, aoChecar: ev => { cfg.lootDia = Farm.registrarLoot(cfg.lootDia, ev); salvarCfg(); enviar(); }, aoLer: marcarIdiomaItem, pastaApp: RAIZ, preload: path.join(__dirname, 'preload.js'), abrirEconomia: (cat, id) => { criarPainel(); if (painel) { painel.show(); painel.webContents.executeJavaScript(`window.irGuia && window.irGuia('economia'); setTimeout(() => window.economiaAbrirItem && window.economiaAbrirItem(${JSON.stringify(cat)}, ${JSON.stringify(id)}), 400)`); } } }));
// Comparar item (atalho compararItem, só com o jogo na frente): ver src/comparar-item.js. A cópia do item é a mesma do
// Price check (uma tecla = uma cópia); a conta é do motor do PoB com a build do Drop Builder, sem mudar a build.
let cmpApi = null;
const comparador = () => cmpApi || (cmpApi = require('./comparar-item').criarComparador({ aoLer: marcarIdiomaItem,
  builder: { acao: (c, d) => builder.acao(c, d), calcular: e => builder.calcular(e) }, cfg: () => cfg, preload: path.join(__dirname, 'preload.js'),
  copiar: () => priceCheck().copiarItem(),
  dados: () => { const t = lerItensPt(); let nomesEn = {}; try { for (const [en, pt] of Object.entries(precos().nomes() || {})) nomesEn[pt] = en; } catch {} return { moldes: t.moldes || {}, bases: t.bases || {}, nomesEn }; },
  buildAtiva: () => (Array.isArray(cfg.dropBuilds) ? cfg.dropBuilds : []).find(b => b.id === cfg.dropBuildAtiva) || null
}));
ipcMain.handle('comparar', (_, acao, a) => comparador().acao(acao, a));
ipcMain.handle('precos', async (_, acao, a, b) => {
  if (acao === 'ligas') return precos().ligas(!!a);
  // a liga em que o jogador joga é UMA só no app (Economia, Price check e busca no trade): cfg.liga
  if (acao === 'liga') { if (!ligasCache) await listaLigas().catch(() => {}); const esc = a || cfg.liga, inf = ligaInfo(esc); return precos().liga(inf ? inf.precoDe : esc, !!b).then(r => ({ ...r, ligaEscolhida: esc || r.dados.liga, ligaInfo: inf })); }
  if (acao === 'addPrivada') { const id = String(a || '').trim().slice(0, 80); if (id) { cfg.ligasPrivadas = [...new Set([...(cfg.ligasPrivadas || []), id])]; cfg.liga = id; salvarCfg(); } return listaLigas(); }
  if (acao === 'definirLiga') { cfg.liga = String(a || '').slice(0, 80) || undefined; salvarCfg(); return true; }
  if (acao === 'listaLigas') return listaLigas();
  if (acao === 'nomes') return precos().nomes();
  if (acao === 'pcAcao') return priceCheck().acao(a, b);
  return null;
});
// Drop Builder · Custo Total Estimado da Build (src/custo-build.js): price check de todos os itens, sem janela
let custoApi = null;
const custoBuild = () => custoApi || (custoApi = require('./custo-build').criarCustoBuild({
  precos: precos(), trade: trade(),
  ligaDePreco: () => { const inf = ligaInfo(cfg.liga); return inf ? inf.precoDe : (cfg.liga || 'Standard'); },
  ligaDoTrade: () => { const inf = ligaInfo(cfg.liga); return inf && !inf.trade ? inf.precoDe : (cfg.liga || 'Standard'); }
}));
ipcMain.handle('custoBuild', async (ev, itens) => {
  // a tela recebe o andamento ("Lendo N de M") enquanto o trade responde
  const andar = (feitos, total, parcial) => { try { if (!ev.sender.isDestroyed()) ev.sender.send('custoProgresso', { feitos, total, parcial }); } catch {} };
  try { if (!ligasCache) await listaLigas().catch(() => {}); return await custoBuild().estimar(Array.isArray(itens) ? itens.slice(0, 40) : [], andar); }
  catch (e) { return { erro: String(e.message || e) }; }
});
// retrato da ascendência (ou da classe) para o centro da árvore de passivas: o arquivo "<Nome> portrait.png" da wiki
// do PoE2 (poe2wiki.net), baixado uma vez e guardado em <dados>/retratos; sem internet, a árvore fica sem ele
const PASTA_RETRATOS = () => path.join(app.getPath('userData'), 'retratos');
const pedindoRetrato = new Map();
ipcMain.handle('retrato', async (_, nome) => {
  nome = String(nome || '').trim(); if (!/^[A-Za-z' -]{2,40}$/.test(nome)) return null;
  const arq = path.join(PASTA_RETRATOS(), nome.replace(/[^A-Za-z]/g, '_') + '-v3.jpg');   // v3: a arte oficial inteira (personagem de corpo todo)
  if (fs.existsSync(arq)) return pathToFileURL(arq).href;
  if (!pedindoRetrato.has(nome)) pedindoRetrato.set(nome, (async () => {
    try {
      // a arte oficial da ascendência (a cena inteira, com o personagem de corpo todo); classe sem ascendência usa a
      // arte da classe; por último o retrato pequeno
      let url = null;
      for (const arqWiki of [nome + ' official art.jpg', nome + ' character class.jpg', nome + ' portrait.png']) {
        const j = await pegarJson('https://www.poe2wiki.net/api.php?format=json&action=query&prop=imageinfo&iiprop=url&iiurlwidth=640&titles=' + encodeURIComponent('File:' + arqWiki));
        const ii = (Object.values((j.query || {}).pages || {})[0] || {}).imageinfo; url = ii && (ii[0].thumburl || ii[0].url); if (url) break;
      }
      if (!url || !/^https:\/\/(www\.)?poe2wiki\.net\//.test(url)) return null;
      const r = await fetch(url, { headers: UA_GUIA }); if (!r.ok) return null;
      fs.mkdirSync(PASTA_RETRATOS(), { recursive: true }); fs.writeFileSync(arq, Buffer.from(await r.arrayBuffer()));
      return pathToFileURL(arq).href;
    } catch { return null; } finally { pedindoRetrato.delete(nome); }
  })());
  return pedindoRetrato.get(nome);
});
// tradução dos itens (EN ↔ PT-BR): a baixada em Ajustes (dados do usuário) vale mais que a que vem com o app
let itensPtCache = null;
const ARQ_ITENS_PT = () => path.join(PASTA_DADOS(), 'itens-pt.json');
// A tradução vem SÓ de banco de dados públicos (POE2WAY, com os textos oficiais do jogo). O app não lê os arquivos do
// jogo instalado: a GGG proíbe apps que interagem com o jogo ou com os arquivos dele (Termos de Uso 7b, 7c, 7i).
// Pacotes antigos que versões anteriores tiraram do jogo (origem 'jogo', itens-<idioma>.json) são apagados ao abrir.
const IDIOMAS_ANTIGOS = ['es', 'fr', 'de', 'ru', 'ja', 'ko', 'th', 'zh-TW'];
function apagarTraducaoDoJogo() {
  try { const t = JSON.parse(fs.readFileSync(ARQ_ITENS_PT(), 'utf8')); if (t && t.origem === 'jogo') fs.rmSync(ARQ_ITENS_PT(), { force: true }); } catch {}
  for (const c of IDIOMAS_ANTIGOS) { try { fs.rmSync(path.join(PASTA_DADOS(), 'itens-' + c + '.json'), { force: true }); } catch {} }
  try { fs.rmSync(path.join(PASTA_DADOS(), 'dat-schema.json'), { force: true }); } catch {}
}
// liberados por enquanto: os outros idiomas aparecem no menu, apagados, até ficarem prontos
const IDIOMAS_LIBERADOS = ['pt', 'en'];
const idiomaJogo = () => IDIOMAS_LIBERADOS.includes(cfg.idiomaJogo) ? cfg.idiomaJogo : (cfg.idioma === 'en' ? 'en' : 'pt');
// pacote de tradução em uso (PT-BR e EN): o que o usuário baixou do POE2WAY ou o que vem com o app
// a tradução baixada mais nova (botão Atualizar tradução ou Atualizar Banco de Dados) e, por último, a do app
function itensPtArquivos() {
  const mt = f => { try { return fs.statSync(f).mtimeMs; } catch { return 0; } };
  const meus = [ARQ_ITENS_PT(), path.join(banco().PASTA, 'itens-pt.json')].filter(mt).sort((a, b) => mt(b) - mt(a));
  return [...meus, path.join(RAIZ, 'data', 'itens-pt.json')];
}
function lerItensPt() {
  if (!itensPtCache) { for (const f of itensPtArquivos()) { try { const t = JSON.parse(fs.readFileSync(f, 'utf8')); if (t && t.origem === 'jogo') continue; itensPtCache = t; break; } catch {} } }
  return itensPtCache || { bases: {}, moldes: {} };
}
ipcMain.handle('itensPt', () => lerItensPt());
ipcMain.handle('traducaoInfo', () => { const t = lerItensPt(); return { data: t.gerado || '', versao: t.versao || '', vista: cfg.traducaoVista || 0, doSite: !!t.arvores, origem: t.arvores ? 'site' : '', jogo: false, mudou: false, nomes: Object.keys(t.bases || {}).length, linhas: Object.keys(t.moldes || {}).length }; });
// Ajustes → "Atualizar tradução PT-BR / EN-US": baixa de novo os textos dos itens nos dois idiomas (um só pacote:
// o inglês reconhece a linha do item, o português é o que aparece) e guarda nos dados do usuário
const tradAtual = { rodando: false, feito: 0, total: 0, erro: '', fim: null };
async function atualizarTraducaoFn(idioma) {
  if (tradAtual.rodando) return { ...tradAtual };
  const { gerarTraducaoItens, versaoDoSite, TOTAL } = require('./traducao-itens');
  Object.assign(tradAtual, { rodando: true, idioma, feito: 0, total: TOTAL, erro: '', fim: null, emDia: false });
  const avisar = () => { for (const w of [painel]) if (w && !w.isDestroyed()) w.webContents.send('traducao', { ...tradAtual }); };
  avisar();
  try {
    const atual = lerItensPt(), versao = await versaoDoSite().catch(() => '');
    if (versao && atual.versao === versao && atual.arvores && (Date.now() - Date.parse(atual.gerado || 0)) < 30 * 86400e3) {
      tradAtual.emDia = true; tradAtual.fim = { bases: Object.keys(atual.bases || {}).length, linhas: Object.keys(atual.moldes || {}).length, data: atual.gerado, versao };
      cfg.traducaoVista = Date.now(); salvarCfg(); tradAtual.rodando = false; avisar(); return { ...tradAtual };
    }
    const craft = banco().lerDado('craft.json') || JSON.parse(fs.readFileSync(arqDado('craft.json'), 'utf8'));
    const r = await gerarTraducaoItens({ craft, pausa: 1500, aviso: a => { if (a.feito) { tradAtual.feito = a.feito; tradAtual.total = a.total; avisar(); } } });
    r.versao = versao;
    fs.mkdirSync(PASTA_DADOS(), { recursive: true });
    fs.writeFileSync(ARQ_ITENS_PT(), JSON.stringify(r));
    itensPtCache = null; craftCache = null;
    tradAtual.fim = { bases: Object.keys(r.bases).length, linhas: Object.keys(r.moldes).length, data: r.gerado, versao };
    cfg.traducaoVista = Date.now(); salvarCfg(); dadosVer++; enviar();
  } catch (e) { tradAtual.erro = String(e && e.message || e).slice(0, 300); }
  tradAtual.rodando = false; avisar();
  return { ...tradAtual };
}
ipcMain.handle('atualizarTraducao', (_, idioma) => atualizarTraducaoFn(idioma));
ipcMain.handle('craft', () => {
  if (!craftCache) {
    try {
      craftCache = banco().lerDado('craft.json') || JSON.parse(fs.readFileSync(arqDado('craft.json'), 'utf8'));
      // a descrição em PT-BR de cada currency e presságio vem do texto oficial do jogo em português
      const pt = lerDescricoes().pt, trSite = lerItensPt(true).bases || {};
      for (const o of [...(craftCache.acoes || []), ...(craftCache.omens || []), ...(craftCache.runas || [])]) if (o.nome && trSite[o.nome.en]) o.nome = { ...o.nome, pt: trSite[o.nome.en] };
      for (const o of [...(craftCache.acoes || []), ...(craftCache.omens || [])]) if (o.nome && pt[o.nome.en]) o.desc = { ...(o.desc || {}), pt: pt[o.nome.en] };
      // joias únicas (data/unicos.json): nome, base, modificadores e listas de sorteio
      try { const u = JSON.parse(fs.readFileSync(path.join(RAIZ, 'data', 'unicos.json'), 'utf8')); craftCache.unicos = u.unicos || []; craftCache.poolsUnicos = u.pools || {}; } catch { craftCache.unicos = []; craftCache.poolsUnicos = {}; }
      // os outros únicos (armas, armaduras, acessórios e joias que faltam): do catálogo do banco de dados (Atualizar
      // Banco de Dados, ou o que vem com o app). Cada um entra na base dele; o nome repetido das joias acima fica de fora
      try {
        const cat = banco().catalogo(), lista = (cat && cat.categorias && cat.categorias.unicos) || [];
        const porNome = new Map(craftCache.bases.map(b => [b.nome && b.nome.en, b])), ja = new Set(craftCache.unicos.map(u => u.nome && u.nome.en));
        for (const u of lista) {
          const nome = u.nome && u.nome.en, base = porNome.get(u.base && u.base.en); if (!nome || !base || ja.has(nome)) continue; ja.add(nome);
          const en = (u.linhas && u.linhas.en) || [], ptL = (u.linhas && u.linhas.pt) || [];
          craftCache.unicos.push({ id: 'u-' + u.id, nome: { en: nome, pt: trSite[nome] || (u.nome.pt !== nome && u.nome.pt) || nome }, base: base.id,
            icone: /^Art\//.test(u.icone || '') ? u.icone : base.icone, linhas: en.map((l, i) => ({ en: l, pt: ptL[i] && ptL[i] !== l ? ptL[i] : null })), sabor: u.sabor || '', nivel: u.nivel || null, doBanco: true });
        }
      } catch {}
      // Joia Atemporal (Timeless Jewel): base só de joia única (sem modificadores para craftar); entra no fim da lista para
      // não mudar o número das outras bases
      if (!craftCache.bases.some(b => b.id === 'Metadata/Items/Jewels/JewelTimeless')) {
        const dia = craftCache.bases.find(b => b.id === 'Metadata/Items/Jewels/JewelDiamond') || {};
        craftCache.bases.push({ id: 'Metadata/Items/Jewels/JewelTimeless', cls: 'jewels', classe: dia.classe || { en: 'Jewels', pt: 'Joias' }, nome: { en: 'Timeless Jewel', pt: 'Joia Atemporal' }, tags: ['default', 'jewel'],
          eq: { maxQuality: 0, socketLevels: [], implicitStats: [] }, implicitos: { en: [], pt: [] }, mods: [], enchants: [], icone: dia.icone, stats: {}, req: {}, soUnico: true });
      }
      // patuás (data/patuas.json): os 6 encaixes de patuá do Equipamento
      try { craftCache.patuas = JSON.parse(fs.readFileSync(path.join(RAIZ, 'data', 'patuas.json'), 'utf8')).patuas || []; } catch { craftCache.patuas = []; }
      // runas e núcleos não têm texto de efeito: monta "Armas: ... · Armaduras: ..." com os efeitos de cada tipo de item
      const runas = new Map(Object.values(craftCache.runas || {}).map(r => [r.id, r]));
      const ARMAS = /swords|axes|maces|spears|daggers|quarterstaves|flails|bows|crossbows|talismans/;
      const grupo = (cls, l) => cls.some(c => /wands|staves/.test(c) && !/quarterstaves/.test(c)) ? (l === 'pt' ? 'Cajados e varinhas' : 'Wands and staves')
        : cls.some(c => ARMAS.test(c)) ? (l === 'pt' ? 'Armas' : 'Weapons') : cls.length ? (l === 'pt' ? 'Armaduras' : 'Armour') : '';
      const efeito = (ef, l) => ((ef.mostra || {})[l] || []).map(x => x.text.replace(/\{(\d+)(:\+[^}]*)?\}/g, (m, i, sn) => { const st = ef.stats[x.stats[+i]] || ef.stats[+i]; const v = st ? (st[1] === st[2] ? st[1] : `(${st[1]}–${st[2]})`) : m; return sn && st && !(st[1] < 0) ? '+' + v : v; })).join(', ');
      for (const o of craftCache.acoes || []) {
        const r = o.gear && runas.get(o.gear.socketable); if (!r || (o.desc && o.desc.en)) continue;
        const d = l => (r.efeitos || []).map(ef => { const t = efeito(ef, l), g = grupo(ef.classes || [], l); return t ? (g ? g + ': ' + t : t) : ''; }).filter(Boolean).join(' · ');
        o.desc = { en: d('en'), pt: d('pt') || d('en') };
      }
    } catch { craftCache = null; }
  }
  return craftCache;
});
// inventário do Crafting (itens criados, clonados e equipados): arquivo próprio, gravado do mesmo jeito seguro dos
// ajustes (temporário + troca de uma vez, com a versão anterior em .bak)
const ARQ_INV = () => path.join(app.getPath('userData'), 'craft-inventario.json');
// o inventário vale só para a sessão: ao abrir o DropQuest, o da sessão anterior vai para craft-inventario-ultima-sessao.json
// e o Crafting começa vazio (fechar só a janela não apaga: o app continua aberto na bandeja)
let invSessaoNova = false;
function novaSessaoInv() {
  if (invSessaoNova) return; invSessaoNova = true;
  try { if (fs.existsSync(ARQ_INV())) fs.copyFileSync(ARQ_INV(), path.join(app.getPath('userData'), 'craft-inventario-ultima-sessao.json')); } catch {}
  for (const a of [ARQ_INV(), ARQ_INV() + '.bak', ARQ_INV() + '.tmp']) { try { fs.rmSync(a, { force: true }); } catch {} }
}
ipcMain.handle('craftInv', (_, acao, dadosInv) => {
  if (acao === 'backup') { try { if (fs.existsSync(ARQ_INV())) fs.copyFileSync(ARQ_INV(), path.join(app.getPath('userData'), 'craft-inventario-backup.json')); return true; } catch { return false; } }
  if (acao === 'ler') { novaSessaoInv(); for (const a of [ARQ_INV(), ARQ_INV() + '.bak']) { try { return JSON.parse(fs.readFileSync(a, 'utf8')); } catch {} } return null; }
  if (acao === 'gravar' && dadosInv && typeof dadosInv === 'object') {
    novaSessaoInv();
    const txt = JSON.stringify(dadosInv); if (txt.length > 20e6) return false;
    try { fs.writeFileSync(ARQ_INV() + '.tmp', txt); if (fs.existsSync(ARQ_INV())) fs.copyFileSync(ARQ_INV(), ARQ_INV() + '.bak'); fs.renameSync(ARQ_INV() + '.tmp', ARQ_INV()); return true; } catch { return false; }
  }
});
// Clonar item: o texto que o jogo copia com Ctrl+C (só quando o jogador aperta o botão; nada é lido sozinho)
ipcMain.handle('copiarTexto', (_, t) => { clipboard.writeText(String(t || '').slice(0, 20000)); return true; });
ipcMain.handle('itemCopiado', () => { const t = clipboard.readText() || ''; return /^Item Class:|^Rarity:/m.test(t) ? t.slice(0, 20000) : ''; });
// importar build (arquivo .zip ou .build do planejador do jogo, ex.: "Download Build File" do Mobalytics)
async function importarBuild(caminhos) {
  const gemas = JSON.parse(fs.readFileSync(arqDado('gemas.json'), 'utf8'));
  const b = await require('./importar-build').importar(caminhos, PASTA_BUILDS(), gemas, lerArvore());
  // a árvore do Atlas que veio no arquivo (cada variante com os nós pegos): aparece na aba Árvore do Atlas
  try { const at = atlasDosArquivos(caminhos); if (at.variantes.length) { b.atlas = at.variantes; gravarJson(path.join(PASTA_BUILDS(), b.id + '.json'), b, 1); } } catch {}
  buildsCache = lerBuilds(); dadosVer++; enviar();
  // ícones que só se acharam ao completar as gemas (gemas novas, habilidades da ascendência): baixa agora
  const bb = buildsCache.find(x => x.id === b.id); if (bb) require('./importar-build').baixarIcones({ atos: bb.atos || {}, endgame: [], arvore: {} }, path.join(PASTA_BUILDS(), 'icones'), null).then(() => { dadosVer++; enviar(); }).catch(() => {});
  return { ok: true, id: b.id, nome: b.nome, atos: Object.keys(b.atos) };
}
// JSON do planejador do jogo COLADO (poe.ninja "Export Build Planner file", Mobalytics…): o mesmo arquivo .build,
// só que em texto. Entra em Builds Importadas e vira código do PoB (árvore e gemas) para o Drop Builder
// Drop Builder: botão "Abrir arquivo .build" — escolhe o arquivo do planejador (.build/.builder/.json, ou o .zip do
// Mobalytics com vários) e devolve o texto; a tela segue o mesmo caminho do JSON colado
ipcMain.handle('lerArquivoBuild', async () => {
  const r = await dialog.showOpenDialog(painel, { title: 'Abrir arquivo de build (.build, .builder, .json ou .zip)', filters: [{ name: 'Build', extensions: ['build', 'builder', 'json', 'zip'] }], properties: ['openFile'] });
  if (r.canceled || !r.filePaths.length) return { cancelado: true };
  try {
    const c = r.filePaths[0], buf = fs.readFileSync(c);
    if (/\.zip$/i.test(c)) { const a = require('./importar-build').lerZip(buf); if (!a.length) return { erro: 'zip-sem-build' }; return { texto: a[a.length - 1].texto, nome: path.basename(c) }; }
    return { texto: buf.toString('utf8').replace(/^\uFEFF/, ''), nome: path.basename(c) };
  } catch (e) { return { erro: String(e.message || e) }; }
});
ipcMain.handle('importarBuildTexto', async (_, texto) => {
  try {
    const t = String(texto || '').trim(); let j; try { j = JSON.parse(t); } catch { return { erro: 'json-invalido' }; }
    if (!j || !(Array.isArray(j.passives) || Array.isArray(j.skills))) return { erro: 'json-sem-build' };
    const nome = String(j.name || 'Build').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60) || 'Build';
    const pasta = path.join(app.getPath('temp'), 'dropquest-json'); fs.mkdirSync(pasta, { recursive: true });
    const arq = path.join(pasta, nome + '.build'); fs.writeFileSync(arq, t);
    const r = await importarBuild([arq]); try { fs.unlinkSync(arq); } catch {}
    if (!r || !r.ok) return { erro: (r && r.erro) || 'falhou' };
    if (!builder) return { ok: true, id: r.id, nome: r.nome, semMotor: true };
    const p = await buildParaPob(r.id);
    return { ok: true, id: r.id, nome: p.nome, codigo: p.codigo, gemasFora: p.gemasFora || [] };
  } catch (e) { return { erro: String(e && e.message || e).slice(0, 300) }; }
});
ipcMain.handle('importarBuild', async () => {
  const r = await dialog.showOpenDialog(painel, { title: 'Importar build (.zip ou .build)', filters: [{ name: 'Build', extensions: ['zip', 'build', 'builder', 'json'] }], properties: ['openFile', 'multiSelections'] });
  if (r.canceled || !r.filePaths.length) return { ok: false };
  try { return await importarBuild(r.filePaths); } catch (e) { return { ok: false, erro: e.message }; }
});
// deletar uma build: a importada vai para a Lixeira do Windows (dá para recuperar); a que vem com o app só some da lista
ipcMain.handle('apagarBuild', async (_, id) => {
  const b = buildsCache.find(x => x.id === id); if (!b) return { ok: false };
  if (b._usuario && b._arquivo) { try { await shell.trashItem(b._arquivo); } catch { try { fs.rmSync(b._arquivo, { force: true }); } catch (e) { return { ok: false, erro: e.message }; } } }
  else { cfg.buildsOcultas = [...new Set([...(cfg.buildsOcultas || []), id])]; }
  if (cfg.buildAtiva === id) cfg.buildAtiva = null;
  if (/^db-/.test(id)) { const db = (cfg.dropBuilds || []).find(x => 'db-' + x.id === id); if (db) db.semEspelho = true; }   // não volta sozinho no próximo salvar
  // a fase escolhida e as gemas marcadas saem junto (uma build nova com o mesmo nome começa limpa)
  if (cfg.buildFase) delete cfg.buildFase[id];
  if (cfg.gemasPegas) delete cfg.gemasPegas[id];
  if (cfg.gemasBase) delete cfg.gemasBase[id];
  buildsCache = lerBuilds(); dadosVer++; salvarCfg(); enviar();
  return { ok: true };
});

// ==============================================================================================================
// 4. Estado ao vivo: leitura do log, cronômetro do mapa, marcos e envio do estado para as telas
// ==============================================================================================================
// ---------- estado ao vivo ----------
const vivo = { troca: null, marcos: [], marcosNovos: 0, foco: 'outro', jogoFrente: null, jogo: false, controle: null, lendo: false, caminho: '', area: '', nivelArea: null, areaId: '', personagem: '', classe: '', nivel: null };
const log = new LogWatcher();
// cronômetro do mapa (só na memória; os recordes de cada área ficam nos ajustes, em temposMapa)
let timerMapa = null;
// Drop Atlas: métricas dos mapas do Atlas (src/map-device.js); o histórico fica nos ajustes, em mapDevice
let mapDevice = null;
// Drop Builder: o motor do Path of Building PoE2 (src/builder), instalado nos dados do app e rodando num processo à parte
let builder = null;
const ehCidade = nome => /hideout|esconderijo/i.test(nome) || (campanha && campanha.cidades.has(norm(nome)));
// Iniciante: o que aconteceu desde a última cidade (níveis, áreas, quests importantes), para as sugestões do Jarvimp
const ctxIni = new ContextoIniciante();
function iniEntrou(nome, hora) { ctxIni.entrou(nome, ehCidade(nome), vivo.nivel ?? null, hora || Date.now()); vivo.ini = ctxIni.estado(); }
function timerEntrou(nome) { if (!timerMapa) return; if (timerMapa.entrou(nome, ehCidade(nome), Date.now())) salvarCfg(); }
log.on('status', s => { vivo.lendo = s.lendo; vivo.caminho = s.caminho; enviar(); });
log.on('inicial', u => {
  if (u.area) { vivo.area = u.area.nome; iniEntrou(u.area.nome); }   // conta a partir de agora (não dispara o "ficou preso?" na hora)
  // app aberto com você já dentro de um mapa (entrou há pouco): o cronômetro começa agora
  if (u.area && timerMapa && !timerMapa.area && Date.now() - u.area.hora < 120e3) timerEntrou(u.area.nome);
  if (u.gerada) { vivo.nivelArea = u.gerada.nivelArea; vivo.areaId = u.gerada.id; }
  if (u.nivel) { vivo.personagem = u.nivel.personagem; vivo.classe = u.nivel.classe; vivo.nivel = u.nivel.nivel; }
  enviar();
});
log.on('evento', e => {
  if (e.tipo === 'gerada' && dados.porId[e.id] && campanha.entrou(dados.porId[e.id], e.hora)) salvarCfg();
  if (e.tipo === 'area') { vivo.area = e.nome; iniEntrou(e.nome, e.hora); const r = campanha.entrou(e.nome, e.hora); if (r === 'fim') fimDaCampanha(e.hora); else if (r) salvarCfg(); timerEntrou(e.nome); }
  else if (e.tipo === 'gerada') { vivo.nivelArea = e.nivelArea; vivo.areaId = e.id; }
  if (mapDevice) { if (e.tipo === 'gerada' && mapDevice.gerou(e.id, e.nivelArea, e.hora, e.seed)) salvarCfg(); else if (e.tipo === 'area') mapDevice.entrou(e.nome, e.hora); }
  // entrou num mapa do Atlas com "HUD do Drop Atlas automático" ligado: o HUD passa para o par Drop Atlas
  if (mapDevice && e.tipo === 'gerada' && cfg.hud.autoAtlas && cfg.hud.par !== 'atlas' && (mapDevice.estado() || {}).atual) {
    cfg.hud.par = 'atlas'; cfg.hud.tela = 'atlas'; vivo.troca = { por: 'mouse', hora: Date.now() }; salvarCfg(); montarMenu();
  }
  // troca de personagem: o nome vem na linha "Fulano (Classe) is now level N" (vale na hora, outro nome = outro personagem);
  // personagem NOVO: o jogo gera a primeira área (The Riverbank, G1_1) no nível 1 = começa do zero, sem esperar subir de nível
  else if (e.tipo === 'nivel') { vivo.personagem = e.personagem; vivo.classe = e.classe; vivo.nivel = e.nivel; vivo.persNovo = false; }
  if (e.tipo === 'gerada' && e.id === 'G1_1' && e.nivelArea === 1 && !(vivo.persNovo)) { vivo.personagem = null; vivo.classe = null; vivo.nivel = 1; vivo.persNovo = true; }
  enviar();
});

// selo de versão oficial: o app instalado guarda de onde vêm as atualizações (app-update.yml)
// repositório oficial (renomeado de guia-poe2-mano-imp para DropQuest; os dois nomes valem)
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
    plataforma: process.platform,
    vivo, cfg: { tamanhoApp: cfg.tamanhoApp, tamanhoAuto: Escala.escalaAuto(areaJogo()), nuvem: cfg.nuvem || { ativo: false }, jogo: cfg.jogo, idioma: cfg.idioma, idiomaJogo: idiomaJogo(), idiomaItem: cfg.idiomaItem || null, logPath: cfg.logPath, hud: cfg.hud, buildAtiva: cfg.buildAtiva, buildFase: cfg.buildFase || {}, nivel: Niveis.normalizar(cfg.nivel), nivelEscolhido: !!cfg.nivel, telasLiberadas: Niveis.limparLiberadas(cfg.telasLiberadas), estrategia: cfg.estrategia || null, loot: Farm.lootDeHoje(cfg.lootDia), resumoBuild: cfg.resumoBuild || null, gemasPegas: cfg.gemasPegas || {}, gemasBase: cfg.gemasBase || {}, atalhos: cfg.atalhos, atualizarSozinho: cfg.atualizarSozinho, controle: cfg.controle, speedrun: cfg.speedrun, mapeamento: mapeamento(), perfilAtivo: cfg.perfilAtivo || 'poe2', barra: cfg.barra || { ligada: true, opacidade: 1 } },
    parciais: campanha.parciais(), ultimaCorrida, treinos, timerMapa: timerMapa ? timerMapa.estado() : null, mapDevice: mapDevice ? mapDevice.estado() : null, builder: builder ? builder.estado() : null, temposMapa: cfg.temposMapa || {},
    campanha: campanha.estado(), atualizacao: atual, appAtual, intro, origem: ORIGEM.v || (ORIGEM.v = origemApp()), dadosVer, bancoVer, agora: Date.now()
  };
}
// a parte grande (atos, áreas, chefes, builds) só vai para as telas quando muda
function pacoteDados() {
  const c = dados.campanha;
  return { ver: dadosVer, atos: c.atos, versao: c.versao, fonte: c.fonte, fonteEn: c.fonte_en, areas: dados.areas, chefes: dados.chefes, pastaDadosUrl: pathToFileURL(PASTA_DADOS()).href, meta: dados.meta, builds: buildsCache.filter(b => !(cfg.buildsOcultas || []).includes(b.id)), ptGemas: { ...Object.fromEntries(gemasDoCatalogo().filter(x => x.pt).map(x => [x.n, x.pt])), ...lerTraducoes().gemas, ...(lerItensPt(true).bases || {}) }, ascPt: lerTraducoes().asc, pastaBuilds: PASTA_BUILDS(), pastaBuildsUrl: pathToFileURL(PASTA_BUILDS()).href };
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
        vivo.marcos = vivo.marcos.slice(0, 12); vivo.marcosNovos++; ctxIni.marco(); vivo.ini = ctxIni.estado();
      }
    }
  }
  feitosAntes = agora;
}
let enviarPend = null;
function enviar() {
  if (enviarPend) return;
  enviarPend = setTimeout(() => { enviarPend = null; enviarJa(); }, 30);
}
function enviarJa() {
  checarMarcos();
  const e = estadoCompleto();
  for (const w of [painel, hud, introJan, barraJan]) if (w && !w.isDestroyed()) w.webContents.send('estado', e);
}

// ==============================================================================================================
// 5. Corrida e cronômetros: speedrun, treinos e pares de telas do HUD
// ==============================================================================================================
// ---------- speedrun ----------
// A corrida atual fica só até o fim da campanha. No fim, se for o melhor tempo (ou o primeiro), os tempos de cada ato
// viram a referência; depois a corrida é apagada. A referência é a única coisa guardada e tem botão para apagar.
let ultimaCorrida = null; // só na memória: some ao fechar o app
function fimDaCampanha(hora, completa = true) {
  const parc = campanha.parciais(hora), total = hora - campanha.inicio;
  const ref = cfg.speedrun.ref;
  const recorde = completa && (!ref || total < ref.total);
  ultimaCorrida = completa ? { total, parciais: parc, recorde, refAntes: ref ? ref.total : null } : null;
  if (cfg.speedrun.ativo && recorde) cfg.speedrun.ref = { total, atos: parc, marcas: { ...campanha.marcas } };
  campanha.zerar(); salvarCfg(); enviar();
}
// ---------- cronômetros de treino ----------
// Ficam só na memória: zeram sempre que o app abre ou atualiza. Vários ao mesmo tempo, cada um com pausar/continuar/resetar/deletar.
let treinos = [], proxTreino = 1;
ipcMain.handle('treino', (_, acao, id) => {
  const agora = Date.now(), t = treinos.find(x => x.id === id);
  if (acao === 'adicionar') treinos.push({ id: proxTreino, nome: 'Treino ' + proxTreino++, acumulado: 0, desde: agora });
  else if (/^corrida-/.test(acao)) acaoCorrida(acao.slice(8), agora);
  else if (t && acao === 'pausar' && t.desde) { t.acumulado += agora - t.desde; t.desde = null; }
  else if (t && acao === 'continuar' && !t.desde) t.desde = agora;
  else if (t && acao === 'resetar') { t.acumulado = 0; t.desde = t.desde ? agora : null; }
  else if (t && acao === 'deletar') treinos = treinos.filter(x => x !== t);
  salvarCfg(); enviar();
});
// Modos do HUD: campanha (o passo atual), build (as gemas) e timer (só o tempo da campanha e o de cada ato).
// O tempo da campanha conta com o speedrun ligado ou no modo Só timer; sair do modo timer não apaga a corrida.
// HUD: o jogador escolhe um par de telas e a troca alterna só entre as duas.
//   iniciante = campanha + build      correr = build + corrida
// telas do HUD em pares (Ctrl+F4 troca entre as duas): o par Drop Atlas é o dos mapas do Atlas
const PARES = { iniciante: ['campanha', 'build'], correr: ['build', 'corrida'], atlas: ['atlas', 'build'] };
function telasDoPar() { return PARES[cfg.hud.par] || PARES.iniciante; }
// troca para a outra tela do par; quem trocou (controle, teclado, mouse) vai junto: pelo controle as gemas já abrem
function trocarTela(por, tela) {
  const ts = telasDoPar();
  cfg.hud.tela = tela && ts.includes(tela) ? tela : ts[(ts.indexOf(cfg.hud.tela) + 1) % 2] || ts[0];
  vivo.troca = { por: por || 'mouse', hora: Date.now() };
}
// botão das gemas do jogo (o mesmo que abre as gemas no jogo): o HUD mostra a build do ato com tudo aberto;
// apertar de novo (fechou as gemas no jogo) volta para a tela de antes
function abrirGemasDoJogo() {
  if (vivo.gemasAbertas && cfg.hud.tela === 'build') { cfg.hud.tela = vivo.gemasAbertas; vivo.gemasAbertas = null; vivo.troca = { por: 'mouse', hora: Date.now() }; return; }
  vivo.gemasAbertas = cfg.hud.tela === 'build' ? telasDoPar().find(t => t !== 'build') : cfg.hud.tela;
  cfg.hud.tela = 'build'; vivo.troca = { por: 'controle', hora: Date.now() };
  if (!cfg.hud.visivel) alternarHud(true);
}
function cronometroLigado() { return !!(cfg.speedrun.ativo || cfg.hud.par === 'correr'); }
function sincronizarCronometro() { if (cronometroLigado() && !campanha.cronometro) campanha.ligarCronometro(true); }
// cronômetro do mapa: pausar, continuar, parar (grava agora) e recomeçar; apagar todos os recordes
// ---------- Drop Builder: árvore do Atlas da build ----------
// O código do PoB não traz a árvore do Atlas: ela vem dos sites (planner do Maxroll) ou do arquivo .build do
// Mobalytics. Ficam guardadas numa lista (dropbuilder-atlas-lista.json, "Árvores do Atlas"): cada uma com nome, link
// e as variantes; a escolhida é a que a aba mostra.
// Dados da árvore: data/atlas.json (ExileData, dados do jogo).
const ARQ_ATLAS_DB = () => path.join(app.getPath('userData'), 'dropbuilder-atlas.json');
let atlasDados = null;
const lerAtlas = () => atlasDados || (atlasDados = JSON.parse(fs.readFileSync(path.join(RAIZ, 'data', 'atlas.json'), 'utf8')));
ipcMain.handle('atlas', () => lerAtlas());
// Genesis Tree (árvore da liga Breach): data/genesis.json, gerado do ExileData por scripts/gerar-genesis.js
let genesisDados = null;
const lerGenesis = () => genesisDados || (genesisDados = JSON.parse(fs.readFileSync(path.join(RAIZ, 'data', 'genesis.json'), 'utf8')));
ipcMain.handle('genesis', () => lerGenesis());
const DQG = 'DQG1-';
const ARQ_GEN_SALVAS = () => path.join(app.getPath('userData'), 'genesis-salvas.json');
const lerGenesisSalvas = () => { try { const l = JSON.parse(fs.readFileSync(ARQ_GEN_SALVAS(), 'utf8')); return Array.isArray(l) ? l : []; } catch { return []; } };
// aceita código DQG1 (só a Genesis), DQA1 (estratégia inteira: usa a Genesis dela) ou link do planner do Maxroll
async function genesisDoTexto(txt) {
  const c = txt.replace(/\s+/g, '');
  if (c.startsWith(DQG)) { let j; try { j = JSON.parse(zlib.inflateRawSync(Buffer.from(c.slice(DQG.length).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString('utf8')); } catch { return { erro: 'codigo-invalido' }; } return { nome: String(j.n || ''), nos: resolverGenesis(j.g) }; }
  if (c.startsWith(DQA)) { try { const a = atlasDoCodigo(c); return { nome: a.nome, nos: a.genesis || [] }; } catch { return { erro: 'codigo-invalido' }; } }
  if (/maxroll\.gg\/poe2\//i.test(c)) { try { const a = await atlasDoMaxroll(txt.trim()); return { nome: a.nome, nos: a.genesis || [] }; } catch (e) { return { erro: String(e && e.message || e) }; } }
  return { erro: 'codigo-invalido' };
}
// lista de passivas da Genesis Tree → só as que existem na árvore atual, na ordem
const resolverGenesis = l => { const G = lerGenesis(), vis = new Set(); return (Array.isArray(l) ? l : []).map(Number).filter(h => G.nos[h] && G.nos[h][2] < 4 && !vis.has(h) && vis.add(h)).slice(0, 400); };
let mestresCache = null;
// Drop Atlas › Waystones: dados do jogo (mods de Waystone/Tábua, mapas, biomas) e os setups do jogador (variantes)
let waystonesCache = null;
const ARQ_WS = () => path.join(app.getPath('userData'), 'waystones-setups.json');
const lerWaystones = () => waystonesCache || (waystonesCache = (() => {
  let w; try { w = JSON.parse(fs.readFileSync(path.join(RAIZ, 'data', 'waystones.json'), 'utf8')); } catch { return null; }
  // filtros do trade de cada mod (scripts/gerar-waystones-trade.js): o botão "Abrir no trade" monta o link com eles
  try { const t = JSON.parse(fs.readFileSync(path.join(RAIZ, 'data', 'waystones-trade.json'), 'utf8')); w.trade = { mods: t.mods || {}, tabuas: t.tabuas || {} }; } catch { w.trade = { mods: {}, tabuas: {} }; }
  return w;
})());
// código DQW1- e importação do SET-UP do Maxroll: src/waystones-codigo.js (puro, testado em scripts/check.js)
const WSC = require('./waystones-codigo');
async function waystonesDoMaxroll(link) {
  const m = /maxroll\.gg\/poe2\/[a-z0-9-]*planner\/([a-z0-9]+)/i.exec(String(link)); if (!m) return { erro: 'link-invalido' };
  const r = await fetch('https://planners.maxroll.gg/profiles/poe2/' + m[1], { headers: { 'User-Agent': 'DropQuest (github.com/manoimp/DropQuest)' } }).catch(() => null);
  if (!r || !r.ok) return { erro: 'link-falhou' };
  let j, d; try { j = await r.json(); d = JSON.parse(j.data || '{}'); } catch { return { erro: 'link-falhou' }; }
  return WSC.doMaxroll(d, (lerWaystones() || {}).maxroll, j.name || '');
}
ipcMain.handle('waystones', async (_, acao, d) => {
  if (acao === 'dados') return lerWaystones();
  if (acao === 'ler') { try { return JSON.parse(fs.readFileSync(ARQ_WS(), 'utf8')); } catch { return null; } }
  if (acao === 'salvar') { try { gravarJson(ARQ_WS(), d); return true; } catch (e) { return false; } }
  if (acao === 'codigo') { const c = WSC.paraCodigo(d); return c ? { codigo: c } : { erro: 'vazio' }; }
  // importar: código DQW1-… ou link do planner do Maxroll → { variantes } (a tela junta às que já existem)
  if (acao === 'importar') {
    const txt = String(d || '').trim();
    if (txt.replace(/\s+/g, '').startsWith(WSC.DQW)) return WSC.doCodigo(txt);
    if (/maxroll\.gg\/poe2\//i.test(txt)) { try { return await waystonesDoMaxroll(txt); } catch { return { erro: 'link-falhou' }; } }
    return { erro: 'link-invalido' };
  }
  return null;
});
ipcMain.handle('mestresAtlas', () => mestresCache || (mestresCache = (() => { try { return JSON.parse(fs.readFileSync(path.join(RAIZ, 'data', 'mestres-atlas.json'), 'utf8')).habilidades || []; } catch { return []; } })()));
// notável com escolha (ex.: Overlord's Domain → Essences / Summoning Circle / Rogue Exiles): as opções vêm da página dele
// no poe2db (inglês e português), uma vez, e ficam guardadas em atlas-opcoes.json
const ARQ_OPCOES = () => path.join(app.getPath('userData'), 'atlas-opcoes.json');
let opcoesCache = null;
async function opcoesDoNo(nome) {
  if (!opcoesCache) { try { opcoesCache = JSON.parse(fs.readFileSync(ARQ_OPCOES(), 'utf8')); } catch { opcoesCache = {}; } }
  if (nome in opcoesCache) return opcoesCache[nome];
  const slug = nome.replace(/'/g, '').replace(/\s+/g, '_'), lista = {};
  for (const [l, pasta] of [['en', 'us'], ['pt', 'pt']]) {
    try {
      const r = await fetch('https://poe2db.tw/' + pasta + '/' + encodeURIComponent(slug), { headers: { 'User-Agent': 'DropQuest (github.com/manoimp/DropQuest)' } }); if (!r.ok) continue;
      const h = await r.text(), st = /<div class="Stats">([\s\S]*?)<\/div>\s*<\/div>/.exec(h), ul = st && /<ul>([\s\S]*?)<\/ul>/.exec(st[1]);
      if (ul) lista[l] = [...ul[1].matchAll(/<li>([\s\S]*?)<\/li>/g)].map(x => x[1].replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/&#39;|&#x27;/g, "'").replace(/&amp;/g, '&').replace(/\s+(map|hidden)\b.*$/i, '').replace(/\s+/g, ' ').trim());
    } catch {}
  }
  opcoesCache[nome] = lista.en ? lista : null;
  try { gravarJson(ARQ_OPCOES(), opcoesCache); } catch {}
  return opcoesCache[nome];
}
ipcMain.handle('atlasOpcoes', async (_, nomes) => { const o = {}; for (const n of (Array.isArray(nomes) ? nomes : []).slice(0, 40)) o[n] = await opcoesDoNo(String(n)); return o; });
const ARQ_ATLAS_LISTA = () => path.join(app.getPath('userData'), 'dropbuilder-atlas-lista.json');
function lerAtlasLista() {
  let L; try { L = JSON.parse(fs.readFileSync(ARQ_ATLAS_LISTA(), 'utf8')); } catch { L = null; }
  if (!L || !Array.isArray(L.lista)) {
    // a árvore única de antes vira o primeiro item da lista
    L = { ativa: null, lista: [] };
    try { const a = JSON.parse(fs.readFileSync(ARQ_ATLAS_DB(), 'utf8')); if (a && (a.variantes || []).length) { const id = 'at' + Date.now().toString(36); L.lista.push({ id, nome: String(a.fonte || 'Atlas').replace(/^Maxroll · /, ''), ...a }); L.ativa = id; } } catch {}
  }
  return L;
}
function guardarAtlasLista(L) { gravarJson(ARQ_ATLAS_LISTA(), L); return L; }
function resumoAtlasLista(L) { return { ativa: L.ativa, lista: L.lista.map(a => ({ id: a.id, nome: a.nome, link: a.link || '', fonte: a.fonte || '', propria: !!a.propria, quando: a.quando || 0, passivas: Math.max(0, ...(a.variantes || []).map(v => (v.nos || []).length)) })) }; }
function lerAtlasDb() { const L = lerAtlasLista(); return L.lista.find(a => a.id === L.ativa) || null; }
// lista de passivas do Atlas → ids da árvore (número ou nome interno); o que não existe na árvore atual é contado
function resolverAtlas(lista) {
  const A = lerAtlas(), porCod = new Map(Object.entries(A.nos).map(([h, n]) => [n[6], +h])), nos = new Set(); let fora = 0;
  for (const x of lista) { const v = typeof x === 'object' && x ? (x.id ?? x.hash ?? x.node) : x; const h = A.nos[v] ? +v : porCod.get(String(v)); if (h != null) nos.add(h); else fora++; }
  return { nos: [...nos], fora };
}
// Maxroll: maxroll.gg/poe2/planner/<id> → cada perfil e cada variante do Atlas ("history": números somam; {add, remove} muda)
// Código DropQuest da estratégia de Atlas ("DQA1-…"): para passar a estratégia para outro PC com o DropQuest.
// É o JSON da estratégia (nome, autor, dificuldade, categoria, notas, variantes com a ordem das passivas) comprimido em
// base64 padrão (+ e /: o WhatsApp e o Discord apagam "_"; o leitor aceita também os códigos antigos, com - e _). Ler aceita o código inteiro ou com espaços/quebras de linha no meio.
const DQA = 'DQA1-';
function atlasParaCodigo(a) {
  const j = { n: a.nome || '', a: a.autor || '', d: a.dificuldade || 0, t: a.tag || '', x: a.notas || '', l: a.link || '', m: a.mestre || null, r: a.recomendada || null, s: a.temporada || '', g: a.genesis || [],
    v: (a.variantes || []).map(v => ({ n: v.nome || '', o: (v.nos || []).map(Number), e: v.escolhas || {}, i: v.incluir || [], x: v.excluir || [], t: v.notasNos || [] })) };
  return DQA + zlib.deflateRawSync(Buffer.from(JSON.stringify(j))).toString('base64').replace(/=+$/, '');
}
function atlasDoCodigo(txt) {
  const c = String(txt).replace(/\s+/g, ''); if (!c.startsWith(DQA)) throw new Error('atlas-link');
  let j; try { j = JSON.parse(zlib.inflateRawSync(Buffer.from(c.slice(DQA.length).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString('utf8')); } catch { throw new Error('codigo-invalido'); }
  const variantes = (Array.isArray(j.v) ? j.v : []).slice(0, 40).map((v, i) => ({ nome: String(v.n || 'Variante ' + (i + 1)).slice(0, 60), ...resolverAtlas((Array.isArray(v.o) ? v.o : []).slice(0, 600)),
    escolhas: v.e && typeof v.e === 'object' ? v.e : {}, incluir: Array.isArray(v.i) ? v.i.map(Number) : [], excluir: Array.isArray(v.x) ? v.x.map(Number) : [], notasNos: Array.isArray(v.t) ? v.t.slice(0, 200) : [] }));
  return { nome: String(j.n || 'Estratégia').slice(0, 80), autor: String(j.a || '').slice(0, 40), dificuldade: Math.max(0, Math.min(5, +j.d || 0)), tag: String(j.t || '').slice(0, 30), notas: String(j.x || '').slice(0, 2000),
    fonte: 'Código DropQuest', link: '', origem: String(j.l || ''), propria: true, variantes, mestre: j.m || null, recomendada: j.r || null, temporada: String(j.s || ''), genesis: resolverGenesis(j.g) };
}
async function atlasDoMaxroll(link) {
  const m = /maxroll\.gg\/poe2\/[a-z0-9-]*planner\/([a-z0-9]+)/i.exec(String(link)); if (!m) throw new Error('atlas-link');
  const r = await fetch('https://planners.maxroll.gg/profiles/poe2/' + m[1], { headers: { 'User-Agent': 'DropQuest (github.com/manoimp/DropQuest)' } }).catch(() => null);
  if (!r || !r.ok) throw new Error('link-falhou');
  const j = await r.json(), d = JSON.parse(j.data || '{}'), variantes = [];
  for (const p of d.profiles || []) for (const v of ((p.atlas || {}).variants || [])) {
    const s = new Set();
    for (const h of v.history || []) { if (typeof h === 'number') s.add(h); else if (h && typeof h === 'object') { for (const a of h.add || []) s.add(a); for (const x of h.remove || []) s.delete(x); } }
    if (!s.size) continue;
    const res = resolverAtlas([...s]);
    const escolhas = {}; for (const [h, i] of Object.entries(v.attributes || {})) if (Number.isFinite(+i)) escolhas[h] = +i;
    const notasNos = (Array.isArray(v.notes) ? v.notes : []).map(n => n && typeof n === 'object' ? { no: +(n.node ?? n.id ?? n.hash), texto: String(n.text ?? n.note ?? n.content ?? '').slice(0, 1000) } : null).filter(n => n && n.texto);
    variantes.push({ nome: [p.name, v.name].filter(Boolean).join(' · '), ...res, escolhas,
      incluir: ((v.pathing || {}).include || []).map(Number).filter(Number.isFinite), excluir: ((v.pathing || {}).exclude || []).map(Number).filter(Number.isFinite), notasNos });
  }
  const ac = ((d.profiles || [])[0] || {}).atlas || {}, cls = ac.atlasClass || {};
  const gn = ((d.profiles || [])[0] || {}).genesis || {}, gvs = (gn.variants || []).map(v => { const s = new Set(); for (const h of v.history || []) { if (typeof h === 'number') s.add(h); else if (h && typeof h === 'object') { for (const a of h.add || []) s.add(a); for (const x of h.remove || []) s.delete(x); } } return [...s]; });
  const genesis = resolverGenesis((gvs[gn.active || 0] && gvs[gn.active || 0].length ? gvs[gn.active || 0] : gvs.find(x => x.length)) || []);
  const mestre = cls.class ? { nome: String(cls.class), habilidades: (cls.skills || []).map(String).slice(0, 12) } : null;
  // build recomendada: outro perfil do Maxroll (nome e classe dele, para mostrar o cartão)
  let recomendada = null;
  if (d.relatedBuild && /^[a-z0-9]+$/i.test(d.relatedBuild)) {
    recomendada = { id: d.relatedBuild, link: 'https://maxroll.gg/poe2/planner/' + d.relatedBuild, nome: '', classe: '' };
    try { const rb = await fetch('https://planners.maxroll.gg/profiles/poe2/' + d.relatedBuild, { headers: { 'User-Agent': 'DropQuest (github.com/manoimp/DropQuest)' } }); if (rb.ok) { const jb = await rb.json(), db2 = JSON.parse(jb.data || '{}'), p0 = (db2.profiles || [])[0] || {}; recomendada.nome = jb.name || ''; recomendada.classe = p0.class || jb.class || ''; recomendada.nivel = p0.level || null; } } catch {}
  }
  const notasGerais = Object.values(d.globalNotes || {}).map(x => typeof x === 'string' ? x : (x && (x.text || x.content)) || '').filter(Boolean).join('\n').slice(0, 4000);
  // da estratégia: autor, dificuldade (1 a 5), categoria (endgame...) e a descrição curta
  const dif = d.buildRating && d.buildRating.ratings && +d.buildRating.ratings.difficulty;
  const meta = (() => { try { return JSON.parse(j.metadata || '{}'); } catch { return {}; } })();
  return { nome: j.name || m[1], fonte: 'Maxroll · ' + (j.name || m[1]), link: String(link).trim(), variantes,
    autor: (j.user && j.user.username) || '', dificuldade: dif >= 1 && dif <= 5 ? dif : 0, tag: String(j.category || ''), notas: [String(meta.description || ''), notasGerais].filter(Boolean).join('\n\n').slice(0, 4000), quandoSite: j.date || '',
    mestre, recomendada, genesis, temporada: String(j.season || ''), avaliacao: j.total_ratings ? { media: +j.average_rating || 0, votos: +j.total_ratings || 0 } : null };
}
// Mobalytics / planejador do jogo: arquivo .build (JSON) ou .zip com vários; a árvore do Atlas, quando vem, fica num
// campo "atlas..." (lista de passivas por número ou nome interno)
function atlasDosArquivos(caminhos) {
  const variantes = [];
  for (const c of caminhos) {
    const buf = fs.readFileSync(c), arquivos = /\.zip$/i.test(c) ? require('./importar-build').lerZip(buf) : [{ nome: path.basename(c), texto: buf.toString('utf8') }];
    for (const a of arquivos) {
      let j; try { j = JSON.parse(a.texto); } catch { continue; }
      const campo = Object.keys(j).find(k => /^atlas/i.test(k) && j[k]);
      let lista = campo ? j[campo] : null;
      if (lista && !Array.isArray(lista)) lista = lista.passives || lista.nodes || lista.history || Object.keys(lista);
      if (!Array.isArray(lista) || !lista.length) continue;
      const res = resolverAtlas(lista);
      if (res.nos.length) variantes.push({ nome: String(j.name || a.nome).replace(/\.build$/i, ''), ...res });
    }
  }
  return { fonte: 'Mobalytics · ' + path.basename(caminhos[0] || ''), variantes };
}
async function acaoAtlas(acao, dados) {
  if (acao === 'atlasLer') return lerAtlasDb();
  if (acao === 'atlasLista') return resumoAtlasLista(lerAtlasLista());
  // tirar da tela (build nova): a lista fica, só nenhuma escolhida
  if (acao === 'atlasLimpar') { const L = lerAtlasLista(); L.ativa = null; guardarAtlasLista(L); return null; }
  if (acao === 'atlasSalvar') {
    const L = lerAtlasLista(), e = dados || {}, limpa = t => String(t || '').slice(0, 2000);
    const variantes = (Array.isArray(e.variantes) ? e.variantes : []).slice(0, 40).map((v, i) => ({ nome: limpa(v.nome).slice(0, 60) || 'Variante ' + (i + 1), nos: (Array.isArray(v.nos) ? v.nos : []).map(Number).filter(Number.isFinite).slice(0, 600), fora: 0 }));
    (Array.isArray(e.variantes) ? e.variantes : []).slice(0, 40).forEach((v, i) => { if (variantes[i]) Object.assign(variantes[i], { escolhas: v.escolhas || {}, incluir: v.incluir || [], excluir: v.excluir || [], notasNos: v.notasNos || [] }); });
    const mestre = e.mestre && /^(Doryani|Hilda|Jado|Zelina)$/.test(e.mestre.nome) ? { nome: e.mestre.nome, habilidades: (e.mestre.habilidades || []).map(String).filter(x => /^[A-Za-z]+Keystone\d+$/.test(x)).slice(0, 4) } : null;
    const campos = { mestre, genesis: resolverGenesis(e.genesis), nome: limpa(e.nome).slice(0, 80) || 'Minha estratégia', dificuldade: Math.max(0, Math.min(5, +e.dificuldade || 0)), tag: limpa(e.tag).slice(0, 30), notas: limpa(e.notas), variantes, quando: Date.now() };
    let item = e.id && L.lista.find(a => a.id === e.id);
    if (item) Object.assign(item, campos);
    else { item = { id: 'at' + Date.now().toString(36), fonte: 'DropQuest', propria: true, autor: e.autor ? limpa(e.autor).slice(0, 40) : '', link: '', ...campos }; L.lista.unshift(item); }
    L.ativa = item.id; guardarAtlasLista(L); return lerAtlasDb();
  }
  // Genesis Tree sozinha: código DQG1 (para mandar a outro jogador), ler código/link, e a lista de Genesis salvas
  if (acao === 'genesisCodigo') { const nos = resolverGenesis((dados || {}).nos); if (!nos.length) return { erro: 'genesis-vazia' }; return { codigo: DQG + zlib.deflateRawSync(Buffer.from(JSON.stringify({ n: String((dados || {}).nome || '').slice(0, 80), g: nos, v: lerGenesis().v }))).toString('base64').replace(/=+$/, '') }; }
  if (acao === 'genesisLer') return await genesisDoTexto(String((dados || {}).texto || ''));
  if (acao === 'genesisLista') return lerGenesisSalvas();
  if (acao === 'genesisGuardar') { const L = lerGenesisSalvas(), nos = resolverGenesis((dados || {}).nos); if (!nos.length) return { erro: 'genesis-vazia' }; L.unshift({ id: 'gn' + Date.now().toString(36), nome: String((dados || {}).nome || '').trim().slice(0, 60) || 'Genesis ' + (L.length + 1), nos, quando: Date.now() }); gravarJson(ARQ_GEN_SALVAS(), L.slice(0, 100)); return L; }
  if (acao === 'genesisApagar') { const L = lerGenesisSalvas().filter(x => x.id !== (dados || {}).id); gravarJson(ARQ_GEN_SALVAS(), L); return L; }
  // só mostrar uma estratégia (aba ATLAS do Drop Builder): não muda a estratégia ativa do Drop Atlas e do HUD
  if (acao === 'atlasVer') return lerAtlasLista().lista.find(a => a.id === dados.id) || null;
  if (acao === 'atlasAbrir') { const L = lerAtlasLista(); if (L.lista.some(a => a.id === dados.id)) { L.ativa = dados.id; guardarAtlasLista(L); } return lerAtlasDb(); }
  if (acao === 'atlasApagar') { const L = lerAtlasLista(); L.lista = L.lista.filter(a => a.id !== dados.id); if (L.ativa === dados.id) L.ativa = null; guardarAtlasLista(L); return lerAtlasDb(); }
  let r;
  if (acao === 'atlasCodigo') { const a = lerAtlasLista().lista.find(x => x.id === dados.id); return a ? { codigo: atlasParaCodigo(a) } : { erro: 'nao-achei' }; }
  if (acao === 'atlasLink') r = String(dados.link || '').trim().startsWith(DQA) ? atlasDoCodigo(dados.link) : await atlasDoMaxroll(dados.link);
  else {
    const e = await dialog.showOpenDialog(painel, { properties: ['openFile', 'multiSelections'], filters: [{ name: 'Mobalytics / Path of Exile 2 (.build, .zip)', extensions: ['build', 'zip', 'json'] }] });
    if (e.canceled || !e.filePaths.length) return lerAtlasDb();
    r = atlasDosArquivos(e.filePaths);
  }
  if (!r.variantes.length) throw new Error('atlas-vazio');
  // Atualizar (com id): o link novo substitui a árvore escolhida; sem id: entra na lista (o mesmo link não repete)
  const L = lerAtlasLista(), item = { nome: r.nome || String(r.fonte || 'Atlas').replace(/^(Maxroll|Mobalytics) · /, ''), ...r, quando: Date.now() };
  // nome repetido (o Maxroll chama quase tudo de "Endgame Variant 1"): leva o código do link junto, para diferenciar na lista
  { const cod = (/\/([a-z0-9]+)\/?$/i.exec(item.link || '') || [])[1]; if (cod && L.lista.some(a => a.nome === item.nome && a.link !== item.link && (!dados || a.id !== dados.id))) item.nome += ' · ' + cod; }
  const igual = (dados && dados.id && L.lista.find(a => a.id === dados.id)) || (item.link && L.lista.find(a => a.link === item.link));
  if (igual) Object.assign(igual, item); else L.lista.unshift({ id: 'at' + Date.now().toString(36), ...item });
  L.ativa = (igual || L.lista[0]).id; guardarAtlasLista(L);
  return lerAtlasDb();
}
// árvore de passivas da build aberta no Drop Builder, no mesmo formato das builds do HUD (para a mesma tela de árvore)
async function arvoreDaBuild() {
  // cada conjunto de árvore do PoB (Act 1, Endgame...) direto: passiva = [nome interno, conjunto de arma]
  const h = await builder.acao('paraHud'), A = lerArvore();
  const idDoHash = new Map(Object.entries(A.ids || {}).map(([id, hash]) => [String(hash), id]));
  const arvore = {}, mapa = [];
  (h.arvores || []).forEach((a, i) => {
    const k = 'c' + i, lista = (a.nos || []).map(([hash, ws, at]) => at ? [idDoHash.get(String(hash)), ws || 0, at] : [idDoHash.get(String(hash)), ws || 0]).filter(x => x[0]);
    arvore[k] = lista; mapa.push({ para: k, titulo: a.titulo || '' });
  });
  return { arvore, mapa, classe: h.classe, ascendencia: h.ascendencia };
}
async function levarParaHud(salvar, nome) {
  const h = await builder.acao('paraHud'), codigo = await builder.exportar();
  const gemas = JSON.parse(fs.readFileSync(arqDado('gemas.json'), 'utf8'));
  const r = require('./builder/para-hud').converter(h, { nome, arvore: lerArvore(), gemas, codigo, versao: builder.estado().ativa });
  const resumo = { id: r.build.id, nome: r.build.nome, classe: h.classe, ascendencia: h.ascendencia, nivel: h.nivel, mapa: r.mapa, total: r.total, arvores: (h.arvores || []).length, conjuntos: (h.conjuntos || []).length, existe: fs.existsSync(path.join(PASTA_BUILDS(), r.build.id + '.json')) };
  if (!salvar) return resumo;
  gravarJson(path.join(PASTA_BUILDS(), r.build.id + '.json'), r.build, 1);
  // os ícones das gemas e das passivas grandes ficam na pasta de builds (funciona sem internet depois)
  await require('./importar-build').baixarIcones(r.build, path.join(PASTA_BUILDS(), 'icones'), lerArvore()).catch(() => {});
  buildsCache = lerBuilds(); dadosVer++;
  ativarBuild(r.build.id); cfg.buildFase = cfg.buildFase || {};
  if (r.faseInicial) cfg.buildFase[r.build.id] = r.faseInicial; else delete cfg.buildFase[r.build.id];
  salvarCfg(); enviar();
  return { ...resumo, salvo: true };
}
// Drop Builder: estado, instalar/atualizar o motor, calcular e as ações na build (classe, nível, itens, habilidade)
// ícone de cada habilidade pelo nome (data/gemas.json, ícones do poe2db): o Drop Builder mostra no DPS e nas habilidades
let iconesGemas = null;
ipcMain.handle('iconesGemas', () => mapaIconesGemas());
function mapaIconesGemas() {
  if (!iconesGemas) { iconesGemas = {}; try { for (const g of Object.values(JSON.parse(fs.readFileSync(arqDado('gemas.json'), 'utf8')))) if (g.n && g.i && /^Art\//.test(g.i) && !iconesGemas[g.n]) iconesGemas[g.n] = g.i; } catch {} for (const x of gemasDoCatalogo()) if (x.i && !iconesGemas[x.n]) iconesGemas[x.n] = x.i;
    // habilidades que as passivas dão ("Grants Skill: Bloodstalker" do Assassin): não são gema, o ícone é o da passiva.
    // Sem isso a habilidade perdia o ícone quando o motor do PoB já a trazia como grupo de gemas (ao voltar para a tela)
    try { for (const n of Object.values(JSON.parse(fs.readFileSync(arqDado('arvore.json'), 'utf8')).nos || {})) for (const l of (n && n[4]) || []) { const r = /^Grants Skill:\s*(.+)$/i.exec(l); if (r && n[5] && /^Art\//.test(n[5]) && !iconesGemas[r[1].trim()]) iconesGemas[r[1].trim()] = String(n[5]).replace(/\.dds$/i, ''); } } catch {} }
  return iconesGemas;
}
// Builds Importadas → Drop Builder: a build do canal/Mobalytics vira build do PoB (com o código, se veio do Drop Builder;
// senão a classe, a árvore e as gemas de cada fase), e o código vai para a tela do Drop Builder
const NOME_FASE = { a1: 'Ato 1', a2: 'Ato 2', a3: 'Ato 3', a4: 'Ato 4', a5: 'Ato 5', a6: 'Ato 6', endgame: 'Endgame' };
async function buildParaPob(id) {
  const b = lerBuilds().find(x => x.id === id); if (!b) throw new Error('build não encontrada');
  if (b.pob) return { codigo: b.pob, nome: b.nome };
  if (!b.classe) throw new Error('a build não diz a classe');
  const A = lerArvore(), hash = i => (A.ids || {})[i];
  const fases = [...new Set([...ORDEM_ATOS, ...Object.keys(b.arvore || {}), ...Object.keys(b.atos || {})])];
  const arvores = fases.filter(k => (b.arvore || {})[k] && b.arvore[k].length).map(k => ({ titulo: NOME_FASE[k] || k, nos: b.arvore[k].map(x => hash(Array.isArray(x) ? x[0] : x)).filter(h => h != null) }));
  const grupo = g => [g.nome, ...(g.suportes || []).map(s => s.nome)].filter(Boolean);
  const gemas = fases.filter(k => (b.atos || {})[k] && b.atos[k].length).map(k => ({ titulo: NOME_FASE[k] || k, grupos: b.atos[k].map(grupo) }));
  for (const e of Array.isArray(b.endgame) ? b.endgame : []) if ((e.grupos || []).length) gemas.push({ titulo: e.titulo || 'Endgame', grupos: e.grupos.map(grupo) });
  const rb = await builder.acao('daBuild', { entrada: JSON.stringify({ classe: b.classe, ascendencia: b.ascendencia || 'None', nivel: gemas.length > arvores.length ? 90 : 60, arvores, gemas }) });
  return { codigo: await builder.exportar(), nome: b.nome, gemasFora: (rb && rb.gemasFora) || [] };
}
// Código DropQuest da build ("DQB1-…"): leva a build inteira (o código do Path of Building com itens, árvore e gemas)
// e o nome dado no DropQuest. Funciona em qualquer PC, sem internet e sem conta: o código É a build.
const DQB = 'DQB1-';
async function codigoDaBuild(nome) {
  const pob = await builder.exportar(); if (typeof pob !== 'string' || !pob) throw new Error('sem-build');
  return DQB + zlib.deflateRawSync(Buffer.from(JSON.stringify({ n: String(nome || '').slice(0, 80), c: pob }))).toString('base64').replace(/=+$/, '');
}
function lerCodigoBuild(txt) {
  const c = String(txt || '').replace(/\s+/g, ''); if (!c.startsWith(DQB)) throw new Error('nao-dqb');
  let j; try { j = JSON.parse(zlib.inflateRawSync(Buffer.from(c.slice(DQB.length).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString('utf8')); } catch { throw new Error('codigo-invalido'); }
  if (!j || typeof j.c !== 'string' || !j.c) throw new Error('codigo-invalido');
  return { nome: String(j.n || '').slice(0, 80), codigo: j.c };
}
const ACOES_BUILDER = new Set(['comparar', 'novaClasse', 'atual', 'equipar', 'joias', 'joiaNo', 'arvore', 'nivel', 'classe', 'principal', 'tirar', 'classes', 'vazia', 'testar', 'daBuild']);
// Meu farm (Intermediário): o resumo da última build calculada no Drop Builder (DPS, vida, resistências)
function guardarResumo(r, codigo) {
  try { if (r && r.saida && typeof r.saida === 'object' && codigo) { cfg.resumoBuild = { ...pegarStats(r.saida), hora: Date.now(), cod: Farm.hashCodigo(codigo) }; salvarCfg(); setTimeout(enviar, 0); } } catch {}
  return r;
}
// Meu farm: a estratégia ativa (a mecânica escolhida) e os passos do guia marcados
const MECS_FARM = ['ritual', 'abismo', 'breach', 'delirium', 'expedicao', 'essencias'];
ipcMain.handle('farm', (_, m) => {
  if (!m || typeof m !== 'object') return;
  if (m.mec === null) delete cfg.estrategia;
  else if (MECS_FARM.includes(m.mec)) cfg.estrategia = { mec: m.mec, feitos: cfg.estrategia && cfg.estrategia.mec === m.mec ? cfg.estrategia.feitos : [] };
  if (Number.isInteger(m.marcar) && m.marcar >= 0 && m.marcar < 20 && cfg.estrategia) { const f = new Set(cfg.estrategia.feitos || []); f.has(m.marcar) ? f.delete(m.marcar) : f.add(m.marcar); cfg.estrategia.feitos = [...f].sort((a, b) => a - b); }
  salvarCfg(); enviar();
});
ipcMain.handle('builder', async (_, acao, dadosB = {}) => {
  if (!builder) return { erro: 'indisponível' };
  try {
    if (acao === 'estado') return builder.estado();
    if (acao === 'verificar') return await builder.verificar(true);
    if (acao === 'instalar') return await builder.instalar();
    if (acao === 'calcular') return guardarResumo(await builder.calcular({ codigo: dadosB.codigo, xml: dadosB.xml }), dadosB.codigo);
    if (acao === 'exportar') return await builder.exportar();
    // Drop Builder → HUD: prévia (para onde vai cada conjunto) e salvar como build do HUD, já ativa
    if (acao === 'previaHud' || acao === 'paraHud') return await levarParaHud(acao === 'paraHud', dadosB.nome);
    if (/^(atlas|genesis)/.test(acao)) return await acaoAtlas(acao, dadosB);
    if (acao === 'arvoreBuild') return await arvoreDaBuild();
    if (acao === 'daBuildImportada') return await buildParaPob(dadosB.id);
    if (acao === 'codigoDQ') return { codigo: await codigoDaBuild(dadosB.nome) };
    if (acao === 'lerCodigoDQ') return lerCodigoBuild(dadosB.codigo);
    if (ACOES_BUILDER.has(acao)) return await builder.acao(acao, dadosB);   // testes no Drop Builder (vazia, equipar…) não mexem no resumo do Meu farm
    return { erro: 'pedido desconhecido' };
  } catch (e) { return { erro: String(e && e.message || e).slice(0, 600) }; }
});
// Crafting → build do PoB: equipa o item da bancada na build aberta no Drop Builder, calcula e compara com antes.
// Sem "manter", a build volta exatamente como estava (pelo código do PoB guardado antes do teste).
const STATS_TESTE = ['CombinedDPS', 'TotalDPS', 'Life', 'EnergyShield', 'Mana', 'Spirit', 'TotalEHP', 'Armour', 'Evasion', 'Ward', 'FireResist', 'ColdResist', 'LightningResist', 'ChaosResist', 'Str', 'Dex', 'Int'];
const pegarStats = s => Object.fromEntries(STATS_TESTE.map(k => [k, s && typeof s[k] === 'number' ? s[k] : null]));
ipcMain.handle('testarNaBuild', async (_, d = {}) => {
  if (!builder) return { erro: 'indisponível' };
  try {
    const antes = await builder.acao('atual');
    if (!antes || antes.erro || !antes.saida || !((antes.itens && Object.keys(antes.itens).length) || (antes.grupos && antes.grupos.length))) return { erro: 'sem-build' };
    const codigo = await builder.exportar();
    const depois = await builder.acao('equipar', { texto: d.texto, slot: d.slot });
    if (!depois || depois.erro) { await builder.calcular({ codigo }); return { erro: (depois && depois.erro) || 'não deu para equipar' }; }
    if (!d.manter) await builder.calcular({ codigo });
    const ativa = (cfg.dropBuilds || []).find(b => b.id === cfg.dropBuildAtiva);
    return { build: ativa ? ativa.nome : '', classe: antes.classe, habilidade: antes.habilidade, slot: d.slot, trocado: (antes.itens && antes.itens[d.slot] && antes.itens[d.slot].nome) || '', antes: pegarStats(antes.saida), depois: pegarStats(depois.saida), manteve: !!d.manter };
  } catch (e) { return { erro: String(e && e.message || e).slice(0, 300) }; }
});
// Minhas builds do Drop Builder: cada uma guarda o código do PoB (criada do zero ou importada), a classe e o nível;
// uma delas pode ficar ligada ao equipamento do Crafting (ao abrir, os itens do Crafting entram nela)
// ---------- BUILD UNIFICADA (src/build-unificada.js): uma build liga Build, Árvore de passivas, Atlas e Crafting ----------
const BU = require('./build-unificada');
// uma vez, ao abrir a versão nova: guarda uma cópia do config.json ANTES de converter (pasta backups do app) e converte
// as builds antigas (cada uma ganha a árvore Endgame e o equipamento lidos do próprio código do PoB)
function migrarBuildsUnificadas() {
  try {
    if ((cfg.versaoBuilds || 0) >= BU.VERSAO) return;
    if ((cfg.dropBuilds || []).length) {
      const dir = path.join(app.getPath('userData'), 'backups'); fs.mkdirSync(dir, { recursive: true });
      gravarJson(path.join(dir, 'antes-das-builds-unificadas-' + new Date().toISOString().slice(0, 10) + '.json'), cfg, 1);
    }
    const A = lerArvore(); const r = BU.migrar(cfg, A ? h => !!A.nos[h] : null);
    if (r.mudou) { cfg = r.cfg; for (const b of cfg.dropBuilds || []) espelharBuild(b); salvarCfgAgora(); }
  } catch (e) { process.stderr.write('[builds] migração: ' + e.message + '\n'); }
}
// a build também vira um arquivo em Builds Importadas (formato dos atos): o HUD e a tela de Builds leem dali
function espelharBuild(b) {
  if (b.semEspelho) return;   // o jogador apagou em Builds Importadas: só volta pelo "Usar no HUD"
  try {
    const A = lerArvore(), arq = path.join(PASTA_BUILDS(), 'db-' + b.id + '.json');
    const temArvore = Object.values(b.arvore || {}).some(m => m && Object.keys(m).length), temGemas = !!(b.equip && b.equip.gemas && b.equip.gemas.length);
    if (!temArvore && !temGemas) { if (fs.existsSync(arq)) fs.rmSync(arq, { force: true }); return; }
    const idDe = {}; if (A) for (const [id, h] of Object.entries(A.ids)) idDe[h] = id;
    const G = lerGemasInfo();
    gravarJson(arq, BU.paraAtos(b, h => idDe[h], n => G[n] || {}), 1);
  } catch (e) { process.stderr.write('[builds] espelhar: ' + e.message + '\n'); }
}
// a build do HUD era essa: sai do HUD (fase e gemas marcadas também)
function limparHudDe(id) { if (cfg.buildAtiva === id) cfg.buildAtiva = null; for (const k of ['buildFase', 'gemasPegas', 'gemasBase']) if (cfg[k]) delete cfg[k][id]; }
function apagarEspelho(id) { try { fs.rmSync(path.join(PASTA_BUILDS(), 'db-' + id + '.json'), { force: true }); } catch {} }
// id e ícone de cada gema pelo nome (para o HUD mostrar as gemas da build criada no Drop Builder)
let gemasInfoCache = null;
function lerGemasInfo() {
  if (gemasInfoCache) return gemasInfoCache; gemasInfoCache = {};
  try { const g = JSON.parse(fs.readFileSync(arqDado('gemas.json'), 'utf8')); for (const [id, x] of Object.entries(g)) if (x && x.n) gemasInfoCache[x.n] = { id, icone: x.i || '' }; } catch {}
  for (const x of gemasDoCatalogo()) if (!gemasInfoCache[x.n]) gemasInfoCache[x.n] = { id: '', icone: x.i };
  return gemasInfoCache;
}
function recarregarBuilds() { buildsCache = lerBuilds(); dadosVer++; enviar(); }
function listaDropBuilds() { return (cfg.dropBuilds || []).map(({ codigo, ...b }) => ({ ...b, ativa: b.id === cfg.dropBuildAtiva })); }
ipcMain.handle('dropBuilds', async (_, acao, d = {}) => {
  if (!Array.isArray(cfg.dropBuilds)) cfg.dropBuilds = [];
  const L = cfg.dropBuilds, ach = id => L.find(b => b.id === id);
  try {
    // builds repetidas (mesmo código do PoB, de importar de novo): fica só a mais nova — MAS só some a que não tem
    // nada próprio (árvore, Atlas ou equipamento): uma build unificada nunca é apagada por ter o mesmo código de outra
    if (acao === 'listar') {
      const propria = b => !!(b.atlas || b.equipDe === 'craft' || b.atualizada), vistos = new Set(), fora = [];
      cfg.dropBuilds = L.slice().sort((x, y) => (y.data || 0) - (x.data || 0)).filter(b => { if (!b.codigo || propria(b) || !vistos.has(b.codigo)) { if (b.codigo) vistos.add(b.codigo); return true; } fora.push(b.id); return false; });
      if (fora.length) { for (const id of fora) apagarEspelho(id); salvarCfg(); setTimeout(recarregarBuilds, 0); }
      return listaDropBuilds();
    }
    if (acao === 'salvar') {
      if (!builder) return { erro: 'indisponível' };
      const codigo = await builder.exportar(); if (typeof codigo !== 'string' || !codigo) return { erro: 'sem build' };
      const info = { nome: String(d.nome || '').trim().slice(0, 60) || 'Build', classe: d.classe || '', ascendencia: d.ascendencia || '', nivel: d.nivel || 1, codigo, data: Date.now(), ...(d.origem ? { origem: String(d.origem).slice(0, 120) } : {}) };   // origem: id da build das Builds Importadas (não duplica)
      let b = (d.id && ach(d.id)) || (!d.id && L.find(x => x.codigo === codigo)) || (!d.id && d.origem && L.find(x => x.origem === String(d.origem)));
      if (b) Object.assign(b, info); else { b = { id: 'b' + Date.now().toString(36), craft: false, ...info }; L.unshift(b); }
      cfg.dropBuildAtiva = b.id; salvarCfg(); return { ok: true, id: b.id, lista: listaDropBuilds() };
    }
    if (acao === 'abrir') {
      const b = ach(d.id); if (!b || !builder) return { erro: 'não achei a build' };
      // build criada no DropQuest e ainda sem código do PoB: o motor começa vazio (a classe dela, se tiver)
      if (!b.codigo) { let r0 = await builder.acao('vazia', {}).catch(() => null); if (b.classe) r0 = await builder.acao('novaClasse', { classe: b.classe }).catch(() => r0); cfg.dropBuildAtiva = b.id; salvarCfg(); return { ...(r0 || {}), craft: !!b.craft, semPob: true }; }
      const r = await builder.calcular({ codigo: b.codigo }); if (r && !r.erro) { cfg.dropBuildAtiva = b.id; salvarCfg(); }
      return { ...r, craft: !!b.craft };
    }
    if (acao === 'apagar') { apagarEspelho(d.id); limparHudDe('db-' + d.id); setTimeout(recarregarBuilds, 0); cfg.dropBuilds = L.filter(b => b.id !== d.id); if (cfg.dropBuildAtiva === d.id) cfg.dropBuildAtiva = null; salvarCfg(); return listaDropBuilds(); }
    // trocar só o nome (Editar → Nome da build): vale também para build sem código do PoB; o HUD pega o nome novo
    if (acao === 'renomear') { const b = ach(d.id), nome = String(d.nome || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 60); if (!b || !nome) return { erro: 'nome vazio' }; b.nome = nome; salvarCfg(); espelharBuild(b); setTimeout(recarregarBuilds, 0); return { ok: true, lista: listaDropBuilds() }; }
    if (acao === 'nova') { cfg.dropBuildAtiva = null; salvarCfg(); return listaDropBuilds(); }
    // Crafting: liga o equipamento a uma build (só uma por vez; id vazio = nenhuma)
    if (acao === 'ligarCraft') { for (const b of L) b.craft = b.id === d.id; salvarCfg(); return listaDropBuilds(); }
    // build inteira (com as partes) para as abas Árvore e Atlas
    if (acao === 'ler') { const b = ach(d.id); if (!b) return { erro: 'não achei a build' }; const { codigo, ...x } = BU.normalizar(b); return { ...x, temPob: !!codigo }; }
    // Nova build: nasce vazia (sem código do PoB), com a classe e a ascendência escolhidas
    if (acao === 'criar') {
      const b = BU.normalizar({ id: 'b' + Date.now().toString(36), nome: String(d.nome || '').trim().slice(0, 60) || 'Nova build', classe: String(d.classe || ''), ascendencia: String(d.ascendencia || ''), nivel: 1, codigo: '', data: Date.now(), craft: false });
      L.unshift(b); cfg.dropBuildAtiva = b.id; salvarCfg(); return { ok: true, id: b.id, lista: listaDropBuilds() };
    }
    // salvar UMA parte da build (cada aba salva a sua): geral (nome, classe, ascendência), arvore, atlas, equip
    if (acao === 'salvarParte') {
      const b = ach(d.id); if (!b) return { erro: 'não achei a build' };
      const v = d.dados || {};
      if (d.parte === 'geral') { if (v.nome) b.nome = String(v.nome).trim().slice(0, 60) || b.nome; if (v.classe !== undefined) b.classe = String(v.classe); if (v.ascendencia !== undefined) b.ascendencia = BU.semNone(v.ascendencia); }
      else if (d.parte === 'arvore') b.arvore = BU.normalizar({ arvore: v }).arvore;
      else if (d.parte === 'atlas') b.atlas = v && v.id ? { id: String(v.id), nome: String(v.nome || v.id).slice(0, 80) } : null;
      else if (d.parte === 'equip') { b.equip = BU.normalizarEquip(v); b.equipDe = d.de === 'craft' ? 'craft' : 'codigo'; }
      else return { erro: 'parte desconhecida' };
      b.atualizada = Date.now(); salvarCfg(); espelharBuild(b); recarregarBuilds(); return { ok: true, lista: listaDropBuilds() };
    }
    // Usar no HUD: a build (com a árvore de cada fase e as gemas) vira a build do HUD
    if (acao === 'usarNoHud') { const b = ach(d.id); if (!b) return { erro: 'não achei a build' }; delete b.semEspelho; espelharBuild(BU.normalizar(b)); buildsCache = lerBuilds(); if (!buildsCache.some(x => x.id === 'db-' + b.id)) return { erro: 'sem-arvore' }; ativarBuild('db-' + b.id); salvarCfg(); dadosVer++; enviar(); return { ok: true }; }
    if (acao === 'codigoDQB2') { const b = ach(d.id); if (!b) return { erro: 'não achei a build' }; return { codigo: BU.codigoDQB2(BU.normalizar(b)) }; }
    // Importar: código do PoB, DQB1 ou DQB2 → a build entra JÁ SALVA; o mesmo código de novo abre a que existe
    if (acao === 'importar') {
      const txt = String(d.texto || '').replace(/\s+/g, ''); if (txt.length < 40) return { erro: 'codigo-curto' };
      let pobDoTxt = ''; try { pobDoTxt = /^DQB2-/.test(txt) ? BU.lerDQB2(txt).codigo : /^DQB1-/.test(txt) ? BU.lerDQB1(txt).codigo : txt; } catch {}
      const h = BU.hashTxt(txt), ja = L.find(b => b.codigoHash === h) || (pobDoTxt && !/^DQB2-/.test(txt) && L.find(b => b.codigo === pobDoTxt)); if (ja) { cfg.dropBuildAtiva = ja.id; salvarCfg(); return { ok: true, id: ja.id, ja: true, nome: ja.nome, lista: listaDropBuilds() }; }
      const A = lerArvore(), existe = A ? n => !!A.nos[n] : null;
      let nb;
      if (/^DQB2-/.test(txt)) nb = BU.lerDQB2(txt);
      else { const p = /^DQB1-/.test(txt) ? BU.lerDQB1(txt) : BU.lerCodigoPob(txt); nb = BU.normalizar({ nome: p.nome, classe: p.classe, ascendencia: p.asc, nivel: p.nivel, codigo: p.codigo, arvore: BU.arvoreDosNos(p.nos, existe), equip: p.equip, equipDe: 'codigo', fora: p.nos.length - Object.keys(BU.arvoreDosNos(p.nos, existe).eg1).length }); }
      Object.assign(nb, { id: 'b' + Date.now().toString(36), codigoHash: h, data: Date.now(), craft: false });
      if (d.nome) nb.nome = String(d.nome).slice(0, 60);
      L.unshift(nb); cfg.dropBuildAtiva = nb.id; salvarCfg(); espelharBuild(nb); recarregarBuilds();
      return { ok: true, id: nb.id, nome: nb.nome, fora: nb.fora || 0, itens: nb.equip ? Object.keys(nb.equip.itens).length : 0, joias: nb.equip ? nb.equip.joias.length : 0, gemas: nb.equip ? nb.equip.gemas.length : 0, temPob: !!nb.codigo, lista: listaDropBuilds() };
    }
    return { erro: 'pedido desconhecido' };
  } catch (e) { return { erro: String(e && e.message || e).slice(0, 400) }; }
});
// Drop Atlas: nova sessão (recomeça a contagem 5/10/15/20) ou apagar o histórico
ipcMain.handle('mapDevice', (_, acao) => {
  if (!mapDevice) return;
  if (acao === 'sessao') mapDevice.novaSessao(); else if (acao === 'apagar') mapDevice.apagarTudo();
  cfg.mapDevice = mapDevice.d; salvarCfg(); enviar();
});
ipcMain.handle('timerMapa', (_, acao) => {
  if (!timerMapa) return; const h = Date.now();
  if (acao === 'pausar') timerMapa.pausar(h); else if (acao === 'continuar') timerMapa.continuar(h);
  else if (acao === 'parar') timerMapa.parar(h); else if (acao === 'zerar') timerMapa.zerar(h);
  else if (acao === 'apagar') timerMapa.apagarRecordes();
  salvarCfg(); enviar();
});

// ==============================================================================================================
// 6. Janelas: painel, introdução, HUD e árvore por cima do jogo
// ==============================================================================================================
// ---------- janelas ----------
let painel = null, hud = null, tray = null;
const COR = { fundo: '#0B0807', simbolo: '#BDB6B0' };

// janela sobre o jogo (HUD, barra, árvore) cuja tela caiu: registra e recarrega sozinha, em vez de ficar em branco
function recuperarSeCair(w, nome) {
  let quedas = 0;
  w.webContents.on('render-process-gone', (_, d) => {
    if (app.saindo || d.reason === 'killed' || w.isDestroyed()) return;
    registrarErro('janela', nome + ' caiu: ' + d.reason);
    if (++quedas <= 3) setTimeout(() => { if (!w.isDestroyed()) w.webContents.reload(); }, 800);
  });
  w.webContents.on('unresponsive', () => registrarErro('janela', nome + ' sem responder'));
}
function criarPainel() {
  if (painel && !painel.isDestroyed()) { painel.show(); painel.focus(); return; }
  const areaIni = screen.getPrimaryDisplay().workArea, tamIni = Escala.tamanhoPainel(areaIni);
  painel = new BrowserWindow({
    // altura mínima 680: a barra lateral inteira cabe sem rolar. show: false = só aparece quando a introdução termina
    // a janela pode ficar menor: tudo diminui junto (zoom), até um mínimo que ainda dá para ler
    // tamanho inicial proporcional ao monitor (1180 × 760 num 1080p; 2K e 4K na mesma proporção da tela)
    ...tamIni, minWidth: 860, minHeight: 560, show: false, backgroundColor: COR.fundo,
    title: 'DropQuest', icon: path.join(RAIZ, 'assets', 'icone.png'),
    titleBarStyle: 'hidden', titleBarOverlay: { color: COR.fundo, symbolColor: COR.simbolo, height: 38 },
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  // MIP_QUEBRAR=1 (só teste): o painel quebra de propósito para conferir o resgate
  painel.loadFile(path.join(__dirname, 'renderer', 'painel.html'), process.env.MIP_QUEBRAR ? { search: 'quebrar' } : undefined);
  // o painel não abre sozinho: só pela bandeja ou Ctrl+F2 (ou se o log do jogo não for achado)
  painel.on('focus', () => { const b = lerBuilds(); if (JSON.stringify(b) !== JSON.stringify(buildsCache)) { buildsCache = b; dadosVer++; enviar(); } });
  painel.webContents.on('render-process-gone', (_, d) => !app.saindo && d.reason !== 'killed' && modoResgate('tela do painel caiu: ' + d.reason));
  vigiarTravamento(painel, 'painel');
  // tamanho da janela = tamanho de tudo. A escala do monitor (altura útil ÷ 1040) faz o app ocupar a mesma proporção
  // da tela em 1080p, 2K, 4K e ultrawide; janela menor que o padrão × escala, tudo diminui junto (até 72%)
  const zoomPainel = () => {
    if (!painel || painel.isDestroyed()) return;
    const z = +process.env.MIP_ZOOM || Escala.zoomPainel(painel.getContentSize(), screen.getDisplayMatching(painel.getBounds()).workArea);
    if (Math.abs(painel.webContents.getZoomFactor() - z) > 0.005) painel.webContents.setZoomFactor(z);
  };
  let zoomT = null; refazerZoomPainel = zoomPainel;   // Ajustes → Tamanho do app aplica na hora
  painel.on('resize', () => { clearTimeout(zoomT); zoomT = setTimeout(zoomPainel, 60); });
  painel.on('moved', () => { clearTimeout(zoomT); zoomT = setTimeout(zoomPainel, 60); });   // levou para outro monitor
  painel.webContents.on('did-finish-load', zoomPainel);
  painel.webContents.on('did-fail-load', (_, c, desc) => modoResgate('painel não carregou: ' + desc));
  painel.on('close', e => { if (!app.saindo) { e.preventDefault(); esconderSobreJogo(); } });
  painel.on('hide', () => marcarTela(''));
  painel.on('show', () => { if (!vivo.telaApp) painel.webContents.executeJavaScript('window.__tela || ""').then(g => marcarTela(g || 'app')).catch(() => {}); });
}
// ---------- tela de introdução: barra de leitura do log que termina com o check ----------
const intro = { pct: 0, etapa: 'inicio', ok: false, erro: false, personagem: '', nivel: null };
function criarIntro() {
  const kIntro = Escala.escalaPerto();
  introJan = new BrowserWindow({ width: Math.round(760 * kIntro), height: Math.round(430 * kIntro), frame: false, resizable: false, show: false, center: true, skipTaskbar: false,
    backgroundColor: '#0B0807', title: 'DropQuest', icon: path.join(RAIZ, 'assets', 'icone.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true } });
  introJan.loadFile(path.join(__dirname, 'renderer', 'intro.html'));
  introJan.webContents.on('did-finish-load', () => introJan.webContents.setZoomFactor(kIntro));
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
  // a janela principal carrega escondida; a barra só chega a 100% depois que ela desenhou (no máximo 15 s)
  if (!intro.erro) { passoIntro({ etapa: 'dados', pct: 86 }); const ate = Date.now() + 15000; while (!painelOk && Date.now() < ate) await espera(100); await espera(200); passoIntro({ etapa: 'pronto', pct: 100, ok: true }); }
  await espera(Math.max(900, 2800 - (Date.now() - t0)));
  if (introJan) { introJan.webContents.send('sair'); await espera(420); if (introJan) introJan.close(); }
  // aberto pelo ícone: o painel aparece depois da introdução; fechar o painel manda o app para a bandeja
  criarPainel();
  if (intro.erro) painel.webContents.executeJavaScript("window.irGuia && window.irGuia('ajustes')");
}
// ---------- HUD: três posições (esquerda, meio, direita) ----------
// esquerda e direita ficam longe do minimapa e das missões do jogo; no meio, uma faixa embaixo
// e o mapa grande no centro (janela própria, transparente, que o mouse atravessa)
const LARG = { esquerda: 360, direita: 300 };
let introJan = null, movendoPorCodigo = false;
function areaJogo() { return screen.getPrimaryDisplay().workArea; }
// escala do HUD e da barra: a do monitor do jogo (a janela cresce, e o conteúdo cresce junto pelo zoom)
function escalaJogo() { return Escala.escalaDaArea(areaJogo()); }
// Tamanho do HUD (botão ↔, canto e laterais): muda o tamanho de TUDO por dentro (texto, ícones e caixa), não só a
// largura. O conteúdo tem sempre a largura base da posição em px de CSS; a janela = base × escala do monitor × tamanho,
// e o zoom da tela do HUD = escala × tamanho. Assim o layout nunca quebra palavra por linha ao estreitar.
const TAM_HUD = { min: 0.7, max: 2.2 }, PASSOS_HUD = [0.85, 1, 1.2, 1.45, 1.75];
function limitarTamanhoHud(f) { f = +f; return Number.isFinite(f) && f > 0 ? Math.round(Math.max(TAM_HUD.min, Math.min(TAM_HUD.max, f)) * 100) / 100 : 1; }
function larguraBaseHud() { return cfg.hud.posicao === 'meio' ? 400 : LARG[cfg.hud.posicao] || 360; }
function zoomHud() { return escalaJogo() * limitarTamanhoHud(cfg.hud.tamanho || 1); }
function larguraHud() { return Math.round(larguraBaseHud() * zoomHud()); }
function lugarHud(altura) {
  const a = areaJogo(), w = larguraHud(), p = cfg.hud.posicao;
  if (cfg.hud.manual && cfg.hud.x != null) return { x: cfg.hud.x, y: cfg.hud.y, w };
  // direita: logo abaixo das missões do jogo, mas sem descer até o texto de Mana/Espírito (72% da altura)
  if (p === 'direita') return { x: a.x + a.width - w - 24, y: a.y + Math.max(Math.round(a.height * 0.30), Math.min(Math.round(a.height * 0.455), Math.round(a.height * 0.72) - altura)), w };
  if (p === 'meio') return { x: a.x + Math.round((a.width - w) / 2), y: a.y + a.height - Math.round(a.height * 0.14) - altura, w };
  return { x: a.x + 24, y: a.y + Math.round(a.height * 0.157), w };
}
function posicionarHud(altura) {
  if (!hud) return;
  const h = altura || hud.getSize()[1], l = lugarHud(h);
  // enquadramento: o HUD nunca fica fora da tela (monitor desligado, resolução trocada, posição antiga)
  const tela = screen.getDisplayMatching({ x: l.x, y: l.y, width: l.w, height: h }).workArea;
  const x = Math.max(tela.x, Math.min(l.x, tela.x + tela.width - l.w)), y = Math.max(tela.y, Math.min(l.y, tela.y + tela.height - Math.min(h, tela.height)));
  movendoPorCodigo = true;
  const kz = zoomHud(); if (Math.abs(hud.webContents.getZoomFactor() - kz) > 0.005) hud.webContents.setZoomFactor(kz);   // a área da tela mudou (ex.: barra de tarefas sumiu no jogo) ou o tamanho do HUD mudou
  // só mexe na janela quando muda de verdade: redimensionar uma janela transparente por cima do jogo faz ela piscar
  const nb = { x, y, width: l.w, height: Math.min(h, tela.height) }, ab = hud.getBounds();
  if (ab.x !== nb.x || ab.y !== nb.y || ab.width !== nb.width || ab.height !== nb.height) hud.setBounds(nb);
  hudAlturaAtual = Math.round(h);   // a altura que o HUD tem agora (para o hudAltura comparar)
  clearTimeout(posicionarHud.t); posicionarHud.t = setTimeout(() => { movendoPorCodigo = false; }, 300);
}
function medirHud() { if (hud && !hud.isDestroyed()) hud.webContents.executeJavaScript('window.medir && window.medir()').catch(() => {}); }
// muda o tamanho do HUD (fator f): largura e zoom juntos; a altura acompanha na proporção (o conteúdo é o mesmo em px de CSS).
// canto: o canto de cima à esquerda fica parado (redimensionar pelo canto); centro (x da tela): cresce para os dois lados.
function aplicarTamanhoHud(f, modo, centro) {
  if (!hud || hud.isDestroyed()) return;
  const b = hud.getBounds(), z0 = hud.webContents.getZoomFactor() || zoomHud();
  cfg.hud.tamanho = limitarTamanhoHud(f);
  const h = Math.round(b.height * zoomHud() / z0);
  if (modo === 'canto') Object.assign(cfg.hud, { x: b.x, y: b.y, manual: true });
  else if (cfg.hud.manual && cfg.hud.x != null) Object.assign(cfg.hud, { x: Math.round((centro ?? b.x + b.width / 2) - larguraHud() / 2), y: b.y });
  posicionarHud(h);
}
function criarHud() {
  const l = lugarHud(300);
  hud = new BrowserWindow({
    width: l.w, height: 300, x: l.x, y: l.y,
    // focusable: o clique num botão do HUD não pode chegar ao jogo; para isso o HUD vira a janela da frente enquanto o
    // cursor está num botão (ligarCaptura). Aparece sempre com showInactive: mostrar o HUD nunca tira o foco do jogo.
    frame: false, transparent: true, resizable: false, skipTaskbar: true, alwaysOnTop: true, focusable: true,
    hasShadow: false, show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false }
  });
  hud.setAlwaysOnTop(true, 'screen-saver');
  hud.setVisibleOnAllWorkspaces(true);
  hud.loadFile(path.join(__dirname, 'renderer', 'hud.html')); recuperarSeCair(hud, 'hud.html');
  hud.webContents.on('did-finish-load', () => hud.webContents.setZoomFactor(zoomHud()));
  vigiarTravamento(hud, 'hud');
  hud.once('ready-to-show', () => { aplicarVisibilidade(); aplicarTrava(); });
  // arrastar o HUD com a mão guarda o lugar; escolher uma posição nos Ajustes volta para ela
  hud.on('moved', () => { if (movendoPorCodigo) return; const [x, y] = hud.getPosition(); Object.assign(cfg.hud, { x, y, manual: true }); salvarCfg(); });
}
// ---------- barra do DropQuest dentro do jogo (ao lado do minimapa) ----------
// Uma janela transparente no canto de cima, à esquerda do minimapa: o ícone do app e as funções do jogo que está na
// frente. Só aparece com um jogo do app na frente; o clique só vale em cima da barra (o resto vai para o jogo).
let barraJan = null, moverBarra = null;
// tamanho da barra em 1080p; em 2K, 4K e ultrawide cresce na mesma proporção da tela
const barraW = () => Math.round(380 * escalaJogo()), barraH = () => Math.round(330 * escalaJogo());
function lugarBarra() {
  const a = areaJogo(), b = cfg.barra || {};
  if (b.manual && b.x != null) {
    // enquadramento: a barra nunca fica fora da tela (monitor trocado, resolução diferente)
    const W = barraW(), t = screen.getDisplayNearestPoint({ x: b.x + W - 60, y: b.y + 10 }).workArea;
    return { x: Math.max(t.x - W + 120, Math.min(b.x, t.x + t.width - W + 8)), y: Math.max(t.y, Math.min(b.y, t.y + t.height - 60)) };
  }
  // a direita da barra fica onde começa o minimapa (cerca de 15% da largura da tela, a partir da direita)
  return { x: a.x + a.width - Math.round(a.width * 0.15) - barraW() + 8, y: a.y + 2 };
}
function criarBarra() {
  const l = lugarBarra();
  barraJan = new BrowserWindow({
    // focusable: o Windows só entrega o clique a uma janela que pode receber foco (sem isso o clique sumia)
    width: barraW(), height: barraH(), x: l.x, y: l.y, frame: false, transparent: true, resizable: false, skipTaskbar: true, alwaysOnTop: true, focusable: true,
    hasShadow: false, show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false }
  });
  barraJan.setAlwaysOnTop(true, 'screen-saver');
  barraJan.setVisibleOnAllWorkspaces(true);
  barraJan.setIgnoreMouseEvents(true, { forward: true });
  barraJan.loadFile(path.join(__dirname, 'renderer', 'barra-jogo.html')); recuperarSeCair(barraJan, 'barra-jogo.html');
  barraJan.webContents.on('did-finish-load', () => barraJan.webContents.setZoomFactor(escalaJogo()));
  barraJan.once('ready-to-show', () => aplicarBarra());
  barraJan.on('closed', () => { barraJan = null; });
}
function aplicarBarra() {
  if (!barraJan || barraJan.isDestroyed()) return;
  const ligada = (cfg.barra || {}).ligada !== false;
  const ver = PRINT ? !!process.env.MIP_BARRA : ligada && dentroDoJogo() && !!vivo.jogoFrente;
  if (!ver) { if (barraJan.isVisible()) barraJan.hide(); return; }
  if (!barraJan.isVisible()) { const l = lugarBarra(); barraJan.setBounds({ x: l.x, y: l.y, width: barraW(), height: barraH() }); barraJan.webContents.setZoomFactor(escalaJogo()); barraJan.showInactive(); }
  aplicarMouse('barra', false);
}
// o que cada botão da barra faz: abre a tela certa do app por cima do jogo (ou só o app, fora do jogo)
function abrirTelaDoApp(guia, depois) {
  if (vivo.foco === 'jogo' || dentroDoJogo()) abrirSobreJogo();
  else { const vis = painel && !painel.isDestroyed() && painel.isVisible(); if (painel && !painel.isDestroyed() && !vis) { try { painel.setOpacity(0); } catch {} } criarPainel(); painel.show(); painel.focus(); if (!vis) animarPainel(true); }
  const ir = () => painel.webContents.executeJavaScript(`${guia ? `window.irGuia && window.irGuia(${JSON.stringify(guia)});` : ''}${depois || ''}`).catch(() => {});
  if (painel.webContents.isLoading()) painel.webContents.once('did-finish-load', () => setTimeout(ir, 300)); else ir();
}
const TELAS_BARRA = new Set(['campanha', 'builds', 'mapas', 'builder', 'craft', 'ajustes']);
ipcMain.handle('barra', (_, acao, valor) => {
  cfg.barra = cfg.barra || { ligada: true, opacidade: 1 };
  const aberta = painel && !painel.isDestroyed() && painel.isVisible();
  if ((acao === 'abrir' || acao === 'jarvimp') && aberta && vivo.telaApp === (acao === 'jarvimp' ? 'jarvimp' : valor)) {
    // fechou o app pelo botão da barra: o chat do Jarvimp fecha e ele volta a dormir (não fica aberto na próxima vez)
    painel.webContents.executeJavaScript('window.fecharGuia && window.fecharGuia()').catch(() => {});
    if (painelSobreJogo) esconderSobreJogo(); else animarPainel(false, () => marcarTela(''));
    return;
  }
  if (acao === 'abrir') { const g = TELAS_BARRA.has(valor) && Niveis.podeVer(cfg.nivel, valor, cfg.telasLiberadas) ? valor : ''; abrirTelaDoApp(g); return marcarTela(g || 'app'); }
  if (acao === 'jarvimp') { abrirTelaDoApp('', 'window.abrirGuia && window.abrirGuia();'); return marcarTela('jarvimp'); }
  if (acao === 'hud') return alternarHud();
  // arrastar pelo ícone DQ: segue o mouse até soltar; quase sem mexer = foi um clique (abre o app)
  if (acao === 'mover-inicio' && barraJan && !barraJan.isDestroyed()) {
    clearInterval(moverBarra);
    const c0 = screen.getCursorScreenPoint(), [x0, y0] = barraJan.getPosition(); let mexeu = false;
    // enquanto arrasta: a barra segura o mouse o tempo todo e o vigia do mouse deixa ela em paz (antes ele alternava
    // "aceita/atravessa" a cada quadro e os menus piscavam); a tela da barra congela dica e hover até soltar
    barraJan.setIgnoreMouseEvents(false); mouseSobre.barra = 2;
    barraJan.webContents.executeJavaScript("document.body.classList.add('arrastando')").catch(() => {});
    moverBarra = setInterval(() => {
      let solto = false; try { solto = !teclaApertada(0x01); } catch { solto = true; }
      const c = screen.getCursorScreenPoint(), dx = c.x - c0.x, dy = c.y - c0.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) mexeu = true;
      if (mexeu && barraJan && !barraJan.isDestroyed()) barraJan.setPosition(x0 + dx, y0 + dy);
      if (solto) {
        clearInterval(moverBarra); moverBarra = null;
        if (barraJan && !barraJan.isDestroyed()) { barraJan.webContents.executeJavaScript("document.body.classList.remove('arrastando')").catch(() => {}); mouseSobre.barra = -1; }
        if (mexeu) { const [x, y] = barraJan.getPosition(); cfg.barra = { ...(cfg.barra || {}), x, y, manual: true }; salvarCfg(); enviar(); }
        else abrirTelaDoApp('');
      }
    }, 16);
    return;
  }
  if (acao === 'lugar-padrao') { cfg.barra = { ...(cfg.barra || {}), manual: false, x: null, y: null }; salvarCfg(); if (barraJan && !barraJan.isDestroyed()) { const l = lugarBarra(); barraJan.setPosition(l.x, l.y); } enviar(); return; }
  if (acao === 'sessao') { if (mapDevice) { mapDevice.novaSessao(); cfg.mapDevice = mapDevice.d; salvarCfg(); enviar(); } return; }
  if (acao === 'cfg' && valor && typeof valor === 'object') {
    if ('ligada' in valor) cfg.barra.ligada = !!valor.ligada;
    if ('opacidade' in valor) cfg.barra.opacidade = Math.max(0.2, Math.min(1, +valor.opacidade || 1));
    salvarCfg(); aplicarBarra(); enviar();
  }
});
// o HUD só aparece com o Path of Exile 2 aberto (ou sempre, se o Imp desligar essa opção nos Ajustes)
function dentroDoJogo() { return vivo.foco === 'jogo' || (vivo.foco === 'app' && !!vivo.jogoFrente); }
function aplicarVisibilidade() {
  aplicarBarra();
  if (hud && !hud.isDestroyed() && !PRINT) {
    const jogo = cfg.hud.soJogo ? dentroDoJogo() && vivo.jogoFrente === 'poe2' : true;
    if (!jogo) { if (hud.isVisible()) hud.hide(); }
    else {
      if (!hud.isVisible()) hud.showInactive();
      // escondido pelo atalho: fica transparente e o mouse atravessa (o controle ainda consegue mostrar de novo)
      hud.setOpacity(cfg.hud.visivel ? 1 : 0);
      aplicarMouse('hud', false);
    }
  }
}
function escolherPosicao(p) {
  cfg.hud.posicao = ['esquerda', 'meio', 'direita'].includes(p) ? p : 'esquerda';
  cfg.hud.manual = false; cfg.hud.x = null; cfg.hud.y = null;   // o tamanho do HUD (cfg.hud.tamanho) vale em qualquer posição
  salvarCfg(); enviar(); posicionarHud(); medirHud();
}
function aplicarTrava() { aplicarMouse('hud', false); }
// janelas transparentes por cima do jogo (HUD e barra) às vezes param de se redesenhar e ficam com a última imagem
// ("congelado"): acontece quando o processo de GPU do Chromium reinicia (tela cheia, Alt+Tab, driver) ou depois de
// esconder e mostrar. repintar() força um quadro novo; recarregarSobreJogo() refaz a tela (some o congelado).
function repintar() { for (const w of [hud, barraJan]) if (w && !w.isDestroyed()) { try { w.webContents.invalidate(); } catch {} } }
function recarregarSobreJogo(motivo) {
  anotarTravamento('hud', 'recarregou o HUD e a barra: ' + motivo);
  for (const w of [hud, barraJan]) if (w && !w.isDestroyed()) { try { w.webContents.reload(); } catch {} }
}
// Ctrl+F1: liga/desliga o HUD. Ligou de novo logo depois de desligar (menos de 1,2 s, "duas vezes rápido") = recarrega
// o HUD: é o jeito de destravar na hora, sem fechar o app
let hudDesligadoEm = 0;
function alternarHud(v) {
  cfg.hud.visivel = v ?? !cfg.hud.visivel;
  if (!cfg.hud.visivel) hudDesligadoEm = Date.now();
  else if (Date.now() - hudDesligadoEm < 1200) recarregarSobreJogo('Ctrl+F1 duas vezes');
  aplicarVisibilidade();
  if (cfg.hud.visivel) { repintar(); setTimeout(repintar, 150); }
  salvarCfg(); enviar(); montarMenu();
}
// (a árvore da build por cima do jogo saiu na 1.3.2, a pedido: a árvore fica só no app, em Builds Importadas e no Drop Builder)

// ==============================================================================================================
// 7. Mouse nas janelinhas: barrinha, PIN, zonas clicáveis, mover e redimensionar
// ==============================================================================================================
// ---------- janelinhas (HUD e árvore por cima do jogo): mouse, PIN, fechar, opacidade e engrenagem ----------
// PIN ligado: a janela fica travada no lugar e o clique atravessa para o jogo; só a barrinha de cima responde
// quando o mouse passa nela. PIN desligado: arrasta pela janela e redimensiona pelo canto.
function janelaDe(qual) { return qual === 'barra' ? barraJan : hud; }
function fixa(qual) { if (qual === 'barra') return true; return !!cfg.hud.travado; }
function aplicarMouse(qual, sobreBarra) {
  const w = janelaDe(qual); if (!w || w.isDestroyed()) return;
  const escondido = qual === 'hud' && !cfg.hud.visivel;
  // em cima da barrinha (avisado pela janela ou visto pelo app) a janela sempre aceita o clique
  const naBarra = sobreBarra || (typeof mouseSobre !== 'undefined' && mouseSobre[qual] === 2);
  w.setIgnoreMouseEvents(escondido || (fixa(qual) && !naBarra), { forward: true });
}
// Com o PIN ligado o clique atravessa para o jogo, e aí o Windows nem sempre avisa a janela que o mouse chegou.
// Então o próprio app olha onde está o cursor (só a posição, nada do jogo): em cima da janela acende a barrinha;
// em cima da barrinha a janela passa a aceitar o clique, para ◀ ▶ ⚑ e os outros botões funcionarem.
const BARRA_H = 40, MARGEM_ZONA = 4, mouseSobre = { hud: -1, barra: -1 }, zonas = { hud: [], barra: [] };
// travou? Se uma janela do app fica sem responder (a tela presa num trabalho pesado), espera 8 s e recarrega só
// aquela tela: o app continua aberto e volta ao normal sem precisar fechar. Cada caso vai para travamentos.log
// (pasta de dados do app), com a hora e a tela, para achar a causa.
function vigiarTravamento(w, nome) {
  // a tela manda um "estou viva" a cada 2 s (ipc 'batida'); 15 s sem ele com a janela aberta = travou: recarrega
  batidas[nome] = Date.now();
  w.webContents.on('did-finish-load', () => { batidas[nome] = Date.now(); });
  const t = setInterval(() => {
    if (w.isDestroyed()) return clearInterval(t);
    if (app.saindo || !w.isVisible() || w.webContents.isLoading()) { batidas[nome] = Date.now(); return; }
    if (Date.now() - batidas[nome] > 15000) {
      anotarTravamento(nome, 'travou (15 s sem responder): recarregou a tela');
      batidas[nome] = Date.now() + 10000;   // dá tempo de recarregar
      try { w.webContents.forcefullyCrashRenderer(); } catch {}
      try { w.webContents.reload(); } catch {}
    }
  }, 3000);
}
const batidas = {};
ipcMain.on('batida', ev => { for (const [nome, w] of [['painel', painel], ['hud', hud]]) if (w && !w.isDestroyed() && ev.sender === w.webContents) batidas[nome] = Date.now(); });
ipcMain.on('erroTela', (ev, onde, msg) => anotarTravamento(String(onde || 'tela').slice(0, 30), 'erro: ' + String(msg || '').slice(0, 600)));
function anotarTravamento(nome, oque) {
  try { fs.appendFileSync(path.join(app.getPath('userData'), 'travamentos.log'), `${new Date().toISOString()} · ${nome} · ${oque}` + String.fromCharCode(10)); } catch {}
}
// onde o cursor está numa janelinha: 0 fora, 1 em cima (o clique atravessa para o jogo), 2 numa zona clicável.
// As zonas vêm da tela da janela (px de CSS); com a escala do monitor (zoom), o cursor é convertido para essa medida.
function estadoMouse(qual, w, p) {
  const b = w.getBounds();
  if (!(p.x >= b.x && p.x < b.x + b.width && p.y >= b.y && p.y < b.y + b.height)) return 0;
  let z = 1; try { z = w.webContents.getZoomFactor() || 1; } catch {}
  const x = (p.x - b.x) / z, y = (p.y - b.y) / z, m = MARGEM_ZONA;   // margem: a captura liga um pouco antes do botão
  return (qual === 'hud' && y < BARRA_H) || zonas[qual].some(r => x >= r[0] - m && x < r[0] + r[2] + m && y >= r[1] - m && y < r[1] + r[3] + m) ? 2 : 1;
}
// Clique que vazava para o jogo: o jogo na frente lê o botão do mouse direto do Windows, então tornar a janelinha
// clicável (setIgnoreMouseEvents) não bastava: o personagem andava ou usava skill ao clicar num ícone. Agora, com o cursor
// num botão (zona), a janelinha também vira a janela da frente antes do clique, e o foco volta ao jogo quando o cursor sai
// (com o botão solto). Fora das zonas nada muda: o clique continua indo para o jogo.
let capturaFoco = null, capturaTentou = 0;   // capturaFoco = { qual, w, jogo: HWND do jogo }
function ligarCaptura(qual, w) {
  if (capturaFoco || PRINT || process.platform !== 'win32' || Date.now() - capturaTentou < 250) return;
  capturaTentou = Date.now();
  // só tira o foco do JOGO (com o painel ou outro programa na frente, nada muda)
  let f = null; try { f = janelaNaFrente(); } catch {} if (!f || !jogoDoExe(f.exe, f.caminho)) return;
  const fg = hwndNaFrente(), meu = hwndDe(w.getNativeWindowHandle());
  if (!fg || !meu || fg === meu) return;
  if (focarHwnd(meu)) capturaFoco = { qual, w, jogo: fg };
}
function soltarCaptura() {
  const c = capturaFoco; if (!c) return; capturaFoco = null;
  let meu = 0; try { if (!c.w.isDestroyed()) meu = hwndDe(c.w.getNativeWindowHandle()); } catch {}
  // só devolve se a janelinha ainda é a da frente (um clique que abriu o painel deixa o foco no painel)
  if (meu && hwndNaFrente() === meu) focarHwnd(c.jogo);
}
function vigiarMouse() {
  let p; try { p = screen.getCursorScreenPoint(); } catch { return; }
  let segura = null; const apertado = () => { if (segura === null) { try { segura = teclaApertada(0x01) || teclaApertada(0x02); } catch { segura = false; } } return segura; };
  let alvo = null;
  for (const qual of ['hud', 'barra']) {
    if (qual === 'barra' && moverBarra) continue;   // arrastando a barra: quem cuida do mouse é o arrasto
    const w = janelaDe(qual); let est = 0;
    if (w && !w.isDestroyed() && w.isVisible() && !(qual === 'hud' && !cfg.hud.visivel)) est = estadoMouse(qual, w, p);
    // botão apertado (arrastando a barra, o PIN ou a opacidade): a janela segura o mouse até soltar
    if (est !== 2 && mouseSobre[qual] === 2 && apertado()) { alvo = alvo || { qual, w }; continue; }
    // onde a janela aceita o clique: zonas (PIN ligado) ou a janela inteira (HUD com o PIN solto)
    if (est === 2 || (est === 1 && qual === 'hud' && !fixa('hud'))) alvo = alvo || { qual, w };
    if (est === mouseSobre[qual]) continue;
    mouseSobre[qual] = est;
    if (process.env.MIP_DEPURAR) process.stderr.write(`[mouse] ${qual} ${est} cursor ${p.x},${p.y} janela ${w && !w.isDestroyed() ? JSON.stringify(w.getBounds()) + ' vis ' + w.isVisible() : '-'}` + String.fromCharCode(10));
    if (w && !w.isDestroyed()) { aplicarMouse(qual, est === 2); w.webContents.send('mouseSobre', est); }
  }
  if (alvo) { if (capturaFoco && capturaFoco.qual !== alvo.qual && !apertado()) soltarCaptura(); if (!apertado()) ligarCaptura(alvo.qual, alvo.w); }
  else if (capturaFoco && !apertado()) soltarCaptura();
}
let redim = null, mover = null, opacidadeT = null;
// arrasto de tamanho (canto ou laterais): segue o cursor e para sozinho ao soltar o botão (mesmo se a tela não avisar)
function seguirTamanho(calc, modo, centro) {
  clearInterval(redim); let ant = 0;
  redim = setInterval(() => {
    let solto = false; try { solto = !teclaApertada(0x01); } catch {}
    if (solto || !hud || hud.isDestroyed()) { clearInterval(redim); redim = null; salvarCfg(); enviar(); medirHud(); return; }
    const f = limitarTamanhoHud(calc(screen.getCursorScreenPoint()) / (larguraBaseHud() * escalaJogo()));
    if (Math.abs(f - ant) >= 0.01) { ant = f; aplicarTamanhoHud(f, modo, centro); }
  }, 16);
}
ipcMain.handle('janela', (_, qual, acao, valor) => {
  const w = janelaDe(qual); if (!w || w.isDestroyed()) return;
  // até 400 zonas: uma build com as suportes abertas passa fácil de 40 botões (o limite antigo deixava as últimas bolinhas sem clique)
  if (acao === 'zonas') { zonas[qual] = Array.isArray(valor) ? valor.slice(0, 400).filter(r => Array.isArray(r) && r.length === 4 && r.every(Number.isFinite)) : []; mouseSobre[qual] = -1; return; }
  if (acao === 'mouse') return aplicarMouse(qual, !!valor || mouseSobre[qual] === 2);
  if (acao === 'pin') {
    cfg.hud.travado = !cfg.hud.travado;
    aplicarMouse(qual, true);
  }
  if (acao === 'opacidade') { const v = Math.max(0.3, Math.min(1, +valor || 1)); cfg.hud.opacidade = v; clearTimeout(opacidadeT); opacidadeT = setTimeout(() => { salvarCfg(); enviar(); }, 300); return; }
  if (acao === 'fechar') return alternarHud(false);
  if (acao === 'ajustes') {
    if (vivo.foco === 'jogo' || dentroDoJogo()) abrirSobreJogo(); else criarPainel();
    const ir = () => painel.webContents.executeJavaScript(`window.irGuia && window.irGuia('ajustes', ${JSON.stringify(valor || 'sec-hud')})`).catch(() => {});
    if (painel.webContents.isLoading()) painel.webContents.once('did-finish-load', () => setTimeout(ir, 300)); else ir();
    return;
  }
  // redimensionar pelo canto: segue o mouse até soltar (o tamanho de tudo acompanha: texto, ícones e caixa)
  if (acao === 'redim-inicio' && qual === 'hud' && !fixa(qual)) {
    const x0 = w.getBounds().x;
    seguirTamanho(p => p.x - x0 + 6, 'canto');
    return;
  }
  // HUD do meio: estica e encolhe pelas duas laterais, sempre a partir do centro (cresce para a esquerda e para a direita
  // ao mesmo tempo); o botão ↔ da barrinha passa pelos tamanhos prontos
  if (acao === 'redim-lados-inicio' && qual === 'hud' && !fixa(qual)) {
    const b0 = w.getBounds(), c = b0.x + b0.width / 2;
    seguirTamanho(p => 2 * (Math.abs(p.x - c) + 6), 'centro', c);
    return;
  }
  // ↔: o próximo tamanho pronto (depois do maior, volta ao menor)
  if (acao === 'largura' && qual === 'hud' && !fixa(qual)) {
    const atual = limitarTamanhoHud(cfg.hud.tamanho || 1), prox = PASSOS_HUD.find(v => v > atual + 0.02) || PASSOS_HUD[0];
    aplicarTamanhoHud(prox, 'centro'); salvarCfg(); enviar(); setTimeout(medirHud, 80);
    return;
  }
  if (acao === 'tamanho' && qual === 'hud') { aplicarTamanhoHud(+valor || 1, 'centro'); salvarCfg(); enviar(); setTimeout(medirHud, 80); return; }
  // mover pela barrinha: a janela segue o cursor mantendo o ponto onde foi agarrada
  if (process.env.MIP_DEPURAR && /^mover/.test(acao)) process.stderr.write(`[mover] ${qual} ${acao} fixa=${fixa(qual)} cursor=${JSON.stringify(screen.getCursorScreenPoint())} botao=${teclaApertada(0x01)}` + String.fromCharCode(10));
  if (acao === 'mover-inicio' && !fixa(qual)) {
    clearInterval(mover);
    const p0 = screen.getCursorScreenPoint(), b0 = w.getBounds(), dx = p0.x - b0.x, dy = p0.y - b0.y;
    if (qual === 'hud') movendoPorCodigo = true;
    // segue o cursor enquanto o botão esquerdo do mouse estiver apertado (lido do Windows: não depende da janela)
    mover = setInterval(() => {
      let solto = false; try { solto = !teclaApertada(0x01) && !teclaApertada(0x02); } catch {}
      if (solto) { clearInterval(mover); mover = null; movendoPorCodigo = false; const [x, y] = w.getPosition(); if (qual === 'hud') Object.assign(cfg.hud, { x, y, manual: true }); salvarCfg(); return; }
      // o lugar novo já vai para os ajustes: quando o HUD muda de altura ele se reposiciona por eles
      const p = screen.getCursorScreenPoint(), x = p.x - dx, y = p.y - dy;
      if (qual === 'hud') Object.assign(cfg.hud, { x, y, manual: true });
      w.setPosition(x, y);
    }, 16);
    return;
  }
  if (acao === 'mover-fim') {
    if (!mover) return; clearInterval(mover); mover = null; movendoPorCodigo = false;
    const [x, y] = w.getPosition();
    if (qual === 'hud') Object.assign(cfg.hud, { x, y, manual: true });
  }
  if (acao === 'redim-fim') { clearInterval(redim); redim = null; salvarCfg(); if (qual === 'hud') medirHud(); }
  salvarCfg(); enviar();
});

// ==============================================================================================================
// 8. Jogo na frente: foco, ESC, jogo aberto e tarefas pesadas
// ==============================================================================================================
// ---------- dentro do jogo: quem está na frente? ----------
// 'jogo' = PoE2 ou Diablo IV na frente (casado pelo executável); 'app' = o próprio DropQuest; 'outro' = qualquer outro programa
let painelSobreJogo = false, abertoEm = 0;
function vigiarFoco() {
  let f = null; try { f = janelaNaFrente(); } catch {}
  if (!f) return;
  const g = jogoDoExe(f.exe, f.caminho);   // o PoE1 (mesmo nome de .exe, outra pasta) não conta
  const foco = g ? 'jogo' : f.pid === process.pid ? 'app' : 'outro';
  const mudou = foco !== vivo.foco || (g && g !== vivo.jogoFrente);
  if (g) {
    vivo.jogoFrente = g;
    // o log certo é o da pasta do jogo que está aberto (Steam, GGG ou outro lugar): se for outro, passa a ler esse
    if (g === 'poe2' && f.caminho) {
      const logJogo = logDaPasta(path.join(path.dirname(f.caminho), 'logs')).arquivo;
      if (logJogo && !ehLogPoe1(logJogo) && logJogo.toLowerCase() !== String(cfg.logPath || '').toLowerCase()) { cfg.logPath = logJogo; salvarCfg(); log.iniciar(logJogo); }
    }
    if (cfg.jogo !== g) { cfg.jogo = g; salvarCfg(); }   // casa o separador com o jogo aberto
    if (mapeamento().modo === 'auto' && usarPerfil(g)) { cfg.mapeamento = { ...mapeamento(), jogo: g }; salvarCfg(); enviar(); }
  } else if (foco === 'outro') vivo.jogoFrente = null;
  const antes = vivo.foco;
  vivo.foco = foco;
  if (foco === 'jogo' && antes !== 'jogo') setTimeout(repintar, 120);   // voltou para o jogo: HUD e barra pintam de novo
  if (PRINT && mudou) process.stderr.write('[foco] ' + foco + ' ' + f.exe + String.fromCharCode(10));
  // Alt+Tab e clique em outra janela (pedido do Imp, 12/12/2026): o painel é uma janela comum do Windows. Nada de
  // esconder na bandeja, sumir ao clicar no jogo ou voltar sozinho: só minimiza/fecha/maximiza pelos botões dele.
  // O painel aberto por cima do jogo (segurar ESC) deixa de ficar "sempre no topo" assim que o foco sai dele, para o
  // Alt+Tab trocar de janela de verdade (o jogo ou o outro programa vem para a frente e o painel fica atrás, aberto).
  // Logo depois de abrir (1,5 s) não mexe, para dar tempo do Windows passar o foco para o painel.
  if (foco !== 'app' && antes === 'app' && painelSobreJogo && Date.now() - abertoEm > 1500) {
    painelSobreJogo = false;
    try { if (painel && !painel.isDestroyed()) painel.setAlwaysOnTop(false); } catch {}
  }
  if (mudou) { aplicarVisibilidade(); ajustarAtalhos(); enviar(); }
}
// atalhos do teclado só valem dentro do jogo (fora dele, Ctrl+F1 etc. ficam livres para os outros programas)
let atalhosLigados = null;
function ajustarAtalhos() {
  const ligar = dentroDoJogo() || !cfg.hud.soJogo;
  if (ligar === atalhosLigados) return;
  atalhosLigados = ligar;
  if (ligar) registrarAtalhos(); else globalShortcut.unregisterAll();
}
// abre o painel por cima do jogo ao segurar ESC
// ---------- abrir/fechar a janela do app com uma animação curta (desce 14 px aparecendo; sobe sumindo) ----------
let animJan = null, animBase = null;
function animarPainel(abrir, fim) {
  if (!painel || painel.isDestroyed() || PRINT && !process.env.MIP_ANIMAR) { if (!abrir && painel && !painel.isDestroyed()) painel.hide(); return fim && fim(); }
  clearInterval(animJan);
  const b = painel.getBounds(); if (animBase == null) animBase = b.y;
  const base = animBase, D = 14, PASSOS = 11; let i = 0;
  if (abrir) { try { painel.setOpacity(0); painel.setPosition(b.x, base - D); } catch {} }
  animJan = setInterval(() => {
    i++; const t = i / PASSOS, e = 1 - Math.pow(1 - t, 3), p = abrir ? e : 1 - e;
    try { painel.setOpacity(Math.max(0, Math.min(1, p))); painel.setPosition(b.x, Math.round(base - D * (1 - p))); } catch {}
    if (i >= PASSOS) {
      clearInterval(animJan); animJan = null; animBase = null;
      try { if (!abrir) painel.hide(); painel.setPosition(b.x, base); painel.setOpacity(1); } catch {}
      if (fim) fim();
    }
  }, 16);
}
// qual tela do app está aberta (para a barra do jogo acender o ícone dela); vazio = janela fechada
function marcarTela(g) { if (vivo.telaApp !== g) { vivo.telaApp = g; enviar(); } }
function abrirSobreJogo() {
  if (PRINT) process.stderr.write('[sobre] abriu ' + Date.now() + String.fromCharCode(10));
  criarPainel();
  painel.setAlwaysOnTop(true, 'screen-saver');
  const jaVisivel = painel.isVisible();
  if (!jaVisivel) { try { painel.setOpacity(0); } catch {} }
  painel.show(); painel.moveTop(); painel.focus();
  if (!jaVisivel) animarPainel(true);
  painelSobreJogo = true; abertoEm = Date.now();
}
function esconderSobreJogo() {
  painelSobreJogo = false;
  if (painel && !painel.isDestroyed() && painel.isVisible()) animarPainel(false, () => { try { painel.setAlwaysOnTop(false); } catch {} marcarTela(''); });
}
// segurar ESC (meio segundo) com o jogo na frente abre o DropQuest; um toque rápido continua indo para o jogo
let escDesde = 0;
// Segurar ESC no jogo: o app só PERGUNTA ao Windows se o ESC está apertado (GetAsyncKeyState), 20 vezes por segundo.
// Não há gancho de teclado nem de mouse: as teclas e o mouse vão direto para o jogo, sem passar pelo DropQuest.
function iniciarTeclado() {
  if (PRINT && !process.env.MIP_TECLADO) return;
  setInterval(() => {
    if (vivo.foco !== 'jogo' && !painelSobreJogo) { escDesde = 0; return; }
    const apertado = teclaApertada(0x1B);
    if (!apertado) { escDesde = 0; escUsado = false; return; }
    if (!escDesde) escDesde = Date.now();
    if (!escUsado && Date.now() - escDesde >= 500) {
      escUsado = true;
      if (painelSobreJogo) esconderSobreJogo(); else if (vivo.foco === 'jogo') abrirSobreJogo();
    }
  }, 50);
}
let escUsado = false;
// jogo aberto? Lido direto da lista de processos do Windows (rápido, sem abrir o tasklist a cada vez)
function conferirJogo() {
  const abertos = jogosAbertos();
  if (!abertos) return;
  const aberto = abertos.has('poe2') || abertos.has('d4');
  if (aberto !== vivo.jogo) { vivo.jogo = aberto; aplicarVisibilidade(); enviar(); if (!aberto) tarefasPesadas(); }
}
// Tarefas pesadas (baixar dados da internet) nunca rodam com o jogo aberto:
// para não disputar internet nem processador com o jogo. Esperam o jogo fechar.
function tarefasPesadas() {
  if (PRINT) return;
  if (vivo.jogo) return;   // com o jogo aberto espera: conferirJogo() chama de novo quando o jogo fechar
  const m = dados.meta, agora = Date.now();
  if (cfg.atualizarSozinho && (!m || agora - m.quando > 24 * 3600e3)) rodarAtualizacao(!m || !m.poe2dbQuando || agora - m.poe2dbQuando > 7 * 24 * 3600e3);
  // Drop Builder: só pergunta se há versão nova do Path of Building (1x por dia); quem atualiza é o jogador, pelo aviso
  if (builder) builder.verificar(false).catch(() => {});
}

// ==============================================================================================================
// 9. Comandos: ações (controle e teclado), atalhos e menu da bandeja
// ==============================================================================================================
const ORDEM_POS = ['esquerda', 'meio', 'direita'];
// Corrida da campanha: as mesmas 5 ações em todo lugar (botões do HUD e do app, teclado e controle).
//   iniciar (ou play/continuar) · pausar (alterna pausa) · parar · resetar · e o Marcar quest concluída (campanha.marcar)
function acaoCorrida(a, hora = Date.now()) {
  sincronizarCronometro();
  if (a === 'iniciar' || a === 'play') campanha.iniciar(hora);
  else if (a === 'pausar') campanha.alternarPausa(hora);
  else if (a === 'continuar') campanha.continuar(hora);
  else if (a === 'parar') campanha.parar(hora);
  else if (a === 'resetar') campanha.resetar();
}
// Tempo deste mapa: iniciar (play/continuar; parado ou zerado começa do zero no mapa atual), pausar (alterna), parar (grava), zerar
function acaoMapa(a, hora = Date.now()) {
  if (!timerMapa) return;
  if (a === 'iniciar') timerMapa.continuar(hora);
  else if (a === 'pausar') { if (timerMapa.pausado) timerMapa.continuar(hora); else timerMapa.pausar(hora); }
  else if (a === 'parar') timerMapa.parar(hora);
  else if (a === 'zerar') timerMapa.zerar(hora);
}
// Gemas da build pelo teclado ou pelo controle (o log do jogo não avisa quando você pega uma gema):
//   gemaProxima = marca a PRÓXIMA gema que falta, na ordem da build (habilidade, depois as suportes, grupo a grupo)
//   gemaDesfazer = desmarca a última marcada (para um toque errado)
// A ordem é a do ato (ou da fase) que o HUD mostra agora. O HUD avisa o que marcou e qual é a próxima.
const ORDEM_ATOS = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6'];   // sem Interlúdio: saiu do jogo
function varianteAtual(b) {
  const f = (cfg.buildFase || {})[b.id]; if (f && b.atos[f]) return f;
  const id = (campanha.atos[campanha.ato] || {}).id || 'a1', k = id;
  return b.atos[k] ? k : ORDEM_ATOS.find(x => b.atos[x]) || Object.keys(b.atos).find(x => /^eg\d+$/.test(x));
}
// cada suporte é marcada DENTRO da habilidade dela ("<habilidade>><suporte>"): marcar uma habilidade marca só as
// suportes dela, nunca a mesma suporte usada em outra habilidade (pedido do Imp, 10/12/2026). A habilidade continua
// valendo pelo id dela em todos os atos. Marcação antiga (só o id da suporte) ainda conta onde a habilidade está marcada.
const chaveSup = (g, s) => g.id + '>' + s.id;
const ordemGemas = b => ((b.atos || {})[varianteAtual(b)] || []).flatMap(g => g && g.id ? [{ ...g, chave: g.id }, ...(g.suportes || []).filter(x => x && x.id).map(x => ({ ...x, chave: chaveSup(g, x), principal: g.id }))] : []);
const gemaTem = (pegas, o) => pegas.has(o.chave) || (!!o.principal && pegas.has(o.id) && pegas.has(o.principal));
const gemasMarcadas = [];   // a pilha do "desmarcar a última" (só nesta sessão)
function buildDoHud() { const vis = buildsCache.filter(b => !(cfg.buildsOcultas || []).includes(b.id)); return vis.find(b => b.id === cfg.buildAtiva) || vis[0]; }
function marcarGema(acao) {
  const b = buildDoHud(), hora = Date.now();
  if (!b || b.formato !== 'atos') { vivo.gemaAviso = { tipo: 'sem-build', hora }; return; }
  cfg.gemasPegas = cfg.gemasPegas || {}; garantirBase(b.id);
  const pegas = new Set(cfg.gemasPegas[b.id] || []), ordem = ordemGemas(b);
  let alvo = null;
  if (acao === 'proxima') {
    alvo = ordem.find(g => !gemaTem(pegas, g));
    if (!alvo) { vivo.gemaAviso = { tipo: 'completa', hora }; return; }
    pegas.add(alvo.chave); gemasMarcadas.push({ bid: b.id, id: alvo.chave });
  } else {
    let u = gemasMarcadas.pop(); while (u && u.bid !== b.id) u = gemasMarcadas.pop();
    const ultima = u ? ordem.find(g => g.chave === u.id) : [...ordem].reverse().find(g => gemaTem(pegas, g));   // sem pilha: a última marcada na ordem
    alvo = ultima || (u ? { chave: u.id, id: u.id, nome: u.id } : null);
    if (!alvo) { vivo.gemaAviso = { tipo: 'nada', hora }; return; }
    pegas.delete(alvo.chave); if (alvo.principal) pegas.delete(alvo.id);
  }
  cfg.gemasPegas[b.id] = [...pegas];
  const prox = ordem.find(g => !gemaTem(pegas, g));
  vivo.gemaAviso = { tipo: acao === 'proxima' ? 'marcou' : 'desmarcou', nome: alvo.nome, proxima: prox ? prox.nome : null, hora };
}
function acaoControle(a) {
  if (cfg.controle.ativo === false) return;
  if (a === 'precoItem') return priceCheck().verificar();
  if (a === 'compararItem') return builder ? comparador().verificar() : null;
  if (/^pc[A-Z]/.test(a)) return priceCheck().comando(a);   // comandos da janelinha do price check pelo controle
  if (a === 'avancar') campanha.avancar();
  else if (a === 'marcar') campanha.marcar();
  else if (a === 'corridaIniciar') acaoCorrida('iniciar');
  else if (a === 'mapaIniciar') acaoMapa('iniciar');
  else if (a === 'mapaPausar') acaoMapa('pausar');
  else if (a === 'mapaParar') acaoMapa('parar');
  else if (a === 'mapaZerar') acaoMapa('zerar');
  else if (a === 'corridaPausar') acaoCorrida('pausar');
  else if (a === 'corridaParar') acaoCorrida('parar');
  else if (a === 'corridaResetar') acaoCorrida('resetar');
  else if (a === 'gemas') abrirGemasDoJogo();
  else if (a === 'gemaProxima') marcarGema('proxima');
  else if (a === 'gemaDesfazer') marcarGema('desfazer');
  else if (a === 'voltar') campanha.voltar();
  else if (a === 'hud') return alternarHud();
  else if (a === 'painel') return painel && painel.isVisible() ? esconderSobreJogo() : vivo.foco === 'jogo' ? abrirSobreJogo() : criarPainel();   // o mesmo do atalho Ctrl+F2
  else if (a === 'modo') trocarTela('controle');
  else if (a === 'posProxima' || a === 'posAnterior') { const i = ORDEM_POS.indexOf(cfg.hud.posicao); return escolherPosicao(ORDEM_POS[(i + (a === 'posProxima' ? 1 : 2)) % 3]); }
  salvarCfg(); enviar();
}
const MENU = {
  pt: { abrir: 'Abrir painel', esconder: 'Esconder HUD', mostrar: 'Mostrar HUD', destravar: 'Destravar HUD (poder arrastar)', travar: 'Travar HUD (clique passa pelo HUD)', recarregar: 'Recarregar a tela do app (se travou)', sair: 'Sair' },
  en: { abrir: 'Open panel', esconder: 'Hide HUD', mostrar: 'Show HUD', destravar: 'Unlock HUD (drag it)', travar: 'Lock HUD (clicks go through)', recarregar: 'Reload the app screen (if it froze)', sair: 'Quit' }
};
function montarMenu() {
  if (!tray) return;
  const T = MENU[cfg.idioma] || MENU.pt;
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: T.abrir, click: criarPainel },
    appAtual.estado === 'disponivel'
      ? { label: (cfg.idioma === 'en' ? 'Update to v' : 'Atualizar para v') + appAtual.versao, click: () => { criarPainel(); if (painel && !painel.isDestroyed()) painel.show(); baixarAtualizacao(); } }
      : { label: cfg.idioma === 'en' ? 'Check for updates' : 'Procurar atualização', click: procurarAtualizacaoBandeja },
    { type: 'separator' },
    { label: cfg.hud.visivel ? T.esconder : T.mostrar, click: () => alternarHud() },
    { label: cfg.hud.travado ? T.destravar : T.travar, click: () => { cfg.hud.travado = !cfg.hud.travado; aplicarTrava(); salvarCfg(); enviar(); montarMenu(); } },
    { type: 'separator' },
    // destravar sem fechar o app: recarrega a tela do painel e o HUD
    { label: T.recarregar, click: () => { anotarTravamento('bandeja', 'recarregou pelo menu'); for (const w of [painel, hud]) if (w && !w.isDestroyed()) { try { w.webContents.reload(); } catch {} } } },
    { label: T.sair, click: () => { app.saindo = true; app.quit(); } }
  ]));
}

// ---------- mapeamento por jogo (atalhos do teclado e botões do controle) ----------
// Cada jogo tem o seu: cfg.perfis[jogo] = { atalhos, botoes }. O que está em uso fica em cfg.atalhos e
// cfg.controle.botoes (é o que os Ajustes mostram e editam). Automático: quando o app reconhece o executável do
// jogo na frente, carrega o mapeamento dele. Manual: fica o jogo que a pessoa escolheu.
function guardarPerfil() {
  cfg.perfis = cfg.perfis || {};
  cfg.perfis[cfg.perfilAtivo || 'poe2'] = { atalhos: { ...cfg.atalhos }, botoes: { ...((cfg.controle || {}).botoes || {}) } };
}
function usarPerfil(jogo) {
  jogo = jogo === 'd4' ? 'd4' : 'poe2';
  if ((cfg.perfilAtivo || 'poe2') === jogo) return false;
  guardarPerfil();
  const p = (cfg.perfis || {})[jogo];
  cfg.atalhos = { ...PADRAO.atalhos, ...((p && p.atalhos) || {}) };
  cfg.controle.botoes = p && p.botoes ? { ...p.botoes } : {};
  cfg.perfilAtivo = jogo;
  if (globalShortcut) registrarAtalhos();
  return true;
}
const mapeamento = () => ({ modo: 'auto', jogo: 'poe2', ...(cfg.mapeamento || {}) });
ipcMain.handle('mapeamento', (_, m = {}) => {
  cfg.mapeamento = { ...mapeamento(), ...(m.modo ? { modo: m.modo === 'manual' ? 'manual' : 'auto' } : {}), ...(m.jogo ? { jogo: m.jogo === 'd4' ? 'd4' : 'poe2' } : {}) };
  // escolher o jogo nos Ajustes já carrega o mapeamento dele para configurar
  if (m.jogo) usarPerfil(cfg.mapeamento.jogo);
  else if (cfg.mapeamento.modo === 'manual') usarPerfil(cfg.mapeamento.jogo);
  else if (vivo.jogoFrente) usarPerfil(vivo.jogoFrente);
  salvarCfg(); enviar(); montarMenu();
});
function registrarAtalhos() {
  globalShortcut.unregisterAll();
  const acoes = {
    hud: () => alternarHud(),
    painel: () => (painel && painel.isVisible() ? esconderSobreJogo() : vivo.foco === 'jogo' ? abrirSobreJogo() : criarPainel()),
    avancar: () => { campanha.avancar(); salvarCfg(); enviar(); },
    voltar: () => { campanha.voltar(); salvarCfg(); enviar(); },
    marcar: () => { campanha.marcar(); salvarCfg(); enviar(); },
    corridaIniciar: () => { acaoCorrida('iniciar'); salvarCfg(); enviar(); },
    mapaIniciar: () => { acaoMapa('iniciar'); salvarCfg(); enviar(); },
    mapaPausar: () => { acaoMapa('pausar'); salvarCfg(); enviar(); },
    mapaParar: () => { acaoMapa('parar'); salvarCfg(); enviar(); },
    mapaZerar: () => { acaoMapa('zerar'); salvarCfg(); enviar(); },
    corridaPausar: () => { acaoCorrida('pausar'); salvarCfg(); enviar(); },
    corridaParar: () => { acaoCorrida('parar'); salvarCfg(); enviar(); },
    corridaResetar: () => { acaoCorrida('resetar'); salvarCfg(); enviar(); },
    posicao: () => escolherPosicao({ esquerda: 'meio', meio: 'direita', direita: 'esquerda' }[cfg.hud.posicao] || 'esquerda'),
    modo: () => { trocarTela('teclado'); salvarCfg(); enviar(); },
    gemaProxima: () => { marcarGema('proxima'); salvarCfg(); enviar(); },
    gemaDesfazer: () => { marcarGema('desfazer'); salvarCfg(); enviar(); },
    precoItem: () => priceCheck().verificar(),
    compararItem: () => { if (builder) comparador().verificar(); }
  };
  for (const [k, fn] of Object.entries(acoes)) { try { if (cfg.atalhos[k]) globalShortcut.register(cfg.atalhos[k], fn); } catch {} }
}
// teclas escolhidas pelo usuário (Ajustes → Atalhos). Devolve um erro curto se não der para usar.
ipcMain.handle('atalho', (_, k, acc) => {
  if (!(k in PADRAO.atalhos)) return 'acao';
  if (acc === null) { cfg.atalhos = { ...PADRAO.atalhos }; }
  else {
    // a mesma tecla em outro lugar: sai de lá e o painel avisa ("movido:<de onde saiu>")
    const outro = acc && Object.keys(cfg.atalhos).find(o => o !== k && cfg.atalhos[o] === acc);
    if (outro) { cfg.atalhos[outro] = ''; cfg.atalhos[k] = acc; atalhosLigados = null; globalShortcut.unregisterAll(); ajustarAtalhos(); salvarCfg(); enviar(); return 'movido:' + outro; }
    if (acc && !/^((Ctrl|Alt|Shift|Super)\+)*[^+]+$/.test(acc)) return 'invalida';
    cfg.atalhos[k] = acc || '';
  }
  atalhosLigados = null; globalShortcut.unregisterAll(); ajustarAtalhos();
  salvarCfg(); enviar(); return '';
});

// ==============================================================================================================
// 10. Pedidos das telas (IPC)
// ==============================================================================================================
// ---------- pedidos das telas ----------
ipcMain.handle('estado', () => estadoCompleto());
function baixarAtualizacao() { if (updater && appAtual.estado === 'disponivel') { appAtual.estado = 'baixando'; appAtual.pct = 0; enviar(); updater.downloadUpdate().catch(() => {}); } }
// Mac sem assinatura da Apple: o atualizador não consegue instalar sozinho, então o botão abre a página da versão nova
// botãozinho ↻ ao lado do Atualizar: procura versão nova agora (sem esperar a conferência de 30 em 30 min)
ipcMain.handle('procurarAtualizacaoApp', async () => {
  if (!updater) { Object.assign(appAtual, { estado: appAtual.estado === 'dev' ? 'dev' : 'nada' }); enviar(); return appAtual; }
  if (['baixando', 'instalando'].includes(appAtual.estado)) return appAtual;
  Object.assign(appAtual, { estado: 'verificando', erro: '' }); enviar();
  await updater.checkForUpdates().catch(e => Object.assign(appAtual, { estado: 'nada', erro: String(e && e.message || e).slice(0, 160) }));
  if (appAtual.estado === 'verificando') Object.assign(appAtual, { estado: 'nada' });
  enviar(); return appAtual;
});
ipcMain.handle('atualizarApp', () => process.platform === 'darwin' ? shell.openExternal('https://github.com/manoimp/DropQuest/releases/latest') : baixarAtualizacao());
// as telas avisam que desenharam (ok) ou que quebraram (erro) — sem o ok em 20 s, entra o resgate
let painelOk = false;
ipcMain.handle('telaOk', () => { painelOk = true; });
ipcMain.handle('telaErro', (_, msg) => { if (!painelOk) modoResgate('erro na tela: ' + msg); });
ipcMain.handle('dados', () => pacoteDados());
ipcMain.on('telaAtual', (_, g) => { if (painel && !painel.isDestroyed() && painel.isVisible() && vivo.telaApp !== 'jarvimp') marcarTela(String(g || '')); });
// gemas para os soquetes de gema do Crafting: nome, ícone e se é suporte (uma por nome)
// gemas do catálogo do banco de dados (Atualizar Banco de Dados: poe2db, Wiki, RePoE): as do patch novo que ainda
// não estão no gemas.json entram em todas as listas de gemas (Crafting, Drop Builder, nomes em PT-BR e ícones)
let gemasCatCache = null;
function gemasDoCatalogo() {
  if (gemasCatCache) return gemasCatCache;
  try { gemasCatCache = (((banco().catalogo() || {}).categorias || {}).gemas || []).filter(g => g && g.nome && g.nome.en).map(g => ({ n: g.nome.en, pt: g.nome.pt && g.nome.pt !== g.nome.en ? g.nome.pt : '', i: /^Art\//.test(g.icone || '') ? g.icone : '', s: /support/i.test((g.classe && g.classe.en) || '') ? 1 : 0, dp: (g.desc && g.desc.pt) || '', de: (g.desc && g.desc.en) || '' })); } catch { gemasCatCache = []; }
  return gemasCatCache;
}
let gemasListaCache = null;
ipcMain.handle('gemasLista', () => {
  if (!gemasListaCache) {
    const m = new Map();
    try { for (const g of Object.values(JSON.parse(fs.readFileSync(arqDado('gemas.json'), 'utf8')))) if (g.n && g.n !== 'Coming Soon' && !/[{}[]|DNT|UNUSED|^Test|Unknown|Monster|Player Default/i.test(g.n) && !m.has(g.n)) m.set(g.n, { n: g.n, i: /^Art\//.test(g.i || '') ? g.i : '', s: g.s ? 1 : 0 }); } catch {}
    // cor, tier e tags (inglês e PT-BR) do poe2db (data/gemas-tags.json) e a descrição de cada gema, para a janela de escolher gema
    const ler = f => { try { return JSON.parse(fs.readFileSync(arqDado(f), 'utf8')); } catch { return {}; } };
    const tags = banco().lerDado('gemas-tags.json') || {}, dPt = ler('descricoes-pt.json'), dEn = ler('descricoes-en.json');
    for (const [n, x] of Object.entries(tags)) { const g = m.get(n) || { n, i: x.i || '', s: x.s }; if (x.i) g.i = x.i; Object.assign(g, { c: x.c, t: x.t, tg: x.tg, tp: x.tp, np: x.np, sec: x.sec, st: x.st || null, dp: dPt[n] || '', de: dEn[n] || '' }); m.set(n, g); }
    for (const x of gemasDoCatalogo()) { const g = m.get(x.n); if (!g) m.set(x.n, { n: x.n, i: x.i, s: x.s, np: x.pt || undefined, dp: x.dp, de: x.de }); else { if (!g.i && x.i) g.i = x.i; if (!g.dp && x.dp) g.dp = x.dp; if (!g.de && x.de) g.de = x.de; if (!g.np && x.pt) g.np = x.pt; } }
    gemasListaCache = [...m.values()].sort((a, b) => a.n.localeCompare(b.n));
  }
  return gemasListaCache;
});
ipcMain.handle('atualizar', () => { rodarAtualizacao(true); });
// Ajustes → "Atualizar Banco de Dados": itens novos (bases, únicos, gemas, runas, núcleos, ídolos, currencies, essências,
// presságios) do RePoE, POE2WAY, poe2db, Path of Exile 2 Wiki e vaal.tools, gravados em <userData>/banco (src/banco-dados.js)
function avisarBanco(e) { if (painel && !painel.isDestroyed()) painel.webContents.send('bancoDados', e); }
// depois de Atualizar (ou Restaurar) o banco: TODA lista lida dos arquivos do banco é lida de novo (itens, gemas,
// únicos, descrições, ícones), e as telas abertas (Crafting, Drop Builder, Builds) recarregam pelo bancoVer
function limparCachesBanco() {
  craftCache = null; descCache = null; icoUniMapa = null; iconesGemas = null; itensPtCache = null;
  gemasIco = null; gemasInfoCache = null; gemasListaCache = null; gemasCatCache = null; guiaBase = null;
  buildsCache = lerBuilds(); bancoVer++; dadosVer++; enviar();
}
async function rodarBancoDados() {
  const r = await banco().atualizar({ aviso: avisarBanco });
  if (r.resumo) {
    limparCachesBanco();
  }
  avisarBanco(banco().estado());
  return banco().estado();
}
ipcMain.handle('bancoDados', (_, acao) => {
  if (acao === 'atualizar') { rodarBancoDados(); return banco().estado(); }
  if (acao === 'cancelar') { banco().cancelar(); return banco().estado(); }
  if (acao === 'restaurar') { banco().restaurar(); limparCachesBanco(); return banco().estado(); }
  if (acao === 'reiniciar') { setTimeout(() => { app.relaunch(); app.exit(0); }, 300); return true; }
  if (acao === 'pasta') { fs.mkdirSync(banco().PASTA, { recursive: true }); shell.openPath(banco().PASTA); return true; }
  return banco().estado();
});
ipcMain.handle('atualizarSozinho', (_, v) => { cfg.atualizarSozinho = !!v; salvarCfg(); enviar(); });
ipcMain.handle('recarregarBuilds', () => { buildsCache = lerBuilds(); dadosVer++; enviar(); });
ipcMain.handle('ir', (_, a, p) => { campanha.ir(a, p); salvarCfg(); enviar(); });
ipcMain.handle('avancar', () => { campanha.avancar(); salvarCfg(); enviar(); });
ipcMain.handle('voltar', () => { campanha.voltar(); salvarCfg(); enviar(); });
ipcMain.handle('zerar', () => { campanha.zerar(); salvarCfg(); enviar(); });
// Modo nuvem: a janela do GeForce Now / Boosteroid / Shadow conta como o jogo (sem log: as quests avançam pelo atalho)
ipcMain.handle('nuvem', (_, ativo) => { cfg.nuvem = { ...(cfg.nuvem || {}), ativo: !!ativo }; definirNuvem(cfg.nuvem.ativo, cfg.jogo); salvarCfg(); enviar(); });

// ---------- Top 5 mecânicas: preços do servidor do DropQuest (o mesmo precos() da Economia e do Price check) ----------
ipcMain.handle('mecanicas', async (_, forcar) => {
  const M = require('./mecanicas');
  let guias = null; try { guias = JSON.parse(fs.readFileSync(path.join(RAIZ, 'data', 'mecanicas-guias.json'), 'utf8')); } catch {}
  try {
    const ind = await precos().ligas(!!forcar);
    const r = await precos().liga(M.ligaDoRanking(ind), !!forcar);
    return { ranking: M.rankear(r.dados, precos().nomes()), origem: r.origem, guias };
  } catch (e) { return { erro: String(e.message || e), guias }; }
});

// ---------- backup: o usuário guarda as informações dele numa pasta e carrega de volta se o app der problema ----------
// Vai no backup só o que é do usuário (ajustes, controle, speedrun, progresso, builds, inventário do Crafting, Drop Atlas);
// o que o app baixa de novo sozinho (dados do jogo, ícones, Path of Building, caches) fica de fora.
const ITENS_BACKUP = ['config.json', 'builds', 'craft-inventario.json', 'dropbuilder-atlas.json', 'dropbuilder-atlas-lista.json', 'waystones-setups.json'];
const carimbo = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}-${p(d.getMinutes())}`; };
function copiarItens(de, para) {
  const feitos = [];
  for (const nome of ITENS_BACKUP) {
    const o = path.join(de, nome); if (!fs.existsSync(o)) continue;
    fs.cpSync(o, path.join(para, nome), { recursive: true, force: true }); feitos.push(nome);
  }
  return feitos;
}
ipcMain.handle('backup', async (_, acao) => {
  const ud = app.getPath('userData');
  if (acao === 'salvar') {
    const r = await dialog.showOpenDialog(painel || undefined, { title: 'DropQuest · backup', properties: ['openDirectory', 'createDirectory'] });
    if (r.canceled || !r.filePaths[0]) return { cancelado: true };
    try {
      salvarCfgAgora();
      const dest = path.join(r.filePaths[0], 'DropQuest-backup-' + carimbo());
      fs.mkdirSync(dest, { recursive: true });
      const itens = copiarItens(ud, dest);
      fs.writeFileSync(path.join(dest, 'backup.json'), JSON.stringify({ app: 'DropQuest', versao: app.getVersion(), quando: new Date().toISOString(), itens }, null, 2));
      return { ok: true, pasta: dest, itens };
    } catch (e) { return { erro: e.message }; }
  }
  if (acao === 'carregar') {
    const r = await dialog.showOpenDialog(painel || undefined, { title: 'DropQuest · carregar backup', properties: ['openDirectory'] });
    if (r.canceled || !r.filePaths[0]) return { cancelado: true };
    const pasta = r.filePaths[0];
    let info = null; try { info = JSON.parse(fs.readFileSync(path.join(pasta, 'backup.json'), 'utf8')); } catch {}
    if (!info || info.app !== 'DropQuest') return { erro: 'nao-e-backup' };
    try {
      // antes de trocar, o estado de agora vira uma reserva na pasta do usuário (dá para voltar se carregou o backup errado)
      clearTimeout(tSalvar); salvarCfgAgora();
      copiarItens(ud, path.join(ud, 'antes-do-backup-' + carimbo()));
      const itens = copiarItens(pasta, ud);
      // reabre o app já com as informações do backup (app.exit não grava a configuração da memória por cima)
      setTimeout(() => { app.relaunch(); app.exit(0); }, 400);
      return { ok: true, itens, versao: info.versao, quando: info.quando };
    } catch (e) { return { erro: e.message }; }
  }
  return { erro: 'acao' };
});
ipcMain.handle('marcosVistos', () => { vivo.marcosNovos = 0; enviar(); });
ipcMain.handle('jogo', (_, j) => { cfg.jogo = j === 'd4' ? 'd4' : 'poe2'; salvarCfg(); enviar(); });
// idioma do JOGO visto no item copiado (Price Check, Crafting, Comparar): "Classe do Item:" = PT-BR, "Item Class:" = inglês.
// Jogo em PT-BR: o texto dos itens sai em PT-BR. Se for diferente do idioma do app, a caixinha de idioma avisa.
function marcarIdiomaItem(texto) {
  const t = String(texto || ''), v = /^(Classe d[eo] Item|Raridade)\s*:/m.test(t) ? 'pt' : /^(Item Class|Rarity)\s*:/m.test(t) ? 'en' : null;
  if (v && cfg.idiomaItem !== v) { cfg.idiomaItem = v; salvarCfg(); enviar(); }
}
ipcMain.handle('idiomaItem', (_, t) => marcarIdiomaItem(t));
ipcMain.handle('idioma', (_, l) => {
  if (!IDIOMAS_LIBERADOS.includes(l)) return;
  const cod = l;
  cfg.idioma = cod === 'pt' ? 'pt' : 'en'; cfg.idiomaJogo = cod; salvarCfg();
  itensPtCache = null; craftCache = null; dadosVer++; enviar(); montarMenu();
});
ipcMain.handle('build', (_, id) => { ativarBuild(id); salvarCfg(); enviar(); });
// nível do jogador (Iniciante, Intermediário, Avançado) e telas destrancadas à mão: só muda o que o painel mostra
ipcMain.handle('nivel', (_, m) => {
  if (!m || typeof m !== 'object') return;
  if (Niveis.NIVEIS.includes(m.nivel)) cfg.nivel = m.nivel;
  if (typeof m.liberar === 'string' && Niveis.TELAS[m.liberar]) cfg.telasLiberadas = Niveis.limparLiberadas([...(cfg.telasLiberadas || []), m.liberar]);
  if (m.trancarTudo) delete cfg.telasLiberadas;
  salvarCfg(); enviar();
});
// fase da build no HUD e na árvore: 'auto' (o ato em que você está) ou uma variante fixa (a3, eg0 = Early...)
ipcMain.handle('buildFase', (_, id, fase) => { cfg.buildFase = cfg.buildFase || {}; if (!fase || fase === 'auto') delete cfg.buildFase[id]; else cfg.buildFase[id] = String(fase); salvarCfg(); enviar(); });
// gema pega: o check verde da gema (vale para a build inteira, em todos os atos)
// ---------- gemas que você já tem (para avisar a gema que faltou quando a build muda) ----------
// cfg.gemasBase[build] = as gemas que a build tinha quando você começou a marcar (ou as que você já tinha pegado
// noutra build). Gema da build fora dessa lista e não marcada = gema NOVA (outro planner ou a build atualizada com
// uma gema diferente): o HUD mostra o slot vazio com um X vermelho até você pegar e marcar.
function idsDaBuild(b) {
  const ids = new Set(), grupo = g => { if (!g) return; if (g.id) ids.add(g.id); for (const s of g.suportes || []) if (s.id) { ids.add(s.id); if (g.id) ids.add(chaveSup(g, s)); } };
  for (const lista of Object.values((b && b.atos) || {})) for (const g of lista || []) grupo(g);
  for (const e of (b && b.endgame) || []) for (const g of e.grupos || []) grupo(g);
  return ids;
}
function garantirBase(bid) {
  cfg.gemasBase = cfg.gemasBase || {};
  if (cfg.gemasBase[bid]) return;
  const b = buildsCache.find(x => x.id === bid); if (!b) return;
  cfg.gemasBase[bid] = [...new Set([...idsDaBuild(b), ...((cfg.gemasPegas || {})[bid] || [])])];
}
// trocar a build do HUD: as gemas que você já pegou na build anterior e que a nova também usa já vêm marcadas;
// as outras gemas da nova build ficam como "faltando" (slot vazio + X)
function ativarBuild(id) {
  const ant = cfg.buildAtiva;
  if (id && ant && id !== ant) {
    cfg.gemasPegas = cfg.gemasPegas || {}; cfg.gemasBase = cfg.gemasBase || {};
    const nova = buildsCache.find(x => x.id === id), tinha = new Set((cfg.gemasPegas[ant] || []));
    if (nova && !(cfg.gemasPegas[id] || []).length && tinha.size) {
      const leva = [...idsDaBuild(nova)].filter(g => tinha.has(g));
      if (leva.length) { cfg.gemasPegas[id] = leva; cfg.gemasBase[id] = leva; }
    }
  }
  cfg.buildAtiva = id;
}
// marcar a habilidade principal marca as suportes dela juntas (desmarcar a habilidade desmarca todas)
ipcMain.handle('gemaPega', (_, id, gema, suportes) => {
  cfg.gemasPegas = cfg.gemasPegas || {}; const l = new Set(cfg.gemasPegas[id] || []), sups = Array.isArray(suportes) ? suportes.map(String).filter(Boolean).slice(0, 12) : [];
  gema = String(gema);
  // marcação antiga de suporte (só o id dela) conta como marcada onde a habilidade está marcada: clicar nela desmarca
  const [pai, sup] = gema.includes('>') ? gema.split('>') : [null, null];
  const marcada = l.has(gema) || (!!pai && l.has(pai) && l.has(sup));
  if (gema === '*limpar') { l.clear(); if (cfg.gemasBase) delete cfg.gemasBase[id]; }
  else {
    garantirBase(id);
    if (marcada) { l.delete(gema); if (pai) l.delete(sup); for (const x of sups) { l.delete(x); if (x.includes('>')) l.delete(x.split('>')[1]); } }
    else { l.add(gema); for (const x of sups) l.add(x); }
  }
  cfg.gemasPegas[id] = [...l]; salvarCfg(); enviar();
});
ipcMain.handle('pausarAtalhos', (_, v) => { if (v) { globalShortcut.unregisterAll(); atalhosLigados = null; } else ajustarAtalhos(); });
ipcMain.handle('marcar', () => { campanha.marcar(); salvarCfg(); enviar(); });
ipcMain.handle('hud', (_, mudanca) => {
  Object.assign(cfg.hud, mudanca);
  if ('par' in mudanca) { cfg.hud.par = PARES[mudanca.par] ? mudanca.par : 'iniciante'; if (!telasDoPar().includes(cfg.hud.tela)) cfg.hud.tela = telasDoPar()[0]; sincronizarCronometro(); }
  if ('tela' in mudanca) trocarTela('mouse', mudanca.tela);
  if ('soJogo' in mudanca) aplicarVisibilidade();
  if ('visivel' in mudanca) alternarHud(mudanca.visivel);
  aplicarTrava(); salvarCfg(); enviar(); montarMenu();
});
ipcMain.handle('acharLog', () => { const p = acharLog(); if (p) { cfg.logPath = p; salvarCfg(); log.iniciar(p); } return p; });
ipcMain.handle('escolherLog', async () => {
  const r = await dialog.showOpenDialog(painel, { title: 'Escolha o Client.txt do Path of Exile 2', filters: [{ name: 'Log', extensions: ['txt'] }], properties: ['openFile'] });
  if (r.canceled || !r.filePaths[0]) return '';
  // log do Path of Exile 1 escolhido à mão: recusa e avisa (o app só entende o PoE2)
  if (ehLogPoe1(r.filePaths[0])) { dialog.showMessageBox(painel, { type: 'warning', title: 'DropQuest', message: cfg.idioma === 'en' ? 'This is the Path of Exile 1 log.' : 'Esse é o log do Path of Exile 1.', detail: cfg.idioma === 'en' ? 'DropQuest only reads Path of Exile 2. Pick the Client.txt inside the "Path of Exile 2\\logs" folder.' : 'O DropQuest só lê o Path of Exile 2. Escolha o Client.txt da pasta "Path of Exile 2\\logs".' }); return cfg.logPath || ''; }
  cfg.logPath = r.filePaths[0]; salvarCfg(); log.iniciar(cfg.logPath); return cfg.logPath;
});
ipcMain.handle('abrirPastaBuilds', () => { fs.mkdirSync(PASTA_BUILDS(), { recursive: true }); shell.openPath(PASTA_BUILDS()); });
// altura do HUD: cresce na hora (nada fica cortado) e só encolhe depois de 700 ms sem mudar (o conteúdo que sobe e
// desce a cada segundo, como no Trial das Sekhemas, não fica redimensionando a janela e piscando); diferença de até 2 px fica
let hudAlturaAtual = 0, hudEncolher = null;
ipcMain.handle('hudAltura', (_, h) => {
  const k = zoomHud(), alvo = Math.max(60 * k, Math.min(980 * k, Math.round(h * k)));
  if (Math.abs(alvo - hudAlturaAtual) <= 2) { clearTimeout(hudEncolher); return; }
  clearTimeout(hudEncolher);
  if (alvo > hudAlturaAtual) { hudAlturaAtual = alvo; posicionarHud(alvo); return; }
  hudEncolher = setTimeout(() => { hudAlturaAtual = alvo; posicionarHud(alvo); }, 700);
});   // h vem em px de CSS da tela do HUD (× zoom = escala × tamanho)
ipcMain.handle('posicao', (_, p) => escolherPosicao(p));
// Ajustes → Tamanho do app: 'auto' (pela tela) ou 0,8 a 2. Vale na hora para o painel, o HUD e a barra no jogo; a introdução,
// o Price Check e o Comparar item usam a mesma escala (Escala.escalaPerto) na próxima vez que abrirem.
let refazerZoomPainel = null;
ipcMain.handle('tamanhoApp', (_, v) => {
  cfg.tamanhoApp = Escala.definirTamanho(v);
  // a janela do app (se não estiver maximizada) vai para o tamanho padrão × a escala nova, dentro da tela; o zoom acompanha
  if (painel && !painel.isDestroyed() && !painel.isMaximized() && !painel.isFullScreen() && !PRINT) {
    const b = painel.getBounds(), a = screen.getDisplayMatching(b).workArea, t = Escala.tamanhoPainel(a);
    painel.setBounds({ x: Math.max(a.x, Math.min(b.x, a.x + a.width - t.width)), y: Math.max(a.y, Math.min(b.y, a.y + a.height - t.height)), ...t });
  }
  if (refazerZoomPainel) refazerZoomPainel();
  if (hud && !hud.isDestroyed()) { const b = hud.getBounds(), z0 = hud.webContents.getZoomFactor() || 1; posicionarHud(Math.round(b.height * zoomHud() / z0)); setTimeout(medirHud, 120); }
  if (barraJan && !barraJan.isDestroyed()) { const l = lugarBarra(); barraJan.setBounds({ x: l.x, y: l.y, width: barraW(), height: barraH() }); barraJan.webContents.setZoomFactor(escalaJogo()); }
  salvarCfg(); enviar();
  return { tamanho: cfg.tamanhoApp, auto: Escala.escalaAuto(areaJogo()) };
});
ipcMain.handle('controleAcao', (_, a) => { if (PRINT) process.stderr.write('[acao] ' + Date.now() + ' ' + a + '\n'); acaoControle(a); });
ipcMain.handle('controleEstado', (_, e) => { vivo.controle = e; enviar(); });
ipcMain.handle('speedrun', (_, m) => {
  if (m.apagarRef) cfg.speedrun.ref = null;
  if ('ativo' in m) { cfg.speedrun.ativo = !!m.ativo; campanha.ligarCronometro(cronometroLigado()); }
  if (m.marcar) campanha.marcar();
  if (m.encerrar && campanha.inicio) fimDaCampanha(Date.now(), campanha.noFim());
  if (m.apagarUltima) ultimaCorrida = null;
  salvarCfg(); enviar();
});
ipcMain.handle('controleCfg', (_, m) => { Object.assign(cfg.controle, m); salvarCfg(); enviar(); });
ipcMain.handle('abrirSteam', () => shell.openExternal('steam://open/bigpicture'));
ipcMain.handle('abrirLink', (_, url) => { if (/^https:\/\//.test(url)) shell.openExternal(url); });
// aba Filtro de itens: abre a pasta onde o jogo lê o .filter (Documentos/My Games/Path of Exile 2). Só abre se já existir:
// o app não cria pasta nem mexe em filtro (criar, baixar e atualizar é no FilterBlade).
ipcMain.handle('abrirPastaFiltro', async () => {
  const p = path.join(app.getPath('documents'), 'My Games', 'Path of Exile 2');
  if (!fs.existsSync(p)) return false;
  return (await shell.openPath(p)) === '';
});
// aba Parceiros: quem está ao vivo na Twitch (src/twitch-ao-vivo.js). A tela pede o estado; o main avisa quando muda.
let aoVivoApi = null;
const aoVivo = () => aoVivoApi || (aoVivoApi = require('./twitch-ao-vivo').criarAoVivo({ pastaApp: RAIZ, versao: app.getVersion(),
  aoMudar: l => { if (painel && !painel.isDestroyed()) painel.webContents.send('aoVivo', l); } }));
ipcMain.handle('aoVivo', (_, acao) => { if (acao === 'verificar') aoVivo().verificar(); return aoVivo().ler(); });

// ==============================================================================================================
// 11. Início do app
// ==============================================================================================================
// ---------- início ----------
// Faxina depois de atualizar, para a pasta do app não crescer:
//  - o atualizador guarda os instaladores baixados (~85 MB cada) em %LOCALAPPDATA%\<nome>-updater e nunca apaga;
//    ao abrir o app nenhum download está rodando, então tudo ali pode sair (o próximo download recria o que precisar);
//  - quando a versão muda, só o cache de código e de sombreadores da versão anterior é apagado; o cache de rede
//    (ícones e imagens já baixados do poe2db etc.) fica, para o app não baixar tudo de novo depois de atualizar.
// A versão antiga do programa em si o próprio instalador já remove ao instalar a nova. Ajustes, builds e mapas ficam.
async function faxinaAtualizacao() {
  const pastaUpd = PRINT ? path.join(PRINT, 'updater-teste') : path.join(process.platform === 'win32' ? (process.env.LOCALAPPDATA || path.join(app.getPath('home'), 'AppData', 'Local')) : app.getPath('cache'), require('../package.json').name + '-updater');
  let livre = 0;
  try {
    for (const f of fs.readdirSync(pastaUpd)) {
      const p = path.join(pastaUpd, f);
      try { const st = fs.statSync(p); livre += st.isDirectory() ? tamanhoPasta(p) : st.size; fs.rmSync(p, { recursive: true, force: true }); } catch {}
    }
  } catch {}
  // mini mapas saíram do app (07/12/2026): as imagens baixadas e os ajustes deles vão embora
  try { const pm = path.join(PASTA_DADOS(), 'mapas'); if (fs.existsSync(pm)) { livre += tamanhoPasta(pm); fs.rmSync(pm, { recursive: true, force: true }); } } catch {}
  delete cfg.giros; delete cfg.mapaCentro; if (cfg.hud) delete cfg.hud.mapa; if (cfg.atalhos) { delete cfg.atalhos.layout; delete cfg.atalhos.girar; }
  const ver = app.getVersion();
  if (cfg.versaoApp !== ver) {
    const { session } = require('electron'), s = session.defaultSession;
    await Promise.all([s.clearCodeCaches({}), s.clearStorageData({ storages: ['shadercache', 'serviceworkers'] })].map(p => p.catch(() => {})));
    cfg.versaoApp = ver; salvarCfg();
  }
  if (PRINT || process.env.MIP_DEPURAR) process.stderr.write(`[faxina] ${(livre / 1048576).toFixed(1)} MB de sobras apagados; versão ${ver}` + String.fromCharCode(10));
}
function tamanhoPasta(p) { let t = 0; try { for (const f of fs.readdirSync(p)) { const q = path.join(p, f), st = fs.statSync(q); t += st.isDirectory() ? tamanhoPasta(q) : st.size; } } catch {} return t; }
// o processo de GPU caiu ou reiniciou (troca de tela cheia, Alt+Tab, driver de vídeo): as janelas transparentes por cima
// do jogo podiam ficar congeladas até fechar o app. Agora o HUD e a barra se recarregam sozinhos (no máximo 1 vez por 10 s)
let gpuRecarregouEm = 0;
app.on('child-process-gone', (_, d) => {
  if (app.saindo || !d || d.type !== 'GPU' || d.reason === 'clean-exit') return;
  if (Date.now() - gpuRecarregouEm < 10000) return; gpuRecarregouEm = Date.now();
  setTimeout(() => recarregarSobreJogo('GPU ' + d.reason), 1500);
});
app.whenReady().then(async () => {
  // controles lidos direto (cabo e Bluetooth): as telas do app podem abrir os controles (HID) para ler os botões.
  // Teclado e mouse o próprio Chromium bloqueia; só controle/joystick é usado. O app não envia nada ao controle.
  const { session } = require('electron');
  session.defaultSession.setDevicePermissionHandler(d => d.deviceType === 'hid');
  // permissões: só o controle (HID) e copiar para a área de transferência; câmera, microfone, localização etc. ficam negados
  const PERMITIDAS = new Set(['hid', 'clipboard-sanitized-write']);
  session.defaultSession.setPermissionCheckHandler((_wc, perm) => PERMITIDAS.has(perm));
  session.defaultSession.setPermissionRequestHandler((_wc, perm, ok) => ok(PERMITIDAS.has(perm)));
  lerCfg(); migrarEscala(); migrarBuildsUnificadas();
  definirNuvem((cfg.nuvem || {}).ativo, cfg.jogo);
  timerMapa = new TimerMapa(cfg.temposMapa = cfg.temposMapa || {});
  mapDevice = new MapDevice(cfg.mapDevice); cfg.mapDevice = mapDevice.d;
  builder = criarBuilder({ pastaDados: app.getPath('userData'), aoMudar: () => enviar(), jogoAberto: () => !!vivo.jogo });
  await faxinaAtualizacao();
  iniciarAtualizador();
  aoVivo().ligar();   // aba Parceiros: confere a Twitch a cada 3 minutos (só texto público, sem login)
  try {
  // o HUD sempre começa fechado: só abre quando o Imp aperta o comando (Ctrl+F1 ou View + ↓ no controle)
  if (!PRINT) cfg.hud.visivel = false;
  carregarDados();
  campanha = new Campanha(dados.campanha, { ...cfg.progresso, cronometro: cronometroLigado() });
  campanha.ligarCronometro(cronometroLigado());   // a corrida e os cronômetros de treino sempre começam zerados ao abrir o app
  // log: o salvo nos Ajustes, a menos que haja outro log do jogo mexido mais recentemente (outra instalação)
  { const achado = acharLog(), mt = p => { try { return fs.statSync(p).mtimeMs; } catch { return 0; } };
    if (cfg.logPath && ehLogPoe1(cfg.logPath)) cfg.logPath = achado || '';   // versões antigas podiam ter trocado para o log do PoE1
    if (achado && (!cfg.logPath || !fs.existsSync(cfg.logPath) || mt(achado) > mt(cfg.logPath) + 60e3)) cfg.logPath = achado; }
  criarPainel(); criarHud(); criarBarra();
  apagarTraducaoDoJogo();   // pacotes que versões antigas tiraram dos arquivos do jogo deixam de existir
  if (!PRINT) criarIntro();
  conferirJogo(); setInterval(conferirJogo, 4000);
  setInterval(vigiarMouse, 16);   // 60 vezes por segundo: a barra e o HUD aceitam o clique antes de o dedo chegar ao botão
  if (PRINT && process.env.MIP_TECLADO) { setInterval(vigiarFoco, 350); iniciarTeclado(); }
  if (!PRINT) { setInterval(vigiarFoco, 350); iniciarTeclado(); setTimeout(ajustarAtalhos, 600); setTimeout(tarefasPesadas, 5000); }
  tray = new Tray(nativeImage.createFromPath(path.join(RAIZ, 'assets', 'icone-bandeja.png')).resize({ width: 16, height: 16 }));
  tray.setToolTip('DropQuest · by Mano Imp');
  tray.on('click', criarPainel);
  montarMenu(); if (PRINT) registrarAtalhos();
  log.iniciar(cfg.logPath);
  if (!PRINT) rodarIntro();
  if (cfg.abrirPainelAoIniciar) { delete cfg.abrirPainelAoIniciar; salvarCfg(); setTimeout(() => { criarPainel(); if (painel && !painel.isDestroyed()) { painel.show(); painel.focus(); } }, 3500); }
  salvarCfg();
  } catch (e) { modoResgate('erro ao abrir: ' + (e && e.message || e)); if (!tray) { try { tray = new Tray(nativeImage.createFromPath(path.join(RAIZ, 'assets', 'icone-bandeja.png')).resize({ width: 16, height: 16 })); montarMenu(); } catch {} } return; }
  // vigia: se o painel não desenhar em 20 s, entra o resgate
  if (!PRINT) setTimeout(() => { if (!painelOk) modoResgate('o painel não carregou'); }, 20000);
  // relógio da corrida: só precisa de 1 s com o speedrun ligado e a corrida começada
  let tique = 0; setInterval(() => { if ((cfg.speedrun.ativo && campanha.inicio && !campanha.pausa) || treinos.some(t => t.desde) || (timerMapa && timerMapa.rodando()) || (campanha.inicio && !campanha.pausa) || ++tique % 5 === 0) enviar(); }, 1000);
  if (process.env.MIP_ATUALIZAR) await rodarAtualizacao(process.env.MIP_ATUALIZAR !== 'mapas');
  if (PRINT) await tirarPrints();
});
// segurança: nenhuma janela navega para fora dos arquivos do app nem abre janelas novas (links vão para o navegador)
app.on('web-contents-created', (_e, wc) => {
  wc.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  // exceção: a janela de login da Conta do trade (src/conta-poe.js) navega pelas páginas https do login
  wc.on('will-navigate', (ev, url) => { if (!url.startsWith('file:') && !(wc.__contaPoe && /^https:\/\//.test(url))) ev.preventDefault(); });
  wc.on('will-attach-webview', ev => ev.preventDefault());
});
app.on('before-quit', () => salvarCfgAgora());
app.on('will-quit', () => { globalShortcut.unregisterAll(); if (builder) builder.fechar(); });
app.on('second-instance', criarPainel);
app.on('window-all-closed', e => e.preventDefault());

// ==============================================================================================================
// 12. Prints de conferência (testes)
// ==============================================================================================================
// prints de conferência: MIP_PRINT=<pasta> npm start
async function tirarPrints() {
  const espera = ms => new Promise(r => setTimeout(r, ms));
  fs.mkdirSync(PRINT, { recursive: true });
  for (const w of [painel, hud]) w.webContents.on('console-message', (_e, nivel, msg, linha) => process.stderr.write(`[tela] ${msg} (linha ${linha})\n`));
  const guia = process.env.MIP_GUIA || 'campanha';
  if (process.env.MIP_IMPORTAR) { try { process.stderr.write('[importar] ' + JSON.stringify(await importarBuild(process.env.MIP_IMPORTAR.split('|'))) + String.fromCharCode(10)); } catch (e) { process.stderr.write('[importar] erro ' + e.message + String.fromCharCode(10)); } }
  if (guia === 'preco') {   // teste do Price check: MIP_PRECO=<arquivo com o texto do item> (Ctrl+Alt+C do jogo)
    if (process.env.MIP_LANG) cfg.idioma = process.env.MIP_LANG;
    const textos = process.env.MIP_PRECO.split('|');
    for (const [i, arq] of textos.entries()) {
      await priceCheck().testar(fs.readFileSync(arq, 'utf8')); await espera(1600);
      const w = priceCheck().janela();
      if (!w.__log) { w.__log = 1; w.webContents.on('console-message', (_e, _n, msg, linha) => process.stderr.write(`[preco] ${msg} (linha ${linha})\n`)); }
      if (process.env.MIP_JS) { await w.webContents.executeJavaScript(process.env.MIP_JS); await espera(+process.env.MIP_JS_ESPERA || 4000); }
      fs.writeFileSync(path.join(PRINT, `preco-${i + 1}-${cfg.idioma}.png`), (await w.webContents.capturePage()).toPNG());
    }
    if (process.env.MIP_SEGURAR) await espera(+process.env.MIP_SEGURAR);   // testes por CDP: segura o app aberto com a janelinha
    app.saindo = true; app.quit(); return;
  }
  if (guia === 'comparar') {   // teste do Comparar item: MIP_COMPARAR=<texto do item>, MIP_BUILD=<arquivo com um código do PoB>
    if (process.env.MIP_BUILD) await builder.calcular({ codigo: fs.readFileSync(process.env.MIP_BUILD, 'utf8').trim() });
    const r = await comparador().testar(fs.readFileSync(process.env.MIP_COMPARAR, 'utf8')); await espera(1800);
    process.stderr.write('[comparar] ' + JSON.stringify({ erro: r.erro, msg: r.msg, slots: (r.slots || []).map(x => x.slot) }) + String.fromCharCode(10));
    const w = comparador().janela(); if (w) fs.writeFileSync(path.join(PRINT, `comparar-${cfg.idioma}.png`), (await w.webContents.capturePage()).toPNG());
    if (process.env.MIP_SEGURAR) await espera(+process.env.MIP_SEGURAR);
    app.saindo = true; app.quit(); return;
  }
  if (guia === 'intro') {
    criarIntro(); introJan.setOpacity(0.01); await espera(1800);
    passoIntro({ etapa: 'log', pct: 38 }); await espera(900);
    fs.writeFileSync(path.join(PRINT, 'intro-lendo.png'), (await introJan.webContents.capturePage()).toPNG());
    passoIntro({ etapa: 'pronto', pct: 100, ok: true, personagem: vivo.personagem, nivel: vivo.nivel }); await espera(1400);
    fs.writeFileSync(path.join(PRINT, 'intro-pronto.png'), (await introJan.webContents.capturePage()).toPNG());
    app.saindo = true; app.quit(); return;
  }
  // as janelas do teste ficam invisíveis (opacidade zero): nada aparece no monitor e o app fecha no fim
  for (const w of [painel, hud]) w.setOpacity(process.env.MIP_OPACO ? 1 : 0.01);   // MIP_OPACO: teste de mouse de verdade
  painel.setBounds({ width: 1180, height: 760 }); painel.showInactive(); hud.showInactive();
  await espera(2500);
  painel.webContents.executeJavaScript(`window.irGuia && window.irGuia(${JSON.stringify(guia)})`);
  if (process.env.MIP_LANG) { cfg.idioma = process.env.MIP_LANG; enviar(); }
  if (process.env.MIP_TAMANHO) { const [tw, th] = process.env.MIP_TAMANHO.split('x').map(Number); painel.setContentSize(tw, th); }
  // teste: MIP_TELA=WxH simula o painel maximizado num monitor de W × H (já com a escala do Windows): calcula a área
  // útil, a escala e o zoom de verdade e desenha o mesmo tanto de conteúdo, reduzido para caber no monitor de quem testa
  if (process.env.MIP_TELA) {
    const [tw, th] = process.env.MIP_TELA.split('x').map(Number), area = { width: tw, height: th - 40 }, cont = [tw, th - 40 - 38];
    const zReal = Escala.zoomPainel(cont, area), real = screen.getPrimaryDisplay().workArea;
    const f = Math.min(1, (real.width - 40) / cont[0], (real.height - 40) / cont[1]);
    process.env.MIP_ZOOM = String(zReal * f); painel.setContentSize(Math.round(cont[0] * f), Math.round(cont[1] * f));
    process.stderr.write(`[tela] ${tw}x${th} escala ${Escala.escalaDaArea(area).toFixed(2)} zoom ${zReal.toFixed(2)} área do app ${Math.round(cont[0] / zReal)}x${Math.round(cont[1] / zReal)} px\n`);
  }   // teste: janela menor (o zoom acompanha)
  if (process.env.MIP_POS) { escolherPosicao(process.env.MIP_POS); }
  if (process.env.MIP_MARCO) { vivo.marcos.unshift({ pt: 'Campos de Caça', en: 'Hunting Grounds', premio: '+2 Pontos de Passiva', premio_en: '+2 Passive Skill Points', hora: Date.now() }); vivo.marcosNovos = 1; enviar(); }
  if (process.env.MIP_PAR) { cfg.hud.par = process.env.MIP_PAR; cfg.hud.tela = process.env.MIP_TELA || telasDoPar()[0]; sincronizarCronometro(); enviar(); }
  await espera(1200);
  // teste: roda passos na tela antes do print (ex.: abrir uma aba, clicar num botão); passos separados por ";;"
  if (process.env.MIP_JS) for (const p of process.env.MIP_JS.split(';;')) { try { await painel.webContents.executeJavaScript(p); } catch (e) { process.stderr.write('[js] ' + e.message + String.fromCharCode(10)); } await espera(700); }
  if (process.env.MIP_ROLAR) { await painel.webContents.executeJavaScript(`document.querySelector(${JSON.stringify(process.env.MIP_ROLAR)})?.scrollIntoView({block:'start'})`); await espera(400); }
  if (process.env.MIP_JS) { try { await painel.webContents.executeJavaScript(process.env.MIP_JS); } catch (e) { process.stderr.write('[js] ' + e.message + String.fromCharCode(10)); } await espera(+process.env.MIP_JS_ESPERA || 900); }   // teste: um clique/estado antes do print
  fs.writeFileSync(path.join(PRINT, `painel-${guia}-${cfg.idioma}.png`), (await painel.webContents.capturePage()).toPNG());
  if (process.env.MIP_HUD_JS) { await hud.webContents.executeJavaScript(process.env.MIP_HUD_JS).catch(() => {}); await espera(500); }   // teste: estado do HUD (ex.: mouse por cima)
  fs.writeFileSync(path.join(PRINT, `hud-${cfg.hud.posicao}-${cfg.hud.par}-${cfg.hud.tela}-${cfg.idioma}.png`), (await hud.webContents.capturePage()).toPNG());
  if (process.env.MIP_BARRA_JS && barraJan && !barraJan.isDestroyed()) { await barraJan.webContents.executeJavaScript(process.env.MIP_BARRA_JS).catch(() => {}); await espera(600); }
  if (process.env.MIP_BARRA && barraJan && !barraJan.isDestroyed()) {   // teste: o centro de cada botão da barra é zona clicável?
    try {
      const r = await barraJan.webContents.executeJavaScript(`[...document.querySelectorAll('#barra button, #barra [data-acao], #barra a')].map(e => { const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2, e.title || e.getAttribute('aria-label') || e.className] })`);
      const z = barraJan.webContents.getZoomFactor(), bb = barraJan.getBounds();
      const res = r.map(([cx, cy, nome]) => estadoMouse('barra', barraJan, { x: Math.round(bb.x + cx * z), y: Math.round(bb.y + cy * z) }) === 2 ? 'ok' : 'FORA:' + nome);
      process.stderr.write(`[barra-clique] zoom ${z.toFixed(2)} · ${res.length} botões · ${res.filter(x => x === 'ok').length} ok ${res.filter(x => x !== 'ok').join(' ')}\n`);
    } catch (e) { process.stderr.write('[barra-clique] erro ' + e.message + '\n'); }
  }
  if (process.env.MIP_BARRA_JS && barraJan && !barraJan.isDestroyed()) { try { process.stderr.write('[barra-js] ' + await barraJan.webContents.executeJavaScript(process.env.MIP_BARRA_JS) + '\n'); } catch (e) { process.stderr.write('[barra-js] erro ' + e.message + '\n'); } }   // teste: roda JS na barra
  if (process.env.MIP_BARRA && barraJan && !barraJan.isDestroyed()) fs.writeFileSync(path.join(PRINT, `barra-${cfg.idioma}.png`), (await barraJan.webContents.capturePage()).toPNG());   // teste: a barra no jogo
  if (process.env.MIP_SEGURAR) await espera(+process.env.MIP_SEGURAR);   // testes por CDP: segura o app aberto (invisível)
  app.saindo = true; app.quit();
}
