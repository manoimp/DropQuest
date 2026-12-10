// Escala da tela: o DropQuest ocupa a mesma proporção da tela em qualquer monitor (1080p, 2K, 4K e ultrawide).
// A régua é a altura útil de um monitor 1080p (1040 px, já sem a barra de tarefas), medida como o Windows entrega,
// com a escala do sistema aplicada: 4K em 150% conta como 1440 e cresce menos; 4K em 100% cresce o dobro.
// Ultrawide segue a altura (a largura a mais vira espaço, com o conteúdo centralizado nas telas).
// Nunca fica abaixo de 1: telas pequenas usam o zoom de encolher do próprio painel.
const ALTURA_BASE = 1040, MAX = 2.4;

function escalaDaArea(area) {
  const f = +process.env.MIP_ESCALA; if (f > 0) return f;   // teste: simula outro monitor
  const h = (area && area.height) || ALTURA_BASE;
  return Math.max(1, Math.min(MAX, h / ALTURA_BASE));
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

module.exports = { ALTURA_BASE, escalaDaArea, escalaPerto, zoomPainel, tamanhoPainel };
