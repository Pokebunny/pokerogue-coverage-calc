{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const COL = {Normal:'#9fa19f',Fire:'#e62829',Water:'#2980ef',Electric:'#e0ac00',Grass:'#3fa129',Ice:'#3dc7ef',Fighting:'#ff8000',Poison:'#9141cb',Ground:'#915121',Flying:'#81b9ef',Psychic:'#ef4179',Bug:'#91a119',Rock:'#afa981',Ghost:'#704170',Dragon:'#5060e1',Dark:'#624d4e',Steel:'#60a1b8',Fairy:'#ef70ef'};
const ORDER = ['Normal','Fire','Water','Electric','Grass','Ice','Fighting','Poison','Ground','Flying','Psychic','Bug','Rock','Ghost','Dragon','Dark','Steel','Fairy'];
// Defender abilities
const IMM = {Levitate:'Ground','Earth Eater':'Ground','Flash Fire':'Fire','Well-Baked Body':'Fire','Water Absorb':'Water','Storm Drain':'Water','Dry Skin':'Water','Volt Absorb':'Electric','Lightning Rod':'Electric','Motor Drive':'Electric','Sap Sipper':'Grass'};
const HALF = {'Thick Fat':['Fire','Ice'],Heatproof:['Fire'],'Water Bubble':['Fire'],'Purifying Salt':['Ghost']};
const FILTER = new Set(['Filter','Solid Rock','Prism Armor']);
// Attacker abilities
const MOLD = new Set(['Mold Breaker','Teravolt','Turboblaze']);
const ATE = {Aerilate:'Flying',Pixilate:'Fairy',Refrigerate:'Ice',Galvanize:'Electric',Dragonize:'Dragon'};
const TYPEBOOST = {'Fire Mane':['Fire',1.5],'Dark Aura':['Dark',4/3],'Fairy Aura':['Fairy',4/3],'Water Bubble':['Water',2],Steelworker:['Steel',1.5],'Steely Spirit':['Steel',1.5],"Dragon's Maw":['Dragon',1.5],Transistor:['Electric',1.3],'Rocky Payload':['Rock',1.5]};
const FLAGBOOST = {'Strong Jaw':['b',1.5],'Iron Fist':['p',1.2],'Mega Launcher':['u',1.5],Sharpness:['s',1.5],'Tough Claws':['c',1.3],Reckless:['r',1.2],'Sheer Force':['e',1.3],'Punk Rock':['d',1.3]};
// Pinch abilities: ×1.5 to one type at a third of your HP or less, counted on about 15% of attacks
const PINCH = {Blaze: 'Fire', Torrent: 'Water', Overgrow: 'Grass', Swarm: 'Bug'};
for (const [a, t] of Object.entries(PINCH)) TYPEBOOST[a] = [t, 1 + 0.5 * 0.15];
// Stat boosts from abilities: on each KO (Moxie and the like; Beast Boost raises your highest stat, '*'), each turn
// (Speed Boost), or each time you're sent out (Intrepid Sword, Dauntless Shield; Download by the target's defenses)
const KO_AB = {Moxie: 'a', 'Chilling Neigh': 'a', 'Grim Neigh': 's', 'Soul-Heart': 's', 'Beast Boost': '*', 'As One': '?'};
const ENTRY_AB = {'Intrepid Sword': 'a', 'Dauntless Shield': 'd'};
// Your abilities that add a status chance to your hits: [statuses, chance, contact only]
const HIT_STATUS_AB = {'Toxic Chain': [['tox'], 0.3, false], 'Poison Touch': [['psn'], 0.3, true], Stench: [['flinch'], 0.1, false]};
// Target abilities that punish contact: Rough Skin and Iron Barbs take 1/8 of your HP each hit; the rest have a
// 30% chance to give you a status, which costs you about this share of your later damage
const CONTACT_HP = new Set(['Rough Skin', 'Iron Barbs']);
const CONTACT_STATUS = {'Flame Body': ['brn'], Static: ['par'], 'Poison Point': ['psn'], 'Effect Spore': ['slp', 'par', 'psn']};
const STATUS_COST = {brn: 0.06, par: 0.12, psn: 0.06, slp: 0.15};
// Target abilities that block your stat drops (Big Pecks: Defense only), and ones that punish them
const DROP_BLOCK = new Set(['Clear Body', 'White Smoke', 'Full Metal Body', 'Mirror Armor']);
const DROP_PUNISH = new Set(['Defiant', 'Competitive']);
// Moves whose power varies, worked out per target (in extra): what it depends on
const VARPOW = {'Gyro Ball': 'more against faster targets', 'Electro Ball': 'more against slower targets', 'Low Kick': "by the target's weight",
  'Grass Knot': "by the target's weight", 'Heavy Slam': 'by how much heavier you are', 'Heat Crash': 'by how much heavier you are',
  'Crush Grip': "by the target's HP", 'Wring Out': "by the target's HP", 'Hard Press': "by the target's HP"};
const ATK_ABILITIES = ['No Guard','Super Luck','Sniper','Triage','Gale Wings','Contrary','Simple','Serene Grace','Adaptability','Tinted Lens','Scrappy',"Mind's Eye",'Mold Breaker','Technician','Huge Power','Sheer Force','Tough Claws','Strong Jaw','Iron Fist','Mega Launcher','Sharpness','Reckless','Punk Rock','Skill Link','Aerilate','Pixilate','Refrigerate','Galvanize','Liquid Voice','Water Bubble','Steelworker',"Dragon's Maw",'Transistor','Rocky Payload','Gorilla Tactics','Hustle','Drought','Drizzle','Sand Stream','Snow Warning','Chlorophyll','Swift Swim','Sand Rush','Slush Rush','Solar Power','Sand Force','Guts','Toxic Boost','Flare Boost','Poison Heal','Marvel Scale','Magic Guard','Dragonize','Fire Mane','Normalize','Dark Aura','Fairy Aura','Sword of Ruin','Beads of Ruin','Neuroforce','Mega Sol','Protean','Libero','Parental Bond','Analytic','Electric Surge','Psychic Surge','Misty Surge','Grassy Surge','Hadron Engine','Quark Drive','Surge Surfer','Moxie','Beast Boost','Soul-Heart','Speed Boost','Intrepid Sword','Dauntless Shield','Download','Compound Eyes','Victory Star','Quick Draw','Blaze','Torrent','Overgrow','Swarm','Toxic Chain','Poison Touch','Stench','Long Reach'];
// Moves whose type is the form's: Arceus and Silvally take their first type, Ogerpon's masks and Paldean Tauros
// breeds their second
const FORM_MOVE = {Judgment: /^(Arceus|Silvally)/, 'Multi-Attack': /^(Arceus|Silvally)/, 'Ivy Cudgel': /^Ogerpon/, 'Raging Bull': /^Paldean Tauros/};
// Secondary effects: value of a certain one, as a share of the hit (flinch only counts when you move first)
const STATUS_VAL = {brn: 0.2, par: 0.2, psn: 0.12, tox: 0.2, slp: 0.3, frz: 0.3, conf: 0.12, flinch: 0.25};
const STATUS_NAME = {brn: 'burn', par: 'paralysis', psn: 'poison', tox: 'bad poison', slp: 'sleep', frz: 'freeze', conf: 'confusion', flinch: 'flinch'};
const TYPE_SAFE = {brn: ['Fire'], par: ['Electric'], psn: ['Poison', 'Steel'], tox: ['Poison', 'Steel'], frz: ['Ice']};
const NONVOL = ['brn', 'par', 'psn', 'tox', 'slp', 'frz'];
const AB_SAFE = {Limber: ['par'], Insomnia: ['slp'], 'Vital Spirit': ['slp'], 'Sweet Veil': ['slp'], Immunity: ['psn', 'tox'], 'Pastel Veil': ['psn', 'tox'],
  'Magma Armor': ['frz'], 'Water Veil': ['brn'], 'Water Bubble': ['brn'], 'Thermal Exchange': ['brn'], 'Own Tempo': ['conf'], 'Inner Focus': ['flinch'],
  Comatose: NONVOL, 'Purifying Salt': NONVOL, 'Shield Dust': [...NONVOL, 'conf', 'flinch']};
// Weather you set yourself. Abilities (or an unlocked passive) set it on switch-in, which PokeRogue repeats at
// every trainer battle and new biome, so it costs no turn; a move costs one. Either lasts 5 turns.
// 'sun!' / 'rain!': harsh sun / heavy rain, where Water / Fire attacks fail and weather moves can't replace it.
// Mega Sol: your own moves always act as in sun, whatever the weather.
const WEATHER_AB = {Drizzle: 'rain', Drought: 'sun', 'Sand Stream': 'sand', 'Snow Warning': 'snow', 'Orichalcum Pulse': 'sun', 'Primordial Sea': 'rain!', 'Desolate Land': 'sun!', 'Mega Sol': 'sun'};
const WEATHER_NAME = {sun: 'sun', 'sun!': 'harsh sun', rain: 'rain', 'rain!': 'heavy rain', sand: 'sandstorm', hail: 'hail', snow: 'snow'};
const WEATHER_SPEED = {Chlorophyll: ['sun'], 'Swift Swim': ['rain'], 'Sand Rush': ['sand'], 'Slush Rush': ['hail', 'snow']};
const WEATHER_BALL = {sun: 'Fire', rain: 'Water', sand: 'Rock', hail: 'Ice', snow: 'Ice'};
// Terrain you set yourself, from an ability or unlocked passive: like weather, on every switch-in and new biome,
// for 5 turns. A set's field state is a key 'weather|terrain' ('rain', '|electric', 'sun|electric').
const TERRAIN_AB = {'Electric Surge': 'electric', 'Hadron Engine': 'electric', 'Psychic Surge': 'psychic', 'Misty Surge': 'misty', 'Grassy Surge': 'grassy'};
const TERRAIN_NAME = {electric: 'Electric Terrain', psychic: 'Psychic Terrain', misty: 'Misty Terrain', grassy: 'Grassy Terrain'};
const TERRAIN_TYPE = {electric: 'Electric', psychic: 'Psychic', misty: 'Fairy', grassy: 'Grass'};
const TERRAIN_BOOST = {electric: 'Electric', psychic: 'Psychic', grassy: 'Grass'};
const TERRAIN_MOVE = {'Rising Voltage': 'double power on grounded targets in Electric Terrain', 'Expanding Force': '×1.5 in Psychic Terrain',
  'Terrain Pulse': "100 power and the terrain's type in terrain", Psyblade: '×1.5 in Electric Terrain', 'Grassy Glide': '+1 priority in Grassy Terrain'};
const GRASSY_HALF = new Set(['Earthquake', 'Bulldoze', 'Magnitude']);
const wBase = w => (w || '').split('|')[0].replace('!', ''), terrOf = w => (w || '').split('|')[1] || '';
// Healing moves: valued as a multiplier of 1 + HEAL_C × heal on every hit (healOf; Recover on a median-bulk
// Pokémon: ×1.1). Started low on purpose: raise it if healing never makes a set.
const HEAL_C = 0.2;
const isHeal = m => m.cat === 2 && !!m.heal, isBoost = m => m.cat === 2 && !m.heal;
// Status orbs: a Flame Orb burns you (1/16 max HP a turn), a Toxic Orb badly poisons you (1/16, 2/16… a turn,
// starting over each battle). Auto holds one when your ability or passive gains from the status: Toxic for
// Toxic Boost or Poison Heal; else Flame for Flare Boost, Guts or Marvel Scale (steady chip, and Guts and Marvel
// Scale don't mind which), Toxic if you can't be burned or have Magic Guard (no chip, and no burn halving).
// Quick Feet isn't here: in PokeRogue it only triggers on paralysis.
const ORB_AB = {Guts: 'brn', 'Marvel Scale': 'brn', 'Flare Boost': 'brn', 'Toxic Boost': 'tox', 'Poison Heal': 'tox'};
const ORB_NAME = {brn: 'Flame Orb', tox: 'Toxic Orb'};
const PRIO_BLOCK = new Set(['Queenly Majesty', 'Dazzling', 'Armor Tail']);
const UNIGNORABLE = new Set(['Comatose', 'Liquid Ooze', 'No Guard', 'Magic Guard', 'Shadow Shield', 'Full Metal Body']);
const SOURCES = [['L','Level-up'],['T','TM'],['E','Egg move'],['R','Rare egg move']];
const TIERS = ['Common','Great','Ultra'];

const f = x => Math.log2(Math.max(x, 0.125));
const fmt = g => { const p = (2 ** g - 1) * 100; return p < 0.05 ? '0%' : '+' + (p < 10 ? p.toFixed(1) : Math.round(p)) + '%'; };
const n = x => Math.round(x);
const tag = (t, txt) => `<span class="tag" style="background:${COL[t]}">${esc(txt ?? t)}</span>`;
const norm = s => (s || '').replace(/’/g, "'");
const key = s => norm(s).trim().toLowerCase();

let T, CH, MOVES, TMT, mons, byName, MED_SP = 80, MED_BULK = 14000, MED_AT = 90, MED_TOP = 100, MED_HB = 1e5;
// Bulk at level 100 (average IVs): HP × mean defense. Base-stat products underrate HP, which gains 110 more.
const bulk100 = (hp, df, sd) => (2 * hp + 125) * (df + sd + 20);
const DEF = {target:'Eternatus',crit:'0',lens:'0',draw:'on',mon:'Garchomp',stab:['Dragon','Ground'],mode:'learn',src:['L','T','E','R'],ab:'Rough Skin',nature:'',tera:'',orb:'auto',pas:false,cat:'auto',pool:'fe',defab:'reg',defpas:false,k:'auto',sig:'off',pin:[],drop:[]};
let S = {...DEF};
// Natures: [raised, lowered] (×1.1 / ×0.9, applied to base stats)
const NATURES = {Hardy: [], Lonely: ['at', 'df'], Brave: ['at', 'sp'], Adamant: ['at', 'sa'], Naughty: ['at', 'sd'],
  Bold: ['df', 'at'], Relaxed: ['df', 'sp'], Impish: ['df', 'sa'], Lax: ['df', 'sd'],
  Timid: ['sp', 'at'], Hasty: ['sp', 'df'], Jolly: ['sp', 'sa'], Naive: ['sp', 'sd'],
  Modest: ['sa', 'at'], Mild: ['sa', 'df'], Quiet: ['sa', 'sp'], Rash: ['sa', 'sd'],
  Calm: ['sd', 'at'], Gentle: ['sd', 'df'], Sassy: ['sd', 'sp'], Careful: ['sd', 'sa']};
const NAT_STAT = {at: 'Atk', df: 'Def', sa: 'Sp. Atk', sd: 'Sp. Def', sp: 'Speed'};
const natLabel = n => NATURES[n].length ? `${n} (+${NAT_STAT[NATURES[n][0]]} −${NAT_STAT[NATURES[n][1]]})` : `${n} (no change)`;
try { Object.assign(S, JSON.parse(localStorage.getItem('stabcov2') || '{}')); } catch (e) {}
if (S.pool === 'e4' || S.pool === 'gym') S.pool = 'tough';
const save = () => { try { localStorage.setItem('stabcov2', JSON.stringify(S)); } catch (e) {} };
let sel = null;

function mkMove(i, src) {
  const [name, ti, cat, power, acc, hits, fl, recoil, sc, mch, pri, drain, sts, wx, heal, weather] = MOVES[i];
  return {key: 'm' + i, i, name, type: T[ti], cat, power, acc, hits, fl, recoil: recoil || 0, sc: sc || [], mch: mch ?? -1,
    pri: pri || 0, drain: drain || 0, sts: sts || [], wx: wx || '', heal: heal || 0, weather: weather || '', src};
}
function srcLabel(m) {
  const s = m.src || '';
  if (!s) return '';
  if (s[0] === 'L') { const lv = s.slice(1); return lv === 'Evo' ? 'Evolution move' : lv === 'Relearn' ? 'Relearn only' : 'Lv ' + lv; }
  if (s === 'T') return 'TM' + (TMT[m.i] != null ? ' (' + TIERS[TMT[m.i]] + ')' : '');
  return s === 'E' ? 'Egg move' : 'Rare egg move';
}
let curOrb = '';
function powerLabel(m) {
  if (m.gen || m.cat === 2) return '';
  if (m.fl.includes('I')) return Array.from({length: m.hits}, (_, k) => m.power * (k + 1)).join('/');
  if (m.name === 'Facade') return curOrb ? `${m.power * 2} (with the ${ORB_NAME[curOrb]})` : `${m.power} (${m.power * 2} with a status, so with a Flame or Toxic Orb)`;
  if (VARPOW[m.name]) return `varies, ${VARPOW[m.name]}`;
  if (COND[m.name]) return `${m.power} (${COND[m.name][0]})`;
  return m.power + (m.fl.includes('v') ? ' (varies)' : '') + (m.hits > 1 ? ` ×${m.hits === 3.1 ? '2–5' : m.hits}` : '')
    + (m.fl.includes('j') ? ` (${m.power * 2} 30% of the time)` : '') + (m.fl.includes('Q') ? ` (${Math.round(m.power * 1.5)} vs a held item)` : '') + (m.fl.includes('o') ? ` (${Math.round(m.power * 4 / 3)} if super effective)` : '');
}
function drawbacks(m) {
  const fl = m.fl, out = [];
  if (m.teraT) out.push(`as ${m.teraT} when you Terastallize into it (counted on ${teraShareLabel()}${teraShare() < 1 ? ', Normal otherwise' : ''})`);
  if (m.recoil) out.push(fl.includes('h') ? `costs ${Math.round(m.recoil * 100)}% of max HP` : `${Math.round(m.recoil * 100)}% recoil`);
  if (fl.includes('Z')) out.push('locks in, then confuses');
  if (m.pri) out.push(`${m.pri > 0 ? '+' : '−'}${Math.abs(m.pri)} priority${m.pw === 0.5 ? ' at full HP' : ''}`);
  if (fl.includes('J')) out.push('doubles if you move first');
  if (m.name === 'Payback') out.push('doubles if the target moves first');
  if (fl.includes('V')) out.push('doubles if the target hit you first');
  if (fl.includes('L')) out.push('seeds the target');
  if (m.drain) out.push(`heals ${Math.round(m.drain * 100)}% of damage`);
  for (const [kinds, c] of m.st || []) out.push(`${Math.round(c * 100)}% ${kinds.map(k => STATUS_NAME[k]).join('/')}`);
  out.push(...(m.fx || []));
  if (fl.includes('n')) out.push('hits both foes');
  if (fl.includes('N')) out.push('hits both foes and your partner');
  if (fl.includes('E')) out.push('full power only at full HP');
  if (fl.includes('G')) out.push('fails if the target holds no item');
  if (fl.includes('U')) out.push("fails if the target isn't attacking");
  if (fl.includes('k')) out.push('you take double damage until your next turn');
  if (fl.includes('O')) out.push('+20 power for each stage your set raises');
  if (fl.includes('K')) out.push('crashes on miss');
  if (fl.includes('C')) out.push('charges');
  if (fl.includes('R')) out.push('recharges');
  if (fl.includes('g')) out.push('not twice in a row');
  if (fl.includes('y')) out.push(`once per battle (you lose the ${m.type} type)`);
  if (fl.includes('f')) out.push('lands two turns later');
  const wx = m.wx || '';
  if (wx.includes('T')) out.push('always hits in rain, 50% in sun');
  if (wx.includes('O')) out.push('always hits in rain');
  if (wx.includes('Z')) out.push('always hits in snow or hail');
  if (wx.includes('L')) out.push('no charge in sun, half power in other weather');
  if (wx.includes('R')) out.push('no charge in rain');
  if (wx.includes('B')) out.push('100 power and the weather\'s type in weather');
  if (wx.includes('H')) out.push('boosted in sun');
  const h = m.heal;
  if (h) out.push(typeof h === 'number' ? `heals ${Math.round(h * 100)}%` : {sun: 'heals 50%, 67% in sun, 25% in other weather', sand: 'heals 50%, 67% in sandstorm',
    wish: 'heals 50% at the end of next turn', rest: 'heals fully, then sleeps 2 turns', sap: "heals by the target's Attack and lowers it"}[h]);
  if (m.weather) out.push(`sets ${WEATHER_NAME[m.weather]} for 5 turns`);
  return out;
}
function critLabel(m) {
  if (m.pc == null || m.pc <= 1 / 24) return '';
  return m.pc >= 1 ? 'always crits' : `${Math.round(m.pc * 1000) / 10}% crits`;
}
function moveInfo(m) {
  const acc = m.pacc ?? m.acc;
  return [powerLabel(m), acc < 100 ? `${Math.round(acc)}% accurate${m.fl.includes('H') ? ' per hit' : ''}` : '', critLabel(m), m.cat === 2 ? 'Status' : m.fl.includes('D') ? 'Physical, uses Defense' : m.fl.includes('X') ? 'Physical or special' : m.cat === 0 ? 'Physical' : 'Special',
    ...drawbacks(m), srcLabel(m)].filter(Boolean).join(' · ');
}

// Expected hits × accuracy. Moves flagged H roll accuracy on every hit and stop at the first miss;
// I moves also scale each hit's power (Triple Axel: 20/40/60).
function hitFactor(mv, p, skillLink) {
  const n = mv.hits;
  if (mv.fl.includes('H')) {
    let sum = 0;
    for (let k = 1; k <= n; k++) sum += (mv.fl.includes('I') ? k : 1) * (skillLink ? p : p ** k);
    return sum;
  }
  return p * (skillLink && n === 3.1 ? 5 : n);
}

// Value lost to a move's drawbacks: your HP and stats count for a bit more than the
// damage they buy, since a run only heals you between some battles.
const STAT_NAME = {a: 'Attack', s: 'Sp. Atk', d: 'Defense', f: 'Sp. Def', e: 'Speed'};
const stageMult = s => s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
// Stages count as their multiplier to a power. Attack and Sp. Atk: 0.75 up to +1, then 0.6 for each stage
// past it (+1 x1.36, +2 x1.61, +3 x1.84, +6 x2.4; -2 x0.59). Defense and Sp. Def: 0.25 (+1 x1.11).
// Tuned by feel: full multipliers made boosts outrank coverage too easily.
const atkV = s => s <= 1 ? stageMult(s) ** 0.75 : 1.5 ** 0.75 * (stageMult(s) / 1.5) ** 0.6, defV = s => stageMult(s) ** 0.25;

// Stat stages, valued the same way everywhere (attacks here, boosting moves in setupFx):
//  - the stat you attack with, and the target's matching defense: atkV on your hits
//  - Speed: what the change does to your chance of moving first, priced like priority
//  - Defense and Sp. Def: defV
// Your own stages last about C.T more attacks (they carry across wild battles), so an attack's change
// counts on the share T/(T+1) of your hits; a change to the target lasts that fight only, about half.
function statEffects(mv, C) {
  let x = 1, xt = 1, xd = 1, drop = 0;
  const notes = [];
  const atkStat = mv.fl.includes('D') ? 'd' : mv.fl.includes('X') ? (C.at > C.sa ? 'a' : 's') : mv.cat === 0 ? 'a' : 's';
  const defStat = mv.cat === 0 ? 'd' : 'f';
  for (const [stats, stages, self, chance] of mv.sc || []) {
    let c = chance / 100;
    if (mv.mch > 0 && C.A.has('Sheer Force')) continue;
    if (mv.mch > 0 && C.A.has('Serene Grace')) c = Math.min(1, c * 2);
    let st = stages;
    if (self && C.A.has('Contrary')) st = -st;
    if (self && C.A.has('Simple')) st *= 2;
    st = Math.max(-6, Math.min(6, st));
    notes.push(`${c < 1 ? Math.round(c * 100) + '% ' : ''}${st > 0 ? '+' : '−'}${Math.abs(st)} ${self ? '' : 'target '}${[...stats].map(k => STAT_NAME[k]).join('/')}`);
    if (mv.cat === 2) continue;
    for (const k of stats) {
      if (self && k === atkStat) x *= 1 + c * C.w * (atkV(st) - 1);
      else if (self && k === 'e') x *= 1 + c * C.w * (C.spv(st) - 1);
      else if (self && (k === 'd' || k === 'f')) x *= 1 + c * C.w * (defV(st) - 1);
      else if (!self && k === defStat) { const y = 1 + 0.5 * c * (atkV(-st) - 1); xt *= y; if (k === 'd') xd *= y; }
      else if (!self && k === 'e') xt *= 1 + 0.5 * c * (C.spv(-st) - 1);
    }
    if (!self && st < 0) drop = Math.max(drop, c);
  }
  // xt: the part from the target's stats, which some abilities block (xd: Defense alone); drop: chance of any drop
  return {x: x * xt, xt, xd, drop, notes};
}

// A set's boosting moves, combined: stages add up, each costs a turn (T attacks then get the boost
// instead of T + n), and HP costs count like recoil.
function setupFx(list, C, w = '') {
  const b = wBase(w), clamp = v => Math.max(-6, Math.min(6, v));
  // Stages from your abilities (expected over the attacks a boost gets), turned by Contrary and Simple too
  const st = {a: 0, s: 0, d: 0, f: 0, e: 0};
  for (const k in st) st[k] = clamp(C.abSt[k] * (C.A.has('Contrary') ? -1 : 1) * (C.A.has('Simple') ? 2 : 1));
  let hp = 1;
  for (const m of list) {
    for (const [stats, stages] of m.sc) for (const k of stats) {
      let v = stages * (b === 'sun' && m.name === 'Growth' ? 2 : 1);
      if (C.A.has('Contrary')) v = -v;
      if (C.A.has('Simple')) v *= 2;
      st[k] = Math.max(-6, Math.min(6, st[k] + v));
    }
    if (m.recoil) hp *= 1 - 0.6 * m.recoil;
  }
  // Weather: Chlorophyll and the like double Speed (+2 stages), Protosynthesis on Speed ×1.5 (+1); Rock types
  // get ×1.5 Sp. Def in sand, Ice types ×1.5 Defense in snow; Solar Power costs ⅛ HP a turn.
  let defv = defV(st.d) * defV(st.f);
  if (b) {
    for (const [a, ws] of Object.entries(WEATHER_SPEED)) if (C.A.has(a) && ws.includes(b)) st.e = clamp(st.e + 2);
    if (b === 'sun' && C.A.has('Protosynthesis') && C.proto === 'sp') st.e = clamp(st.e + 1);
    if ((b === 'sand' && C.types.includes('Rock')) || (b === 'snow' && C.types.includes('Ice'))) defv *= defV(1);
    if (b === 'sun' && C.A.has('Solar Power')) hp *= 0.9;
  }
  // Terrain: Surge Surfer doubles Speed (+2), Quark Drive on Speed ×1.5 (+1), Grass Pelt ×1.5 Defense
  const tr = terrOf(w);
  if (tr === 'electric' && C.A.has('Surge Surfer')) st.e = clamp(st.e + 2);
  if (tr === 'electric' && C.A.has('Quark Drive') && C.proto === 'sp') st.e = clamp(st.e + 1);
  if (tr === 'grassy' && C.A.has('Grass Pelt')) defv *= defV(1);
  const pos = Object.values(st).reduce((t, v) => t + Math.max(0, v), 0);
  return {n: list.length, st, pos, hp, turn: C.T / (C.T + list.length), defv, plain: !list.length && hp === 1 && defv === 1 && !st.a && !st.s && !st.e};
}

// Side effects as a multiplier on a move's value. Recoil and crashes cost more than the damage they
// buy, since a run only heals you between some battles.
function sideEffects(mv, C) {
  const A = C.A, se = statEffects(mv, C);
  const hz = mv.fl.includes('S') ? 'Stealth Rock' : mv.fl.includes('T') ? 'Spikes' : '';
  if (hz) se.notes.unshift(A.has('Sheer Force') && mv.mch > 0 ? `no ${hz} (Sheer Force)` : `sets ${hz}`);
  // Turn costs, counted whatever the side-effects setting: charging, recharging and Burn Up /
  // Double Shock (one use, then the type is gone) halve a move; every-other-turn moves lose a quarter;
  // Future Sight's delay wastes it on targets that fall first.
  let x = /[CRy]/.test(mv.fl) ? 0.5 : mv.fl.includes('g') ? 0.75 : mv.fl.includes('f') ? 0.6 : 1;
  // Conditions: Eruption-style power falls with your HP; Poltergeist and Sucker Punch can fail.
  if (mv.fl.includes('E')) x *= 0.85;
  if (mv.fl.includes('G')) x *= 0.95;
  if (mv.fl.includes('U')) x *= 0.9;
  if (S.draw !== 'on') return {x, notes: se.notes, xt: 1, xd: 1, drop: 0};
  // Double battles: hitting both foes is a small plus; also hitting your partner nets a small minus.
  if (mv.fl.includes('n')) x *= 1.05;
  if (mv.fl.includes('N')) x *= 0.95;
  if (mv.recoil && !(A.has('Rock Head') && !mv.fl.includes('h')) && !A.has('Magic Guard')) x *= 1 - 1.2 * mv.recoil;
  if (mv.fl.includes('Z')) x *= A.has('Own Tempo') ? 0.8 : 0.6;
  if (mv.fl.includes('K') && !A.has('Magic Guard')) x *= 0.85;
  // Glaive Rush: you take double damage until your next turn, worse the frailer you are
  if (mv.fl.includes('k')) x *= 1 - 0.15 * C.frail;
  return {x: x * se.x, notes: se.notes, xt: se.xt, xd: se.xd, drop: se.drop};
}

function ctx() {
  const m = byName.get(key(S.mon || '')) || null;
  const A = new Set([S.ab, S.pas && m ? m.p : ''].filter(Boolean)), orb = curOrb = orbOf(m, A);
  const atMul = (A.has('Huge Power') || A.has('Pure Power') ? 2 : 1) * (A.has('Gorilla Tactics') || A.has('Hustle') ? 1.5 : 1)
    * ((orb || A.has('Comatose')) && A.has('Guts') ? 1.5 : 1);
  // Nature: the one picked, else Adamant for physical attackers, Modest for special ones, neutral on a tie
  const natDef = !m || m.at * atMul === m.sa ? 'Hardy' : m.at * atMul > m.sa ? 'Adamant' : 'Modest', nature = NATURES[S.nature] ? S.nature : natDef;
  const nm = k => NATURES[nature][0] === k ? 1.1 : NATURES[nature][1] === k ? 0.9 : 1;
  const at = (m ? m.at : 100) * nm('at') * atMul, sa = (m ? m.sa : 100) * nm('sa');
  const df = (m ? m.df : 100) * nm('df') * (orb && A.has('Marvel Scale') ? 1.5 : 1), sd = (m ? m.sd : 100) * nm('sd');
  // frail: how much a hit taken first hurts, from base HP × defenses against the median (0.5 to 1.5)
  const frail = m ? Math.max(0.5, Math.min(1.5, MED_BULK / (m.hp * (df + sd)))) : 1;
  // Bulk factor against the median, 0.5 to 2 (healing, and how long a boost survives)
  const hb = m ? Math.max(0.5, Math.min(2, bulk100(m.hp, df, sd) / MED_HB)) : 1;
  const chip = orbChip(orb, A), sp = (m ? m.sp : MED_SP) * nm('sp'), T = boostAttacks(hb, chip);
  // Speed value of a stage change against one target, and averaged over the targets
  const spd = (st, r) => st ? 1 + 0.3 * frail * (pFirst(sp * stageMult(st), r.m.sp ?? MED_SP) - pFirst(sp, r.m.sp ?? MED_SP)) : 1;
  const R = rowsFor(), W = R.reduce((t, r) => t + r.w, 0), memo = {};
  const spv = st => memo[st] ??= R.reduce((t, r) => t + r.w * spd(st, r), 0) / W;
  // Weather from the ability or passive; Protosynthesis raises the highest stat in sun
  const wxAb = [...A].find(a => WEATHER_AB[a]) || '', nat = {at, df, sa, sd, sp};
  const proto = Object.keys(nat).reduce((a, b) => nat[b] > nat[a] ? b : a);
  const abSt = abilityStages(m, A, proto, T, R, W, Math.max(at, sa));
  // Terrain from the ability or passive, set the same way as weather. fld: the field your abilities give, as a
  // 'weather|terrain' key, on the share fldU of attacks (Mega Sol's sun is always on, alone).
  const trAb = [...A].find(a => TERRAIN_AB[a]) || '', wx = wxAb ? WEATHER_AB[wxAb] : '', tr = trAb ? TERRAIN_AB[trAb] : '';
  const wxU = wxAb === 'Mega Sol' ? 1 : Math.min(1, 5 / T);
  return {m, A, abSt, at, sa, frail, sp, T, w: T / (T + 1), spd, spv, df, nature, natDef, top: Math.max(at, sa), mold: [...A].some(a => MOLD.has(a)),
    types: m ? m.t : [], hb, orb, chip, tera: ORDER.includes(S.tera) ? S.tera : '', wx, wxAb, wxU, proto,
    tr, trAb, fld: wx + (tr ? '|' + tr : ''), fldU: tr ? Math.min(1, 5 / T) : wxU,
    gnd: !(m && m.t.includes('Flying')) && !A.has('Levitate')};
}

// Expected stat stages from your abilities over the attacks a boost gets (T). PokeRogue keeps stages across wild
// battles, so a KO's +1 (Moxie) or a turn's (Speed Boost) builds up: the k-th attack has k − 1 turns, and KOs at
// about one per 1.5 attacks against wild Pokémon, one per 1.2 in a trainer fight, none against a single boss
// (it has several health bars), so they average (T − 1) / 2 of those. Speed Boost skips the turn you're sent in,
// which is already the first. Entry abilities fire each time you're sent out, which is when stages reset.
// Those KO rates are for a median attacker; harder hitters knock out more often, so the rate scales with your
// better attacking stat (nature and Huge Power-style abilities included) against the median fully evolved
// Pokémon's with a +10% nature, to the power KO_EXP (a KO turns on passing a threshold, so it moves faster than
// damage), up to 0.95 an attack.
const KO_EXP = 2;
function abilityStages(m, A, proto, T, R, W, top) {
  const st = {a: 0, s: 0, d: 0, f: 0, e: 0}, half = Math.max(0, T - 1) / 2;
  const ko = S.pool === 'one' ? 0 : Math.min(0.95, (S.pool === 'tough' ? 1 / 1.2 : 1 / 1.5) * (m ? (top / (MED_TOP * 1.1)) ** KO_EXP : 1));
  const PROTO = {at: 'a', sa: 's', df: 'd', sd: 'f', sp: 'e'};
  for (const a of A) {
    let k = KO_AB[a];
    if (k === '*') k = PROTO[proto];
    if (k === '?') k = m && /Shadow/.test(m.n) ? 's' : 'a';
    if (k) st[k] += ko * half;
    if (ENTRY_AB[a]) st[ENTRY_AB[a]] += 1;
  }
  if (A.has('Speed Boost')) st.e += half;
  // Download: +1 Attack if the target's Defense is lower than its Sp. Def, else +1 Sp. Atk
  if (A.has('Download')) {
    const p = R.reduce((t, r) => t + r.w * (r.m.df == null ? 0.5 : r.m.df < r.m.sd ? 1 : 0), 0) / W;
    st.a += p; st.s += 1 - p;
  }
  return st;
}

// The orb held: the one picked, or Auto's (ORB_AB), and none when your type or ability blocks its status
function orbOf(m, A) {
  const can = k => !(m && m.t.some(t => TYPE_SAFE[k].includes(t))) && ![...A].some(a => (AB_SAFE[a] || []).includes(k));
  if (S.orb === 'brn' || S.orb === 'tox') return can(S.orb) ? S.orb : '';
  if (S.orb === 'none') return '';
  const want = k => [...A].some(a => ORB_AB[a] === k);
  if (want('tox') && can('tox')) return 'tox';
  if (A.has('Flare Boost') && can('brn')) return 'brn';
  if (!A.has('Guts') && !A.has('Marvel Scale')) return '';
  if (A.has('Magic Guard') && can('tox')) return 'tox';
  return can('brn') ? 'brn' : can('tox') ? 'tox' : '';
}
// Status damage a turn, as a share of max HP (negative: Poison Heal's 1/8). Bad poison averages over a battle's
// attacks: about 1.5 against wild targets, the team's length in a trainer fight.
function orbChip(orb, A) {
  if (!orb || A.has('Magic Guard')) return 0;
  if (orb === 'tox' && A.has('Poison Heal')) return -1 / 8;
  return orb === 'brn' ? 1 / 16 : (1 + (S.pool === 'tough' || S.pool === 'one' ? boostWindow() : 1.5)) / 32;
}

// STAB, as PokeRogue adds it up: +0.5 for your own types, +0.5 more with Adaptability (own types only), and
// +0.5 for your Tera type, up to ×2.25. Tera into one of your types: ×2; into a new type: ×1.5.
// Protean / Libero turn you into each move's type before it hits, so every move is STAB (×2 with Adaptability),
// except while Terastallized.
const protean = C => !C.tera && (C.A.has('Protean') || C.A.has('Libero'));
const stabOf = (type, C) => Math.min(2.25, (S.stab.includes(type) || protean(C) ? (C.A.has('Adaptability') ? 2 : 1.5) : 1) + (C.tera === type ? 0.5 : 0));

// Move as the attacker actually uses it: final type, STAB, and a power index (1 = neutral 80-power hit).
function eff(mv, C) {
  // Long Reach: your moves don't make contact
  if (C.A.has('Long Reach') && mv.fl.includes('c')) mv = {...mv, fl: mv.fl.replace('c', '')};
  // Wide Lens adds 5 points per lens to the move's base accuracy (max 3 lenses), uncapped; Hustle and Compound Eyes
  // multiply after, and only the final chance is capped at 100 (so lenses past 100 still offset Hustle).
  let type = mv.type, pm = 1, acc = mv.acc + 5 * (+S.lens || 0);
  const mvType = mv.type;
  if (C.tera && mv.name === 'Tera Blast') type = C.tera;
  if (C.m && FORM_MOVE[mv.name] && FORM_MOVE[mv.name].test(C.m.n)) type = C.types[/^(Arceus|Silvally)/.test(C.m.n) ? 0 : C.types.length - 1];
  for (const a of C.A) if (ATE[a] && type === 'Normal') { type = ATE[a]; pm *= 1.2; }
  if (C.A.has('Normalize')) { type = 'Normal'; pm *= 1.2; }
  // Terastallized, single-hit moves of your Tera type without priority have at least 60 power
  if (C.tera === type && mv.power > 0 && mv.power < 60 && (mv.pri || 0) <= 0 && mv.hits === 1) pm *= 60 / mv.power;
  if (C.A.has('Liquid Voice') && mv.fl.includes('d')) type = 'Water';
  if (C.A.has('Technician') && mv.power <= 60) pm *= 1.5;
  // Facade doubles while you have a status and skips burn's halving, which Guts also skips
  if (C.orb && mv.name === 'Facade') pm *= 2;
  else if (C.orb === 'brn' && mv.cat === 0 && !C.A.has('Guts')) pm *= 0.5;
  if (C.orb === 'tox' && mv.cat === 0 && C.A.has('Toxic Boost')) pm *= 1.5;
  if (C.orb === 'brn' && mv.cat === 1 && C.A.has('Flare Boost')) pm *= 1.5;
  for (const a of C.A) {
    const fb = FLAGBOOST[a]; if (fb && mv.fl.includes(fb[0])) pm *= fb[1];
    const tb = TYPEBOOST[a]; if (tb && tb[0] === type) pm *= tb[1];
  }
  // Parental Bond: a second hit at a quarter power, on single-hit moves that don't charge
  if (C.A.has('Parental Bond') && mv.hits === 1 && !mv.fl.includes('C')) pm *= 1.25;
  // Sword of Ruin / Beads of Ruin: the target's Defense / Sp. Def ×0.75 (Psyshock and Body Press hit Defense)
  if (C.A.has('Sword of Ruin') && (mv.cat === 0 || mv.fl.includes('Y'))) pm *= 4 / 3;
  if (C.A.has('Beads of Ruin') && mv.cat === 1 && !mv.fl.includes('Y')) pm *= 4 / 3;
  if (C.A.has('Hustle') && mv.cat === 0) acc *= 0.8;
  if (C.A.has('Compound Eyes')) acc *= 1.3;
  if (C.A.has('Victory Star')) acc *= 1.1;
  // Moves that never miss (Aerial Ace, Swift…) skip the accuracy check, so Hustle and the rest don't touch them
  acc = C.A.has('No Guard') || mv.fl.includes('a') ? 100 : Math.min(100, acc);
  const stat = (mv.fl.includes('D') ? C.df : mv.fl.includes('X') ? C.top : mv.cat === 0 ? C.at : C.sa) / C.top;
  // Tera Blast never gets the Tera STAB: that comes with any Tera type, so it isn't what Tera Blast's type adds
  const stab = stabOf(type, mv.name === 'Tera Blast' ? {...C, tera: ''} : C);
  if (mv.fl.includes('j')) pm *= 1.3;
  // Knock Off: most targets hold an item, and trainer teams nearly always do
  if (mv.fl.includes('Q')) pm *= trainerLike() ? 1.5 : 1.4;
  // Psyshock-style moves hit Defense: across a pool that only diversifies your hits a little; against
  // one target its real defenses are used instead (defFactor).
  if (mv.fl.includes('Y') && S.pool !== 'one') pm *= 1.05;
  // Crits: chance by stage is 1/24, 1/8, 1/2, then always; ×1.5 damage, ×2.25 with Sniper.
  const stage = (mv.fl.includes('x') ? 1 : 0) + (+S.crit || 0) + (C.A.has('Super Luck') ? 1 : 0);
  const pc = mv.fl.includes('q') ? 1 : [1 / 24, 1 / 8, 1 / 2, 1][Math.min(3, stage)];
  const crit = 1 + pc * (C.A.has('Sniper') ? 1.25 : 0.5);
  // Priority: pw is the share of uses that get it (Gale Wings only works at full HP).
  let pri = mv.pri || 0, pw = pri > 0 ? 1 : 0;
  if (C.A.has('Triage') && mv.drain) { pri += 3; pw = 1; }
  if (C.A.has('Gale Wings') && type === 'Flying' && pri <= 0) { pri += 1; pw = 0.5; }
  // Quick Draw: 30% of the time you move first among moves of your priority (not priority itself)
  if (C.A.has('Quick Draw') && pri === 0 && mv.cat !== 2) pw = 0.3;
  const st = (mv.sts || []).filter(() => !(mv.mch > 0 && C.A.has('Sheer Force')))
    .map(([kinds, c]) => [kinds, Math.min(1, c / 100 * (mv.mch > 0 && C.A.has('Serene Grace') ? 2 : 1))]);
  // Toxic Chain, Poison Touch (contact moves), Stench (moves that don't already flinch): Sheer Force doesn't stop these
  for (const a of C.A) {
    const hs = HIT_STATUS_AB[a];
    if (hs && mv.cat !== 2 && (!hs[2] || mv.fl.includes('c')) && !(a === 'Stench' && st.some(([k]) => k.includes('flinch')))) st.push([hs[0], hs[1]]);
  }
  const se = sideEffects(mv, C);
  // A miss wastes the turn and gives the target a free hit, so it costs more than the damage it skips:
  // on top of expected hits, the chance the first hit lands counts again at power 0.5 (70% -> 0.59 overall).
  const sl = C.A.has('Skill Link'), hf = hitFactor(mv, acc / 100, sl) * Math.min(1, acc / 100) ** 0.5;
  // ng: gain against a target with No Guard, which makes every move hit it too
  return {...mv, raw: mv.raw || mv, type, mvType, stab, pacc: acc, pc, crit, pri, pw, st, fx: se.notes, hf, xt: se.xt, xd: se.xd, drop: se.drop, ng: hf > 0 ? hitFactor(mv, 1, sl) / hf : 1,
    k: mv.power / 80 * pm * crit * hf * stat * se.x};
}

// The move as used in weather w: Fire/Water ×1.5/×0.5 (failing in heavy rain / harsh sun), Weather Ball's type
// and power, weather accuracy (Thunder, Hurricane, Blizzard, the Storms), Solar Beam / Electro Shot charging,
// and your ability's weather boosts. Then terrain (w's part after '|'), if any: see inTerrain.
function inWeather(e, C, w) {
  const b = wBase(w), tr = terrOf(w);
  if (!b) return tr ? inTerrain(e, C, tr) : e;
  const heavy = w.split('|')[0].endsWith('!'), wx = e.wx || '';
  let type = e.type, stab = e.stab, k = e.k;
  if (wx.includes('B')) {
    type = WEATHER_BALL[b]; stab = stabOf(type, C);
    k *= 2 / (C.A.has('Technician') ? 1.5 : 1) / (e.type !== e.mvType && e.type !== 'Normal' ? 1.2 : 1);
  }
  if (type === 'Fire') k *= b === 'sun' ? 1.5 : b === 'rain' ? (heavy ? 0 : 0.5) : 1;
  if (type === 'Water') k *= b === 'rain' ? 1.5 : b === 'sun' ? (heavy ? 0 : wx.includes('H') ? 1.5 : 0.5) : 1;
  const acc = wx.includes('T') ? (b === 'rain' ? 100 : b === 'sun' ? 50 : 0)
    : (wx.includes('O') && b === 'rain') || (wx.includes('Z') && (b === 'hail' || b === 'snow')) ? 100 : 0;
  if (acc && !C.A.has('No Guard') && e.hf > 0) k *= hitFactor(e, acc / 100, false) * (acc / 100) ** 0.5 / e.hf;
  if (wx.includes('L')) k *= b === 'sun' ? 2 : 0.5;
  if (wx.includes('R') && b === 'rain') k *= 2;
  const bucket = e.fl.includes('D') ? 'df' : e.fl.includes('X') ? (C.at > C.sa ? 'at' : 'sa') : e.cat === 0 ? 'at' : 'sa';
  if (b === 'sand' && C.A.has('Sand Force') && ['Rock', 'Ground', 'Steel'].includes(type)) k *= 1.3;
  if (b === 'sun') {
    if (C.A.has('Solar Power') && bucket === 'sa') k *= 1.5;
    if (C.A.has('Orichalcum Pulse') && bucket === 'at') k *= 4 / 3;
    if (C.A.has('Flower Gift') && bucket === 'at') k *= 1.5;
    if (C.A.has('Protosynthesis') && C.proto === bucket) k *= 1.3;
  }
  const out = {...e, type, stab, k};
  return tr ? inTerrain(out, C, tr) : out;
}

// The move as used in your terrain tr. If you're grounded (not Flying, no Levitate): Electric, Grass and Psychic
// moves ×1.3 in their terrain, Terrain Pulse's type and double power, Expanding Force and Psyblade ×1.5, Grassy
// Glide's priority. Hadron Engine (Sp. Atk ×4/3) and Quark Drive (highest stat ×1.3) need only the terrain.
// Effects that depend on the target being grounded are per target, in extra().
function inTerrain(e, C, tr) {
  let type = e.type, stab = e.stab, k = e.k, pri = e.pri, pw = e.pw;
  const bucket = e.fl.includes('D') ? 'df' : e.fl.includes('X') ? (C.at > C.sa ? 'at' : 'sa') : e.cat === 0 ? 'at' : 'sa';
  if (C.gnd) {
    if (e.name === 'Terrain Pulse') {
      type = TERRAIN_TYPE[tr]; stab = stabOf(type, C);
      k *= 2 / (C.A.has('Technician') ? 1.5 : 1) / (e.type !== e.mvType && e.type !== 'Normal' ? 1.2 : 1);
    }
    if (TERRAIN_BOOST[tr] === type) k *= 1.3;
    if ((e.name === 'Expanding Force' && tr === 'psychic') || (e.name === 'Psyblade' && tr === 'electric')) k *= 1.5;
    if (e.name === 'Grassy Glide' && tr === 'grassy' && pri <= 0) { pri += 1; pw = 1; }
  }
  if (tr === 'electric') {
    if (C.A.has('Hadron Engine') && bucket === 'sa') k *= 4 / 3;
    if (C.A.has('Quark Drive') && C.proto === bucket) k *= 1.3;
  }
  return {...e, type, stab, k, pri, pw, terr: tr};
}

// Healing against one target in weather w, in Recover units of 0.5. A heal is worth more the closer it comes to
// what a target deals in a turn, since past that you stay in indefinitely: a share h counts as h / (1 − h),
// up to 2/3 (Recover 0.5, Morning Sun in sun 1.0, Life Dew 0.17). Then scaled by bulk (C.hb): the same share of
// HP is more hits survived on a bulky Pokémon. Strength Sap heals by the target's Attack
// (level 100 stats, average IVs) relative to your HP, plus 0.1 for the −1 Attack on a physical attacker;
// Liquid Ooze turns it into damage. Wish lands a turn late; Rest's sleep costs two turns.
const healVal = h => { const x = Math.min(h, 2 / 3); return 0.5 * x / (1 - x); };
function healOf(m, C, w, r) {
  const h = m.heal, b = wBase(w);
  let v = typeof h === 'number' ? h : h === 'sun' ? (b === 'sun' ? 2 / 3 : b ? 0.25 : 0.5) : h === 'sand' ? (b === 'sand' ? 2 / 3 : 0.5)
    : h === 'wish' ? 0.35 : h === 'rest' ? 0.2 : 0, bonus = 0;
  if (h === 'sap') {
    const at = r.m.at ?? MED_AT, sa = r.m.sa ?? MED_AT, hp = C.m ? C.m.hp : 80;
    v = (2 * at + 20) / (2 * hp + 125);
    if (!C.mold && r.abs.includes('Liquid Ooze')) return C.A.has('Magic Guard') ? 0 : -Math.min(1, v);
    if (at >= sa) bonus = 0.1;
  }
  return (healVal(C.A.has('Triage') ? v * 1.15 : v) + bonus) * C.hb;
}

// Type-level multiplier against one target: effectiveness × STAB × both sides' abilities.
function mult(e, r, C) {
  const types = r.m.t, abs = r.abs;
  let te = 1;
  for (const d of types) {
    let x = CH[d][e.type];
    if (e.fl.includes('F') && d === 'Water') x = 2;
    if (e.fl.includes('A') && d === 'Flying') x = 1;
    if (e.fl.includes('P')) x *= CH[d].Flying;
    if (d === 'Ghost' && (e.type === 'Normal' || e.type === 'Fighting') && (C.A.has('Scrappy') || C.A.has("Mind's Eye"))) x = 1;
    // Delta Stream's strong winds: nothing is super effective on the Flying type
    if (d === 'Flying' && x > 1 && abs.includes('Delta Stream')) x = 1;
    te *= x;
  }
  // The target's heavy rain / harsh sun (Mold Breaker doesn't get past weather): Fire / Water moves fail, the other ×1.5
  if (abs.includes('Primordial Sea')) { if (e.type === 'Fire') return 0; if (e.type === 'Water') te *= 1.5; }
  if (abs.includes('Desolate Land')) { if (e.type === 'Water') return 0; if (e.type === 'Fire') te *= 1.5; }
  let x = te * e.stab;
  if (C.A.has('Tinted Lens') && te > 0 && te < 1) x *= 2;
  if (e.fl.includes('o') && te >= 2) x *= 4 / 3;
  if (C.A.has('Neuroforce') && te >= 2) x *= 1.25;
  if (!C.mold && !e.fl.includes('M')) for (const ab of abs) {
    if (ab === 'Wonder Guard' && te <= 1) return 0;
    if (IMM[ab] === e.type && !(ab === 'Levitate' && e.fl.includes('A'))) return 0;
    if ((ab === 'Bulletproof' && e.fl.includes('B')) || (ab === 'Soundproof' && e.fl.includes('d')) || (ab === 'Wind Rider' && e.fl.includes('w'))) return 0;
    if (HALF[ab] && HALF[ab].includes(e.type)) x *= 0.5;
    if (ab === 'Dry Skin' && e.type === 'Fire') x *= 1.25;
    if (ab === 'Fluffy') { if (e.type === 'Fire') x *= 2; if (e.fl.includes('c')) x *= 0.5; }
    if (ab === 'Ice Scales' && e.cat === 1) x *= 0.5;
    if (ab === 'Fur Coat' && e.cat === 0) x *= 0.5;
    if (ab === 'Punk Rock' && e.fl.includes('d')) x *= 0.5;
    if (FILTER.has(ab) && te > 1) x *= 0.75;
    if (PRIO_BLOCK.has(ab) && e.pw === 1) return 0;
  }
  return x;
}

// Chance to move first, from base Speed: IVs and natures spread a stat by about ±10%, so a gap of
// ~8 base points is roughly 3:1. Targets without stats (type combos) get the median Speed.
const pFirst = (a, b) => 1 / (1 + Math.exp(-(a - b) / 8));

// Per-target value beyond type effectiveness: speed-dependent effects, draining, statuses, crit blocks.
// Kept apart from mult() so "walled" stays a statement about type matchups.
function extra(e, r, C) {
  const abs = C.mold || e.fl.includes('M') ? r.abs.filter(a => UNIGNORABLE.has(a)) : r.abs;
  let x = S.pool === 'one' && r.m.df ? defFactor(e, r.m, C) : 1;
  if (e.ng > 1 && abs.includes('No Guard')) x *= e.ng;
  if (e.crit && (abs.includes('Battle Armor') || abs.includes('Shell Armor'))) x /= e.crit;
  const pf0 = pFirst(C.sp, r.m.sp ?? MED_SP), pf = e.pri < 0 ? 0 : (e.pw || 0) + (1 - (e.pw || 0)) * pf0;
  if (e.fl.includes('J')) x *= 1 + pf;
  if (e.name === 'Payback') x *= 2 - pf;
  if (VARPOW[e.name]) x *= varPower(e, r.m, C) / e.power;
  // Multiscale / Shadow Shield halve hits at full HP: about 60% of the hits you open with; a multi-hit move
  // takes the halving on its first hit only
  if (abs.includes('Multiscale') || abs.includes('Shadow Shield')) x *= 1 - 0.3 / Math.max(1, e.hits);
  // Avalanche / Revenge move last, and double when the target attacked you, which it usually does
  if (e.fl.includes('V')) x *= 1.75;
  // Analytic: ×1.3 when you move last (priority aside, by Speed against this target)
  if (C.A.has('Analytic') && e.pri <= 0) x *= 1 + 0.3 * (e.pri < 0 ? 1 : 1 - pf);
  if (COND[e.name]) x *= condMult(e, r, C, pf);
  // Your terrain, on grounded targets (not Flying, no Levitate): Rising Voltage doubles in Electric Terrain, Misty
  // Terrain halves Dragon moves, Grassy Terrain halves Earthquake, Bulldoze and Magnitude, and Psychic Terrain
  // stops priority moves (on the share of uses that have priority)
  const gnd = !r.m.t.includes('Flying') && !r.abs.includes('Levitate');
  if (e.terr && gnd) {
    if (e.terr === 'electric' && e.name === 'Rising Voltage') x *= 2;
    if (e.terr === 'misty' && e.type === 'Dragon') x *= 0.5;
    if (e.terr === 'grassy' && GRASSY_HALF.has(e.name)) x *= 0.5;
    if (e.terr === 'psychic' && e.pri > 0) x *= 1 - e.pw;
  }
  if (S.draw !== 'on') return x;
  // Priority is worth the most against targets that would otherwise move first, and moving last
  // costs the most against ones you'd outspeed; both matter more the frailer you are.
  if (e.pw) x *= 1 + 0.3 * e.pw * (1 - pf0) * C.frail;
  if (e.pri < 0) x *= 1 - 0.3 * pf0 * C.frail;
  // Leech Seed (Sappy Seed): ⅛ of the target's HP a turn, to you. Grass is immune, Magic Guard
  // blocks it, Liquid Ooze turns the healing into damage.
  // Contact punished: Rough Skin / Iron Barbs cost 1/8 of your HP a hit (counted like recoil); Flame Body and the
  // like a 30% chance of a status, unless you're immune or already have one (an orb's)
  if (e.fl.includes('c')) {
    for (const a of abs) {
      if (CONTACT_HP.has(a) && !C.A.has('Magic Guard')) x *= Math.max(0.3, 1 - 1.2 * 0.125 * Math.min(5, e.hits === 3.1 ? (C.A.has('Skill Link') ? 5 : 3.1) : e.hits));
      const cs = CONTACT_STATUS[a];
      if (cs && !C.orb && ![...C.A].some(b => ORB_AB[b])) {
        const cost = cs.reduce((t, k) => t + (C.types.some(ty => (TYPE_SAFE[k] || []).includes(ty)) || [...C.A].some(b => (AB_SAFE[b] || []).includes(k))
          || (a === 'Effect Spore' && C.types.includes('Grass')) ? 0 : k === 'brn' && e.cat === 0 ? 0.25 : STATUS_COST[k]), 0) / cs.length;
        x *= 1 - 0.3 * cost;
      }
    }
  }
  // Stat drops on the target: blocked by Clear Body and the like (Big Pecks: Defense), and Defiant / Competitive
  // answer them with +2 Attack / Sp. Atk
  if (e.xt !== 1 && abs.some(a => DROP_BLOCK.has(a))) x /= e.xt;
  else if (e.xd !== 1 && abs.includes('Big Pecks')) x /= e.xd;
  if (e.drop && abs.some(a => DROP_PUNISH.has(a))) x *= 1 - 0.15 * e.drop;
  if (e.fl.includes('L') && !r.m.t.includes('Grass') && !abs.includes('Magic Guard'))
    x *= abs.includes('Liquid Ooze') ? (C.A.has('Magic Guard') ? 1.2 : 0.96) : 1.4;
  if (e.drain) {
    if (abs.includes('Liquid Ooze')) x *= C.A.has('Magic Guard') ? 1 : Math.max(0.1, 1 - 1.2 * e.drain);
    else x *= 1 + 0.6 * e.drain; // tuned on Thunderous Kick ≥ Drain Punch, Giga Drain > Energy Ball
  }
  for (const [kinds, c] of e.st || []) {
    let v = 0;
    for (const k of kinds) {
      if (abs.some(a => AB_SAFE[a] && AB_SAFE[a].includes(k))) continue;
      // Misty Terrain blocks every status and confusion on grounded targets, Electric Terrain blocks sleep
      if (gnd && ((e.terr === 'misty' && k !== 'flinch') || (e.terr === 'electric' && k === 'slp'))) continue;
      if (TYPE_SAFE[k] && r.m.t.some(t => TYPE_SAFE[k].includes(t)) && !(C.A.has('Corrosion') && (k === 'psn' || k === 'tox'))) continue;
      v += STATUS_VAL[k] * (k === 'flinch' ? pf : 1);
    }
    x *= 1 + c * v / kinds.length;
  }
  return x;
}

// Power of a move whose power varies, against target t (Technician counted on the result: eff gave the nominal
// power its ×1.5). Speeds and weights are level-100 stats; IVs blur speeds, so speed-based power is averaged over
// the target ±10%. Type combos have neither, and keep the nominal power.
function varPower(e, t, C) {
  const tech = p => p * (C.A.has('Technician') && p <= 60 ? 1.5 : 1) / (C.A.has('Technician') && e.power <= 60 ? 1.5 : 1);
  const spStat = b => 2 * b + 20, blur = g => (g(0.9) + g(1) + g(1.1)) / 3;
  const n = e.name, me = C.m;
  if ((n === 'Gyro Ball' || n === 'Electro Ball') && t.sp != null && me) {
    const ratio = spStat(t.sp) / spStat(C.sp);
    if (n === 'Gyro Ball') return blur(k => tech(Math.min(150, Math.floor(25 * ratio * k + 1))));
    return blur(k => { const q = ratio * k; return tech(q <= 0.25 ? 150 : q <= 1 / 3 ? 120 : q <= 0.5 ? 80 : q <= 1 ? 60 : 40); });
  }
  if ((n === 'Low Kick' || n === 'Grass Knot') && t.wt) return tech(20 * (1 + [10, 25, 50, 100, 200].filter(w => t.wt >= w).length));
  if ((n === 'Heavy Slam' || n === 'Heat Crash') && t.wt && me && me.wt) {
    const rel = t.wt / me.wt * 100;
    return tech(rel < 20.01 ? 120 : rel < 25.01 ? 100 : rel < 33.35 ? 80 : rel < 50.01 ? 60 : 40);
  }
  return tech(e.power);
}

// Moves that double (or grow) under a condition, as PokeRogue has them: the label shown, and for the status ones,
// the statuses that count. Lash Out, Stomping Tantrum, Temper Flare, Retaliate and Assurance aren't here: their
// conditions are rare or can't be planned, so they count at their listed power. So do Rollout, Ice Ball, Fury
// Cutter and Echoed Voice, which only grow if you use nothing else.
const COND = {Hex: ['130 on a statused target', NONVOL], 'Infernal Parade': ['130 on a statused target', NONVOL],
  Venoshock: ['130 on a poisoned target', ['psn', 'tox']], 'Barb Barrage': ['120 on a poisoned target', ['psn', 'tox']],
  'Smelling Salts': ['140 on a paralyzed target', ['par']], 'Wake-Up Slap': ['140 on a sleeping target', ['slp']],
  Brine: ['130 on a target under half HP'], Acrobatics: ['110 with no held items, 11 less for each'],
  'Rage Fist': ["+50 for each hit you've taken, up to 350"], 'Last Respects': ['+50 for each of your party that has fainted']};
// Hits you make on a target before this one, on average: a wild battle takes about 1.5 attacks, a trainer's Pokémon
// 1.2, a boss one per health bar
const prevHits = () => S.pool === 'one' ? 1.25 : S.pool === 'tough' ? 0.1 : 0.25;
// Value of a COND move's condition against one target (pf: your chance of moving first).
//  - Status: Comatose counts as asleep (Hex, Wake-Up Slap); otherwise the target is statused by an earlier hit of
//    this move in the fight, from its own status chance or your ability's (Toxic Chain), unless it's immune.
//    Statuses from your other moves aren't counted.
//  - Brine: the target is under half HP on about 30% of hits (half against a boss, which has several health bars),
//    as with Crush Grip's 85%.
//  - Acrobatics: counted with about four held item stacks (×1.2); most of a run's Pokémon hold more later on.
//  - Rage Fist: PokeRogue counts every hit you take until you switch out or faint, across wild battles like your
//    stat stages: about 0.7 a turn (1 against a boss, which always survives to hit back) over the attacks before
//    this one, half of C.T − 1 on average, plus this turn's if the target moves first.
//  - Last Respects: faints in your party since the last trainer battle or new biome, about a quarter on average.
function condMult(e, r, C, pf) {
  const n = e.name, kinds = COND[n][1];
  if (kinds) {
    if ((n === 'Hex' || n === 'Wake-Up Slap') && r.abs.includes('Comatose')) return 2;
    const gnd = !r.m.t.includes('Flying') && !r.abs.includes('Levitate');
    const ok = k => !(e.terr === 'misty' && gnd) && !(e.terr === 'electric' && gnd && k === 'slp')
      && !r.abs.some(a => (AB_SAFE[a] || []).includes(k))
      && !(TYPE_SAFE[k] && r.m.t.some(t => TYPE_SAFE[k].includes(t)) && !(C.A.has('Corrosion') && (k === 'psn' || k === 'tox')));
    const q = Math.min(1, (e.st || []).reduce((t, [ks, c]) => t + c * ks.filter(k => kinds.includes(k) && ok(k)).length / ks.length, 0));
    return 1 + (1 - (1 - q) ** prevHits());
  }
  if (n === 'Brine') return S.pool === 'one' ? 1.5 : 1.3;
  if (n === 'Acrobatics') return 1.2;
  if (n === 'Rage Fist') return 1 + Math.min(6, (S.pool === 'one' ? 1 : 0.7) * Math.max(0, C.T - 1) / 2 + (1 - pf));
  if (n === 'Last Respects') return 1.25;
  return 1;
}

// Against one target, the defense each move hits, relative to the target's average defense.
// Shell Side Arm takes whichever category would do more; Photon Geyser follows your higher attack
// (physical only if Attack is strictly higher, as in PokeRogue).
function defFactor(e, t, C) {
  const avg = (t.df + t.sd) / 2, P = avg / t.df, Sp = avg / t.sd;
  if (e.fl.includes('W')) return Math.max(C.at * P, C.sa * Sp) / C.top;
  if (e.fl.includes('X')) return C.at > C.sa ? P : Sp;
  return e.cat === 0 || e.fl.includes('D') || e.fl.includes('Y') ? P : Sp;
}

function rowsFor() {
  if (S.pool === 'one') {
    const m = byName.get(key(S.target)) || byName.get(key(DEF.target));
    return abilityRows([m]);
  }
  if (S.pool === 'combo') {
    const seen = new Map();
    for (const m of mons) {
      const k = [...m.t].sort().join('/');
      if (!seen.has(k)) seen.set(k, {n: m.t.join('/'), t: m.t, ex: []});
      if (m.fe) seen.get(k).ex.push(m.n);
    }
    return [...seen.values()].map(m => ({m, abs: [], w: 1}));
  }
  const pool = S.pool === 'fe' ? mons.filter(m => m.fe) : S.pool === 'tough' ? mons.filter(m => m.b) : mons;
  return abilityRows(pool);
}
function abilityRows(pool) {
  const out = [];
  for (const m of pool) {
    const abs = S.defab === 'off' ? [] : [...new Set([m.a[0], m.a[1], S.defab === 'hid' ? m.a[2] : ''].filter(Boolean))];
    const extra = S.defpas && m.p ? [m.p] : [];
    if (!abs.length) out.push({m, abs: extra, w: 1});
    else for (const a of abs) out.push({m, abs: [a, ...extra], w: 1 / abs.length});
  }
  return out;
}

function movePool(C) {
  if (S.mode === 'learn') return C.m ? C.m.l.filter(([, s]) => S.src.includes(s[0])).map(([i, s]) => mkMove(i, s)) : [];
  const cat = C.at >= C.sa ? 0 : 1;
  const g = ORDER.map(t => ({key: 'g' + t, name: t + ' move', type: t, cat, power: 80, acc: 100, hits: 1, fl: '', src: '', gen: 1}));
  for (const [k, nm] of [['a', 'Attack'], ['s', 'Sp. Atk']]) g.push({key: 'gb' + k, name: `+2 ${nm} move`, type: 'Normal', cat: 2, power: 0, acc: 100,
    hits: 0, fl: '', recoil: 0, sc: [[k, 2, 1, 100]], mch: -1, src: '', gen: 1});
  if (S.sig === 'on') for (const nm of ['Freeze-Dry', 'Thousand Arrows', 'Flying Press']) {
    const i = MOVES.findIndex(x => x[0] === nm); if (i >= 0) g.push(mkMove(i, ''));
  }
  return g;
}
// How many attacks your stat changes get before PokeRogue resets them (switching and fainting aside).
// Wild: until the next trainer battle, mystery encounter or biome, worked out by the extractor from
// the encounter rules. A trainer battle: the rest of the team, ~1.2 attacks a Pokémon, set up on the
// lead. Tough fights average 5.2 Pokémon: the rivals have 2, 3, 4, 5, 6 and 6, gym leaders 2 to 6 (4.8 on
// average), the evil team admins and bosses and the Elite Four and Champion 6. One target: a boss,
// one attack per health bar: 3 at level 100, 4 with a base stat total of 670+.
const bst = m => m.hp + m.at + m.df + m.sa + m.sd + m.sp;
function boostWindow() {
  if (S.pool === 'tough') return 6.3;
  if (S.pool === 'one') { const t = byName.get(key(S.target)) || byName.get(key(DEF.target)); return bst(t) >= 670 ? 4 : 3; }
  return D.boostWild || 4.4;
}
// Not every boost lasts the window: each attack there's a chance you faint or are forced out first, 4% plus
// 8% divided by your bulk (12% at median bulk; 8% to 20%). Expected attacks: (1 − (1 − p)^window) / p,
// so 4.4 becomes 3.5 at median bulk. Status damage from an orb adds to the fainting part as if you took
// about a quarter of your HP a turn from hits (less if bulky): +2% for a burn; Poison Heal takes off 4%.
const boostEnd = (hb, chip = 0) => 0.04 + Math.max(0, 0.08 / hb + 0.32 * chip);
const boostAttacks = (hb = 1, chip = 0) => { const p = boostEnd(hb, chip), w = boostWindow(); return (1 - (1 - p) ** w) / p; };
const boostWhy = () => S.pool === 'tough' ? 'the rest of the trainer\'s team' : S.pool === 'one' ? 'one attack per health bar' : 'the wild battles before the next trainer battle, mystery encounter or new biome';
// Share of attacks made Terastallized. PokeRogue allows one Tera every 10 waves, lasting until the next trainer
// battle or biome: against wild targets, about one boost window in each 10 waves, a third of attacks. Against
// one Pokémon you'd save it for that fight. Tough fights: Classic gives the Tera Orb for the wave-95 rival, and
// without it Tera doesn't matter, so only the 14 fights after it count: the rivals at 145 and 195 and three gym
// leaders get one each, the admin and boss at 114 and 115 share one (with the wave-120 gym when gyms fall on
// X0), as do 164 and 165 and the five Elite Four and Champion fights: 7 to 8 Teras over 14 fights, about half.
// A picked Tera type and Tera Blast's suggested types both count this way.
const teraShare = () => S.pool === 'one' ? 1 : S.pool === 'tough' ? 0.5 : 1 / 3;
const teraShareLabel = () => ({1: 'every attack', 0.5: 'half of attacks'})[teraShare()] || 'a third of attacks';
// One target, or a trainer's team: hazards stay up for most of it, and items are nearly certain
const trainerLike = () => S.pool === 'tough' || S.pool === 'one';
const catOK = m => m.cat === 2 || S.cat === 'auto' || (S.cat === 'phys' ? m.cat === 0 : m.cat === 1);

// Entry hazards. In PokeRogue they stay up on the enemy side across wild battles until a trainer
// battle or a new biome, so later targets arrive chipped and every move gains. Uptime is an estimate:
// about three-quarters of wild targets, most of a trainer's team (hazardTable).
// Spikes stack: each hit of Ceaseless Edge adds a layer, up to 3 (1/8, 1/6, 1/4 of HP on entry), and the layers
// last as long as the hazard. Used on each target before them, the targets after the first would meet about 2.1
// layers in a wild biome stretch (4.4 battles) and 2.3 in a trainer's team; it isn't always used, so they're
// counted as meeting 1.6 and 2. Stealth Rock has one layer.
const SPIKES_CHIP = [0, 1 / 8, 1 / 6, 1 / 4];
const spikesChip = L => { const i = Math.min(2, Math.floor(L)); return SPIKES_CHIP[i] + (SPIKES_CHIP[i + 1] - SPIKES_CHIP[i]) * (L - i); };
const spikesLayers = () => trainerLike() ? 2 : 1.6;
function hazardOf(mv, C) {
  if (S.draw !== 'on' || (C.A.has('Sheer Force') && mv.mch > 0)) return '';
  return mv.fl.includes('S') ? 'S' : mv.fl.includes('T') ? 'T' : '';
}
function hazardTable(R) {
  // Uptime: the share of targets that come in after the hazard is up, if you set it on the first. A trainer's team
  // of 5.2: 0.8. Wild: (N − 1) / N over the wild stretch before the next reset (N: the same 4.4 a boost gets, from
  // a random point in it, so the whole stretch is longer and this errs low): 0.77.
  const N = D.boostWild || 4.4, u = trainerLike() ? 0.8 : (N - 1) / N, sp = spikesChip(spikesLayers());
  const chip = (r, h) => {
    if (r.abs.includes('Magic Guard')) return 0;
    if (h === 'S') return Math.min(0.5, 0.125 * r.m.t.reduce((p, d) => p * CH[d].Rock, 1));
    return r.m.t.includes('Flying') || r.abs.includes('Levitate') ? 0 : sp;
  };
  const t = h => Float64Array.from(R, r => (1 / (1 - chip(r, h))) ** u);
  return {S: t('S'), T: t('T')};
}

function baseMoves(C, pool, val) {
  const byKey = new Map(pool.map(m => [m.key, m]));
  const pinned = S.pin.map(k => byKey.get(k)).filter(Boolean).map(m => eff(m, C));
  const auto = [];
  for (const t of S.stab) {
    if (S.drop.includes(t) || pinned.some(m => m.type === t && m.cat !== 2)) continue;
    let best = null, bv = -Infinity;
    const seen = [];
    // judged in and out of the ability's weather, by its share of attacks (Weather Ball in rain is a Water move)
    for (const m of pool) { if (m.cat === 2) continue; const e = eff(m, C), ew = inWeather(e, C, C.fld); if (ew.type !== t || !catOK(e)) continue; const v = C.fld && C.fldU < 1 ? C.fldU * val(ew) + (1 - C.fldU) * val(e) : val(ew); seen.push([e, v]); if (v > bv + 1e-9 || (v > bv - 1e-9 && e.k > best.k)) { best = e; bv = Math.max(v, bv); } }
    // Runners-up within 5% of its damage on their own, up to three
    const alts = seen.filter(([e, v]) => e !== best && v >= bv - Math.log2(1.05)).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([e, v]) => ({c: e, d: v - bv}));
    if (best) auto.push({...best, auto: 1, shown: inWeather(best, C, C.fld).type, alts});
  }
  return [...auto, ...pinned];
}

