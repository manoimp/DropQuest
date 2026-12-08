// Testes rápidos sem abrir o app: node scripts/check.js
const assert = require('assert');
const vm = require('vm');

// sintaxe de todos os arquivos do app (processo principal e telas): um erro aqui deixa o painel em branco
for (const pasta of ['src', 'src/renderer']) {
  const dir = require('path').join(__dirname, '..', pasta);
  for (const f of require('fs').readdirSync(dir).filter(f => f.endsWith('.js'))) {
    try { new vm.Script(require('fs').readFileSync(require('path').join(dir, f), 'utf8'), { filename: f }); }
    catch (e) { console.error('ERRO DE SINTAXE em ' + pasta + '/' + f + ': ' + e.message); process.exit(1); }
  }
}
const path = require('path');
const fs = require('fs');
const { Campanha } = require('../src/campanha');
const { lerLinha } = require('../src/logwatcher');
const dados = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'campanha.json'), 'utf8'));

// leitor de linhas (formato real do Client.txt)
assert.deepStrictEqual(lerLinha('2026/06/13 12:18:41 484687359 7fbd1225 [INFO Client 3688] [SCENE] Set Source [The Grelwood]').nome, 'The Grelwood');
assert.strictEqual(lerLinha('2026/06/13 12:18:41 484687343 7fbd1225 [INFO Client 3688] [SCENE] Set Source [(null)]'), null);
assert.strictEqual(lerLinha('2026/06/13 12:18:40 484686578 2caa233f [DEBUG Client 3688] Generating level 65 area "HideoutArenaIncursion" with seed 1').nivelArea, 65);
const n = lerLinha('2026/06/13 12:00:00 1 2 [INFO Client 3688] : Fulano (Mercenary) is now level 12');
assert.strictEqual(n.nivel, 12); assert.strictEqual(n.classe, 'Mercenary');

// campanha: avança pelas áreas, ignora cidade, aceita PT, trata área repetida
const c = new Campanha(dados);
assert.ok(!c.entrou('Clearfell')); assert.strictEqual(c.passo, 0);   // primeira área: sem mudar de passo
assert.ok(!c.inicio);                                                 // e o tempo NÃO começa sozinho
assert.ok(!c.entrou('Clearfell Encampment'));
assert.ok(c.entrou('The Grelwood')); assert.strictEqual(c.passo, 1);
assert.ok(c.entrou('O Vale Vermelho')); assert.strictEqual(c.passo, 2);
c.entrou('The Grim Tangle'); c.entrou('Cemetery of the Eternals'); assert.strictEqual(c.passo, 4);
c.entrou('Mausoleum of the Praetor'); assert.strictEqual(c.passo, 5);
c.entrou('Cemetery of the Eternals'); assert.strictEqual(c.passo, 6);
assert.ok(!c.entrou('Hideout Aleatório'));
c.ir(0, 14); assert.ok(c.entrou('Vastiri Outskirts')); assert.strictEqual(c.ato, 1);
c.voltar(); assert.strictEqual(c.ato, 0); assert.strictEqual(c.passo, 14);
assert.strictEqual(c.feitos.size, 14);
assert.ok(!c.inicio && !Object.keys(c.marcas).length);              // sem registro do jogador, nada de tempo

// speedrun: só começa na primeira marcação; depois marca sozinho pelo log e pelo atalho
const s1 = new Campanha(dados, { cronometro: true });
s1.entrou('Clearfell', 1000); s1.entrou('The Grelwood', 2000);
assert.ok(!s1.inicio);
assert.strictEqual(s1.iniciar(3000), 'inicio'); assert.strictEqual(s1.inicio, 3000); assert.strictEqual(s1.passo, 1);   // Iniciar não avança a quest
s1.entrou('The Red Vale', 5000); assert.strictEqual(s1.marcas['a1:1'], 2000);   // marcação automática pelo log
s1.marcar(6000); assert.strictEqual(s1.marcas['a1:2'], 3000); assert.strictEqual(s1.passo, 3);   // pelo atalho
s1.voltar(); assert.strictEqual(s1.passo, 2); assert.strictEqual(s1.marcas['a1:2'], 3000);       // seta só corrige
const s0 = new Campanha(dados, { cronometro: false });
assert.strictEqual(s0.iniciar(1000), 'desligado'); assert.ok(!s0.inicio);          // speedrun desligado: nada conta

