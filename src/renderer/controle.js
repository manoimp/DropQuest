// Leitor do controle. Roda dentro do HUD (que manda os comandos) e do painel (guia, mapeamento e teste).
// Só LÊ os botões: nada é enviado ao jogo. Vale cabo, sem fio (receptor) ou Bluetooth: o Windows entrega igual.
//
// Mesmo modelo da Steam, em duas camadas:
//  1) LAYOUT do controle ("Definir layout" da Steam): qual entrada crua é qual botão físico.
//     Controle padrão do Windows (Xbox, DualSense, Switch Pro...) já vem certo. Controle fora do padrão
//     (8BitDo DirectInput, genéricos) é identificado no Mapeamento automático, apertando cada botão que acende.
//  2) COMANDOS ("Configuração do controle" da Steam): cada botão físico recebe uma ação do DropQuest.
// Botões físicos ("slots") seguem a posição do mapeamento padrão: 0 baixo, 1 direita, 2 esquerda, 3 cima,
// 4 LB, 5 RB, 6 LT, 7 RT, 8 View/Create/−, 9 Menu/Options/+, 10 LS, 11 RS, 12-15 direcional ↑↓←→, 16 guia.
const PAPEL = document.body.dataset.papel || 'hud';
// padrão (sempre segurando o botão modificador): app no direcional, ombros e Y/△; Price check em X/□ (abrir), A/✕ (buscar),
// B/○ (fechar), Menu/Options (trade) e RT/R2 (Economia), que estavam livres; Comparar item em LT/L2
// (o ↑ ficou livre: era a árvore da build por cima do jogo, que saiu na 1.3.2)
const BOTOES_PADRAO = { 8: 'mod', 15: 'avancar', 14: 'voltar', 13: 'hud', 4: 'posAnterior', 5: 'posProxima', 3: 'modo', 2: 'precoItem', 6: 'compararItem', 0: 'pcBuscar', 1: 'pcFechar', 9: 'pcTrade', 7: 'pcEconomia' };
const MAPA_PADRAO = { mod: 'b8', avancar: 'b15', voltar: 'b14', hud: 'b13', posAnterior: 'b4', posProxima: 'b5', modo: 'b3', precoItem: 'b2', compararItem: 'b6', pcBuscar: 'b0', pcFechar: 'b1', pcTrade: 'b9', pcEconomia: 'b7' };
const LIMIAR = 0.6;                   // quanto o eixo precisa andar para contar
let antes = new Set(), ultimoEnvio = '', ativo = true, zero = [], escolhido = '', ultimoUsado = '', cfgC = {};

function tipoDe(id) {
  const s = String(id || '').toLowerCase();
  // a ordem importa: "Xbox Wireless Controller" também tem "wireless controller", e 8BitDo no modo X usa o código da Microsoft
  if (/8bitdo|2dc8/.test(s)) return '8bitdo';
  if (/xbox|xinput|045e/.test(s)) return 'xbox';
  if (/dualsense|dualshock|054c|playstation|wireless controller/.test(s)) return 'ps5';
  if (/nintendo|057e|pro controller|switch/.test(s)) return 'switch';
  return 'generico';
}

// Controles fora do padrão: o direcional pode vir num eixo só ("hat"), que parado fica fora de -1..1
// (ex.: 1,28) e muda de valor por direção; gatilhos podem descansar em -1. O repouso de cada controle é
// medido quando ele aparece (e de novo no botão de atualizar), e o eixo-hat vira uma entrada por direção.
let repouso = {}, ehHat = {};
function entradasDe(gp) {
  const e = new Set();
  gp.buttons.forEach((b, i) => { if (b.pressed || b.value > 0.5) e.add('b' + i); });
  const r = repouso[gp.id] || (repouso[gp.id] = gp.axes.map(v => (Math.abs(v) <= 1 ? v : 0)));
  const hat = ehHat[gp.id] || (ehHat[gp.id] = {});
  gp.axes.forEach((v, i) => {
    if (Math.abs(v) > 1.05) { hat[i] = true; return; }              // direcional (hat) parado
    if (hat[i]) { e.add('a' + i + '=' + (Math.round(v * 7) / 7).toFixed(2)); return; }   // direcional (hat) apertado
    const x = v - (zero[i] !== undefined ? zero[i] : r[i] || 0);
    if (x > LIMIAR) e.add('a' + i + '+'); else if (x < -LIMIAR) e.add('a' + i + '-');
  });
  return e;
}