function compute() {
  const C = ctx(), R = rowsFor(), W = R.reduce((s, r) => s + r.w, 0);
  const pool = movePool(C), HZ = hazardTable(R);
  const hzMean = {};
  for (const h of ['S', 'T']) hzMean[h] = 2 ** (R.reduce((s, r, i) => s + r.w * Math.log2(HZ[h][i]), 0) / W);
  // Best STAB of each type: the one with the best average log hit on its own, hazards included
  const val = e => R.reduce((s, r) => s + r.w * f(mult(e, r, C) * e.k * extra(e, r, C)), 0) / W + Math.log2(hzMean[hazardOf(e, C)] || 1);
  const base = baseMoves(C, pool, val), baseKeys = new Set(base.map(m => m.key));
  // A weather ability makes weather moves pointless (or, against harsh sun / heavy rain, failing)
  // Not Terastallized: Tera Blast is tried in each Tera type it would add coverage in (keys like m123:Fire), so
  // the ranking shows its best type; adding one picks that Tera type. Left out: your own types, and types you
  // have a decent move of (at least 75% of Tera Blast's power × accuracy, with your stat and its drawbacks),
  // since Terastallizing into either boosts those moves too, and they hit that type without the Tera.
  const tbMove = pool.find(m => m.name === 'Tera Blast'), tbK = tbMove ? eff(tbMove, C).k : 0;
  const decent = new Set(pool.filter(m => m.cat !== 2 && m !== tbMove && catOK(m)).map(m => eff(m, C)).filter(e => e.k >= 0.75 * tbK).map(e => e.type));
  const teraVariants = m => !C.tera && m.name === 'Tera Blast'
    ? ORDER.filter(t => !S.stab.includes(t) && !decent.has(t)).map(t => ({...eff(m, {...C, tera: t}), key: m.key + ':' + t, name: `Tera Blast (${t})`, teraT: t, plain: eff(m, C)})) : [eff(m, C)];
  const cands = pool.filter(m => !baseKeys.has(m.key) && catOK(m) && !(C.wx && m.weather)).flatMap(teraVariants).map(e => ({...e, hz: hazardOf(e, C)}));
  const baseHz = [...new Set(base.map(m => hazardOf(m, C)).filter(Boolean))];
  const hzMul = (i, set) => { let x = 1; for (const h of set) x *= HZ[h][i]; return x; };
  // Hits are kept apart by the stat they use (Attack, Sp. Atk, Defense for Body Press, or whichever attack
  // stat is higher with boosts: Photon Geyser, Tera Blast, Shell Side Arm), so boosts multiply the right ones
  // Stored Power and Power Trip (4: physical, 5: special) also gain 20 power for each positive stage
  const skOf = m => m.fl.includes('O') ? (m.cat === 0 ? 4 : 5) : m.fl.includes('D') ? 2 : m.fl.includes('X') ? 3 : m.cat === 0 ? 0 : 1;
  const N = R.length, bm = new Float64Array(N);
  const baseAtk = base.filter(m => m.cat !== 2), baseBoost = base.filter(isBoost), baseHeal = base.filter(isHeal);
  // Weathers in play: none, the ability's, and any a weather move could set. Hits are worked out in each.
  const WS = [...new Set(['', C.fld, ...[...baseBoost, ...cands].map(m => m.weather ? m.weather + (C.tr ? '|' + C.tr : '') : '')])];
  // With a Tera type picked, attacks are worked out both Terastallized and not (C0), and mixed by teraShare()
  const teraOn = !!C.tera, C0 = {...C, tera: ''}, offOf = m => teraOn ? eff(m.raw, C0) : m;
  const baseHits = (list, walls) => {
    const out = {};
    for (const w of WS) {
      const h = out[w] = [0, 1, 2, 3, 4, 5].map(() => new Float64Array(N));
      R.forEach((r, i) => { for (const m0 of list) { const m = inWeather(m0, C, w), x = mult(m, r, C), y = x * m.k * extra(m, r, C), hh = h[skOf(m)]; if (walls && !w && x > bm[i]) bm[i] = x; if (y > hh[i]) hh[i] = y; } });
    }
    return out;
  };
  const bh = baseHits(baseAtk, true), bhOff = teraOn ? baseHits(baseAtk.map(offOf), false) : bh;
  // Per target: Unaware ignores your stages (but not your Speed); Speed is judged against this target.
  const spdCache = {}, spdAt = (st, i) => (spdCache[st] ??= Float64Array.from(R, r => C.spd(st, r)))[i];
  const unaware = R.map(r => !C.mold && r.abs.includes('Unaware'));
  const hitWith = (i, h, fx) => {
    if (fx.plain) return Math.max(h[0], h[1], h[2], h[3], h[4], h[5]);
    if (unaware[i]) return Math.max(h[0], h[1], h[2], h[3], h[4], h[5]) * spdAt(fx.st.e, i) * fx.turn * fx.hp;
    const hi = Math.max(C.at * atkV(fx.st.a), C.sa * atkV(fx.st.s)) / C.top, sp = 1 + fx.pos;
    return Math.max(h[0] * atkV(fx.st.a), h[1] * atkV(fx.st.s), h[2] * atkV(fx.st.d), h[3] * hi, h[4] * atkV(fx.st.a) * sp, h[5] * atkV(fx.st.s) * sp)
      * spdAt(fx.st.e, i) * fx.defv * fx.turn * fx.hp;
  };
  const ci = cands.map(c => {
    if (c.cat === 2) return null;
    const hits = m => { const a = {}; for (const w of WS) { const cw = inWeather(m, C, w); a[w] = Float64Array.from(R, r => mult(cw, r, C) * cw.k * extra(cw, r, C)); } return a; };
    // Hits out of Tera too: a Tera Blast variant's are Normal; with a Tera type picked, every move's
    return {a: hits(c), plain: c.plain ? hits(c.plain) : teraOn ? hits(offOf(c)) : null, variant: !!c.teraT, b: Float64Array.from(R, r => mult(c, r, C)), sk: skOf(c)};
  });
  // Healing: 1 + HEAL_C × heal on every hit, per target and weather (only Strength Sap and the sun/sand heals vary)
  const healArr = new Map();
  for (const m of [...baseHeal, ...cands.filter(isHeal)]) {
    const o = {};
    for (const w of WS) o[w] = Float64Array.from(R, r => 1 + HEAL_C * healOf(m, C, w, r));
    healArr.set(m.key, o);
  }
  // A set: its weather (the ability's, else its weather move's) and the share of attacks made in it. Ability
  // weather lasts 5 turns from switch-in; a move's leaves 4 attacks after the turn it takes.
  const prep = J => {
    const sup = J.filter(j => !ci[j]).map(j => cands[j]), atk = J.filter(j => ci[j]).map(j => ci[j]);
    const boosts = [...baseBoost, ...sup.filter(isBoost)], heals = [...baseHeal, ...sup.filter(isHeal)].map(m => healArr.get(m.key));
    const wm = C.wx ? '' : (boosts.find(m => m.weather) || {}).weather || '';
    // uA: share in your abilities' field; uM: in your weather move's. With a terrain ability as well, the move's
    // weather is counted inside the terrain's window.
    const uA = C.fld ? C.fldU : 0, uM = wm ? Math.min(1, 4 / C.T) : 0;
    const segs = !wm ? [['', 1 - uA], [C.fld, uA]] : !C.tr ? [['', 1 - uM], [wm, uM]]
      : [['', 1 - Math.max(uA, uM)], [C.fld, Math.max(0, uA - uM)], [wm + '|' + C.tr, uM]];
    let parts = segs.filter(([, p]) => p > 1e-9).map(([w, p]) => ({w, p, fx: setupFx(boosts, C, w), bh: bh[w]}));
    // Tera Blast in a Tera type counts as Terastallized on the Tera share of attacks only
    if (teraOn || atk.some(c => c.variant)) { const t = teraShare(); parts = parts.flatMap(q => [{...q, p: q.p * t}, {...q, p: q.p * (1 - t), off: true, bh: bhOff[q.w]}]).filter(q => q.p > 0); }
    const H = [...new Set([...baseHz, ...J.map(j => cands[j].hz).filter(Boolean)])];
    return {atk, heals, parts, H, u: wm ? uM : uA};
  };
  const h = [0, 0, 0, 0, 0, 0];
  const valAt = (i, P) => {
    let v = 0;
    const hz = P.H.length ? hzMul(i, P.H) : 1;
    for (const q of P.parts) {
      for (let s = 0; s < 6; s++) h[s] = q.bh[s][i];
      for (const c of P.atk) { const y = (q.off && c.plain ? c.plain : c.a)[q.w][i]; if (y > h[c.sk]) h[c.sk] = y; }
      let hm = 1;
      for (const o of P.heals) if (o[q.w][i] > hm) hm = o[q.w][i];
      v += q.p * f(hitWith(i, h, q.fx) * hm * hz);
    }
    return v;
  };
  const P0 = prep([]), fb = Float64Array.from(bm, (_, i) => valAt(i, P0));
  const score = J => {
    let g = 0, fix = 0, se = 0;
    const P = prep(J);
    for (let i = 0; i < N; i++) {
      let y = bm[i];
      for (const c of P.atk) if (c.b[i] > y) y = c.b[i];
      g += R[i].w * (valAt(i, P) - fb[i]);
      if (bm[i] < 1 && y >= 1) fix += R[i].w;
      if (bm[i] < 2 && y >= 2) se += R[i].w;
    }
    return {g: g / W, fix, se, u: P.u};
  };
  const singles = cands.map((c, j) => ({j, c, ...score([j])}));
  // one row per type (its best move), plus moves with their own type rules
  const best = new Map(), byGroup = new Map();
  for (const s of singles) {
    const key = s.c.teraT ? 'teraBlast' : s.c.cat === 2 || /[FAPSTO]/.test(s.c.fl) || (s.c.wx || '').includes('B') || s.c.name === 'Terrain Pulse' ? s.c.key : s.c.type;
    if (!best.has(key) || s.g > best.get(key).g) best.set(key, s);
    if (!byGroup.has(key)) byGroup.set(key, []);
    byGroup.get(key).push(s);
  }
  // Runners-up of the same type that add at least 80% as much (on the log score), up to three,
  // for rows that add at least 1%
  const close = new Map([...best].map(([key, b]) => [b.c.key, b.g >= Math.log2(1.01)
    ? byGroup.get(key).filter(s => s !== b && s.g >= 0.8 * b.g).sort((x, y) => y.g - x.g).slice(0, 3) : []]));
  // At most one boosting move (weather moves count) and one healing move per moveset: more would take
  // coverage attacks' slots.
  const boostLeft = !base.some(isBoost), healLeft = !base.some(isHeal);
  const top = [...best.values()].filter(s => isBoost(s.c) ? boostLeft : isHeal(s.c) ? healLeft : true).sort((a, b) => b.g - a.g || b.c.k - a.c.k);
  let k = S.k === 'auto' ? Math.max(1, 4 - base.length) : +S.k;
  k = Math.min(k, top.length);
  const combos = [];
  const rec = (start, pick, hasB, hasH) => {
    if (pick.length === k) { combos.push({ids: pick.map(t => top[t].c), ...score(pick.map(t => top[t].j))}); return; }
    for (let t = start; t < top.length; t++) {
      const b = isBoost(top[t].c), hl = isHeal(top[t].c);
      if (!(b && hasB) && !(hl && hasH)) rec(t + 1, [...pick, t], hasB || b, hasH || hl);
    }
  };
  if (k > 0) rec(0, [], !boostLeft, !healLeft);
  combos.sort((a, b) => b.g - a.g);
  const cnt = t => R.reduce((s, r, i) => s + (t(bm[i]) ? r.w : 0), 0);
  const tb = best.get('teraBlast');
  // No Tera type adds anything: show it plainly rather than as its first type
  if (tb && tb.g < 1e-9) tb.c = {...tb.c, name: 'Tera Blast'};
  return {C, R, W, base, cands, singles, top, teraBest: tb && tb.g > 0 ? {t: tb.c.teraT, g: tb.g} : null, combos: combos.slice(0, 6), k, ci, bm, pool, boostLeft, healLeft, close,
    abs: fb.reduce((t, x, i) => t + R[i].w * x, 0) / W + (combos.length ? combos[0].g : 0) + Math.log2(C.top),
    now: {wall: cnt(x => x < 1), neu: cnt(x => x >= 1 && x < 2), se: cnt(x => x >= 2)}};
}