// waypoint: cidade de outro ato muda o ato na hora e volta para onde você parou naquele ato
const cw = new Campanha(dados);
cw.entrou('The Grelwood'); cw.entrou('The Red Vale'); assert.strictEqual(cw.ato, 0); assert.strictEqual(cw.passo, 2);
assert.ok(cw.entrou('Ardura Caravan')); assert.strictEqual(cw.ato, 1); assert.strictEqual(cw.passo, 0);
cw.entrou('Mawdun Quarry'); const p2 = cw.passo;
assert.ok(cw.entrou('Clearfell Encampment')); assert.strictEqual(cw.ato, 0); assert.strictEqual(cw.passo, 2);
assert.ok(cw.entrou('Caravana Ardura')); assert.strictEqual(cw.ato, 1); assert.strictEqual(cw.passo, p2);
assert.ok(!cw.entrou('Ardura Caravan'));                    // a cidade do próprio ato não muda nada
assert.ok(cw.entrou('Kingsmarch')); assert.strictEqual(cw.ato, 3);
// waypoint para uma área longe (outro ato) também leva direto para ela
assert.ok(cw.entrou('The Grelwood')); assert.strictEqual(cw.ato, 0); assert.strictEqual(cw.passo, 1);

// pausar e continuar: o tempo parado não conta
const sp = new Campanha(dados, { cronometro: true }); sp.iniciar(1000);
sp.pausar(5000); sp.continuar(9000);
assert.strictEqual(sp.inicio, 5000);                       // 4 s parado: o início andou 4 s
sp.marcar(10000); assert.strictEqual(sp.marcas['a1:0'], 5000);

// fim da campanha: no último passo, entrar em Oriath encerra a corrida
const cf = new Campanha(dados, { cronometro: true }); cf.iniciar(1000);
const ua = dados.atos.length - 1; cf.ir(ua, dados.atos[ua].passos.length - 1, 5000);
assert.strictEqual(cf.entrou('Oriath', 9000), 'fim');
assert.ok(cf.parciais()[dados.atos[ua].id] === 8000);

// cronômetro do mapa: grava sozinho ao sair, cidade não conta, pausar/parar/zerar
const { TimerMapa } = require('../src/timer-mapa');
const tm = new TimerMapa();
tm.entrou('Clearfell', false, 0);
tm.entrou('Clearfell Encampment', true, 60000);             // 60 s no mapa, vai para a cidade
assert.strictEqual(tm.tempo(90000), 60000);                 // na cidade o tempo fica parado
tm.entrou('Clearfell', false, 100000);                      // volta: continua de 60 s
assert.strictEqual(tm.tempo(110000), 70000);
let g = tm.entrou('The Grelwood', false, 120000);           // sai para outra área: grava 80 s
assert.strictEqual(g.tempo, 80000); assert.strictEqual(g.como, 'auto'); assert.strictEqual(tm.recordes.Clearfell.melhor, 80000);
tm.pausar(130000); assert.strictEqual(tm.tempo(200000), 10000); tm.continuar(200000); assert.strictEqual(tm.tempo(205000), 15000);
g = tm.parar(210000); assert.strictEqual(g.tempo, 20000); assert.strictEqual(g.como, 'manual');
assert.strictEqual(tm.entrou('The Red Vale', false, 300000), null);   // parado: trocar de mapa não liga nem grava
assert.ok(!tm.rodando()); assert.strictEqual(tm.estado(310000).area, 'The Grelwood');
tm.continuar(320000);                                                 // ▶: começa do zero no mapa atual
assert.strictEqual(tm.estado(325000).area, 'The Red Vale'); assert.strictEqual(tm.tempo(325000), 5000);
tm.zerar(330000);                                                     // ↺: 0:00 e parado
assert.ok(!tm.rodando()); assert.strictEqual(tm.tempo(400000), 0);
assert.strictEqual(tm.entrou('The Grelwood', false, 410000), null); assert.ok(!tm.rodando());   // continua parado
tm.continuar(420000); g = tm.entrou('Clearfell', false, 432000);      // ▶ em Grelwood, 12 s, sai: grava
assert.strictEqual(tm.recordes['The Grelwood'].melhor, 12000); assert.strictEqual(g.ref, 20000); assert.ok(g.recorde);
tm.pausar(433000); assert.strictEqual(tm.entrou('Mud Burrow', false, 440000), null);   // pausado: o mapa novo espera o ▶
assert.ok(!tm.rodando()); tm.continuar(450000); assert.strictEqual(tm.tempo(452000), 2000);

