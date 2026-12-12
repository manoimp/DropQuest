// Price check: com o jogo na frente, o jogador aponta o mouse num item e aperta o atalho (padrão Ctrl+D).
//   1. o DropQuest manda ao jogo UMA cópia avançada do item (Ctrl+Alt+C) e lê a área de transferência;
//      a cópia que já estava lá volta no fim (o jogador não perde o que tinha copiado);
//   2. src/item-texto.js lê o texto (jogo em inglês ou português);
//   3. src/precos.js acha o preço (servidor de preços do DropQuest ← poe.ninja);
//   4. uma janelinha abre ao lado do mouse com o preço. Fecha com Esc, clicando no jogo ou no ✕.
//   5. itens raros/mágicos/únicos: filtros (src/pc-filtros.js) e busca no trade oficial (src/trade.js); cada anúncio
//      tem o 👁 (item do vendedor ao lado) e, na compra instantânea com a conta conectada, o 🏠 (ir ao hideout).
// Uma tecla = uma ação no jogo (só a cópia). Nada de gancho de teclado/mouse: o atalho é o mesmo registro dos
// outros atalhos do app, que só vale com o jogo na frente.
'use strict';
const { BrowserWindow, clipboard, screen, shell } = require('electron');
const { escalaPerto } = require('./escala');
const path = require('path');
const { ler } = require('./item-texto');
const Filtros = require('./pc-filtros');

let teclas = null;
function carregarTeclas() {
  if (teclas !== null) return teclas;
  try {
    const koffi = require('koffi');
    const user32 = koffi.load('user32.dll');
    teclas = { keybd_event: user32.func('void __stdcall keybd_event(uint8 vk, uint8 scan, uint32 flags, uintptr_t extra)'), GetAsyncKeyState: user32.func('short __stdcall GetAsyncKeyState(int vk)') };
  } catch { teclas = false; }
  return teclas;
}
const VK = { CTRL: 0x11, ALT: 0x12, SHIFT: 0x10, C: 0x43, LWIN: 0x5B, RWIN: 0x5C }, SOLTA = 0x0002;
const esperar = ms => new Promise(r => setTimeout(r, ms));
// teclas que a pessoa ainda segura do atalho (ex.: o Shift de Ctrl+Shift+D, a tecla Windows): elas mudariam a cópia
async function esperarSoltar(k, ms = 250) {
  if (!k.GetAsyncKeyState) return;
  const fim = Date.now() + ms;
  while (Date.now() < fim && [VK.SHIFT, VK.LWIN, VK.RWIN].some(v => k.GetAsyncKeyState(v) & 0x8000)) await esperar(15);
}
async function copiaAvancada() {
  const k = carregarTeclas(); if (!k) return false;
  await esperarSoltar(k);
  const e = (vk, up) => k.keybd_event(vk, 0, up ? SOLTA : 0, 0);
  e(VK.SHIFT, true);                                 // Shift preso mudaria a cópia
  e(VK.CTRL); e(VK.ALT); e(VK.C); e(VK.C, true); e(VK.ALT, true); e(VK.CTRL, true);
  return true;
}
const ehItem = t => /^(Item Class|Classe d[oe] Item|Rarity|Raridade)\s*:/m.test(t || '');
// limpa a marcação do trade: "[ItemRarity|Rarity of Items]" → "Rarity of Items", "[Chaos]" → "Chaos"
const semMarcas = s => String(s == null ? '' : s).replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$2').replace(/\[([^\]]+)\]/g, '$1');

// o vendedor anuncia em qualquer moeda (Regal, Alquimia, Aumento, Espelho…), mas o "core" do servidor de preços só
// traz Exaltado, Divino e Caos: junta as moedas da categoria Currency (mesmo id curto do trade) para todo preço ter
// o ícone da orbe. O Espelho não entra no poe.ninja: arte do jogo no poe2db.
const MOEDAS_FIXAS = [{ id: 'mirror', nome: 'Mirror of Kalandra', icone: 'https://cdn.poe2db.tw/image/Art/2DItems/Currency/CurrencyDuplicate.webp' }];
function comTodasMoedas(d) {
  const core = { ...(d.core || {}) }, lista = [...(core.moedas || [])], tem = new Set(lista.map(m => m.id));
  const cur = ((d.categorias || {}).Currency || {}).itens || [];
  for (const m of [...cur, ...MOEDAS_FIXAS]) if (m && m.id && m.icone && !tem.has(m.id)) { tem.add(m.id); lista.push({ id: m.id, nome: m.nome, icone: m.icone }); }
  core.moedas = lista;
  return core;
}

