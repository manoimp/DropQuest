// Regras da campanha: em que passo o jogador está, a partir das áreas que o log mostra.
// Puro (sem Electron) para poder testar com scripts/check.js.

function norm(s) {
  return String(s || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/['’]/g, '')
    .replace(/^(the|o|a|os|as)\s+/, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

class Campanha {
  constructor(dados, progresso = {}) {
    this.dados = dados;
    this.atos = dados.atos;
    this.cidades = new Set((dados.cidades || []).map(norm));
    // cidade de cada ato (ir pelo waypoint para a cidade de outro ato já muda o ato na hora)
    this.cidadeAto = {};
    const CIDADES = { a1: ['Clearfell Encampment', 'Acampamento de Clearfell'], a2: ['Ardura Caravan', 'Caravana Ardura'], a3: ['Ziggurat Encampment', 'Acampamento Zigurate'], a4: ['Kingsmarch'] };
    this.atos.forEach((a, i) => (CIDADES[a.id] || []).forEach(c => { this.cidadeAto[norm(c)] = i; }));
    this.ultimoPasso = progresso.ultimoPasso || {};   // último passo visto em cada ato (para voltar ao ponto certo)
    this.ato = progresso.ato || 0;
    this.passo = progresso.passo || 0;
    this.feitos = new Set(progresso.feitos || []);
    this.inicio = progresso.inicio || null;          // hora do 1º passo da corrida
    this.temposAto = progresso.temposAto || {};      // id do ato -> { ini, fim }
    this.marcas = progresso.marcas || {};            // 'ato:passo' -> ms desde o início (marcações do speedrun)
    // o cronômetro é opcional: só conta quando o speedrun está ligado nos Ajustes
    this.cronometro = progresso.cronometro !== undefined ? !!progresso.cronometro : true;
    if (!this.cronometro) { this.inicio = null; this.temposAto = {}; this.marcas = {}; }
    // dados novos podem ter menos atos ou passos: mantém o índice dentro do que existe
    this.ato = Math.min(this.ato, this.atos.length - 1);
    this.passo = Math.min(this.passo, this.atos[this.ato].passos.length - 1);
  }

  chave(a, p) { return `${this.atos[a].id}:${p}`; }

  estado() {
    const ato = this.atos[this.ato];
    return {
      ato: this.ato, passo: this.passo, feitos: [...this.feitos],
      inicio: this.inicio, temposAto: this.temposAto, marcas: this.marcas, cronometro: this.cronometro, pausa: this.pausa || null, parado: !!this.parado,
      atual: ato.passos[this.passo], rotulo: ato.rotulo, total: ato.passos.length,
      proximo: ato.passos[this.passo + 1] || (this.atos[this.ato + 1] ? this.atos[this.ato + 1].passos[0] : null)
    };
  }

  progresso() {
    return { ato: this.ato, passo: this.passo, feitos: [...this.feitos], inicio: this.inicio, temposAto: this.temposAto, marcas: this.marcas, ultimoPasso: this.ultimoPasso };
  }

  ir(a, p, hora = Date.now()) {
    a = Math.max(0, Math.min(this.atos.length - 1, a));
    p = Math.max(0, Math.min(this.atos[a].passos.length - 1, p));
    // tudo antes do novo passo fica feito; o que vem depois volta a ficar aberto
    this.feitos = new Set();
    for (let i = 0; i < a; i++) this.atos[i].passos.forEach((_, j) => this.feitos.add(this.chave(i, j)));
    for (let j = 0; j < p; j++) this.feitos.add(this.chave(a, j));
    if (a !== this.ato && this.cronometro && this.inicio && !this.parado) {
      const h = this.pausa || hora;               // pausada: a troca de ato conta no momento da pausa
      const velho = this.atos[this.ato].id;
      if (this.temposAto[velho] && !this.temposAto[velho].fim) this.temposAto[velho].fim = h;
      const novo = this.atos[a].id;
      if (!this.temposAto[novo]) this.temposAto[novo] = { ini: h };
    }
    this.ato = a; this.passo = p;
    this.ultimoPasso[this.atos[a].id] = p;
  }

  // ---- Corrida da campanha (speedrun) ----
  // Iniciar ▶: sem corrida, começa do 0:00 no passo atual SEM avançar a quest; pausada, continua; parada, começa outra do zero.
  // Marcar ⚑ (quest concluída): avança a quest; com a corrida rodando, grava o tempo daquele passo. Não liga a corrida.
  // Pausar ❚❚: pausa; apertar de novo continua. Parar ■: congela o tempo e fecha o ato atual. Resetar ↺: volta a 0:00, parada.
  iniciar(hora = Date.now()) {
    if (!this.cronometro) return 'desligado';
    if (this.parado) this.resetar();
    if (!this.inicio) { this.inicio = hora; this.temposAto[this.atos[this.ato].id] = { ini: hora }; return 'inicio'; }
    if (this.pausa) { this.continuar(hora); return 'continuou'; }
    return null;
  }
  marcar(hora = Date.now()) {
    if (this.cronometro && this.inicio && !this.pausa && !this.parado) this.marcas[this.chave(this.ato, this.passo)] = hora - this.inicio;
    const ato = this.atos[this.ato];
    if (this.passo < ato.passos.length - 1) this.ir(this.ato, this.passo + 1, hora);
    else if (this.ato < this.atos.length - 1) this.ir(this.ato + 1, 0, hora);
  }
  // pausar e continuar a corrida: na volta, tudo o que aconteceu antes da pausa anda para frente o tempo parado
  pausar(hora = Date.now()) { if (this.inicio && !this.pausa && !this.parado) this.pausa = hora; }
  continuar(hora = Date.now()) {
    if (!this.pausa || this.parado) return;
    const d = hora - this.pausa; this.pausa = null;
    this.inicio += d;
    for (const t of Object.values(this.temposAto)) { if (t.ini) t.ini += d; if (t.fim) t.fim += d; }
  }
  alternarPausa(hora = Date.now()) { if (this.pausa) this.continuar(hora); else this.pausar(hora); }
  parar(hora = Date.now()) {
    if (!this.inicio || this.parado) return;
    if (!this.pausa) this.pausa = hora;
    const t = this.temposAto[this.atos[this.ato].id]; if (t && !t.fim) t.fim = this.pausa;
    this.parado = true;
  }
  resetar() { this.inicio = null; this.temposAto = {}; this.marcas = {}; this.pausa = null; this.parado = false; }
  // liga/desliga o cronômetro; desligar apaga a corrida atual (a referência fica)
  ligarCronometro(v, hora = Date.now()) {
    this.cronometro = !!v;
    this.resetar();
  }

  avancar() {
    const ato = this.atos[this.ato];
    if (this.passo < ato.passos.length - 1) this.ir(this.ato, this.passo + 1);
    else if (this.ato < this.atos.length - 1) this.ir(this.ato + 1, 0);
  }

  voltar() {
    if (this.passo > 0) this.ir(this.ato, this.passo - 1);
    else if (this.ato > 0) this.ir(this.ato - 1, this.atos[this.ato - 1].passos.length - 1);
  }

  bate(passo, nome) { const n = norm(nome); return n === norm(passo.en) || n === norm(passo.pt); }

  // fim da campanha: está no último passo do último ato e entrou em Oriath (para onde o guia manda no fim)
  noFim() { return this.ato === this.atos.length - 1 && this.passo === this.atos[this.ato].passos.length - 1; }

  // tempos acumulados de cada ato desde o início da corrida (para o speedrun)
  parciais(agora = Date.now()) {
    if (!this.inicio) return {};
    const p = {};
    for (const a of this.atos) { const t = this.temposAto[a.id]; if (t && t.fim) p[a.id] = t.fim - this.inicio; }
    return p;
  }

  // Entrou numa área: avança se for um dos próximos passos. Devolve true se mudou, 'fim' se a campanha acabou.
  entrou(nome, hora = Date.now()) {
    const ato = this.atos[this.ato];
    if (this.noFim() && /^oriath( |$)/i.test(norm(nome))) {
      if (!this.inicio) return false;
      const t = this.temposAto[ato.id]; if (t && !t.fim) t.fim = hora; this.marcarAte(this.ato, this.passo + 1, hora); this.fimEm = hora; return 'fim';
    }
    if (this.bate(ato.passos[this.passo], nome)) return false;   // voltou à mesma área
    // cidade: se for a cidade de OUTRO ato (waypoint), vai para aquele ato, no passo em que você parou nele
    if (this.cidades.has(norm(nome))) {
      const a = this.cidadeAto[norm(nome)];
      if (a === undefined || a === this.ato) return false;
      this.ir(a, this.ultimoPasso[this.atos[a].id] ?? 0, hora); return true;
    }
    for (let j = this.passo + 1; j < Math.min(ato.passos.length, this.passo + 7); j++) {
      if (this.bate(ato.passos[j], nome)) { this.marcarAte(this.ato, j, hora); this.ir(this.ato, j, hora); return true; }
    }
    for (let a = this.ato + 1; a < Math.min(this.atos.length, this.ato + 2); a++) {
      const ps = this.atos[a].passos;
      for (let j = 0; j < Math.min(ps.length, 3); j++) {
        if (this.bate(ps[j], nome)) { this.marcarAte(a, j, hora); this.ir(a, j, hora); return true; }
      }
    }
    // waypoint para uma área de outro ato (ou um passo mais longe neste): vai direto para ela, sem marcar tempo
    // procura primeiro no ato atual, depois nos próximos e por fim nos anteriores (nome repetido fica no ato mais provável)
    const ordem = [...this.atos.keys()].map(i => (this.ato + i) % this.atos.length);
    for (const a of ordem) {
      const ps = this.atos[a].passos;
      for (let j = 0; j < ps.length; j++) if ((a !== this.ato || j !== this.passo) && this.bate(ps[j], nome)) { this.ir(a, j, hora); return true; }
    }
    return false;
  }

  // marcação automática: todos os passos entre o atual e o novo ganham o tempo de agora
  marcarAte(a, p, hora) {
    if (!this.cronometro || !this.inicio || this.pausa || this.parado) return;
    let ia = this.ato, ip = this.passo;
    while (ia < a || (ia === a && ip < p)) {
      if (!(this.chave(ia, ip) in this.marcas)) this.marcas[this.chave(ia, ip)] = hora - this.inicio;
      if (ip < this.atos[ia].passos.length - 1) ip++; else { ia++; ip = 0; }
    }
  }

  zerar() { this.ato = 0; this.passo = 0; this.feitos = new Set(); this.resetar(); }
}

module.exports = { Campanha, norm };
