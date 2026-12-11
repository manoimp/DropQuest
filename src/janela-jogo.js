// Qual programa está na frente agora (Windows). Só pergunta ao Windows o nome do executável da janela ativa:
// não lê nada do jogo. É assim que o DropQuest sabe que o jogo está na frente e qual jogo é.
let api = null;
function carregar() {
  if (api !== null) return api;
  if (process.platform !== 'win32') return (api = false);   // Linux e Mac: ver "outros sistemas" no fim do arquivo
  try {
    const koffi = require('koffi');
    const user32 = koffi.load('user32.dll'), kernel32 = koffi.load('kernel32.dll');
    koffi.struct('PROCESSENTRY32W', { dwSize: 'uint32', cntUsage: 'uint32', th32ProcessID: 'uint32', th32DefaultHeapID: 'uintptr_t', th32ModuleID: 'uint32',
      cntThreads: 'uint32', th32ParentProcessID: 'uint32', pcPriClassBase: 'int32', dwFlags: 'uint32', szExeFile: koffi.array('char16_t', 260, 'String') });
    api = {
      GetForegroundWindow: user32.func('void* __stdcall GetForegroundWindow()'),
      GetWindowThreadProcessId: user32.func('uint32 __stdcall GetWindowThreadProcessId(void* hWnd, _Out_ uint32* pid)'),
      OpenProcess: kernel32.func('void* __stdcall OpenProcess(uint32 acesso, bool herda, uint32 pid)'),
      QueryFullProcessImageNameW: kernel32.func('bool __stdcall QueryFullProcessImageNameW(void* h, uint32 flags, _Out_ uint16* nome, _Inout_ uint32* tam)'),
      CloseHandle: kernel32.func('bool __stdcall CloseHandle(void* h)'),
      // só pergunta se uma tecla está apertada agora (sem gancho de teclado: não toca nas teclas do jogo)
      GetAsyncKeyState: user32.func('int16 __stdcall GetAsyncKeyState(int vk)'),
      // lista de processos abertos (lida direto do Windows, sem abrir o tasklist)
      CreateToolhelp32Snapshot: kernel32.func('void* __stdcall CreateToolhelp32Snapshot(uint32 flags, uint32 pid)'),
      Process32FirstW: kernel32.func('bool __stdcall Process32FirstW(void* snap, _Inout_ PROCESSENTRY32W* pe)'),
      Process32NextW: kernel32.func('bool __stdcall Process32NextW(void* snap, _Inout_ PROCESSENTRY32W* pe)')
    };
  } catch (e) { api = false; }
  return api;
}

// executável da janela que está na frente, ex.: { pid: 1234, exe: 'PathOfExileSteam.exe' }
function janelaNaFrente() {
  if (process.platform !== 'win32') return frenteOutros();
  const a = carregar(); if (!a) return null;
  const h = a.GetForegroundWindow(); if (!h) return null;
  const pid = [0]; a.GetWindowThreadProcessId(h, pid);
  if (!pid[0]) return null;
  const proc = a.OpenProcess(0x1000, false, pid[0]); // PROCESS_QUERY_LIMITED_INFORMATION
  if (!proc) return { pid: pid[0], exe: '' };
  try {
    const buf = new Uint16Array(1024), tam = [1024];
    if (!a.QueryFullProcessImageNameW(proc, 0, buf, tam)) return { pid: pid[0], exe: '' };
    const caminho = String.fromCharCode(...buf.subarray(0, tam[0]));
    return { pid: pid[0], exe: caminho.split('\\').pop(), caminho };
  } finally { a.CloseHandle(proc); }
}