const unit = () => S.pool === 'combo' ? 'type combos' : S.pool === 'one' ? 'target' : 'Pokémon';
function groups(R, keep) {
  const g = new Map();
  R.R.forEach((r, i) => {
    if (!keep(i)) return;
    const k = r.m.t.join('/');
    if (!g.has(k)) g.set(k, {types: r.m.t, names: new Set(), w: 0});
    const G = g.get(k); G.w += r.w;
    G.names.add(S.pool === 'combo' ? r.m.ex.slice(0, 4).join(', ') + (r.m.ex.length > 4 ? '…' : '') : r.m.n);
  });
  return [...g.values()].sort((a, b) => b.w - a.w);
}
function grpHtml(list, max) {
  if (!list.length) return '<p class="note">None.</p>';
  return list.slice(0, max).map(G => {
    const nm = [...G.names].filter(Boolean);
    const c = S.pool === 'combo' ? '' : (n(G.w) > 0 ? n(G.w) : '<1');
    return `<div class="grp"><div class="tt">${G.types.map(t => tag(t)).join('')}<span style="margin-left:4px">${c}</span></div><p>${esc(nm.slice(0, 8).join(', '))}${nm.length > 8 ? ` and ${nm.length - 8} more` : ''}</p></div>`;
  }).join('') + (list.length > max ? `<p class="note">…and ${list.length - max} more type combos.</p>` : '');
}
// Your abilities' stat stages, as counted (expected over a boost's attacks)
const abStNote = C => {
  const parts = Object.entries(C.abSt).filter(([, v]) => v >= 0.05).map(([k, v]) => `+${+v.toFixed(1)} ${STAT_NAME[k]}`);
  return parts.length ? ` · Abilities: ${parts.join(', ')} on average` : '';
};
const mvTag = m => tag(m.shown || m.type, m.name);

