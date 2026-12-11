// Aba Filtro: guia de ensinamento do filtro de itens com o FilterBlade (site do NeverSink).
// O app só ENSINA: criar, editar, baixar, sincronizar e atualizar o filtro acontecem sempre no site
// (filterblade.xyz), aberto no navegador da pessoa. Nada abre sozinho: só no clique em um botão.
// Créditos: FilterBlade e o filtro NeverSink (ver NOTICE.md). Ícone e print do site em assets/filtro.
(function (raiz) {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const en = () => raiz.L === 'en';
  const SITE = 'https://www.filterblade.xyz/?game=Poe2';
  const LINKS = {
    site: SITE,
    faq: 'https://www.filterblade.xyz/FAQ',
    perfis: 'https://www.filterblade.xyz/Profile',
    twitch: 'https://www.twitch.tv/neversink'
  };
  const SETA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const TW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4.3 1 2 5v15h5v3h3l3-3h4l5-5V1zm15.7 13-3 3h-5l-3 3v-3H5V3h15zM16 6.5h-2v6h2zm-5 0H9v6h2z"/></svg>';
  const PASTA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h5l2 2.2h8A1.5 1.5 0 0 1 21 8.7v9.8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z" fill="currentColor"/></svg>';

  // os 6 passos do guia: título, linhas curtas e o botão (sempre para o site, menos a pasta do PC)
  function passos() {
    const E = en();
    return [
      { t: E ? 'Pick the strictness' : 'Escolha a rigidez',
        l: E ? ['Strictness = how much junk the filter hides: Soft → Regular → Semi-Strict → Strict → Very Strict → Uber Strict → Uber+1.', 'Start on <b>Semi-Strict</b>. Too many items on the ground? Go up <b>one level at a time</b>.', 'Your own edits are kept when you change the strictness.']
             : ['Rigidez (Strictness) = quanto lixo o filtro esconde: Soft → Regular → Semi-Strict → Strict → Very Strict → Uber Strict → Uber+1.', 'Comece no <b>Semi-Strict</b>. Viu item demais no chão? Suba <b>um nível por vez</b>.', 'Suas mudanças continuam quando você troca a rigidez.'],
        b: ['site', E ? 'Open FilterBlade' : 'Abrir no FilterBlade'] },
      { t: E ? 'Create or open' : 'Crie ou abra',
        l: E ? ['Start from the ready NeverSink filter: it is already solid, you only tweak what bothers you.', 'Not sure? Use <b>Auto-Adjust for build</b>: pick your class, apply and export.', 'Sign in with <b>Login with PoE</b> to keep it (the password stays on the official site). Your filters live in <b>My Filters</b>.']
             : ['Comece pelo filtro pronto do NeverSink: ele já é bom, você só ajusta o que te incomoda.', 'Não sabe por onde ir? Use <b>Auto-Adjust for build</b>: escolha sua classe, aplique e exporte.', 'Entre com <b>Login with PoE</b> para guardar (a senha fica só no site oficial). Seus filtros ficam em <b>My Filters</b>.'],
        b: ['site', E ? 'Open FilterBlade' : 'Abrir no FilterBlade'] },
      { t: E ? 'Import' : 'Importar',
        l: E ? ['A <b>.filter</b> file can\'t be imported: it doesn\'t keep what was changed.', 'To use someone else\'s filter, open their <b>Profile</b> on FilterBlade or ask for the share link.']
             : ['Arquivo <b>.filter</b> não importa: ele não guarda o que foi mudado.', 'Quer o filtro de alguém? Abra o <b>perfil</b> da pessoa no FilterBlade ou peça o link de compartilhamento.'],
        b: ['perfis', E ? 'See profiles' : 'Ver perfis'] },
      { t: E ? 'Edit' : 'Altere',
        l: E ? ['<b>Customize</b> tab: ticked box shows, unticked hides.', 'Click the item sample to change text, border and background colors, sound, minimap icon and beam.', 'Avoid <b>Disable</b>: items may show up pink (error). Use the search (Ctrl+K) to find any item.']
             : ['Aba <b>Customize</b>: caixinha marcada mostra, desmarcada esconde.', 'Clique na amostra do item para mudar cor do texto, borda, fundo, som, ícone do minimapa e feixe de luz.', 'Evite o <b>Disable</b>: o item pode aparecer rosa (erro). Use a busca (Ctrl+K) para achar qualquer item.'],
        b: ['site', E ? 'Open FilterBlade' : 'Abrir no FilterBlade'] },
      { t: E ? 'Save and use it' : 'Salve e use no jogo',
        l: E ? ['On the site: <b>Export</b>. <b>Upload once</b> sends it to your PoE account (PC, PS5 and Xbox). <b>Download</b> gives the file (PC only).', 'PC with Download: put the file in <b>Documents\\My Games\\Path of Exile 2</b>.', 'In game: <b>Options → Game → Item Filter</b>, refresh the list and pick yours.']
             : ['No site: <b>Export</b>. <b>Upload once</b> manda para a sua conta do PoE (PC, PS5 e Xbox). <b>Download</b> baixa o arquivo (só PC).', 'PC com Download: coloque o arquivo em <b>Documentos\\My Games\\Path of Exile 2</b>.', 'No jogo: <b>Options → Game → Item Filter</b>, atualize a lista e escolha o seu.'],
        b: ['site', E ? 'Export on FilterBlade' : 'Exportar no FilterBlade'], pasta: true },
      { t: E ? 'Update' : 'Atualize',
        l: E ? ['New patch or league? Open your filter in <b>My Filters</b> and export again: your edits come along.', 'A downloaded file and a synced filter <b>don\'t update by themselves</b>.', 'First week of a league: update daily. After that, once a week.']
             : ['Patch ou liga nova? Abra seu filtro em <b>My Filters</b> e exporte de novo: suas mudanças vêm junto.', 'Arquivo baixado e filtro sincronizado <b>não se atualizam sozinhos</b>.', 'Primeira semana de liga: atualize todo dia. Depois, uma vez por semana.'],
        b: ['faq', E ? 'FilterBlade FAQ' : 'FAQ do FilterBlade'] }
    ];
  }

  function cartao(p, i) {
    return `<div class="cartao fb-passo" style="animation-delay:${0.08 * i + 0.25}s">
      <span class="fb-n">${en() ? 'STEP' : 'PASSO'} ${i + 1}</span>
      <h3>${esc(p.t)}</h3>
      <ul>${p.l.map(x => `<li>${x}</li>`).join('')}</ul>
      <div class="fb-acoes-passo">
        <button class="fb-link" data-fb-link="${esc(p.b[0])}">${esc(p.b[1])} →</button>
        ${p.pasta ? `<button class="fb-link fb-pasta" data-fb-pasta>${PASTA}${en() ? 'Open filter folder' : 'Abrir a pasta do filtro'}</button>` : ''}
      </div>
    </div>`;
  }

  raiz.montarFiltro = m => {
    const E = en();
    m.innerHTML = `<div class="tela-filtro" id="filtro" data-l="${raiz.L}">
      <section class="fb-vitrine">
        <div class="fb-fundo"></div><div class="fb-veu"></div>
        <div class="fb-conteudo">
          <div class="fb-icone"><img src="../../assets/filtro/filterblade-logo.png" alt="FilterBlade"></div>
          <div class="fb-nome">
            <div class="fb-rotulo"><i></i>${E ? 'Item filter · Path of Exile 2' : 'Filtro de itens · Path of Exile 2'}</div>
            <div class="fb-titulo">FILTERBLADE</div>
            <div class="fb-by">by <span>NEVERSINK</span></div>
            <div class="fb-acoes">
              <button class="btn prim fb-btn" data-fb-link="site">${SETA}${E ? 'Open FilterBlade' : 'Abrir no FilterBlade'}</button>
              <button class="btn fb-btn fb-tw" data-fb-link="twitch">${TW}twitch.tv/neversink</button>
            </div>
          </div>
        </div>
        <div class="fb-credito">${E ? 'FilterBlade and the NeverSink filter · fan-made site, not affiliated with Grinding Gear Games' : 'FilterBlade e filtro NeverSink · site de fã, sem vínculo com a Grinding Gear Games'}</div>
      </section>
      <div class="cartao fb-intro">
        <p><b>${E ? 'Hey, a loot filter is an official game feature: it\'s not a hack and won\'t get you banned.' : 'Hey, filtro é recurso oficial do jogo: não é hack e não dá ban.'}</b>
        ${E ? 'It decides which items show on the ground, with which color and sound. This tab only teaches the way: creating, editing, downloading and updating always happen on FilterBlade, NeverSink\'s site.' : 'Ele decide quais itens aparecem no chão, com que cor e som. Esta aba só ensina o caminho: criar, editar, baixar e atualizar acontecem sempre no FilterBlade, o site do NeverSink.'}</p>
      </div>
      <div class="fb-grade">${passos().map(cartao).join('')}</div>
      <p class="fb-aviso" id="fb-aviso" hidden></p>
      <p class="fb-fonte">${E ? 'FilterBlade (filterblade.xyz) and the NeverSink filter belong to their authors. DropQuest only links to the site; it doesn\'t create, download or change your filter.' : 'O FilterBlade (filterblade.xyz) e o filtro NeverSink são dos seus autores. O DropQuest só leva você até o site; ele não cria, não baixa e não mexe no seu filtro.'}</p>
    </div>`;
  };

  document.addEventListener('click', ev => {
    const a = ev.target.closest('[data-fb-link]');
    if (a && LINKS[a.dataset.fbLink]) return raiz.imp.abrirLink(LINKS[a.dataset.fbLink]);   // clique da pessoa: abre o site no navegador
    if (ev.target.closest('[data-fb-pasta]')) {
      Promise.resolve(raiz.imp.abrirPastaFiltro && raiz.imp.abrirPastaFiltro()).then(ok => {
        const av = document.getElementById('fb-aviso'); if (!av) return;
        av.hidden = !!ok;
        if (!ok) av.textContent = en() ? 'Filter folder not found. Open Path of Exile 2 once on this PC and try again.' : 'Não achei a pasta do filtro. Abra o Path of Exile 2 uma vez neste PC e tente de novo.';
      });
    }
  });
  raiz.FiltroLinks = LINKS;
})(window);
