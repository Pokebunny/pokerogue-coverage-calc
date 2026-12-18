# How the planner scores moves

The planner puts your Pokémon's best STAB moves in the moveset, then scores
every other move it can learn on how much it adds. This page covers each part
of that score. The numbers were tuned by feel against matchups players know,
so treat them as reasonable defaults, not measurements.

## The score

1. Each move gets a **damage estimate** against each target (below).
2. Against each target, your moveset uses its **hardest-hitting move**.
3. The score is the **average of log₂ of that hit** over all targets.
   Immunities are floored at ⅛ of a neutral 80-power hit.
4. A move's value is how much it raises that score, shown as extra damage
   (+10% means your moveset does about 10% more on average).

The log scale means every doubling of your best hit on a target counts the
same: turning a resisted hit neutral is worth as much as turning a neutral hit
super effective, and turning a resisted hit super effective (two doublings)
is worth the most. That is what makes coverage count most against the Pokémon
that resist your STAB. For example, with Arcanine's Fire STAB against
Vaporeon, a neutral 80-power coverage move adds +33% (60 → 80) and a
super-effective one +167% (60 → 160); against Snorlax, which takes Fire
neutrally, a super-effective one adds +33% (120 → 160).

A target with several possible abilities is split evenly between them.
"Walled" means your best hit is under ×1 after STAB and abilities, whatever
its power.

## Targets

| Setting | What is scored |
|---|---|
| Fully evolved Pokémon (default) | Every fully evolved Pokémon |
| All Pokémon | Every Pokémon and form |
| Tough fights | Every Pokémon the rivals, evil team admins and bosses, gym leaders, and Elite Four and Champion can field, evolved |
| Type combos | Each type combination once |
| One Pokémon | A single target, using its real Defense and Sp. Def |

## The damage estimate

    power × accuracy × hits × your attacking stat × STAB × type effectiveness

- **Attacking stat** is relative to your better one, after your nature and
  abilities like Huge Power.
- **STAB** is ×1.5, or ×2 with Adaptability. Your STAB types are your
  Pokémon's own; a Tera type adds to them (below). Protean and Libero make
  every move STAB (×2 with Adaptability too), except while Terastallized.
- **Abilities on both sides** count: Levitate, Flash Fire, Thick Fat, Filter,
  Fluffy, Wonder Guard, Bulletproof and so on on the target; Technician,
  Pixilate and the other -ate abilities (Dragonize too), Normalize, Tough Claws,
  Sheer Force, Tinted Lens, Scrappy, Mold Breaker, Fire Mane, Dark and Fairy
  Aura (×1.33 to their type), Sword and Beads of Ruin (×1.33 to physical or
  special hits, as the target's Defense or Sp. Def drops), Neuroforce (×1.25
  on super-effective hits), Parental Bond (×1.25: a second hit at a quarter
  power, on single-hit moves that don't charge), Analytic (×1.3 by your chance
  of moving last against each target), Blaze, Torrent, Overgrow and Swarm
  (×1.075 to their type: ×1.5 on the 15% or so of attacks made at a third of
  your HP or less) and so on on yours. Your passive can be added.
- **The target's weather**: against Primal Kyogre's heavy rain your Fire moves
  fail and Water ones get ×1.5, against Primal Groudon's harsh sun the
  reverse, and Mega Rayquaza's strong winds leave nothing super effective on
  its Flying type. Mold Breaker doesn't get past weather.
- **Multiscale and Shadow Shield** halve hits at full HP, counted on about 60%
  of the hits you open with (×0.7). A multi-hit move takes the halving on its
  first hit only (×0.9 for 2–5 hits).

### Accuracy

A miss wastes the turn and hands the target a free hit, so accuracy counts
more than its share of damage: a move keeps **accuracy^1.5** of its power.

| Move | Accuracy | Counts as |
|---|---|---|
| Fire Blast | 85% | 78% |
| Focus Blast | 70% | 59% |

