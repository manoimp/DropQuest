// Comparar item: com o jogo na frente, o jogador aponta o mouse num item e aperta o atalho (padrão Ctrl+Shift+D).
//   1. o DropQuest manda ao jogo UMA cópia avançada do item (Ctrl+Alt+C), a mesma do Price check, e lê a área de
//      transferência uma vez (a cópia que já estava lá volta no fim). Uma tecla = uma ação no jogo.
//   2. o texto vira o formato do Path of Building, em inglês (jogo em português: as linhas voltam para o inglês pelos
//      mesmos moldes da tradução do app);
//   3. o motor do PoB do Drop Builder troca o item no slot SÓ NA CONTA (a build não muda) e devolve os números antes
//      e depois, como a janela do item do PoB;
//   4. uma janelinha abre ao lado do mouse com o que melhora (▲ verde) e o que piora (▼ vermelho).
// Nada dispara sozinho: só o atalho apertado pelo jogador. O app não lê a tela nem a memória do jogo.
'use strict';
const path = require('path');
const { ler } = require('./item-texto');
const Molde = require('./renderer/itens-pt-molde.js');

// ---------- texto do jogo → formato do PoB (puro: testado em scripts/check.js) ----------
// ctx: { moldes: { chaveEN: moldePT }, bases: { baseEN: basePT }, nomesEn: { nomePT: nomeEN } }
function criarConversor(ctx) {
  const moldes = ctx.moldes || {}, bases = ctx.bases || {}, nomesEn = ctx.nomesEn || {};
  // molde PT → { chave EN, ordem dos números }: a linha em português volta para o inglês com os mesmos números
  const inverso = new Map(), basesEn = new Map();
  for (const [en, pt] of Object.entries(moldes)) {
    const ordem = []; String(pt).replace(/\{(\d+)\}/g, (m, i) => { ordem.push(+i); return m; });
    const k = Molde.chave(String(pt).replace(/\{\d+\}/g, '0'));
    if (!inverso.has(k)) inverso.set(k, { en, ordem });
  }
  for (const [en, pt] of Object.entries(bases)) { basesEn.set(String(pt).toLowerCase(), en); basesEn.set(String(en).toLowerCase(), en); }
  const NUM = /\(\s*[+-]?\d+(?:[.,]\d+)?\s*[–-]\s*[+-]?\d+(?:[.,]\d+)?\s*\)|\d+(?:[.,]\d+)?/g;
  function linhaEn(l) {
    if (moldes[Molde.chave(l)]) return l;                       // já está em inglês
    const x = inverso.get(Molde.chave(l)); if (!x) return l;    // sem molde: vai como veio (o PoB ignora o que não entende)
    const nums = l.match(NUM) || [], en = [];
    x.ordem.forEach((i, k) => { en[i] = nums[k]; });
    let n = 0; return x.en.replace(/#/g, () => (en[n++] != null ? en[n - 1] : '0'));
  }
  // base: a do item normal/raro/único; no mágico, a base está dentro do nome ("Anel Desmontado do Lince")
  function baseEn(item) {
    const b = String(item.base || '').toLowerCase();
    if (basesEn.has(b)) return basesEn.get(b);
    let melhor = '';
    for (const [k, en] of basesEn) if (b.includes(k) && k.length > melhor.length) melhor = en;
    return melhor || item.base;
  }
  return function paraPoB(texto) {
    const item = ler(texto); if (!item) return null;
    const rar = { Unique: 'UNIQUE', Rare: 'RARE', Magic: 'MAGIC', Normal: 'NORMAL' }[item.raridade];
    if (!rar) return { erro: 'naoEquipavel', item };
    const base = baseEn(item), L = ['Rarity: ' + rar];
    if (rar === 'UNIQUE') L.push(nomesEn[item.nome] || item.nome, base);
    else if (rar === 'RARE') L.push(item.nome || 'Item', base);
    else L.push(base);
    const q = item.props.find(p => /^(Quality|Qualidade)/i.test(p.nome)); if (q) L.push('Quality: ' + (parseInt(String(q.valor).replace(/[^\d-]/g, ''), 10) || 0));
    if (item.nivelItem) L.push('Item Level: ' + item.nivelItem);
    const imp = item.mods.filter(m => m.tipo === 'implicito'), exp = item.mods.filter(m => m.tipo !== 'implicito');
    L.push('Implicits: ' + imp.reduce((s, m) => s + m.texto.split(' / ').length, 0));
    for (const m of [...imp, ...exp]) for (const l of m.texto.split(' / ')) L.push(linhaEn(l));
    if (item.corrompido) L.push('Corrupted');
    return { texto: L.join('\n'), item, avancado: item.avancado };
  };
}

// ---------- a janelinha e o atalho (Electron) ----------
function criarComparador({ builder, cfg, preload, copiar, dados, buildAtiva, aoLer }) {
  const { BrowserWindow, screen } = require('electron');
  const { escalaPerto } = require('./escala');
  let jan = null, conv = null, ctx = null;
  const conversor = () => conv || (conv = criarConversor(ctx = dados()));
  function janela() {
    if (jan && !jan.isDestroyed()) return jan;
    jan = new BrowserWindow({
      width: 440, height: 560, show: false, frame: false, transparent: true, resizable: false, skipTaskbar: true, alwaysOnTop: true,
      backgroundColor: '#00000000', hasShadow: false,
      webPreferences: { preload, contextIsolation: true, nodeIntegration: false, sandbox: true }
    });
    jan.setAlwaysOnTop(true, 'screen-saver');
    jan.loadFile(path.join(__dirname, 'renderer', 'comparar.html'));
    jan.webContents.on('did-finish-load', () => jan.webContents.setZoomFactor(escalaPerto(screen.getCursorScreenPoint())));   // 2K/4K: cresce com a tela
    jan.on('blur', () => { if (!process.env.MIP_PRINT && jan && !jan.isDestroyed()) jan.hide(); });   // clicou no jogo: fecha
    return jan;
  }
  function mostrar(d) {
    const w = janela();
    const c = screen.getCursorScreenPoint(), a = screen.getDisplayNearestPoint(c).workArea, k = escalaPerto(c);
    if (w.getSize()[0] !== Math.round(440 * k)) { w.setBounds({ ...w.getBounds(), width: Math.round(440 * k), height: Math.round(w.getSize()[1] * k / (w.webContents.getZoomFactor() || 1)) }); w.webContents.setZoomFactor(k); }   // monitor de outra escala
    const [lw, lh] = w.getSize();
    let x = c.x + 28, y = c.y - 60;
    if (x + lw > a.x + a.width) x = c.x - lw - 28;
    y = Math.max(a.y + 8, Math.min(y, a.y + a.height - lh - 8));
    w.setPosition(Math.round(x), Math.round(y));
    const enviar = () => { w.webContents.send('comparar', { ...d, idioma: cfg().idioma || 'pt' }); w.showInactive(); w.focus(); };
    if (w.webContents.isLoading()) w.webContents.once('did-finish-load', enviar); else enviar();
  }
  // a build do Drop Builder: a que está aberta no motor; se o motor estiver vazio, abre a build ativa salva
  async function garantirBuild() {
    let r = await builder.acao('atual');
    if (r && r.itens && Object.keys(r.itens).length) return r;
    const b = buildAtiva(); if (!b || !b.codigo) return null;
    r = await builder.calcular({ codigo: b.codigo });
    return r && r.itens && Object.keys(r.itens).length ? r : null;
  }
  async function calcular(texto) {
    try { if (aoLer) aoLer(texto); } catch {}   // o idioma do jogo, visto no texto copiado
    const conv = conversor()(texto);
    if (!conv) return { erro: 'naoItem' };
    const bpt = ctx && ctx.bases && ctx.bases[conv.item.base]; if (bpt && bpt !== conv.item.base) conv.item.basePt = bpt;   // base em PT-BR (jogo em inglês)
    if (conv.erro) return { erro: conv.erro, item: conv.item };
    let atual; try { atual = await garantirBuild(); } catch (e) { return { erro: 'semMotor', msg: String(e.message || e), item: conv.item }; }
    if (!atual) return { erro: 'semBuild', item: conv.item };
    let r; try { r = await builder.acao('comparar', { texto: conv.texto }); } catch (e) { return { erro: 'naoReconhecido', msg: String(e.message || e), item: conv.item }; }
    const b = buildAtiva();
    return { ...r, lido: conv.item, build: { nome: (b && b.nome) || '', habilidade: atual.habilidade || '', classe: atual.ascendencia || atual.classe || '' } };
  }
  // PRIMEIRO copia, DEPOIS abre a janelinha (como o Price check). Antes ela abria o "Comparando…" com foco ANTES da
  // cópia: o Ctrl+Alt+C ia para a própria janelinha, não para o jogo, e sempre dava "Nenhum item embaixo do mouse".
  // Se ela ficou aberta com foco de uma comparação anterior, some antes da cópia para o foco voltar ao jogo.
  async function verificar() {
    if (jan && !jan.isDestroyed() && jan.isVisible()) { jan.hide(); await new Promise(r => setTimeout(r, 60)); }
    const texto = await copiar();
    if (texto === null) { mostrar({ erro: 'semTeclado' }); return; }
    if (!texto) { mostrar({ erro: 'naoItem' }); return; }
    mostrar({ carregando: true });
    mostrar(await calcular(texto));
  }
  // testes e prévia: abre a janelinha com um texto de item pronto (sem mexer no jogo)
  async function testar(texto) { const r = await calcular(texto); mostrar(r); return r; }
  function acao(tipo, dado) {
    if (tipo === 'fechar') { if (jan && !jan.isDestroyed()) jan.hide(); return true; }
    if (tipo === 'altura' && jan && !jan.isDestroyed()) {
      const [x, y] = jan.getPosition(), area = screen.getDisplayNearestPoint({ x, y }).workArea;
      const k = escalaPerto({ x, y }), h = Math.round(Math.max(160 * k, Math.min(Math.round((+dado || 0) * k), area.height - 16)));   // altura em px da janelinha (× zoom)
      jan.webContents.setZoomFactor(k);
      // setBounds (como o Price check): o setSize numa janela transparente sem redimensionar era ignorado no Windows
      jan.setBounds({ x, y: Math.max(area.y + 8, Math.min(y, area.y + area.height - h - 8)), width: Math.round(440 * k), height: h });
      return true;
    }
    return false;
  }
  return { verificar, testar, acao, janela: () => jan };
}

module.exports = { criarConversor, criarComparador };
