// Processo separado (utilityProcess) que lê a tradução dos arquivos do jogo instalado: a leitura leva alguns
// segundos de processamento pesado e assim o app não trava enquanto isso. Recebe { pastaJogo, schema } e devolve o
// pacote de tradução (mesmo formato do itens-pt.json) ou o erro.
const { pathToFileURL } = require('url');
const path = require('path');
if (process.parentPort) {
  process.parentPort.once('message', async ev => {
    const m = ev.data || {};
    try {
      const { gerarDoJogo } = await import(pathToFileURL(path.join(__dirname, 'traducao-jogo.mjs')).href);
      const r = await gerarDoJogo({ pastaJogo: m.pastaJogo, schema: m.schema, aviso: a => process.parentPort.postMessage({ aviso: a }) });
      process.parentPort.postMessage({ ok: true, resultado: r });
    } catch (e) { process.parentPort.postMessage({ ok: false, erro: String(e && (e.stack || e.message) || e).slice(0, 1500) }); }
  });
}
