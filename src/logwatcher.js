// Lê o Client.txt do Path of Exile 2 por cima, sem tocar no jogo: só os bytes novos do arquivo de log.
const fs = require('fs');
const path = require('path');
const { EventEmitter } = require('events');

const CANDIDATOS = [
  'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Path of Exile 2\\logs\\Client.txt',
  'C:\\Program Files\\Steam\\steamapps\\common\\Path of Exile 2\\logs\\Client.txt',
  'C:\\Program Files (x86)\\Grinding Gear Games\\Path of Exile 2\\logs\\Client.txt',
  'C:\\Program Files\\Grinding Gear Games\\Path of Exile 2\\logs\\Client.txt',
  'C:\\Program Files\\Epic Games\\PathOfExile2\\logs\\Client.txt'
];
for (const d of 'CDEFGH') {
  CANDIDATOS.push(`${d}:\\Program Files (x86)\\Steam\\steamapps\\common\\Path of Exile 2\\logs\\Client.txt`);
  CANDIDATOS.push(`${d}:\\Games\\Path of Exile 2\\logs\\Client.txt`);
  CANDIDATOS.push(`${d}:\\Jogos\\Path of Exile 2\\logs\\Client.txt`);
  CANDIDATOS.push(`${d}:\\Grinding Gear Games\\Path of Exile 2\\logs\\Client.txt`);
  CANDIDATOS.push(`${d}:\\SteamLibrary\\steamapps\\common\\Path of Exile 2\\logs\\Client.txt`);
  CANDIDATOS.push(`${d}:\\Steam\\steamapps\\common\\Path of Exile 2\\logs\\Client.txt`);
  CANDIDATOS.push(`${d}:\\Path of Exile 2\\logs\\Client.txt`);
}
// Linux (Steam com Proton, também a Steam em Flatpak) e Mac (Steam e o cliente da GGG): o jogo grava o log na pasta
// logs da instalação; no Mac o cliente da GGG também pode usar a pasta Caches da biblioteca do usuário.
if (process.platform !== 'win32') {
  const casa = require('os').homedir(), jogo = 'Path of Exile 2';
  const steams = process.platform === 'darwin'
    ? [path.join(casa, 'Library', 'Application Support', 'Steam')]
    : [path.join(casa, '.local', 'share', 'Steam'), path.join(casa, '.steam', 'steam'), path.join(casa, '.var', 'app', 'com.valvesoftware.Steam', '.local', 'share', 'Steam')];
  for (const s of steams) CANDIDATOS.push(path.join(s, 'steamapps', 'common', jogo, 'logs', 'Client.txt'));
  if (process.platform === 'darwin') {
    CANDIDATOS.push(path.join(casa, 'Library', 'Caches', 'com.GGG.PathOfExile2', 'Logs', 'Client.txt'));
    CANDIDATOS.push(path.join(casa, 'Library', 'Application Support', 'Path of Exile 2', 'logs', 'Client.txt'));
  }
}

// Na pasta logs do jogo, o arquivo de log mexido por último (Client.txt ou outro nome que o jogo use, ex.:
// LatestClient.txt). Com mais de uma instalação (Steam e a da GGG, por exemplo), fica o mexido por último.
function logDaPasta(pasta) {
  let melhor = '', quando = 0;
  try {
    for (const f of fs.readdirSync(pasta)) {
      if (!/client.*\.txt$/i.test(f)) continue;
      const p = path.join(pasta, f), st = fs.statSync(p);
      if (st.isFile() && st.mtimeMs > quando) { quando = st.mtimeMs; melhor = p; }
    }
  } catch {}
  return { arquivo: melhor, quando };
}
// log do Path of Exile 1? Pela pasta ("Path of Exile" sem o 2) ou, se a pasta não disser, pelo conteúdo: as áreas do
// PoE1 têm códigos como "1_1_2" e as do PoE2 "G1_1" / "C_G1_1". Log do PoE1 o DropQuest não lê.
function ehLogPoe1(arquivo) {
  const c = String(arquivo || '');
  if (/path ?of ?exile ?2|pathofexile ?2/i.test(c)) return false;
  if (/(^|[\\/.])(path ?of ?exile|pathofexile)[\\/]/i.test(c)) return true;
  try {
    const st = fs.statSync(c), tam = Math.min(st.size, 4 * 1024 * 1024), buf = Buffer.alloc(tam), fd = fs.openSync(c, 'r');
    try { fs.readSync(fd, buf, 0, tam, st.size - tam); } finally { fs.closeSync(fd); }
    const t = buf.toString('utf8'), p1 = (t.match(/area "\d+_\d+_/g) || []).length, p2 = (t.match(/area "(C_)?G\d/g) || []).length;
    return p1 > 0 && p2 === 0;
  } catch { return false; }
}
function acharLog() {
  let melhor = '', quando = 0;
  for (const pasta of new Set(CANDIDATOS.map(p => path.dirname(p)))) { const r = logDaPasta(pasta); if (r.arquivo && r.quando > quando && !ehLogPoe1(r.arquivo)) { quando = r.quando; melhor = r.arquivo; } }
  return melhor;
}

