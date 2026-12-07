// Leitor do controle. Roda dentro do HUD (que manda os comandos) e do painel (guia, mapeamento e teste).
// Só LÊ os botões: nada é enviado ao jogo.
// Cada entrada vira um código: 'b8' = botão 8, 'a1+' / 'a1-' = eixo 1 empurrado para um lado (alguns controles
// mandam o direcional como eixo). O usuário escolhe nos Ajustes qual entrada faz cada coisa (mapeamento livre).
const PAPEL = document.body.dataset.papel || 'hud';
const MAPA_PADRAO = { mod: 'b8', avancar: 'b15', voltar: 'b14', mapa: 'b12', hud: 'b13', posAnterior: 'b4', posProxima: 'b5', modo: 'b3' };
const LIMIAR = 0.6;                   // quanto o eixo precisa andar para contar
let antes = new Set(), ultimoEnvio = '', ativo = true, mapa = MAPA_PADRAO, zero = [], escolhido = '', ultimoUsado = '';

function tipoDe(id) {
  const s = String(id || '').toLowerCase();
  if (/dualsense|054c|playstation|wireless controller/.test(s)) return 'ps5';
  if (/8bitdo|2dc8/.test(s)) return '8bitdo';
  if (/nintendo|057e|pro controller|switch/.test(s)) return 'switch';
  if (/xbox|xinput|045e/.test(s)) return 'xbox';
  return 'generico';
}

function entradasDe(gp) {
  const e = new Set();
  gp.buttons.forEach((b, i) => { if (b.pressed || b.value > 0.5) e.add('b' + i); });
  gp.axes.forEach((v, i) => { const x = v - (zero[i] || 0); if (x > LIMIAR) e.add('a' + i + '+'); else if (x < -LIMIAR) e.add('a' + i + '-'); });
  return e;
}

function ler() {
  if (!ativo) return;
  // vale cabo ou Bluetooth: o Windows entrega os dois do mesmo jeito. Com mais de um controle ligado,
  // usa o escolhido nos Ajustes ou, sem escolha, o último que teve um botão apertado.
  const pads = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected);
  if (!pads.length) { enviarEstado(null); antes = new Set(); return; }
  for (const p of pads) if (entradasDe(p).size) { ultimoUsado = p.id; break; }
  const gp = pads.find(p => p.id === escolhido) || pads.find(p => p.id === ultimoUsado) || pads[0];
  const agora = entradasDe(gp);
  // atalho: segura o modificador e aperta a entrada da ação
  if (PAPEL === 'hud' && agora.has(mapa.mod)) {
    for (const [acao, ent] of Object.entries(mapa)) {
      if (acao !== 'mod' && ent && agora.has(ent) && !antes.has(ent)) window.imp.controleAcao(acao);
    }
  }
  antes = agora;
  enviarEstado({ lista: pads.map(p => ({ id: p.id, tipo: tipoDe(p.id) })), id: gp.id, tipo: tipoDe(gp.id), botoes: [...agora].filter(x => x[0] === 'b').map(x => +x.slice(1)), entradas: [...agora],
    eixos: gp.axes.map(v => Math.round(v * 100) / 100) });
}
function enviarEstado(e) {
  if (PAPEL === 'painel' && !document.hasFocus()) return;
  const k = JSON.stringify(e && { ...e, eixos: undefined });
  if (k !== ultimoEnvio) { ultimoEnvio = k; window.imp.controleEstado(e); }
}
window.imp.aoMudar(e => {
  const c = e.cfg.controle || {};
  ativo = c.ativo !== false;
  mapa = { ...MAPA_PADRAO, ...(c.mapa || {}) };
  zero = c.zero || [];
  escolhido = c.padId || '';
});
window.MAPA_PADRAO = MAPA_PADRAO;
window.addEventListener('gamepadconnected', ler);
window.addEventListener('gamepaddisconnected', ler);
setInterval(ler, 40);
