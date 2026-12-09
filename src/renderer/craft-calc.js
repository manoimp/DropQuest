// Calculadora do item (regras do Path of Exile 2), pura: roda no app e nos testes (scripts/check.js).
// Mesmas fórmulas do Path of Building PoE2 (src/Classes/Item.lua) e do Solved Exile, conferidas em 09/12/2026:
// Arma: dano físico = arredondar((base + adicionado) × (1 + % aumentado local / 100) × (1 + qualidade / 100))
//   (a qualidade é um multiplicador à parte, não soma com o % aumentado); elemental e caos = base + adicionado;
//   ataques/s = arredondar(base × (1 + % local / 100), 2); crítico = base + o crítico local. DPS = média × ataques/s.
// Armadura, evasão, escudo de energia e Ward: arredondar((base + fixo local) × (1 + % local / 100) × (1 + qualidade / 100)).
//   Os % híbridos (armadura e evasão, etc.) valem para as duas defesas. Bloqueio: para baixo(base × (1 + % local));
//   espírito: arredondar(base × (1 + % local)).
// Conjunto (inventário): soma as defesas de cada peça com os valores globais (vida, mana, resistências, atributos)
//   e aplica os % globais (vida máxima, escudo de energia máximo...). Resistências: limite 75% (+ máximo adicional).
// Uso: const C = CraftCalc(D, M); C.item(it) → { arma, defesa, base, globais }; C.conjunto([itens]); C.dif(a, b)
(function (raiz) {
  function CraftCalc(D, M) {
    const MODS = D.mods, BASES = D.bases;

    // todos os stats do item: implícitos, encantamentos, modificadores (menos o profano escondido) e runas
    function stats(it) {
      const b = BASES[it.base], out = {};
      const soma = (k, v) => { if (k && typeof v === 'number' && !isNaN(v)) out[k] = (out[k] || 0) + v; };
      ((b.eq && b.eq.implicitStats) || []).forEach(([k], i) => soma(k, (it.implicitos || [])[i]));
      for (const e of it.enchants || []) { const d = D.enchants[e.id]; if (d) d.stats.forEach(([k], i) => soma(k, e.v[i])); }
      for (const m of it.mods || []) { if (m.oculto) continue; const d = MODS[m.id]; if (d) d.stats.forEach(([k], i) => soma(k, m.v[i])); }
      for (const rid of it.runas || []) {
        const r = M.RUNAS[rid], e = r && r.efeitos.find(x => x.classes.includes(b.cls));
        if (e) e.stats.forEach(s => soma(s[0], s[1]));
      }
      return out;
    }
    const ehArma = b => b.stats && b.stats.physMin != null && b.stats.aps != null;
    const r2 = v => Math.round(v * 100) / 100;

    function arma(b, s, q) {
      const st = b.stats, g = k => s[k] || 0;
      const mult = (1 + g('local_physical_damage_+%') / 100) * (1 + q / 100);
      // algumas armas convertem parte do dano base num elemento (implícito escondido): sai do físico e vai para ele
      const conv = k => g(`local_weapon_implicit_hidden_%_base_damage_is_${k}`) / 100, convTot = Math.min(1, conv('fire') + conv('cold') + conv('lightning') + conv('chaos'));
      const phys = [Math.round((st.physMin * (1 - convTot) + g('local_minimum_added_physical_damage')) * mult), Math.round((st.physMax * (1 - convTot) + g('local_maximum_added_physical_damage')) * mult)];
      const el = k => [Math.round(st.physMin * conv(k === 'light' ? 'lightning' : k) + g(`local_minimum_added_${k === 'light' ? 'lightning' : k}_damage`) + g(`local_weapon_implicit_hidden_added_minimum_${k === 'light' ? 'lightning' : k}_damage`)),
        Math.round(st.physMax * conv(k === 'light' ? 'lightning' : k) + g(`local_maximum_added_${k === 'light' ? 'lightning' : k}_damage`) + g(`local_weapon_implicit_hidden_added_maximum_${k === 'light' ? 'lightning' : k}_damage`))];
      const fire = el('fire'), cold = el('cold'), light = el('light'), chaos = el('chaos');
      const aps = r2(st.aps * (1 + g('local_attack_speed_+%') / 100));
      const crit = r2(st.crit + g('local_critical_strike_chance') / 100);
      const med = ([a, c]) => (a + c) / 2;
      const ok = ([a, c]) => a > 0 && c > 0 ? med([a, c]) : 0;   // como o PoB: só conta o tipo que tem mínimo e máximo
      const pdps = Math.round(ok(phys) * aps * 10) / 10, edps = Math.round((ok(fire) + ok(cold) + ok(light)) * aps * 10) / 10, cdps = Math.round(ok(chaos) * aps * 10) / 10;
      return { phys, fire, cold, light, chaos, aps, crit, critBonus: g('local_critical_strike_multiplier_+'), pdps, edps, cdps, dps: Math.round((pdps + edps + cdps) * 10) / 10 };
    }
    function defesa(b, s, q) {
      const st = b.stats || {}, g = k => s[k] || 0;
      const hib = g('local_armour_and_evasion_and_energy_shield_+%');
      const calc = (base, fixo, inc) => base || fixo ? Math.round((base + fixo) * (1 + inc / 100) * (1 + q / 100)) : 0;
      return {
        armour: calc(st.armour || 0, g('local_base_physical_damage_reduction_rating'), g('local_physical_damage_reduction_rating_+%') + g('local_armour_and_evasion_+%') + g('local_armour_and_energy_shield_+%') + hib),
        evasion: calc(st.evasion || 0, g('local_base_evasion_rating'), g('local_evasion_rating_+%') + g('local_armour_and_evasion_+%') + g('local_evasion_and_energy_shield_+%') + hib),
        es: calc(st.es || 0, g('local_energy_shield'), g('local_energy_shield_+%') + g('local_armour_and_energy_shield_+%') + g('local_evasion_and_energy_shield_+%') + hib),
        ward: calc(st.ward || 0, g('local_ward'), g('local_ward_+%') + hib),
        block: st.block ? Math.floor(st.block * (1 + g('local_block_chance_+%') / 100)) : 0,
        spirit: st.spirit ? Math.round(st.spirit * (1 + g('local_spirit_+%') / 100)) : 0
      };
    }
    // o que a peça soma no personagem (fora as defesas locais)
    function globais(s) {
      const g = k => s[k] || 0, todosEl = g('base_resist_all_elements_%'), attr = g('additional_all_attributes') + g('base_all_attributes');
      return {
        life: g('base_maximum_life'), mana: g('base_maximum_mana'), es: g('base_maximum_energy_shield'), armour: g('base_physical_damage_reduction_rating'), evasion: g('base_evasion_rating'),
        ward: g('base_maximum_ward'), spirit: g('base_spirit') + g('base_spirit_from_equipment'),
        lifePct: g('maximum_life_+%'), manaPct: g('maximum_mana_+%'), esPct: g('maximum_energy_shield_+%'), evaPct: g('evasion_rating_+%'), armPct: g('physical_damage_reduction_rating_+%'), wardPct: g('maximum_ward_+%'), defPct: g('global_armour_evasion_energy_shield_+%'),
        res: {
          fire: g('base_fire_damage_resistance_%') + todosEl + g('fire_and_chaos_damage_resistance_%') + g('fire_and_cold_damage_resistance_%'),
          cold: g('base_cold_damage_resistance_%') + todosEl + g('cold_and_chaos_damage_resistance_%') + g('fire_and_cold_damage_resistance_%'),
          light: g('base_lightning_damage_resistance_%') + todosEl + g('lightning_and_chaos_damage_resistance_%'),
          chaos: g('base_chaos_damage_resistance_%') + g('fire_and_chaos_damage_resistance_%') + g('cold_and_chaos_damage_resistance_%') + g('lightning_and_chaos_damage_resistance_%')
        },
        resMax: {
          fire: g('base_maximum_fire_damage_resistance_%') + g('additional_maximum_all_elemental_resistances_%') + g('additional_maximum_all_resistances_%'),
          cold: g('base_maximum_cold_damage_resistance_%') + g('additional_maximum_all_elemental_resistances_%') + g('additional_maximum_all_resistances_%'),
          light: g('base_maximum_lightning_damage_resistance_%') + g('additional_maximum_all_elemental_resistances_%') + g('additional_maximum_all_resistances_%'),
          chaos: g('base_maximum_chaos_damage_resistance_%') + g('additional_maximum_all_resistances_%')
        },
        str: g('additional_strength') + attr + g('additional_strength_and_dexterity') + g('additional_strength_and_intelligence'),
        dex: g('additional_dexterity') + attr + g('additional_strength_and_dexterity') + g('additional_dexterity_and_intelligence'),
        int: g('additional_intelligence') + attr + g('additional_strength_and_intelligence') + g('additional_dexterity_and_intelligence'),
        move: g('base_movement_velocity_+%')
      };
    }

    // um item: os números da base (sem modificadores e sem qualidade) e os de agora
    function item(it) {
      const b = BASES[it.base], s = stats(it), q = it.tipoQualidade ? 0 : (it.qualidade || 0);
      const vazio = { ...it, mods: [], enchants: [], runas: [], implicitos: it.implicitos };
      const s0 = stats(vazio);
      return {
        ehArma: ehArma(b),
        arma: ehArma(b) ? arma(b, s, q) : null, armaBase: ehArma(b) ? arma(b, s0, 0) : null,
        defesa: defesa(b, s, q), defesaBase: defesa(b, s0, 0),
        globais: globais(s), stats: s
      };
    }

    // o conjunto equipado: defesas das peças + globais, com os % globais aplicados
    function conjunto(itens) {
      const t = { life: 0, mana: 0, es: 0, armour: 0, evasion: 0, ward: 0, spirit: 0, str: 0, dex: 0, int: 0, move: 0, res: { fire: 0, cold: 0, light: 0, chaos: 0 }, resMax: { fire: 75, cold: 75, light: 75, chaos: 75 } };
      let pct = { life: 0, mana: 0, es: 0, eva: 0, arm: 0, ward: 0, def: 0 };
      for (const it of itens.filter(Boolean)) {
        const c = item(it), g = c.globais, d = c.defesa;
        t.armour += d.armour + g.armour; t.evasion += d.evasion + g.evasion; t.es += d.es + g.es; t.ward += d.ward + g.ward;
        t.life += g.life; t.mana += g.mana; t.spirit += d.spirit + g.spirit; t.str += g.str; t.dex += g.dex; t.int += g.int; t.move += g.move;
        for (const k of ['fire', 'cold', 'light', 'chaos']) { t.res[k] += g.res[k]; t.resMax[k] += g.resMax[k]; }
        pct = { life: pct.life + g.lifePct, mana: pct.mana + g.manaPct, es: pct.es + g.esPct, eva: pct.eva + g.evaPct, arm: pct.arm + g.armPct, ward: pct.ward + g.wardPct, def: pct.def + g.defPct };
      }
      t.life = Math.floor(t.life * (1 + pct.life / 100)); t.mana = Math.floor(t.mana * (1 + pct.mana / 100));
      t.es = Math.floor(t.es * (1 + (pct.es + pct.def) / 100)); t.evasion = Math.floor(t.evasion * (1 + (pct.eva + pct.def) / 100));
      t.armour = Math.floor(t.armour * (1 + (pct.arm + pct.def) / 100)); t.ward = Math.floor(t.ward * (1 + pct.ward / 100));
      for (const k of ['fire', 'cold', 'light', 'chaos']) t.resMax[k] = Math.min(90, t.resMax[k]);
      return t;
    }

    // diferença entre dois resultados (b - a), só nos números que existem: para as setas ↑ verde e ↓ vermelha
    const CHAVES = [['dps', 'arma'], ['pdps', 'arma'], ['edps', 'arma'], ['cdps', 'arma'], ['aps', 'arma'], ['crit', 'arma'],
      ['armour', 'defesa'], ['evasion', 'defesa'], ['es', 'defesa'], ['ward', 'defesa'], ['block', 'defesa'], ['spirit', 'defesa']];
    function dif(a, b) {
      const out = {};
      for (const [k, g] of CHAVES) {
        const va = a && a[g] ? a[g][k] || 0 : 0, vb = b && b[g] ? b[g][k] || 0 : 0;
        if (va || vb) out[k] = { a: va, b: vb, d: Math.round((vb - va) * 100) / 100 };
      }
      const ga = (a && a.globais) || {}, gb = (b && b.globais) || {};
      for (const k of ['life', 'mana', 'es', 'armour', 'evasion', 'ward', 'str', 'dex', 'int', 'move']) {
        const va = ga[k] || 0, vb = gb[k] || 0; if (va || vb) out['g_' + k] = { a: va, b: vb, d: vb - va };
      }
      for (const k of ['fire', 'cold', 'light', 'chaos']) {
        const va = ((ga.res || {})[k]) || 0, vb = ((gb.res || {})[k]) || 0; if (va || vb) out['r_' + k] = { a: va, b: vb, d: vb - va };
      }
      return out;
    }

    return { stats, item, conjunto, dif };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { CraftCalc }; else raiz.CraftCalc = CraftCalc;
})(typeof window !== 'undefined' ? window : globalThis);
