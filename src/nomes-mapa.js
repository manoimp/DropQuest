// Nomes escritos nos mapas: lidos com o OCR que já vem no Windows e corrigidos pela lista de nomes que o app
// já conhece (áreas, chefes e os nomes destacados nos passos da campanha). O OCR sozinho erra letras
// ("Gilbarciral Tarn"); comparando com a lista, fica o nome certo ("Glacial Tarn"). Sem par confiável, nada é inventado.
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

function dicionario(dados) {
  const nomes = new Set([...Object.keys(dados.areas || {}), ...Object.keys(dados.chefes || {})]);
  for (const c of Object.keys(dados.chefes || {})) nomes.add(c.split(',')[0]);
  for (const a of Object.values(dados.areas || {})) for (const c of a.chefes || []) { nomes.add(c); nomes.add(c.split(',')[0]); }
  for (const ato of (dados.campanha || {}).atos || []) for (const p of ato.passos) {
    nomes.add(p.en || '');
    for (const t of [...(p.etapas_en || []), ...(p.notas_en || []), p.texto_en || '']) {
      for (const m of String(t).matchAll(/\{[#@][\w-]+\.([^}]+)\}/g)) nomes.add(m[1].trim());
      // nomes próprios soltos no texto (palavras com maiúscula em sequência, ex.: "Go to Freythorn")
      for (const m of String(t).replace(/\{[#@][\w-]+\./g, '').matchAll(/\b([A-Z][a-z'’]+(?:\s+(?:of\s+the|of|the|[A-Z][a-z'’]+))*)/g)) if (m[1].split(' ').length <= 5) nomes.add(m[1].trim());
    }
  }
  return [...nomes].map(n => n.trim()).filter(n => n.length > 2 && n.length < 40);
}

const so = s => String(s).toLowerCase().replace(/[^a-z]/g, '');
// parecido de 0 a 1 (1 - distância de edição / tamanho)
function parecido(a, b) {
  a = so(a); b = so(b); if (!a || !b) return 0;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return 1 - d[a.length][b.length] / Math.max(a.length, b.length);
}
// parecido pela maior sequência em comum (como o difflib): tolera letras a mais que o OCR inventa
function comum(a, b) {
  a = so(a); b = so(b); if (!a || !b) return 0;
  const d = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1]);
  return 2 * d[a.length][b.length] / (a.length + b.length);
}
function acharNome(lido, lista) {
  let nome = '', nota = 0;
  for (const n of lista) { const p = (parecido(lido, n) + comum(lido, n)) / 2; if (p > nota) { nota = p; nome = n; } }
  return { nome, nota };
}

// roda o OCR do Windows uma vez para todas as imagens; devolve { caminho: [linhas] }
function lerImagens(caminhos, pastaTemp, scriptOrigem) {
  return new Promise(resolve => {
    try {
      fs.mkdirSync(pastaTemp, { recursive: true });
      const script = path.join(pastaTemp, 'ocr-mapa.ps1'), lista = path.join(pastaTemp, 'lista.txt');
      fs.writeFileSync(script, fs.readFileSync(scriptOrigem));          // fora do .asar, para o PowerShell conseguir abrir
      fs.writeFileSync(lista, caminhos.join('\r\n'), 'utf8');
      const saida = path.join(pastaTemp, 'saida.json');
      // o resultado vai para um arquivo UTF-8 (a saída de texto do PowerShell estraga caracteres especiais)
      execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', script, lista, saida],
        { windowsHide: true, timeout: 10 * 60 * 1000 }, () => {
          const r = {};
          try {
            const txt = fs.readFileSync(saida, 'utf8').replace(/^﻿/, '').replace(/[\u0000-\u001f]/g, ' ');
            for (const it of [].concat(JSON.parse(txt).itens || [])) r[it.arq] = [].concat(it.linhas || []).filter(Boolean);
          } catch (e) { if (process.env.MIP_PRINT) process.stderr.write('[ocr] ' + e.message + String.fromCharCode(10)); }
          resolve(r);
        });
    } catch { resolve({}); }
  });
}

module.exports = { dicionario, acharNome, parecido, lerImagens };