function renderControls(C, R) {
  $('mon').value = S.mon || '';
  $('monnote').textContent = C.m ? `${C.m.t.join(' / ')} · Atk ${C.m.at} · Sp. Atk ${C.m.sa} · Speed ${C.m.sp}${C.m.p ? ' · Passive: ' + C.m.p : ''}${C.wx ? ` · ${C.wxAb} sets ${WEATHER_NAME[C.wx]} (counted on ${Math.round(C.wxU * 100)}% of attacks)` : ''}${C.tr ? ` · ${C.trAb} sets ${TERRAIN_NAME[C.tr]} (counted on ${Math.round(C.fldU * 100)}% of attacks${C.gnd ? '' : "; you aren't grounded, so only its effects on targets and your abilities count"})` : ''}${abStNote(C)}`
    : S.mode === 'learn' ? 'Pick a Pokémon to see the moves it can learn.' : '';
  for (const el of document.querySelectorAll('#src .chip')) el.setAttribute('aria-pressed', S.src.includes(el.dataset.t));
  const abl = C.m ? [...new Set(C.m.a.filter(Boolean))] : ATK_ABILITIES;
  $('ab').innerHTML = ['<option value="">No ability</option>', ...abl.map(a => `<option>${esc(a)}</option>`)].join('');
  $('ab').value = abl.includes(S.ab) ? S.ab : '';
  $('nature').innerHTML = [`<option value="">${esc(natLabel(C.natDef))}, the default</option>`, ...Object.keys(NATURES).map(n => `<option value="${n}">${esc(natLabel(n))}</option>`)].join('');
  $('nature').value = NATURES[S.nature] ? S.nature : '';
  $('pas').checked = S.pas; $('pas').disabled = !(C.m && C.m.p);
  $('paslbl').textContent = C.m && C.m.p ? `Passive unlocked (${C.m.p})` : 'Passive unlocked';
  for (const id of ['mode', 'pool', 'cat', 'defab', 'k', 'sig', 'draw', 'lens', 'crit', 'tera', 'orb']) $(id).value = S[id];
  $('orbnote').textContent = orbNote(C);
  $('teranote').hidden = !C.tera;
  $('teranote').textContent = `Counted as Terastallized on ${teraShareLabel()}${teraShare() < 1 ? ', and not the rest of the time' : ''}: PokeRogue gives one Tera every 10 waves, and it ends at the next trainer battle or biome.`;
  // Mark the Tera type that suits Tera Blast best, while none is picked
  for (const o of $('tera').options) o.textContent = !o.value ? 'Not Terastallized' : R.teraBest && R.teraBest.t === o.value ? `${o.value} (best for Tera Blast, ${fmt(R.teraBest.g)})` : o.value;
  $('defpas').checked = S.defpas;
  $('tgtbox').hidden = S.pool !== 'one';
  const t = byName.get(key(S.target)) || byName.get(key(DEF.target));
  $('target').value = t.n;
  $('tgtnote').textContent = `${t.t.join(' / ')} · Def ${t.df} · Sp. Def ${t.sd} · Speed ${t.sp} · ${[...new Set(t.a.filter(Boolean))].join(', ')}${t.p ? ' · Passive: ' + t.p : ''}`;
  $('srcbox').hidden = S.mode !== 'learn';
  $('sigbox').hidden = S.mode !== 'any';
}