// casa o executável com o jogo
const JOGOS_EXE = [
  { jogo: 'poe2', re: /^pathofexile.*\.exe$/i },     // PathOfExile.exe, PathOfExileSteam.exe, PathOfExile_x64*.exe
  { jogo: 'd4', re: /^diablo iv.*\.exe$/i },          // Diablo IV.exe
  { jogo: 'poe2', re: /^path ?of ?exile( ?2)?(\.app)?$/i }   // Mac: o app nativo ("Path of Exile 2")
];
// Modo nuvem (cloud gaming no PC): o jogo roda no servidor do serviço e aqui só existe a janela do app de streaming.
// Ligado em Ajustes, a janela do GeForce Now / Boosteroid / Shadow conta como o jogo escolhido no app.
const NUVEM_EXE = [/^geforcenow.*\.exe$/i, /^boosteroid.*\.exe$/i, /^shadow.*\.exe$/i];
let nuvem = { ativo: false, jogo: 'poe2' };
function definirNuvem(ativo, jogo) { nuvem = { ativo: !!ativo, jogo: jogo || 'poe2' }; }
const ehNuvem = exe => NUVEM_EXE.some(re => re.test(exe || ''));
// O Path of Exile 1 usa os mesmos nomes de executável do PoE2 (PathOfExile.exe, PathOfExileSteam.exe, PathOfExile_x64Steam.exe):
// o que separa os dois é a pasta. Pasta "Path of Exile" (sem o 2) ou com.GGG.PathOfExile = PoE1, que o DropQuest ignora.
const ehPoe2Caminho = c => /path ?of ?exile ?2|pathofexile ?2|[\\/]poe ?2([\\/ ]|$)/i.test(c || '');
const ehPoe1Caminho = c => !!c && !ehPoe2Caminho(c) && /(^|[\\/.])(path ?of ?exile|pathofexile)([\\/]|$)/i.test(c);
function jogoDoExe(exe, caminho) {
  const g = JOGOS_EXE.find(j => j.re.test(exe || '')); if (g) return g.jogo === 'poe2' && ehPoe1Caminho(caminho) ? null : g.jogo;
  return nuvem.ativo && ehNuvem(exe) ? nuvem.jogo : null;
}

// caminho completo do executável de um processo (vazio se o Windows não deixar ler)
function caminhoDoPid(pid) {
  const a = carregar(); if (!a || !pid) return '';
  const proc = a.OpenProcess(0x1000, false, pid); if (!proc) return '';
  try { const buf = new Uint16Array(1024), tam = [1024]; return a.QueryFullProcessImageNameW(proc, 0, buf, tam) ? String.fromCharCode(...buf.subarray(0, tam[0])) : ''; }
  finally { a.CloseHandle(proc); }
}

// tecla apertada agora? (vk = código virtual do Windows, ex.: 0x1B = ESC)
function teclaApertada(vk) { const a = carregar(); return !!a && (a.GetAsyncKeyState(vk) & 0x8000) !== 0; }

// ---------- foco para a barra e o HUD (só Windows) ----------
// O jogo na frente recebe o botão do mouse direto do Windows (entrada "crua"), mesmo com o cursor em cima de outra janela.
// Por isso, com o cursor num botão da barra ou do HUD, o app passa o foco para a janelinha ANTES do clique (o jogo deixa de
// ser a janela da frente e não vê o clique) e devolve ao jogo quando o cursor sai. Só a janela da frente; nada do jogo.
let foco = null;
function apiFoco() {
  if (foco !== null) return foco;
  try {
    const koffi = require('koffi'), user32 = koffi.load('user32.dll'), kernel32 = koffi.load('kernel32.dll');
    foco = {
      GetForegroundWindow: user32.func('intptr_t __stdcall GetForegroundWindow()'),
      SetForegroundWindow: user32.func('bool __stdcall SetForegroundWindow(intptr_t hWnd)'),
      IsWindow: user32.func('bool __stdcall IsWindow(intptr_t hWnd)'),
      GetWindowThreadProcessId: user32.func('uint32 __stdcall GetWindowThreadProcessId(intptr_t hWnd, intptr_t pid)'),
      AttachThreadInput: user32.func('bool __stdcall AttachThreadInput(uint32 de, uint32 para, bool ligar)'),
      GetCurrentThreadId: kernel32.func('uint32 __stdcall GetCurrentThreadId()')
    };
  } catch { foco = false; }
  return foco;
}
// HWND de uma janela do Electron (getNativeWindowHandle) como número
const hwndDe = buf => { try { return Number(buf.length >= 8 ? buf.readBigUInt64LE(0) : buf.readUInt32LE(0)); } catch { return 0; } };
function hwndNaFrente() { if (process.platform !== 'win32') return 0; const a = apiFoco(); return a ? Number(a.GetForegroundWindow()) || 0 : 0; }
// põe a janela na frente; se o Windows recusar (outro programa na frente), liga a fila de entrada à da janela da frente
function focarHwnd(h) {
  if (process.platform !== 'win32' || !h) return false;
  const a = apiFoco(); if (!a || !a.IsWindow(h)) return false;
  if (a.SetForegroundWindow(h)) return true;
  const fg = Number(a.GetForegroundWindow()) || 0, eu = a.GetCurrentThreadId(), dele = fg ? a.GetWindowThreadProcessId(fg, 0) : 0;
  if (!dele || dele === eu) return false;
  let ok = false;
  try { a.AttachThreadInput(eu, dele, true); ok = a.SetForegroundWindow(h); } finally { a.AttachThreadInput(eu, dele, false); }
  return ok;
}

