// Testes rápidos sem abrir o app: node scripts/check.js
const assert = require('assert');
const vm = require('vm');

// sintaxe de todos os arquivos do app (processo principal e telas): um erro aqui deixa o painel em branco
for (const pasta of ['src', 'src/renderer']) {
  const dir = require('path').join(__dirname, '..', pasta);
  for (const f of require('fs').readdirSync(dir).filter(f => f.endsWith('.js'))) {
    const cod = require('fs').readFileSync(require('path').join(dir, f), 'utf8');
    // módulo (import/export, como o guia-avatar.js): confere a sintaxe como módulo
    if (/^import .* from /m.test(cod)) { const r = require('child_process').spawnSync(process.execPath, ['--input-type=module', '--check'], { input: cod, encoding: 'utf8' }); if (r.status !== 0) { console.error('ERRO DE SINTAXE em ' + pasta + '/' + f + ': ' + r.stderr.split(String.fromCharCode(10)).slice(0, 5).join(' ')); process.exit(1); } continue; }
    try { new vm.Script(cod, { filename: f }); }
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
  // joias únicas: caem não identificadas; só o Pergaminho de Sabedoria e a Vaal servem; ao identificar, sorteia as linhas
  { const U = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'unicos.json'), 'utf8')); const MU = CraftMotor({ ...CD, unicos: U.unicos, poolsUnicos: U.pools });
    assert.ok(U.unicos.length >= 13);
    let j = MU.novoUnico('megalomaniac-diamond', 82); assert.ok(j.naoId && j.corrompido);
    assert.strictEqual(MU.aplicar(j, 'exalt', { rng }).msg, 'corrompido');
    const id = MU.aplicar(j, 'identify', { rng }); assert.ok(id.ok); assert.strictEqual(id.item.uLinhas.length, 3); assert.ok(!MU.aplicar(id.item, 'identify', { rng }).ok);
    let a2 = MU.novoUnico('the-adorned-diamond', 82); assert.strictEqual(MU.aplicar(a2, 'exalt', { rng }).msg, 'nao-identificado');
    const v = MU.aplicar(a2, 'vaal', { rng }); assert.ok(v.ok && v.item.corrompido && v.item.naoId);
    const i2 = MU.aplicar(v.item, 'identify', { rng }); assert.ok(i2.ok && /\d+%/.test(i2.item.uLinhas.map(l => l.en).join(' '))); }
  // Presságio da Putrefação: o osso troca tudo por profanos ocultos (até 6), corrompe, e o Poço das Almas revela mesmo corrompido
  { const kris = bi('Kris Knife'); let k = M.novo(kris, 82);
    for (const op of ['transmute', 'augment', 'regal']) k = M.aplicar(k, op, { rng }).item;
    const osso = CD.acoes.find(x => x.nome.en === 'Ancient Jawbone').id;
    const rp = M.aplicar(k, osso, { rng, omens: ['omen-of-putrefaction'] }); assert.ok(rp.ok, JSON.stringify(rp)); assert.deepStrictEqual(rp.usados, ['omen-of-putrefaction']);
    assert.strictEqual(rp.item.mods.length, 6); assert.ok(rp.item.mods.every(m => m.oculto && m.profano)); assert.ok(rp.item.corrompido);
    const rv = M.aplicar(rp.item, CD.acoes.find(x => x.op === 'reveal').id, { rng }); assert.ok(rv.ok, JSON.stringify(rv).slice(0, 200));
    assert.ok(!M.aplicar(rp.item, 'exalt', { rng }).ok); }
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

// Crafting: calculadora (regras do PoE2) e clonar item (texto do Ctrl+C do jogo)
{
  const DC = require('../data/craft.json');
  const MC = require('../src/renderer/craft-motor.js').CraftMotor(DC);
  const CC = require('../src/renderer/craft-calc.js').CraftCalc(DC, MC);
  const XC = require('../src/renderer/craft-texto.js').CraftTexto(DC, MC);
  const maca = DC.bases.findIndex(b => b.nome.en === 'Plated Mace');
  const it = MC.novo(maca, 79); it.raridade = 'rare'; it.qualidade = 20;
  it.mods = [{ id: 'LocalAddedPhysicalDamage4', v: [10, 18] }, { id: 'LocalIncreasedPhysicalDamagePercent5', v: [120] }, { id: 'LocalIncreasedAttackSpeed3', v: [12] }];
  const c = CC.item(it);
  // conferido com o Solved Exile (Live 0.5) e o Path of Building PoE2: qualidade multiplica à parte
  assert.deepStrictEqual(c.arma.phys, [74, 148]);                 // (18+10)×2,2×1,2 e (38+18)×2,2×1,2
  assert.strictEqual(c.arma.aps, 1.57);                           // 1,4 × 1,12
  assert.strictEqual(c.arma.crit, 5);                             // sem crítico local aqui
  assert.strictEqual(c.arma.dps, 174.3);                          // (74+148)/2 × 1,57 (Solved Exile: 174.3 DPS)
  assert.strictEqual(c.armaBase.dps, 39.2);
  assert.ok(c.arma.dps > c.armaBase.dps);
  const veste = DC.bases.findIndex(b => b.nome.en === 'Pilgrim Vestments');
  const v = MC.novo(veste, 80); v.qualidade = 20; v.raridade = 'magic'; v.mods = [{ id: 'LocalBaseArmourAndEnergyShield1', v: [10, 6] }];
  assert.deepStrictEqual([CC.item(v).defesa.armour, CC.item(v).defesa.es], [42, 26]);   // (25+10)×1,2 e (16+6)×1,2
  v.mods.push({ id: 'LocalArmourAndEnergyShieldAndStunThreshold1', v: [15, 12] });
  assert.deepStrictEqual([CC.item(v).defesa.armour, CC.item(v).defesa.es], [48, 30]);   // ×1,15×1,2: Solved Exile deu 48 e 30
  // conjunto: resistências somadas e limite 75
  const anel = DC.bases.findIndex(b => b.nome.en === 'Gold Ring');
  const a1 = MC.novo(anel, 80); a1.raridade = 'rare'; a1.mods = [{ id: 'FireResist1', v: [40] }, { id: 'IncreasedLife1', v: [15] }];
  const t = CC.conjunto([a1, { ...a1 }]);
  assert.strictEqual(t.res.fire, 80); assert.strictEqual(t.life, 30); assert.strictEqual(t.resMax.fire, 75);
  // clonar: base, raridade, nível, qualidade, soquetes, fraturado e linha desconhecida
  const txt = ['Item Class: One Hand Maces', 'Rarity: Rare', 'Doom Knuckle', 'Plated Mace', '--------', 'Quality: +20% (augmented)', 'Physical Damage: 67-134 (augmented)', '--------',
    'Requires: Level 33, 54 Str', '--------', 'Sockets: S S ', '--------', 'Item Level: 79', '--------', 'Adds 10 to 18 Physical Damage', '120% increased Physical Damage',
    '+1.25% to Critical Hit Chance', '+45 to maximum Life', '12% increased Attack Speed (fractured)', '--------', 'Corrupted'].join('\n');
  const r = XC.ler(txt);
  assert.ok(r.ok); assert.strictEqual(r.item.base, maca); assert.strictEqual(r.item.raridade, 'rare'); assert.strictEqual(r.item.ilvl, 79);
  assert.strictEqual(r.item.qualidade, 20); assert.strictEqual(r.item.soquetes, 2); assert.ok(r.item.corrompido);
  assert.deepStrictEqual(r.item.mods.map(m => m.id), ['LocalAddedPhysicalDamage4', 'LocalIncreasedPhysicalDamagePercent5', 'LocalCriticalStrikeChance1', 'LocalIncreasedAttackSpeed3']);
  assert.deepStrictEqual(r.item.mods[2].v, [125]); assert.ok(r.item.mods[3].fraturado);
  assert.deepStrictEqual(r.item.extras, ['+45 to maximum Life']);          // vida não sai em maça: fica como texto
  assert.deepStrictEqual(CC.item(r.item).arma.phys, [74, 148]);           // o clone dá o mesmo dano do Solved Exile
  assert.strictEqual(XC.ler('qualquer coisa').ok, false);
  // Ctrl+Alt+C (Advanced Item Description): faixa colada no número, cabeçalho { Prefix/Suffix Modifier (Tier) }, runa no soquete
  const av = XC.ler(['Item Class: One Hand Maces', 'Rarity: Rare', 'Doom Knuckle', 'Plated Mace', '--------', 'Sockets: S S', '--------', 'Item Level: 82', '--------',
    'Adds 13 to 16 Fire Damage (rune)', '--------', '{ Prefix Modifier "Tyrannical" (Tier: 2) — Damage, Physical, Attack }', '162(155-169)% increased Physical Damage',
    '{ Prefix Modifier "Mystic" (Tier: 1) }', 'Grants 3 Mystery Power', '{ Suffix Modifier "of the Titan" (Tier: 1) — Attribute }', '+32(31-33) to Strength'].join('\n'));
  assert.ok(av.ok); assert.deepStrictEqual(av.item.mods.map(m => [m.id, m.v[0], m.tierJogo]), [['LocalIncreasedPhysicalDamagePercent7', 162, 2], ['Strength8', 32, 1]]);
  assert.deepStrictEqual(av.item.afixosTexto.map(a => [a.lado, a.tier, a.linhas[0]]), [['prefix', 1, 'Grants 3 Mystery Power']]);
  assert.deepStrictEqual(av.item.runas, ['greater-desert-rune']); assert.strictEqual(av.item.soquetes, 2); assert.deepStrictEqual(av.item.extras, []);
  assert.strictEqual(XC.ler('Item Class: Life Flasks\nRarity: Magic\nUltimate Life Flask').msg, 'frasco');
}

