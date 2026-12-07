// Mapa grande no centro da tela (posição Meio do HUD).
// O fundo escuro do mapa vira transparente, para ficar como o mapa sobreposto do jogo.
const tela = document.getElementById('m');
let D = null, ultimo = '';
function desenhar(src, neutro, contorno) {
  const img = new Image();
  img.onload = () => {
    tela.width = img.naturalWidth; tela.height = img.naturalHeight;
    const c = tela.getContext('2d');
    c.filter = neutro ? 'grayscale(1) contrast(1.1)' : 'none';
    c.drawImage(img, 0, 0);
    if (!contorno) try {
      const d = c.getImageData(0, 0, tela.width, tela.height), p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        const l = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
        p[i + 3] = l < 22 ? 0 : l < 48 ? Math.round((l - 22) / 26 * 255) : 255;
      }
      c.putImageData(d, 0, 0);
    } catch {}
    tela.style.visibility = 'visible';
  };
  img.src = src;
}
async function receber(e) {
  if (!D || D.ver !== e.dadosVer) D = await window.imp.dados();
  const E = { ...e, ...D }, m = mapaP(E.campanha.atual, E), src = m ? m.src : '';
  const vivo = m && m.contorno && (E.nomesMapas || {})[chaveMapa(src)];
  const k = JSON.stringify([src, vivo ? (E.cfg.giros || {})[chaveMapa(src)] : 0, D.ver]);
  if (k === ultimo) return;
  ultimo = k;
  const caixaV = document.getElementById('vivo');
  // mapa em contorno com os nomes por cima (blocos): desenhado pela janela, gira de 45° em 45°
  if (vivo) { tela.style.visibility = 'hidden'; caixaV.innerHTML = htmlMapa(m, E, 'mapa-c'); caixaV.hidden = false; return; }
  caixaV.hidden = true; caixaV.innerHTML = '';
  if (src) desenhar(src, !m.pronto, m.contorno); else tela.style.visibility = 'hidden';
}
window.imp.aoMudar(receber);
window.imp.estado().then(receber);
