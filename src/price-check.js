// Price check: com o jogo na frente, o jogador aponta o mouse num item e aperta o atalho (padrão Ctrl+D).
//   1. o DropQuest manda ao jogo UMA cópia avançada do item (Ctrl+Alt+C) e lê a área de transferência;
//      a cópia que já estava lá volta no fim (o jogador não perde o que tinha copiado);
//   2. src/item-texto.js lê o texto (jogo em inglês ou português);
//   3. src/precos.js acha o preço (servidor de preços do DropQuest ← poe.ninja);
//   4. uma janelinha abre ao lado do mouse com o preço. Fecha com Esc, clicando no jogo ou no ✕.
// Uma tecla = uma ação no jogo (só a cópia). Nada de gancho de teclado/mouse: o atalho é o mesmo registro dos
// outros atalhos do app, que só vale com o jogo na frente.
'use strict';
const { BrowserWindow, clipboard, screen, shell } = require('electron');
const { escalaPerto } = require('./escala');
const path = require('path');
const { ler } = require('./item-texto');

let teclas = null;
function carregarTeclas() {
  if (teclas !== null) return teclas;
  try {
    const koffi = require('koffi');
    const user32 = koffi.load('user32.dll');
    teclas = { keybd_event: user32.func('void __stdcall keybd_event(uint8 vk, uint8 scan, uint32 flags, uintptr_t extra)') };
  } catch { teclas = false; }
  return teclas;
}
const VK = { CTRL: 0x11, ALT: 0x12, SHIFT: 0x10, C: 0x43 }, SOLTA = 0x0002;
function copiaAvancada() {
  const k = carregarTeclas(); if (!k) return false;
  const e = (vk, up) => k.keybd_event(vk, 0, up ? SOLTA : 0, 0);
  e(VK.SHIFT, true);                                 // Shift preso mudaria a cópia
  e(VK.CTRL); e(VK.ALT); e(VK.C); e(VK.C, true); e(VK.ALT, true); e(VK.CTRL, true);
  return true;
}
const esperar = ms => new Promise(r => setTimeout(r, ms));
const ehItem = t => /^(Item Class|Classe d[oe] Item|Rarity|Raridade)\s*:/m.test(t || '');