// jogos abertos agora (pelo nome do executável), ex.: Set { 'poe2' }
function jogosAbertos() {
  if (process.platform !== 'win32') return abertosOutros();
  const a = carregar(), r = new Set(); if (!a) return null;
  const snap = a.CreateToolhelp32Snapshot(0x2, 0);   // TH32CS_SNAPPROCESS
  if (!snap) return null;
  try {
    const koffi = require('koffi'), pe = { dwSize: koffi.sizeof('PROCESSENTRY32W') };
    // nome de PoE: confere a pasta do executável para não contar o PoE1 como PoE2
    if (a.Process32FirstW(snap, pe)) do { const exe = pe.szExeFile, j = jogoDoExe(exe, /^pathofexile/i.test(exe) ? caminhoDoPid(pe.th32ProcessID) : ''); if (j) r.add(j); pe.dwSize = koffi.sizeof('PROCESSENTRY32W'); } while (a.Process32NextW(snap, pe));
  } finally { a.CloseHandle(snap); }
  return r;
}

// ---------- outros sistemas (Linux e Mac) ----------
// Sem chamar o Windows: a pergunta "qual janela está na frente" vai para o xdotool (Linux com X11) ou para o
// osascript (Mac), em segundo plano no máximo 1x por segundo, e a resposta fica guardada para as próximas chamadas.
// A lista de processos vem do /proc (Linux) ou do ps (Mac). No Linux o PoE2 roda pelo Proton e aparece com o nome
// do .exe do Windows, então a mesma regra de nomes vale. No Wayland puro não dá para saber a janela da frente.
const { execFile } = require('child_process');
const fsx = require('fs');
const nomeBase = s => String(s || '').split(/[\\/]/).pop();
let frente = { valor: null, quando: 0, rodando: false }, abertos = { valor: null, quando: 0, rodando: false };
const rodar = (cmd, args) => new Promise(res => execFile(cmd, args, { timeout: 1500, windowsHide: true }, (e, out) => res(e ? null : String(out).trim())));
// no Linux o processo do jogo aparece como "wine ... C:\...\PathOfExileSteam.exe": o .exe vale como nome
function exeDoPid(pid) {
  try {
    const args = fsx.readFileSync(`/proc/${pid}/cmdline`, 'utf8').split('\0').filter(Boolean);
    const exe = args.find(a => /\.exe$/i.test(a)) || args[0] || '';
    const caminho = /^[a-z]:\\/i.test(exe) ? exe.replace(/^z:/i, '').replace(/\\/g, '/') : exe;
    return { exe: nomeBase(exe), caminho: caminho.startsWith('/') ? caminho : '' };
  } catch { return { exe: '', caminho: '' }; }
}
async function consultarFrente() {
  let r = null;
  if (process.platform === 'linux') {
    if (process.env.DISPLAY) {
      const pid = parseInt(await rodar('xdotool', ['getactivewindow', 'getwindowpid']), 10);
      if (pid) r = { pid, ...exeDoPid(pid) };
    }
  } else if (process.platform === 'darwin') {
    const pid = parseInt(await rodar('osascript', ['-e', 'tell application "System Events" to get unix id of first application process whose frontmost is true']), 10);
    if (pid) { const c = await rodar('ps', ['-p', String(pid), '-o', 'comm=']); r = { pid, exe: nomeBase(c), caminho: c || '' }; }
  }
  frente = { valor: r, quando: Date.now(), rodando: false };
}
function frenteOutros() {
  if (!frente.rodando && Date.now() - frente.quando > 1000) { frente.rodando = true; consultarFrente().catch(() => { frente.rodando = false; }); }
  return frente.valor;
}
async function consultarAbertos() {
  const r = new Set();
  if (process.platform === 'linux') {
    for (const d of fsx.readdirSync('/proc')) if (/^\d+$/.test(d)) { const x = exeDoPid(d), j = jogoDoExe(x.exe, x.caminho); if (j) r.add(j); }
  } else if (process.platform === 'darwin') {
    const out = await rodar('ps', ['-axo', 'comm=']);
    for (const l of String(out || '').split('\n')) { const j = jogoDoExe(nomeBase(l.trim()), l.trim()); if (j) r.add(j); }
  }
  abertos = { valor: r, quando: Date.now(), rodando: false };
}
function abertosOutros() {
  if (!abertos.rodando && Date.now() - abertos.quando > 3000) { abertos.rodando = true; consultarAbertos().catch(() => { abertos.rodando = false; }); }
  return abertos.valor;
}

module.exports = { janelaNaFrente, jogoDoExe, ehPoe1Caminho, JOGOS_EXE, teclaApertada, jogosAbertos, definirNuvem, ehNuvem, hwndDe, hwndNaFrente, focarHwnd };
