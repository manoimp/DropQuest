// Teste da aba Receitas de craft › Criadas, rodado DENTRO do app (modo de prints, perfil de teste):
//   MIP_PRINT=<pasta> MIP_GUIA=receitas MIP_JS_ESPERA=32000 MIP_JS="<clicar nível Avançado e manual>;;$(cat scripts/testes/receitas-criadas.js)" npx electron .
// Mostra no console 'TESTE-CRIADAS ok=N falhas=M' (o main repassa como [tela]). Usa a área de transferência (Compartilhar e Copiar item).
(async () => {
  if (window.__tc) return; window.__tc = 1;
  const ok = [], falhas = [], esp = ms => new Promise(r => setTimeout(r, ms)), q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
  const conf = (c, nome) => (c ? ok : falhas).push(nome);
  const clicar = async (s, ms = 250) => { const e = typeof s === 'string' ? q(s) : s; if (!e) throw new Error('sem ' + s); e.click(); await esp(ms); };
  const colar = async (sel, txt) => { const d = new DataTransfer(); d.setData('text/plain', txt); q(sel).dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); await esp(400); };
  const ler = () => JSON.parse(localStorage.getItem('receitasCriadas') || '[]');
  const ITEM = 'Item Class: Rings\nRarity: Rare\nRapture Loop\nGold Ring\n--------\nItem Level: 82\n--------\n9% increased Rarity of Items found (implicit)\n--------\n+82 to maximum Life\n+38% to Fire Resistance';
  try {
    localStorage.removeItem('receitasCriadas'); window.confirm = () => true;
    window.irGuia('receitas'); await esp(600); await clicar('[data-rc-faixa=criadas]', 500);
    conf(q('.rc-aba-criadas small').textContent === '0', 'aba com 0');
    // salvar sem nome / sem passos
    await clicar('[data-rcc-nova]', 900); conf(!!q('#rcc-busca'), 'Nova abre o seletor');
    // Esc fecha o seletor
    q('#rcc-busca').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await esp(250); conf(!q('#rcc-busca'), 'Esc fecha o seletor');
    await clicar('[data-rcc-salvar]', 300); conf(/nome/i.test(q('.rcc-aviso')?.textContent || ''), 'aviso sem nome');
    q('#rcc-nome').value = 'Teste A'; q('#rcc-nome').dispatchEvent(new Event('input', { bubbles: true }));
    await clicar('[data-rcc-salvar]', 300); conf(/item/i.test(q('.rcc-aviso')?.textContent || ''), 'aviso sem passos');
    conf(q('#rcc-nome').value === 'Teste A', 'aviso não apaga o nome');
    // busca no seletor + 3 passos + notas
    await clicar('[data-rcc-add]', 400); q('#rcc-busca').value = 'regal'; q('#rcc-busca').dispatchEvent(new Event('input', { bubbles: true })); await esp(300);
    conf(qa('[data-rcc-pick]').length >= 1 && qa('[data-rcc-pick]').every(b => /regal|real/i.test(b.textContent)), 'busca filtra');
    await clicar('[data-rcc-pick="Regal Orb"]');
    await clicar('[data-rcc-add]', 400); await clicar('[data-rcc-pick="Orb of Transmutation"]');
    await clicar('[data-rcc-add]', 400); await clicar('[data-rcc-pick="Orb of Augmentation"]');
    qa('[data-rcc-nota]').forEach((t, i) => { t.value = 'nota ' + i + ' <b>x</b>'; t.dispatchEvent(new Event('input', { bubbles: true })); });
    // reordenar: Regal (0) desce duas vezes -> fica no fim; notas acompanham
    await clicar('[data-rcc-desce="0"]'); await clicar('[data-rcc-desce="1"]');
    const its = qa('.rcc-ed .rcc-it b').map(b => b.textContent);
    conf(/Transmuta/i.test(its[0]) && /Regal|Real/i.test(its[2]), 'reordenar');
    conf(q('[data-rcc-nota="2"]').value === 'nota 0 <b>x</b>', 'nota acompanha o passo');
    // colar algo que não é item, depois o item
    await colar('[data-rcc-colar]', 'texto qualquer'); conf(/não é um item|not an item/i.test(q('.rcc-aviso')?.textContent || ''), 'recusa texto que não é item');
    conf(q('#rcc-nome').value === 'Teste A', 'recusa não apaga o digitado');
    await colar('[data-rcc-colar]', ITEM); await esp(1500);
    conf(!!q('.rcc-colar .rcc-craft .cf-item'), 'cartão do Crafting no slot');
    // sair da tela no meio e voltar: rascunho fica
    q('#rcc-notas').value = 'geral'; q('#rcc-notas').dispatchEvent(new Event('input', { bubbles: true }));
    window.irGuia('campanha'); await esp(500); window.irGuia('receitas'); await esp(700);
    if (!q('#rcc-nome')) await clicar('[data-rc-faixa=criadas]', 500);
    conf(q('#rcc-nome') && q('#rcc-nome').value === 'Teste A' && q('#rcc-notas').value === 'geral', 'rascunho volta depois de trocar de tela');
    await clicar('[data-rcc-salvar]', 600);
    let l = ler(); conf(l.length === 1 && l[0].passos.length === 3 && l[0].itemTxt.includes('Gold Ring') && l[0].notas === 'geral', 'salvou tudo');
    conf(q('.rc-aba-criadas small').textContent === '1', 'contador 1');
    conf(!document.body.innerHTML.includes('<b>x</b></p>') && q('.rcc-passos li p').textContent.includes('<b>x</b>'), 'nota mostrada como texto (sem HTML)');
    await esp(1200); conf(!!q('.rcc-ver .rcc-craft .cf-item'), 'cartão do Crafting na receita salva');
    // compartilhar -> importar
    await clicar('[data-rcc-compartilhar]', 800); conf(/copiado|copied/i.test(q('.rcc-aviso')?.textContent || ''), 'compartilhar copia o código');
    let copiado = await window.ReceitasCriadas.codigo(ler()[0]); conf(/^DQR1-/.test(copiado), 'código DQR1');
    await clicar('[data-rcc-importar]', 300); q('#rcc-cod').value = copiado; await clicar('[data-rcc-importar-ok]', 800);
    l = ler(); conf(l.length === 2 && l[0].importada && l[0].passos.length === 3 && l[0].itemTxt === l[1].itemTxt && l[0].passos[2].nota === 'nota 0 <b>x</b>', 'importar devolve igual');
    await clicar('[data-rcc-importar]', 300); q('#rcc-cod').value = 'DQR1-lixo'; await clicar('[data-rcc-importar-ok]', 500);
    conf(/não é de uma receita|not a DropQuest/i.test(q('.rcc-aviso')?.textContent || '') && ler().length === 2, 'código ruim recusado');
    // Ctrl+C no cartão
    await clicar('[data-rcc-copiar-item]', 500); conf(/Item copiado|Item copied/i.test(q('.rcc-aviso')?.textContent || ''), 'copiar item');
    // editar e cancelar não muda nada
    await clicar('[data-rcc-editar]', 400); q('#rcc-nome').value = 'mudou'; q('#rcc-nome').dispatchEvent(new Event('input', { bubbles: true })); await clicar('[data-rcc-cancelar]', 300);
    conf(ler()[0].nome !== 'mudou', 'cancelar não grava');
    // dado estragado não trava
    localStorage.setItem('receitasCriadas', JSON.stringify([...ler(), null, { id: 'x' }, { id: 'y', passos: 'oi' }, { id: 'z', nome: 5, passos: [{ item: 'Regal Orb' }, null] }]));
    window.irGuia('campanha'); await esp(400); window.irGuia('receitas'); await esp(600); await clicar('[data-rc-faixa=criadas]', 500);
    conf(qa('[data-rcc]').length === 3, 'dado estragado: lista sem travar');
    // idioma
    window.imp.idioma && await window.imp.idioma('en'); await esp(1200); window.irGuia('receitas'); await esp(600); await clicar('[data-rc-faixa=criadas]', 1500);
    conf(/Created/.test(q('.rc-aba-criadas')?.textContent || ''), 'aba em inglês');
    window.imp.idioma && await window.imp.idioma('pt'); await esp(900);
    // mais de 10
    localStorage.setItem('receitasCriadas', JSON.stringify(Array.from({ length: 13 }, (_, i) => ({ id: 'm' + i, nome: 'R' + i, passos: [{ item: 'Regal Orb', nota: '' }] }))));
    window.irGuia('campanha'); await esp(400); window.irGuia('receitas'); await esp(600); await clicar('[data-rc-faixa=criadas]', 500);
    conf(qa('[data-rcc]').length === 10 && /3/.test(q('[data-rcc-mais]').textContent), 'mostra 10 + mais (3)');
    await clicar('[data-rcc-mais]'); conf(qa('[data-rcc]').length === 13, 'mostrar mais mostra todas');
    await clicar('[data-rcc="m12"]'); await clicar('[data-rcc-mais]'); conf(qa('[data-rcc]').length === 11, 'a aberta continua visível no menos');
    // deletar
    await clicar('[data-rcc-deletar]', 400); conf(ler().length === 12 && !ler().some(r => r.id === 'm12'), 'deletar');
  } catch (e) { falhas.push('ERRO ' + e.message); }
  console.log('TESTE-CRIADAS ok=' + ok.length + ' falhas=' + falhas.length + ' :: ' + falhas.join(' | '));
  console.log('TESTE-CRIADAS ok: ' + ok.join(' | '));
})()