- Moves that roll accuracy on every hit (Triple Axel) count their expected hits.
- Each Wide Lens adds 5 points to the move's accuracy, before anything
  multiplies it. Only the final chance is capped at 100, so with Hustle a
  100% move and 3 lenses hits 115 × 0.8 = 92% of the time.
- Compound Eyes multiplies accuracy by 1.3, Victory Star by 1.1, Hustle
  (physical moves) by 0.8.
- No Guard on either side makes every move hit, and moves that never miss
  (Aerial Ace, Swift, Aura Sphere…) skip all of these.

### Critical hits

Counted at their expected value. A crit does ×1.5 (×2.25 with Sniper).

| Crit stage | 0 | 1 | 2 | 3+ |
|---|---|---|---|---|
| Chance | 1/24 | 1/8 | 1/2 | always |

High-crit moves (Psycho Cut) start a stage up, and Super Luck and the
crit-boost setting add stages. Moves like Wicked Blow always crit. Battle Armor
and Shell Armor block them.

### Turn costs and conditions

| Move | Factor | Why |
|---|---|---|
| Charging, recharging, Burn Up, Double Shock | ×0.5 | A turn lost, or the type used up |
| Gigaton Hammer, Blood Moon | ×0.75 | Can't be used twice in a row |
| Glaive Rush | ×0.85 at median bulk (×0.78 to ×0.93) | You take double damage until your next turn |
| Future Sight, Doom Desire | ×0.6 | Land two turns later |
| Eruption, Water Spout, Dragon Energy | ×0.85 | Full power only at full HP |
| Sucker Punch, Thunderclap | ×0.9 | Fail if the target isn't attacking |
| Poltergeist | ×0.95 | Fails if the target holds no item |

One-hit-KO moves are left out: bosses and higher-level targets are immune.

### Moves with their own rules

| Move | Counted as |
|---|---|
| Knock Off | ×1.4 (×1.5 against trainers), as most targets hold an item |
| Fickle Beam | Its 30% chance of double power |
| Collision Course, Electro Drift | ×1.33 on super-effective hits |
| Psyshock, Psystrike, Secret Sword | ×1.05 across a pool; against one target, its real Defense |
| Photon Geyser, Tera Blast, Shell Side Arm | Whichever attack stat is higher after boosts (a tie goes special) |
| Avalanche, Revenge | Doubled three times in four (the target usually hits first) |
| Bolt Beak, Fishious Rend | Doubled by your chance of moving first |
| Moves hitting both foes | ×1.05 (×0.95 if they also hit your partner) |
| Judgment, Multi-Attack | The type of Arceus's or Silvally's form (Normal for anyone else) |
| Ivy Cudgel, Raging Bull | The mask's or breed's type on Ogerpon and Paldean Tauros |
| Steel Beam, Mind Blown | Cost half your max HP, counted like recoil (free with Magic Guard) |
| Stored Power, Power Trip | 20 power, plus 20 for each positive stage your set's boosting move and abilities give (Calm Mind: 60, Quiver Dance: 80), on the boosted attacks |
| Payback | Doubled by the target's chance of moving first |
| Gyro Ball | 25 × the target's Speed ÷ yours, up to 150, against each target |
| Electro Ball | 40 to 150 by how much faster you are than each target |
| Low Kick, Grass Knot | 20 to 120 by each target's weight |
| Heavy Slam, Heat Crash | 40 to 120 by how many times heavier you are than each target |
| Crush Grip, Wring Out, Hard Press | 85% of their full-HP power (102, 102, 85), as later hits find the target lower |

Speeds for Gyro Ball and Electro Ball are level-100 stats with your nature,
averaged over the target ±10% for IVs; Type combos have no Speed or weight,
so those moves keep 60 power there.

### Moves that double under a condition

