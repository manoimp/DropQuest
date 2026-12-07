// Qual programa está na frente agora (Windows). Só pergunta ao Windows o nome do executável da janela ativa:
// não lê nada do jogo. É assim que o DropQuest sabe que o jogo está na frente e qual jogo é.
let api = null;
function carregar() {
  if (api !== null) return api;
  try {
    const koffi = require('koffi');
    const user32 = koffi.load('user32.dll'), kernel32 = koffi.load('kernel32.dll');
    api = {
      GetForegroundWindow: user32.func('void* __stdcall GetForegroundWindow()'),
      GetWindowThreadProcessId: user32.func('uint32 __stdcall GetWindowThreadProcessId(void* hWnd, _Out_ uint32* pid)'),
      OpenProcess: kernel32.func('void* __stdcall OpenProcess(uint32 acesso, bool herda, uint32 pid)'),
      QueryFullProcessImageNameW: kernel32.func('bool __stdcall QueryFullProcessImageNameW(void* h, uint32 flags, _Out_ uint16* nome, _Inout_ uint32* tam)'),
      CloseHandle: kernel32.func('bool __stdcall CloseHandle(void* h)')
    };
  } catch (e) { api = false; }
  return api;
}

// executável da janela que está na frente, ex.: { pid: 1234, exe: 'PathOfExileSteam.exe' }
function janelaNaFrente() {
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
  { jogo: 'd4', re: /^diablo iv.*\.exe$/i }           // Diablo IV.exe
];
function jogoDoExe(exe) { const g = JOGOS_EXE.find(j => j.re.test(exe || '')); return g ? g.jogo : null; }

module.exports = { janelaNaFrente, jogoDoExe, JOGOS_EXE };