// corrida: Iniciar / Marcar / Pausar / Parar / Resetar
const cr = new Campanha(dados, { cronometro: true });
cr.marcar(500); assert.strictEqual(cr.passo, 1); assert.ok(!cr.inicio);            // Marcar sem corrida: só avança a quest
cr.iniciar(1000); assert.strictEqual(cr.passo, 1); assert.strictEqual(cr.inicio, 1000);   // Iniciar: não avança
assert.strictEqual(cr.iniciar(1500), null);                                          // Iniciar de novo: nada
cr.marcar(4000); assert.strictEqual(cr.marcas['a1:1'], 3000); assert.strictEqual(cr.passo, 2);
cr.alternarPausa(5000); cr.marcar(7000); assert.strictEqual(cr.passo, 3); assert.ok(!('a1:2' in cr.marcas));   // pausada: avança sem tempo
cr.alternarPausa(9000); assert.strictEqual(cr.inicio, 5000);                         // continuou: 4 s de pausa
cr.parar(11000); assert.ok(cr.parado); assert.strictEqual(cr.temposAto.a1.fim, 11000);
cr.iniciar(20000); assert.ok(!cr.parado); assert.strictEqual(cr.inicio, 20000); assert.ok(!cr.temposAto.a1.fim);   // parada: começa outra do zero
cr.resetar(); assert.ok(!cr.inicio && !cr.parado && !cr.pausa);

