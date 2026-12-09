// Validação do Drop Builder: baixa o motor (Path of Building PoE2) e roda os testes de cálculo do próprio PoB nele.
// Uso: node scripts/validar-builder.js [pasta] [versão]   (sem versão = a última publicada no GitHub do PoB)
// Resultado esperado: todos os testes passando (os "pendentes" são os que o próprio PoB marca sem corpo).
const path = require('path'), fs = require('fs'), os = require('os');
const baixador = require('../src/builder/pob-baixar');
const { abrirMotor } = require('../src/builder/pob-motor');
(async () => {
  const pasta = process.argv[2] || path.join(os.tmpdir(), 'dropquest-pob'), tag = process.argv[3] || (await baixador.ultimaVersao()).tag;
  const destino = path.join(pasta, tag);
  if (!fs.existsSync(path.join(destino, 'dropquest-pob.json'))) { process.stdout.write('baixando ' + tag + '… '); await baixador.baixar(tag, pasta); console.log('ok'); }
  const m = abrirMotor(destino);
  console.log('motor aberto em', m.abriuEm, 'ms · Path of Building PoE2', m.info.tag);
  const arquivos = fs.readdirSync(path.join(destino, 'spec', 'System')).map(f => '../spec/System/' + f);
  const r = m.testar(arquivos);
  for (const a of r.arquivos) console.log('  ', a.arquivo.padEnd(34), 'passou', a.passou, a.falhou ? ' FALHOU ' + a.falhou : '', a.pendente ? ' pendente ' + a.pendente : '');
  console.log(`total: ${r.passou} passaram, ${r.falhou} falharam, ${r.pendente || 0} pendentes`);
  if (r.erros.length) console.log(r.erros.slice(0, 20).join('\n'));
  process.exit(r.falhou ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(1); });