// Drop Builder → HUD: título do conjunto no PoB decide o ato ou a fase; árvore e gemas andam juntas pelo título
{
  const { converter, atoDoTitulo } = require('../src/builder/para-hud');
  assert.strictEqual(atoDoTitulo('Act 2'), 'a2'); assert.strictEqual(atoDoTitulo('ato 6'), 'a6'); assert.strictEqual(atoDoTitulo('Interlude'), null);
  assert.strictEqual(atoDoTitulo('Endgame'), null); assert.strictEqual(atoDoTitulo('Act 9'), null);
  const arvore = { ids: { no_a: 10, no_b: 20, no_c: 30 } }, gemas = { SkillGemX: { n: 'Lightning Arrow', i: 'Art/2DArt/SkillIcons/X' }, SupportY: { n: 'Lightning Penetration', i: 'Art/2DItems/Gems/Y' } };
  const g = (n, sup, fonte) => ({ fonte, ativo: true, gemas: [{ nome: n, suporte: false, ativa: true }, ...(sup ? [{ nome: sup, suporte: true, ativa: true }] : [])] });
  // vários conjuntos: Act 1 e Endgame; o grupo de item (habilidade da arma) fica de fora
  let r = converter({ classe: 'Ranger', arvores: [{ titulo: 'Act 1', nos: [[10, 0]] }, { titulo: 'Endgame', nos: [[10, 0], [20, 1], [99, 0]] }],
    conjuntos: [{ titulo: 'Act 1', grupos: [g('Lightning Arrow', 'Lightning Penetration'), g('Bow Shot', null, 'Item')] }, { titulo: 'Endgame', grupos: [g('Lightning Arrow')] }] }, { nome: 'Teste Arco', arvore, gemas });
  assert.deepStrictEqual(Object.keys(r.build.atos), ['a1']); assert.strictEqual(r.build.endgame[0].titulo, 'Endgame');
  assert.deepStrictEqual(r.build.arvore.a1, [['no_a', 0]]); assert.deepStrictEqual(r.build.endgame[0].passivas, [['no_a', 0], ['no_b', 1]]);   // nó desconhecido sai
  assert.strictEqual(r.build.atos.a1.length, 1); assert.strictEqual(r.build.atos.a1[0].id, 'SkillGemX'); assert.strictEqual(r.build.atos.a1[0].suportes[0].id, 'SupportY');
  assert.strictEqual(r.build.id, 'dropbuilder-teste-arco'); assert.strictEqual(r.faseInicial, null);
  // um conjunto só, sem título: vira uma fase única já escolhida
  r = converter({ arvores: [{ titulo: '', nos: [[30, 0]] }], conjuntos: [{ titulo: '', grupos: [g('Lightning Arrow')] }] }, { nome: 'Só uma', arvore, gemas });
  assert.strictEqual(r.build.endgame.length, 1); assert.strictEqual(r.faseInicial, 'eg0'); assert.deepStrictEqual(r.build.endgame[0].passivas, [['no_c', 0]]);
}

// Drop Atlas: começa no mapa gerado, pausa no esconderijo, fecha no próximo mapa; anterior até 5, depois médias 5/10/15/20
{
  const { MapDevice, ehMapa } = require('../src/map-device');
  assert.ok(ehMapa('MapBluff') && !ehMapa('HideoutFelled') && !ehMapa('G1_1'));
  const md = new MapDevice(), S = 1000, M = 60 * S;
  let h = 0;
  const roda = (min, esconde = 0) => { md.gerou('MapBluff', 70, h); md.entrou('Bluff', h); h += min * M; if (esconde) { md.entrou('Felled Hideout', h); h += esconde * M; md.entrou('Bluff', h); } };
  assert.strictEqual(md.gerou('HideoutFelled', 1, 0), null); assert.strictEqual(md.atual, null);   // esconderijo não é mapa
  roda(4, 10);                                     // 4 min no mapa + 10 no esconderijo (não conta)
  h += 2 * M; roda(5);                             // fecha o 1º mapa: 6 min (4 + 2 depois de voltar)
  let r = md.d.runs[0]; assert.strictEqual(r.tempo, 6 * M); assert.strictEqual(r.cor, 'verde'); assert.strictEqual(r.refTipo, 'primeiro');
  roda(3); r = md.d.runs[1]; assert.strictEqual(r.tempo, 5 * M); assert.strictEqual(r.cor, 'verde'); assert.strictEqual(r.ref, 6 * M);   // abaixo do anterior
  roda(4); r = md.d.runs[2]; assert.strictEqual(r.cor, 'verde');           // 3 < 5
  roda(4); r = md.d.runs[3]; assert.strictEqual(r.cor, 'vermelho');        // 4 > 3
  roda(10); r = md.d.runs[4]; assert.strictEqual(r.tempo, 4 * M); assert.strictEqual(r.cor, 'verde');   // 5º: 4 = anterior (4)
  assert.strictEqual(md.referencia(5).tipo, 'media'); assert.strictEqual(md.referencia(5).valor, Math.round((6 + 5 + 3 + 4 + 4) * M / 5));
  roda(4); r = md.d.runs[5]; assert.strictEqual(r.tempo, 10 * M); assert.strictEqual(r.refN, 5); assert.strictEqual(r.cor, 'vermelho');   // 10 > média 4,4
  roda(5); r = md.d.runs[6]; assert.strictEqual(r.cor, 'verde');           // 4 < 4,4
  for (let i = 0; i < 30; i++) roda(5);
  assert.strictEqual(md.referencia(md.sessao().length).n, 20);              // para em 20
  md.gerou('MapBluff', 70, h); md.entrou('Bluff', h); h += 5 * S; md.gerou('MapAzmerian', 70, h);   // 5 s: não conta
  assert.strictEqual(md.d.runs.length, 38);   // o último de 5 min fecha; o de 5 s não entra
  // voltar ao mesmo mapa (mesmo seed) continua o mesmo mapa; seed diferente = mapa novo
  const n0 = md.d.runs.length;
  md.gerou('MapCaldera', 80, h, '3390186699'); md.entrou('Caldera', h); h += 3 * M; md.entrou('Felled Hideout', h); h += M;
  md.gerou('MapCaldera', 80, h, '3390186699'); md.entrou('Caldera', h); h += 2 * M;
  assert.strictEqual(md.d.runs.length, n0); assert.strictEqual(md.tempoAtual(h), 5 * M);   // um mapa só, 3 + 2 min
  md.gerou('MapCaldera', 80, h, '999'); assert.strictEqual(md.d.runs.length, n0 + 1); assert.strictEqual(md.d.runs[n0].tempo, 5 * M);
  md.novaSessao(h); assert.strictEqual(md.sessao().length, 0); assert.strictEqual(md.referencia(0).tipo, 'primeiro');
}

// builds: todas abrem
for (const f of fs.readdirSync(path.join(__dirname, '..', 'data', 'builds'))) JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'builds', f), 'utf8'));

// guia (Jarvimp): perguntas reais caem na tela certa e "o que é X" acha o termo do jogo
for (const t of ['teste-guia.js', 'teste-glossario.js']) {
  const r = require('child_process').spawnSync(process.execPath, [path.join(__dirname, t)], { encoding: 'utf8' });
  if (r.status !== 0 || /esperado/.test(r.stdout)) { console.log(r.stdout); throw new Error('guia: ' + t + ' falhou'); }
}