// entrada crua → botão físico (slot), pelo layout do controle
function layoutDe(id, padrao) {
  const ls = cfgC.layouts || {};
  return ls[id] || ls['*'] || null;
}
function slotDe(ent, lay, padrao) {
  if (lay && lay[ent] != null) return +lay[ent];
  const m = /^b(\d+)$/.exec(ent);
  return m && (padrao || !lay) ? +m[1] : null;
}
function slotsDe(entradas, id, padrao) {
  const lay = layoutDe(id, padrao), s = new Set();
  for (const e of entradas) { const k = slotDe(e, lay, padrao); if (k != null) s.add(k); }
  return s;
}
window.botoesCfg = c => ({ ...BOTOES_PADRAO, ...((c || cfgC).botoes || {}) });   // slot → ação

// ---------- PlayStation (DualSense e DualShock 4) lido direto, sem depender do leitor padrão ----------
// Por cabo o Windows entrega o controle num formato que o leitor padrão entende; por Bluetooth (e quando a Steam
// liga o modo dela) o formato muda e o leitor padrão não lê. Aqui o app lê os dados do próprio controle (HID),
// nos três formatos: cabo, Bluetooth simples e o modo completo que a Steam ativa. Só LÊ; nada é enviado ao controle.
const SONY = 0x054c, MODELOS = { 0x0ce6: 'DualSense', 0x0df2: 'DualSense Edge', 0x05c4: 'DualShock 4', 0x09cc: 'DualShock 4' };
const hidPads = new Map();
function lerRelatorio(pad, pid, id, d) {
  const n = d.byteLength, ds4 = pid === 0x05c4 || pid === 0x09cc;
  let o;                                                    // [eixo LX, botões 0, botões 1, botões 2, L2, R2]
  if (id === 0x01 && !ds4 && n >= 60) o = [0, 7, 8, 9, 4, 5];       // DualSense por cabo
  else if (id === 0x01 && n >= 9) o = [0, 4, 5, 6, 7, 8];           // DualShock 4 por cabo / Bluetooth simples
  else if (id === 0x31 && !ds4 && n >= 11) o = [1, 8, 9, 10, 5, 6]; // DualSense Bluetooth completo (modo da Steam)
  else if (id === 0x11 && ds4 && n >= 11) o = [2, 6, 7, 8, 9, 10];  // DualShock 4 Bluetooth completo
  else return;
  const u = i => d.getUint8(i), B = (i, v) => { pad.buttons[i] = { pressed: !!v, value: v ? 1 : 0, touched: !!v }; };
  for (let k = 0; k < 4; k++) pad.axes[k] = (u(o[0] + k) - 128) / 128;
  const b0 = u(o[1]), b1 = u(o[2]), b2 = u(o[3]), hat = b0 & 15;
  B(0, b0 & 0x20); B(1, b0 & 0x40); B(2, b0 & 0x10); B(3, b0 & 0x80);
  B(4, b1 & 1); B(5, b1 & 2); B(8, b1 & 0x10); B(9, b1 & 0x20); B(10, b1 & 0x40); B(11, b1 & 0x80);
  const l2 = u(o[4]) / 255, r2 = u(o[5]) / 255;
  pad.buttons[6] = { pressed: l2 > 0.5 || !!(b1 & 4), value: l2, touched: l2 > 0 }; pad.buttons[7] = { pressed: r2 > 0.5 || !!(b1 & 8), value: r2, touched: r2 > 0 };
  B(12, hat === 7 || hat === 0 || hat === 1); B(15, hat >= 1 && hat <= 3); B(13, hat >= 3 && hat <= 5); B(14, hat >= 5 && hat <= 7);
  B(16, b2 & 1); B(17, b2 & 2);
  pad.timestamp = performance.now();
}
window.__lerRelatorioPS = lerRelatorio;   // usado nos testes
// ---------- leitura direta genérica (qualquer controle: Xbox por Bluetooth, Switch Pro, 8BitDo, genéricos) ----------
// Lê os dados do controle pela descrição que ele mesmo informa ao Windows (botões, eixos e direcional).
// Os botões saem na ordem do controle; o Mapeamento automático (Ajustes → Controle) diz qual é qual.
function montarLeitor(dev) {
  const porId = {};
  for (const col of dev.collections || []) for (const rep of col.inputReports || []) {
    let bit = 0; const campos = [];
    for (const it of rep.items || []) {
      const n = it.reportCount || 0, tam = it.reportSize || 0;
      if (!it.isConstant) {
        const usos = it.isRange ? Array.from({ length: n }, (_, k) => it.usageMinimum + k) : it.usages || [];
        for (let k = 0; k < n; k++) campos.push({ bit: bit + k * tam, tam, uso: usos[Math.min(k, usos.length - 1)] >>> 0, min: it.logicalMinimum, max: it.logicalMaximum, comSinal: it.logicalMinimum < 0 });
      }
      bit += n * tam;
    }
    porId[rep.reportId || 0] = campos;
  }
  return porId;
}
function bits(d, ini, tam, comSinal) {
  let v = 0;
  for (let k = 0; k < tam; k++) { const b = ini + k, byte = b >> 3; if (byte < d.byteLength && (d.getUint8(byte) >> (b & 7)) & 1) v |= 1 << k; }
  if (comSinal && tam < 32 && v & (1 << (tam - 1))) v -= 1 << tam;
  return v;
}
function lerGenerico(pad, leitor, id, d) {
  const campos = leitor[id]; if (!campos) return;
  let eixo = 0;
  for (const c of campos) {
    const pag = c.uso >>> 16, u = c.uso & 0xffff, v = bits(d, c.bit, c.tam, c.comSinal);
    if (pag === 9 && c.tam === 1) { const i = u - 1; if (i >= 0 && i < 64) { while (pad.buttons.length <= i) pad.buttons.push({ pressed: false, value: 0 }); pad.buttons[i] = { pressed: !!v, value: v ? 1 : 0 }; } }
    else if (pag === 1 && u === 0x39) {                       // direcional (hat): vira 4 botões no fim (↑ → ↓ ←)
      const dir = v - c.min, ok = v >= c.min && v <= c.max, base = 60;
      while (pad.buttons.length < base + 4) pad.buttons.push({ pressed: false, value: 0 });
      const passos = c.max - c.min + 1, ang = ok ? dir * 8 / passos : -1;
      const on = [ok && (ang >= 7 || ang <= 1), ok && ang >= 1 && ang <= 3, ok && ang >= 3 && ang <= 5, ok && ang >= 5 && ang <= 7];
      on.forEach((x, k) => { pad.buttons[base + k] = { pressed: x, value: x ? 1 : 0 }; });
    }
    else if ((pag === 1 && u >= 0x30 && u <= 0x37) || (pag === 2 && (u === 0xc4 || u === 0xc5))) {
      pad.axes[eixo++] = c.max > c.min ? ((v - c.min) / (c.max - c.min)) * 2 - 1 : 0;
    }
  }
}

