// Tela de introdução: mostra a leitura do log do jogo numa barra e termina com o check.
const $ = s => document.getElementById(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TX = {
  pt: { sub: 'Guia de campanha e builds', log: 'Lendo o log do jogo…', personagem: (n, l) => `Personagem encontrado: <b>${n}</b>${l ? ` · nível ${l}` : ''}`,
        dados: 'Carregando campanha, mapas e chefes…', pronto: (n, l) => n ? `Tudo pronto · <b>${n}</b>${l ? ` · nível ${l}` : ''}` : 'Tudo pronto',
        semlog: 'Log do jogo não encontrado · escolha o arquivo nos Ajustes', inicio: 'Iniciando…' },
  en: { sub: 'Campaign and build guide', log: 'Reading the game log…', personagem: (n, l) => `Character found: <b>${n}</b>${l ? ` · level ${l}` : ''}`,
        dados: 'Loading campaign, maps and bosses…', pronto: (n, l) => n ? `All set · <b>${n}</b>${l ? ` · level ${l}` : ''}` : 'All set',
        semlog: 'Game log not found · pick the file in Settings', inicio: 'Starting…' }
};
document.body.classList.add('vai');
let ultimo = '';
function desenhar(e) {
  const T = TX[e.cfg.idioma] || TX.pt, i = e.intro || {};
  const k = JSON.stringify([i, e.cfg.idioma]);
  if (k === ultimo) return;
  ultimo = k;
  $('sub').textContent = T.sub;
  const n = esc(i.personagem), l = i.nivel;
  const msg = i.etapa === 'personagem' ? T.personagem(n, l) : i.etapa === 'pronto' ? T.pronto(n, l) : T[i.etapa] || T.inicio;
  $('msg').innerHTML = typeof msg === 'function' ? msg(n, l) : msg;
  $('barra').style.width = (i.pct || 0) + '%';
  $('carga').classList.toggle('ok', !!i.ok);
  $('carga').classList.toggle('erro', !!i.erro);
}
window.imp.aoMudar(desenhar);
window.imp.estado().then(desenhar);
window.imp.aoSair(() => $('cena').classList.add('sai'));