// Close runners-up of a ranking row's type: click to see one, + to add it
const altsHtml = list => !list.length ? '' : `<div class="alts"><span>Close:</span>${list.map(a => `<span class="alt"><button data-k="${esc(a.c.key)}" aria-pressed="${a.c.key === sel}">${esc(a.c.name)} ${fmt(a.g)}</button><button data-add="${esc(a.c.key)}" aria-label="Add ${esc(a.c.name)} to moveset" title="Add to moveset">+</button></span>`).join('')}</div>`;

// Physical, special or mixed: the best full moveset under each, in absolute damage (log score plus your
// attacking stat), computed after the page renders and cached until something other than these two changes.
// Mixed takes Lonely or Mild (raising the attack of the better single-category plan, lowering Defense), so
// it only wins on what its other-category moves add; it must beat that plan by 3% to be recommended.
const planList = out => [['phys', 'Adamant', 'Physical'], ['spec', 'Modest', 'Special'],
  ['auto', out.length > 1 && out[0].abs < out[1].abs ? 'Mild' : 'Lonely', 'Mixed']];
let planKey = '', planRes = null, planJob = 0;
function orbNote(C) {
  const A = C.A, blocked = (S.orb === 'brn' || S.orb === 'tox') && !C.orb;
  if (blocked) return `Your type or ability blocks the ${S.orb === 'brn' ? 'burn' : 'poison'}, so it does nothing.`;
  if (A.has('Comatose')) return A.has('Guts') ? 'No orb needed: Comatose counts as a status for Guts, so Attack is ×1.5 already. It blocks real statuses, so Facade stays at 70.'
    : `No orb: Comatose blocks statuses, so Facade stays at 70.${C.m && C.m.p === 'Guts' ? ' With its passive (Guts) unlocked, Guts is always on: Comatose counts as a status for it.' : ''}`;
  const pasHint = C.m && ORB_AB[C.m.p] && !S.pas && orbOf(C.m, new Set([...A, C.m.p])) ? ` With its passive (${C.m.p}) unlocked, Auto holds an orb.` : '';
  if (!C.orb) return (S.orb === 'none' ? 'Facade counts at 70 power.' : 'None: your ability and passive gain nothing from a status, so Facade counts at 70 power. Pick an orb to count Facade at 140.') + pasHint;
  const st = C.orb === 'brn' ? 'burned' : 'badly poisoned', fx = ['Facade at 140'];
  if (A.has('Guts')) fx.push('Attack ×1.5 (Guts)');
  if (A.has('Toxic Boost') && C.orb === 'tox') fx.push('physical moves ×1.5 (Toxic Boost)');
  if (A.has('Flare Boost') && C.orb === 'brn') fx.push('special moves ×1.5 (Flare Boost)');
  if (A.has('Marvel Scale')) fx.push('Defense ×1.5 (Marvel Scale)');
  if (C.orb === 'brn' && !A.has('Guts')) fx.push('your other physical moves halved');
  fx.push(C.chip < 0 ? 'healing 1/8 of your HP a turn (Poison Heal), so boosts last longer'
    : C.chip > 0 ? `losing ${C.orb === 'brn' ? '1/16' : 'a growing share'} of your HP a turn, so boosts last a little less` : 'no status damage (Magic Guard)');
  return `${S.orb === 'auto' ? 'Auto: ' : ''}${ORB_NAME[C.orb]}, so you're ${st}: ${fx.join(', ')}.`;
}