async function ligarHid(dev) {
  if ([...hidPads.keys()].some(d => d === dev)) return;
  if (!(dev.collections || []).some(c => c.usagePage === 1 && (c.usage === 5 || c.usage === 4 || c.usage === 8))) return;
  try { if (!dev.opened) await dev.open(); } catch (e) { return; }
  const sony = dev.vendorId === SONY && MODELOS[dev.productId];
  const vp = 'Vendor: ' + dev.vendorId.toString(16).padStart(4, '0') + ' Product: ' + dev.productId.toString(16).padStart(4, '0');
  const nome = sony ? MODELOS[dev.productId] : (dev.productName || 'Controle');
  const pad = { id: `${nome} (leitura direta · ${vp})`, chave: vp.toLowerCase(), index: 90 + hidPads.size, connected: true, mapping: sony ? 'standard' : '',
    timestamp: 0, hid: true, sony: !!sony, mudou: 0, buttons: Array.from({ length: sony ? 18 : 0 }, () => ({ pressed: false, value: 0, touched: false })), axes: [0, 0, 0, 0] };
  const leitor = sony ? null : montarLeitor(dev);
  let ultimo = '';
  hidPads.set(dev, pad);
  dev.addEventListener('inputreport', e => {
    const assinatura = Array.from(new Uint8Array(e.data.buffer, e.data.byteOffset, Math.min(e.data.byteLength, 16))).join(',');
    if (assinatura !== ultimo) { ultimo = assinatura; pad.mudou = performance.now(); }
    if (sony) lerRelatorio(pad, dev.productId, e.reportId, e.data); else lerGenerico(pad, leitor, e.reportId, e.data);
  });
  ultimoEnvio = ''; ler();
}
window.__lerGenerico = (descricao, id, bytes) => { const pad = { buttons: [], axes: [] }; lerGenerico(pad, montarLeitor({ collections: descricao }), id, new DataView(new Uint8Array(bytes).buffer)); return pad; };
if (navigator.hid) {
  navigator.hid.getDevices().then(ds => ds.forEach(ligarHid)).catch(() => {});
  navigator.hid.addEventListener('connect', e => ligarHid(e.device));
  navigator.hid.addEventListener('disconnect', e => { if (hidPads.delete(e.device)) { ultimoEnvio = ''; ler(); } });
}
window.atualizarHid = () => navigator.hid && navigator.hid.getDevices().then(ds => ds.forEach(ligarHid)).catch(() => {});

