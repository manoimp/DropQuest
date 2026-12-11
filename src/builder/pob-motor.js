// Drop Builder · o motor: roda o Path of Building PoE2 sem janela, num processo separado do DropQuest (se travar ou
// cair, o app continua). Carrega a lua51.dll do próprio PoB (LuaJIT) pelo koffi e chama a ponte.lua.
// Fala com o app por mensagens: { id, cmd: 'calcular', xml } → { id, ok, resultado } | { id, ok:false, erro }.
// Uso direto (teste): node src/builder/pob-motor.js <pasta-do-pob> [arquivo.xml]
const path = require('path');
const fs = require('fs');

function abrirMotor(pastaPob) {
  const koffi = require('koffi');
  const rt = path.join(pastaPob, 'runtime'), src = path.join(pastaPob, 'src');
  const info = JSON.parse(fs.readFileSync(path.join(pastaPob, 'dropquest-pob.json'), 'utf8'));
  // as DLLs do PoB ficam na pasta runtime: o Windows acha a lua51.dll já carregada quando a lua-utf8.dll pedir
  process.env.PATH = rt + path.delimiter + (process.env.PATH || '');
  // Windows: a lua51.dll que vem com o PoB. Linux e Mac: o LuaJIT instalado no sistema (o PoB só traz o runtime do Windows)
  const libs = process.platform === 'win32' ? [path.join(rt, 'lua51.dll')]
    : process.platform === 'darwin' ? ['/opt/homebrew/lib/libluajit-5.1.dylib', '/usr/local/lib/libluajit-5.1.dylib', 'libluajit-5.1.dylib', 'libluajit-5.1.2.dylib']
    : ['libluajit-5.1.so.2', 'libluajit-5.1.so', '/usr/lib/x86_64-linux-gnu/libluajit-5.1.so.2', '/usr/lib/libluajit-5.1.so.2', '/usr/lib64/libluajit-5.1.so.2'];
  let L51 = null;
  for (const l of libs) { try { L51 = koffi.load(l); break; } catch {} }
  if (!L51) throw new Error(process.platform === 'darwin' ? 'sem-luajit: instale o LuaJIT (brew install luajit luarocks && luarocks --lua-version=5.1 install luautf8)' : 'sem-luajit: instale o LuaJIT (ex.: sudo apt install libluajit-5.1-2 lua-luautf8)');
  const f = {
    novo: L51.func('void* luaL_newstate()'),
    libs: L51.func('void luaL_openlibs(void* L)'),
    carregar: L51.func('int luaL_loadbuffer(void* L, const char* buff, size_t sz, const char* name)'),
    chamar: L51.func('int lua_pcall(void* L, int nargs, int nresults, int errfunc)'),
    texto: L51.func('const char* lua_tolstring(void* L, int idx, void* len)'),
    topo: L51.func('void lua_settop(void* L, int idx)'),
    campo: L51.func('void lua_getfield(void* L, int idx, const char* k)'),
    empurrar: L51.func('void lua_pushlstring(void* L, const char* s, size_t len)'),
    guardar: L51.func('void lua_setfield(void* L, int idx, const char* k)')
  };
  const GLOBAIS = -10002;   // LUA_GLOBALSINDEX do LuaJIT (Lua 5.1)
  const L = f.novo(); f.libs(L);
  const definir = (nome, valor) => { f.empurrar(L, valor, Buffer.byteLength(valor)); f.guardar(L, GLOBAIS, nome); };
  const rodar = (codigo, nome) => {
    const b = Buffer.from(codigo, 'utf8');
    if (f.carregar(L, b, b.length, nome) !== 0 || f.chamar(L, 0, 0, 0) !== 0) { const e = f.texto(L, -1, null); f.topo(L, 0); throw new Error(e); }
  };
  // a função Lua "nome" com um texto de entrada; devolve o texto de saída
  const chamar = (nome, arg) => {
    f.campo(L, GLOBAIS, nome);
    if (arg != null) f.empurrar(L, arg, Buffer.byteLength(arg));
    const r = f.chamar(L, arg != null ? 1 : 0, 1, 0), t = f.texto(L, -1, null);
    f.topo(L, 0);
    if (r !== 0) throw new Error(t || 'erro no PoB');
    return t;
  };
  process.chdir(src);
  definir('DQ_RUNTIME', rt.replace(/\\/g, '/'));
  definir('DQ_VERSAO', info.tag);
  definir('DQ_EXT', process.platform === 'win32' ? 'dll' : 'so');
  const t0 = Date.now(); let testesCarregados = false;
  rodar(fs.readFileSync(path.join(__dirname, 'ponte.lua'), 'utf8'), '@ponte.lua');
  return { info, abriuEm: Date.now() - t0, calcular: xml => JSON.parse(chamar('dq_calcular', xml)), vazia: () => JSON.parse(chamar('dq_vazia')),
    novaClasse: (classe, ascendencia) => { chamar('dq_vazia'); return JSON.parse(chamar('dq_classe', JSON.stringify({ classe, ascendencia }))); }, xml: () => chamar('dq_xml'),
    // testes do próprio PoB (spec/System) rodando neste motor
    testar: arquivos => { if (!testesCarregados) { rodar(fs.readFileSync(path.join(__dirname, 'teste-pob.lua'), 'utf8'), '@teste-pob.lua'); testesCarregados = true; } return JSON.parse(chamar('dq_testar', JSON.stringify({ arquivos }))); },
    classe: (classe, ascendencia) => JSON.parse(chamar('dq_classe', JSON.stringify({ classe, ascendencia }))),
    daBuild: entrada => JSON.parse(chamar('dq_daBuild', entrada)),
    principal: g => JSON.parse(chamar('dq_principal', String(g))), atual: () => JSON.parse(chamar('dq_atual')), paraHud: () => JSON.parse(chamar('dq_paraHud')), tirar: slot => JSON.parse(chamar('dq_tirar', slot)), classes: () => JSON.parse(chamar('dq_classes')),
    comparar: texto => JSON.parse(chamar('dq_comparar', JSON.stringify({ texto }))),
    equipar: (texto, slot) => JSON.parse(chamar('dq_equipar', JSON.stringify({ texto, slot }))), joias: textos => JSON.parse(chamar('dq_joias', JSON.stringify({ textos }))), joiaNo: (no, texto) => JSON.parse(chamar('dq_joiaNo', JSON.stringify({ no, texto }))), arvore: (classe, ascendencia, nos, depurar) => JSON.parse(chamar('dq_arvore', JSON.stringify({ classe, ascendencia, nos, depurar: !!depurar }))), nivel: n => JSON.parse(chamar('dq_nivel', String(n))) };
}