function plans() {
  const box = $('plan'), C = ctx();
  if (!C.m) { box.hidden = true; return; }
  box.hidden = false;
  const k = JSON.stringify({...S, cat: 0, nature: 0});
  const show = () => {
    const pure = planRes[0].abs >= planRes[1].abs ? planRes[0] : planRes[1];
    const rec = planRes[2].abs > pure.abs + Math.log2(1.03) ? planRes[2] : pure;
    const cur = planRes.findIndex(p => S.cat === p.cat && (S.nature || C.natDef) === p.nature);
    const pct = p => { const d = (2 ** (p.abs - rec.abs) - 1) * 100; return Math.abs(d) < 0.05 ? 'same set' : (d < 0 ? '−' : '+') + Math.abs(d).toFixed(Math.abs(d) < 10 ? 1 : 0) + '% damage'; };
    box.innerHTML = `<p><b>${rec.label} set (${rec.nature})</b> is the best plan${rec === pure && planRes[2].abs > pure.abs + Math.log2(1.0005) ? ': mixing adds too little to be worth it' : ''}.</p><div class="plans">${planRes.map((p, i) =>
      `<button class="btn" data-plan="${i}" aria-pressed="${i === cur}">${p.label} · ${p.nature}<small>${p === rec ? 'best' : pct(p)}</small></button>`).join('')}</div>`;
  };
  if (k === planKey && planRes) return show();
  box.innerHTML = '<p class="note">Comparing physical, special and mixed sets…</p>';
  const job = ++planJob, out = [];
  const step = i => {
    if (job !== planJob) return;
    const [cat, nature, label] = planList(out)[i], keep = [S.cat, S.nature];
    S.cat = cat; S.nature = nature;
    try { out.push({cat, label, nature, abs: compute().abs}); } finally { [S.cat, S.nature] = keep; }
    if (i < 2) setTimeout(() => step(i + 1), 0);
    else { planKey = k; planRes = out; show(); }
  };
  setTimeout(() => step(0), 0);
}

