// Conta do trade (Ajustes → Conta do trade): a pessoa entra com a conta do Path of Exile na página OFICIAL de login
// (https://www.pathofexile.com/login), numa janela do app com sessão própria e guardada no PC
// (session.fromPartition('persist:poe-conta')), separada do resto do app.
//   · o app NUNCA lê, guarda nem mostra a senha nem o cookie: quem guarda a sessão é o próprio Chromium, na pasta do app;
//   · as chamadas do trade que precisam de conta (anúncios com "Ir ao hideout", a viagem) saem por essa sessão;
//   · "Sair da conta" apaga a sessão inteira (cookies e armazenamento) dessa partição.
'use strict';
const { BrowserWindow, session } = require('electron');

const BASE = 'https://www.pathofexile.com';
const PARTICAO = 'persist:poe-conta';

function criarConta({ versao, aoMudar, escalaPerto, screen }) {
  let ses = null, jan = null, nome = '', conectado = false, conferido = false;
  function sessao() {
    if (ses) return ses;
    ses = session.fromPartition(PARTICAO);
    // a página da GGG não precisa de câmera, microfone, notificações etc.: tudo negado
    ses.setPermissionCheckHandler(() => false);
    ses.setPermissionRequestHandler((_wc, _p, ok) => ok(false));
    // a sessão muda (entrou/saiu no site): o app confere de novo
    ses.cookies.on('changed', (_e, c) => { if (c && c.name === 'POESESSID') { clearTimeout(sessao.t); sessao.t = setTimeout(() => conferir().catch(() => {}), 400); } });
    return ses;
  }
  // há sessão do site guardada? (só olha SE o cookie existe; o valor nunca sai daqui)
  async function temSessao() {
    try { const cs = await sessao().cookies.get({ url: BASE, name: 'POESESSID' }); return cs.some(c => c.value && (!c.expirationDate || c.expirationDate * 1000 > Date.now())); } catch { return false; }
  }
  // Logado de verdade? O cookie de sessão existe até para quem só abriu o site, então quem responde é a página da conta:
  // /my-account dá 200 com login e 401 ("Unauthorized") sem. O nome da conta sai do link do perfil na própria página
  // (se não achar, fica só "Conectado"). 403/erro de rede = não deu para saber: mantém o que era.
  async function lerConta() {
    try {
      const r = await sessao().fetch(BASE + '/my-account', { redirect: 'manual', credentials: 'include', headers: { Accept: 'text/html' }, signal: AbortSignal.timeout(10000) });
      if (r.status === 401 || (r.status >= 300 && r.status < 400) || r.type === 'opaqueredirect') return { conectado: false, nome: '' };
      if (r.status !== 200) return null;
      const html = await r.text();
      if (/name="login_email"|id="login-form"/i.test(html)) return { conectado: false, nome: '' };
      const m = /\/account\/view-profile\/([^"'/?<>\s]+)/i.exec(html);
      let n = ''; try { n = m ? decodeURIComponent(m[1]).replace(/-(\d{4})$/, '#$1') : ''; } catch {}
      return { conectado: true, nome: n.slice(0, 60) };
    } catch { return null; }
  }
  async function conferir() {
    const antes = JSON.stringify(estado());
    const c = (await temSessao()) ? await lerConta() : { conectado: false, nome: '' };
    if (c) { conectado = c.conectado; nome = c.nome; }
    // teste das telas (MIP_PRINT + MIP_CONTA_TESTE): finge a conta conectada, sem login e sem viagem de verdade
    if (process.env.MIP_PRINT && process.env.MIP_CONTA_TESTE) { conectado = true; nome = 'Conta_Teste#0000'; }
    conferido = true;
    if (JSON.stringify(estado()) !== antes && aoMudar) aoMudar(estado());
    return estado();
  }
  const estado = () => ({ conectado, nome, conferido, janela: !!(jan && !jan.isDestroyed()) });

  // janela de login: só abre pelo clique da pessoa em "Entrar com a conta do Path of Exile"
  function entrar() {
    if (jan && !jan.isDestroyed()) { jan.show(); jan.focus(); return estado(); }
    const k = escalaPerto ? escalaPerto(screen.getCursorScreenPoint()) : 1;
    jan = new BrowserWindow({
      width: Math.round(560 * k), height: Math.round(760 * k), title: 'DropQuest · Path of Exile · Login', autoHideMenuBar: true, show: false, backgroundColor: '#0b0807',
      webPreferences: { partition: PARTICAO, contextIsolation: true, nodeIntegration: false, sandbox: true, javascript: true }
    });
    const wc = jan.webContents;
    wc.__contaPoe = true;   // main.js: esta janela pode navegar pelas páginas https do login (as outras janelas do app não)
    // login com Steam/Epic/etc. abre outra página: fica nesta mesma janela (só https)
    wc.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) wc.loadURL(url); return { action: 'deny' }; });
    // entrou: o site sai da página de login e vai para a conta/início; a janela fecha sozinha e os Ajustes mostram "Conectado"
    const olhar = async url => {
      if (!/^https:\/\/(www\.)?pathofexile\.com\//.test(url) || /\/login/.test(url)) return;
      const st = await conferir().catch(() => estado());
      if (st.conectado && jan && !jan.isDestroyed()) jan.close();
    };
    wc.on('did-navigate', (_e, url) => olhar(url));
    if (process.env.MIP_PRINT) wc.on('did-finish-load', () => process.stderr.write('[conta] página ' + wc.getURL().split('?')[0] + ' · ' + wc.getTitle() + '\n'));
    wc.on('did-navigate-in-page', (_e, url) => olhar(url));
    jan.once('ready-to-show', () => jan.show());
    jan.on('closed', () => { jan = null; conferir().catch(() => {}); if (aoMudar) aoMudar(estado()); });
    jan.loadURL(BASE + '/login');
    if (aoMudar) aoMudar(estado());
    return estado();
  }
  async function sair() {
    try { if (jan && !jan.isDestroyed()) jan.close(); } catch {}
    try { await sessao().clearStorageData(); await sessao().clearCache(); } catch {}
    conectado = false; nome = ''; conferido = true;
    if (aoMudar) aoMudar(estado());
    return estado();
  }
  return { sessao, estado, conferir, entrar, sair, temSessao, PARTICAO };
}

module.exports = { criarConta, PARTICAO };