// crafting: as regras de cada currency (sorteios com semente fixa)
{
  const { CraftMotor } = require('../src/renderer/craft-motor');
  const CD = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'craft.json'), 'utf8'));
  const M = CraftMotor(CD);
  let sem = 7; const rng = () => { sem |= 0; sem = sem + 0x6D2B79F5 | 0; let t = Math.imul(sem ^ sem >>> 15, 1 | sem); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const bi = n => CD.bases.findIndex(b => b.nome.en === n);
  const lado = m => M.MODS[m.id].lado;
  const anel = bi('Gold Ring'); assert.ok(anel >= 0);
  let it = M.novo(anel, 82), r;
  const el = M.elegiveis({ ...it, raridade: 'magic' }); assert.ok(el.length > 10); assert.ok(Math.abs(el.reduce((s, x) => s + x.chance, 0) - 1) < 1e-9);
  r = M.aplicar(it, 'transmute', { rng }); assert.ok(r.ok); it = r.item; assert.strictEqual(it.raridade, 'magic'); assert.strictEqual(it.mods.length, 1);
  r = M.aplicar(it, 'augment', { rng }); assert.ok(r.ok); it = r.item; assert.strictEqual(it.mods.length, 2); assert.notStrictEqual(lado(it.mods[0]), lado(it.mods[1]));
  assert.ok(!M.aplicar(it, 'augment', { rng }).ok);                                   // mágico cheio
  r = M.aplicar(it, 'regal', { rng }); it = r.item; assert.strictEqual(it.raridade, 'rare'); assert.strictEqual(it.mods.length, 3);
  r = M.aplicar(it, 'exalt', { rng, omens: ['omen-of-sinistral-exaltation'] }); assert.deepStrictEqual(r.usados, ['omen-of-sinistral-exaltation']);
  assert.strictEqual(lado(r.item.mods[r.item.mods.length - 1]), 'prefix'); it = r.item;
  while (M.aplicar(it, 'exalt', { rng }).ok) it = M.aplicar(it, 'exalt', { rng }).item;
  assert.strictEqual(it.mods.length, 6); assert.strictEqual(it.mods.filter(m => lado(m) === 'prefix').length, 3);   // 3 prefixos + 3 sufixos
  const fam = it.mods.flatMap(m => M.MODS[m.id].familia); assert.strictEqual(new Set(fam).size, fam.length);       // sem família repetida
  r = M.aplicar(it, 'chaos', { rng }); assert.strictEqual(r.item.mods.length, 6);
  r = M.aplicar(it, 'annul', { rng, omens: ['omen-of-greater-annulment'] }); assert.strictEqual(r.item.mods.length, 4); it = r.item;
  r = M.aplicar(it, 'fracture', { rng }); assert.strictEqual(r.item.mods.filter(m => m.fraturado).length, 1); it = r.item;
  const fr = it.mods.find(m => m.fraturado); r = M.aplicar(it, 'divine', { rng }); assert.deepStrictEqual(r.item.mods.find(m => m.fraturado).v, fr.v);   // fraturado não muda
  for (let k = 0; k < 6; k++) { r = M.aplicar(it, 'annul', { rng }); if (r.ok) it = r.item; }
  assert.ok(it.mods.some(m => m.fraturado));                                           // a anulação não tira o fraturado
  // Perfect: só modificadores de nível 50+
  const gc = CD.acoes.find(a => a.op === 'exalt' && a.min >= 50).id; let rr = M.novo(anel, 82); rr = M.aplicar(rr, 'alchemy', { rng }).item;
  r = M.aplicar(rr, gc, { rng }); if (r.ok) assert.ok(M.MODS[r.item.mods[r.item.mods.length - 1].id].nivel >= 50);
  // texto com valores (sem chaves sobrando)
  assert.ok(it.mods.every(m => M.linhas(M.MODS[m.id], m.v, 'pt').every(l => !/[{}]/.test(l))));
  // essence: mágico vira raro com o modificador garantido
  const corpo = CD.bases.findIndex(b => b.cls === 'body-armours' && b.mods.length); const ess = CD.acoes.find(a => a.op === 'essence-upgrade' && (a.garantidos || []).some(([, bs]) => bs.includes(corpo)));
  let ar = M.aplicar(M.novo(corpo, 82), 'transmute', { rng }).item; r = M.aplicar(ar, ess.id, { rng });
  assert.ok(r.ok); assert.strictEqual(r.item.raridade, 'rare'); assert.ok(r.item.mods.some(m => ess.garantidos.some(([ms]) => ms.includes(m.id))));
  // Abismo: osso põe um profano escondido, o Poço das Almas mostra opções, escolher uma vira modificador
  const arma = CD.bases.findIndex(b => b.cls === 'two-hand-maces' && b.mods.length); const osso = CD.acoes.find(a => a.op === 'desecrate' && a.alvo === 'weapon');
  let w = M.aplicar(M.novo(arma, osso.max || 60), 'alchemy', { rng }).item; if (w.mods.length > 5) w = M.aplicar(w, 'annul', { rng }).item;
  r = M.aplicar(w, osso.id, { rng }); assert.ok(r.ok, r.msg); w = r.item; assert.ok(w.mods.some(m => m.oculto));
  r = M.aplicar(w, 'reveal', { rng }); assert.ok(r.ok && r.opcoes.length >= 1, 'opções do Poço'); w = r.item;
  r = M.escolherReveal(w, r.opcoes[0], rng); assert.ok(r.ok); assert.ok(!r.item.mods.some(m => m.oculto) && r.item.mods.some(m => m.profano));
  // conferência das regras (auditoria 08/12): profano escondido não sai no Caos/Anulação, osso certo para cada base,
  // osso antigo (40+) só dá opções de nível 40+, Artífice só em arma marcial/varinha/cajado/armadura
  let pz = M.aplicar(M.novo(arma, 60), 'alchemy', { rng }).item; while (pz.mods.length > 4) pz = M.aplicar(pz, 'annul', { rng }).item;
  pz = M.aplicar(pz, osso.id, { rng }).item;
  for (let k = 0; k < 8; k++) { const r2 = M.aplicar(pz, 'chaos', { rng }); if (r2.ok) pz = r2.item; }
  assert.ok(pz.mods.some(m => m.oculto), 'o Caos não pode tirar o profano escondido');
  const cranio = CD.acoes.find(a => a.alvo === 'jewel'), joia = CD.bases.findIndex(b => b.cls === 'jewels' && b.mods.length);
  assert.ok(!M.aplicar(M.aplicar(M.novo(anel, 82), 'alchemy', { rng }).item, cranio.id, { rng }).ok, 'crânio não serve em anel');
  const jr = M.aplicar(M.aplicar(M.novo(joia, 82), 'alchemy', { rng }).item, 'annul', { rng }).item;   // joia rara: 2+2, abre espaço
  assert.ok(M.aplicar(jr, cranio.id, { rng }).ok, 'crânio serve em joia');
  const cetro = CD.bases.findIndex(b => b.cls === 'sceptres' && b.mods.length);
  assert.ok(!M.aplicar(M.novo(cetro, 82), 'gear:artificers-orb', { rng }).ok, 'Artífice não serve em cetro');
  assert.ok(M.aplicar(M.novo(arma, 82), 'gear:artificers-orb', { rng }).ok, 'Artífice serve em maça');
  assert.ok(!M.aplicar(M.aplicar(M.novo(anel, 82), 'transmute', { rng }).item, 'gear:artificers-orb', { rng }).ok, 'anel não tem soquete');
  // espelhado e corrompido travam o item
  assert.ok(!M.aplicar(M.aplicar(it, 'gear:mirror-of-kalandra', { rng }).item, 'exalt', { rng }).ok);
  assert.ok(M.aplicar(it, 'vaal', { rng }).item.corrompido);
}

// builds: todas abrem
for (const f of fs.readdirSync(path.join(__dirname, '..', 'data', 'builds'))) JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'builds', f), 'utf8'));

console.log('ok: leitor do log, cronômetro do mapa, crafting, campanha (' + dados.atos.reduce((s, a) => s + a.passos.length, 0) + ' passos) e builds');
