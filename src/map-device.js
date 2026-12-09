// Drop Atlas (o nome interno continua map-device): métricas dos mapas do Atlas (endgame).
// Um mapa começa quando o jogo gera uma área de mapa do Atlas (no log: Generating level N area "Map...") e termina
// quando o próximo mapa começa. Voltar ao mesmo mapa (portal, morte) também gera a área de novo, mas com o MESMO seed:
// mesmo mapa + mesmo seed = continuação, não mapa novo (conferido no log real do jogo). O tempo conta só dentro do mapa: no esconderijo ou na cidade ele para e continua
// ao voltar pelo portal (voltar para o mesmo mapa não gera área nova).
// Cores: o primeiro mapa é verde. Até o 5º, cada mapa compara com o anterior (abaixo = verde, acima = vermelho).
// Ao fechar 5 mapas, a referência passa a ser a média dos 5; ao fechar 10, a média dos 10; depois 15 e 20.
// Em 20 a média para de subir e fica fixa como referência. "Nova sessão" recomeça a contagem.
// Puro (sem Electron) para poder testar com scripts/check.js.
const MARCOS = [5, 10, 15, 20];
const MINIMO = 10000;                 // menos de 10 s num mapa não conta (entrou e saiu)
const GUARDAR = 300;                  // histórico guardado

const ehMapa = id => /^Map/i.test(String(id || '')) && !/hideout/i.test(String(id || ''));

class MapDevice {
  constructor(dados) {
    this.d = dados && Array.isArray(dados.runs) ? dados : { runs: [], sessao: 0 };
    if (this.d.sessao == null) this.d.sessao = 0;     // índice do primeiro mapa da sessão em runs
    this.atual = null;                                 // { id, nome, nivel, acum, ini, esperaNome }
  }
  _segura(h) { const a = this.atual; if (a && a.ini != null) { a.acum += Math.max(0, h - a.ini); a.ini = null; } }
  tempoAtual(h = Date.now()) { const a = this.atual; return a ? a.acum + (a.ini != null ? Math.max(0, h - a.ini) : 0) : null; }
  sessao() { return this.d.runs.slice(this.d.sessao); }

  // linha "Generating level N area ...": mapa do Atlas = começa um mapa novo (e fecha o anterior)
  gerou(id, nivel, hora = Date.now(), seed = null) {
    if (!ehMapa(id)) return null;
    const a = this.atual;
    if (a && seed != null && a.seed === String(seed) && a.id === String(id)) { if (a.ini == null) a.ini = hora; return null; }   // voltou para o mesmo mapa
    const fechado = this.fechar(hora);
    this.atual = { id: String(id), seed: seed != null ? String(seed) : null, nome: '', nivel: +nivel || null, acum: 0, ini: hora, esperaNome: true };
    return fechado;
  }
  // linha "You have entered X": dá o nome ao mapa novo; voltar ao mapa continua; qualquer outro lugar pausa
  entrou(nome, hora = Date.now()) {
    const a = this.atual; if (!a || !nome) return;
    if (a.esperaNome) { a.nome = nome; a.esperaNome = false; if (a.ini == null) a.ini = hora; return; }
    if (nome === a.nome) { if (a.ini == null) a.ini = hora; }
    else this._segura(hora);
  }
  // grava o mapa em andamento (quando o próximo começa)
  fechar(hora = Date.now()) {
    const a = this.atual; if (!a) return null;
    this._segura(hora); this.atual = null;
    if (a.acum < MINIMO) return null;
    const run = { nome: a.nome || a.id, id: a.id, nivel: a.nivel, tempo: a.acum, fim: hora };
    const ref = this.referencia(this.sessao().length);
    run.ref = ref.valor; run.refTipo = ref.tipo; run.refN = ref.n;
    run.cor = ref.valor == null || run.tempo <= ref.valor ? 'verde' : 'vermelho';
    this.d.runs.push(run);
    if (this.d.runs.length > GUARDAR) { const tira = this.d.runs.length - GUARDAR; this.d.runs.splice(0, tira); this.d.sessao = Math.max(0, this.d.sessao - tira); }
    return run;
  }
  // referência do mapa número i da sessão (0 = o primeiro): anterior até 5; depois a média do último marco (5/10/15/20)
  referencia(i) {
    const s = this.sessao();
    const m = [...MARCOS].reverse().find(x => x <= i);
    if (m) return { tipo: 'media', n: m, valor: Math.round(s.slice(0, m).reduce((t, r) => t + r.tempo, 0) / m) };
    if (i > 0) return { tipo: 'anterior', n: 1, valor: s[i - 1].tempo };
    return { tipo: 'primeiro', n: 0, valor: null };
  }
  medias() { const s = this.sessao(); return MARCOS.map(m => ({ n: m, valor: s.length >= m ? Math.round(s.slice(0, m).reduce((t, r) => t + r.tempo, 0) / m) : null })); }
  novaSessao(hora = Date.now()) { this.fechar(hora); this.d.sessao = this.d.runs.length; }
  apagarTudo() { this.d.runs = []; this.d.sessao = 0; this.atual = null; }

  estado(h = Date.now()) {
    const s = this.sessao(), a = this.atual, ref = this.referencia(s.length), t = this.tempoAtual(h);
    return {
      atual: a ? { nome: a.nome || a.id, nivel: a.nivel, tempo: t, rodando: a.ini != null, cor: ref.valor == null ? 'verde' : t <= ref.valor ? 'verde' : 'vermelho' } : null,
      ref, feitos: s.length, medias: this.medias(), sessao: s.map((r, i) => ({ ...r, n: i + 1 })).slice(-40).reverse(), total: this.d.runs.length
    };
  }
}

module.exports = { MapDevice, ehMapa, MARCOS, MINIMO };
