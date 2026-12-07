// Lado do processo principal do processador de mapas: uma janela escondida com canvas faz o trabalho.
const { BrowserWindow } = require('electron');
const path = require('path');

let trabalhador = null;
async function janela() {
  if (trabalhador && !trabalhador.isDestroyed()) return trabalhador;
  trabalhador = new BrowserWindow({ show: false, width: 200, height: 200, webPreferences: { contextIsolation: true, nodeIntegration: false, backgroundThrottling: false } });
  await trabalhador.loadFile(path.join(__dirname, 'renderer', 'mapas', 'mapas.html'));
  return trabalhador;
}

// recebe os bytes do PNG do POE2WAY e devolve { png: Buffer, marcas: [...] }
async function processarMapa(bytes) {
  const w = await janela();
  const url = 'data:image/png;base64,' + Buffer.from(bytes).toString('base64');
  const r = await w.webContents.executeJavaScript(`processarMapa(${JSON.stringify(url)})`);
  return { png: Buffer.from(r.png.split(',')[1], 'base64'), marcas: r.marcas, largura: r.largura, altura: r.altura };
}

// estilo só contorno (neon) a partir do mapa já processado
async function contornarMapa(bytes) {
  const w = await janela();
  const url = 'data:image/png;base64,' + Buffer.from(bytes).toString('base64');
  const r = await w.webContents.executeJavaScript(`contornarMapa(${JSON.stringify(url)})`);
  return Buffer.from(r.png.split(',')[1], 'base64');
}

function fecharTrabalhador() { if (trabalhador && !trabalhador.isDestroyed()) trabalhador.destroy(); trabalhador = null; }

module.exports = { processarMapa, contornarMapa, fecharTrabalhador };
