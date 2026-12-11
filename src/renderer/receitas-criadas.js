// Receitas de craft › Criadas: as "colinhas" do próprio jogador. Ele registra uma receita que aprendeu: o nome, o item
// em que usou, os itens do craft NA ORDEM em que usou (orbes, essências, presságios, runas… com o ícone, da mesma lista
// do simulador) e uma nota ao lado de cada passo, mais uma nota geral. Pode salvar, editar, deletar e compartilhar:
// o botão Compartilhar copia um código "DQR1-…" que qualquer pessoa com o DropQuest cola em "Importar código".
// Fica guardado neste PC (localStorage), como os passos marcados das receitas prontas.
(function (raiz) {
  const esc = raiz.esc;
  const T = {
    pt: { aba: 'Criadas', nova: '+ Nova receita', importar: 'Importar código', vazio: 'Você ainda não criou nenhuma receita. Crie a sua colinha: os itens que usou, na ordem, com uma nota em cada passo.',
      nome: 'Nome da receita', nomePh: 'Ex.: Anel raro de resistência', item: 'Item / base', itemPh: 'Ex.: Anel de Ouro (Gold Ring), nível 82', notaGeral: 'Notas gerais', notaGeralPh: 'O que você queria, o que deu certo, o que evitar…',
      passos: 'Itens na ordem que você usou', passo: n => `Passo ${n}`, add: '+ Adicionar item', notaPh: 'O que fez neste passo (ex.: até sair vida + resistência)',
      escolher: 'Escolher item', buscar: 'Buscar orbe, essência, presságio, runa…', salvar: 'Salvar', cancelar: 'Cancelar', editar: 'Editar', deletar: 'Deletar',
      compartilhar: 'Compartilhar', copiado: 'Código copiado. Quem tem o DropQuest cola em Receitas › Criadas › Importar código.', deletarConf: n => `Deletar a receita "${n}"?`,
      importarPh: 'Cole aqui o código DQR1-…', importarOk: 'Receita importada.', importarErro: 'Esse código não é de uma receita do DropQuest (DQR1-…).', importarQuebrado: 'Esse código chegou quebrado: o WhatsApp e o Discord apagam o "_" do texto. Peça para quem mandou gerar o código de novo no DropQuest atualizado (ele não usa mais "_") ou enviar dentro de um bloco de código (``` antes e depois).', semNome: 'Dê um nome para a receita.',
      semPassos: 'Adicione pelo menos um item.', naoGravou: 'Não deu para salvar: o espaço de dados do app está cheio. Apague receitas antigas e tente de novo.', salvo: 'Receita salva.', testar: 'Testar no simulador', passosN: n => `${n} ${n === 1 ? 'passo' : 'passos'}`, subir: 'Subir', descer: 'Descer', tirar: 'Tirar', trocar: 'Trocar item',
      deOutro: a => `compartilhada por ${a}`, mais: n => `Mostrar mais (${n})`, colarTit: 'Copie aqui o item craftado', colarDica: 'Copie o item no jogo (Ctrl+C com o mouse em cima), clique aqui e aperte Ctrl+V. Fica como exemplo da receita na prática.', colarErro: 'Isso não é um item copiado do jogo (Ctrl+C no item).', colarTrocar: 'Clique aqui e aperte Ctrl+V para trocar o item', tirarItem: 'Tirar item', itemFeito: 'Item craftado', copiarItem: 'Copiar item (Ctrl+C)', itemCopiado: 'Item copiado: cole no jogo, no trade ou no Crafting.', menos: 'Mostrar menos', autor: 'Seu nome (aparece quando você compartilha)', autorPh: 'Opcional', sem: 'nenhum resultado' },
    en: { aba: 'Created', nova: '+ New recipe', importar: 'Import code', vazio: 'You have not created any recipe yet. Make your own cheat sheet: the items you used, in order, with a note on each step.',
      nome: 'Recipe name', nomePh: 'E.g.: Rare resistance ring', item: 'Item / base', itemPh: 'E.g.: Gold Ring, item level 82', notaGeral: 'General notes', notaGeralPh: 'What you wanted, what worked, what to avoid…',
      passos: 'Items in the order you used them', passo: n => `Step ${n}`, add: '+ Add item', notaPh: 'What you did on this step (e.g.: until life + resistance rolled)',
      escolher: 'Pick item', buscar: 'Search orb, essence, omen, rune…', salvar: 'Save', cancelar: 'Cancel', editar: 'Edit', deletar: 'Delete',
      compartilhar: 'Share', copiado: 'Code copied. Anyone with DropQuest pastes it in Recipes › Created › Import code.', deletarConf: n => `Delete the recipe "${n}"?`,
      importarPh: 'Paste the DQR1-… code here', importarOk: 'Recipe imported.', importarErro: 'That is not a DropQuest recipe code (DQR1-…).', importarQuebrado: 'This code arrived broken: WhatsApp and Discord remove the "_" from text. Ask the sender to generate the code again in the updated DropQuest (it no longer uses "_") or to send it inside a code block (``` before and after).', semNome: 'Give the recipe a name.',
      semPassos: 'Add at least one item.', naoGravou: 'Could not save: the app data space is full. Delete old recipes and try again.', salvo: 'Recipe saved.', testar: 'Try in the simulator', passosN: n => `${n} ${n === 1 ? 'step' : 'steps'}`, subir: 'Move up', descer: 'Move down', tirar: 'Remove', trocar: 'Change item',
      deOutro: a => `shared by ${a}`, mais: n => `Show more (${n})`, colarTit: 'Paste the crafted item here', colarDica: 'Copy the item in game (Ctrl+C with the mouse over it), click here and press Ctrl+V. It stays as a real example of the recipe.', colarErro: 'That is not an item copied from the game (Ctrl+C on the item).', colarTrocar: 'Click here and press Ctrl+V to replace the item', tirarItem: 'Remove item', itemFeito: 'Crafted item', copiarItem: 'Copy item (Ctrl+C)', itemCopiado: 'Item copied: paste it in game, on trade or in Crafting.', menos: 'Show less', autor: 'Your name (shown when you share)', autorPh: 'Optional', sem: 'no results' }
  };
  const tx = k => (T[raiz.L === 'en' ? 'en' : 'pt'])[k];
  const LG = () => raiz.L === 'en' ? 'en' : 'pt';
  const ICONE = p => p ? (/^(file|https?):/.test(p) ? p : 'https://cdn.poe2db.tw/image/' + p + '.webp') : '';
  const CHAVE = 'receitasCriadas', DQR = 'DQR1-';

  // ---------- guardar ----------
  // leitura à prova de dado estragado (receita sem id, sem passos ou com campos de outro tipo fica de fora ou é consertada)
  const ler = () => {
    let l; try { l = JSON.parse(localStorage.getItem(CHAVE) || '[]'); } catch { return []; }
    if (!Array.isArray(l)) return [];
    return l.filter(r => r && typeof r === 'object' && r.id && Array.isArray(r.passos)).map(r => ({ ...r, nome: String(r.nome || 'Receita'), item: String(r.item || ''), notas: String(r.notas || ''), autor: String(r.autor || ''), itemTxt: typeof r.itemTxt === 'string' ? r.itemTxt : '',
      passos: r.passos.filter(p => p && typeof p.item === 'string' && p.item).map(p => ({ item: p.item, nota: String(p.nota || '') })) }));
  };
  // devolve se gravou: com o espaço do app cheio o jogador fica sabendo (não diz "salva" sem ter salvado)
  const gravar = l => { try { localStorage.setItem(CHAVE, JSON.stringify(l)); return true; } catch { return false; } };
  const novoId = () => 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  // ---------- itens do craft (a mesma lista do simulador: data/craft.json) ----------
  let ITENS = null, pedindo = false;
  function carregarItens(depois) {
    if (ITENS || pedindo) return; pedindo = true;
    raiz.imp.craft().then(D => {
      const vistos = new Set(), l = [];
      for (const a of [...((D && D.acoes) || []), ...((D && D.omens) || [])]) {
        const en = (a.nome && (a.nome.en || a.nome)) || ''; if (!en || vistos.has(en)) continue; vistos.add(en);
        l.push({ en, pt: (a.nome && a.nome.pt) || en, ic: a.icone || '' });
      }
      ITENS = l; depois && depois();
    }).catch(() => { ITENS = []; depois && depois(); });
  }
  const itemDe = en => (ITENS || []).find(x => x.en === en) || { en, pt: en, ic: '' };
  const nomeItem = it => LG() === 'pt' && it.pt && it.pt !== it.en ? `${it.pt} (${it.en})` : it.en;
  const ico = (it, cls = 'rcc-ic') => it.ic ? `<img class="${cls}" src="${esc(ICONE(it.ic))}" alt="">` : `<i class="${cls} rcc-ic-sem">◆</i>`;

  // ---------- o item craftado (um só por receita): o texto do Ctrl+C do jogo, mostrado como o cartão do jogo ----------
  const ehItem = t => /^(Item Class|Classe do Item|Rarity|Raridade):/m.test(String(t || ''));
  const RAR = { normal: 'normal', magic: 'magic', rare: 'rare', unique: 'unique', 'mágico': 'magic', raro: 'rare', 'único': 'unique' };
  // o cartão de verdade é o do Crafting (window.cfCartaoHtml); enquanto ele monta (ou se o Crafting não ler o item),
  // aparece o cartão simples abaixo
  const htmlCraft = new Map();
  let elAtual = null;
  function cartaoItem(txt) {
    const k = LG() + '|' + String(txt);   // o cartão sai no idioma do app: trocar de idioma monta de novo
    if (htmlCraft.has(k)) { const h = htmlCraft.get(k); if (h) return `<div id="craft" class="rcc-craft" tabindex="0" data-rcc-cartao>${h}</div>`; }
    else if (window.cfCartaoHtml) { htmlCraft.set(k, null); window.cfCartaoHtml(String(txt)).then(h => { htmlCraft.set(k, h || ''); if (h && elAtual && elAtual.isConnected) raiz.ReceitasCriadas.desenhar(elAtual); }); }
    return cartaoSimples(txt);
  }
  function cartaoSimples(txt) {
    const blocos = String(txt).replace(/\r/g, '').split(/\n-{4,}\n/).map(b => b.split('\n').map(l => l.trim()).filter(Boolean)).filter(b => b.length);
    const cab = blocos.shift() || [], val = re => { const l = cab.find(x => re.test(x)); return l ? l.slice(l.indexOf(':') + 1).trim() : ''; };
    const rar = RAR[val(/^(Rarity|Raridade):/i).toLowerCase()] || 'normal', classe = val(/^(Item Class|Classe do Item):/i);
    const nomes = cab.filter(l => !/^(Item Class|Classe do Item|Rarity|Raridade):/i.test(l));
    // regra global: o item aparece no idioma do app (o jogo pode ter copiado em inglês ou em português)
    const fixo = l => LG() !== 'pt' ? l : l.replace(/^Requires:\s*Level\s*(\d+)/i, 'Requer nível $1').replace(/^Item Level:/i, 'Nível do item:').replace(/^Quality:/i, 'Qualidade:').replace(/^Sockets:/i, 'Soquetes:');
    const tr = l => { const f2 = fixo(l); return esc(f2 !== l ? f2 : window.trLinha && LG() === 'pt' ? window.trLinha(l) : l); };
    const base = n => { const pt = LG() === 'pt' && window.trBase && window.trBase(n); return pt && pt !== n ? `${pt} (${n})` : n; };
    const linha = l => /^\{.*\}$/.test(l) ? `<small class="rcc-cab">${esc(l.replace(/^\{\s*|\s*\}$/g, ''))}</small>` : `<span class="${/\((implicit|implícito)\)$/i.test(l) ? 'imp' : /\((rune|runa|enchant|encantamento)\)$/i.test(l) ? 'run' : ''}">${tr(l.replace(/\s*\((implicit|implícito|rune|runa|enchant|encantamento|crafted|fractured|desecrated)\)$/i, ''))}</span>`;
    return `<div class="rcc-cartao r-${rar}" tabindex="0" data-rcc-cartao title="${esc(tx('copiarItem'))}"><div class="rcc-cart-cab">${nomes.map((n, i) => `<b>${esc(i === nomes.length - 1 ? base(n) : n)}</b>`).join('')}<small>${esc(classe)}</small></div>${blocos.map(b => `<div class="rcc-bl">${b.map(linha).join('')}</div>`).join('')}</div>`;
  }

  // ---------- código para compartilhar (JSON comprimido em base64) ----------
  // base64 PADRÃO (+ e /), sem "_" nem "-": WhatsApp e Discord apagam "_" (itálico) e o código chegava quebrado.
  // O leitor aceita os dois (os códigos antigos, com - e _, continuam abrindo)
  const b64 = bytes => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/=+$/, ''); };
  const deB64 = s => { const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(bin, c => c.charCodeAt(0)); };
  async function paraCodigo(r) {
    const j = JSON.stringify({ n: r.nome, i: r.item || '', x: r.notas || '', a: r.autor || '', p: r.passos.map(p => [p.item, p.nota || '']), t: r.itemTxt || '' });
    const z = await new Response(new Blob([j]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();
    return DQR + b64(new Uint8Array(z));
  }
  async function doCodigo(txt) {
    const c = String(txt || '').replace(/\s+/g, ''); if (!c.startsWith(DQR)) throw new Error('codigo');
    let j; try { const txtJ = await new Response(new Blob([deB64(c.slice(DQR.length))]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text(); j = JSON.parse(txtJ); } catch { throw new Error('quebrado'); }   // começa com DQR1- mas não abre: chegou cortado (o chat apagou caracteres)
    const passos = (Array.isArray(j.p) ? j.p : []).slice(0, 60).map(x => ({ item: String((x || [])[0] || '').slice(0, 80), nota: String((x || [])[1] || '').slice(0, 500) })).filter(p => p.item);
    if (!passos.length) throw new Error('codigo');
    return { id: novoId(), nome: String(j.n || 'Receita').slice(0, 80), item: String(j.i || '').slice(0, 120), notas: String(j.x || '').slice(0, 2000), autor: String(j.a || '').slice(0, 40), itemTxt: ehItem(j.t) ? String(j.t).slice(0, 6000) : '', importada: true, passos, criada: Date.now() };
  }

  // ---------- estado da aba ----------
  const LIMITE = 10;   // a lista da lateral mostra 10 receitas; o resto fica em "Mostrar mais"
  let todas = false, atual = null, editando = null, picker = null, aviso = '', avisoErro = false, importando = false;
  const copia = r => JSON.parse(JSON.stringify(r));
  function avisar(el, t, erro) { aviso = t; avisoErro = !!erro; raiz.ReceitasCriadas.desenhar(el); setTimeout(() => { if (aviso === t) { aviso = ''; const a = el.querySelector('.rcc-aviso'); if (a) a.remove(); } }, erro ? 9000 : 3200); }

  function htmlLista(lista) {
    // mais de 10: mostra as 10 primeiras (e a que está aberta, se ficou para trás) e o botão Mostrar mais / Mostrar menos
    const visiveis = todas || lista.length <= LIMITE ? lista : lista.filter((r, i) => i < LIMITE || r.id === atual);
    const resto = lista.length - visiveis.length;
    const itens = visiveis.map(r => `<button class="rc-item${r.id === atual && !editando ? ' on' : ''}" data-rcc="${esc(r.id)}"><b>${esc(r.nome)}</b><small>${esc(tx('passosN')(r.passos.length))}${r.importada && r.autor ? ' · ' + esc(tx('deOutro')(r.autor)) : ''}</small>
      <span class="rcc-mini">${r.passos.slice(0, 6).map(p => ico(itemDe(p.item), 'rcc-mi')).join('')}</span></button>`).join('');
    return `<button class="btn prim rcc-nova" data-rcc-nova>${esc(tx('nova'))}</button><button class="btn rcc-imp" data-rcc-importar>${esc(tx('importar'))}</button>
      ${importando ? `<div class="rcc-impbox"><textarea id="rcc-cod" placeholder="${esc(tx('importarPh'))}" spellcheck="false"></textarea><div class="linha-btn"><button class="btn prim" data-rcc-importar-ok>${esc(tx('importar'))}</button><button class="btn" data-rcc-importar-nao>${esc(tx('cancelar'))}</button></div></div>` : ''}
      ${itens}${lista.length > LIMITE ? `<button class="rcc-mais" data-rcc-mais>${esc(todas ? tx('menos') : tx('mais')(resto))}</button>` : ''}`;
  }
  function htmlVer(r) {
    return `<div class="rc-meio cartao rcc-ver"><div class="rot"><span class="los"></span>${esc(r.nome)}${r.item ? ' · ' + esc(r.item) : ''}</div>
      ${r.importada && r.autor ? `<p class="rcc-de">${esc(tx('deOutro')(r.autor))}</p>` : ''}
      <div class="rcc-duas ${r.itemTxt ? '' : 'so'}"><div class="rcc-col"><div class="rot">${esc(tx('passos'))}</div><ol class="rcc-passos">${r.passos.map((p, i) => { const it = itemDe(p.item); return `<li><span class="rcc-n">${i + 1}</span>${ico(it)}<b>${esc(nomeItem(it))}</b><p>${esc(p.nota || '—')}</p></li>`; }).join('')}</ol></div>
      ${r.itemTxt ? `<div class="rcc-col rcc-feito"><div class="rot">${esc(tx('itemFeito'))}</div>${cartaoItem(r.itemTxt)}<button class="btn" data-rcc-copiar-item>⧉ ${esc(tx('copiarItem'))}</button></div>` : ''}</div>
      ${r.notas ? `<div class="rcc-ng"><div class="rot">${esc(tx('notaGeral'))}</div><p>${esc(r.notas)}</p></div>` : ''}
      <div class="linha-btn"><button class="btn prim" data-rcc-editar>${esc(tx('editar'))}</button><button class="btn" data-rcc-compartilhar>⧉ ${esc(tx('compartilhar'))}</button><button class="btn" data-rc-ir="craft">${esc(tx('testar'))}</button><button class="btn leve rcc-del" data-rcc-deletar>${esc(tx('deletar'))}</button></div></div>`;
  }
  function htmlEditar(r) {
    const linha = (p, i) => { const it = itemDe(p.item); return `<li data-i="${i}"><span class="rcc-n">${i + 1}</span>
      <button class="rcc-it" data-rcc-trocar="${i}" title="${esc(tx('trocar'))}">${ico(it)}<b>${esc(nomeItem(it))}</b></button>
      <textarea data-rcc-nota="${i}" rows="2" placeholder="${esc(tx('notaPh'))}">${esc(p.nota || '')}</textarea>
      <span class="rcc-ord"><button data-rcc-sobe="${i}" title="${esc(tx('subir'))}" ${i ? '' : 'disabled'}>▲</button><button data-rcc-desce="${i}" title="${esc(tx('descer'))}" ${i < r.passos.length - 1 ? '' : 'disabled'}>▼</button><button data-rcc-tira="${i}" title="${esc(tx('tirar'))}">✕</button></span></li>`; };
    return `<div class="rc-meio cartao rcc-edit">
      <div class="rcc-campos"><label>${esc(tx('nome'))}<input id="rcc-nome" maxlength="80" value="${esc(r.nome || '')}" placeholder="${esc(tx('nomePh'))}"></label>
        <label>${esc(tx('item'))}<input id="rcc-item" maxlength="120" value="${esc(r.item || '')}" placeholder="${esc(tx('itemPh'))}"></label></div>
      <div class="rcc-duas"><div class="rcc-col"><div class="rot">${esc(tx('passos'))}</div>
      <ol class="rcc-passos rcc-ed">${r.passos.map(linha).join('')}</ol>
      <button class="btn rcc-add" data-rcc-add>${esc(tx('add'))}</button></div>
      <div class="rcc-col"><div class="rot">${esc(tx('colarTit'))}</div>
      <div class="rcc-colar ${r.itemTxt ? 'cheio' : ''}" tabindex="0" data-rcc-colar>${r.itemTxt ? cartaoItem(r.itemTxt) + `<small>${esc(tx('colarTrocar'))}</small>` : `<span class="rcc-colar-ic">⧉</span><b>${esc(tx('colarTit'))}</b><small>${esc(tx('colarDica'))}</small>`}</div>
      ${r.itemTxt ? `<button class="btn leve rcc-tirar" data-rcc-tirar-item>${esc(tx('tirarItem'))}</button>` : ''}</div></div>
      <label class="rcc-lab">${esc(tx('notaGeral'))}<textarea id="rcc-notas" rows="3" placeholder="${esc(tx('notaGeralPh'))}">${esc(r.notas || '')}</textarea></label>
      <label class="rcc-lab rcc-autor">${esc(tx('autor'))}<input id="rcc-autor" maxlength="40" value="${esc(r.autor || '')}" placeholder="${esc(tx('autorPh'))}"></label>
      <div class="linha-btn"><button class="btn prim" data-rcc-salvar>${esc(tx('salvar'))}</button><button class="btn" data-rcc-cancelar>${esc(tx('cancelar'))}</button></div></div>`;
  }
  function htmlPicker() {
    if (!picker) return '';
    if (!ITENS) return `<div class="rcc-pick-fundo"><div class="rcc-pick cartao"><p class="desc">…</p></div></div>`;
    const q = (picker.busca || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const l = ITENS.filter(x => !q || (x.en + ' ' + x.pt).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q)).slice(0, 80);
    return `<div class="rcc-pick-fundo"><div class="rcc-pick cartao"><div class="rcc-pick-topo"><b>${esc(tx('escolher'))}</b><button class="cf-mini" data-rcc-pick-fechar>✕</button></div>
      <input id="rcc-busca" type="search" spellcheck="false" placeholder="${esc(tx('buscar'))}" value="${esc(picker.busca || '')}">
      <ul>${l.map(x => `<li><button data-rcc-pick="${esc(x.en)}">${ico(x)}<span><b>${esc(LG() === 'pt' ? x.pt : x.en)}</b>${LG() === 'pt' && x.pt !== x.en ? `<small>${esc(x.en)}</small>` : ''}</span></button></li>`).join('') || `<li class="vazio">${esc(tx('sem'))}</li>`}</ul></div></div>`;
  }

  raiz.ReceitasCriadas = {
    codigo: r => paraCodigo(r),   // usados pelo teste (scripts) e por quem quiser gerar o código de uma receita
    aba: () => tx('aba'),
    total: () => ler().length,
    desenhar(el) {
      elAtual = el;
      carregarItens(() => raiz.ReceitasCriadas.desenhar(el));
      const lista = ler();
      if (!editando && atual && !lista.some(r => r.id === atual)) atual = null;
      if (!editando && !atual && lista.length) atual = lista[0].id;
      const r = lista.find(x => x.id === atual);
      const cont = el.querySelector('.rc-aba-criadas small'); if (cont) cont.textContent = lista.length;   // o número da aba acompanha
      el.querySelector('.rc-lista').innerHTML = htmlLista(lista);
      el.querySelector('.rc-det').innerHTML = `${aviso ? `<p class="rcc-aviso ${avisoErro ? 'erro' : ''}">${esc(aviso)}</p>` : ''}${editando ? htmlEditar(editando) : r ? htmlVer(r) : `<div class="rc-meio cartao"><p class="desc">${esc(tx('vazio'))}</p></div>`}${htmlPicker()}`;
      if (picker) { const b = el.querySelector('#rcc-busca'); if (b) { b.focus(); b.setSelectionRange(b.value.length, b.value.length); } }
    },
    // o que foi digitado nos campos volta para o rascunho antes de redesenhar (não perde texto ao reordenar)
    lerCampos(el) {
      if (!editando) return;
      const v = id => { const e = el.querySelector(id); return e ? e.value : undefined; };
      if (v('#rcc-nome') !== undefined) editando.nome = v('#rcc-nome');
      if (v('#rcc-item') !== undefined) editando.item = v('#rcc-item');
      if (v('#rcc-notas') !== undefined) editando.notas = v('#rcc-notas');
      if (v('#rcc-autor') !== undefined) editando.autor = v('#rcc-autor');
      el.querySelectorAll('[data-rcc-nota]').forEach(t => { const p = editando.passos[+t.dataset.rccNota]; if (p) p.nota = t.value; });
    },
    async clique(el, b) {
      const R = raiz.ReceitasCriadas, d = b.dataset;
      R.lerCampos(el);
      if (d.rccPickFechar !== undefined) { picker = null; return R.desenhar(el); }
      if (b.hasAttribute('data-rcc-copiar-item')) { const r = ler().find(x => x.id === atual); if (r && r.itemTxt) { await raiz.imp.copiarTexto(r.itemTxt); avisar(el, tx('itemCopiado')); } return; }
      if (b.hasAttribute('data-rcc-tirar-item') && editando) { editando.itemTxt = ''; return R.desenhar(el); }
      if (b.hasAttribute('data-rcc-mais')) { todas = !todas; return R.desenhar(el); }
      if (d.rcc) { atual = d.rcc; editando = null; return R.desenhar(el); }
      if (b.hasAttribute('data-rcc-nova')) { editando = { id: novoId(), nome: '', item: '', notas: '', autor: localStorage.getItem('receitasAutor') || '', passos: [], criada: Date.now() }; picker = { i: -1, busca: '' }; return R.desenhar(el); }
      if (b.hasAttribute('data-rcc-importar')) { importando = !importando; R.desenhar(el); const t = el.querySelector('#rcc-cod'); if (t) t.focus(); return; }
      if (b.hasAttribute('data-rcc-importar-nao')) { importando = false; return R.desenhar(el); }
      if (b.hasAttribute('data-rcc-importar-ok')) {
        const t = el.querySelector('#rcc-cod');
        try { const r = await doCodigo(t && t.value); const l = ler(); l.unshift(r); if (!gravar(l)) return avisar(el, tx('naoGravou'), true); atual = r.id; editando = null; importando = false; return avisar(el, tx('importarOk')); }
        catch (e) { return avisar(el, tx(e && e.message === 'quebrado' ? 'importarQuebrado' : 'importarErro'), true); }
      }
      if (b.hasAttribute('data-rcc-editar')) { const r = ler().find(x => x.id === atual); if (r) editando = copia(r); return R.desenhar(el); }
      if (b.hasAttribute('data-rcc-cancelar')) { editando = null; picker = null; return R.desenhar(el); }
      if (b.hasAttribute('data-rcc-deletar')) { const l = ler(), r = l.find(x => x.id === atual); if (r && confirm(tx('deletarConf')(r.nome))) { if (!gravar(l.filter(x => x.id !== atual))) return avisar(el, tx('naoGravou'), true); atual = null; } return R.desenhar(el); }
      if (b.hasAttribute('data-rcc-compartilhar')) { const r = ler().find(x => x.id === atual); if (r) { const c = await paraCodigo(r); await raiz.imp.copiarTexto(c); avisar(el, tx('copiado')); } return; }
      if (!editando) return;
      if (b.hasAttribute('data-rcc-add')) { picker = { i: -1, busca: '' }; return R.desenhar(el); }
      if (d.rccTrocar !== undefined) { picker = { i: +d.rccTrocar, busca: '' }; return R.desenhar(el); }
      if (d.rccPick) { if (picker.i >= 0 && editando.passos[picker.i]) editando.passos[picker.i].item = d.rccPick; else editando.passos.push({ item: d.rccPick, nota: '' }); picker = null; R.desenhar(el); const ts = el.querySelectorAll('[data-rcc-nota]'); const alvo = ts[ts.length - 1]; if (alvo) alvo.focus(); return; }
      const P = editando.passos, mover = (i, j) => { const [x] = P.splice(i, 1); P.splice(j, 0, x); };
      if (d.rccSobe !== undefined) { const i = +d.rccSobe; if (i > 0) mover(i, i - 1); return R.desenhar(el); }
      if (d.rccDesce !== undefined) { const i = +d.rccDesce; if (i < P.length - 1) mover(i, i + 1); return R.desenhar(el); }
      if (d.rccTira !== undefined) { P.splice(+d.rccTira, 1); return R.desenhar(el); }
      if (b.hasAttribute('data-rcc-salvar')) {
        editando.nome = String(editando.nome || '').trim();
        if (!editando.nome) return avisar(el, tx('semNome'), true);
        if (!editando.passos.length) return avisar(el, tx('semPassos'), true);
        if (editando.autor) localStorage.setItem('receitasAutor', editando.autor);
        const l = ler(), i = l.findIndex(x => x.id === editando.id); editando.editada = Date.now();
        if (i >= 0) l[i] = editando; else l.unshift(editando);
        if (!gravar(l)) return avisar(el, tx('naoGravou'), true);
        atual = editando.id; editando = null; return avisar(el, tx('salvo'));
      }
    },
    // Ctrl+V no slot (ou em qualquer lugar da edição, fora dos campos de texto): guarda o item
    colou(el, ev) {
      if (!editando) return;
      const alvo = ev.target, noSlot = alvo.closest && alvo.closest('[data-rcc-colar]'), emCampo = /^(INPUT|TEXTAREA)$/.test(alvo.tagName);
      if (!noSlot && emCampo) return;
      const t = (ev.clipboardData && ev.clipboardData.getData('text')) || '';
      if (!ehItem(t)) { if (noSlot) { ev.preventDefault(); raiz.ReceitasCriadas.lerCampos(el); avisar(el, tx('colarErro'), true); } return; }
      ev.preventDefault(); raiz.ReceitasCriadas.lerCampos(el); editando.itemTxt = t.slice(0, 6000); raiz.ReceitasCriadas.desenhar(el);
    },
    tecla(el, ev) {   // Ctrl+C com o cartão do item em foco copia o item (no jeito do jogo); Esc fecha o seletor
      if (ev.key === 'Escape' && (picker || importando)) { ev.preventDefault(); raiz.ReceitasCriadas.lerCampos(el); picker = null; importando = false; return raiz.ReceitasCriadas.desenhar(el); }
      if (!(ev.ctrlKey || ev.metaKey) || ev.key.toLowerCase() !== 'c' || !ev.target.closest || !ev.target.closest('[data-rcc-cartao]')) return;
      const r = editando || ler().find(x => x.id === atual); if (!r || !r.itemTxt) return;
      ev.preventDefault(); raiz.imp.copiarTexto(r.itemTxt).then(() => avisar(el, tx('itemCopiado')));
    },
    digitou(el, ev) {
      if (ev.target.id !== 'rcc-busca') return raiz.ReceitasCriadas.lerCampos(el);   // o rascunho acompanha o que é digitado
      if (picker) { picker.busca = ev.target.value; raiz.ReceitasCriadas.lerCampos(el); raiz.ReceitasCriadas.desenhar(el); }
    }
  };
})(window);
