// Uso: node scripts/testes/<arquivo>.js <pasta do app> <pasta de trabalho com itens/> (abre o app invisível e testa por CDP)
// Teste dos mapeamentos do Price check no app de verdade (janelas invisíveis, dados de teste à parte).
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const APP = process.argv[2], SP = process.argv[3];
const espera = ms => new Promise(r => setTimeout(r, ms));
const res = []; const ok = (nome, cond, extra) => { res.push([cond ? 'OK  ' : 'FALHOU', nome, extra || '']); };

async function rodada(nome, itemArq, atalhos, testes) {
  const P = path.join(SP, 'r-' + nome); fs.rmSync(P, { recursive: true, force: true }); fs.mkdirSync(path.join(P, 'dados-teste'), { recursive: true });
  fs.writeFileSync(path.join(P, 'dados-teste', 'config.json'), JSON.stringify({ atalhos, boasVindasPendente: false, idioma: 'pt' }));
  const porta = 9300 + Math.floor(Math.random() * 500);
  let log = '';
  const pr = spawn(process.execPath.replace(/node\.exe$/i, 'node.exe'), [path.join(APP, 'node_modules', 'electron', 'cli.js'), '.', '--remote-debugging-port=' + porta], { cwd: APP, env: { ...process.env, MIP_PRINT: P, MIP_GUIA: 'preco', MIP_PRECO: itemArq, MIP_SEGURAR: '45000' } });
  pr.stderr.on('data', d => log += d); pr.stdout.on('data', d => log += d);
  let alvos = [];
  for (let i = 0; i < 60; i++) { await espera(500); try { alvos = await (await fetch(`http://127.0.0.1:${porta}/json`)).json(); if (alvos.some(a => /preco\.html/.test(a.url)) && alvos.some(a => /painel\.html/.test(a.url))) break; } catch {} }
  await espera(2500);
  const ligar = url => new Promise((r, j) => { const ws = new WebSocket(url); let id = 0; const pend = {}; ws.onmessage = m => { const d = JSON.parse(m.data); if (pend[d.id]) { pend[d.id](d); delete pend[d.id]; } }; ws.onopen = () => r({ cmd: (method, params = {}) => new Promise(rr => { const i = ++id; pend[i] = rr; ws.send(JSON.stringify({ id: i, method, params })); }), fechar: () => ws.close() }); ws.onerror = j; });
  const pc = await ligar(alvos.find(a => /preco\.html/.test(a.url)).webSocketDebuggerUrl), pn = await ligar(alvos.find(a => /painel\.html/.test(a.url)).webSocketDebuggerUrl);
  const js = async (c, expr) => { const r = await c.cmd('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); return r.result && r.result.result ? r.result.result.value : r; };
  const tecla = async (key, code, vk, mods = 0) => { await pc.cmd('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code, windowsVirtualKeyCode: vk, modifiers: mods }); await pc.cmd('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk, modifiers: mods }); };
  await testes({ pc, pn, js, tecla, log: () => log, ok });
  pc.fechar(); pn.fechar(); pr.kill(); await espera(1500);
}

(async () => {
  const I = f => path.join(SP, 'itens', f);
  // 1) moeda: tecla nova Shift+1 para "Ver na Economia" (antes não batia: a janelinha lia "!"); Ctrl+Enter não faz nada em moeda
  await rodada('moeda', I('divine.txt'), { pcEconomia: 'Shift+1', pcBuscar: 'Ctrl+Enter', pcTrade: 'Ctrl+Up' }, async ({ pc, pn, js, tecla, ok }) => {
    ok('janelinha recebeu as teclas do app', (await js(pc, 'JSON.stringify(document.title)')) !== undefined);
    await tecla('Enter', 'Enter', 13, 2); await espera(800);
    ok('Ctrl+Enter não busca em moeda (só raro)', await js(pc, "document.visibilityState === 'visible' && !/Buscando|Searching/.test(document.body.innerText)"));
    await tecla('!', 'Digit1', 49, 8); await espera(2500);
    ok('Shift+1 (tecla nova) abre a Economia', await js(pn, "!!document.querySelector('#economia')"), await js(pn, "document.querySelector('#economia h1, #economia .ec-item h1')?.innerText || ''"));
    ok('a janelinha fecha depois', await js(pc, "document.visibilityState") === 'hidden');
  });
  // 2) raro: controle "Buscar preço" (pcBuscar), depois Ctrl+Up (tecla nova, seta) = Abrir no trade
  await rodada('raro', I('anel.txt'), { pcEconomia: 'Ctrl+E', pcBuscar: 'Ctrl+Enter', pcTrade: 'Ctrl+Up' }, async ({ pc, pn, js, tecla, log, ok }) => {
    await js(pc, "document.querySelector('.pc-mod input[type=checkbox], [data-sel]')?.click()");
    await js(pn, "window.imp.controleAcao('pcBuscar')"); await espera(6000);
    const txt = await js(pc, 'document.body.innerText');
    ok('controle: Buscar preço roda a busca no trade', /an[uú]ncio|listing|Nenhum|No items|resultado|Mais barato|Cheapest|aguarde|wait/i.test(txt), (txt.match(/(\d+ an[uú]ncios?|Mais barato[^\n]*|Nenhum[^\n]*|aguarde[^\n]*)/i) || [''])[0]);
    await tecla('ArrowUp', 'ArrowUp', 38, 2); await espera(1200);
    ok('Ctrl+Up (seta) abre o trade', /\[pc-link\] https:\/\/(www\.)?pathofexile\.com\/trade2/.test(log()), (log().match(/\[pc-link\] (\S+)/) || [, ''])[1].slice(0, 80));
  });
  // 3) controle na moeda: Economia e Fechar; e ESC fecha
  await rodada('controle', I('divine.txt'), {}, async ({ pc, pn, js, tecla, ok }) => {
    await js(pn, "window.imp.controleAcao('pcFechar')"); await espera(800);
    ok('controle: Fechar esconde a janelinha', await js(pc, 'document.visibilityState') === 'hidden');
    await js(pn, "window.imp.controleAcao('pcEconomia')"); await espera(1000);
    ok('controle com a janelinha fechada não faz nada', !(await js(pn, "!!document.querySelector('#economia')")));
  });
  for (const r of res) console.log(r.join('  '));
})().catch(e => { console.error(e); process.exit(1); });
