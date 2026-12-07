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
    this.ato = progresso.ato || 0;
    this.passo = progresso.passo || 0;
    this.feitos = new Set(progresso.feitos || []);
    this.inicio = progresso.inicio || null;          // hora do 1º passo da corrida
    this.temposAto = progresso.temposAto || {};      // id do ato -> { ini, fim }
    // dados novos podem ter menos atos ou passos: mantém o índice dentro do que existe
    this.ato = Math.min(this.ato, this.atos.length - 1);
    this.passo = Math.min(this.passo, this.atos[this.ato].passos.length - 1);
  }

  chave(a, p) { return `${this.atos[a].id}:${p}`; }

  estado() {
    const ato = this.atos[this.ato];
    return {
      ato: this.ato, passo: this.passo, feitos: [...this.feitos],
      inicio: this.inicio, temposAto: this.temposAto,
      atual: ato.passos[this.passo], rotulo: ato.rotulo, total: ato.passos.length,
      proximo: ato.passos[this.passo + 1] || (this.atos[this.ato + 1] ? this.atos[this.ato + 1].passos[0] : null)
    };
  }

  progresso() {
    return { ato: this.ato, passo: this.passo, feitos: [...this.feitos], inicio: this.inicio, temposAto: this.temposAto };
  }

  ir(a, p, hora = Date.now()) {
    a = Math.max(0, Math.min(this.atos.length - 1, a));
    p = Math.max(0, Math.min(this.atos[a].passos.length - 1, p));
    // tudo antes do novo passo fica feito; o que vem depois volta a ficar aberto
    this.feitos = new Set();
    for (let i = 0; i < a; i++) this.atos[i].passos.forEach((_, j) => this.feitos.add(this.chave(i, j)));
    for (let j = 0; j < p; j++) this.feitos.add(this.chave(a, j));
    if (a !== this.ato) {
      const velho = this.atos[this.ato].id;
      if (this.temposAto[velho] && !this.temposAto[velho].fim) this.temposAto[velho].fim = hora;
      const novo = this.atos[a].id;
      if (!this.temposAto[novo]) this.temposAto[novo] = { ini: hora };
    }
    this.ato = a; this.passo = p;
    if (!this.inicio) { this.inicio = hora; this.temposAto[this.atos[a].id] = this.temposAto[this.atos[a].id] || { ini: hora }; }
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
    if (this.inicio && this.noFim() && /^oriath( |$)/i.test(norm(nome))) { const t = this.temposAto[ato.id]; if (t && !t.fim) t.fim = hora; this.fimEm = hora; return 'fim'; }
    // primeira área da corrida (personagem novo): começa o relógio
    if (!this.inicio && this.ato === 0 && this.passo === 0 && this.bate(ato.passos[0], nome)) { this.ir(0, 0, hora); return true; }
    if (this.bate(ato.passos[this.passo], nome)) return false;   // voltou à mesma área
    if (this.cidades.has(norm(nome))) return false;              // cidade não muda o passo
    for (let j = this.passo + 1; j < Math.min(ato.passos.length, this.passo + 7); j++) {
      if (this.bate(ato.passos[j], nome)) { this.ir(this.ato, j, hora); return true; }
    }
    for (let a = this.ato + 1; a < Math.min(this.atos.length, this.ato + 2); a++) {
      const ps = this.atos[a].passos;
      for (let j = 0; j < Math.min(ps.length, 3); j++) {
        if (this.bate(ps[j], nome)) { this.ir(a, j, hora); return true; }
      }
    }
    return false;
  }

  zerar() { this.ato = 0; this.passo = 0; this.feitos = new Set(); this.inicio = null; this.temposAto = {}; }
}

module.exports = { Campanha, norm };
