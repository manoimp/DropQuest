// Ícones dos preços (Economia e Price check): o poe.ninja passou a mandar as imagens pelo assets.poe.ninja
// (ex.: .../stackablecurrency/currencyupgradetorare.webp), que o app não carrega (o app nunca chama o poe.ninja
// direto, e a tela só aceita imagens do CDN da GGG e do poe2db). O nome do arquivo é o mesmo da arte oficial do jogo
// (Art/2DItems/Currency/CurrencyUpgradeToRare), que o app já conhece pelos próprios dados (currencies do Crafting,
// catálogo do banco de dados e gemas): o ícone vira a mesma arte no poe2db. Sem par conhecido, fica sem ícone
// (melhor que a imagem quebrada).
'use strict';
const fs = require('fs');

const POE2DB = 'https://cdn.poe2db.tw/image/';
const lerJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const chave = p => String(p || '').split('/').pop().replace(/\.(webp|png|dds)$/i, '').toLowerCase();

// nome do arquivo (minúsculo) → caminho da arte do jogo, a partir dos arquivos de dados do app
function criarMapa(arqs) {
  const m = new Map();
  const pega = ic => { if (typeof ic === 'string' && /^Art\//.test(ic)) { const k = chave(ic); if (k && !m.has(k)) m.set(k, ic.replace(/\.(webp|png|dds)$/i, '')); } };
  const craft = lerJson(arqs.craft);
  if (craft) for (const lista of [craft.acoes, craft.omens, craft.runas, craft.bases]) for (const x of (Array.isArray(lista) ? lista : Object.values(lista || {}))) pega(x && x.icone);
  const cat = lerJson(arqs.catalogo);
  if (cat && cat.categorias) for (const lista of Object.values(cat.categorias)) for (const x of lista || []) pega(x && x.icone);
  const gemas = lerJson(arqs.gemas);
  if (gemas) for (const g of Object.values(gemas)) pega(g && g.i);
  // gemas brutas (Uncut): não estão nos dados do app; arte conferida no poe2db
  for (const a of ['Art/2DItems/Gems/UncutSkillGem', 'Art/2DItems/Gems/UncutSkillGemBuff', 'Art/2DItems/Gems/UncutSupportGem']) pega(a);
  return m;
}

// troca, no próprio objeto, cada ícone do assets.poe.ninja pela arte no poe2db (ou tira, se não houver par)
function consertar(json, mapa) {
  if (!json || typeof json !== 'object' || json._icones) return json;
  const troca = ic => {
    if (typeof ic !== 'string' || !/assets\.poe\.ninja/i.test(ic)) return ic;
    const art = mapa.get(chave(ic)); return art ? POE2DB + art + '.webp' : '';
  };
  for (const mo of ((json.core && json.core.moedas) || [])) if (mo) mo.icone = troca(mo.icone);
  for (const c of Object.values(json.categorias || {})) for (const it of (c && c.itens) || []) if (it) it.icone = troca(it.icone);
  try { Object.defineProperty(json, '_icones', { value: true, enumerable: false }); } catch {}
  return json;
}

module.exports = { criarMapa, consertar, chave };
