// Leitor do controle. Roda dentro do HUD (que manda os comandos) e do painel (só para o guia acender os botões).
// Sem janela extra: o HUD fica visível com o jogo aberto, que é quando o controle importa.
// Usa o mapeamento padrão dos navegadores, que serve para PS5 (DualSense), Xbox Series, 8BitDo,
// Switch Pro e controles genéricos. Só LÊ os botões: nada é enviado ao jogo.
// Atalhos: segure o botão de "voltar" (View / Create / − / Select) e aperte outro botão.
const PAPEL = document.body.dataset.papel || 'hud';
const MOD = 8;                       // View / Create / − / Select
const ACOES = { 15: 'avancar', 14: 'voltar', 12: 'mapa', 13: 'hud', 4: 'posAnterior', 5: 'posProxima', 3: 'modo' };
let antes = [], ultimoEnvio = '', ativo = true;

function tipoDe(id) {
  const s = String(id || '').toLowerCase();
  if (/dualsense|054c|playstation|wireless controller/.test(s)) return 'ps5';
  if (/8bitdo|2dc8/.test(s)) return '8bitdo';
  if (/nintendo|057e|pro controller|switch/.test(s)) return 'switch';
  if (/xbox|xinput|045e/.test(s)) return 'xbox';
  return 'generico';
}

function ler() {
  if (!ativo) return;
  const pads = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(Boolean);
  const gp = pads.find(p => p.connected);
  if (!gp) { enviarEstado(null); antes = []; return; }
  const b = gp.buttons.map(x => x.pressed || x.value > 0.5);
  if (PAPEL === 'hud' && b[MOD]) for (const [i, acao] of Object.entries(ACOES)) if (b[i] && !antes[i]) window.imp.controleAcao(acao);
  antes = b;
  enviarEstado({ id: gp.id, tipo: tipoDe(gp.id), botoes: b.map((v, i) => v ? i : -1).filter(i => i >= 0) });
}
function enviarEstado(e) {
  if (PAPEL === 'painel' && !document.hasFocus()) return;
  const k = JSON.stringify(e);
  if (k !== ultimoEnvio) { ultimoEnvio = k; window.imp.controleEstado(e); }
}
window.imp.aoMudar(e => { ativo = e.cfg.controle ? e.cfg.controle.ativo !== false : true; });
window.addEventListener('gamepadconnected', ler);
window.addEventListener('gamepaddisconnected', ler);
setInterval(ler, 40);
