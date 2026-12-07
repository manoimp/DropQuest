// ícones oficiais de minimapa do Path of Exile 2 (arte da GGG, via poe2db)
window.ICONES_JOGO = {};
for (const [k, f] of [['marco', 'Waypoint'], ['saida', 'Entrance']]) {
  const i = new Image(); i.src = '../../../assets/icones-jogo/' + f + '.webp'; window.ICONES_JOGO[k] = i;
}
window.iconesProntos = Promise.all(Object.values(window.ICONES_JOGO).map(i => i.decode()));