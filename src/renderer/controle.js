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
const BOTOES_PADRAO = { 8: 'mod', 15: 'avancar', 14: 'voltar', 12: 'mapa', 13: 'hud', 4: 'posAnterior', 5: 'posProxima', 3: 'modo' };
const MAPA_PADRAO = { mod: 'b8', avancar: 'b15', voltar: 'b14', mapa: 'b12', hud: 'b13', posAnterior: 'b4', posProxima: 'b5', modo: 'b3' };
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

function lerPads() { return [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected); }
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
  enviarEstado({ lista: pads.map(p => ({ id: p.id, tipo: tipoDe(p.id), padrao: p.mapping === 'standard' })), id: gp.id, tipo: tipoDe(gp.id), padrao,
    temLayout: !!(cfgC.layouts || {})[gp.id], entradas: [...cruas], slots: [...agora], eixos: gp.axes.map(v => Math.round(v * 100) / 100) });
}
function enviarEstado(e) {
  if (PAPEL === 'painel' && !document.hasFocus()) return;
  const k = JSON.stringify(e && { ...e, eixos: undefined });
  if (k !== ultimoEnvio) { ultimoEnvio = k; window.imp.controleEstado(e); }
}
// botão de atualizar (↻) nos Ajustes: mede o repouso de novo, esquece o "último usado" e procura os controles outra vez
function atualizarControles() { repouso = {}; ehHat = {}; ultimoUsado = ''; antes = new Set(); ultimoEnvio = ''; ler(); }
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
