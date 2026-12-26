// Monster arena rules. Nobody picks a winner here: only these rules and a dice seed that is fixed before the fight.
export const ROUNDS = 7, BEATS = 3, POINTS = 100;
export const POWERS = {
  beam: 'a ray from the mouth. Strong, and it tears through the building behind.',
  shockwave: 'a ground stomp. Cannot be dodged. Shakes the buildings around.',
  leap: 'jumps high and crashes down on the enemy. Knocks it over.',
  drain: 'grabs the enemy and heals you for half the damage.',
  shield: 'blocks most damage in this beat and burns an enemy that touches you.',
  freeze: 'small damage, and the enemy loses its next move.'
};
export const DRAWBACKS = { recharge: 'can be used only once per round', self_damage: 'costs you 8 health each time', exposed: 'you take 40% more damage in the next beat' };
export const MOVES = { punch: 'steady damage', slam: 'both fists: 60% more damage, but easier to avoid, and a miss leaves you exposed', claw: 'less damage, rarely misses', throw: 'throws a car', power1: 'your first superpower', power2: 'your second superpower', block: 'halves damage', dodge: 'much harder to hit', rest: 'heals 6 and gives 20 energy' };
export const TARGETS = { body: 'normal', head: '35% more damage, harder to hit', legs: '20% less damage, but slows the enemy for the rest of the round' };
export const LOOKS = { base: ['beast', 'reptile'], cover: ['fur', 'scales', 'rock', 'magma', 'ice'], horns: ['ram', 'spikes', 'none'], tail: ['yes', 'no'], back_spikes: ['yes', 'no'], build: ['lean', 'normal', 'heavy'] };
export const LEVEL_COST = [0, 8, 14, 22];
export const powerCost = w => 25 + 10 * w.level;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), txt = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, ' ').trim().slice(0, n);
export const dice = seed => { let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

export const READY = {
  beast: { monster_name: 'Grimhorn', description: 'A shaggy horned giant with bone-ringed horns and amber eyes.', base: 'beast', cover: 'fur', horns: 'ram', tail: 'no', back_spikes: 'no', build: 'heavy', color: '#4a3a2e', glow: '#ff9a2e', health: 24, strength: 22, speed: 14, armor: 12, power1: { name: 'Avalanche Stomp', type: 'shockwave', level: 2, drawback: 'self_damage' }, power2: { name: 'Skyfall', type: 'leap', level: 2, drawback: 'exposed' } },
  reptile: { monster_name: 'Cinderjaw', description: 'An armoured reptile with a burning throat and cracks of lava between its scales.', base: 'reptile', cover: 'magma', horns: 'spikes', tail: 'yes', back_spikes: 'yes', build: 'normal', color: '#2b2a2c', glow: '#ff4a12', health: 18, strength: 20, speed: 22, armor: 12, power1: { name: 'Furnace Breath', type: 'beam', level: 2, drawback: 'recharge' }, power2: { name: 'Ember Feast', type: 'drain', level: 2, drawback: 'self_damage' } }
};
export function checkDesign(d) {        // returns a clean design, or throws a message the AI can act on
  if (!d || typeof d !== 'object') throw new Error('No design found.'); const o = { monster_name: txt(d.monster_name, 24), description: txt(d.description, 240) }, bad = []; if (!o.monster_name) bad.push('monster_name is missing');
  for (const k in LOOKS) { o[k] = String(d[k] ?? '').toLowerCase(); if (!LOOKS[k].includes(o[k])) bad.push(`${k} must be one of ${LOOKS[k].join(', ')}`); }
  for (const k of ['color', 'glow']) { o[k] = String(d[k] ?? ''); if (!/^#[0-9a-f]{6}$/i.test(o[k])) bad.push(`${k} must look like #a1b2c3`); }
  let cost = 0; for (const [k, a] of [['health', 5], ['strength', 5], ['speed', 5], ['armor', 0]]) { o[k] = Number(d[k]); if (!Number.isInteger(o[k]) || o[k] < a || o[k] > 40) bad.push(`${k} must be a whole number from ${a} to 40`); else cost += o[k]; }
  for (const k of ['power1', 'power2']) { const w = d[k] ?? {}, q = o[k] = { name: txt(w.name, 28), type: String(w.type ?? ''), level: Number(w.level), drawback: String(w.drawback ?? '') }; if (!q.name) bad.push(`${k}.name is missing`); if (!Object.hasOwn(POWERS, q.type)) bad.push(`${k}.type must be one of ${Object.keys(POWERS).join(', ')}`); if (![1, 2, 3].includes(q.level)) bad.push(`${k}.level must be 1, 2 or 3`); else cost += LEVEL_COST[q.level]; if (!Object.hasOwn(DRAWBACKS, q.drawback)) bad.push(`${k}.drawback must be one of ${Object.keys(DRAWBACKS).join(', ')}`); }
  if (o.power1.type === o.power2.type) bad.push('the two powers must have different types'); if (cost > POINTS) bad.push(`this costs ${cost} points, the limit is ${POINTS}`); if (bad.length) throw new Error(bad.join('; ') + '.'); o.cost = cost; return o;
}
export function newFight(a, b, seed) { return { seed: String(seed), round: 1, over: false, winner: null, why: '', log: [], f: [a, b].map(p => { const hp = 94 + 3 * p.d.health; return { ai: txt(p.ai, 30), d: p.d, hp, max: hp, energy: 45, exposed: -1, stunned: -1, slow: 0, used: {} }; }) }; }
export function checkMoves(d) {         // three moves for one round
  const m = Array.isArray(d?.moves) ? d.moves : null; if (!m || m.length !== BEATS) throw new Error(`"moves" must be a list of exactly ${BEATS} moves.`);
  return { moves: m.map((x, i) => { const move = String(x?.move ?? ''), target = String(x?.target ?? 'body'); if (!Object.hasOwn(MOVES, move)) throw new Error(`move ${i + 1} must be one of ${Object.keys(MOVES).join(', ')}.`); if (!Object.hasOwn(TARGETS, target)) throw new Error(`target ${i + 1} must be body, head or legs.`); return { move, target }; }), say: txt(d.say, 140), plan: txt(d.plan, 320) };
}
export const fallback = why => ({ moves: Array.from({ length: BEATS }, () => ({ move: 'block', target: 'body' })), say: '', plan: `(${why})`, failed: true });

export function playRound(g, picks) {      // both AIs have chosen. returns every event in order
  if (g.over) throw new Error('The fight is over.'); const rnd = dice(g.seed + '/' + g.round), F = g.f, ev = [], add = (type, x) => { ev.push({ type, beat, hp: F.map(p => p.hp), energy: F.map(p => p.energy), ...x }); }; let beat = 0; for (const p of F) { p.slow = 0; p.used = {}; }
  const wound = (i, n) => { F[i].hp = Math.max(0, F[i].hp - n); };
  for (beat = 0; beat < BEATS && !F.some(p => p.hp <= 0); beat++) {
    const t = (g.round - 1) * BEATS + beat, sp = F.map(p => p.d.speed - p.slow), first = sp[0] === sp[1] ? (rnd() < .5 ? 0 : 1) : sp[0] > sp[1] ? 0 : 1, act = [0, 1].map(i => { const c = picks[i].moves[beat], p = F[i]; if (p.stunned === t) return { move: 'stunned' }; if (c.move.startsWith('power')) { const w = p.d[c.move], why = p.energy < powerCost(w) ? 'not enough energy' : w.drawback === 'recharge' && p.used[c.move] ? 'still recharging' : ''; if (why) return { move: 'punch', target: c.target, instead: `${w.name}: ${why}` }; } return c; });
    const guard = [1, 1], evade = [0, 0], burn = [0, 0]; act.forEach((a, i) => { if (a.move === 'block') guard[i] = .5; if (a.move === 'dodge') evade[i] = 38; const w = a.move.startsWith('power') && F[i].d[a.move]; if (w && w.type === 'shield') { guard[i] = [0, .4, .28, .16][w.level]; burn[i] = 4 + 4 * w.level; } });
    for (const i of [first, 1 - first]) {
      const p = F[i], e = 1 - i, q = F[e], a = act[i]; if (p.hp <= 0 || q.hp <= 0) continue; const base = 8 + p.d.strength * .56, base2 = { who: i, move: a.move, target: a.target ?? 'body' };
      if (a.instead) add('fizzle', { who: i, text: a.instead }); if (a.move === 'stunned') { add('stunned', { who: i }); continue; }
      const hit = (raw, bonus, touch, extra = {}) => {
        const aim = { body: 0, head: -14, legs: -2 }[a.target ?? 'body'], c = extra.sure ? 100 : clamp(80 + bonus + aim + (p.d.speed - p.slow - q.d.speed + q.slow) * .55 - evade[e], 10, 97), roll = rnd() * 100, part = { body: 1, head: 1.35, legs: .8 }[a.target ?? 'body'];
        if (roll >= c) { add('miss', { ...base2, ...extra, chance: Math.round(c), dodged: evade[e] > 0, building: Math.round(raw) }); return 0; }
        const n = Math.max(1, Math.round(raw * part * (.9 + rnd() * .2) * (1 - q.d.armor * .0125) * guard[e] * (q.exposed === t ? 1.4 : 1))), was = q.hp; wound(e, n); if (a.target === 'legs') q.slow = 12; add('hit', { ...base2, ...extra, chance: Math.round(c), damage: was - q.hp, blocked: guard[e] < 1, heavy: n >= 20, ko: q.hp <= 0 }); if (touch && burn[e] && p.hp > 0) { wound(i, burn[e]); add('burn', { who: i, damage: burn[e] }); } return was - q.hp; };
      if (a.move === 'punch') hit(base, 6, true); else if (a.move === 'claw') hit(base * .78, 17, true); else if (a.move === 'throw') hit(base * .85, 2, false);
      else if (a.move === 'slam') { if (!hit(base * 1.6, -18, true)) p.exposed = p === F[first] ? t : t + 1; }
      else if (a.move === 'block' || a.move === 'dodge') add('guard', base2); else if (a.move === 'rest') { p.energy = Math.min(100, p.energy + 20); p.hp = Math.min(p.max, p.hp + 6); add('rest', base2); }
      else { const w = p.d[a.move], L = w.level, x = { power: w.name, kind: w.type }; p.energy -= powerCost(w); p.used[a.move] = 1;
        if (w.type === 'shield') add('guard', { ...base2, ...x }); if (w.type === 'beam') hit(14 + 9 * L, 0, false, x); if (w.type === 'shockwave') hit(9 + 7 * L, 0, false, { ...x, sure: true }); if (w.type === 'leap') hit(15 + 9 * L, -2, true, x);
        if (w.type === 'drain') { const n = Math.min(p.max - p.hp, Math.round(hit(10 + 7 * L, 4, true, x) / 2)); if (n > 0 && p.hp > 0) { p.hp += n; add('heal', { who: i, amount: n }); } } if (w.type === 'freeze' && hit(6 + 6 * L, 2, false, x)) q.stunned = act[e].move !== 'stunned' && e !== first ? t + 1 : t + 1;
        if (w.drawback === 'self_damage' && p.hp > 1) { const n = Math.min(8, p.hp - 1); wound(i, n); add('cost', { who: i, damage: n }); } if (w.drawback === 'exposed') p.exposed = t + 1; }
    }
    for (const p of F) p.energy = Math.min(100, p.energy + 7);
  }
  const dead = F.map(p => p.hp <= 0), share = F.map(p => p.hp / p.max); if (dead[0] || dead[1]) { g.over = true; g.winner = dead[0] && dead[1] ? -1 : dead[0] ? 1 : 0; g.why = 'knockout'; } else if (g.round >= ROUNDS) { g.over = true; g.winner = Math.abs(share[0] - share[1]) < 1e-9 ? -1 : share[0] > share[1] ? 0 : 1; g.why = 'points'; }
  const rec = { round: g.round, picks, events: ev, hp: F.map(p => p.hp) }; g.log.push(rec); if (!g.over) g.round++; return rec;
}