function criarPriceCheck({ precos, cfg, preload, abrirEconomia, abrirConta, conta, pastaApp, trade, listaLigas, ligaInfo, definirLiga, aoChecar, aoLer, arqDado }) {
  // arquivo de dados: o do Banco de Dados do usuário (Ajustes → Atualizar Banco de Dados), se houver, senão o do app
  const dado = arqDado || (nome => path.join(pastaApp, 'data', nome));
  // aoChecar: avisa o app que a pessoa checou um item (Meu farm · loot checado hoje). Erro ali nunca quebra o Price Check.
  const avisar = ev => { try { if (aoChecar) aoChecar(ev); } catch {} };
  const log = m => process.stderr.write('[pc] ' + m + '\n');
  // preço do item para o loot do dia: em divine; abaixo de 1, em exaltado (mesma regra da janelinha); nunca arredonda para 0
  const precoLoot = (a, it, core) => {
    if (!a || !a.it || typeof a.it.v !== 'number') return null;
    const v = a.it.v * (it.pilha || 1), ex = core && core.taxas && core.taxas.exalted;
    if (v < 1 && ex) return { valor: +(v * ex).toPrecision(3), moeda: 'exalted' };
    return { valor: +v.toPrecision(3), moeda: 'divine' };
  };
  let ultimoTexto = '';
  let jan = null, ultimo = null, inversos = null, bases = null, moldes = null, mostradoEm = 0;
  let anuncios = {};   // id do anúncio → { token, liga, vendedor, personagem, stash, item, valor, moeda } (o token nunca vai para a janelinha)
  const Molde = require('./renderer/itens-pt-molde.js');
  // bases do Crafting (nome PT, classe e ícone) e moldes de tradução das linhas (EN → PT)
  // classes que o Crafting não tem (o jogo em inglês manda "Item Class: Waystones")
  const CLASSES_PT = { Waystones: 'Pedras-guia', Charms: 'Patuás', 'Stackable Currency': 'Moedas', 'Skill Gems': 'Gemas de habilidade', 'Support Gems': 'Gemas de suporte',
    'Life Flasks': 'Frascos de vida', 'Mana Flasks': 'Frascos de mana', Tablets: 'Tábuas', 'Precursor Tablets': 'Tábuas precursoras', Relics: 'Relíquias', 'Socketable': 'Encaixáveis', Omens: 'Presságios' };
  let classes = null, classesEn = null, gemasPt = null;
  function dadosBase(en) {
    if (!bases) {
      bases = {}; classes = { ...CLASSES_PT };
      try { for (const b of JSON.parse(require('fs').readFileSync(dado('craft.json'), 'utf8')).bases) { bases[b.nome.en] = { pt: b.nome.pt, classe: b.classe, icone: b.icone, req: b.req }; if (b.classe && b.classe.en) classes[b.classe.en] = b.classe.pt; } } catch {}
      classesEn = {}; for (const [en, pt] of Object.entries(classes)) if (pt) classesEn[pt.toLowerCase()] = en;
    }
    return bases[en] || null;
  }
  function emPt(linha) {
    if (!moldes) {
      const fs = require('fs');
      try { moldes = { ...(JSON.parse(fs.readFileSync(dado('itens-pt.json'), 'utf8')).moldes || {}) }; } catch { moldes = {}; }
      // linhas das Pedras-guia (Waystones) e das Tábuas: mesmo par EN/PT do planner de Waystones
      try { const W = JSON.parse(fs.readFileSync(path.join(pastaApp, 'data', 'waystones.json'), 'utf8')); for (const m of [...(W.mods || []), ...((W.tabuas && W.tabuas.mods) || [])]) (m.en || []).forEach((en, i) => { const x = m.pt && m.pt[i] && Molde.molde(en, m.pt[i]); if (x && !moldes[x.chave]) moldes[x.chave] = x.pt; }); } catch {}
    }
    return linha.split(' / ').map(l => Molde.traduzir(l, moldes)).join(' / ');
  }
  // o caminho contrário (jogo em português): "+80 de vida máxima" → "+80 to maximum life", para achar o afixo no trade
  // (o trade só entende o inglês). Mesmos moldes, ao contrário; os números trocam de lugar quando a frase muda de ordem.
  let inversosMod = null;
  function doPt(linha) {
    if (!inversosMod) {
      emPt('');   // carrega os moldes
      inversosMod = {};
      for (const [en, ptm] of Object.entries(moldes)) {
        const ordem = []; ptm.replace(/\{(\d+)\}/g, (_, i) => { ordem.push(+i); return ''; });
        const k = Molde.chave(ptm.replace(/\{\d+\}/g, '0'));
        if (!inversosMod[k]) inversosMod[k] = { en, ordem };
      }
    }
    const t = String(linha).replace(/\s+/g, ' ').trim(), x = inversosMod[Molde.chave(t)]; if (!x) return null;
    const nums = t.match(/\d+(?:[.,]\d+)?/g) || [], val = [];
    x.ordem.forEach((i, k) => { val[i] = nums[k]; });
    let j = 0; const en = x.en.replace(/#/g, () => { const v = val[j++]; return v != null ? String(v).replace(',', '.') : '#'; });
    return /#/.test(en) ? null : en;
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
    // clicou no jogo: fecha. Logo depois de abrir (0,9 s) o jogo às vezes pega o foco de volta sozinho (tela cheia):
    // aí a janelinha NÃO some (antes ela piscava e sumia: "apertei o atalho e não apareceu nada"), só pede o foco de novo
    jan.on('blur', () => {
      if (process.env.MIP_PRINT || !jan || jan.isDestroyed()) return;
      if (Date.now() - mostradoEm < 900) { setTimeout(() => { try { if (jan && !jan.isDestroyed() && jan.isVisible()) jan.focus(); } catch {} }, 60); return; }
      jan.hide();
    });
    return jan;
  }

  // nome do jogo em português → inglês (o poe.ninja só tem inglês)
  function emIngles(n) {
    if (!n) return n;
    if (!inversos) {
      inversos = {}; for (const [en, pt] of Object.entries(precos.nomes())) inversos[pt] = en;
      // bases do Crafting também (o poe.ninja não tem todas): "Escudo de Torre" → "Tower Shield"
      dadosBase(''); for (const [en, b] of Object.entries(bases || {})) if (b.pt && !inversos[b.pt]) inversos[b.pt] = en;
    }
    return inversos[n] || n;
  }
  // a lista de stats do trade vem da internet na 1ª vez: espera no máximo 4 s; se não deu, o item aparece mesmo assim
  // (sem os afixos clicáveis) e a lista continua baixando para a próxima vez
  async function comTempo(p, ms) { let t; try { return await Promise.race([p, new Promise((_, rej) => { t = setTimeout(() => rej(new Error('tempo')), ms); })]); } finally { clearTimeout(t); } }

  async function calcular(texto) {
    try { if (aoLer) aoLer(texto); } catch {}   // o idioma do jogo, visto no texto copiado
    const item = ler(texto);
    if (!item) return { erro: 'naoItem' };
    item.nomeEn = emIngles(item.nome); item.baseEn = emIngles(item.base);
    const liga = cfg().liga;
    let r = null;
    let ligas = []; try { ligas = (await comTempo(listaLigas(), 5000)).ligas; } catch {}
    const inf = ligaInfo(liga);
    try { r = await comTempo(precos.precoDe({ ...item, nome: item.nomeEn, base: item.baseEn }, inf ? inf.precoDe : liga), 9000); } catch (e) { return { item, erro: 'semPrecos', msg: String(e.message || e) }; }
    const d = r.dados;
    item.baseInfo = dadosBase(item.baseEn);
    item.classePt = (classes && classes[item.classe]) || '';
    item.classeEn = classes && classes[item.classe] ? item.classe : (classesEn && classesEn[String(item.classe).toLowerCase()]) || (item.baseInfo && item.baseInfo.classe && item.baseInfo.classe.en) || item.classe;
    if (item.raridade === 'Gem') {   // gema: nome em PT-BR do POE2WAY (traducoes-pt.json)
      if (!gemasPt) { try { gemasPt = JSON.parse(require('fs').readFileSync(path.join(pastaApp, 'data', 'traducoes-pt.json'), 'utf8')).gemas || {}; } catch { gemasPt = {}; } }
      if (gemasPt[item.nome] && gemasPt[item.nome] !== item.nome) item.nomePt = gemasPt[item.nome];
    }
    const way = /^Waystone \(Tier (\d+)\)$/i.exec(item.baseEn || '');   // Pedra-guia: em PT sempre "Pedra-guia", em inglês "Waystone"
    if (way && !item.baseInfo) item.baseInfo = { pt: 'Pedra-guia', en: 'Waystone', sufixo: ' · Tier ' + way[1], classe: { en: 'Waystones', pt: 'Pedras-guia' } };
    // cada afixo: texto em PT e o "stat" do trade (para poder marcar e buscar o preço)
    let semStats = false;
    try { await comTempo(trade.carregarStats(), 4000); } catch { semStats = true; }
    for (const m of item.mods) {
      m.pt = emPt(m.texto);
      if (m.tipo === 'runa' || m.tipo === 'encanto' || semStats) continue;   // runa/núcleo do soquete e encantamento: o trade não busca como afixo
      try {
        const partes = await Promise.all(m.texto.split(' / ').map(async l => (await trade.statDe(l, m.tipo)) || (doPt(l) ? await trade.statDe(doPt(l), m.tipo) : null)));
        if (partes.every(Boolean)) m.trade = partes;
      } catch { m.semTrade = true; }
    }
    // filtros do item (qualidade, DPS, defesas, tier...) já preenchidos com os valores dele
    const lidos = Filtros.lerFiltros(item);
    // a liga escolhida pelo jogador manda; se o poe.ninja não tem preço dela, o preço vem da primeira liga com preço
    const escolhida = liga || d.liga;
    const base = { item, liga: escolhida, ligaPreco: d.liga, ligas, semTrade: !!(inf && !inf.trade), semStats, gerado: d.gerado, core: comTodasMoedas(d), nomesPt: precos.nomes(), filtros: { lidos, escolha: Filtros.escolhaPadrao(item, lidos) } };
    if (!r.achado) return { ...base, achado: null };
    return { ...base, achado: { cat: r.achado.tipo, tipo: r.achado.c.tipo, it: r.achado.it }, outros: (r.outros || []).map(o => ({ cat: o.tipo, it: o.it })) };
  }

  let lado = null;   // painel do 👁 aberto: 'esq' (padrão) ou 'dir' (sem espaço à esquerda)
  const LARG = 460, LADO = 412;   // px de CSS: a janelinha e o painel do item do vendedor (400 + 12 de respiro)
  const largura = k => Math.round((LARG + (lado ? LADO : 0)) * k);
  function mostrar(dados) {
    const w = janela();
    const c = screen.getCursorScreenPoint(), a = screen.getDisplayNearestPoint(c).workArea, k = escalaPerto(c);
    lado = null;
    // monitor de outra escala (setBounds: o setSize era ignorado nesta janela transparente sem redimensionar)
    if (w.getSize()[0] !== largura(k)) { w.setBounds({ ...w.getBounds(), width: largura(k), height: Math.round(w.getSize()[1] * k / (w.webContents.getZoomFactor() || 1)) }); w.webContents.setZoomFactor(k); }
    const [lw, lh] = w.getSize();
    // ao lado do mouse, sem cobrir o item; vira para o outro lado na borda da tela
    let x = c.x + 28, y = c.y - 60;
    if (x + lw > a.x + a.width) x = c.x - lw - 28;
    x = Math.max(a.x, x);
    y = Math.max(a.y + 8, Math.min(y, a.y + a.height - lh - 8));
    w.setPosition(Math.round(x), Math.round(y));
    const enviar = () => { w.webContents.send('preco', { ...dados, idioma: cfg().idioma || 'pt', atalhos: cfg().atalhos || {}, conta: conta ? conta.estado() : { conectado: false } }); mostradoEm = Date.now(); w.showInactive(); w.focus(); };
    if (w.webContents.isLoading()) w.webContents.once('did-finish-load', enviar); else enviar();
    if (conta && !conta.estado().conferido) conta.conferir().catch(() => {});   // 1ª vez: confere a conta (a janelinha recebe pcConta se mudar)
  }

  // UMA cópia avançada do item embaixo do mouse (Ctrl+Alt+C) e UMA leitura da área de transferência; o que o jogador
  // tinha copiado volta no fim (texto ou imagem). Também usada pelo Comparar item. null = sem teclado; '' = não era item
  // espera: quanto tempo esperar o jogo responder (o jogo ocupado demora mais de meio segundo de vez em quando)
  async function copiarItem(espera = 700) {
    // a cópia vai para a janela com foco: se for uma janelinha nossa (Price check ou Comparar, abertas com foco), ela
    // some primeiro e o foco volta ao jogo; senão o Ctrl+Alt+C caía nela e dava "Nenhum item embaixo do mouse"
    const f = BrowserWindow.getFocusedWindow();
    if (f && !f.isDestroyed() && /(preco|comparar)\.html$/.test(f.webContents.getURL())) { f.hide(); await esperar(90); }
    const formatos = clipboard.availableFormats();
    const antes = clipboard.readText(), img = !antes && formatos.some(x => /^image\//.test(x)) ? clipboard.readImage() : null;
    clipboard.writeText('');
    if (!(await copiaAvancada())) { devolver(antes, img); return null; }
    let texto = '';
    const fim = Date.now() + espera;
    while (Date.now() < fim && !ehItem(texto)) { await esperar(25); texto = clipboard.readText(); }
    devolver(antes, img);                // devolve o que o jogador tinha copiado
    return ehItem(texto) ? texto : '';
  }
  function devolver(antes, img) { try { if (img && !img.isEmpty()) clipboard.writeImage(img); else clipboard.writeText(antes || ''); } catch {} }

  // atalho → janelinha. SEMPRE aparece algo: o item, ou uma mensagem clara. Se a cópia não veio, tenta mais uma vez
  // sozinho (com mais tempo) antes de desistir. Dois atalhos seguidos: vale o último (o anterior não sobrescreve).
  let vez = 0, ocupado = null;
  async function verificar() {
    const minha = ++vez;
    try {
      if (ocupado) await ocupado.catch(() => {});   // a cópia anterior ainda mexendo na área de transferência
      if (minha !== vez) return;
      let texto = await (ocupado = copiarItem(700));
      if (texto === '') { await esperar(120); texto = await (ocupado = copiarItem(1300)); }
      ocupado = null;
      if (minha !== vez) return;
      if (texto === null) { mostrar({ erro: 'semTeclado' }); return; }
      if (!texto) { mostrar({ erro: 'naoItem' }); return; }
      // o preço pode demorar (internet): a janelinha já abre com "Lendo o item…" e se completa quando chegar
      const lento = setTimeout(() => { if (minha === vez) mostrar({ carregando: true }); }, 350);
      let r;
      try { r = await calcular(texto); } catch (e) { r = { erro: 'falhou', msg: String((e && e.message) || e) }; }
      clearTimeout(lento);
      if (minha !== vez) return;
      ultimoTexto = texto; ultimo = r;
      mostrar(ultimo);
      if (ultimo && ultimo.item) { const it = ultimo.item, a = ultimo.achado; avisar({ tipo: 'item', nome: it.nome || it.base, raridade: it.raridade, preco: precoLoot(a, it, ultimo.core) }); }
    } catch (e) {
      ocupado = null;
      log('erro no atalho: ' + ((e && e.stack) || e));
      if (minha === vez) try { mostrar({ erro: 'falhou', msg: String((e && e.message) || e) }); } catch {}
    }
  }

  // testes e prévia: abre a janelinha com um texto de item pronto (sem mexer no jogo)
  async function testar(texto) { ultimoTexto = texto; try { ultimo = await calcular(texto); } catch (e) { ultimo = { erro: 'falhou', msg: String(e.message || e) }; } mostrar(ultimo); return ultimo; }

  // item de um anúncio do trade → cartão (mesmo desenho do nosso): nome, base, propriedades, implícito, prefixos e
  // sufixos com tier, soquetes/runas, corrompido. Linhas em PT quando o app tem a tradução.
  function cartaoTrade(it) {
    if (!it) return null;
    const lista = (arr, tipo) => (arr || []).map(m => {
      const txt = semMarcas(typeof m === 'string' ? m : m.description), mm = (m && m.mods && m.mods[0]) || {};
      const t = String(mm.tier || ''), ps = /^P/i.test(t) ? 'prefixo' : /^S/i.test(t) ? 'sufixo' : tipo;
      return { texto: txt, pt: emPt(txt), tipo: ps, tier: t ? +t.replace(/\D/g, '') || null : null, nomeMod: mm.name || '' };
    });
    const linhaProp = p => {
      const vals = (p.values || []).map(v => semMarcas(v[0]));
      let nome = semMarcas(p.name);
      if (p.displayMode === 3) { vals.forEach((v, i) => { nome = nome.replace('{' + i + '}', v); }); return { nome, valor: '' }; }
      return { nome, valor: vals.join(', '), aum: (p.values || []).some(v => v[1] === 1) };
    };
    const props = (it.properties || []).filter(p => (p.values || []).length || p.displayMode === 3).map(linhaProp);
    const req = (it.requirements || []).map(p => { const v = (p.values || []).map(x => x[0]).join(', '); const n = semMarcas(p.name); return /^level$/i.test(n) ? 'Level ' + v : v + ' ' + n; }).join(', ');
    const base = dadosBase(it.baseType) || null;
    const mods = [...lista(it.enchantMods, 'encanto'), ...lista(it.runeMods, 'runa'), ...lista(it.implicitMods, 'implicito'),
      ...lista(it.fracturedMods, 'unico').map(m => ({ ...m, fractured: true })), ...lista(it.explicitMods, 'unico'),
      ...lista(it.desecratedMods, 'unico').map(m => ({ ...m, desecrated: true })), ...lista(it.craftedMods, 'unico').map(m => ({ ...m, crafted: true }))];
    return {
      nome: it.name || '', base: it.typeLine || it.baseType || '', baseEn: it.baseType || '', basePt: base ? base.pt : '', raridade: it.rarity || '', ilvl: it.ilvl || null,
      corrompido: !!it.corrupted, icone: it.icon || '', props, req, mods,
      soquetes: (it.sockets || []).length, runas: (it.socketedItems || []).map(s => semMarcas(s.typeLine || s.baseType || '')).filter(Boolean), nota: it.note || ''
    };
  }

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
    // sem conta: o 🏠 leva para Ajustes → Conta do trade (só pelo clique da pessoa)
    if (tipo === 'abrirConta') { if (process.env.MIP_PRINT) { process.stderr.write('[pc-conta] abrir Ajustes → Conta do trade\n'); return true; } if (jan) jan.hide(); if (abrirConta) abrirConta(); return true; }
    if (tipo === 'altura' && jan && !jan.isDestroyed()) {   // a janela cresce com o resultado, sem sair da tela
      const [x, y] = jan.getPosition(), area = screen.getDisplayNearestPoint({ x, y }).workArea;
      const k = escalaPerto({ x, y }), h = Math.max(160 * k, Math.min(area.height - 16, Math.round(dado * k)));   // a altura vem em px da janelinha (× zoom)
      jan.webContents.setZoomFactor(k);
      jan.setBounds({ x, y: Math.max(area.y + 8, Math.min(y, area.y + area.height - h - 8)), width: largura(k), height: Math.round(h) });
      return true;
    }
    // 👁: o painel do item do vendedor abre à ESQUERDA (a janelinha cresce para a esquerda, sem sair da tela);
    // sem espaço à esquerda, abre à direita. Fechar devolve a janelinha ao lugar.
    if (tipo === 'lado' && jan && !jan.isDestroyed()) {
      const b = jan.getBounds(), area = screen.getDisplayNearestPoint({ x: b.x, y: b.y }).workArea, k = escalaPerto({ x: b.x, y: b.y }), extra = Math.round(LADO * k);
      if (dado && dado.aberto && !lado) {
        if (b.x - extra >= area.x) { lado = 'esq'; jan.setBounds({ ...b, x: b.x - extra, width: largura(k) }); }
        else if (b.x + b.width + extra <= area.x + area.width) { lado = 'dir'; jan.setBounds({ ...b, width: largura(k) }); }
        else { lado = 'esq'; jan.setBounds({ ...b, x: Math.max(area.x, area.x + area.width - largura(k)), width: largura(k) }); }
      } else if (dado && !dado.aberto && lado) {
        const era = lado; lado = null;
        jan.setBounds({ ...b, x: era === 'esq' ? b.x + extra : b.x, width: largura(k) });
      }
      return { lado };
    }
    if (tipo === 'buscar' && ultimo && ultimo.item) {
      const it = ultimo.item, escolha = (dado && dado.escolha) || (ultimo.filtros && ultimo.filtros.escolha) || {};
      const corpo = Filtros.montarConsulta(it, escolha, (dado && dado.stats) || []);
      const liga = ultimo.liga || cfg().liga;
      let conectado = false;
      if (process.env.MIP_PRINT) process.stderr.write('[pc-consulta] ' + JSON.stringify(corpo) + '\n');
      const st = !conta ? Promise.resolve({ conectado: false }) : conta.estado().conferido ? Promise.resolve(conta.estado()) : conta.conferir().catch(() => conta.estado());
      return st.then(s => { conectado = !!s.conectado; return trade.buscar({ liga, corpo, sessao: conectado ? conta.sessao() : null }); })
        .then(r => {
          const p0 = r && r.precos && r.precos[0]; if (p0) avisar({ tipo: 'preco', preco: { valor: p0.valor, moeda: p0.moeda } });
          anuncios = {};
          const precosJan = (r.precos || []).map(p => {
            // teste das telas: anúncio instantâneo ganha um token de mentira (a viagem em MIP_PRINT só vai para o log)
            if (!p.token && p.instantanea && process.env.MIP_PRINT && process.env.MIP_CONTA_TESTE) p.token = 'teste';
            anuncios[p.id] = { token: p.token, liga, vendedor: p.vendedor, personagem: p.personagem, stash: p.stash, item: p.item, valor: p.valor, moeda: p.moeda };
            const { token, item, ...resto } = p;
            return { ...resto, podeIr: !!token, cartao: cartaoTrade(item) };
          });
          return { ok: true, total: r.total, link: r.link, precos: precosJan, conectado, core: ultimo.core };
        })
        .catch(e => ({ ok: false, espera: e.espera || 0, tempo: !!e.tempo, msg: String(e.message || e) }));
    }
    // 🏠: pede a viagem ao hideout do vendedor (anúncio de compra instantânea, conta conectada)
    if (tipo === 'hideout') {
      const a = anuncios[dado && dado.id];
      if (!a) return Promise.resolve({ ok: false, msg: 'anuncio' });
      if (!conta || !conta.estado().conectado) return Promise.resolve({ ok: false, semConta: true });
      const info = { vendedor: a.personagem || a.vendedor, conta: a.vendedor, stash: a.stash, valor: a.valor, moeda: a.moeda };
      if (!a.token) return Promise.resolve({ ok: false, semToken: true, ...info });
      if (trade.tokenVencido(a.token)) return Promise.resolve({ ok: false, vencido: true, ...info });
      // modo de teste: NÃO viaja; só anota o que seria enviado (sem o token)
      if (process.env.MIP_PRINT) { process.stderr.write('[pc-hideout] POST /api/trade2/whisper ' + JSON.stringify({ token: '(token do anúncio ' + dado.id.slice(0, 8) + '…)', continue: !!dado.continuar || undefined, liga: a.liga, vendedor: info.vendedor }) + '\n'); return Promise.resolve({ ok: true, teste: true, ...info }); }
      return trade.irHideout({ token: a.token, continuar: !!dado.continuar, sessao: conta.sessao() })
        .then(r => ({ ...r, ...info }))
        .catch(e => ({ ok: false, espera: e.espera || 0, msg: String(e.message || e), ...info }));
    }
    return false;
  }

  // comando vindo do controle (Buscar preço, Abrir no trade, Economia, Fechar): só com a janelinha aberta
  function comando(a) {
    if (!jan || jan.isDestroyed() || !jan.isVisible()) return;
    if (a === 'pcFechar') { jan.hide(); return; }
    jan.webContents.send('pcComando', a);
  }
  // a conta do trade mudou (entrou/saiu nos Ajustes): a janelinha aberta atualiza o 🏠
  function contaMudou(st) { try { if (jan && !jan.isDestroyed()) jan.webContents.send('pcConta', st); } catch {} }

  return { verificar, testar, acao, comando, copiarItem, contaMudou, janela: () => jan, _cartaoTrade: cartaoTrade };
}

module.exports = { criarPriceCheck, semMarcas };
