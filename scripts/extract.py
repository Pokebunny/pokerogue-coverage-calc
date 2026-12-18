"""Build data/pokerogue.json from a PokeRogue checkout and its English locales.

    python3 scripts/extract.py <pokerogue dir> <pokerogue-locales dir> data/pokerogue.json

Reads the TypeScript source as text (never runs it): species and forms,
abilities, passives, level-up moves, TMs (inherited from pre-evolutions, as
the game does), egg moves (from the base starter; the 4th is the rare one),
damaging moves with the flags that abilities care about, the type chart, and
the Elite Four / Champion / gym leader rosters.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT, LOCALES, OUT = (Path(a) for a in sys.argv[1:4])
SRC = ROOT / 'src'
TYPES = ['Normal', 'Fighting', 'Flying', 'Poison', 'Ground', 'Rock', 'Bug', 'Ghost', 'Steel',
         'Fire', 'Water', 'Grass', 'Electric', 'Psychic', 'Ice', 'Dragon', 'Dark', 'Fairy']
TYPE_IDX = {t.upper(): i for i, t in enumerate(TYPES)}


def camel(enum_name):
    a, *rest = enum_name.lower().split('_')
    return a + ''.join(p.capitalize() for p in rest)


def match_close(s, i):
    """Index just past the bracket that closes the one at s[i]; skips strings."""
    pairs = {'(': ')', '[': ']', '{': '}'}
    stack, q = [], None
    while i < len(s):
        c = s[i]
        if q:
            if c == '\\':
                i += 1
            elif c == q:
                q = None
        elif c in '"\'`':
            q = c
        elif c in pairs:
            stack.append(pairs[c])
        elif stack and c == stack[-1]:
            stack.pop()
            if not stack:
                return i + 1
        i += 1
    raise ValueError('unbalanced')


def block(s, key):
    """Text of the bracketed value after `key:` (or None)."""
    m = re.search(r'(?<![\w.])' + re.escape(key) + r':\s*([\[{(])', s)
    if not m:
        return None
    return s[m.start(1):match_close(s, m.start(1))]


def field(s, key):
    m = re.search(r'(?<![\w.])' + re.escape(key) + r':\s*([^,\n]+)', s)
    return m.group(1).strip() if m else None


def enum_val(v, enum):
    m = re.match(enum + r'\.(\w+)', v or '')
    return m.group(1) if m else None


names = {k: json.load(open(LOCALES / 'en' / f'{k}.json', encoding='utf8')) for k in ('move', 'ability', 'pokemon')}
form_keys = dict(re.findall(r'(\w+)\s*=\s*"([^"]*)"', (SRC / 'enums/species-form-key.ts').read_text()))


def ability_name(e):
    if not e or e == 'NONE':
        return ''
    return names['ability'].get(camel(e), {}).get('name') or e.replace('_', ' ').title()


def key_of(v):
    v = v.strip().strip('[]').strip()
    if v.startswith('SpeciesFormKey.'):
        return form_keys[v.split('.')[1]]
    return v.strip('"\'')


# ---- type chart -------------------------------------------------------------
tsrc = (SRC / 'data/type.ts').read_text()
body = tsrc[tsrc.index('function getTypeChartMultiplier'):]
body = body[:match_close(body, body.index('{'))]
chart = {d: {a: 1 for a in TYPES} for d in TYPES}
for dm in re.finditer(r'\n    case PokemonType\.(\w+):\s*\n\s*switch', body):
    inner = body[dm.end():]
    inner = inner[:match_close(inner, inner.index('{'))]
    pending = []
    for tok in re.finditer(r'case PokemonType\.(\w+):|return ([\d.]+);', inner):
        if tok.group(1):
            pending.append(tok.group(1))
        else:
            for a in pending:
                chart[TYPES[TYPE_IDX[dm.group(1)]]][TYPES[TYPE_IDX[a]]] = float(tok.group(2))
            pending = []

# ---- moves ------------------------------------------------------------------
# Power shown for moves whose power varies; the planner works out most per target (Crush Grip, Wring Out and Hard Press:
# their full-HP power × 0.85, as later hits find the target lower)
NOMINAL = {'LOW_KICK': 60, 'GRASS_KNOT': 60, 'HEAVY_SLAM': 60, 'HEAT_CRASH': 60, 'GYRO_BALL': 60,
           'ELECTRO_BALL': 60, 'RETURN': 102, 'CRUSH_GRIP': 100, 'WRING_OUT': 100, 'HARD_PRESS': 85,
           'MAGNITUDE': 70, 'PUNISHMENT': 60}
# work only under conditions a coverage slot can't count on, or change type unpredictably
SKIP = {'FAKE_OUT', 'FIRST_IMPRESSION', 'DREAM_EATER', 'BELCH', 'LAST_RESORT', 'SYNCHRONOISE', 'SPIT_UP',
        'STEEL_ROLLER', 'SNORE', 'FOCUS_PUNCH', 'HIDDEN_POWER', 'NATURAL_GIFT', 'REVELATION_DANCE',
        'FRUSTRATION', 'SHELL_TRAP', 'FOUL_PLAY', 'BEAT_UP', 'FLING', 'PRESENT', 'BIDE', 'UPPER_HAND'}
HITS = {'TWO': 2, 'THREE': 3, 'TEN': 10}
REGIONAL = {'ALOLA': 'Alolan', 'GALAR': 'Galarian', 'HISUI': 'Hisuian', 'PALDEA': 'Paldean'}
STAT_CODE = {'ATK': 'a', 'SPATK': 's', 'DEF': 'd', 'SPDEF': 'f', 'SPD': 'e'}
STATUS_CODE = {'BURN': 'brn', 'PARALYSIS': 'par', 'POISON': 'psn', 'TOXIC': 'tox', 'SLEEP': 'slp', 'FREEZE': 'frz'}
msrc = (SRC / 'data/moves/move.ts').read_text()
starts = [m.start() for m in re.finditer(r'\n    new \w+\(', msrc)] + [len(msrc)]
moves = {}
for a, b in zip(starts, starts[1:]):
    chunk = msrc[a:b]
    m = re.match(r'\n    new (AttackMove|ChargingAttackMove)\(MoveId\.(\w+),\s*PokemonType\.(\w+),\s*MoveCategory\.(\w+),'
                 r'\s*(-?\d+),\s*(-?\d+),\s*-?\d+,\s*(-?\d+),\s*(-?\d+)', chunk)
    if not m:
        continue
    kind, mid, mtype, cat, power, acc, chance, priority = m.groups()
    power, acc, chance, priority = int(power), int(acc), int(chance), int(priority)
    # OHKO moves carry a placeholder power of 250; bosses are immune and higher-level targets too
    if (mid in SKIP or mtype not in TYPE_IDX or '.unimplemented()' in chunk
            or re.search(r'\.attr\(SacrificialAttr(OnHit)?\b', chunk) or 'OneHitKOAttr' in chunk):
        continue
    fl = ''
    if power < 0:
        if mid not in NOMINAL:
            continue
        power, fl = NOMINAL[mid], 'v'
    hits = 1
    mh = re.search(r'\.attr\(MultiHitAttr(?:,\s*MultiHitType\.(\w+))?\)', chunk)
    if mh:
        hits = HITS.get(mh.group(1), 3.1) if mh.group(1) else 3.1
        fl += 'm'
    contact = cat == 'PHYSICAL'
    if '.makesContact(false)' in chunk:
        contact = False
    elif re.search(r'\.makesContact\((true)?\)', chunk):
        contact = True
    for flag, pat in (('c', contact), ('b', '.bitingMove()'), ('p', '.punchingMove()'), ('u', '.pulseMove()'),
                      ('s', '.slicingMove()'), ('d', '.soundBased()'), ('B', '.ballBombMove()'), ('w', '.windMove()'),
                      ('r', '.recklessMove()'), ('C', kind == 'ChargingAttackMove'), ('R', 'RechargeAttr'),
                      ('F', 'FreezeDryAttr'), ('A', 'NeutralDamageAgainstFlyingTypeAttr'),
                      ('P', 'FlyingTypeMultiplierAttr'), ('e', chance > 0), ('D', 'DefAtkAttr'),
                      ('X', 'CategoryAttr'), ('M', '.ignoresAbilities()'), ('I', 'MultiHitPowerIncrementAttr'),
                      ('H', '.checkAllHits()'), ('Z', 'BattlerTagType.FRENZY'), ('K', 'MissEffectAttr, crashDamageFunc'),
                      ('S', 'AddArenaTrapTagHitAttr, ArenaTagType.STEALTH_ROCK'), ('T', 'AddArenaTrapTagHitAttr, ArenaTagType.SPIKES'),
                      ('x', '.attr(HighCritAttr)'), ('q', '.attr(CritOnlyAttr)'), ('g', 'consecutiveUseRestriction'),
                      ('y', 'RemoveTypeAttr'), ('f', 'DelayedAttackAttr'), ('j', 'DoublePowerChanceAttr, 30'),
                      ('o', 'getAttackTypeEffectiveness(move.type, { source: user }) >= 2 ? 4 / 3'),
                      ('E', '.attr(HpPowerAttr'), ('G', 'failIfNoTargetHeldItemsCondition'),
                      ('U', 'failIfTargetNotAttackingCondition'), ('J', 'target.turnData.acted ? 1 : 2'),
                      ('n', '.target(MoveTarget.ALL_NEAR_ENEMIES)'), ('N', '.target(MoveTarget.ALL_NEAR_OTHERS)'),
                      ('Q', 'i => i.isTransferable).length > 0 ? 1.5'), ('L', '.attr(LeechSeedAttr)'),
                      ('V', '.attr(TurnDamagedDoublePowerAttr)'), ('Y', '.attr(DefDefAttr)'),
                      ('W', '.attr(ShellSideArmCategoryAttr)'), ('k', 'BattlerTagType.RECEIVE_DOUBLE_DAMAGE'),
                      ('O', 'PositiveStatStagePowerAttr'), ('a', acc < 0)):
        if pat is True or (isinstance(pat, str) and pat in chunk):
            fl += flag
    name = names['move'].get(camel(mid), {}).get('name') or mid.replace('_', ' ').title()
    # Drawbacks: recoil as a share of damage dealt (h: of max HP instead), and the user's own stat drops
    recoil = 0
    rc = re.search(r'\.attr\(RecoilAttr(?:,\s*(true|false))?(?:,\s*([\d.]+))?', chunk)
    if rc:
        recoil = float(rc.group(2) or 0.25)
        if rc.group(1) == 'true':
            fl += 'h'
    if '.attr(HalfSacrificialAttr)' in chunk:  # Steel Beam, Mind Blown: half your max HP
        recoil, fl = 0.5, fl + 'h'
    # Stat changes: [stats, stages, on user (1) or target (0), chance %]. Accuracy/evasion are left out.
    changes = []
    for sm in re.finditer(r'\.attr\(StatStageChangeAttr,', chunk):
        open_at = chunk.index('(', sm.start() + 1)
        args = chunk[open_at + 1:match_close(chunk, open_at) - 1]
        am = re.match(r'\s*StatStageChangeAttr,\s*\[([^\]]*)\],\s*(-?\d+)(?:,\s*(true|false))?(.*)', args, re.S)
        if not am or 'condition' in am.group(4):
            continue
        stats = ''.join(STAT_CODE[x] for x in re.findall(r'Stat\.(\w+)', am.group(1)) if x in STAT_CODE)
        ov = re.search(r'effectChanceOverride:\s*(\d+)', am.group(4))
        c = int(ov.group(1)) if ov else chance
        if stats:
            changes.append([stats, int(am.group(2)), 1 if am.group(3) == 'true' else 0, 100 if c < 0 else c])
    # Draining (share of damage healed) and secondary statuses: [[one of these], chance %]
    hh = re.search(r'\.attr\(HitHealAttr(?:,\s*([\d.]+))?\)', chunk)
    drain = float(hh.group(1) or 0.5) if hh else 0
    statuses = []
    for sm in re.finditer(r'\.attr\((StatusEffectAttr|MultiStatusEffectAttr|FlinchAttr|ConfuseAttr)\b([^)]*)\)', chunk):
        if sm.group(1) == 'FlinchAttr':
            kinds = ['flinch']
        elif sm.group(1) == 'ConfuseAttr':
            kinds = ['conf']
        else:
            kinds = [STATUS_CODE[x] for x in re.findall(r'StatusEffect\.(\w+)', sm.group(2)) if x in STATUS_CODE]
        if kinds and 'true' not in sm.group(2):
            statuses.append([kinds, 100 if chance < 0 else chance])
    # Weather tags: T rain 100% / sun 50% accuracy, O rain 100%, Z snow or hail 100%, L sun skips the charge
    # (half power in other weather), R rain skips the charge, B Weather Ball, H Hydro Steam (x1.5 in sun)
    wx = ''.join(t for t, pat in (('T', 'ThunderAccuracyAttr'), ('O', 'StormAccuracyAttr'), ('Z', 'BlizzardAccuracyAttr'),
                                  ('L', 'AntiSunlightPowerDecreaseAttr'), ('R', 'WeatherInstantChargeAttr, [WeatherType.RAIN'),
                                  ('B', 'WeatherBallTypeAttr'), ('H', 'OverrideWeatherMultiplierAttr, WeatherType.SUNNY')) if pat in chunk)
    moves[mid] = [name, TYPE_IDX[mtype], 0 if cat == 'PHYSICAL' else 1, power, 100 if acc < 0 else acc, hits, fl, recoil, changes, chance,
                  priority, drain, statuses, wx]

# Status moves the planner values: stat boosts, healing and weather. Cat 2, no power; recoil holds an HP
# cost (flag h); [13] is '', [14] the healing (share of max HP, or sun / sand / sap / rest / wish) and
# [15] the weather set. Evasion/accuracy-only moves are left out, Stuff Cheeks needs a berry, Swallow
# needs Stockpile, and Chilly Reception switches out.
WEATHER_CODE = {'SUNNY': 'sun', 'RAIN': 'rain', 'SANDSTORM': 'sand', 'HAIL': 'hail', 'SNOW': 'snow'}
for a, b in zip(starts, starts[1:]):
    chunk = msrc[a:b]
    m = re.match(r'\n    new (?:SelfStatusMove|StatusMove)\(MoveId\.(\w+),\s*PokemonType\.(\w+),\s*-?\d+,\s*-?\d+,\s*-?\d+,\s*(-?\d+)', chunk)
    if (not m or '.unimplemented()' in chunk or m.group(1) in ('STUFF_CHEEKS', 'CHILLY_RECEPTION', 'SWALLOW')
            or m.group(2) not in TYPE_IDX):
        continue
    mid, mtype, priority = m.group(1), m.group(2), int(m.group(3))
    changes, cost = [], 0
    for sm in re.finditer(r'\.attr\(StatStageChangeAttr,\s*\[([^\]]*)\],\s*(-?\d+),\s*true([^)]*)\)', chunk):
        if 'condition' in sm.group(3):
            continue
        stats = ''.join(STAT_CODE[x] for x in re.findall(r'Stat\.(\w+)', sm.group(1)) if x in STAT_CODE)
        if stats:
            changes.append([stats, int(sm.group(2)), 1, 100])
    ch = re.search(r'\.attr\(CutHpStatStageBoostAttr,\s*\[([^\]]*)\],\s*(\d+),\s*(\d+)', chunk)
    if ch:
        stats = ''.join(STAT_CODE[x] for x in re.findall(r'Stat\.(\w+)', ch.group(1)) if x in STAT_CODE)
        changes.append([stats, min(6, int(ch.group(2))), 1, 100])
        cost = round(1 / int(ch.group(3)), 3)
    if 'GrowthStatStageChangeAttr' in chunk:  # +2 in sun
        changes.append(['as', 1, 1, 100])
    heal = 0
    hm = re.search(r'\.attr\(HealAttr,\s*([\d.]+)', chunk)
    if mid == 'STRENGTH_SAP':
        heal, changes = 'sap', []
    elif 'RestAttr' in chunk:
        heal = 'rest'
    elif 'WishAttr' in chunk:
        heal = 'wish'
    elif 'sunnyHealRatioFunc' in chunk:
        heal = 'sun'
    elif 'shoreUpHealRatioFunc' in chunk:
        heal = 'sand'
    elif hm and '.healingMove()' in chunk and 'HealOnAllyAttr' not in chunk and 'MoveTarget.NEAR_ALLY' not in chunk \
            and 'MoveTarget.NEAR_OTHER' not in chunk and mid not in ('HEAL_PULSE', 'FLORAL_HEALING', 'PURIFY'):
        heal = float(hm.group(1))
    wm = re.search(r'\.attr\(WeatherChangeAttr,\s*WeatherType\.(\w+)\)', chunk)
    weather = WEATHER_CODE.get(wm.group(1), '') if wm else ''
    if not any(st > 0 for _, st, _, _ in changes) and not heal and not weather:
        continue
    name = names['move'].get(camel(mid), {}).get('name') or mid.replace('_', ' ').title()
    moves[mid] = [name, TYPE_IDX[mtype], 2, 0, 100, 0, 'h' if cost else '', cost, changes, -1, priority, 0, [], '', heal, weather]

tier_names = ['Common', 'Great', 'Ultra']
tm_tier = {k: tier_names.index(v.capitalize()) for k, v in
           re.findall(r'\[MoveId\.(\w+)\]:\s*ModifierTier\.(\w+)', (SRC / 'data/balance/tm-pool-tiers.ts').read_text())
           if v.capitalize() in tier_names}
egg_moves = {k: re.findall(r'MoveId\.(\w+)', v) for k, v in
             re.findall(r'\[SpeciesId\.(\w+)\]:\s*\[([^\]]*)\]', (SRC / 'data/balance/moves/egg-moves.ts').read_text())}

# ---- species ----------------------------------------------------------------
species = {}
for f in sorted((SRC / 'data/balance/species').glob('generation-*.ts')):
    s = f.read_text()
    heads = list(re.finditer(r'\n  \w+SpeciesData\[SpeciesId\.(\w+)\] = \{', s))
    for h, nxt in zip(heads, heads[1:] + [None]):
        chunk = s[h.end() - 1:match_close(s, h.end() - 1)]
        i = chunk.index('new PokemonSpecies(') + len('new PokemonSpecies')
        sp = chunk[i:match_close(chunk, i)]
        forms_txt = block(sp, 'forms') or ''
        top = sp.replace(forms_txt, '')
        forms = []
        for fm in re.finditer(r'new PokemonForm\(', forms_txt):
            forms.append(forms_txt[fm.end() - 1:match_close(forms_txt, fm.end() - 1)])
        rest = chunk.replace(sp, '')
        species[h.group(1)] = dict(
            top=top, forms=forms,
            starter=enum_val(field(rest, 'starter'), 'SpeciesId'),
            evos=re.findall(r'speciesId:\s*SpeciesId\.(\w+)', block(rest, 'evolutions') or ''),
            passives=field(rest, 'passives') if not (block(rest, 'passives') or '').startswith('{') else block(rest, 'passives'),
            level=block(rest, 'levelMoves') or '', form_level=block(rest, 'formLevelMoves') or '',
            tms=block(rest, 'tms') or '', form_tms=block(rest, 'formTms') or '')

prevo = {}
for sid, d in species.items():
    for e in d['evos']:
        prevo.setdefault(e, sid)


def form_map(txt):
    """{formKey: inner text} of a formLevelMoves/formTms object."""
    out = {}
    for m in re.finditer(r'(\[[^\]]+\]|"[^"]*"|\'[^\']*\'|[\w-]+)\s*:\s*\[', txt):
        out[key_of(m.group(1))] = txt[m.end() - 1:match_close(txt, m.end() - 1)]
    return out


def tms_of(sid, fk):
    d = species[sid]
    tms = re.findall(r'MoveId\.(\w+)', d['tms']) + re.findall(r'MoveId\.(\w+)', form_map(d['form_tms']).get(fk, ''))
    if sid in prevo:
        tms += tms_of(prevo[sid], fk)
    return tms


def level_of(sid, fk):
    d = species[sid]
    txt = d['level'] + form_map(d['form_level']).get(fk, '')
    return [(m.group(2), {'EVOLVE_MOVE': 'Evo', 'RELEARN_MOVE': 'Relearn'}.get(m.group(1), m.group(1)))
            for m in re.finditer(r'\[\s*(\w+),\s*MoveId\.(\w+)\s*\]', txt)]


def root_of(sid):
    while sid in prevo:
        sid = prevo[sid]
    return sid


def form_attrs(txt):
    return dict(
        types=[TYPE_IDX[t] for t in (enum_val(field(txt, 'type1'), 'PokemonType'),
                                     enum_val(field(txt, 'type2'), 'PokemonType')) if t in TYPE_IDX],
        abilities=[ability_name(enum_val(field(txt, k), 'AbilityId')) for k in ('ability1', 'ability2', 'abilityHidden')],
        atk=int(field(txt, 'baseAtk')), spa=int(field(txt, 'baseSpatk')), df=int(field(txt, 'baseDef')),
        spd=int(field(txt, 'baseSpd')), hp=int(field(txt, 'baseHp')), sdf=int(field(txt, 'baseSpdef')),
        wt=float(field(txt, 'weight') or 0))


SRC_ORDER = {'L': 0, 'T': 1, 'E': 2, 'R': 3}
move_ids = [m for m in moves]
move_index = {m: i for i, m in enumerate(move_ids)}
mons, seen = [], set()
for sid, d in species.items():
    base = form_attrs(d['top'])
    sname = names['pokemon'].get(camel(sid)) or sid.replace('_', ' ').title()
    region = sid.split('_')[0]
    if region in REGIONAL and '_' in sid:
        sname = f'{REGIONAL[region]} {sname}'
    variants = [('', None, base)]
    if d['forms']:
        variants = []
        for i, ftxt in enumerate(d['forms']):
            fk = key_of(field(ftxt, 'formKey') or '""')
            if fk.startswith('gigantamax'):
                continue
            fname = (field(ftxt, 'formName') or '').strip('"\'')
            variants.append((fk, (i, fname), form_attrs(ftxt)))
    eggs = egg_moves.get(d['starter'] or root_of(sid), [])
    for fk, fi, attrs in variants:
        passive = d['passives'] or ''
        if passive.startswith('{'):
            pm = dict(re.findall(r'(\d+):\s*AbilityId\.(\w+)', passive))
            passive = pm.get(str(fi[0] if fi else 0), pm.get('0', ''))
        else:
            passive = enum_val(passive, 'AbilityId') or ''
        passive = ability_name(passive)
        sig = (sid, tuple(attrs['types']), tuple(attrs['abilities']), passive, attrs['atk'], attrs['spa'], attrs['df'], attrs['spd'], attrs['hp'], attrs['sdf'])
        if sig in seen:
            continue
        seen.add(sig)
        learn = {}

        def add(mid, src, lv=None):
            if mid not in move_index:
                return
            cur = learn.get(mid)
            if cur is None or SRC_ORDER[src] < SRC_ORDER[cur[0]]:
                learn[mid] = (src, lv)

        for mid, lv in level_of(sid, fk):
            add(mid, 'L', lv)
        for mid in tms_of(sid, fk):
            add(mid, 'T')
        for i, mid in enumerate(eggs):
            add(mid, 'R' if i == 3 else 'E')
        fname = fi[1] if fi else ''
        label = sname if not fname or fk == '' or fname.lower() == 'normal' else f'{sname} ({fname})'
        mons.append(dict(
            n=label, id=sid, t=attrs['types'], a=attrs['abilities'], p=passive, at=attrs['atk'], sa=attrs['spa'], df=attrs['df'], sp=attrs['spd'], hp=attrs['hp'], sd=attrs['sdf'],
            wt=attrs['wt'] or base['wt'], fe=0 if d['evos'] else 1,
            l=[[move_index[m], s + (str(lv) if lv else '')] for m, (s, lv) in sorted(learn.items(), key=lambda x: move_index[x[0]])]))

# Regional forms share their English name with the original; label any leftover clash by its id.
clash = {}
for m in mons:
    clash.setdefault(m['n'], []).append(m)
for group in clash.values():
    if len(group) > 1 and len({m['id'] for m in group}) > 1:
        for m in group[1:]:
            m['n'] += f" ({m['id'].replace('_', ' ').title()})"

# ---- bosses -------------------------------------------------------------------
tc = (SRC / 'data/trainers/trainer-config.ts').read_text()
heads = list(re.finditer(r'\n  \[TrainerType\.(\w+)\]: new TrainerConfig', tc)) + [None]
e4 = set()
for h, nxt in zip(heads, heads[1:]):
    if h is None:
        break
    sec = tc[h.start():nxt.start() if nxt else len(tc)]
    if 'initForEliteFour' in sec or 'initForChampion' in sec:
        for grp in re.findall(r'getRandomPartyMemberFunc\(\s*\[([^\]]*)\]', sec):
            e4.update(re.findall(r'SpeciesId\.(\w+)', grp))
sig = (SRC / 'data/balance/signature-species.ts').read_text()
gym = set(re.findall(r'SpeciesId\.(\w+)', sig))
# Rivals and evil team admins and bosses: every species they can field, evolved like the gym teams
rival = set(re.findall(r'SpeciesId\.(\w+)', (SRC / 'data/trainers/rival-party-config.ts').read_text()))
evil = set(re.findall(r'SpeciesId\.(\w+)', (SRC / 'data/trainers/evil-admin-trainer-pools.ts').read_text()))
for h, nxt in zip(heads, heads[1:]):
    if h is None:
        break
    sec = tc[h.start():nxt.start() if nxt else len(tc)]
    if 'initForEvilTeamAdmin' in sec or 'initForEvilTeamLeader' in sec:
        evil.update(re.findall(r'SpeciesId\.(\w+)', sec))


def finals(sid, depth=0):
    evos = species.get(sid, {}).get('evos') or []
    if not evos or depth > 4:
        return {sid}
    return set().union(*(finals(e, depth + 1) for e in evos))


gym, rival, evil = (set().union(*(finals(s) for s in g)) if g else set() for g in (gym, rival, evil))
for m in mons:
    m['b'] = ((1 if m['id'] in e4 or m['id'] == 'ETERNATUS' else 0) | (2 if m['id'] in gym and m['fe'] else 0)
              | (4 if m['id'] in rival and m['fe'] else 0) | (8 if m['id'] in evil and m['fe'] else 0))

# ---- how long a stat boost lasts in wild battles ------------------------------
def boost_wild():
    """Expected attacks a boost gets after setting up in a wild battle, before PokeRogue resets it
    (a trainer battle, a mystery encounter or a new biome; switching and fainting are left out).
    Averaged over biomes and over the wave of the biome you set up on."""
    chances = [int(c) for f in sorted((SRC / 'data/balance/biomes').glob('*.ts'))
               for c in re.findall(r'trainerChance:\s*(\d+)', f.read_text())]
    const = (SRC / 'constants.ts').read_text()
    num = lambda k: int(re.search(k + r'\s*=\s*(\d+)', const).group(1))
    base, step, top = num('BASE_MYSTERY_ENCOUNTER_SPAWN_WEIGHT'), num('WEIGHT_INCREMENT_ON_SPAWN_MISS'), num('MYSTERY_ENCOUNTER_SPAWN_MAX_WEIGHT')
    gap, alive = 0.0, 1.0  # mystery encounters: the chance rises after each miss; long-run gap in waves
    for k in range(1, 1000):
        h = min(1.0, (base + step * (k - 1)) / top)
        gap += k * alive * h
        alive *= 1 - h
    dbl = int(re.search(r'doubleChance = new NumberHolder\(newWaveIndex % 10 === 0 \? \d+ : (\d+)\)',
                        (SRC / 'battle-scene.ts').read_text()).group(1))
    wild, boss = 1 + 1 / dbl, 2.5  # a second attack in double battles; X0 bosses have 2-3 health bars
    vals = []
    for c in chances:
        q = 1 / c if c else 0
        for s in range(1, 10):  # set up on wave X1..X9
            tot, alive = wild, 1.0
            for w in range(s + 1, 10):
                alive *= (1 - q) * (1 - 1 / gap)
                tot += alive * wild
            vals.append(tot + alive * (2 / 3) * boss)  # every third X0 is a gym battle instead of a boss
    return round(sum(vals) / len(vals), 2)


OUT.parent.mkdir(parents=True, exist_ok=True)
rev = subprocess.run(['git', '-C', str(ROOT), 'log', '-1', '--format=%h %cs'], capture_output=True, text=True).stdout.split()
data = dict(source=dict(commit=rev[0], date=rev[1]) if len(rev) == 2 else {}, types=TYPES, chart=chart, moves=[moves[m] for m in move_ids], tmTier={move_index[k]: v for k, v in tm_tier.items() if k in move_index},
            boostWild=boost_wild(), mons=mons)
OUT.write_text(json.dumps(data, separators=(',', ':'), ensure_ascii=False))
print(f'{len(moves)} moves, {len(mons)} Pokémon/forms ({sum(m["fe"] for m in mons)} fully evolved), '
      f'{sum(1 for m in mons if m["b"] & 1)} E4/champion, {sum(1 for m in mons if m["b"] & 2)} gym, '
      f'{sum(1 for m in mons if m["b"] & 4)} rival, {sum(1 for m in mons if m["b"] & 8)} evil team, '
      f'{sum(1 for m in mons if m["b"])} in all, {OUT.stat().st_size} bytes')
