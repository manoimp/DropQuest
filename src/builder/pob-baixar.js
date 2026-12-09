// Drop Builder · baixa o motor do Path of Building PoE2 (código aberto, licença MIT) direto do GitHub oficial.
// Só o que o cálculo usa: o código (src, sem as imagens), os dados, a árvore da versão atual do jogo, as bibliotecas Lua
// e duas DLLs do próprio PoB (lua51.dll = LuaJIT e lua-utf8.dll). Cada versão fica numa pasta própria; a anterior só sai
// depois que a nova passa no teste (pob-motor.js). Nada aqui roda código: só baixa e confere o tamanho de cada arquivo.
const fs = require('fs');
const path = require('path');

const REPO = 'PathOfBuildingCommunity/PathOfBuilding-PoE2';
const API = 'https://api.github.com/repos/' + REPO;
const RAW = 'https://raw.githubusercontent.com/' + REPO + '/';
const UA = { 'User-Agent': 'DropQuest (github.com/manoimp/DropQuest)' };

// quais arquivos do repositório entram (o resto, como imagens e o programa de janela, fica de fora)
function precisa(p, arvores) {
  if (p.split('/').some(x => x === '..' || x === '.' || !x)) return false;   // nunca sai da pasta do motor
  if (/^runtime\/(lua51|lua-utf8)\.dll$/.test(p)) return true;
  if (/^runtime\/lua\/.+\.lua$/.test(p)) return true;
  if (/^LICENSE\.md$/.test(p)) return true;
  // os testes de cálculo do próprio PoB: a versão nova só entra no app se passar neles
  if (/^spec\/System\/Test(Defence|Attacks|Offence|ItemMods|ItemParse|Skills|Ailments|Debuffs|Socketables|WeaponSetPoints)_spec\.lua$/.test(p)) return true;
  if (!p.startsWith('src/')) return false;
  if (/^src\/(Assets|Export)\//.test(p)) return false;
  if (/\.(png|jpg|zst|webp|dds)$/i.test(p)) return false;
  const m = /^src\/TreeData\/([^/]+)\//.exec(p);
  if (m) return arvores.includes(m[1]);
  return /\.(lua|json|txt|xml)$/i.test(p);
}

async function pedirJson(url) {
  const r = await fetch(url, { headers: UA }); if (!r.ok) throw new Error('GitHub respondeu ' + r.status);
  return r.json();
}
// a última versão publicada do PoB PoE2 (tag e data)
async function ultimaVersao() { const r = await pedirJson(API + '/releases/latest'); return { tag: r.tag_name, data: r.published_at }; }

// baixa a versão "tag" para pasta/<tag>; avisa o andamento (0..1); devolve a pasta
async function baixar(tag, pastaBase, aoAndar) {
  // uma versão publicada (v0.24.0) ou um commit exato (40 letras e números, para testes)
  if (!/^v?\d+(\.\d+){1,3}$/.test(tag) && !/^[0-9a-f]{40}$/.test(tag)) throw new Error('versão inválida: ' + tag);
  const arv = await pedirJson(`${API}/git/trees/${encodeURIComponent(tag)}?recursive=1`);
  if (arv.truncated) throw new Error('lista de arquivos incompleta');
  // árvore: só a versão mais nova (e a "legion", das joias atemporais)
  const versoes = [...new Set(arv.tree.filter(f => /^src\/TreeData\/\d+_\d+\//.test(f.path)).map(f => f.path.split('/')[2]))]
    .sort((a, b) => a.split('_').map(Number).reduce((s, n, i) => s + n * (i ? 1 : 1000), 0) - b.split('_').map(Number).reduce((s, n, i) => s + n * (i ? 1 : 1000), 0));
  const arvores = [versoes[versoes.length - 1], 'legion'];
  const lista = arv.tree.filter(f => f.type === 'blob' && precisa(f.path, arvores));
  const destino = path.join(pastaBase, tag), temp = destino + '.baixando';
  fs.rmSync(temp, { recursive: true, force: true });
  const total = lista.reduce((s, f) => s + f.size, 0); let feito = 0, i = 0;
  // 6 downloads ao mesmo tempo; cada arquivo precisa vir com o tamanho que o GitHub informou
  async function trabalhador() {
    while (i < lista.length) {
      const f = lista[i++], url = RAW + encodeURIComponent(tag) + '/' + f.path.split('/').map(encodeURIComponent).join('/');
      let buf = null;
      for (let t = 0; t < 3 && !buf; t++) { try { const r = await fetch(url, { headers: UA }); if (r.ok) { const b = Buffer.from(await r.arrayBuffer()); if (b.length === f.size) buf = b; } } catch {} }
      if (!buf) throw new Error('não baixou ' + f.path);
      const alvo = path.join(temp, ...f.path.split('/'));
      fs.mkdirSync(path.dirname(alvo), { recursive: true }); fs.writeFileSync(alvo, buf);
      feito += f.size; if (aoAndar) aoAndar(feito / total);
    }
  }
  await Promise.all(Array.from({ length: 6 }, trabalhador));
  fs.writeFileSync(path.join(temp, 'dropquest-pob.json'), JSON.stringify({ tag, arvore: arvores[0], arquivos: lista.length, bytes: total, baixado: new Date().toISOString() }, null, 1));
  fs.rmSync(destino, { recursive: true, force: true });
  fs.renameSync(temp, destino);
  return destino;
}

// versões que já estão na pasta (a mais nova primeiro)
function instaladas(pastaBase) {
  try {
    return fs.readdirSync(pastaBase).filter(d => fs.existsSync(path.join(pastaBase, d, 'dropquest-pob.json')))
      .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
  } catch { return []; }
}

module.exports = { ultimaVersao, baixar, instaladas, REPO };

// uso em desenvolvimento: node src/builder/pob-baixar.js <pasta> [tag]
if (require.main === module) {
  (async () => {
    const pasta = process.argv[2], tag = process.argv[3] || (await ultimaVersao()).tag;
    let ultimo = -1;
    const d = await baixar(tag, pasta, p => { const n = Math.floor(p * 20); if (n !== ultimo) { ultimo = n; process.stdout.write(n * 5 + '% '); } });
    console.log('\npronto:', d);
  })().catch(e => { console.error(e.message); process.exit(1); });
}
