// Importa builds no formato do planejador de builds do próprio jogo (.build, JSON), como os que o Mobalytics
// exporta no botão "Download Build File" (um .zip com um .build por variante: Act 1, Act 2... e as de endgame).
// Por enquanto o app mostra só a campanha: Ato 1 a 4 e Interlúdio. As variantes de endgame ficam guardadas.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// lê um .zip simples (o que o navegador baixa) e devolve os arquivos .build de dentro
function lerZip(buf) {
  const arquivos = []; let p = 0;
  while (p + 30 <= buf.length && buf.readUInt32LE(p) === 0x04034b50) {
    const metodo = buf.readUInt16LE(p + 8), comp = buf.readUInt32LE(p + 18), nl = buf.readUInt16LE(p + 26), xl = buf.readUInt16LE(p + 28);
    const nome = buf.slice(p + 30, p + 30 + nl).toString('utf8'), dados = buf.slice(p + 30 + nl + xl, p + 30 + nl + xl + comp);
    if (/\.build$/i.test(nome)) arquivos.push({ nome, texto: (metodo === 8 ? zlib.inflateRawSync(dados) : dados).toString('utf8') });
    p += 30 + nl + xl + comp;
  }
  return arquivos;
}

// "Act 1 - ..." → a1 ... "Interlude - ..." → interludio; o resto é endgame (guardado para depois)
function variante(nome) {
  const m = /^\s*act\s*(\d)/i.exec(nome); if (m) return 'a' + m[1];
  if (/^\s*interlude/i.test(nome)) return 'interludio';
  return null;
}

function converter(arquivos, nomeBase, gemas) {
  const gema = id => {
    const k = String(id || '').split('/').pop(), g = gemas[k] || {};
    return { id: k, nome: g.n || k.replace(/^(SkillGem|SupportGem)/, '').replace(/([a-z])([A-Z])/g, '$1 $2'), icone: g.i || '' };
  };
  const build = { formato: 'atos', id: '', nome: nomeBase, autor: '', link: '', classe: '', ascendencia: '', atos: {}, arvore: {}, endgame: [] };
  for (const a of arquivos) {
    let j; try { j = JSON.parse(a.texto); } catch { continue; }
    const titulo = String(j.name || a.nome).replace(/\.build$/i, '');
    build.autor = build.autor || j.author || ''; build.link = build.link || j.link || '';
    build.classe = build.classe || String(j.ascendancy || '').replace(/\d+$/, '');
    build.ascendencia = build.ascendencia || String(j.ascendancy || '');
    // árvore de passivas da variante: nome interno de cada passiva e o conjunto de arma (1 ou 2; 0 = as duas)
    const passivas = (j.passives || []).filter(p => p && p.id).map(p => [String(p.id), +p.weapon_set || 0]);
    const grupos = (j.skills || []).map(s => ({ ...gema(s.id), nivel: s.level_interval || null, suportes: (s.support_skills || []).map(x => gema(x.id)) }));
    const v = variante(titulo);
    if (v) { build.atos[v] = grupos; build.arvore[v] = passivas; } else build.endgame.push({ titulo: titulo.split(' - ')[0].trim(), grupos, passivas });
    if (!nomeBase) build.nome = titulo.replace(/^[^-]+-\s*/, '');
  }
  build.id = 'importada-' + build.nome.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  let host = ''; try { host = new URL(build.link).hostname.replace(/^www\./, ''); } catch {}
  build.fonte = 'Importada' + (host ? ' de ' + host : '') + (build.autor ? ' · ' + build.autor : '');
  return build;
}

// baixa uma vez os ícones das gemas da build (poe2db), para funcionar sem internet e sem pesar no jogo
async function baixarIcones(build, pasta, arvore) {
  fs.mkdirSync(pasta, { recursive: true });
  const todos = new Set();
  // ícones das passivas grandes (notáveis, pedras angulares e ascendência) da campanha
  if (arvore) for (const lista of Object.values(build.arvore || {})) for (const [id] of lista) { const n = arvore.nos[arvore.ids[id]]; if (n && [1, 2, 6].includes(n[2]) && n[5]) todos.add(n[5]); }
  for (const gs of [...Object.values(build.atos), ...build.endgame.map(e => e.grupos)]) for (const g of gs) { if (g.icone) todos.add(g.icone); g.suportes.forEach(s => s.icone && todos.add(s.icone)); }
  for (const ic of todos) {
    const arq = path.join(pasta, path.basename(ic) + '.webp');
    if (fs.existsSync(arq)) continue;
    try { const r = await fetch('https://cdn.poe2db.tw/image/' + ic + '.webp'); if (r.ok) fs.writeFileSync(arq, Buffer.from(await r.arrayBuffer())); } catch {}
  }
}

async function importar(caminhos, pastaBuilds, gemas, arvore) {
  const arquivos = []; let nomeBase = '';
  for (const c of caminhos) {
    const buf = fs.readFileSync(c);
    if (/\.zip$/i.test(c)) { arquivos.push(...lerZip(buf)); nomeBase = nomeBase || path.basename(c).replace(/\.zip$/i, ''); }
    else arquivos.push({ nome: path.basename(c), texto: buf.toString('utf8') });
  }
  if (!arquivos.length) throw new Error('nenhum arquivo .build encontrado');
  const build = converter(arquivos, nomeBase, gemas);
  if (!Object.keys(build.atos).length) throw new Error('a build não tem variantes de campanha (Act 1, Act 2... ou Interlude)');
  // ascendência: o arquivo traz um código (ex.: "Monk1"); o nome de verdade vem da árvore (ex.: "Martial Artist")
  if (arvore) for (const lista of Object.values(build.arvore)) { const n = lista.map(([id]) => arvore.nos[arvore.ids[id]]).find(n => n && n[6]); if (n) { build.ascendencia = n[6]; break; } }
  await baixarIcones(build, path.join(pastaBuilds, 'icones'), arvore);
  fs.mkdirSync(pastaBuilds, { recursive: true });
  fs.writeFileSync(path.join(pastaBuilds, build.id + '.json'), JSON.stringify(build, null, 1));
  return build;
}

module.exports = { importar, lerZip, converter, baixarIcones };