| Move | Condition in PokeRogue | Counted as |
|---|---|---|
| Hex, Infernal Parade | Target has a status (Hex: or Comatose) | Doubled by the chance an earlier hit of the move statused the target (below) |
| Venoshock, Barb Barrage | Target is poisoned | The same, for poison |
| Smelling Salts, Wake-Up Slap | Target is paralyzed / asleep (Wake-Up Slap: or Comatose) | The same |
| Brine | Target under half HP | ×1.3 (×1.5 against one Pokémon, a boss with several health bars) |
| Acrobatics | 110 power, less 11 for each held item stack you have | ×1.2 (about four stacks; later in a run, more) |
| Rage Fist | +50 power for each hit you've taken since you were sent out, up to 350 | Hits build up like your stat stages, across wild battles: about 0.7 a turn (1 against a boss) over the attacks before, plus this turn's if the target moves first. About 120 power on a mid-speed Pokémon against wild targets |
| Last Respects | +50 power for each of your party that fainted since the last trainer battle or new biome | ×1.25 |

The status is counted only from the move's own effect chance and your ability
(Toxic Chain, Poison Touch), on the hits you make on the same target before it:
about 0.25 against wild Pokémon, 0.1 against a trainer's, and 1.25 against a
boss. Immune targets (by type, ability or your Misty Terrain) don't count.
Statuses from your other moves aren't counted, so Hex is rated low without a
status move beside it.

Left at their listed power, as their conditions are rare or can't be planned:
Lash Out, Stomping Tantrum, Temper Flare, Retaliate and Assurance. Rollout, Ice
Ball, Fury Cutter and Echoed Voice are counted at their first use, since they
only grow if you use nothing else. Bitter Malice has no power boost in
PokeRogue.

## Tera

Pick a Tera type under More options. PokeRogue gives one Tera every 10 waves,
and it ends at the next trainer battle or new biome, so attacks are scored
both Terastallized and not, mixed by the share of attacks a Tera covers:

