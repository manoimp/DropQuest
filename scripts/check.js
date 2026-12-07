// Testes rápidos sem abrir o app: node scripts/check.js
const assert = require('assert');
const vm = require('vm');

// sintaxe de todos os arquivos do app (processo principal e telas): um erro aqui deixa o painel em branco
for (const pasta of ['src', 'src/renderer', 'src/renderer/mapas']) {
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

// builds: todas abrem
for (const f of fs.readdirSync(path.join(__dirname, '..', 'data', 'builds'))) JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'builds', f), 'utf8'));

console.log('ok: leitor do log, cronômetro do mapa, campanha (' + dados.atos.reduce((s, a) => s + a.passos.length, 0) + ' passos) e builds');
