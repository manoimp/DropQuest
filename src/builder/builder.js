// Drop Builder · a parte do processo principal: instala, testa e atualiza o motor (Path of Building PoE2) e conversa
// com ele num processo separado (utilityProcess), para o app nunca travar nem cair junto se o motor der erro.
// Atualização: uma vez por dia, com o jogo fechado, pergunta ao GitHub qual é a última versão do PoB. Se for nova, só
// AVISA na tela do Drop Builder; o jogador clica em Atualizar → baixa numa pasta nova → roda os testes do próprio PoB →
// só então troca (a versão anterior fica guardada para voltar).
const path = require('path');
const fs = require('fs');
const zlib = require('zlib');
const { utilityProcess } = require('electron');
const baixador = require('./pob-baixar');

// os testes do PoB que a versão nova precisa passar antes de entrar (os de cálculo, mais rápidos)
const TESTES_ATUALIZACAO = ['TestDefence', 'TestAttacks', 'TestItemMods', 'TestOffence', 'TestWeaponSetPoints'];

function criarBuilder({ pastaDados, aoMudar, jogoAberto }) {
  const pastaPob = path.join(pastaDados, 'pob');
  const ARQ = path.join(pastaPob, 'estado.json');
  let est = { ativa: null, ultima: null, verificado: 0, validacao: null };
  try { est = { ...est, ...JSON.parse(fs.readFileSync(ARQ, 'utf8')) }; } catch {}
  if (est.ativa && !fs.existsSync(path.join(pastaPob, est.ativa, 'dropquest-pob.json'))) est.ativa = baixador.instaladas(pastaPob)[0] || null;
  const vivo = { baixando: null, testando: false, abrindo: false, aberto: false, erro: '' };
  const gravar = () => { try { fs.mkdirSync(pastaPob, { recursive: true }); fs.writeFileSync(ARQ + '.tmp', JSON.stringify(est, null, 1)); fs.renameSync(ARQ + '.tmp', ARQ); } catch {} };
  const avisar = () => aoMudar && aoMudar(estado());
  function estado() {
    return { ativa: est.ativa, ultima: est.ultima, novaVersao: !!(est.ultima && est.ultima !== est.ativa && maisNova(est.ultima, est.ativa)), validacao: est.validacao, ...vivo };
  }
  const num = t => String(t || '').replace(/^v/, '').split('.').map(Number);
  function maisNova(a, b) { if (!b) return true; const x = num(a), y = num(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; }

  // ---------- o processo do motor ----------
  let proc = null, prox = 1; const espera = new Map();
  function pedir(cmd, dados = {}, tempo = 120000) {
    return new Promise((ok, falha) => {
      if (!proc) return falha(new Error('motor fechado'));
      const id = prox++, t = setTimeout(() => { espera.delete(id); falha(new Error('o motor demorou demais')); }, tempo);
      espera.set(id, { ok, falha, t });
      proc.postMessage({ id, cmd, ...dados });
    });
  }
  function fecharMotor() { const p = proc; proc = null; if (p) { try { p.kill(); } catch {} } vivo.aberto = false; for (const [, e] of espera) { clearTimeout(e.t); e.falha(new Error('motor fechado')); } espera.clear(); }
  // o motor do Path of Building vem compilado para Windows (lua51.dll): no Linux e no Mac o Drop Builder fica indisponível
  const SO_WIN = process.platform === 'win32', SEM_WIN = 'O Drop Builder ainda só funciona no Windows (nesta versão de teste para Linux/Mac ele fica desligado).';
  async function abrirMotor(tag) {
    if (!SO_WIN) { vivo.erro = SEM_WIN; avisar(); throw new Error(SEM_WIN); }
    fecharMotor();
    const pasta = path.join(pastaPob, tag);
    vivo.abrindo = true; vivo.erro = ''; avisar();
    const este = utilityProcess.fork(path.join(__dirname, 'pob-motor.js'), [], { serviceName: 'DropQuest · motor do Drop Builder', stdio: 'ignore' });
    proc = este;
    este.on('message', m => { const e = espera.get(m.id); if (!e) return; espera.delete(m.id); clearTimeout(e.t); if (m.ok) e.ok(m.resultado); else e.falha(new Error(String(m.erro).replace(/^[\w.@/\-]+\.lua:\d+: /, ''))); });
    // só mexe no estado se o processo que saiu é o atual (a saída de um motor antigo chega depois e não pode apagar o novo)
    este.on('exit', () => { if (proc !== este) return; proc = null; vivo.aberto = false; vivo.erro = 'o motor fechou'; avisar(); });
    try { const r = await pedir('abrir', { pasta }, 180000); vivo.aberto = true; return r; }
    catch (e) { vivo.erro = e.message; fecharMotor(); throw e; }
    finally { vivo.abrindo = false; avisar(); }
  }
  // vários pedidos ao mesmo tempo com o motor fechado esperam a MESMA abertura (antes, o segundo reabria e cancelava o primeiro)
  let abrindo = null;
  async function garantir() {
    if (vivo.aberto && proc) return;
    if (!est.ativa) throw new Error('motor não instalado');
    if (!abrindo) abrindo = abrirMotor(est.ativa).finally(() => { abrindo = null; });
    await abrindo;
  }

  // ---------- instalar / atualizar ----------
  async function verificar(forcar) {
    if (!forcar && (jogoAberto() || Date.now() - est.verificado < 24 * 3600e3)) return estado();
    try { const u = await baixador.ultimaVersao(); est.ultima = u.tag; est.verificado = Date.now(); gravar(); if (/^sem resposta do GitHub/.test(vivo.erro)) vivo.erro = ''; }
    catch (e) { vivo.erro = 'sem resposta do GitHub: ' + e.message; }
    avisar(); return estado();
  }
  async function instalar() {
    if (!SO_WIN) { vivo.erro = SEM_WIN; avisar(); return estado(); }
    if (vivo.baixando != null || vivo.testando) return estado();
    vivo.erro = '';
    try {
      const u = await baixador.ultimaVersao(); est.ultima = u.tag; est.verificado = Date.now();
      vivo.baixando = 0; avisar();
      let ult = 0;
      await baixador.baixar(u.tag, pastaPob, p => { vivo.baixando = p; if (Date.now() - ult > 400) { ult = Date.now(); avisar(); } });
      vivo.baixando = null; vivo.testando = true; avisar();
      // a versão nova abre num motor próprio e roda os testes do PoB; só entra se passar em todos
      const anterior = est.ativa;
      await abrirMotor(u.tag);
      const arquivos = TESTES_ATUALIZACAO.map(n => `../spec/System/${n}_spec.lua`).filter(a => fs.existsSync(path.join(pastaPob, u.tag, 'src', a)));
      const r = await pedir('testar', { arquivos }, 600000);
      if (r.falhou > 0 || r.passou === 0) {
        vivo.erro = `a versão ${u.tag} do Path of Building não passou nos testes (${r.falhou} falhas): o Drop Builder continua na ${anterior || 'versão anterior'}`;
        try { fs.appendFileSync(path.join(pastaPob, 'testes-falhos.log'), new Date().toISOString() + ' ' + u.tag + '\n' + (r.erros || []).join('\n') + '\n'); } catch {}   // o motivo fica anotado
        fecharMotor(); if (anterior) await abrirMotor(anterior).catch(() => {});
      } else {
        est.ativa = u.tag; est.validacao = { versao: u.tag, passou: r.passou, quando: Date.now() };
        // guarda só a anterior (para voltar); as mais velhas saem
        for (const d of baixador.instaladas(pastaPob).slice(2)) fs.rmSync(path.join(pastaPob, d), { recursive: true, force: true });
      }
      gravar();
    } catch (e) { vivo.erro = e.message; }
    finally { vivo.baixando = null; vivo.testando = false; avisar(); }
    return estado();
  }

  // ---------- código de build do PoB (o texto que se copia e cola entre PoB, sites e amigos) ----------
  // links dos sites que o próprio PoB aceita (os mesmos endereços de download do BuildSiteTools.lua do PoB)
  const SITES = [
    [/^https:\/\/pobb\.in\/([\w-]+)\/?$/i, id => 'https://pobb.in/pob/' + id],
    [/^https:\/\/poe2?\.ninja\/(?:poe2\/)?pob\/([\w-]+)\/?$/i, id => 'https://poe.ninja/poe2/pob/raw/' + id],
    [/^https:\/\/maxroll\.gg\/poe2\/pob\/([\w-]+)\/?$/i, id => 'https://maxroll.gg/poe2/api/pob/' + id],
    [/^https:\/\/pastebin\.com\/(\w+)\/?$/i, id => 'https://pastebin.com/raw/' + id],
    [/^https:\/\/pob\.codes\/b\/([\w-]+)\/?$/i, id => 'https://api.pob.codes/' + id + '/raw'],
    [/^https:\/\/poe2db\.tw\/pob\/([\w-]+)\/?$/i, id => 'https://poe2db.tw/pob/' + id + '/raw']
  ];
  async function lerEntrada(entrada) {
    const t = String(entrada || '').trim();
    if (!/^https?:\/\//i.test(t)) return t;
    const site = SITES.find(([re]) => re.test(t));
    if (!site) throw new Error(/maxroll\.gg\/poe2\/planner\//i.test(t) ? 'link-planner' : 'link-desconhecido');
    const r = await fetch(site[1](site[0].exec(t)[1]), { headers: { 'User-Agent': 'DropQuest (github.com/manoimp/DropQuest)' } }).catch(() => null);
    if (!r || !r.ok) throw new Error('link-falhou');
    let corpo = (await r.text()).trim();
    if (/^\{/.test(corpo)) { try { const j = JSON.parse(corpo); corpo = j.code || j.pobCode || j.data || corpo; } catch {} }
    return String(corpo);
  }
  function codigoParaXml(codigo) {
    const t = String(codigo || '').trim().replace(/\s+/g, '');
    let xml = '';
    if (/^<\?xml|^<PathOfBuilding/.test(t)) xml = String(codigo).trim();
    else {
      if (!/^[A-Za-z0-9+/=_-]{20,}$/.test(t)) throw new Error('codigo-invalido');
      try { xml = zlib.inflateSync(Buffer.from(t.replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString('utf8'); } catch { throw new Error('codigo-invalido'); }
    }
    if (!/<PathOfBuilding/.test(xml)) throw new Error('codigo-invalido');
    // o Drop Builder é só para Path of Exile 2: a raiz do código do PoB PoE2 é PathOfBuilding2
    if (!/<PathOfBuilding2[\s>]/.test(xml)) throw new Error('nao-poe2');
    return xml;
  }
  // os números que o próprio PoB calculou e salvou dentro do código (PlayerStat): conferimos com o nosso cálculo
  const CONFERIR = ['CombinedDPS', 'TotalDPS', 'Life', 'EnergyShield', 'Mana', 'Spirit', 'Armour', 'Evasion', 'TotalEHP', 'FireResist', 'ColdResist', 'LightningResist', 'ChaosResist', 'Str', 'Dex', 'Int'];
  function conferir(xml, saida) {
    const pob = {};
    for (const m of String(xml).matchAll(/<PlayerStat stat="(\w+)" value="([^"]*)"/g)) pob[m[1]] = +m[2];
    const itens = CONFERIR.filter(k => pob[k] != null && isFinite(pob[k]));
    if (!itens.length) return null;
    const dif = itens.filter(k => { const a = pob[k], b = (saida || {})[k] || 0; return Math.abs(a - b) > Math.max(0.5, Math.abs(a) * 0.002); })
      .map(k => ({ k, pob: pob[k], nosso: (saida || {})[k] || 0 }));
    return { total: itens.length, iguais: itens.length - dif.length, dif };
  }
  const xmlParaCodigo = xml => zlib.deflateSync(Buffer.from(xml, 'utf8')).toString('base64').replace(/\+/g, '-').replace(/\//g, '_');

  return {
    estado, verificar, instalar, fechar: fecharMotor,
    async calcular(entrada) {
      await garantir();
      const xml = entrada.codigo ? codigoParaXml(await lerEntrada(entrada.codigo)) : entrada.xml;
      if (!xml) return pedir('vazia');
      const r = await pedir('calcular', { xml });
      r.confere = conferir(xml, r.saida);
      return r;
    },
    async acao(cmd, dados) { await garantir(); return pedir(cmd, dados); },
    async exportar() { await garantir(); return xmlParaCodigo(await pedir('xml')); },
    codigoParaXml, xmlParaCodigo
  };
}

module.exports = { criarBuilder, TESTES_ATUALIZACAO };