function render() {
  save();
  const R = compute(), C = R.C, W = R.W, u = unit();
  renderControls(C, R);
  // moveset
  $('moveset').innerHTML = R.base.map(m => `<span class="mv" style="--c:${COL[m.shown || m.type]};background:${COL[m.shown || m.type]}">${esc(m.name)}${m.auto ? `<small>best STAB${srcLabel(m) ? ' · ' + esc(srcLabel(m)) : ''}</small>` : ''}<button data-k="${esc(m.key)}" data-auto="${m.auto ? esc(m.type) : ''}" aria-label="Remove ${esc(m.name)}">×</button></span>`).join('')
    + (S.drop.length ? '<button class="btn" id="restore">Restore best STAB</button>' : '')
    + (R.base.length > 4 ? '<span class="note">More than 4 moves.</span>' : '')
    + (!R.base.length ? '<span class="note">No moves yet.</span>' : '');
  // Close runners-up to each best STAB: click one to use it instead
  $('stabalts').innerHTML = R.base.filter(m => m.auto && m.alts.length).map(m => `<div class="alts"><span>Close to ${esc(m.name)}:</span>${m.alts.map(a => `<span class="alt"><button data-swap="${esc(a.c.key)}" title="Use ${esc(a.c.name)} instead">${esc(a.c.name)} ${(2 ** a.d - 1) * 100 > -0.5 ? 'same' : '−' + Math.round((1 - 2 ** a.d) * 100) + '%'}</button></span>`).join('')}</div>`).join('');
  const baseKeys = new Set(R.base.map(m => m.key));
  $('addlist').innerHTML = R.pool.filter(m => !baseKeys.has(m.key)).map(m => `<option value="${esc(m.name)}">`).join('');
  const parts = [['Walled (best hit under ×1)', 'var(--red)', R.now.wall], ['Neutral', '#9a929e', R.now.neu], ['Super effective', 'var(--good)', R.now.se]];
  $('nowline').textContent = R.base.length ? `With ${R.base.map(m => m.name).join(', ')} against ${n(W)} ${u}:` : 'Add a STAB type or a move to start.';
  $('nowbar').innerHTML = parts.map(p => `<span style="width:${p[2] / W * 100}%;background:${p[1]}"></span>`).join('');
  $('nowleg').innerHTML = parts.map(p => `<span><i class="sw" style="background:${p[1]}"></i>${p[0]} <b>${n(p[2])}</b></span>`).join('');
  const max = Math.max(...R.top.map(s => s.g), 1e-9);
  if (!sel || !R.top.some(s => s.c.key === sel || R.close.get(s.c.key).some(a => a.c.key === sel))) sel = R.top[0] && R.top[0].c.key;
  $('rank').innerHTML = R.top.length ? R.top.map(s => { const m = s.c; return `<div class="row${m.key === sel ? ' on' : ''}"><button data-k="${esc(m.key)}" aria-pressed="${m.key === sel}"><span class="nm"><i class="dot" style="background:${COL[m.type]}"></i>${esc(m.name)}</span><span class="track"><i style="width:${Math.max(0, s.g / max * 100)}%;background:${COL[m.type]}"></i></span><span class="pct">${fmt(s.g)}</span><small>${esc(moveInfo(m))} · ${m.weather ? `sets ${WEATHER_NAME[m.weather]}` : isHeal(m) ? 'heals you' : m.cat === 2 ? 'boosts your hits' : `breaks ${n(s.fix)} walls`}</small></button><button class="add" data-add="${esc(m.key)}" aria-label="Add ${esc(m.name)} to moveset" title="Add to moveset">+</button>${altsHtml(R.close.get(m.key))}</div>`; }).join('')
      + (R.boostLeft && R.healLeft ? '' : `<p class="note">Your moveset already has a ${[!R.boostLeft && 'boosting', !R.healLeft && 'healing'].filter(Boolean).join(' and a ')} move, so no other is listed.</p>`)
    : `<p class="note">${S.mode === 'learn' && C.m ? 'No other damaging moves from the enabled sources.' : ''}</p>`;
  // detail
  const s = R.singles.find(x => x.c.key === sel), det = $('det');
  if (!s) det.innerHTML = '<p class="note">Nothing to add.</p>';
  else if (isHeal(s.c)) {
    const alts = R.singles.filter(x => isHeal(x.c) && x.c.key !== s.c.key).sort((a, b) => b.g - a.g).slice(0, 6);
    det.innerHTML = `<h2>${mvTag(s.c)} adds</h2><p class="note" style="margin:4px 0 0">${esc(moveInfo(s.c))}</p>
      <div class="big"><div><b class="g">${fmt(s.g)}</b>average damage</div></div>
      <p class="note">Healing counts on every hit, since staying in longer is more damage dealt: bigger heals count for more than their share (they can outpace a target's damage), and bulky Pokémon get more from each (yours: ×${+C.hb.toFixed(2)} the median)${s.c.heal === 'sap' ? ". Strength Sap heals by each target's Attack, so it's worth most against physical attackers" : ''}${s.c.heal === 'sun' || s.c.heal === 'sand' ? ', with the weather your set gives it' : ''}. A moveset takes one healing move, beside one boosting move.</p>
      ${alts.length ? `<h3>Other healing moves</h3><p class="note" style="margin:0">${alts.map(a => `${esc(a.c.name)} ${fmt(a.g)} <span>(${esc(moveInfo(a.c))})</span>`).join('<br>')}</p>` : ''}`;
  }
  else if (s.c.weather) {
    const alts = R.singles.filter(x => isBoost(x.c) && x.c.key !== s.c.key).sort((a, b) => b.g - a.g).slice(0, 6);
    det.innerHTML = `<h2>${mvTag(s.c)} adds</h2><p class="note" style="margin:4px 0 0">${esc(moveInfo(s.c))}</p>
      <div class="big"><div><b class="g">${fmt(s.g)}</b>average damage</div></div>
      <p class="note">Counted on ${Math.round(s.u * 100)}% of your attacks (4 attacks after the turn it takes, of about ${+C.T.toFixed(1)}): your moves' weather boosts, plus weather abilities and heals. It takes the boosting-move slot. A weather ability does this for free on switch-in.</p>
      ${alts.length ? `<h3>Other boosting moves</h3><p class="note" style="margin:0">${alts.map(a => `${esc(a.c.name)} ${fmt(a.g)} <span>(${esc(moveInfo(a.c))})</span>`).join('<br>')}</p>` : ''}`;
  }
  else if (s.c.cat === 2) {
    const fx = setupFx([s.c], {...C, abSt: {a: 0, s: 0, d: 0, f: 0, e: 0}}, C.fld), boosts = [['a', 'physical'], ['s', 'special'], ['d', 'Body Press']].filter(([k]) => fx.st[k]).map(([k, w]) => `×${+atkV(fx.st[k]).toFixed(2)} on ${w} hits`);
    const alts = R.singles.filter(x => isBoost(x.c) && x.c.key !== s.c.key).sort((a, b) => b.g - a.g).slice(0, 6);
    det.innerHTML = `<h2>${mvTag(s.c)} adds</h2><p class="note" style="margin:4px 0 0">${esc(moveInfo(s.c))}</p>
      <div class="big"><div><b class="g">${fmt(s.g)}</b>average damage</div></div>
      <p class="note">Counted as lasting about ${+C.T.toFixed(1)} more attacks (${boostWhy()} come to about ${+boostWindow().toFixed(1)}, cut short by a ${Math.round(boostEnd(C.hb, C.chip) * 100)}% chance each attack that you faint or are forced out first), after the turn it takes${boosts.length ? ': ' + esc(boosts.join(', ')) : ''}${fx.st.e ? ', plus moving first more often' : ''}${fx.st.d || fx.st.f ? `, plus bulk (×${+fx.defv.toFixed(2)})` : ''}. A boost helps every hit, so it beats a coverage move when there's little coverage left to gain. Targets with Unaware ignore it.</p>
      ${alts.length ? `<h3>Other boosting moves</h3><p class="note" style="margin:0">${alts.map(a => `${esc(a.c.name)} ${fmt(a.g)} <span>(${esc(moveInfo(a.c))})</span>`).join('<br>')}</p>` : ''}`;
  }
  else {
    const d = R.ci[s.j];
    const fixes = groups(R, i => R.bm[i] < 1 && d.b[i] >= 1), ses = groups(R, i => R.bm[i] >= 1 && R.bm[i] < 2 && d.b[i] >= 2);
    const alts = R.singles.filter(x => x.c.cat !== 2 && x.c.type === s.c.type && x.c.key !== s.c.key).sort((a, b) => b.g - a.g).slice(0, 6);
    det.innerHTML = `<h2>${mvTag(s.c)} adds</h2><p class="note" style="margin:4px 0 0">${esc(moveInfo(s.c))}</p>
      ${s.c.hz ? `<p class="note">Includes the ${s.c.hz === 'S' ? 'Stealth Rock' : 'Spikes'} chip on targets that come in after it, which helps all your moves: counted as up ${S.pool === 'one' ? 'most of the time' : trainerLike() ? 'for most of a trainer\'s team' : 'for about three-quarters of wild targets'}.</p>` : ''}
      <div class="big"><div><b class="g">${fmt(s.g)}</b>average damage</div><div><b>${n(s.fix)}</b>walls broken</div><div><b>${n(s.se)}</b>new super-effective</div></div>
      <h3>Walls it breaks</h3>${grpHtml(fixes, 6)}<h3>Neutral targets it now hits super effectively</h3>${grpHtml(ses, 6)}
      ${alts.length ? `<h3>Other ${esc(s.c.type)} moves</h3><p class="note" style="margin:0">${alts.map(a => `${esc(a.c.name)} ${fmt(a.g)} <span>(${esc(moveInfo(a.c))})</span>`).join('<br>')}</p>` : ''}`;
  }
  plans();
  $('setsh').textContent = R.k > 1 ? `Best ${R.k}-move additions` : 'Best single additions';
  $('sets').innerHTML = R.combos.map(c => `<div class="set"><div class="n">${fmt(c.g)} <small>damage · ${n(c.fix)} walls broken</small></div><div class="tags">${R.base.map(mvTag).join('')}${c.ids.map(mvTag).join('')}</div><div class="note">${n(R.now.wall - c.fix)} ${u} still walled · ${esc(c.ids.map(m => srcLabel(m)).filter(Boolean).join(', '))}</div></div>`).join('');
  const wl = groups(R, i => R.bm[i] < 1);
  $('wallsub').textContent = R.base.length ? `${u[0].toUpperCase() + u.slice(1)} your current moves can't hit for at least neutral damage, largest groups first. A Pokémon walled under only some of its abilities counts partly.` : '';
  $('walls').innerHTML = R.base.length ? grpHtml(wl, 12) : '';
}

