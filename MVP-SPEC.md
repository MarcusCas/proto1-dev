# Idle MMO-Inspired Game MVP Spec (IP-Safe)

## 1) Product goal
Create a mobile-style idle RPG that captures the *feeling* of classic social fantasy MMORPGs (slow-burn progression, risky pulls, camp farming, class synergy, rare loot moments) while using fully original worldbuilding, naming, story, and assets.

## 2) IP and licensing guardrails
1. Do not use any protected game names, locations, factions, classes, races, item names, character names, quest text, dialog, logos, UI look, or distinctive creature designs from existing franchises.
2. Keep inspiration at mechanics and pacing level only.
3. Use original lore glossary and generated item/enemy names.
4. Ensure all art/audio assets are new or commercially licensed for redistribution.

## 3) MVP gameplay loop
1. Auto-combat encounters in selected zone.
2. Earn gold, XP, and random loot from kills.
3. Spend gold on permanent-in-run upgrades (attack, defense, regen).
4. Equip better drops to increase stats.
5. Push deeper waves for higher rewards.
6. Prestige/reset to gain Echo Essence (permanent meta-progression multiplier).

## 4) Core systems in MVP
- **Zones**: 8 zones with increasing HP/DPS/reward multipliers, unlocked by deep progression gates (highest wave, zone mastery milestones, essence thresholds, and prestige-count requirements on top tiers).
- **Party model**:
  - Recruitable hero roster.
  - Active party expands from 2 to 6 slots based on wave milestones.
  - Best heroes auto-fill active slots by power.
- **Enemy generation**: wave-scaled enemies with elite encounters every 10th wave.
- **Progression**:
  - Hero XP + per-hero leveling.
  - Gold upgrades with scaling costs.
  - Equipment in 3 slots: weapon, armor, charm.
  - Recruit Tokens and Hero Shards as secondary progression currencies.
  - Active-play Rally Strike action for burst damage/reward while online.
- **Loot**:
  - Item rarities: Common, Uncommon, Rare, Epic, Legendary, Mythic, Uber Relic, Godlike.
  - Weighted drops based on wave depth.
  - Separate jackpot-tier ultra-rare roll with outsized stat multipliers.
  - Rare+ items can roll combat affixes (Lifesteal, Thorns, Fortune, Haste) —
    count and magnitude scale with rarity (Rare: coin-flip 1 affix, Godlike:
    guaranteed 3 powerful ones). Baked in at drop time, same as base stats.
  - Uber/Godlike items ALSO guarantee one unique signature affix on top of
    the normal rolls (Vampiric Surge / Aegis Core) — an effect no lower
    rarity item can ever carry.
  - Auto-equip option (affix value counted in auto-equip scoring).
- **Heroes**:
  - Hero rarities: Common, Rare, Epic, Legendary, Mythic, Uber Relic, Godlike.
  - Role archetypes: Vanguard (tank) / Striker (DPS) / Mystic (healer), each
    with a real combat mechanic (passive mitigation / periodic crit burst /
    periodic heal burst), not just stat multipliers.
  - Epic+ heroes get a real named ability (Bulwark / Deadly Precision /
    Greater Heal) whose power scales with rarity tier — this is what makes a
    rare hero meaningfully stronger than a common one, not just bigger numbers.
  - Uber Relic/Godlike heroes ALSO get a unique signature ability on top of
    that (Guardian's Wrath / Guardian Angel / Execution) — an effect no
    lower rarity can ever roll, not just a bigger version of the same thing.
  - **Hero Ascension**: spend Hero Shards (earned from duplicate recruits,
    previously a dead currency with no sink) AND duplicate copies of that
    exact hero (name + role + rarity) to permanently boost its stats
    +5%/level. Shard cost rises exponentially per level; duplicate cost
    rises by +1 per level (classic gacha "dupe fusion" pattern) — Shards
    alone are never enough, you need copies of that specific hero too.
  - **Ascension Skills**: at Ascension levels 3/6/9, every hero unlocks one
    brand-new named skill per role (Vanguard: Retaliate/Iron Will/Last Stand;
    Mystic: Swift Mending/Overflow Heal/Revival Blessing; Striker: Hunter's
    Mark/Double Strike/Frenzy) — a genuinely new effect, not just a bigger
    number on an existing ability. Each skill's magnitude scales with the
    hero's rarity tier (same tier table as the base role ability), so a
    Godlike hero's Ascension skills hit far harder than a Common hero's at
    the identical Ascension level. Any hero can Ascend regardless of
    rarity, so even Common heroes eventually unlock (weaker) versions of
    these skills through sustained investment.
- **Prestige**:
  - Unlock after reaching deeper waves.
  - Resets run progress and grants permanent essence bonus.
- **Offline gains**:
  - Simulate elapsed time while app is closed (capped).
- **Persistence**:
  - Save/load game state in localStorage.
  - Multiple independent profiles.
  - Export/import transfer code for cross-device migration.

## 5) Economy and balance (initial tuning)
- Enemy HP scales faster than DPS to encourage upgrades and prestige.
- Upgrade costs use exponential growth to create resource pressure.
- Elite enemies provide spike rewards and better rarity odds.
- Prestige gain formula (MVP): `floor((highestWave - 20) / 5)` with minimum 0.
- Essence increases baseline DPS and HP to smooth subsequent runs.

## 6) Data model (prototype)
- `zones[]`: id, name, hpMult, dpsMult, rewardMult.
- `state`: run + meta data including currencies, wave, stats, upgrades, equipment, inventory, and timestamps.
- `item`: id, name, slot, rarity, power, attack, hp, regen, sellValue.

## 7) UI scope (MVP)
- Header: zone, wave, currency, essence.
- Combat panel: party HP, enemy HP, DPS and combat logs.
- Upgrade panel: 3 upgrade buttons with dynamic costs.
- Equipment panel: current equipped items by slot.
- Inventory panel: newest loot with Equip/Sell actions.
- Control panel: start/pause, zone selection, auto-equip toggle, prestige.

## 8) Technical scope
- **Platform**: browser prototype (HTML/CSS/JS), mobile-portable logic.
- **Storage**: localStorage save key.
- **Architecture**: data-driven game state + deterministic tick updates.
- **Tick rate**: 4 ticks per second for smooth UI and consistent combat math.

## 9) Post-MVP roadmap
1. Add quest chains, boss mechanics, and class abilities.
2. Add crafting/salvage and set bonuses.
3. Add guilds with asynchronous contribution systems and guild-wide buffs.
4. Add offline guild raids (scheduled AI-simulated battles while players are away).
5. Add cloud save + anti-cheat validation.
6. App store release + premium currency (Gems) monetization — see
   [MONETIZATION-PLAN.md](./MONETIZATION-PLAN.md) for the full design. A
   lightweight functional foundation (Gems currency, free earn sources, two
   working Gem sinks, disabled "Buy Gems" placeholders) is already in the
   prototype.
