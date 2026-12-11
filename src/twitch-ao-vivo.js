// Aba Parceiros: quem da lista (data/parceiros.json) está ao vivo na Twitch agora.
// A consulta vai ao decapi.me (serviço público que responde "fulano is offline" ou há quanto tempo a live está no ar),
// sem login, sem chave e sem nada do jogo. Um canal por vez, com folga, a cada 3 minutos; se a rede falhar, fica o
// último estado conhecido. A foto do canal é baixada uma vez por sessão e vira data: (a tela não chama a Twitch).
const fs = require('fs');
const path = require('path');

const API = 'https://decapi.me/twitch/';
const INTERVALO = 3 * 60 * 1000;
const FOLGA = 1500;   // entre um canal e o próximo
const FOTO_OK = /^https:\/\/static-cdn\.jtvnw\.net\/[\w\-./]+\.(png|jpe?g|webp)$/i;
const LOGIN_OK = /^[a-z0-9_]{3,25}$/;

// "1 day, 4 hours, 54 minutes, 46 seconds" → minutos (para mostrar "há 1 h 05")
function minutosNoAr(txt) {
  let m = 0;
  for (const [, n, u] of String(txt).matchAll(/(\d+)\s*(day|hour|minute|second)/g)) m += +n * ({ day: 1440, hour: 60, minute: 1, second: 1 / 60 }[u]);
  return Math.floor(m);
}
// a resposta do uptime: offline, no ar (com o tempo) ou desconhecida (erro do serviço, canal que não existe)
function lerUptime(txt) {
  const t = String(txt || '').trim();
  if (/is offline\b/i.test(t)) return { aoVivo: false };
  if (/\d+\s*(day|hour|minute|second)/.test(t)) return { aoVivo: true, minutos: minutosNoAr(t) };
  return null;
}

function criarAoVivo({ pastaApp, versao, aoMudar }) {
  const UA = `DropQuest/${versao} (contact: https://github.com/manoimp/DropQuest/issues)`;
  let lista = [];
  try {
    const j = JSON.parse(fs.readFileSync(path.join(pastaApp, 'data', 'parceiros.json'), 'utf8'));
    lista = (j.canais || []).filter(c => c && LOGIN_OK.test(String(c.twitch || '').toLowerCase()))
      .map(c => ({ twitch: c.twitch.toLowerCase(), nome: String(c.nome || c.twitch), papel: c.papel || {} }));
  } catch {}
  const estado = new Map(lista.map(c => [c.twitch, { aoVivo: null, minutos: 0, jogo: '', titulo: '', foto: '', visto: 0, erro: false }]));
  let timer = null, rodando = false, ligado = false;

  async function pedir(caminho, comoBuffer) {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 10000);
    try {
      const r = await fetch(caminho.startsWith('https://') ? caminho : API + caminho, { headers: { 'User-Agent': UA }, signal: ctl.signal });
      if (!r.ok) return null;
      return comoBuffer ? { tipo: r.headers.get('content-type') || 'image/png', buf: Buffer.from(await r.arrayBuffer()) } : (await r.text()).trim();
    } catch { return null; } finally { clearTimeout(to); }
  }
  const esperar = ms => new Promise(r => setTimeout(r, ms));

  async function foto(c, e) {
    if (e.foto) return;
    const url = await pedir('avatar/' + c.twitch);
    if (!url || !FOTO_OK.test(url)) return;
    const img = await pedir(url, true);
    if (img && img.buf.length < 2e6 && /^image\//.test(img.tipo)) e.foto = `data:${img.tipo};base64,${img.buf.toString('base64')}`;
  }

  async function verificar() {
    if (rodando || !lista.length) return;
    rodando = true;
    let mudou = false;
    try {
      for (const c of lista) {
        const e = estado.get(c.twitch), antes = JSON.stringify(e);
        const up = lerUptime(await pedir('uptime/' + c.twitch));
        if (!up) e.erro = true;
        else {
          e.erro = false; e.aoVivo = up.aoVivo; e.minutos = up.minutos || 0; e.visto = Date.now();
          // o jogo vem sempre: no ar é o que está jogando; fora do ar a Twitch guarda o último jogo da live
          await esperar(FOLGA); { const j = await pedir('game/' + c.twitch); if (j && !/^(no game|error|.*not found)/i.test(j)) e.jogo = j.slice(0, 80); }
          if (up.aoVivo) { await esperar(FOLGA); e.titulo = ((await pedir('title/' + c.twitch)) || e.titulo).slice(0, 200); }
          else e.titulo = '';
        }
        await foto(c, e);
        if (JSON.stringify(e) !== antes) mudou = true;
        await esperar(FOLGA);
      }
    } finally { rodando = false; }
    if (mudou && aoMudar) aoMudar(ler());
  }

  function ler() {
    return lista.map(c => ({ ...c, url: 'https://www.twitch.tv/' + c.twitch, ...estado.get(c.twitch) }));
  }
  function ligar() {
    if (ligado) return; ligado = true;
    setTimeout(verificar, 4000);   // depois que o app abriu, sem atrasar a abertura
    timer = setInterval(verificar, INTERVALO);
  }
  function desligar() { ligado = false; if (timer) clearInterval(timer); timer = null; }
  return { ler, verificar, ligar, desligar };
}

module.exports = { criarAoVivo, lerUptime, minutosNoAr };