function setMon(name) {
  const m = byName.get(key(name));
  if (!m || m.n === S.mon) return false;
  S.mon = m.n; S.stab = [...m.t]; S.pin = []; S.drop = []; S.ab = m.a.find(Boolean) || ''; S.nature = ''; S.tera = '';
  return true;
}

function init() {
  $('ver').textContent = D.source.commit ? `at commit ${D.source.commit} (${D.source.date})` : '';
  $('tera').innerHTML = '<option value="">Not Terastallized</option>' + ORDER.map(t => `<option value="${t}">${t}</option>`).join('');
  $('src').innerHTML = SOURCES.map(([k, l]) => `<button class="chip" data-t="${k}" style="--c:var(--red)" aria-pressed="false">${l}</button>`).join('');
  $('monlist').innerHTML = mons.map(m => `<option value="${esc(m.n)}">`).join('');
  const tog = (arr, v) => arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v];
  $('src').addEventListener('click', e => { const c = e.target.closest('.chip'); if (!c) return; S.src = tog(S.src, c.dataset.t); render(); });
  $('rank').addEventListener('click', e => {
    const a = e.target.closest('[data-add]');
    if (a) { addMove(a.dataset.add); return; }
    const r = e.target.closest('[data-k]'); if (r) { sel = r.dataset.k; render(); }
  });
  // A Tera Blast variant (m123:Fire) pins Tera Blast and picks its Tera type
  const addMove = k => { const [mk, t] = k.split(':'); if (t) S.tera = t; S.pin = [...S.pin.filter(x => x !== mk), mk]; render(); };
  $('stabalts').addEventListener('click', e => { const b = e.target.closest('[data-swap]'); if (b) { S.pin = [...S.pin, b.dataset.swap]; render(); } });
  $('moveset').addEventListener('click', e => {
    if (e.target.id === 'restore') { S.drop = []; render(); return; }
    const b = e.target.closest('[data-k]'); if (!b) return;
    if (b.dataset.auto) S.drop = [...S.drop, b.dataset.auto]; else S.pin = S.pin.filter(k => k !== b.dataset.k);
    render();
  });
  $('add').addEventListener('change', e => {
    const pool = movePool(ctx()), m = pool.find(x => key(x.name) === key(e.target.value));
    if (m) { S.pin = [...S.pin.filter(k => k !== m.key), m.key]; e.target.value = ''; render(); }
  });
  $('mon').addEventListener('change', e => { if (setMon(e.target.value)) render(); });
  $('target').addEventListener('change', e => { const t = byName.get(key(e.target.value)); if (t && t.n !== S.target) { S.target = t.n; render(); } });
  $('mode').addEventListener('change', e => { S.mode = e.target.value; S.pin = []; render(); });
  $('ab').addEventListener('change', e => { S.ab = e.target.value; render(); });
  $('nature').addEventListener('change', e => { S.nature = e.target.value; render(); });
  $('plan').addEventListener('click', e => { const b = e.target.closest('[data-plan]'); if (!b) return; const p = planRes[+b.dataset.plan]; S.cat = p.cat; S.nature = p.nature; render(); });
  $('pas').addEventListener('change', e => { S.pas = e.target.checked; render(); });
  $('defpas').addEventListener('change', e => { S.defpas = e.target.checked; render(); });
  for (const id of ['pool', 'cat', 'defab', 'k', 'sig', 'draw', 'lens', 'crit', 'tera', 'orb']) $(id).addEventListener('change', e => { S[id] = e.target.value; render(); });
  render();
}

let D;
(async () => {
  try {
    // Revalidate every load (a 304 when unchanged), so a data update shows up without waiting out the cache
    const res = await fetch('data/pokerogue.json', {cache: 'no-cache'});
    const reader = res.body.getReader(), chunks = [];
    let got = 0;
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      chunks.push(value); got += value.length;
      $('nowline').textContent = `Loading Pokémon data… ${Math.round(got / 1024)} KB`;
    }
    D = JSON.parse(await new Blob(chunks).text());
  } catch (e) {
    $('nowline').textContent = 'Could not load the Pokémon data. Try reloading the page.';
    return;
  }
  T = D.types; CH = D.chart; MOVES = D.moves; TMT = D.tmTier;
  mons = D.mons.map(m => ({...m, t: m.t.map(i => T[i]), a: m.a.map(norm), p: norm(m.p)}));
  byName = new Map(mons.map(m => [key(m.n), m]));
  const sps = mons.filter(m => m.fe).map(m => m.sp).sort((a, b) => a - b);
  MED_SP = sps[sps.length >> 1] || 80;
  const bulk = mons.filter(m => m.fe).map(m => m.hp * (m.df + m.sd)).sort((a, b) => a - b);
  MED_BULK = bulk[bulk.length >> 1] || 14000;
  const ats = mons.filter(m => m.fe).map(m => m.at).sort((a, b) => a - b);
  MED_AT = ats[ats.length >> 1] || 90;
  const tops = mons.filter(m => m.fe).map(m => Math.max(m.at, m.sa)).sort((a, b) => a - b);
  MED_TOP = tops[tops.length >> 1] || 100;
  const hbs = mons.filter(m => m.fe).map(m => bulk100(m.hp, m.df, m.sd)).sort((a, b) => a - b);
  MED_HB = hbs[hbs.length >> 1] || 1e5;
  if (!byName.has(key(S.mon || '')) && S.mode === 'learn') { setMon(DEF.mon); }
  const m0 = byName.get(key(S.mon || ''));
  if (m0) { S.stab = [...m0.t]; S.drop = S.drop.filter(t => S.stab.includes(t)); }
  try { init(); } catch (e) {
    $('nowline').textContent = 'Something went wrong starting the planner. Try reloading the page.';
    throw e;
  }
})();
}
