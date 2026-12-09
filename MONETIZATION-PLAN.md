# Monetization Plan (Long-Term / App Store Release)

Status: **Design only — not yet wired to real payments.** This document captures the
plan for when the game ships to an app store. A lightweight in-game foundation
(premium currency + a couple of real spend sinks fed by free in-game sources) has
been scaffolded now so the economy is already shaped correctly and just needs a
real payment backend plugged in later.

Reference model: **Idle Obelisk Miner** (Checkbox Entertainment) — a well-regarded
idle/incremental miner with an App Store "Loot Boxes" disclosure, an energy/stamina
style active-play gate, drone/bomb gacha pulls, and a prestige/artifact meta layer.
We're borrowing its general monetization *shape*, not any of its names, art, or text.

## 1) Currencies

| Currency | Type | Earned how (now) | Earned how (later, free path) | Spent how |
|---|---|---|---|---|
| Gold | Soft | Combat kills | same | Upgrades, equip sell-back |
| Echo Essence | Soft/meta | Prestige | same | Essence allocation (ATK/DEF/REGEN/ABILITY) |
| Recruit Tokens | Soft | Elite kills (every 10th wave) | same | Hero recruiting (cost scales with roster size) |
| Hero Shards | Soft | Duplicate recruits | same | (future) hero ascension/dupe-fusion system |
| **Gems** | **Premium** | Prestige milestones, zone mastery (small, capped amounts) | Same free sources **+** rewarded ads, daily login, achievements | Instant Focus refill, guaranteed-rarity recruit pulls, (future) cosmetic/VIP pass |

Gems are the only currency that will ever be purchasable with real money. Every
other currency stays 100% gameplay-earned, including after app store launch —
this keeps the "pay to remove friction" line clear from "pay to win."

## 2) Gems: sources

**Free, always available (already live in the game now):**
- Small Gem reward on Prestige, scaled off highest wave reached (diminishing — a
  trickle, not a grind replacement).
- One-time Gem reward per zone reaching 100% mastery (`ZONE_MASTERY_WAVE`).

**Free, to add when backend infra exists:**
- Rewarded video ad → small Gem grant (capped per day).
- Daily login streak bonus.
- Achievement/milestone one-time grants.

**Paid (requires app store + payment backend — not implemented yet):**
- Tiered Gem packs (e.g. Small / Medium / Large / Mega), priced with standard
  mobile gacha-adjacent tiers ($0.99–$99.99), each with an escalating bonus-%
  of extra Gems to reward bigger packs (standard IAP pack design).
- Optional "Starter Pack" one-time discounted bundle (common first-purchase
  conversion hook in this genre).
- Optional VIP/Battle-Pass style subscription later (out of scope for v1).

## 3) Gems: sinks

**Live now (functional, gameplay-earned Gems only):**
- **Refill Focus Energy** — instantly fills the existing Focus Energy bar
  (used for Rally Strike bursts) to max. Direct analog of "refill energy/stamina
  with premium currency," the most common idle-game Gem sink.
- **Guaranteed Rare Recruit** — spends Gems for one recruit roll with the normal
  "common" roll excluded (minimum Rare), skipping the low rolls without
  bypassing the Uber/Godlike jackpot odds. This is the "gacha-adjacent" sink
  Idle Obelisk Miner uses for its bomb/drone pulls, scoped so it never *grants*
  pay-to-win power — it only improves the floor of a roll you could already make
  with tokens.

**Planned once real IAP exists:**
- Larger Gem packs unlock convenience, not stat ceilings: extra inventory slots,
  cosmetic skins/sketch themes, offline-progress cap extension, a "Recruit All"
  Gem-boosted variant that ignores the escalating token cost for that single
  batch (still capped to prevent true pay-to-win roster snowballing).

## 4) Anti-pay-to-win guardrails

1. Gems never grant exclusive stats unavailable to free players — every Gems
   sink is a *speed-up* or *floor-raiser*, never a ceiling-raiser. A free
   player can reach the same max power as a payer, just slower.
2. No Gems sink skips the Uber Relic / Godlike jackpot odds — it only removes
   the chance of landing on Common/Uncommon, same philosophy as pity systems
   in reputable gacha games.
3. Hero/item stat snapshotting (see `game.js` `ensureHeroSnapshots`) already
   guarantees balance patches can't retroactively nerf something a player paid
   real money or Gems for — this was explicitly hardened for exactly this reason.
4. Loot-box style odds (Uber/Godlike chance tables) must be disclosed in-app
   once real pulls are purchasable, matching App Store "Loot Box" policy
   requirements (Idle Obelisk Miner carries this same disclosure).

## 5) Technical integration notes (when app store build happens)

- This prototype is plain HTML/CSS/JS. To ship to app stores it needs a native
  wrapper (Capacitor, Cordova, or a Tauri/Electron-style shell for desktop
  stores) — payments cannot be processed from a bare web page submitted to
  Apple/Google policy-compliantly.
- Real purchases require:
  1. Platform billing SDK (StoreKit on iOS, Play Billing on Android).
  2. Server-side receipt validation (never trust the client to grant Gems).
  3. A `grantGems(amount, transactionId)` call gated behind that validation,
     idempotent on `transactionId` so a replayed/duplicated receipt can't
     double-grant.
- Until that backend exists, the in-game "Buy Gems" tiers are visible but
  disabled with a "Coming with the app store release" label — this previews
  the UI/pricing ladder for feedback without ever faking a transaction.

## 6) Current implementation status

- [x] `gems` currency added to state, persisted in saves.
- [x] Free Gem sources: Prestige reward, zone mastery reward.
- [x] Gem Store panel UI with two functional spends (Focus refill, guaranteed-rare
      recruit) and disabled "Buy Gems" pack placeholders.
- [ ] Real payment backend / receipt validation (blocked on app store build).
- [ ] Rewarded ads / daily login Gem grants (blocked on ad SDK integration).
- [ ] Loot-box odds disclosure screen (build once real paid pulls exist).