// Linhas que interessam (exemplos reais do log):
// 2026/06/13 12:18:41 ... [INFO Client 3688] [SCENE] Set Source [Red Queen's Chambers Hideout]
// 2026/06/13 12:18:40 ... [DEBUG Client 3688] Generating level 65 area "HideoutArenaIncursion" with seed 1
// 2026/06/13 12:00:00 ... : Fulano (Mercenary) is now level 12
const RE_HORA = /^(\d{4})\/(\d\d)\/(\d\d) (\d\d):(\d\d):(\d\d)/;
const RE_CENA = /\[SCENE\] Set Source \[(.+?)\]\s*$/;
const RE_GERA = /Generating level (\d+) area "([^"]+)"(?: with seed (\d+))?/;   // seed: igual = a mesma instância (voltou pelo portal)
const RE_NIVEL = /\] : (.+?) \(([^)]+)\) is now level (\d+)/;
const RE_ENTROU = /\] : You have entered (.+?)\.\s*$/;

function horaDaLinha(l) {
  const m = RE_HORA.exec(l);
  if (!m) return Date.now();
  return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime();
}

function lerLinha(l) {
  let m;
  if ((m = RE_CENA.exec(l))) {
    const nome = m[1].trim();
    if (!nome || nome === '(unknown)' || nome === '(null)') return null;
    return { tipo: 'area', nome, hora: horaDaLinha(l) };
  }
  if ((m = RE_ENTROU.exec(l))) return { tipo: 'area', nome: m[1].trim(), hora: horaDaLinha(l) };
  if ((m = RE_GERA.exec(l))) return { tipo: 'gerada', nivelArea: +m[1], id: m[2], seed: m[3] || null, hora: horaDaLinha(l) };
  if ((m = RE_NIVEL.exec(l))) return { tipo: 'nivel', personagem: m[1], classe: m[2], nivel: +m[3], hora: horaDaLinha(l) };
  return null;
}

class LogWatcher extends EventEmitter {
  constructor() { super(); this.caminho = ''; this.pos = 0; this.timer = null; this.resto = ''; }

  iniciar(caminho) {
    this.parar();
    this.caminho = caminho;
    if (!caminho || !fs.existsSync(caminho)) { this.emit('status', { lendo: false, caminho }); return; }
    const tam = this._tamanho();
    // estado atual: últimas ~1 MB do log, sem avançar a campanha
    const ini = Math.max(0, tam - 1024 * 1024);
    const ultimo = { area: null, gerada: null, nivel: null };
    for (const l of this._ler(ini, tam).split(/\r?\n/)) {
      const e = lerLinha(l);
      if (e) ultimo[e.tipo] = e;
    }
    this.emit('inicial', ultimo);
    this.pos = tam;
    this.timer = setInterval(() => this._tick(), 250);   // lê o log 4x por segundo: a troca de área aparece quase na hora
    this.emit('status', { lendo: true, caminho });
  }

  parar() { if (this.timer) clearInterval(this.timer); this.timer = null; }

  _ler(de, ate) {
    if (ate <= de) return '';
    const fd = fs.openSync(this.caminho, 'r');
    try {
      const buf = Buffer.alloc(ate - de);
      fs.readSync(fd, buf, 0, buf.length, de);
      return buf.toString('utf8');
    } finally { fs.closeSync(fd); }
  }

  // Tamanho real do arquivo, perguntado ao próprio arquivo aberto. Com o jogo escrevendo no log, o tamanho que o
  // Windows mostra na pasta pode ficar parado por muito tempo; o do arquivo aberto está sempre certo.
  _tamanho() {
    const fd = fs.openSync(this.caminho, 'r');
    try { return fs.fstatSync(fd).size; } finally { fs.closeSync(fd); }
  }

  _tick() {
    let tam;
    try { tam = this._tamanho(); } catch { return; }
    if (tam < this.pos) this.pos = 0; // o jogo recriou o log
    if (tam === this.pos) return;
    const texto = this.resto + this._ler(this.pos, tam);
    this.pos = tam;
    const linhas = texto.split(/\r?\n/);
    this.resto = linhas.pop();
    for (const l of linhas) { const e = lerLinha(l); if (e) this.emit('evento', e); }
  }
}

module.exports = { LogWatcher, acharLog, logDaPasta, lerLinha, CANDIDATOS, ehLogPoe1 };