module.exports = { abrirMotor };

// processo separado do Electron (utilityProcess): espera a pasta e os pedidos
if (process.parentPort) {
  let motor = null;
  process.parentPort.on('message', ev => {
    const m = ev.data || {};
    try {
      if (m.cmd === 'abrir') { motor = abrirMotor(m.pasta); process.parentPort.postMessage({ id: m.id, ok: true, resultado: { versao: motor.info.tag, abriuEm: motor.abriuEm, vazia: motor.vazia() } }); return; }
      if (!motor) throw new Error('motor fechado');
      const r = { calcular: () => motor.calcular(m.xml), vazia: () => motor.vazia(), novaClasse: () => motor.novaClasse(m.classe, m.ascendencia), xml: () => motor.xml(), testar: () => motor.testar(m.arquivos || []),
        equipar: () => motor.equipar(m.texto, m.slot), joiaNo: () => motor.joiaNo(Number(m.no) || 0, String(m.texto || '').slice(0, 20000)), arvore: () => motor.arvore(String(m.classe || ''), String(m.ascendencia || ''), Array.isArray(m.nos) ? m.nos.slice(0, 600) : []), joias: () => motor.joias(Array.isArray(m.textos) ? m.textos.slice(0, 40).map(String) : []), nivel: () => motor.nivel(m.nivel), classe: () => motor.classe(m.classe, m.ascendencia),
        principal: () => motor.principal(m.grupo), daBuild: () => motor.daBuild(m.entrada), atual: () => motor.atual(), paraHud: () => motor.paraHud(), tirar: () => motor.tirar(m.slot), classes: () => motor.classes(), comparar: () => motor.comparar(m.texto) }[m.cmd];
      if (!r) throw new Error('pedido desconhecido: ' + m.cmd);
      process.parentPort.postMessage({ id: m.id, ok: true, resultado: r() });
    } catch (e) { process.parentPort.postMessage({ id: m.id, ok: false, erro: String(e && e.message || e).slice(0, 2000) }); }
  });
} else if (require.main === module) {
  const m = abrirMotor(process.argv[2]);
  console.log('abriu em', m.abriuEm, 'ms · PoB', m.info.tag);
  const r = process.argv[3] ? m.calcular(fs.readFileSync(process.argv[3], 'utf8')) : m.vazia();
  const s = r.saida;
  console.log(JSON.stringify({ classe: r.classe, nivel: r.nivel, habilidade: r.habilidade, vida: s.Life, mana: s.Mana, espirito: s.Spirit, evasao: s.Evasion, armadura: s.Armour, es: s.EnergyShield, dps: s.TotalDPS, combinado: s.CombinedDPS, fogo: s.FireResist, chaves: Object.keys(s).length }));
}