// Os controles: o leitor padrão do Windows e a leitura direta. O mesmo controle não aparece duas vezes:
// PlayStation usa sempre a leitura direta; os outros usam o leitor padrão e passam para a leitura direta quando o
// leitor padrão não vê o controle ou fica sem receber os botões dele (comum por Bluetooth).
const mudancaPadrao = {};
function lerPads() {
  const agora = performance.now();
  const padrao = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected);
  for (const p of padrao) {
    const assin = p.buttons.map(b => b.pressed ? 1 : 0).join('') + p.axes.map(a => a.toFixed(2)).join(',');
    const m = mudancaPadrao[p.id] || (mudancaPadrao[p.id] = { assin, quando: 0 });
    if (m.assin !== assin) { m.assin = assin; m.quando = agora; }
  }
  const vpDe = id => ((/Vendor: (\w{4}) Product: (\w{4})/i.exec(id) || []).slice(1).join(':')).toLowerCase();
  const usar = [], tapados = new Set();
  for (const h of hidPads.values()) {
    const k = h.chave.replace('vendor: ', '').replace(' product: ', ':');
    const gemeo = padrao.find(p => vpDe(p.id) === k);
    // leitor padrão "mudo": o controle mexeu na leitura direta e o padrão não viu nada nos últimos 1,5 s
    const mudo = gemeo && h.mudou && agora - h.mudou < 1500 && agora - ((mudancaPadrao[gemeo.id] || {}).quando || 0) > 1500;
    if (h.sony || !gemeo || mudo || h.preferido) { usar.push(h); if (gemeo) tapados.add(gemeo); if (mudo) h.preferido = true; }
  }
  return [...padrao.filter(p => !tapados.has(p)), ...usar];
}
function ler() {
  if (!ativo) return;
  // Com mais de um controle ligado, usa o escolhido nos Ajustes ou, sem escolha, o último que teve um botão apertado.
  const pads = lerPads();
  if (!pads.length) { enviarEstado(null); antes = new Set(); return; }
  for (const p of pads) if (entradasDe(p).size) { ultimoUsado = p.id; break; }
  const gp = pads.find(p => p.id === escolhido) || pads.find(p => p.id === ultimoUsado) || pads[0];
  const padrao = gp.mapping === 'standard';
  const cruas = entradasDe(gp), agora = slotsDe(cruas, gp.id, padrao);
  // atalho: segura o botão do modificador e aperta o botão da ação
  if (PAPEL === 'hud') {
    const bt = window.botoesCfg(), mod = Object.keys(bt).filter(k => bt[k] === 'mod').map(Number);
    if (mod.some(m => agora.has(m))) {
      for (const s of agora) if (!antes.has(s) && bt[s] && bt[s] !== 'mod') window.imp.controleAcao(bt[s]);
    }
  }
  antes = agora;
  enviarEstado({ lista: pads.map(p => ({ id: p.id, tipo: tipoDe(p.id), padrao: p.mapping === 'standard', direto: !!p.hid })), id: gp.id, tipo: tipoDe(gp.id), padrao,
    temLayout: !!(cfgC.layouts || {})[gp.id], entradas: [...cruas], slots: [...agora], eixos: gp.axes.map(v => Math.round(v * 100) / 100) });
}
function enviarEstado(e) {
  if (PAPEL === 'painel' && !document.hasFocus()) return;
  const k = JSON.stringify(e && { ...e, eixos: undefined });
  if (k !== ultimoEnvio) { ultimoEnvio = k; window.imp.controleEstado(e); }
}
// botão de atualizar (↻) nos Ajustes: mede o repouso de novo, esquece o "último usado" e procura os controles outra vez
function atualizarControles() { repouso = {}; ehHat = {}; ultimoUsado = ''; antes = new Set(); ultimoEnvio = ''; window.atualizarHid && window.atualizarHid(); ler(); }
window.atualizarControles = atualizarControles;
window.imp.aoMudar(e => {
  const c = e.cfg.controle || {};
  if ((c.refresh || 0) !== (cfgC.refresh || 0) && cfgC.refresh !== undefined) atualizarControles();
  cfgC = c;
  ativo = c.ativo !== false;
  zero = c.zero || [];
  escolhido = c.padId || '';
});
window.MAPA_PADRAO = MAPA_PADRAO; window.BOTOES_PADRAO = BOTOES_PADRAO;
window.addEventListener('gamepadconnected', () => { ultimoEnvio = ''; ler(); });
window.addEventListener('gamepaddisconnected', () => { ultimoEnvio = ''; ler(); });
setInterval(ler, 40);