// níveis do jogador: quem já usava fica no Avançado (tudo liberado); Iniciante não vê o Atlas, mas pode destrancar
{
  const N = require('../src/niveis');
  assert.strictEqual(N.normalizar(undefined), 'avancado'); assert.strictEqual(N.normalizar('xyz'), 'avancado');
  // o Avançado vê tudo o que já existia; as telas feitas para o Iniciante nem aparecem para ele (não ficam com cadeado)
  for (const tl of [...Object.keys(N.TELAS), ...N.SEMPRE]) assert.notStrictEqual(N.mostrar(undefined, tl), 'trancada', 'avançado não tem cadeado em ' + tl);
  for (const tl of ['campanha', 'builds', 'mapas', 'builder', 'craft', 'mecanicas', 'economia', 'glossario', 'ajustes', 'apoio']) assert.ok(N.podeVer(undefined, tl), 'avançado vê ' + tl);
  assert.strictEqual(N.mostrar('avancado', 'inicio'), 'oculta'); assert.strictEqual(N.mostrar('iniciante', 'inicio'), 'ver'); assert.strictEqual(N.mostrar('iniciante', 'builder'), 'trancada');
  assert.strictEqual(N.telaInicial('iniciante'), 'inicio'); assert.strictEqual(N.telaInicial(undefined), 'campanha');
  assert.ok(!N.podeVer('iniciante', 'mapas') && !N.podeVer('iniciante', 'builder') && N.podeVer('iniciante', 'campanha'));
  assert.ok(N.podeVer('iniciante', 'mapas', ['mapas']) && !N.podeVer('intermediario', 'builder') && N.podeVer('intermediario', 'mapas'));
  for (const n of N.NIVEIS) for (const tl of N.SEMPRE) assert.ok(N.podeVer(n, tl), n + ' sempre vê ' + tl);
  assert.deepStrictEqual(N.limparLiberadas(['mapas', 'mapas', 'xyz', 'ajustes', 7]), ['mapas']);
  assert.strictEqual(N.nivelDaTela('builder'), 'avancado'); assert.strictEqual(N.nivelDaTela('mapas'), 'intermediario');
  // as telas da tabela existem no menu do painel
  const html = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'painel.html'), 'utf8');
  for (const tl of [...Object.keys(N.TELAS), 'glossario']) assert.ok(html.includes(`data-guia="${tl}"`), 'menu tem ' + tl);
  // o "oculta" usa o atributo hidden: o CSS do menu (display:flex) não pode passar por cima dele
  assert.ok(/\.nav\[hidden\]\{display:none/.test(fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'glossario.css'), 'utf8')), 'menu esconde .nav[hidden]');
}
// sugestões do Jarvimp (Iniciante): só o log; fala como lembrete; nenhuma sugestão abre tela
{
  const { Contexto, sugerir } = require('../src/sugestoes');
  const cx = new Contexto(), H = 1e6;
  cx.entrou('Clearfell Encampment', true, 2, H);
  for (const [i, a] of ['Clearfell', 'The Grelwood', 'The Red Vale'].entries()) cx.entrou(a, false, 3 + i, H + i * 1000);
  cx.entrou('The Red Vale', false, 5, H + 5000);   // a mesma área de novo (portal): não conta
  cx.marco();
  cx.entrou('Clearfell Encampment', true, 5, H + 9000);
  const e = cx.estado();
  assert.ok(e.cidade && e.visita.niveis === 3 && e.visita.areas === 3 && e.visita.marcos === 1, JSON.stringify(e));
  const r = sugerir({ ini: e, nivel: 5, agora: H + 9000 });
  assert.deepStrictEqual(r.checklist.map(x => x.id), ['passiva', 'gemas', 'quest', 'vendedor']);
  assert.ok(r.falas.length && r.falas.every(f => f.pt && f.en));
  // fora da cidade: o chefe vira lembrete ("se cair"), nunca "o chefe caiu"
  cx.entrou('The Grim Tangle', false, 6, H + 20000);
  const r2 = sugerir({ ini: cx.estado(), nivel: 6, nivelArea: 11, passo: { chefe: 'Rootdredge' }, agora: H + 20000 });
  assert.ok(r2.checklist.length === 0 && r2.falas.some(f => f.id === 'chefe' && /se Rootdredge cair/.test(f.pt)) && r2.falas.some(f => f.id === 'perigo'));
  assert.ok(!JSON.stringify(r2).match(/o chefe caiu|irGuia/i));
  assert.ok(sugerir({}).falas.length === 1, 'sem nada do log: uma dica geral');
  // tópicos do "Tenho uma dúvida": todo id existe no vocabulário do Jarvimp e todo texto tem PT e EN
  const base = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'guia.json'), 'utf8')), ids = new Set(base.intencoes.map(i => i.id));
  const { DUVIDAS } = require('../src/renderer/duvidas-dados');
  for (const c of DUVIDAS) { assert.ok(c.pt && c.en && c.topicos.length); for (const tp of c.topicos) { assert.ok(tp.pt && tp.en && tp.tpt && tp.ten && (tp.id || tp.q), c.id + ': ' + tp.pt); if (tp.id) assert.ok(ids.has(tp.id), 'dúvida aponta para ' + tp.id); } }
}
// Meu farm (Intermediário): contas dos mapas, loot do dia, avisos da build e lembretes
{
  const F = require('../src/farm'), N = require('../src/niveis');
  assert.strictEqual(N.telaInicial('intermediario'), 'farm'); assert.strictEqual(N.mostrar('avancado', 'farm'), 'oculta'); assert.strictEqual(N.mostrar('iniciante', 'farm'), 'oculta'); assert.strictEqual(N.mostrar('intermediario', 'builder'), 'trancada');
  const agora = new Date(2026, 11, 10, 20, 0).getTime(), ontem = agora - 86400e3;
  const runs = [200, 210, 190, 205, 195, 300, 300, 300, 300, 300].map((s, i) => ({ tempo: s * 1000, fim: i < 7 ? agora - i * 6e5 : ontem }));
  const r = F.resumoMapas({ sessao: runs, atual: { nome: 'Map Grove', nivel: 10, tempo: 61000 } }, agora);
  assert.strictEqual(r.media5, 200000); assert.strictEqual(r.difAnt, -100000); assert.strictEqual(r.hojeN, 7); assert.strictEqual(r.atual.nome, 'Map Grove');
  assert.deepStrictEqual(F.resumoMapas(null, agora).hojeN, 0);
  let l = F.registrarLoot(null, { tipo: 'item', nome: 'Anel raro', raridade: 'Rare' }, agora);
  l = F.registrarLoot(l, { tipo: 'preco', preco: { valor: 40, moeda: 'exalted' } }, agora);
  assert.deepStrictEqual(l.itens[0].preco, { valor: 40, moeda: 'exalted' });
  assert.strictEqual(F.lootDeHoje(l, agora).length, 1); assert.strictEqual(F.lootDeHoje(l, agora + 86400e3).length, 0, 'loot zera no dia seguinte');
  const l2 = F.registrarLoot(F.registrarLoot(null, { tipo: 'item', nome: 'Anel' }, agora), { tipo: 'item', nome: 'Anel' }, agora + 3000);
  assert.strictEqual(l2.itens.length, 1, 'Ctrl+D de novo no mesmo item não duplica');
  assert.strictEqual(F.hashCodigo('abc'), F.hashCodigo(' abc ')); assert.notStrictEqual(F.hashCodigo('abc'), F.hashCodigo('abd')); assert.strictEqual(F.hashCodigo(''), '');
  for (let i = 0; i < 40; i++) l = F.registrarLoot(l, { tipo: 'item', nome: 'x' + i }, agora);
  assert.strictEqual(l.itens.length, 30);
  const av = F.avisosBuild({ FireResist: 75, ColdResist: 61, LightningResist: 80 });
  assert.deepStrictEqual(av.map(a => a.id), ['ColdResist']); assert.deepStrictEqual(F.avisosBuild(null), []);
  const lm = F.lembretes({ ...r, ultimo: { tempo: 260000 }, n5: 5, hojeN: 9 }, 'breach', [{ id: 'breach', tendencia: -20 }], 'Breach');
  assert.deepStrictEqual(lm.map(x => x.id), ['lento', 'bau', 'caiu', 'atlas']);
  assert.ok(lm.every(x => x.pt && x.en) && !JSON.stringify(lm).match(/irGuia/));
  assert.strictEqual(F.lembretes(null, null, null)[0].id, 'escolher');
  assert.ok(F.lembretes(null, 'breach', null, 'Breach', false).some(x => x.id === 'criar'), 'sem árvore do Atlas: lembra de Criar estratégia');
  assert.ok(!F.lembretes(null, 'breach', null, 'Breach').some(x => x.id === 'criar'));
  // Meu farm: ciclo 1→5 sem número repetido, Jarvimp 3D (sem lanterna desenhada) e classes com prefixo da tela
  const mf = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'meu-farm.js'), 'utf8');
  for (const n of [1, 2, 3, 4, 5]) assert.strictEqual((mf.match(new RegExp('<span class="fm-n">' + n + '</span>', 'g')) || []).length, 1, 'Meu farm: seção ' + n + ' uma vez só');
  assert.ok(/LanterninhaAvatar\.criar/.test(mf) && /data-fm-criar/.test(mf) && /fm-neon/.test(mf));
  assert.ok(!/['" ](agora|feito)['"]/.test(mf), 'Meu farm: classe global .agora/.feito');
  const i18nF = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'i18n.js'), 'utf8');
  for (const k of ['fmCriarEst', 'fmEtapa1', 'fmEtapa5', 'fmEtTxt0', 'fmJvMontou', 'inTerminei', 'nvcFala1', 'nvcPalavras']) assert.strictEqual((i18nF.match(new RegExp('\\b' + k + ':', 'g')) || []).length, 2, 'i18n ' + k);
  // cartão do Intermediário no mesmo desenho do Avançado (Jarvimp 3D + ícones dos menus + palavras de cada menu)
  const ca = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'cartao-avancado.js'), 'utf8');
  assert.ok(/cartaoIntermediario/.test(ca) && /LanterninhaAvatar\.criar/.test(ca) && /avc-ico/.test(ca));
  assert.ok(/data-in-terminei/.test(fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'inicio.js'), 'utf8')), 'Terminei a campanha');
}
// Receitas de craft: PT e EN em tudo, 3+ passos, custo de 1 a 3, ids únicos
{
  const { RECEITAS } = require('../src/renderer/receitas-dados');
  assert.ok(RECEITAS.length >= 5); assert.strictEqual(new Set(RECEITAS.map(r => r.id)).size, RECEITAS.length);
  for (const r of RECEITAS) { assert.ok(r.pt && r.en && r.quando.pt && r.quando.en && r.dica.pt && r.dica.en && r.custo >= 1 && r.custo <= 3, r.id); assert.ok(r.passos.length >= 3 && r.passos.every(p => p.pt && p.en), r.id); }
  for (const n of ['iniciante', 'intermediario', 'avancado']) assert.ok(require('../src/niveis').podeVer(n, 'receitas'), 'receitas para ' + n);
  const { FAIXAS } = require('../src/renderer/receitas-dados');
  for (const f of FAIXAS) assert.ok(RECEITAS.filter(r => r.nivel === f).length >= 3, 'faixa ' + f);
  assert.ok(RECEITAS.every(r => FAIXAS.includes(r.nivel)));
}
// Fim de jogo (aba do Meu próximo passo): 12 passos em 3 partes de 4, PT e EN em tudo, explicação do "O que é?"
{
  const FJ = require('../src/renderer/fim-de-jogo-dados');
  assert.strictEqual(FJ.PASSOS.length, 12); assert.strictEqual(new Set(FJ.PASSOS.map(p => p.id)).size, 12);
  for (const n of [1, 2, 3]) assert.strictEqual(FJ.PASSOS.filter(p => p.parte === n).length, 4, 'parte ' + n);
  for (const p of FJ.PASSOS) for (const l of ['pt', 'en']) assert.ok(p[l] && p[l].t && p[l].d && p[l].x && p[l].x.length > p[l].d.length, p.id + ' ' + l);
  assert.ok(FJ.PARTES.length === 3 && FJ.PARTES.every(p => p.pt && p.en));
  assert.ok(FJ.FALAS.every(f => f.pt && f.en) && FJ.LEMBRETES.every(f => f.pt.length === 2 && f.en.length === 2));
  assert.ok(/^https:\/\/www\.youtube\.com\/watch\?v=/.test(FJ.VIDEO));
  assert.deepStrictEqual(FJ.PASSOS.filter(p => p.auto).map(p => p.auto), ['atlas', 'mapa', 'tiers']);   // só o que o log confirma
  const i18n = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'i18n.js'), 'utf8');
  for (const k of ['inAbaInicio', 'inAbaFim', 'fjTit', 'fjOque', 'fjJaFiz', 'fjLembretes', 'fjSt_feito', 'fjSt_agora', 'fjSt_afazer']) assert.strictEqual((i18n.match(new RegExp('\\b' + k + ':', 'g')) || []).length, 2, 'i18n ' + k);
  const css = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'inicio.css'), 'utf8');
  assert.ok(/\.fj-grade\{[^}]*grid-template-rows:auto auto 1fr 1fr auto 1fr 1fr auto 1fr 1fr/.test(css), 'caixas do mesmo tamanho');
  assert.ok(/\.in-corpo\.fim \.in-dir\{position:sticky/.test(css), 'Jarvimp acompanha a rolagem');
  assert.ok(!/\bfj-cx \$\{st\}/.test(fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'inicio.js'), 'utf8')), 'classe global .agora');
}
// rodapé "Pergunte ao Jarvimp" e Glossário: toda palavra aponta para um assunto que existe no vocabulário do Jarvimp
{
  const base = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'guia.json'), 'utf8'));
  const ids = new Set(base.intencoes.map(i => i.id));
  const { PALAVRAS } = require('../src/renderer/rodape-palavras');
  for (const [tl, lista] of Object.entries(PALAVRAS)) { assert.ok(lista.length, 'rodapé vazio: ' + tl); for (const [pt, en, id] of lista) assert.ok(pt && en && ids.has(id), `rodapé ${tl}: "${pt}" → ${id}`); }
  const G = require('../src/renderer/glossario');
  const grupos = G.agrupar(base);
  assert.strictEqual(grupos.reduce((n, g) => n + g.itens.length, 0), base.intencoes.length, 'glossário mostra todos os assuntos');
  assert.strictEqual(grupos[0].tela, 'campanha');
  assert.ok(G.buscar(base, 'regx').some(i => i.id === 'regex'), 'busca com erro de digitação');
  assert.ok(G.buscar(base, 'Tábuas').some(i => i.id === 'tabuas'), 'busca com acento');
  assert.strictEqual(G.buscar(base, 'pizza de calabresa').length, 0);
  assert.strictEqual(G.buscar(base, '   ').length, 0);
  // Glossário por jogo: cada palavra fica em um jogo só (PoE2 ou app), e a busca respeita o jogo escolhido
  { const soma = j => G.agrupar(base, j).reduce((n, g) => n + g.palavras, 0);
    assert.strictEqual(soma('poe2') + soma('d4') + soma('app'), grupos.reduce((n, g) => n + g.palavras, 0), 'glossário por jogo soma todas as palavras');
    assert.ok(soma('poe2') > 0 && soma('app') > 0 && soma('d4') === 0);
    assert.ok(G.buscar(base, 'regex', 'poe2').length && !G.buscar(base, 'regex', 'app').length, 'busca só no jogo escolhido');
    assert.strictEqual(G.jogoDaTela('parceiros'), 'app'); assert.strictEqual(G.jogoDaTela('craft'), 'poe2'); }
  // os textos novos existem nas duas línguas
  const i18n = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'i18n.js'), 'utf8');
  for (const k of ['rcFaixa_basico', 'rcFaixa_intermediario', 'rcFaixa_avancado', 'navReceitas', 'rcSub', 'rcTestar', 'rcQuando', 'rcDica', 'rcFala', 'nivelSelo', 'menuAjuda', 'bvNivTit', 'bvNivTxt', 'bvNiv_iniciante', 'bvNiv_intermediario', 'bvNiv_avancado', 'avcTit', 'avcTxt', 'avcFala1', 'avcFala2', 'avcQuieto', 'avcPalavras', 'navBuilder', 'nvcTit', 'navFarm', 'navInicio', 'navDuvidas', 'navGlossario', 'rpTit', 'rpSub', 'rpGlos', 'glosTotal', 'glosIaTxt', 'nivelTit', 'nivelTrancadaDica', ...grupos.map(g => 'glosNome_' + g.tela), ...grupos.map(g => 'glosFaz_' + g.tela)]) assert.strictEqual((i18n.match(new RegExp('\\b' + k + ':', 'g')) || []).length, 2, 'texto em PT e EN: ' + k);
}
// Top 5 mecânicas: o ranking sai da amostra de preços, ordenado pela nota, no máximo 5, com guia para cada uma
{
  const MC = require('../src/mecanicas');
  const amostra = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'data', 'precos', 'liga-standard.json'), 'utf8'));
  const r = MC.rankear(amostra, {});
  assert.ok(r.top.length > 0 && r.top.length <= 5);
  for (let i = 1; i < r.top.length; i++) assert.ok(r.top[i - 1].nota >= r.top[i].nota);
  const guias = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'data', 'mecanicas-guias.json'), 'utf8'));
  for (const m of MC.MECANICAS) assert.ok(guias.mecanicas[m.id] && guias.mecanicas[m.id].pt.passos.length && guias.mecanicas[m.id].en.passos.length, 'guia ' + m.id);
  assert.strictEqual(MC.ligaDoRanking({ ligas: [{ id: 'Standard' }, { id: 'Hardcore' }, { id: 'Liga Nova' }] }), 'Liga Nova');
}
// Modo nuvem: a janela do GeForce Now só conta como o jogo com o modo ligado
{
  const J = require('../src/janela-jogo');
  J.definirNuvem(false); assert.strictEqual(J.jogoDoExe('GeForceNOW.exe'), null);
  J.definirNuvem(true, 'poe2'); assert.strictEqual(J.jogoDoExe('GeForceNOW.exe'), 'poe2'); assert.strictEqual(J.jogoDoExe('Boosteroid.exe'), 'poe2');
  J.definirNuvem(false);
}
// Waystones: dados de mods (EN e PT), tábuas, mapas com bioma e conteúdos de área
{
  const W = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'waystones.json'), 'utf8'));
  assert.ok(W.mods.length > 20 && W.mods.every(m => m.en.length && (m.tipo === 'prefix' || m.tipo === 'suffix')), 'mods de waystone');
  assert.ok([...W.mods, ...W.tabuas.mods].every(m => m.pt && m.pt.length === m.en.length && !m.pt.join(' ').includes(' |')), 'todo mod com PT-BR');
  assert.ok(W.tabuas.tipos.length >= 4 && W.tabuas.mods.length > 20, 'tábuas');
  assert.ok(W.mapas.length > 40 && W.mapas.every(m => m.biomas.length), 'mapas com bioma');
  assert.ok(W.biomas.length >= 3 && W.area.length >= 5, 'biomas e conteúdos');
  assert.strictEqual(new Set(W.mods.map(m => m.en.join(' | '))).size, W.mods.length, 'mods repetidos');
}
// Mapeamentos: Ajustes grava a tecla e a janelinha do Price check lê do MESMO jeito (src/renderer/teclas.js)
{
  const K = require('../src/renderer/teclas');
  const ev = (key, code, m = {}) => ({ key, code, ctrlKey: !!m.c, altKey: !!m.a, shiftKey: !!m.s });
  const casos = [[ev('d', 'KeyD', { c: 1 }), 'Ctrl+D'], [ev('Enter', 'Enter', { c: 1 }), 'Ctrl+Enter'], [ev('!', 'Digit1', { s: 1 }), 'Shift+1'], [ev('ArrowUp', 'ArrowUp', { c: 1 }), 'Ctrl+Up'],
    [ev(' ', 'Space', { a: 1 }), 'Alt+Space'], [ev('F5', 'F5'), 'F5'], [ev('E', 'KeyE', { c: 1, s: 1 }), 'Ctrl+Shift+E'], [ev('ç', 'Semicolon', { c: 1 }), 'Ctrl+Ç']];
  for (const [e, esperado] of casos) assert.strictEqual(K.combo(e), esperado, 'tecla ' + esperado);
  assert.strictEqual(K.combo(ev('Shift', 'ShiftLeft', { s: 1 })), null, 'só o Shift não é atalho');
  // padrão do controle: Price check nos botões livres, nenhum botão com dois comandos
  const ctl = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'controle.js'), 'utf8');
  const bp = eval('(' + /const BOTOES_PADRAO = ({[^}]+})/.exec(ctl)[1] + ')');
  for (const a of ['precoItem', 'pcBuscar', 'pcTrade', 'pcEconomia', 'pcFechar', 'mod']) assert.ok(Object.values(bp).includes(a), 'controle padrão: ' + a);
}
// Waystones: código DQW1- (ida e volta) e o SET-UP do planner do Maxroll (formato real conferido no site em 10/12/2026)
{
  const W = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'waystones.json'), 'utf8')), C = require('../src/waystones-codigo');
  const S = { ativa: 0, variantes: [{ nome: 'Breach T15', tier: 15, minMods: 4, rolls: [W.mods[0].en.join(' | ')], custom: ['30% pack size'], mapasPref: ['MapAlpineRidge'], mapasEvitar: [], biomas: ['Mountain'], area: ['Breach'], slots: ['Breach_Tablet', '', ''], tabObrig: [], tabRec: [], tabEvitar: [] }] };
  const cod = C.paraCodigo(S); assert.ok(cod.startsWith('DQW1-'), 'código DQW1');
  const volta = C.doCodigo(cod.slice(0, 20) + '  ' + cod.slice(20));
  assert.deepStrictEqual(volta.variantes[0].rolls, S.variantes[0].rolls); assert.strictEqual(volta.variantes[0].tier, 15); assert.strictEqual(volta.variantes[0].custom[0], '30% pack size');
  assert.strictEqual(C.doCodigo('DQW1-lixo').erro, 'codigo-invalido');
  assert.ok(W.maxroll && Object.keys(W.maxroll.rolls).length >= 20 && Object.keys(W.maxroll.tipos).length === 8, 'tabela do Maxroll');
  const farming = { waystones: { tier: 15, minMods: 4, rolls: ['MapMonsterDamageAsFire', { text: 'teste rolagem' }], layouts: ['MapAlpineRidge'], avoidLayouts: ['MapCenotes'], biomes: ['Mountain', 'EzomyteCity'], areaMods: ['Breach', 'Incursion'] },
    tablets: { types: ['Metadata/Items/TowerAugment/BreachAugment', null, 'Metadata/Items/TowerAugment/GenericAugment'], must: ['TowerDroppedItemRarityIncrease1'], optional: ['TowerPackSizeIncrease1'], avoid: ['TowerMonsterEffectiveness1'] } };
  const r = C.doMaxroll({ profiles: [{ name: 'Variant 1', farming }, { name: 'Vazia' }] }, W.maxroll, 'Breach farm');
  const v = r.variantes[0], chaves = l => new Set(l.map(m => m.en.join(' | ')));
  assert.strictEqual(r.variantes.length, 1); assert.strictEqual(v.tier, 15); assert.strictEqual(v.minMods, 4);
  assert.ok(chaves(W.mods).has(v.rolls[0]) && /Extra Fire/.test(v.rolls[0]), 'roll do Maxroll'); assert.deepStrictEqual(v.custom, ['teste rolagem']);
  assert.deepStrictEqual([v.mapasPref, v.mapasEvitar, v.biomas, v.area], [['MapAlpineRidge'], ['MapCenotes'], ['Mountain', 'Ezomyte City'], ['Breach', 'Vaal Beacons']]);
  assert.deepStrictEqual(v.slots, ['Breach_Tablet', '', 'Irradiated_Tablet']);
  for (const k of ['tabObrig', 'tabRec', 'tabEvitar']) assert.ok(chaves(W.tabuas.mods).has(v[k][0]), 'tábua ' + k);
  assert.strictEqual(C.doMaxroll({ profiles: [{ name: 'x' }] }, W.maxroll, 'y').erro, 'sem-setup');
}
// Comparar item: o texto copiado do jogo em português volta para o inglês no formato do PoB (base, implícitos, linhas)
{
  const T = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'itens-pt.json'), 'utf8')), M = require('../src/renderer/itens-pt-molde.js');
  const conv = require('../src/comparar-item').criarConversor({ moldes: T.moldes, bases: T.bases, nomesEn: {} }), tr = l => M.traduzir(l, T.moldes);
  const txt = ['Classe do Item: Anéis', 'Raridade: Raro', 'Garra da Tempestade', T.bases['Unset Ring'], '--------', 'Nível do Item: 82', '--------',
    '{ Implícito Modificador }', tr('+12% to Cold Resistance'), '--------', '{ Prefixo "Vital" (Grau: 1) }', tr('+150 to maximum Life'), '{ Sufixo "do Fogo" (Grau: 1) }', tr('+40% to Fire Resistance')].join('\n');
  const r = conv(txt).texto.split('\n');
  assert.deepStrictEqual(r.slice(0, 5), ['Rarity: RARE', 'Garra da Tempestade', 'Unset Ring', 'Item Level: 82', 'Implicits: 1']);
  assert.deepStrictEqual(r.slice(5).map(l => l.toLowerCase()), ['+12% to cold resistance', '+150 to maximum life', '+40% to fire resistance']);
  assert.strictEqual(conv('Classe do Item: Moedas\nRaridade: Moeda\nOrbe Divino').erro, 'naoEquipavel');
  // Price check: toda linha { … } do Ctrl+Alt+C é metadado (Crafted/Desecrated/Fractured também), nunca texto do afixo
  const it = require('../src/item-texto').ler(['Item Class: Two Hand Maces', 'Rarity: Rare', 'Doom Crusher', 'Temple Maul', '--------', 'Item Level: 81', '--------',
    '40% increased Physical Damage (rune)', '--------', '{ Crafted Prefix Modifier "Razor-sharp" (Tier: 3) — Damage, Physical, Attack }', '45(40-49)% increased Physical Damage',
    '+75(61-84) to Accuracy Rating', '{ Desecrated Suffix Modifier "of Celebration" (Tier: 2) — Attack, Speed }', '12(11-13)% increased Attack Speed (desecrated)',
    '{ Fractured Suffix Modifier "of the Comet" (Tier: 4) }', '+24(22-25) to Strength (fractured)', '(Strength gives Life)'].join('\n'));
  assert.deepStrictEqual(it.mods.map(m => [m.tipo, m.tier, m.texto]), [['runa', null, '40% increased Physical Damage'],
    ['prefixo', 3, '45% increased Physical Damage / +75 to Accuracy Rating'], ['sufixo', 2, '12% increased Attack Speed'], ['sufixo', 4, '+24 to Strength']]);
  assert.ok(it.mods[1].crafted && it.mods[2].desecrated && it.mods[3].fractured && it.mods.every(m => !/[{}]/.test(m.texto)), 'price check: marcas do avançado');
}
// Price check: leitor de filtros (src/pc-filtros.js) e a consulta do trade2 que sai deles
{
  const PF = require('../src/pc-filtros'), ler = require('../src/item-texto').ler;
  const arma = ler(['Item Class: Two Hand Maces', 'Rarity: Rare', 'Doom Crusher', 'Temple Maul', '--------', 'Quality: +20% (augmented)', 'Physical Damage: 120-210 (augmented)',
    'Cold Damage: 43-51 (cold)', 'Critical Hit Chance: 5.00%', 'Attacks per Second: 1.20', '--------', 'Requires: Level 65, 120 Str', '--------', 'Sockets: S S ', '--------', 'Item Level: 81', '--------', 'Corrupted'].join('\n'));
  const la = PF.lerFiltros(arma);
  assert.strictEqual(la.categoria, 'weapon.twomace'); assert.strictEqual(la.tipo, 'arma');
  assert.deepStrictEqual(la.valores, { quality: 20, crit: 5, aps: 1.2, pdps: 198, edps: 56.4, dps: 254.4, rune_sockets: 2, ilvl: 81, lvl: 65 }, 'filtros da arma: ' + JSON.stringify(la.valores));
  // armadura em português (vírgula decimal, milhar com ponto) e Pedra-guia (tier pela base quando a linha não veio)
  const pt = ler(['Classe do Item: Escudos', 'Raridade: Raro', 'X', 'Y', '--------', 'Chance de Bloqueio: 26%', 'Armadura: 1.210 (aumentado)', 'Escudo de Energia: 40', '--------', 'Requer: Nível 45, 70 For', '--------', 'Nível do Item: 75'].join('\n'));
  pt.classeEn = 'Shields';
  // sem qualidade: as defesas valem o que a peça terá com 20% (como os outros price checks)
  assert.deepStrictEqual(PF.lerFiltros(pt).valores, { block: 26, ar: 1452, es: 48, ilvl: 75, lvl: 45 }); assert.strictEqual(PF.lerFiltros(pt).q20, true);
  // arma sem qualidade com "% increased Physical Damage": DPS físico com 20% somado ao aumento do item (Moon Dagger do print)
  const adaga = ler(['Item Class: Daggers', 'Rarity: Rare', 'Ghoul Gutter', 'Moon Dagger', '--------', 'Physical Damage: 11-25 (augmented)', 'Lightning Damage: 2-23 (lightning)', 'Critical Hit Chance: 15.00%', 'Attacks per Second: 1.95', '--------', 'Item Level: 20', '--------', 'Adds 2 to 23 Lightning Damage', '24% increased Physical Damage', '+41 to Accuracy Rating'].join('\n'));
  const ld = PF.lerFiltros(adaga).valores; assert.deepStrictEqual([ld.pdps, ld.edps, ld.dps], [40.8, 24.4, 65.1], 'Q20 da adaga: ' + JSON.stringify(ld));
  // corrompido não muda mais a qualidade: fica o valor de agora
  const adagaC = ler(['Item Class: Daggers', 'Rarity: Rare', 'G', 'Moon Dagger', '--------', 'Physical Damage: 11-25 (augmented)', 'Attacks per Second: 1.95', '--------', 'Corrupted'].join('\n'));
  assert.strictEqual(PF.lerFiltros(adagaC).valores.pdps, 35.1);
  assert.strictEqual(PF.numero('1,20'), 1.2); assert.strictEqual(PF.mediaFaixas('13-16, 20-30 (cold)'), 39.5);
  const way = ler(['Item Class: Waystones', 'Rarity: Rare', 'A', 'Waystone (Tier 15)', '--------', 'Item Level: 79'].join('\n')); way.baseEn = way.base;
  assert.strictEqual(PF.lerFiltros(way).valores.map_tier, 15);
  // escolha padrão: Pedra-guia no mesmo tier, nível requerido como máximo; "Igual" liga tudo com o valor do item
  const ep = PF.escolhaPadrao(way); assert.deepStrictEqual(ep.f.map_tier, { on: true, min: 15, max: 15 });
  const ea = PF.escolhaPadrao(arma); assert.strictEqual(ea.f.pdps.on, false); assert.strictEqual(ea.f.pdps.min, 178); assert.deepStrictEqual(ea.f.lvl, { on: false, min: null, max: 65 });
  const ei = PF.escolhaPadrao(arma, null, 'igual'); assert.ok(ei.f.pdps.on && ei.f.pdps.min === 198 && ei.corrompido === 'true');
  // consulta: base exata × qualquer do tipo, instantânea × qualquer, moeda, filtros marcados e afixos com mín./máx.
  arma.baseEn = 'Temple Maul';
  const esc = { ...ea, venda: 'instantanea', moeda: 'divine', corrompido: 'false', f: { ...ea.f, pdps: { on: true, min: 180, max: null }, quality: { on: true, min: 20, max: 20 } } };
  const c1 = PF.montarConsulta(arma, esc, [{ id: 'explicit.stat_1', min: 40, max: 50 }, { id: 'explicit.stat_2' }]);
  assert.strictEqual(c1.query.status.option, 'securable'); assert.strictEqual(c1.query.type, 'Temple Maul');
  assert.deepStrictEqual(c1.query.stats[0].filters, [{ id: 'explicit.stat_1', value: { min: 40, max: 50 } }, { id: 'explicit.stat_2', value: {} }]);
  assert.deepStrictEqual(c1.query.filters.equipment_filters.filters, { pdps: { min: 180 } });
  assert.deepStrictEqual(c1.query.filters.type_filters.filters, { rarity: { option: 'nonunique' }, quality: { min: 20, max: 20 } });
  assert.deepStrictEqual(c1.query.filters.misc_filters.filters.corrupted, { option: 'false' });
  assert.deepStrictEqual(c1.query.filters.trade_filters.filters.price, { option: 'divine' });
  assert.deepStrictEqual(c1.sort, { price: 'asc' });
  const c2 = PF.montarConsulta(arma, { ...ea, base: 'tipo', online: false }, []);
  assert.strictEqual(c2.query.status.option, 'any'); assert.strictEqual(c2.query.type, undefined);
  assert.strictEqual(c2.query.filters.type_filters.filters.category.option, 'weapon.twomace');
  assert.strictEqual(PF.montarConsulta(arma, ea, []).query.status.option, 'available');
  const uni = { raridade: 'Unique', nome: 'Blackheart', nomeEn: 'Blackheart', base: 'Iron Ring', baseEn: 'Iron Ring', classe: 'Rings', props: [], mods: [] };
  const c3 = PF.montarConsulta(uni, PF.escolhaPadrao(uni), []);
  assert.strictEqual(c3.query.name, 'Blackheart'); assert.strictEqual(c3.query.type, 'Iron Ring'); assert.strictEqual(c3.query.filters.type_filters.filters.rarity.option, 'unique');
  // anúncio do trade: marcação "[Tag|Texto]" sai do texto; o convite do hideout (JWT) vence pelo "exp"
  assert.strictEqual(require('../src/price-check').semMarcas('13% increased [ItemRarity|Rarity of Items] found [Chaos]'), '13% increased Rarity of Items found Chaos');
  const T = require('../src/trade').criarTrade({ pastaUsuario: require('os').tmpdir(), versao: '0' });
  const jwt = exp => 'x.' + Buffer.from(JSON.stringify({ exp })).toString('base64url') + '.y';
  assert.strictEqual(T.tokenVencido(jwt(Math.floor(Date.now() / 1000) + 240)), false);
  assert.strictEqual(T.tokenVencido(jwt(Math.floor(Date.now() / 1000) + 5)), true);
}
// Waystones: regex da busca do jogo. Todo mod ganha um pedaço; o pedaço não pode estar em nenhuma linha de outro mod
// (fora os iguais de outro tier) nem nas propriedades do item; os "aproximados" são poucos e conhecidos
{
  const W = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'waystones.json'), 'utf8')), R = require('../src/waystones-regex');
  for (const lg of ['pt', 'en']) for (const mods of [W.mods, W.tabuas.mods]) {
    const linhas = m => (lg === 'pt' && m.pt && m.pt.length ? m.pt : m.en);
    const r = R.pedacos(mods, lg, mods.map(m => m.en.join(' | ')));
    assert.ok(r.every(x => x.pedaco), 'regex: todo mod com pedaço (' + lg + ')');
    assert.ok(r.filter(x => x.aprox).length <= 3, 'regex: poucos aproximados (' + lg + ')');
    for (const x of r.filter(y => !y.aprox)) {
      const re = new RegExp(x.pedaco.split('.+').map(z => z.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.+'));
      assert.ok(re.test(R.norm(x.texto)), 'regex: pedaço dentro do próprio mod ' + x.pedaco);
      assert.ok(!/^[\s]|[\s]$/.test(x.pedaco) && x.pedaco.length >= 4, 'regex: pedaço limpo ' + x.pedaco);
    }
    if (mods === W.mods) for (const x of r) assert.ok(!(R.RUIDO[lg]).some(n => R.norm(n).includes(x.pedaco)), 'regex: pedaço fora das propriedades ' + x.pedaco);
  }
  const m = R.montar([{ tipo: 'evitar', pedacos: ['blin', 'evas'] }, { tipo: 'quero', pedacos: ['fogo', 'frio', 'fogo'] }, { tipo: 'todos', pedacos: [] }]);
  assert.strictEqual(m.texto, '"!blin|evas" "fogo|frio"'); assert.strictEqual(m.passou, false);
  assert.strictEqual(R.montar([{ tipo: 'todos', pedacos: ['a1', 'b2'] }]).texto, '"a1" "b2"');
  assert.strictEqual(R.pedacoLivre('Monstros têm 30% de vida aumentada'), 'de vida aumentada');
  // "Abrir no trade": todo mod de Waystone tem filtro do trade; o link leva tier, "pelo menos 1" e "evitar"
  const WT = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'waystones-trade.json'), 'utf8'));
  assert.strictEqual(Object.keys(WT.mods).length, W.mods.length, 'trade: todo mod de Waystone com filtro');
  assert.ok(Object.keys(WT.tabuas).length >= W.tabuas.mods.length - 2, 'trade: quase todo mod de Tábua com filtro');
  const D = Object.assign({}, W, { trade: WT }), kk = x => x.en.join(' | ');
  const lt = R.linksTrade({ tier: 15, rolls: [kk(W.mods[1])], rollsEvitar: [kk(W.mods[30])], custom: ['x'], slots: ['Breach_Tablet', '', ''], tabObrig: [], tabEvitar: [] }, D, 'Standard');
  const qw = JSON.parse(decodeURIComponent(lt.way.split('?q=')[1])), qt = JSON.parse(decodeURIComponent(lt.tab.split('?q=')[1]));
  assert.ok(lt.way.startsWith('https://www.pathofexile.com/trade2/search/poe2/Standard?q='));
  assert.deepStrictEqual(qw.query.filters.map_filters.filters.map_tier, { min: 15, max: 15 });
  assert.deepStrictEqual(qw.query.stats.map(s => s.type), ['count', 'not']); assert.deepStrictEqual(lt.falta, ['x']);
  assert.strictEqual(qt.query.type, 'Breach Tablet'); assert.strictEqual(qt.query.filters.type_filters.filters.category.option, 'map.tablet');
  assert.strictEqual(R.linksTrade({ tier: 0, rolls: [], rollsEvitar: [], custom: [], slots: ['', '', ''], tabObrig: [], tabEvitar: [] }, D, 'Standard').way, null);
}
// escala da tela: o app na mesma proporção em 1080p, 2K, 4K e ultrawide
{
  const E = require('../src/escala');
  const perto = (a, b) => assert.ok(Math.abs(a - b) < 0.02, a + ' ≠ ' + b);
  perto(E.escalaDaArea({ width: 1920, height: 1040 }), 1);      // 1080p
  perto(E.escalaDaArea({ width: 2560, height: 1400 }), 1.346);  // 2K (ou 4K em 150%)
  perto(E.escalaDaArea({ width: 3840, height: 2120 }), 2.038);  // 4K em 100%
  perto(E.escalaDaArea({ width: 3440, height: 1400 }), 1.346);  // ultrawide 3440 × 1440: segue a altura
  perto(E.escalaDaArea({ width: 1366, height: 728 }), 1);       // notebook: nunca menor que 1 (o painel encolhe pelo zoom)
  // maximizado, o painel mostra o mesmo tanto de conteúdo em 1080p, 2K e 4K (cerca de 1900 × 1000 px de tela do app)
  for (const [w, h] of [[1920, 1040], [2560, 1400], [3840, 2120]]) { const z = E.zoomPainel([w, h - 38], { width: w, height: h }); assert.ok(Math.abs((h - 38) / z - 1000) < 25, w + ': ' + (h - 38) / z); }
  // janela menor que o padrão × escala: encolhe junto, até 72% × escala
  perto(E.zoomPainel([1180, 760], { width: 1920, height: 1040 }), 1);
  perto(E.zoomPainel([590, 380], { width: 1920, height: 1040 }), 0.72);
  perto(E.zoomPainel([2360, 1520], { width: 3840, height: 2080 }), 2);
  // tamanho inicial: base × escala, sem passar de 94% da área útil
  assert.deepStrictEqual(E.tamanhoPainel({ width: 1920, height: 1040 }), { width: 1180, height: 760 });
  assert.deepStrictEqual(E.tamanhoPainel({ width: 3840, height: 2080 }), { width: 2360, height: 1520 });
  assert.deepStrictEqual(E.tamanhoPainel({ width: 1366, height: 728 }), { width: 1180, height: 684 });
  // clique nas janelinhas (barra, HUD): as zonas vêm em px de CSS, então o cursor é dividido pelo zoom da janela
  const mainJs = fs.readFileSync(path.join(__dirname, '..', 'src', 'main.js'), 'utf8');
  assert.ok(/function estadoMouse[\s\S]{0,400}getZoomFactor\(\)[\s\S]{0,120}\(p\.x - b\.x\) \/ z/.test(mainJs), 'zonas de clique sem o zoom');
  // ultrawide: o conteúdo centraliza com largura máxima (16:9 não muda)
  const tema = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'tema-suave.css'), 'utf8');
  assert.ok(/@media \(min-width:2700px\)\{#conteudo>\*\{max-width:2400px/.test(tema), 'falta a regra do ultrawide');
}
console.log('ok: escala da tela (1080p, 2K, 4K, ultrawide), leitor do log, cronômetro do mapa, Drop Atlas, crafting (regras, cálculo e clonar), Drop Builder → HUD, guia (vocabulário e glossário), campanha (' + dados.atos.reduce((s, a) => s + a.passos.length, 0) + ' passos), builds, Top 5 mecânicas, Modo nuvem e Waystones (com regex)');

// Banco de Dados (Ajustes → Atualizar Banco de Dados): leitura do banco de itens do POE2WAY (PT-BR e inglês), catálogo,
// resumo do que é novo, rede com pausa/cache/User-Agent DropQuest e "se não vier, fica o de antes" — sem internet (fetch de mentira)
(async () => {
  const BD = require('../src/banco-dados');
  const os = require('os');
  assert.deepStrictEqual(BD.FONTES, ['poe2way']);
  // página de mentira no formato do site (Next.js: self.__next_f.push([1,"..."]) com as linhas da tabela)
  const pagina = linhas => '<script>self.__next_f.push([1,' + JSON.stringify('x:' + JSON.stringify({ rows: linhas })) + '])</script>';
  const linha = (key, name, sub, extra = {}) => ({ key, href: '/db/item/' + key + '/pt-BR', icon: '/db/icons/gems/new/' + key + '.webp', name, sub, summary: 'Resumo de ' + name, level: null, ...extra });
  const lidas = BD.linhasDb(pagina([linha('cobra-lash', 'Bote da Naja', 'Cobra Lash'), { key: 'hh', href: '/db/unique/hh/pt-BR', icon: '/db/icons/uniques-ggpk/hh.webp', name: 'Caçador', sub: 'Cinto Pesado', summary: '+(40–60) de vida máxima · Rouba modificadores' }]));
  assert.deepStrictEqual(lidas.map(x => [x.tipo, x.key, x.nome, x.sub]), [['i', 'cobra-lash', 'Bote da Naja', 'Cobra Lash'], ['u', 'hh', 'Caçador', 'Cinto Pesado']]);
  const ficha = '<script>self.__next_f.push([1,' + JSON.stringify('["$","a",null,{"href":"/db/keyword/attacks/pt-BR","className":"u","children":"Ataque"}],["$","a",null,{"href":"/db/keyword/chaos-damage/pt-BR","className":"u","children":"Caos"}],["Nível"],["$","a",null,{"href":"/db/keyword/poison/pt-BR","className":"u","children":"veneno"}]') + '])</script>';
  assert.deepStrictEqual(BD.tagsDaGema(ficha).map(t => t.pt), ['Ataque', 'Caos']);
  // catálogo: o item novo entra, o que já havia continua (nada some), o campo vazio não apaga o antigo
  const db = BD.juntarPaginas({
    'skill-gems': { 'pt-BR': [{ tipo: 'i', key: 'cobra-lash', icone: '/db/icons/g.webp', nome: 'Bote da Naja', sub: 'Cobra Lash', resumo: 'Dispara uma serpente' }], en: [{ tipo: 'i', key: 'cobra-lash', icone: '/db/icons/g.webp', nome: 'Cobra Lash', sub: '', resumo: 'Fires a snake' }] },
    belts: { 'pt-BR': [{ tipo: 'u', key: 'hh', icone: '/db/icons/uniques-ggpk/hh.webp', nome: 'Caçador', sub: 'Cintos', resumo: 'Valores dos modificadores únicos serão adicionados após o lançamento da 1.0' }], en: [{ tipo: 'u', key: 'hh', icone: '', nome: 'Headhunter', sub: 'Belts', resumo: 'Unique modifier values pending 1.0 release' }] },
    omens: { 'pt-BR': [{ tipo: 'i', key: 'omen-of-light', icone: '', nome: 'Presságio da Luz', sub: 'Omen of Light', resumo: 'Luz' }] }
  });
  assert.strictEqual(db.length, 3);
  const efeito = { classes: ['one-hand-swords'], stats: [['x', 10, 15]], mostra: { en: [{ text: '+{0}% to Fire Resistance', stats: [0] }], pt: [{ text: '+{0}% de Resistência a Fogo', stats: [0] }] } };
  const cat = BD.montarCatalogo({ db, versaoJogo: '1.0.0',
    craft: { bases: [{ nome: { en: 'Heavy Belt', pt: 'Cinto Pesado' }, classe: { en: 'Belts', pt: 'Cintos' }, icone: 'Art/Belt', implicitos: { en: ['+1 Charm'], pt: ['+1 Amuleto'] } }], acoes: [], omens: [], runas: [{ nome: { en: 'Desert Rune', pt: 'Runa do Deserto' }, icone: 'Art/Rune', efeitos: [efeito] }] },
    gemasTags: { 'Cobra Lash': { i: 'file:///x.webp', tg: ['Attack'] } }, descPt: {},
    catalogoAntes: { categorias: { unicos: [{ id: 'hh', nome: { en: 'Headhunter', pt: 'Headhunter' }, base: { en: 'Heavy Belt', pt: 'Cinto Pesado' }, icone: 'Art/HH', linhas: { en: ['+(40-60) to maximum Life'], pt: ['+(40-60) de vida máxima'] }, fontes: ['Wiki'] }],
      gemas: [{ id: 'fireball', nome: { en: 'Fireball', pt: 'Bola de Fogo' }, icone: 'Art/Fireball' }] } } }).categorias;
  const cobra = cat.gemas.find(g => g.nome.en === 'Cobra Lash');
  assert.ok(cobra && cobra.nome.pt === 'Bote da Naja' && cobra.desc.pt === 'Dispara uma serpente' && cobra.desc.en === 'Fires a snake' && cobra.icone === 'file:///x.webp', 'gema nova fora do catálogo');
  assert.ok(cat.gemas.some(g => g.nome.en === 'Fireball'), 'item antigo sumiu do catálogo');
  const hh = cat.unicos[0];
  assert.strictEqual(hh.nome.pt, 'Caçador'); assert.strictEqual(hh.base.en, 'Heavy Belt'); assert.strictEqual(hh.icone, 'Art/HH'); assert.deepStrictEqual(hh.linhas.en, ['+(40-60) to maximum Life']); assert.ok(!('fontes' in hh));
  assert.strictEqual(cat.pressagios[0].nome.pt, 'Presságio da Luz'); assert.strictEqual(cat.bases[0].icone, 'Art/Belt');
  assert.deepStrictEqual(cat.runas[0].efeitos[0].pt, ['+(10–15)% de Resistência a Fogo']); assert.strictEqual(cat.runas[0].efeitos[0].grupo.pt, 'Armas');
  // PT-BR: ficha do item (og:description) e linhas em inglês pelos moldes; nome/descrição da ficha valem por cima
  assert.deepStrictEqual(BD.fichaPt('<meta property="og:description" content="Desespero — Path of Exile 2: Gemas de Habilidade. Você amaldiçoa os alvos..">'), { nome: 'Desespero', desc: 'Você amaldiçoa os alvos.' });
  assert.strictEqual(BD.fichaPt('<meta property="og:description" content="Essência — Path of Exile 2: Moedas. Texto cortado…">').desc, '');
  assert.ok(BD.pareceIngles('+10 to Strength') && !BD.pareceIngles('+10 à Força'));
  // ficha completa da gema (regra: item do banco vem com tudo): tier, propriedades, linhas da skill, qualidade e atributos
  const fg = BD.fichaGema('<h1>Cobra Lash</h1><div class="mb-2 flex"><div>Skill Gems</div><div>Tier: 5</div><div>Level: (5–20)</div><div>Cost: (10–42) Mana</div></div><div class="sep"><div>Requires: Level 14</div></div>'
    + '<div class="whitespace-pre-line text-[#7f7f7f]">Throw a serpentine Projectile.</div><div class="text-[#8888ff]"><div>Chains +(4–6) times when Ambushing</div><div>Cannot otherwise inflict Poison</div></div>'
    + '<div class="text-white">Additional Effects From Quality:</div><div class="text-[#8888ff]"><div>(0–20)% increased Poison Duration</div></div><div class="flex">Skill GemsDrop level 15AttributesDex 50% · Int 50%</div>Skills can be managed');
  assert.deepStrictEqual(fg, { t: 5, p: ['Cost: (10–42) Mana'], m: ['Chains +(4–6) times when Ambushing', 'Cannot otherwise inflict Poison'], q: ['(0–20)% increased Poison Duration'], atr: { Dex: 50, Int: 50 } });
  const catPt = BD.montarCatalogo({ db: [], nomesPt: { Despair: 'Desespero' }, descPt: { Despair: 'Você amaldiçoa os alvos.' },
    catalogoAntes: { categorias: { gemas: [{ nome: { en: 'Despair', pt: 'Despair' }, desc: { en: 'You curse', pt: 'You curse' } }] } } }).categorias;
  assert.deepStrictEqual([catPt.gemas[0].nome.pt, catPt.gemas[0].desc.pt], ['Desespero', 'Você amaldiçoa os alvos.']);
  // resumo: na primeira vez compara com os dados do app; depois, com o catálogo anterior
  const cmp = BD.compararCatalogo({ todos: new Set(['Heavy Belt', 'Fireball', 'Headhunter', 'Omen of Light', 'Desert Rune']) }, { categorias: cat });
  assert.strictEqual(cmp.contagem.gemas, 1); assert.strictEqual(cmp.novos.gemas[0].nome.en, 'Cobra Lash'); assert.strictEqual(cmp.contagem.unicos, 0);
  // rede: User-Agent DropQuest, cache (sem pedir de novo), pedido condicional 304 e, sem internet, o que estava no cache
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'dq-banco-'));
  const fetchReal = global.fetch, pedidos = [];
  let modo = 'ok';
  global.fetch = async (url, op) => {
    pedidos.push({ url, h: op.headers });
    if (modo === 'off') throw new Error('sem internet');
    if (modo === '304') return { status: 304, ok: false, headers: new Map([['etag', 'v1']]) };
    return { status: 200, ok: true, headers: new Map([['etag', 'v1']]), text: async () => '{"a":1}' };
  };
  try {
    const rede = BD.criarRede({ pastaCache: pasta, versao: '9.9', pausaMs: 5, validadeMs: 60000 });
    assert.deepStrictEqual(await rede.json('https://exemplo.test/a.json'), { a: 1 });
    assert.ok(/^DropQuest\//.test(pedidos[0].h['User-Agent']));
    await rede.json('https://exemplo.test/a.json'); assert.strictEqual(pedidos.length, 1, 'cache não foi usado');
    const rede2 = BD.criarRede({ pastaCache: pasta, versao: '9.9', pausaMs: 5, validadeMs: 0 });
    modo = '304'; assert.deepStrictEqual(await rede2.json('https://exemplo.test/a.json'), { a: 1 }); assert.strictEqual(pedidos[1].h['If-None-Match'], 'v1');
    modo = 'off'; assert.deepStrictEqual(await rede2.json('https://exemplo.test/a.json'), { a: 1 }); assert.strictEqual(rede2.stats.antigos, 1);
    await assert.rejects(rede2.json('https://exemplo.test/nunca.json'));
    // 429: o site para de receber pedidos nesta atualização (sem insistir); o que tem cache continua servindo
    const n429 = pedidos.length; global.fetch = async (url, op) => { pedidos.push({ url, h: op.headers }); return { status: 429, ok: false, headers: new Map() }; };
    await assert.rejects(rede2.json('https://exemplo.test/b.json'), /429/); assert.strictEqual(pedidos.length, n429 + 1, '429 não devia repetir');
    await assert.rejects(rede2.json('https://exemplo.test/c.json')); assert.strictEqual(pedidos.length, n429 + 1, 'site com 429 recebeu outro pedido');
    assert.deepStrictEqual(await rede2.json('https://exemplo.test/a.json'), { a: 1 });
    global.fetch = async (url, op) => { pedidos.push({ url, h: op.headers }); if (modo === 'off') throw new Error('sem internet'); return { status: 200, ok: true, headers: new Map([['etag', 'v1']]), text: async () => '{"a":1}' }; };
    // sem internet nenhuma: nada é trocado e os dados do app continuam valendo
    const banco = BD.criarBancoDados({ pastaApp: path.join(__dirname, '..'), pastaUsuario: pasta, versao: '9.9', pausaMs: 1 });
    fs.rmSync(path.join(pasta, 'banco-cache'), { recursive: true, force: true });
    const r = await banco.atualizar({ traducao: false });
    assert.ok(r.erro && !r.resumo, 'devia falhar sem internet'); assert.strictEqual(r.fontes.poe2way.estado, 'falhou');
    assert.ok(!fs.existsSync(banco.PASTA)); assert.strictEqual(banco.arq('craft.json'), path.join(__dirname, '..', 'data', 'craft.json'));
    // com o site respondendo: as gemas novas entram (com tags e ícone baixado) e o arq() passa a apontar para o banco
    const pedidosSite = [];
    global.fetch = async url => {
      pedidosSite.push(url);
      if (/\/db\/icons\//.test(url)) return { status: 200, ok: true, headers: new Map([['content-type', 'image/webp']]), arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer };
      if (/\/db\/item\/teste-chicote\//.test(url)) return { status: 200, ok: true, headers: new Map(), text: async () => ficha };
      const m = /\/db\/([a-z-]+)\/(pt-BR|en)$/.exec(url);
      if (!m) return { status: 404, ok: false, headers: new Map() };
      const pt = m[2] === 'pt-BR';
      const rows = m[1] === 'skill-gems' ? [linha('teste-chicote', pt ? 'Chicote de Teste' : 'Teste Chicote', pt ? 'Teste Chicote' : 'Skill Gems')] : [linha(m[1] + '-x', pt ? 'Item ' + m[1] : 'Item EN ' + m[1], 'Item EN ' + m[1])];
      return { status: 200, ok: true, headers: new Map(), text: async () => pagina(rows) };
    };
    const r2 = await banco.atualizar({ traducao: false });
    assert.ok(!r2.erro, r2.erro); assert.strictEqual(r2.fontes.poe2way.estado, 'parcial');   // o crafting de mentira não veio: fica o de antes
    assert.ok(pedidosSite.every(u => u.startsWith('https://www.poe2way.com/')), 'pediu fora do POE2WAY');
    const tags = JSON.parse(fs.readFileSync(banco.arq('gemas-tags.json'), 'utf8'));
    assert.deepStrictEqual(tags['Teste Chicote'].tg, ['Attack', 'Chaos']); assert.strictEqual(tags['Teste Chicote'].np, 'Chicote de Teste'); assert.ok(/^dq-ico:[0-9a-f]{16}\.webp$/.test(tags['Teste Chicote'].i));
    // o app troca "dq-ico:<arquivo>" pelo arquivo baixado (lerDado); o catálogo não guarda link da Wiki (a tela bloqueia)
    const tagsLidas = banco.lerDado('gemas-tags.json');
    assert.ok(/^file:/.test(tagsLidas['Teste Chicote'].i) && fs.existsSync(require('url').fileURLToPath(tagsLidas['Teste Chicote'].i)), 'ícone da gema nova não foi baixado');
    assert.ok(!JSON.stringify(banco.catalogo()).includes('poe2wiki.net'), 'ícone da Wiki no catálogo');
    const catB = JSON.parse(fs.readFileSync(banco.arq('catalogo.json'), 'utf8'));
    assert.ok(catB.categorias.gemas.some(g => g.nome.en === 'Teste Chicote') && catB.categorias.gemas.length > 900, 'catálogo perdeu gemas ou não ganhou a nova');
    assert.strictEqual(JSON.parse(fs.readFileSync(banco.arq('descricoes-pt.json'), 'utf8'))['Teste Chicote'], 'Resumo de Chicote de Teste');
    assert.strictEqual(banco.arq('catalogo.json'), path.join(pasta, 'banco', 'catalogo.json'));
    assert.strictEqual(banco.arq('craft.json'), path.join(__dirname, '..', 'data', 'craft.json'));   // o que não veio continua o do app
  } finally { global.fetch = fetchReal; fs.rmSync(pasta, { recursive: true, force: true }); }
  // as telas leem pelo arqDado (o banco do usuário vale mais que o do app)
  const mj = fs.readFileSync(path.join(__dirname, '..', 'src', 'main.js'), 'utf8');
  assert.ok(!/path\.join\(RAIZ, 'data', '(craft|gemas|unicos-icones|descricoes-pt|tags-pt)\.json'\)/.test(mj), 'tela lendo direto de data/ sem passar pelo banco');
  // pesquisa do Pergunte ao Jarvimp: só POE2WAY (item do catálogo no idioma do app ou a página do termo)
  const PQ = require('../src/pesquisa-poe2way');
  const catP = { categorias: { gemas: [{ nome: { en: 'Cobra Lash', pt: 'Bote da Naja' }, desc: { en: 'Fires a snake.', pt: 'Dispara uma serpente.' } }], unicos: [{ nome: { en: 'Headhunter', pt: 'Caça-cabeças' }, base: { en: 'Heavy Belt', pt: 'Cinto Pesado' }, linhas: { en: ['+50 Life'], pt: ['+50 de vida'] } }] } };
  const rq = PQ.respostaDoItem(PQ.acharNoCatalogo(catP, 'bote da naja'), 'pt');
  assert.deepStrictEqual([rq.titulo, rq.texto, rq.pt, rq.link], ['Bote da Naja', 'Dispara uma serpente.', true, 'https://www.poe2way.com/db/item/cobra-lash/pt-BR']);
  assert.strictEqual(PQ.respostaDoItem(PQ.acharNoCatalogo(catP, 'headhunter'), 'en').link, 'https://www.poe2way.com/db/unique/headhunter/en');
  assert.deepStrictEqual(PQ.lerTermo('<h1 x>Poison</h1><p class="m-0 whitespace-pre-line">Poison is an <span><a>Ailment</a><span role="tooltip" c><b c>Ailments</b><span lang="en">Ailments are bad.</span></span></span> that hurts.</p>'), { titulo: 'Poison', texto: 'Poison is an Ailment that hurts.' });
  const mj2 = fs.readFileSync(path.join(__dirname, '..', 'src', 'main.js'), 'utf8');
  assert.ok(!/poe2wiki\.net\/api\.php\?format=json&'/.test(mj2) && !/poe2db\.tw\/pt\/' \+ encodeURIComponent\(w\.titulo/.test(mj2), 'a pesquisa do Jarvimp voltou para Wiki/poe2db');
  console.log('ok: banco de dados (POE2WAY em PT-BR e inglês, gemas novas com tags e ícone, catálogo sem perder itens, rede com pausa e cache, o que não vem mantém os dados)');
})().catch(e => { console.error('ERRO no banco de dados:', e); process.exit(1); });

// Drop Builder · BUILD UNIFICADA (src/build-unificada.js): código do PoB, DQB1, DQB2, migração e o formato do HUD
{
  const BU = require('../src/build-unificada');
  const A = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'arvore.json'), 'utf8'));
  const existe = h => !!A.nos[h], idDe = {}; for (const [id, h] of Object.entries(A.ids)) idDe[h] = id;
  const dqb1 = fs.readFileSync(path.join(__dirname, 'testes', 'fixtures', 'gemling-dqb1.txt'), 'utf8');
  const p = BU.lerDQB1(dqb1);
  assert.strictEqual(p.nome, 'Gemling Legionnaire · Twister'); assert.strictEqual(p.classe, 'Mercenary'); assert.strictEqual(p.asc, 'Gemling Legionnaire'); assert.strictEqual(p.nivel, 100);
  assert.strictEqual(Object.keys(p.equip.itens).length, 16, 'itens do Gemling'); assert.strictEqual(p.equip.joias.length, 3, 'joias'); assert.strictEqual(p.equip.gemas.length, 17, 'grupos de gemas');
  assert.strictEqual(p.equip.itens['Weapon 1'].nome, 'Armageddon Edge'); assert.strictEqual(p.equip.itens['Weapon 1'].base, 'Soaring Spear');
  assert.ok(p.equip.joias.every(j => j.no && A.nos[j.no] && A.nos[j.no][2] === 3), 'joia no encaixe de joia da árvore');
  assert.strictEqual(p.equip.gemas.filter(g => g.principal).length, 1); assert.strictEqual(p.equip.gemas.find(g => g.principal).hab, 'Twister');
  assert.ok(p.equip.gemas.every(g => g.sups.length <= 5), 'até 5 suportes');
  const sp = BU.lerCodigoPob(p.codigo); assert.strictEqual(sp.nome, p.nome);   // o código do PoB puro dá o mesmo
  // migração: a build antiga (só o código do PoB) ganha árvore Endgame e equipamento; as novas ficam iguais
  const cfg0 = { dropBuilds: [{ id: 'b1', nome: 'Antiga', classe: 'Mercenary', ascendencia: 'Gemling Legionnaire', nivel: 100, codigo: p.codigo, craft: true }, { id: 'b2', nome: 'None · Glacial Cascade', classe: 'Monk', ascendencia: 'None', codigo: '' }] };
  const { cfg: cfg1, mudou } = BU.migrar(cfg0, existe);
  assert.ok(mudou); assert.strictEqual(cfg1.versaoBuilds, BU.VERSAO);
  const m1 = cfg1.dropBuilds[0]; assert.ok(Object.keys(m1.arvore.eg1).length > 140 && Object.keys(m1.arvore.eg1).every(existe), 'árvore Endgame só com nós da árvore atual');
  assert.strictEqual(m1.equip.gemas.length, 17); assert.strictEqual(m1.equipDe, 'codigo'); assert.strictEqual(m1.craft, true, 'ligação do Crafting mantida');
  assert.strictEqual(cfg1.dropBuilds[1].nome, 'Monk · Glacial Cascade'); assert.strictEqual(cfg1.dropBuilds[1].ascendencia, '');
  assert.strictEqual(BU.migrar(cfg1, existe).mudou, false, 'migra uma vez só');
  // DQB2 leva a build inteira e volta igual
  const b = { ...m1, atlas: { id: 'ex', nome: 'Farm de Breach' }, arvore: { a1: { [Object.keys(m1.arvore.eg1)[0]]: { ws: 1, e: 's' } }, eg1: m1.arvore.eg1 } };
  const c2 = BU.codigoDQB2(b), v = BU.lerDQB2(c2);
  assert.ok(/^DQB2-/.test(c2)); assert.strictEqual(v.nome, b.nome); assert.deepStrictEqual(v.atlas, b.atlas); assert.strictEqual(v.codigo, b.codigo);
  assert.deepStrictEqual(Object.keys(v.arvore).sort(), ['a1', 'eg1']); assert.strictEqual(Object.values(v.arvore.a1)[0].e, 's'); assert.strictEqual(v.equip.joias.length, 3);
  assert.throws(() => BU.lerDQB2('DQB2-xx'), /codigo-invalido/);
  // formato do HUD / Builds Importadas
  const at = BU.paraAtos(b, h => idDe[h]);
  assert.strictEqual(at.formato, 'atos'); assert.strictEqual(at.id, 'db-b1'); assert.ok(at.arvore.eg1.length > 140 && at.arvore.eg1.every(x => typeof x[0] === 'string'));
  assert.strictEqual(at.atos.eg1.length, 17); assert.ok(at.atos.eg1.find(g => g.principal).suportes.length);
  assert.strictEqual(BU.hashTxt('a b'), BU.hashTxt('ab'), 'hash ignora espaços');
  // dados ruins não derrubam (DQB2 de fora, IPC): gema sem sups, nó null
  assert.deepStrictEqual(BU.normalizarEquip({ itens: null, gemas: [{ hab: 'Twister' }, { x: 1 }] }), { itens: {}, joias: [], gemas: [{ hab: 'Twister', sups: [], principal: false }] });
  assert.ok(BU.codigoDQB2({ nome: 'x', arvore: { eg1: { 1: null } } }).startsWith('DQB2-'));
  assert.strictEqual(BU.paraAtos(BU.normalizar({ id: 'q', codigo: 'abc', equip: { gemas: [{ hab: 'A' }] } }), h => h).pob, 'abc');
  console.log('ok: build unificada (PoB, DQB1, DQB2, migração, HUD)');
}
{
  // aba Parceiros: leitura da resposta do decapi.me e a lista de canais
  const TV = require('../src/twitch-ao-vivo');
  assert.deepStrictEqual(TV.lerUptime('mano_imp is offline'), { aoVivo: false });
  assert.deepStrictEqual(TV.lerUptime('1 day, 4 hours, 54 minutes, 46 seconds'), { aoVivo: true, minutos: 1734 });
  assert.deepStrictEqual(TV.lerUptime('2 hours, 5 minutes'), { aoVivo: true, minutos: 125 });
  assert.strictEqual(TV.lerUptime('Error: user not found'), null);
  const P = require('../data/parceiros.json');
  assert.ok(P.canais.length && P.canais.every(c => /^[a-z0-9_]{3,25}$/.test(c.twitch) && c.nome), 'parceiros.json: login e nome de cada canal');
  console.log('ok: aba Parceiros (status da Twitch)');
}
{
  // aba Filtro de itens: só ensina; todo link vai para o FilterBlade (site do NeverSink) ou a Twitch dele
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'filtro.js'), 'utf8');
  const urls = src.match(/https?:\/\/[^'"\s)]+/g) || [];
  assert.ok(urls.length >= 3, 'aba Filtro sem links');
  for (const u of urls) assert.ok(/^https:\/\/(www\.filterblade\.xyz|www\.twitch\.tv\/neversink$)/.test(u), 'aba Filtro: link fora do FilterBlade/NeverSink: ' + u);
  assert.ok(src.includes('?game=Poe2'), 'aba Filtro abre o FilterBlade no PoE 2');
  for (const f of ['filterblade-logo.png', 'fundo-lumerius.webp']) assert.ok(fs.existsSync(path.join(__dirname, '..', 'assets', 'filtro', f)), 'falta assets/filtro/' + f);
  assert.ok(/FilterBlade/.test(fs.readFileSync(path.join(__dirname, '..', 'NOTICE.md'), 'utf8')), 'crédito do FilterBlade no NOTICE.md');
  const i18n = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'i18n.js'), 'utf8');
  for (const k of ['navFiltro', 'glosNome_filtro', 'glosFaz_filtro']) assert.strictEqual((i18n.match(new RegExp('\\b' + k + ':', 'g')) || []).length, 2, 'texto em PT e EN: ' + k);
  assert.strictEqual(require('../src/niveis').mostrar('iniciante', 'filtro'), 'ver', 'Filtro de itens aparece para todos os níveis');
  console.log('ok: aba Filtro de itens (só links do FilterBlade/NeverSink, créditos)');
}
