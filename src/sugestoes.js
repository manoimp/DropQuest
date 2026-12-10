// Sugestões do Jarvimp para o Iniciante, tiradas só do log do jogo (área, nível da área, nível do personagem) e do
// guia da campanha. O log não diz se o chefe caiu, se o item foi pego ou se o ponto foi gasto: por isso o Jarvimp
// fala como quem lembra ("Hey, se…", "se ainda não…"), nunca como quem viu. E nada aqui abre tela nenhuma: as
// sugestões só viram balão e lista dentro da tela "Meu próximo passo" (regra: nada abre sozinho).
// Puro (sem Electron): o processo principal guarda o Contexto e as telas pedem a lista; testado em scripts/check.js.
(function (raiz) {
  // o que aconteceu desde a última cidade (ou esconderijo), contado pelas trocas de área do log
  class Contexto {
    constructor() { this.cidade = false; this.areas = 0; this.marcos = 0; this.nivelCidade = null; this.desde = 0; this.visita = null; this.area = ''; }
    // um passo importante da campanha (passiva, resistência, espírito) foi concluído lá fora
    marco() { if (!this.cidade) this.marcos++; }
    // entrou numa área. ehCidade: cidade de ato ou esconderijo. nivel: nível do personagem agora (pode ser null)
    entrou(nome, ehCidade, nivel, hora) {
      if (!nome || nome === this.area) return;   // a mesma área de novo (voltou pelo portal): não conta
      this.area = nome; this.desde = hora;
      if (ehCidade) {
        if (!this.cidade) {   // chegou agora na cidade: guarda o que aconteceu lá fora para o checklist
          const niveis = this.nivelCidade == null || nivel == null ? 0 : Math.max(0, nivel - this.nivelCidade);
          this.visita = { niveis, areas: this.areas, marcos: this.marcos, hora };
          this.areas = 0; this.marcos = 0;
        }
        this.cidade = true;
        if (nivel != null) this.nivelCidade = nivel;
      } else {
        this.cidade = false; this.areas++;
        if (this.nivelCidade == null && nivel != null) this.nivelCidade = nivel;   // primeira vez que o app sabe o nível
      }
    }
    estado() { return { cidade: this.cidade, areas: this.areas, nivelCidade: this.nivelCidade, desde: this.desde, visita: this.visita, area: this.area }; }
  }

  const MIN = 60e3;
  // ctx: { ini: Contexto.estado(), nivel, nivelArea, passo (passo atual da campanha), agora }
  // devolve { checklist: [...], falas: [...] } — cada item { id, pt, en, motivo: { pt, en } }
  function sugerir(ctx) {
    const ini = (ctx && ctx.ini) || {}, nivel = ctx && ctx.nivel, agora = (ctx && ctx.agora) || Date.now();
    const checklist = [], falas = [];
    const v = ini.cidade ? ini.visita : null;
    if (v) {
      if (v.niveis > 0) {
        checklist.push({ id: 'passiva', pt: 'Gastar os pontos de passiva', en: 'Spend your passive points', motivo: { pt: `você subiu ${v.niveis} ${v.niveis > 1 ? 'níveis' : 'nível'}`, en: `you gained ${v.niveis} level${v.niveis > 1 ? 's' : ''}` } });
        checklist.push({ id: 'gemas', pt: 'Conferir as gemas', en: 'Check your gems', motivo: { pt: 'a habilidade fica fraca se a gema ficar para trás', en: 'skills fall behind if the gem does' } });
      }
      if (v.marcos > 0) checklist.push({ id: 'quest', pt: 'Entregar a quest ao NPC', en: 'Turn in the quest', motivo: { pt: 'se você pegou item de quest', en: 'if you picked up a quest item' } });
      if (v.areas >= 3) checklist.push({ id: 'vendedor', pt: 'Olhar os vendedores', en: 'Check the vendors', motivo: { pt: `${v.areas} áreas desde a última cidade`, en: `${v.areas} areas since the last town` } });
    }
    if (v && v.niveis > 0 && nivel) falas.push({ id: 'nivel', pt: `Hey, você está no nível ${nivel}! Se ainda não gastou, tem ponto de passiva esperando. Aperte P no jogo.`, en: `Hey, you're level ${nivel}! If you haven't yet, there's a passive point waiting. Press P in game.` });
    if (v && v.areas >= 3) falas.push({ id: 'vendedor', pt: `Faz ${v.areas} áreas que você não passa na cidade. Se a mochila encheu, vende o que não usa e dá uma olhada nos vendedores.`, en: `It's been ${v.areas} areas since town. If your bags are full, sell what you don't use and check the vendors.` });
    if (v && v.marcos > 0) falas.push({ id: 'quest', pt: 'Hey, se você pegou um item de quest, entregue para o NPC antes de sair: tem recompensa.', en: 'Hey, if you picked up a quest item, turn it in to the NPC before you leave: there is a reward.' });
    const p = ctx && ctx.passo;
    if (!ini.cidade && p && p.chefe) falas.push({ id: 'chefe', pt: `Hey, se ${p.chefe} cair, lembra de pegar o item. Se for de quest, volta para a cidade e entrega para o NPC.`, en: `Hey, if ${p.chefe} goes down, remember to grab the item. If it's a quest item, head back to town and turn it in.` });
    if (!ini.cidade && nivel && ctx.nivelArea && ctx.nivelArea - nivel >= 4) falas.push({ id: 'perigo', pt: `Cuidado: esta área é nível ${ctx.nivelArea} e você está no ${nivel}. Se estiver morrendo, suba um nível antes ou confira as resistências.`, en: `Careful: this area is level ${ctx.nivelArea} and you're ${nivel}. If you keep dying, gain a level first or check your resistances.` });
    if (!ini.cidade && ini.desde && agora - ini.desde > 12 * MIN) falas.push({ id: 'preso', pt: 'Ficou preso nesta área? O próximo passo e o mapa da área estão aqui ao lado.', en: 'Stuck in this area? The next step and the area map are right here.' });
    if (!falas.length) falas.push({ id: 'comparar', pt: 'Hey, se cair um item com nome amarelo, passa o mouse nele e aperta Ctrl+D: eu mostro o que ele tem e quanto vale.', en: 'Hey, if an item with a yellow name drops, hover it and press Ctrl+D: I show what it has and what it is worth.' });
    return { checklist, falas };
  }

  const api = { Contexto, sugerir };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.Sugestoes = api;
})(typeof window !== 'undefined' ? window : globalThis);
