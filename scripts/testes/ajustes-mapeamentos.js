// Uso: node scripts/testes/<arquivo>.js <pasta do app> <pasta de trabalho com itens/> (abre o app invisível e testa por CDP)
// Teste de Ajustes → Mapeamentos com o teclado de verdade (CDP): gravar tecla do Price check, conflito com outra tecla, aviso.
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const APP = process.argv[2], SP = process.argv[3];
const espera = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const res = [], ok = (n, c, x) => res.push([c ? 'OK  ' : 'FALHOU', n, x || '']);
  for (const lang of ['pt', 'en']) {
    const P = path.join(SP, 'aj-' + lang); fs.rmSync(P, { recursive: true, force: true }); fs.mkdirSync(path.join(P, 'dados-teste'), { recursive: true });
    fs.writeFileSync(path.join(P, 'dados-teste', 'config.json'), JSON.stringify({ boasVindasPendente: false, idioma: lang }));
    const porta = 9800 + Math.floor(Math.random() * 100);
    const pr = spawn(process.execPath, [path.join(APP, 'node_modules', 'electron', 'cli.js'), '.', '--remote-debugging-port=' + porta], { cwd: APP, env: { ...process.env, MIP_PRINT: P, MIP_GUIA: 'ajustes', MIP_SEGURAR: '60000', MIP_LANG: lang } });
    let alvos = [];
    for (let i = 0; i < 60; i++) { await espera(500); try { alvos = await (await fetch(`http://127.0.0.1:${porta}/json`)).json(); if (alvos.some(a => /painel\.html/.test(a.url))) break; } catch {} }
    await espera(7000);   // espera os prints do modo de teste terminarem
    const ws = new WebSocket(alvos.find(a => /painel\.html/.test(a.url)).webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
    let id = 0; const pend = {}; ws.onmessage = m => { const d = JSON.parse(m.data); if (pend[d.id]) pend[d.id](d); };
    const cmd = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
    const js = async e => (await cmd('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result.result.value;
    const tecla = async (key, code, vk, mods) => { await cmd('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code, windowsVirtualKeyCode: vk, modifiers: mods }); await cmd('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk, modifiers: mods }); };
    await js(`[...document.querySelectorAll('button')].find(b=>/manual/i.test(b.textContent))?.click(); window.irGuia('ajustes')`); await espera(800);
    // 1) "Ver na Economia" ← Ctrl+F2 (que é de Abrir o painel): a tecla muda de lugar e aparece o aviso no Price check
    await js(`document.querySelector('[data-tecla="pcEconomia"]').click()`); await espera(400);
    await tecla('F2', 'F2', 113, 2); await espera(900);
    const st = await js(`window.imp.estado().then(e => e.cfg.atalhos)`);
    ok(lang + ': Ctrl+F2 foi para Ver na Economia', st.pcEconomia === 'Ctrl+F2' && st.painel === '', JSON.stringify({ pcEconomia: st.pcEconomia, painel: st.painel }));
    const aviso = await js(`document.querySelector('#sec-atalhos-pc .map-aviso')?.innerText || ''`);
    ok(lang + ': aviso aparece no Price check', /Ctrl\+F2/.test(aviso), aviso);
    // 2) Shift+1 com o teclado (antes a janelinha leria "!")
    await js(`document.querySelector('[data-tecla="pcBuscar"]').click()`); await espera(400);
    await tecla('!', 'Digit1', 49, 8); await espera(900);
    ok(lang + ': Shift+1 gravado como "Shift+1"', (await js(`window.imp.estado().then(e => e.cfg.atalhos.pcBuscar)`)) === 'Shift+1');
    // 3) tecla sozinha (sem Ctrl/Alt/Shift) é recusada
    await js(`document.querySelector('[data-tecla="pcTrade"]').click()`); await espera(400);
    await tecla('t', 'KeyT', 84, 0); await espera(700);
    ok(lang + ': tecla sozinha é recusada', (await js(`window.imp.estado().then(e => e.cfg.atalhos.pcTrade)`)) === 'Ctrl+T', await js(`document.querySelector('#sec-atalhos-pc .erro')?.innerText || ''`));
    await tecla('Escape', 'Escape', 27, 0); await espera(500);
    // print da categoria Mapeamentos (parte do Price check)
    await js(`document.querySelector('#sec-atalhos-pc').scrollIntoView({block:'center'})`); await espera(600);
    const shot = await cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(SP, 'teste-map', `mapeamento-pc-${lang}.png`), Buffer.from(shot.result.data, 'base64'));
    await js(`document.querySelector('.map-abas')?.scrollIntoView({block:'start'}); [...document.querySelectorAll('[data-map-aba]')].find(b=>b.dataset.mapAba==='pc')?.click()`); await espera(700);
    await js(`document.querySelector('.map-abas')?.scrollIntoView({block:'start'})`); await espera(400);
    const shot2 = await cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(SP, 'teste-map', `controle-pc-${lang}.png`), Buffer.from(shot2.result.data, 'base64'));
    ok(lang + ': aba Price Check do controle abre', await js(`!!document.querySelector('[data-map-aba="pc"].on')`));
    ws.close(); pr.kill(); await espera(1500);
  }
  for (const r of res) console.log(r.join('  '));
})().catch(e => { console.error(e); process.exit(1); });