| Targets | Counted as Terastallized on |
|---|---|
| Wild | a third of attacks (about one boost window in each 10 waves) |
| Tough fights | half (below) |
| One Pokémon | every attack (you'd save it for that fight) |

Tough fights are the rivals (waves 8, 25, 55, 95, 145, 195), the evil team
admins and bosses (66, 114, 115, 164, 165), six gym leaders, and the Elite Four
and Champion (182 to 190). In Classic the Tera Orb is the reward for the
wave-95 rival, and before you have it Tera doesn't matter, so only the 14
fights after it count. The rivals and three gym leaders get a Tera each, the
admin and boss at 114 and 115 share one (with the wave-120 gym, when gyms fall
on X0 waves), as do 164 and 165, and the five Elite Four and Champion fights
share one. That makes 7 or 8 Teras over 14 fights, about half.

While Terastallized:

| Tera type | STAB on it |
|---|---|
| One of your types | ×2 (×2.25 with Adaptability, the cap) |
| A new type | ×1.5 (Adaptability doesn't apply to it); your own types keep theirs |

- Tera Blast becomes your Tera type, physical or special by your higher attack.
  Out of Tera it stays Normal. It's counted without the Tera STAB, picked type
  or not: that STAB comes with whichever Tera type you give a Pokémon, so it
  isn't what Tera Blast's type adds.
- Your Tera-type moves under 60 power are raised to 60 (single-hit moves
  without priority).
- **With no Tera type picked**, Tera Blast is tried in each type where it adds
  coverage you don't otherwise have, and listed as its best one ("Tera Blast
  (Ice)"). The Tera type dropdown marks that type, and adding it picks the
  type, which scores Tera Blast the same. Left out are your own types and any type you have
  a decent move of (at least 75% of Tera Blast's power × accuracy, with your
  attacking stat and the move's drawbacks, STAB aside). Terastallizing into
  those boosts your moves of that type too, and those moves hit it without the
  Tera, so Tera Rock with Rock Slide beats Tera Blast (Rock).
- Only offense is counted: the type change to your defenses isn't. Stellar
  isn't offered.

## Speed and priority

Your chance of moving first is judged against each target from base Speed.
IVs and natures blur it, so a gap of about 8 points is 3:1.

- **Priority moves** are worth up to ×1.3 against targets that would otherwise
  outspeed you, so less on fast Pokémon.
- **Negative priority** costs up to ×0.7 against targets you'd otherwise
  outspeed.
- Both scale with how frail you are (base HP × (Def + Sp. Def) against the
  median, from half to one and a half times), so moving last suits slow,
  bulky Pokémon.
- Triage and Gale Wings (at full HP) give priority; Queenly Majesty, Dazzling
  and Armor Tail block it.
- Quick Draw lets you move first 30% of the time with moves of no priority,
  priced like priority used 30% of the time.

## Side effects

| Effect | Value |
|---|---|
| Recoil | Costs 1.2× its share of the damage (Brave Bird ×0.6, Head Smash ×0.4); not with Rock Head or Magic Guard |
| Lock-in then confusion | ×0.6 (×0.8 with Own Tempo) |
| Crash on a miss | ×0.85 |
| Contact with Rough Skin or Iron Barbs | Costs 1/8 of your HP a hit, counted like recoil (×0.85; multi-hit moves pay on each hit). Not with Magic Guard |
| Contact with Flame Body, Static, Poison Point, Effect Spore | A 30% chance of a status: burn costs physical moves 25%, others 6%; paralysis 12%, poison 6%, sleep 15%. Not if you're immune, already statused by an orb, or gain from it (Guts and the like) |
| Draining | +0.6 × the share healed (Drain Punch, Giga Drain ×1.3, Draining Kiss ×1.45); costs like recoil against Liquid Ooze |
| Sappy Seed's Leech Seed | ×1.4 (not on Grass types or Magic Guard) |
| Stealth Rock, Spikes (Stone Axe, Ceaseless Edge) | The chip helps every move against later targets: up for about three-quarters of wild targets (if you set it on the first one, the rest of the wild stretch before the next trainer battle, mystery encounter or new biome) or most of a trainer's team. Hazards last until a trainer battle or new biome, and each Ceaseless Edge hit adds a layer of Spikes, up to 3 (1/8, 1/6, 1/4 of HP), so targets are counted as meeting 1.6 layers in the wild and 2 in a trainer's team. Stealth Rock has one layer |

Long Reach makes your moves non-contact, which avoids the contact costs (and
Fluffy's halving, and Tough Claws' boost).

**Secondary effects** are small boosts, weighted by their chance, and skipped on
targets immune by type or ability:

| Status | Worth (share of a hit) |
|---|---|
| Sleep, freeze | 0.3 |
| Burn, paralysis, bad poison | 0.2 |
| Poison, confusion | 0.12 |
| Flinch | 0.25 × your chance of moving first |

Toxic Chain adds a 30% chance of bad poison to every hit, Poison Touch 30%
poison to contact moves, and Stench 10% flinch to moves that don't flinch
already. Serene Grace doubles a move's own chances, and Sheer Force removes
them, which in PokeRogue includes effects listed at 100% (Torch Song's boost,
the hazards). Neither touches these abilities' chances.

Recoil, lock-in, crashes, stat changes, hazards, draining, statuses, priority
and double-battle targeting can be switched off under More options. Crits,
turn costs and conditions always count.

## Stat changes

Valued the same way for attacks and for boosting moves.

| Stat | Value |
|---|---|
| The stat you attack with | +1 ×1.36, +2 ×1.61, +3 ×1.84, +6 ×2.4, −2 ×0.59 (each stage past +1 counts a little less) |
| Defense, Sp. Def | +1 ×1.11, +2 ×1.19, −1 ×0.9 |
| Speed | What it does to your chance of moving first, priced like priority |

Contrary flips your own changes and Simple doubles them. Clear Body, White
Smoke, Full Metal Body and Mirror Armor on the target block your drops to it
(Big Pecks only Defense drops), and Defiant and Competitive answer them with
+2 Attack or Sp. Atk: ×(1 − 0.15 × the chance of a drop).

### Boosts from abilities

Some abilities raise your stats for free. Since stat changes carry across
wild battles (below), these build up, and are counted at their average over
the attacks a boost gets (T, below):

| Ability | Stages |
|---|---|
| Moxie, Chilling Neigh, As One (Ice Rider) | +1 Attack per KO |
| Grim Neigh, Soul-Heart, As One (Shadow Rider) | +1 Sp. Atk per KO (Soul-Heart: any Pokémon fainting) |
| Beast Boost | +1 to your highest stat per KO |
| Speed Boost | +1 Speed each turn after the one you're sent in |
| Intrepid Sword, Dauntless Shield | +1 Attack / Defense whenever you're sent out, which is when stages reset |
| Download | +1 Attack against targets with lower Defense than Sp. Def, else +1 Sp. Atk: split by the pool's share |

The k-th attack in a window has had k − 1 turns, and for a median attacker KOs
come about one per 1.5 attacks against wild Pokémon, one per 1.2 in a trainer
fight, and never against a single boss (it has several health bars). Harder
hitters KO more often: the rate is scaled by (your better attacking stat ÷ the
median fully evolved Pokémon's, both with a +10% nature)², up to 0.95 an
attack. A KO ability averages (KO rate) × (T − 1) / 2 stages: about +0.8 wild
and +1.5 in tough fights at the median, +1.1 and +1.6 on Naganadel. The
counted stages are shown beside your Pokémon. A boosting move adds to them,
and gains less from the start it gets (each stage past +1 counts less).

### How long a boost lasts

In PokeRogue your stat changes last until you switch, faint, or reach a
trainer battle, mystery encounter or new biome, so they carry across wild
battles. The window comes from PokeRogue's encounter rules:

| Targets | Window | Expected, at median bulk |
|---|---|---|
| Wild | about 4.4 attacks (the wild waves left in the biome, cut short by trainers and mystery encounters) | about 3.5 |
| Tough fights | about 6.3 (the rest of the team: 5.2 Pokémon on average) | about 4.6 |
| One Pokémon | 3 or 4 (one attack per boss health bar) | 2.7 or 3.3 |

Not every boost lasts the window: each attack there's a chance you faint or
are forced out first, 4% plus 8% divided by your bulk (12% at median bulk, 8%
on the bulkiest, 20% on the frailest). Bulk here is level-100 HP × average
defense against the median, from half to double. Status damage from an orb
(below) adds to the fainting part: +2% for a burn, more for bad poison, and
Poison Heal takes 4% off.

An attack's own stat change counts on the share of your hits it lasts for
(Torch Song ×1.3, Draco Meteor ×0.67, Close Combat ×0.85). A change to the
target lasts only that fight, so it counts about half (Lumina Crash ×1.35).

## Boosting moves

A boosting move multiplies every hit that uses the boosted stat, for the
attacks above, after the turn it takes (Swords Dance is about ×1.4 on physical
hits). So it beats a coverage move when there's little coverage left to gain.

- A boost to a stat none of your moves use adds nothing (Growth's Sp. Atk on a
  physical attacker).
- HP costs (Belly Drum, Fillet Away, Clangorous Soul) count like recoil.
- Targets with Unaware ignore your boosts.
- **A moveset gets one boosting move**, and weather moves count as one.

## Healing moves

Staying in longer is more damage dealt, so a healing move multiplies every hit
by **1 + 0.2 × its value**. **A moveset gets one healing move**, beside its
boosting move.

- **Bigger heals count for more than their share**: a heal of share *h* of your
  HP is worth *h* / (1 − *h*) of a Recover, up to two-thirds, because a heal that
  outpaces a target's damage keeps you in indefinitely.
- **Bulky Pokémon get more from each heal**: the value is scaled by bulk (half to
  double), since the same share of HP is more hits survived.

| Move | Heal | Worth |
|---|---|---|
| Recover, Roost, Slack Off, Soft-Boiled… | 50% | 1 Recover (×1.1 at median bulk, up to ×1.2) |
| Morning Sun, Synthesis, Moonlight | 50%; 67% in sun, 25% in other weather | 2 Recovers in sun |
| Shore Up | 50%; 67% in sand | 2 Recovers in sand |
| Life Dew, Jungle Healing, Lunar Blessing | 25% | ⅓ of a Recover |
| Wish | Counted as 35% (lands a turn late) | |
| Rest | Counted as 20% (two turns asleep) | |
| Strength Sap | The target's Attack against your HP (level 100, average IVs), plus 0.1 of a Recover against physical attackers for their −1 Attack | Most against physical attackers; Liquid Ooze turns it into damage |

Triage gives heals ×1.15. The 0.2 weight is set low on purpose.

## Weather

Weather counts only when **you set it yourself**.

- **An ability or unlocked passive** (Drought, Drizzle, Sand Stream, Snow
  Warning, Orichalcum Pulse, Primordial Sea, Desolate Land) sets it with no
  turn spent, every time PokeRogue sends your Pokémon out: at the start, and
  again at each trainer battle and new biome, when weather resets. It lasts 5
  turns, so it covers all of a boost's attacks against wild targets and about
  80% against a tough fight's team.
- **Mega Sol** makes your own moves act as in sun all the time, whatever the
  weather, so it counts on every attack.
- **A weather move** (Sunny Day, Rain Dance, Sandstorm, Hail, Snowscape) takes
  the boosting-move slot, costs a turn, and covers the 4 attacks after it. With
  a weather ability it isn't suggested.

Attacks in weather and out of it are scored separately and mixed by the share
of attacks each covers.

| In weather | Effect |
|---|---|
| Sun / rain | Fire and Water ×1.5 or ×0.5; in harsh sun or heavy rain the weakened type fails |
| Hydro Steam | Boosted in sun |
| Weather Ball | 100 power and the weather's type (can be your best STAB of that type) |
| Thunder, Hurricane | Always hit in rain, 50% in sun |
| Bleakwind, Wildbolt, Sandsear Storm | Always hit in rain |
| Blizzard | Always hits in snow or hail |
| Solar Beam, Solar Blade | No charge in sun; half power in other weather |
| Electro Shot | No charge in rain |
| Chlorophyll, Swift Swim, Sand Rush, Slush Rush | +2 Speed |
| Solar Power | ×1.5 on special hits, for ×0.9 from lost HP |
| Sand Force | ×1.3 on Rock, Ground and Steel moves |
| Orichalcum Pulse, Flower Gift | ×1.33 / ×1.5 on physical hits |
| Protosynthesis | ×1.3 on your highest stat (or +1 Speed) |
| Growth | +2/+2 in sun |
| Morning Sun, Synthesis, Moonlight, Shore Up | See healing above |
| Rock types in sand, Ice types in snow | ×1.5 Sp. Def / Defense |

## Terrain

Like weather, terrain counts only when **an ability or unlocked passive sets
it**: Electric Surge and Hadron Engine (Electric Terrain), Psychic Surge, Misty
Surge and Grassy Surge. PokeRogue sets it on every switch-in and again at each
new biome, for 5 turns, so it's counted on the same share of attacks as
ability weather. If you also have a weather move, its weather is counted as
falling inside the terrain's turns.

Most effects need the Pokémon to be **grounded**: not Flying type and without
Levitate. "You" effects need you grounded, and "target" effects need the
target grounded, worked out per target.

| In terrain | Effect |
|---|---|
| Electric, Grassy, Psychic | Moves of that type ×1.3 (you grounded) |
| Terrain Pulse | 100 power and the terrain's type: Electric, Grass, Psychic or Fairy (you grounded; can be your best STAB of that type) |
| Rising Voltage | ×2 on grounded targets in Electric Terrain |
| Expanding Force | ×1.5 in Psychic Terrain (you grounded) |
| Psyblade | ×1.5 in Electric Terrain (you grounded) |
| Grassy Glide | +1 priority in Grassy Terrain (you grounded) |
| Psychic Terrain | Your priority moves fail on grounded targets |
| Misty Terrain | Dragon moves halved on grounded targets, which also can't be statused or confused |
| Electric Terrain | Grounded targets can't be put to sleep |
| Grassy Terrain | Earthquake, Bulldoze and Magnitude halved on grounded targets |
| Hadron Engine | ×1.33 on special hits in Electric Terrain |
| Quark Drive | ×1.3 on your highest stat (or +1 Speed) in Electric Terrain |
| Surge Surfer | +2 Speed in Electric Terrain |
| Grass Pelt | ×1.5 Defense in Grassy Terrain |

Not counted: terrain moves (Electric Terrain and the like), Seed Sower, biome
terrain, Grassy Terrain's healing (it heals both sides), Misty Terrain stopping
your own orb's status while you're grounded, and what terrain does to the moves
used against you.

## Status orbs and Facade

Facade is 70 power, and 140 while you're burned, poisoned or paralyzed; it
also skips burn's halving. That only happens reliably with a Flame Orb (burn)
or Toxic Orb (bad poison), so under More options a status orb can be held:

| Setting | Holds |
|---|---|
| Auto (default) | An orb only when your ability, or your passive if unlocked, gains from the status: Toxic Orb for Toxic Boost or Poison Heal (so Guts with a Poison Heal passive gets both); otherwise Flame Orb for Flare Boost, Guts or Marvel Scale, or the Toxic Orb for those last two if you can't be burned or have Magic Guard (no status damage either way, and no burn halving) |
| None, Flame Orb, Toxic Orb | That; an orb whose status your type or ability blocks does nothing |

While holding one:

| Effect | |
|---|---|
| Facade | 140 power |
| Guts | Attack ×1.5, and no burn halving |
| Toxic Boost (poisoned) | Physical moves ×1.5 |
| Flare Boost (burned) | Special moves ×1.5 |
| Marvel Scale | Defense ×1.5 (bulk) |
| Burn, without Guts | Physical moves other than Facade halved |
| Status damage | Burn: 1/16 of your HP a turn. Bad poison: 1/16, 2/16… a turn, starting over each battle (about 1.5 attacks a wild battle, the team's length in a trainer fight). It shortens boosts (above). None with Magic Guard; Poison Heal heals 1/8 a turn instead |

Guts with Comatose is always on, orb or not (Facade isn't: it needs a real
status). Quick Feet isn't included: in PokeRogue it only works while paralyzed. Being
statused also blocks other statuses; that isn't counted.

## Natures and physical, special or mixed

Your nature raises one stat by 10% and lowers another, which moves your
attacking stats, Speed and bulk. The default is Adamant for physical
attackers, Modest for special ones, and neutral when Attack and Sp. Atk tie.

Above the movesets, the planner finds the best full moveset three ways and
compares them on total damage, which is where your attacking stats and nature
count:

| Plan | Moves | Nature |
|---|---|---|
| Physical | Physical only | Adamant |
| Special | Special only | Modest |
| Mixed | Either | Lonely or Mild (raises the attack the better single-category plan uses, lowers Defense) |

Mixed is recommended only if it beats the better single-category plan by 3%,
since its lowered Defense costs more than the planner counts.

## Best STAB and close alternatives

Your best STAB of each type is the move with the best average log hit on its
own. Other moves of that type within 5% of its damage are listed under the
moveset; clicking one uses it instead (remove it to go back).

In the ranking, other moves of the same type that add at least 80% as much as
its best are listed under it as close, for rows that add at least 1%.

## Not modelled

Tera's effect on your defenses, Stellar Tera, terrain you don't set with an
ability (above), held items other than
Wide Lens, crit items and status orbs, weather you don't set yourself (biome weather), what
weather does to the damage you take, stat changes' effect on Gyro Ball and Electro Ball, Stakeout, Supreme
Overlord, Sturdy and Tera Shell, statuses your other moves give for Hex and the
like, and the other moves whose power depends on the situation (Return,
Magnitude and Punishment are marked "varies"; the rest are above).
