// Escala da tela: o DropQuest ocupa a mesma proporção da tela em qualquer monitor (1080p, 2K, 4K e ultrawide).
// A régua é a altura útil de um monitor 1080p (1040 px, já sem a barra de tarefas), medida como o Windows entrega,
// com a escala do sistema aplicada: 4K em 150% conta como 1440 e cresce menos; 4K em 100% cresce o dobro.
// Ultrawide segue a altura (a largura a mais vira espaço, com o conteúdo centralizado nas telas).
// Automático: nunca fica abaixo de 1 (telas pequenas usam o zoom de encolher do próprio painel).
// "Tamanho do app" (Ajustes): a pessoa pode fixar a escala (0,8 a 2 = 80% a 200%; 100% = o tamanho num monitor 1080p).
// Vale para tudo que usa esta escala: painel, HUD, barra no jogo, introdução, Price Check e Comparar item.
const ALTURA_BASE = 1040, MAX = 2.4;
const TAMANHOS = [0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2];
let fixo = null;   // null = automático (pela tela)
// 'auto' ou um dos TAMANHOS; qualquer outro valor volta ao automático
function normalizarTamanho(v) { const n = +v; return TAMANHOS.includes(n) ? n : 'auto'; }
function definirTamanho(v) { const n = normalizarTamanho(v); fixo = n === 'auto' ? null : n; return n; }
function escalaAuto(area) { const h = (area && area.height) || ALTURA_BASE; return Math.max(1, Math.min(MAX, h / ALTURA_BASE)); }
function escalaDaArea(area) {
  const f = +process.env.MIP_ESCALA; if (f > 0) return f;   // teste: simula outro monitor
  if (fixo) {
    // tamanho escolhido: não passa do que cabe na tela (uma tela de 768 px de altura não comporta 200%)
    const h = (area && area.height) || ALTURA_BASE;
    return Math.min(fixo, Math.max(1, h / 520));
  }
  return escalaAuto(area);
}
// escala do monitor perto de um ponto (ou do principal)
function escalaPerto(ponto) {
  const { screen } = require('electron');
  return escalaDaArea((ponto ? screen.getDisplayNearestPoint(ponto) : screen.getPrimaryDisplay()).workArea);
}
// zoom do painel: cresce com o monitor e encolhe junto quando a janela fica menor que o tamanho base × escala
function zoomPainel(conteudo, area, base = { w: 1180, h: 760 }) {
  const k = escalaDaArea(area), [w, h] = conteudo;
  return k * Math.max(0.72, Math.min(1, w / (base.w * k), h / (base.h * k)));
}
// tamanho inicial do painel: o base × escala, sem passar de 94% da área útil
function tamanhoPainel(area, base = { w: 1180, h: 760 }) {
  const k = escalaDaArea(area);
  return { width: Math.min(Math.round(base.w * k), Math.round(area.width * 0.94)), height: Math.min(Math.round(base.h * k), Math.round(area.height * 0.94)) };
}

module.exports = { ALTURA_BASE, TAMANHOS, escalaDaArea, escalaAuto, escalaPerto, zoomPainel, tamanhoPainel, normalizarTamanho, definirTamanho };
