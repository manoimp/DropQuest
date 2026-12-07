// Lado do processo principal do processador de mapas: uma janela escondida com canvas faz o trabalho.
const { BrowserWindow } = require('electron');
const path = require('path');

let trabalhador = null;
async function janela() {
  if (trabalhador && !trabalhador.isDestroyed()) return trabalhador;
  trabalhador = new BrowserWindow({ show: false, width: 200, height: 200, webPreferences: { contextIsolation: true, nodeIntegration: false, backgroundThrottling: false } });
  await trabalhador.loadFile(path.join(__dirname, 'renderer', 'mapas', 'mapas.html'));
  // prioridade baixa no processador: o jogo sempre vem antes
  try { const os = require('os'); os.setPriority(trabalhador.webContents.getOSProcessId(), os.constants.priority.PRIORITY_BELOW_NORMAL); } catch {}
  return trabalhador;
}

// recebe os bytes do PNG do POE2WAY e devolve { png: Buffer, marcas: [...] }
async function processarMapa(bytes) {
  const w = await janela();
  const url = 'data:image/png;base64,' + Buffer.from(bytes).toString('base64');
  const r = await w.webContents.executeJavaScript(`processarMapa(${JSON.stringify(url)})`);
  return { png: Buffer.from(r.png.split(',')[1], 'base64'), marcas: r.marcas, largura: r.largura, altura: r.altura };
}

// estilo só contorno (neon): 1) base + nomes encontrados (com recortes para o OCR); 2) nomes escritos com a Poppins
async function prepararMapa(bytes, caixas) {
  const w = await janela();
  const url = 'data:image/png;base64,' + Buffer.from(bytes).toString('base64');
  return w.webContents.executeJavaScript(`prepararMapa(${JSON.stringify(url)}, ${JSON.stringify(caixas || null)})`);
}
async function escreverNomes(base, placas) {
  const w = await janela();
  const r = await w.webContents.executeJavaScript(`escreverNomes(${JSON.stringify(base)}, ${JSON.stringify(placas)})`);
  return Buffer.from(r.split(',')[1], 'base64');
}
async function larguraTexto(t, px) { const w = await janela(); return w.webContents.executeJavaScript(`larguraTexto(${JSON.stringify(t)}, ${px})`); }

function fecharTrabalhador() { if (trabalhador && !trabalhador.isDestroyed()) trabalhador.destroy(); trabalhador = null; }

module.exports = { processarMapa, prepararMapa, escreverNomes, larguraTexto, fecharTrabalhador };