function criarPriceCheck({ precos, cfg, preload, abrirEconomia, pastaApp, trade, listaLigas, ligaInfo, definirLiga, aoChecar }) {
  // aoChecar: avisa o app que a pessoa checou um item (Meu farm · loot checado hoje). Erro ali nunca quebra o Price Check.
  const avisar = ev => { try { if (aoChecar) aoChecar(ev); } catch {} };
  // preço do item para o loot do dia: em divine; abaixo de 1, em exaltado (mesma regra da janelinha); nunca arredonda para 0
  const precoLoot = (a, it, core) => {
    if (!a || !a.it || typeof a.it.v !== 'number') return null;
    const v = a.it.v * (it.pilha || 1), ex = core && core.taxas && core.taxas.exalted;
    if (v < 1 && ex) return { valor: +(v * ex).toPrecision(3), moeda: 'exalted' };
    return { valor: +v.toPrecision(3), moeda: 'divine' };
  };
  let ultimoTexto = '';
  let jan = null, ultimo = null, inversos = null, bases = null, moldes = null;
  const Molde = require('./renderer/itens-pt-molde.js');
  // bases do Crafting (nome PT, classe e ícone) e moldes de tradução das linhas (EN → PT)
  // classes que o Crafting não tem (o jogo em inglês manda "Item Class: Waystones")
  const CLASSES_PT = { Waystones: 'Pedras-guia', Charms: 'Patuás', 'Stackable Currency': 'Moedas', 'Skill Gems': 'Gemas de habilidade', 'Support Gems': 'Gemas de suporte',
    'Life Flasks': 'Frascos de vida', 'Mana Flasks': 'Frascos de mana', Tablets: 'Tábuas', 'Precursor Tablets': 'Tábuas precursoras', Relics: 'Relíquias', 'Socketable': 'Encaixáveis', Omens: 'Presságios' };
  let classes = null, gemasPt = null;
  function dadosBase(en) {
    if (!bases) {
      bases = {}; classes = { ...CLASSES_PT };
      try { for (const b of JSON.parse(require('fs').readFileSync(path.join(pastaApp, 'data', 'craft.json'), 'utf8')).bases) { bases[b.nome.en] = { pt: b.nome.pt, classe: b.classe, icone: b.icone, req: b.req }; if (b.classe && b.classe.en) classes[b.classe.en] = b.classe.pt; } } catch {}
    }
    return bases[en] || null;
  }
  function emPt(linha) {
    if (!moldes) {
      const fs = require('fs');
      try { moldes = { ...(JSON.parse(fs.readFileSync(path.join(pastaApp, 'data', 'itens-pt.json'), 'utf8')).moldes || {}) }; } catch { moldes = {}; }
      // linhas das Pedras-guia (Waystones) e das Tábuas: mesmo par EN/PT do planner de Waystones
      try { const W = JSON.parse(fs.readFileSync(path.join(pastaApp, 'data', 'waystones.json'), 'utf8')); for (const m of [...(W.mods || []), ...((W.tabuas && W.tabuas.mods) || [])]) (m.en || []).forEach((en, i) => { const x = m.pt && m.pt[i] && Molde.molde(en, m.pt[i]); if (x && !moldes[x.chave]) moldes[x.chave] = x.pt; }); } catch {}
    }
    return linha.split(' / ').map(l => Molde.traduzir(l, moldes)).join(' / ');
  }

  function janela() {
    if (jan && !jan.isDestroyed()) return jan;
    jan = new BrowserWindow({
      width: 460, height: 600, show: false, frame: false, transparent: true, resizable: false, skipTaskbar: true, alwaysOnTop: true,
      backgroundColor: '#00000000', hasShadow: false,
      webPreferences: { preload, contextIsolation: true, nodeIntegration: false, sandbox: true }
    });
    jan.setAlwaysOnTop(true, 'screen-saver');
    jan.loadFile(path.join(__dirname, 'renderer', 'preco.html'));
    jan.webContents.on('did-finish-load', () => jan.webContents.setZoomFactor(escalaPerto(screen.getCursorScreenPoint())));   // 2K/4K: cresce com a tela
    jan.on('blur', () => { if (!process.env.MIP_PRINT && jan && !jan.isDestroyed()) jan.hide(); });   // clicou no jogo: fecha
    return jan;
  }

  // nome do jogo em português → inglês (o poe.ninja só tem inglês)
  function emIngles(n) {
    if (!n) return n;
    if (!inversos) { inversos = {}; for (const [en, pt] of Object.entries(precos.nomes())) inversos[pt] = en; }
    return inversos[n] || n;
  }

  async function calcular(texto) {
    const item = ler(texto);
    if (!item) return { erro: 'naoItem' };
    item.nomeEn = emIngles(item.nome); item.baseEn = emIngles(item.base);
    const liga = cfg().liga;
    let r = null;
    let ligas = []; try { ligas = (await listaLigas()).ligas; } catch {}
    const inf = ligaInfo(liga);
    try { r = await precos.precoDe({ ...item, nome: item.nomeEn, base: item.baseEn }, inf ? inf.precoDe : liga); } catch (e) { return { item, erro: 'semPrecos', msg: String(e.message || e) }; }
    const d = r.dados;
    item.baseInfo = dadosBase(item.baseEn);
    item.classePt = (classes && classes[item.classe]) || '';
    if (item.raridade === 'Gem') {   // gema: nome em PT-BR do POE2WAY (traducoes-pt.json)
      if (!gemasPt) { try { gemasPt = JSON.parse(require('fs').readFileSync(path.join(pastaApp, 'data', 'traducoes-pt.json'), 'utf8')).gemas || {}; } catch { gemasPt = {}; } }
      if (gemasPt[item.nome] && gemasPt[item.nome] !== item.nome) item.nomePt = gemasPt[item.nome];
    }
    const way = /^Waystone \(Tier (\d+)\)$/i.exec(item.baseEn || '');   // Pedra-guia: em PT sempre "Pedra-guia", em inglês "Waystone"
    if (way && !item.baseInfo) item.baseInfo = { pt: 'Pedra-guia', en: 'Waystone', sufixo: ' · Tier ' + way[1], classe: { en: 'Waystones', pt: 'Pedras-guia' } };
    // cada afixo: texto em PT e o "stat" do trade (para poder marcar e buscar o preço)
    for (const m of item.mods) {
      m.pt = emPt(m.texto);
      if (m.tipo === 'runa' || m.tipo === 'encanto') continue;   // runa/núcleo do soquete e encantamento: o trade não busca como afixo
      try {
        const partes = await Promise.all(m.texto.split(' / ').map(l => trade.statDe(l, m.tipo)));
        if (partes.every(Boolean)) m.trade = partes;
      } catch { m.semTrade = true; }
    }
    // a liga escolhida pelo jogador manda; se o poe.ninja não tem preço dela, o preço vem da primeira liga com preço
    const escolhida = liga || d.liga;
    const base = { item, liga: escolhida, ligaPreco: d.liga, ligas, semTrade: !!(inf && !inf.trade), gerado: d.gerado, core: d.core, nomesPt: precos.nomes() };
    if (!r.achado) return { ...base, achado: null };
    return { ...base, achado: { cat: r.achado.tipo, tipo: r.achado.c.tipo, it: r.achado.it }, outros: (r.outros || []).map(o => ({ cat: o.tipo, it: o.it })) };
  }

  function mostrar(dados) {
    const w = janela();
    const c = screen.getCursorScreenPoint(), a = screen.getDisplayNearestPoint(c).workArea, k = escalaPerto(c);
    // monitor de outra escala (setBounds: o setSize era ignorado nesta janela transparente sem redimensionar)
    if (w.getSize()[0] !== Math.round(460 * k)) { w.setBounds({ ...w.getBounds(), width: Math.round(460 * k), height: Math.round(w.getSize()[1] * k / (w.webContents.getZoomFactor() || 1)) }); w.webContents.setZoomFactor(k); }
    const [lw, lh] = w.getSize();
    // ao lado do mouse, sem cobrir o item; vira para o outro lado na borda da tela
    let x = c.x + 28, y = c.y - 60;
    if (x + lw > a.x + a.width) x = c.x - lw - 28;
    y = Math.max(a.y + 8, Math.min(y, a.y + a.height - lh - 8));
    w.setPosition(Math.round(x), Math.round(y));
    const enviar = () => { w.webContents.send('preco', { ...dados, idioma: cfg().idioma || 'pt', atalhos: cfg().atalhos || {} }); w.showInactive(); w.focus(); };
    if (w.webContents.isLoading()) w.webContents.once('did-finish-load', enviar); else enviar();
  }

  // UMA cópia avançada do item embaixo do mouse (Ctrl+Alt+C) e UMA leitura da área de transferência; o que o jogador
  // tinha copiado volta no fim. Também usada pelo Comparar item. null = sem teclado; '' = não era item
  async function copiarItem() {
    // a cópia vai para a janela com foco: se for uma janelinha nossa (Price check ou Comparar, abertas com foco), ela
    // some primeiro e o foco volta ao jogo; senão o Ctrl+Alt+C caía nela e dava "Nenhum item embaixo do mouse"
    const f = BrowserWindow.getFocusedWindow();
    if (f && !f.isDestroyed() && /(preco|comparar)\.html$/.test(f.webContents.getURL())) { f.hide(); await esperar(60); }
    const antes = clipboard.readText();
    clipboard.writeText('');
    if (!copiaAvancada()) { clipboard.writeText(antes || ''); return null; }
    let texto = '';
    for (let i = 0; i < 20 && !ehItem(texto); i++) { await esperar(25); texto = clipboard.readText(); }
    clipboard.writeText(antes || '');                // devolve o que o jogador tinha copiado
    return ehItem(texto) ? texto : '';
  }
  async function verificar() {
    const texto = await copiarItem();
    if (texto === null) { mostrar({ erro: 'semTeclado' }); return; }
    if (!texto) { mostrar({ erro: 'naoItem' }); return; }
    ultimoTexto = texto; ultimo = await calcular(texto);
    mostrar(ultimo);
    if (ultimo && ultimo.item) { const it = ultimo.item, a = ultimo.achado; avisar({ tipo: 'item', nome: it.nome || it.base, raridade: it.raridade, preco: precoLoot(a, it, ultimo.core) }); }
  }

  // testes e prévia: abre a janelinha com um texto de item pronto (sem mexer no jogo)
  async function testar(texto) { ultimoTexto = texto; ultimo = await calcular(texto); mostrar(ultimo); return ultimo; }

  function acao(tipo, dado) {
    if (tipo === 'addPrivada' && dado) { const id = String(dado).trim().slice(0, 80); cfg().ligasPrivadas = [...new Set([...(cfg().ligasPrivadas || []), id])]; definirLiga(id); return calcular(ultimoTexto).then(r => { ultimo = r; mostrar(r); return true; }); }
    if (tipo === 'liga' && dado) {   // trocou a liga na janelinha: vale para o app todo e o preço é refeito
      definirLiga(String(dado));
      return calcular(ultimoTexto).then(r => { ultimo = r; mostrar(r); return true; });
    }
    if (tipo === 'fechar') { if (jan && !jan.isDestroyed()) jan.hide(); return true; }
    if (tipo === 'link' && /^https:\/\//.test(dado || '')) {
      // no teste das telas (MIP_PRINT) só anota o link, sem abrir o navegador de quem está testando
      if (process.env.MIP_PRINT) process.stderr.write('[pc-link] ' + dado + '\n'); else shell.openExternal(dado);
      if (jan) jan.hide(); return true;
    }
    if (tipo === 'economia' && ultimo && ultimo.achado) { if (jan) jan.hide(); abrirEconomia(ultimo.achado.cat, ultimo.achado.it.id); return true; }
    if (tipo === 'altura' && jan && !jan.isDestroyed()) {   // a janela cresce com o resultado, sem sair da tela
      const [x, y] = jan.getPosition(), area = screen.getDisplayNearestPoint({ x, y }).workArea;
      const k = escalaPerto({ x, y }), h = Math.max(160 * k, Math.min(area.height - 16, Math.round(dado * k)));   // a altura vem em px da janelinha (× zoom)
      jan.webContents.setZoomFactor(k);
      jan.setBounds({ x, y: Math.max(area.y + 8, Math.min(y, area.y + area.height - h - 8)), width: Math.round(460 * k), height: Math.round(h) });
      return true;
    }
    if (tipo === 'buscar' && ultimo && ultimo.item) {
      const it = ultimo.item;
      return trade.buscar({ liga: ultimo.liga || cfg().liga, tipo: it.baseEn, raridade: it.raridade, nome: it.nomeEn, ilvl: dado.ilvl, stats: dado.stats })
        .then(r => { const p0 = r && r.precos && r.precos[0]; if (p0) avisar({ tipo: 'preco', preco: { valor: p0.valor, moeda: p0.moeda } }); return { ok: true, ...r, core: ultimo.core }; })
        .catch(e => ({ ok: false, espera: e.espera || 0, msg: String(e.message || e) }));
    }
    return false;
  }

  // comando vindo do controle (Buscar preço, Abrir no trade, Economia, Fechar): só com a janelinha aberta
  function comando(a) {
    if (!jan || jan.isDestroyed() || !jan.isVisible()) return;
    if (a === 'pcFechar') { jan.hide(); return; }
    jan.webContents.send('pcComando', a);
  }

  return { verificar, testar, acao, comando, copiarItem, janela: () => jan };
}

module.exports = { criarPriceCheck };
