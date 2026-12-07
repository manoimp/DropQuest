// Cronômetro do mapa: quanto tempo você passa em cada área.
// Sozinho: começa ao entrar numa área nova e grava o tempo quando você sai para outra área.
// Cidade e esconderijo não contam: o tempo para enquanto você está lá e continua ao voltar para o mesmo mapa.
// Manual: pausar/continuar, parar (grava na hora) e zerar. Depois de parar ou zerar, o cronômetro fica parado
// (mesmo trocando de mapa) até você apertar ▶, que começa do zero no mapa em que você está.
// Cada área guarda o melhor tempo (a referência do speedrun), o último e quantas vezes foi feita.
// Puro (sem Electron) para poder testar com scripts/check.js.
const MINIMO = 5000;   // passagem rápida por uma área (menos de 5 s) não vira recorde

class TimerMapa {
  constructor(recordes = {}) {
    this.recordes = recordes;
    this.area = null; this.ini = null; this.acum = 0;
    this.pausado = false; this.parado = false; this.zerado = false; this.naCidade = false; this.cidadeAgora = false; this.areaAtual = null; this.ultimo = null;
  }
  tempo(agora = Date.now()) { return this.acum + (this.ini != null ? Math.max(0, agora - this.ini) : 0); }
  rodando() { return this.ini != null; }
  _segura(hora) { if (this.ini != null) { this.acum += Math.max(0, hora - this.ini); this.ini = null; } }

  entrou(nome, cidade, hora = Date.now()) {
    if (!nome) return null;
    this.cidadeAgora = !!cidade;
    if (cidade) { this._segura(hora); if (this.area) this.naCidade = true; return null; }
    this.areaAtual = nome;
    if (nome === this.area) {                       // voltou para o mesmo mapa (ex.: depois da cidade)
      if (this.naCidade && !this.pausado && !this.parado) this.ini = hora;
      this.naCidade = false; return null;
    }
    this.naCidade = false;
    if (this.parado) return null;                   // parado (■ ou ↺): fica parado até você apertar ▶
    const gravado = this.fechar(hora, 'auto');
    this.area = nome; this.acum = 0;
    this.ini = this.pausado ? null : hora;          // pausado: o mapa novo espera o ▶
    return gravado;
  }
  // grava o tempo deste mapa (ao sair dele ou ao apertar parar)
  fechar(hora, como) {
    if (!this.area || this.parado) return null;
    const t = this.tempo(hora); if (t < MINIMO) return null;
    const r = this.recordes[this.area] || {}, ref = r.melhor ?? null;
    r.ultimo = t; r.vezes = (r.vezes || 0) + 1; r.quando = hora;
    if (r.melhor == null || t < r.melhor) r.melhor = t;
    this.recordes[this.area] = r;
    this.ultimo = { area: this.area, tempo: t, ref, como, hora, recorde: ref == null || t < ref };
    return this.ultimo;
  }
  pausar(hora = Date.now()) { if (this.parado || !this.area) return; this._segura(hora); this.pausado = true; }
  // ▶: continua de onde pausou; se estava parado ou zerado, começa do zero no mapa em que você está agora
  continuar(hora = Date.now()) {
    if (this.parado) {
      this.area = this.areaAtual || this.area; if (!this.area) return;
      this.acum = 0; this.parado = false; this.pausado = false; this.zerado = false;
      this.naCidade = this.cidadeAgora; this.ini = this.cidadeAgora ? null : hora;
      return;
    }
    if (!this.pausado) return;
    this.pausado = false; if (!this.naCidade) this.ini = hora;
  }
  parar(hora = Date.now()) {
    if (!this.area || this.parado) return null;
    const r = this.fechar(hora, 'manual');
    this._segura(hora); this.parado = true; this.pausado = false; this.zerado = false;
    return r;
  }
  // ↺: volta para 0:00 e fica parado, esperando o ▶
  zerar(hora = Date.now()) {
    if (!this.area && !this.areaAtual) return;
    if (this.parado || !this.area) this.area = this.areaAtual || this.area;
    this.acum = 0; this.ini = null; this.pausado = false; this.parado = true; this.zerado = true;
  }
  apagarRecordes() { for (const k of Object.keys(this.recordes)) delete this.recordes[k]; this.ultimo = null; }

  estado(agora = Date.now()) {
    const r = this.area ? this.recordes[this.area] : null;
    return { area: this.area, tempo: this.area ? this.tempo(agora) : null, rodando: this.rodando(), pausado: this.pausado, parado: this.parado, zerado: this.zerado,
      naCidade: this.naCidade, ref: r ? r.melhor ?? null : null, ultimo: this.ultimo };
  }
}

module.exports = { TimerMapa, MINIMO };
