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
assert.ok(c.entrou('Clearfell'));
assert.strictEqual(c.passo, 0); assert.ok(c.inicio);
assert.ok(!c.entrou('Clearfell Encampment'));
assert.ok(c.entrou('The Grelwood')); assert.strictEqual(c.passo, 1);
assert.ok(c.entrou('O Vale Vermelho')); assert.strictEqual(c.passo, 2);
c.entrou('The Grim Tangle'); c.entrou('Cemetery of the Eternals'); assert.strictEqual(c.passo, 4);
c.entrou('Mausoleum of the Praetor'); assert.strictEqual(c.passo, 5);
c.entrou('Cemetery of the Eternals'); assert.strictEqual(c.passo, 6);
assert.ok(!c.entrou('Hideout Aleatório'));
c.ir(0, 14); assert.ok(c.entrou('Vastiri Outskirts')); assert.strictEqual(c.ato, 1);
assert.ok(c.temposAto.a1.fim && c.temposAto.a2.ini);
c.voltar(); assert.strictEqual(c.ato, 0); assert.strictEqual(c.passo, 14);
assert.strictEqual(c.feitos.size, 14);

// fim da campanha: no último passo, entrar em Oriath encerra a corrida
const cf = new Campanha(dados); cf.entrou('Clearfell', 1000);
const ua = dados.atos.length - 1; cf.ir(ua, dados.atos[ua].passos.length - 1, 5000);
assert.strictEqual(cf.entrou('Oriath', 9000), 'fim');
assert.ok(cf.parciais()[dados.atos[ua].id] === 8000);

// builds: todas abrem
for (const f of fs.readdirSync(path.join(__dirname, '..', 'data', 'builds'))) JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'builds', f), 'utf8'));

console.log('ok: leitor do log, campanha (' + dados.atos.reduce((s, a) => s + a.passos.length, 0) + ' passos) e builds');
