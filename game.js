const SAVE_PREFIX = "echoes_shattered_wilds_profile_";
const SAVE_PROFILES_KEY = "echoes_shattered_wilds_profiles";
const PROFILE_AUTH_KEY = "echoes_shattered_wilds_profile_auth_v1";
const TICK_SECONDS = 0.25;
const MAX_OFFLINE_SECONDS = 8 * 60 * 60;
const MAX_LOG_LINES = 140;
const SAVE_FORMAT_VERSION = 2;
const FOCUS_MAX = 100;
const FOCUS_REGEN_PER_SEC = 9;
const FOCUS_STRIKE_COST = 20;
const ZONE_MASTERY_WAVE = 50;
const RUN_STANCE_PROFILES = {
  defensive: { key: "defensive", label: "Defensive", dpsMult: 0.9, regenMult: 1.18, mitigationBonus: 0.09, lootBonus: -0.02 },
  balanced: { key: "balanced", label: "Balanced", dpsMult: 1, regenMult: 1, mitigationBonus: 0, lootBonus: 0 },
  aggressive: { key: "aggressive", label: "Aggressive", dpsMult: 1.17, regenMult: 0.92, mitigationBonus: -0.07, lootBonus: 0.06 }
};

const ZONES = [
  { id: 0, name: "Crosswind Trail", hpMult: 1.0, dpsMult: 1.0, rewardMult: 1.0, unlockWave: 1 },
  { id: 1, name: "Brasshook Outpost", hpMult: 1.45, dpsMult: 1.3, rewardMult: 1.45, unlockWave: 20 },
  { id: 2, name: "Redthorn Barrens", hpMult: 2.1, dpsMult: 1.75, rewardMult: 2.05, unlockWave: 50 },
  { id: 3, name: "Blackglass Citadel", hpMult: 3.0, dpsMult: 2.35, rewardMult: 3.1, unlockWave: 90 },
  { id: 4, name: "Frostvein Rift", hpMult: 4.1, dpsMult: 3.05, rewardMult: 4.35, unlockWave: 145, requireMasteredZones: 2, requirePrestiges: 4 },
  { id: 5, name: "Sunken Obelisk", hpMult: 5.55, dpsMult: 3.95, rewardMult: 6.05, unlockWave: 220, requireMasteredZones: 4, requireEssence: 80, requirePrestiges: 8 },
  { id: 6, name: "Stormforged Expanse", hpMult: 7.4, dpsMult: 5.0, rewardMult: 8.15, unlockWave: 320, requireMasteredZones: 5, requireEssence: 160, requirePrestiges: 14 },
  { id: 7, name: "Ashen Crown", hpMult: 9.75, dpsMult: 6.25, rewardMult: 10.9, unlockWave: 460, requireMasteredZones: 7, requireEssence: 300, requirePrestiges: 22 }
];

const SLOT_UNLOCKS = [
  { slots: 2, wave: 1 },
  { slots: 3, wave: 10 },
  { slots: 4, wave: 25 },
  { slots: 5, wave: 45 },
  { slots: 6, wave: 70 }
];

const HERO_RARITIES = [
  { key: "common", name: "Common", className: "rarity-common", weight: 62, dps: 1.0, hp: 1.0, regen: 1.0 },
  { key: "rare", name: "Rare", className: "rarity-rare", weight: 23, dps: 1.28, hp: 1.24, regen: 1.15 },
  { key: "epic", name: "Epic", className: "rarity-epic", weight: 10, dps: 1.62, hp: 1.55, regen: 1.34 },
  { key: "legendary", name: "Legendary", className: "rarity-legendary", weight: 4, dps: 2.05, hp: 1.96, regen: 1.62 },
  { key: "mythic", name: "Mythic", className: "rarity-mythic", weight: 1, dps: 2.7, hp: 2.5, regen: 2.0 },
  { key: "uber", name: "Uber", className: "rarity-uber", weight: 0.02, dps: 4.8, hp: 4.4, regen: 3.8 },
  { key: "godlike", name: "Godlike", className: "rarity-godlike", weight: 0.002, dps: 8.6, hp: 7.9, regen: 6.8 }
];

const ITEM_RARITIES = [
  { key: "common", name: "Common", colorClass: "rarity-common", weight: 62, power: 1.0, sell: 1.0 },
  { key: "uncommon", name: "Uncommon", colorClass: "rarity-uncommon", weight: 20, power: 1.25, sell: 1.5 },
  { key: "rare", name: "Rare", colorClass: "rarity-rare", weight: 10, power: 1.75, sell: 2.5 },
  { key: "epic", name: "Epic", colorClass: "rarity-epic", weight: 5, power: 2.35, sell: 4.3 },
  { key: "legendary", name: "Legendary", colorClass: "rarity-legendary", weight: 2.5, power: 3.2, sell: 8.5 },
  { key: "mythic", name: "Mythic", colorClass: "rarity-mythic", weight: 0.5, power: 4.35, sell: 15.0 },
  { key: "uber", name: "Uber Relic", colorClass: "rarity-uber", weight: 0.02, power: 7.8, sell: 45.0 },
  { key: "godlike", name: "Godlike", colorClass: "rarity-godlike", weight: 0.002, power: 14.0, sell: 90.0 }
];

const ROLES = [
  { key: "vanguard", name: "Vanguard", hp: 1.28, dps: 0.86, regen: 1.2 },
  { key: "striker", name: "Striker", hp: 0.88, dps: 1.34, regen: 0.95 },
  { key: "mystic", name: "Mystic", hp: 1.0, dps: 1.06, regen: 1.24 }
];

// --- Hero Abilities ---
// Only Epic+ heroes get a real, named ability — this is the actual RPG-ish
// "rare characters are more powerful than just bigger stat numbers" layer.
// Each role has one signature ability whose POWER scales with rarity tier;
// Common/Rare heroes have no ability (hero.ability stays null).
const HERO_ABILITY_TIER_BY_RARITY = { common: 0, rare: 0, epic: 1, legendary: 2, mythic: 3, uber: 4, godlike: 5 };

const HERO_ABILITY_TEMPLATES = {
  vanguard: {
    key: "bulwark",
    name: "Bulwark",
    basePercent: 6,
    describe: (pct) => `Bulwark: +${pct}% damage mitigation`
  },
  mystic: {
    key: "greaterHeal",
    name: "Greater Heal",
    basePercent: 10,
    describe: (pct) => `Greater Heal: +${pct}% healing pulse power`
  },
  striker: {
    key: "deadlyPrecision",
    name: "Deadly Precision",
    basePercent: 12,
    describe: (pct) => `Deadly Precision: +${pct}% critical strike damage`
  }
};

function rollHeroAbility(rarityKey, roleKey) {
  const tier = HERO_ABILITY_TIER_BY_RARITY[rarityKey] || 0;
  if (tier <= 0) return null;
  const template = HERO_ABILITY_TEMPLATES[roleKey];
  if (!template) return null;
  const percent = Math.round(template.basePercent * tier);
  return { key: template.key, name: template.name, percent, description: template.describe(percent) };
}

// --- Ascension Skills ---
// As a hero climbs Ascension levels (see ascendHero), they unlock brand new
// named skills at milestone levels — not just a bigger number on the ability
// they already had. This is the "higher Ascension = more skills" layer.
// Each unlocked skill's magnitude still scales with the hero's rarity tier
// (same tier table as the base role ability above), so a Godlike hero's
// Ascension skills hit noticeably harder than a Common hero's at the exact
// same Ascension level — "more powerful skills for more rare characters."
const ASCENSION_SKILL_MILESTONES = [3, 6, 9];

const ASCENSION_SKILL_TEMPLATES = {
  vanguard: [
    { key: "retaliate", name: "Retaliate", basePercent: 2, describe: (pct) => `Retaliate: +${pct}% damage reflected back to the enemy` },
    { key: "ironWill", name: "Iron Will", basePercent: 4, describe: (pct) => `Iron Will: +${pct}% max HP` },
    { key: "lastStand", name: "Last Stand", basePercent: 10, describe: (pct) => `Last Stand: +${pct}% mitigation while the party is below 30% HP` }
  ],
  mystic: [
    { key: "swiftMending", name: "Swift Mending", basePercent: 5, describe: (pct) => `Swift Mending: heal pulses trigger ${pct}% faster` },
    { key: "overflowHeal", name: "Overflow Heal", basePercent: 4, describe: (pct) => `Overflow Heal: +${pct}% healing pulse power` },
    {
      key: "revivalBlessing",
      name: "Revival Blessing",
      basePercent: 15,
      describe: (pct) => `Revival Blessing: heal pulses are +${pct}% stronger while the party is below 30% HP`
    }
  ],
  striker: [
    { key: "huntersMark", name: "Hunter's Mark", basePercent: 4, describe: (pct) => `Hunter's Mark: +${pct}% critical strike damage` },
    { key: "doubleStrike", name: "Double Strike", basePercent: 8, describe: (pct) => `Double Strike: ${pct}% chance to land a second crit strike` },
    { key: "frenzy", name: "Frenzy", basePercent: 5, describe: (pct) => `Frenzy: crit strikes trigger ${pct}% faster` }
  ]
};

function ascensionSkillsForHero(hero) {
  const level = hero.ascensionLevel || 0;
  if (level <= 0) return [];
  const templates = ASCENSION_SKILL_TEMPLATES[hero.roleKey];
  if (!templates) return [];
  // Heroes below Epic rarity have no base ability tier, but they can still
  // Ascend — they just unlock skills at the weakest (tier-1-equivalent)
  // strength instead of being locked out of this system entirely.
  const tier = Math.max(HERO_ABILITY_TIER_BY_RARITY[hero.rarity] || 0, 1);
  const unlocked = [];
  ASCENSION_SKILL_MILESTONES.forEach((milestoneLevel, idx) => {
    const template = templates[idx];
    if (!template || level < milestoneLevel) return;
    const percent = Math.round(template.basePercent * tier * 10) / 10;
    unlocked.push({ key: template.key, name: template.name, percent, description: template.describe(percent) });
  });
  return unlocked;
}

// --- Item Affixes ---
// Only Rare+ items can roll affixes (Common/Uncommon never do), and both the
// NUMBER of affixes and their magnitude scale with rarity — a Godlike item
// can carry 3 powerful affixes, a Rare item has a coin-flip shot at 1 small one.
const ITEM_AFFIX_POOL = [
  {
    key: "lifesteal",
    name: "Lifesteal",
    baseValue: 1,
    describe: (v) => `Lifesteal: heal party for ${v}% of DPS dealt per second`
  },
  {
    key: "thorns",
    name: "Thorns",
    baseValue: 3,
    describe: (v) => `Thorns: reflect ${v}% of incoming damage back to the enemy`
  },
  {
    key: "fortune",
    name: "Fortune",
    baseValue: 3,
    describe: (v) => `Fortune: +${v}% loot drop chance`
  },
  {
    key: "haste",
    name: "Haste",
    baseValue: 5,
    describe: (v) => `Haste: healer/striker pulses trigger ${v}% faster`
  }
];

const ITEM_AFFIX_RULES = {
  common: { tier: 0, rolls: [] },
  uncommon: { tier: 0, rolls: [] },
  rare: { tier: 1, rolls: [0.33] },
  epic: { tier: 1.5, rolls: [1] },
  legendary: { tier: 2, rolls: [1, 0.5] },
  mythic: { tier: 2.5, rolls: [1, 1] },
  uber: { tier: 3, rolls: [1, 1, 0.5] },
  godlike: { tier: 4, rolls: [1, 1, 1] }
};

function rollItemAffixes(rarityKey) {
  const rule = ITEM_AFFIX_RULES[rarityKey];
  if (!rule || rule.tier <= 0) return [];
  const chosenKeys = new Set();
  const affixes = [];
  for (const rollChance of rule.rolls) {
    if (Math.random() > rollChance) continue;
    const available = ITEM_AFFIX_POOL.filter((a) => !chosenKeys.has(a.key));
    if (available.length === 0) break;
    const picked = available[Math.floor(Math.random() * available.length)];
    chosenKeys.add(picked.key);
    const value = Math.round(picked.baseValue * rule.tier * 10) / 10;
    affixes.push({ key: picked.key, name: picked.name, value, description: picked.describe(value) });
  }
  return affixes;
}

// --- Unique (Uber/Godlike-only) Hero Abilities ---
// On top of the normal scaling role ability above, the two highest rarities
// each unlock ONE extra signature ability that no lower rarity can ever
// have — not just a bigger number, a genuinely different effect.
const HERO_UNIQUE_ABILITY_TEMPLATES = {
  vanguard: {
    key: "guardianWrath",
    name: "Guardian's Wrath",
    valueByRarity: { uber: 15, godlike: 25 },
    describe: (v) => `Guardian's Wrath: reflects an extra ${v}% of incoming damage back to the enemy`
  },
  mystic: {
    key: "guardianAngel",
    name: "Guardian Angel",
    valueByRarity: { uber: 30, godlike: 50 },
    describe: (v) => `Guardian Angel: if the party would be wiped, revives once per wave at ${v}% HP`
  },
  striker: {
    key: "execution",
    name: "Execution",
    valueByRarity: {
      uber: { threshold: 10, bonus: 20 },
      godlike: { threshold: 15, bonus: 35 }
    },
    describe: (v) => `Execution: enemies below ${v.threshold}% HP take a bonus strike for ${v.bonus}% of their max HP`
  }
};

function rollHeroUniqueAbility(rarityKey, roleKey) {
  if (rarityKey !== "uber" && rarityKey !== "godlike") return null;
  const template = HERO_UNIQUE_ABILITY_TEMPLATES[roleKey];
  if (!template) return null;
  const value = template.valueByRarity[rarityKey];
  return { key: template.key, name: template.name, value, description: template.describe(value) };
}

// --- Unique (Uber/Godlike-only) Item Affixes ---
// Same principle as hero unique abilities: Uber and Godlike items each
// guarantee ONE extra signature affix on top of the normal affix rolls —
// a kind of effect no Rare/Epic/Legendary/Mythic item can roll.
const ITEM_UNIQUE_AFFIX_BY_RARITY = {
  uber: {
    key: "vampiricSurge",
    name: "Vampiric Surge",
    value: 4,
    describe: (v) => `Vampiric Surge: heal party for ${v}% of DPS AND reflect ${v}% to the enemy, every second`
  },
  godlike: {
    key: "aegisCore",
    name: "Aegis Core",
    value: 25,
    describe: (v) => `Aegis Core: if the party would be wiped, survive once per wave at ${v}% HP`
  }
};

function rollItemUniqueAffix(rarityKey) {
  const template = ITEM_UNIQUE_AFFIX_BY_RARITY[rarityKey];
  if (!template) return null;
  return { key: template.key, name: template.name, value: template.value, description: template.describe(template.value) };
}

const ENEMY_PREFIXES = ["Duskworn", "Bog", "Ironjaw", "Shade", "Rime", "Ash", "Mire", "Gloam"];
const ENEMY_TYPES = ["Raider", "Howler", "Skulker", "Warden", "Brute", "Stalker", "Sorcerer"];
const ITEM_PREFIXES = ["Storm", "Warden", "Moon", "Deep", "Rune", "Silent", "Ember", "Night"];
const ITEM_SUFFIXES = ["forged", "bound", "touched", "etched", "warded", "blessed", "carved"];
const HERO_NAMES = ["Kael", "Liora", "Bram", "Nyra", "Toren", "Iria", "Voss", "Mira", "Dagen", "Rhea", "Soren", "Tala"];
const PINNABLE_PANELS = ["battlefield", "runControls", "gemStore", "prestige", "settings", "upgrades", "equipment", "recruitment", "party", "inventory", "combatLog"];
const PINNABLE_WIDGETS = [
  "equipWeapon",
  "equipArmor",
  "equipCharm",
  "partyRecruitment",
  "partyHeroes"
];

const SLOT_LABELS = {
  weapon: "Weapon",
  armor: "Armor",
  charm: "Charm"
};

const PINNABLE_METRICS = [
  { key: "wave", label: "Wave", category: "progression" },
  { key: "highestWave", label: "Highest Wave", category: "progression" },
  { key: "zone", label: "Zone", category: "progression" },
  { key: "partySlots", label: "Party Slots", category: "progression" },
  { key: "gold", label: "Gold", category: "resources" },
  { key: "essence", label: "Essence", category: "resources" },
  { key: "gems", label: "Gems", category: "resources" },
  { key: "recruitTokens", label: "Recruit Tokens", category: "resources" },
  { key: "recruitment", label: "Recruitment", category: "resources" },
  { key: "heroShards", label: "Hero Shards", category: "resources" },
  { key: "inventoryCount", label: "Inventory", category: "resources" },
  { key: "partyPower", label: "Party Power", category: "combat" },
  { key: "dps", label: "DPS", category: "combat" },
  { key: "regen", label: "Regen/s", category: "combat" },
  { key: "focus", label: "Focus", category: "combat" },
  { key: "enemyHp", label: "Enemy HP", category: "combat" },
  { key: "kills", label: "Kills", category: "combat" }
];

function normalizedProfileName(value) {
  const cleaned = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || "default";
}

function profileSaveKey(profileName) {
  return `${SAVE_PREFIX}${normalizedProfileName(profileName)}`;
}

function profileExists(profileName) {
  return localStorage.getItem(profileSaveKey(profileName)) !== null;
}

function readProfileAuthMap() {
  const raw = localStorage.getItem(PROFILE_AUTH_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeProfileAuthMap(map) {
  localStorage.setItem(PROFILE_AUTH_KEY, JSON.stringify(map));
}

function hashPassword(password) {
  let hash = 5381;
  for (let i = 0; i < password.length; i += 1) {
    hash = (hash * 33) ^ password.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
}

function getProfilePasswordHash(profileName) {
  const auth = readProfileAuthMap();
  return auth[normalizedProfileName(profileName)] || null;
}

function setProfilePassword(profileName, password) {
  const auth = readProfileAuthMap();
  auth[normalizedProfileName(profileName)] = hashPassword(password);
  writeProfileAuthMap(auth);
}

function verifyProfilePassword(profileName, password) {
  const expected = getProfilePasswordHash(profileName);
  if (!expected) return true;
  return hashPassword(password) === expected;
}

function listProfiles() {
  const raw = localStorage.getItem(SAVE_PROFILES_KEY);
  if (!raw) return ["default"];
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return ["default"];
    const names = arr.map(normalizedProfileName).filter(Boolean);
    return names.length ? Array.from(new Set(names)) : ["default"];
  } catch {
    return ["default"];
  }
}

function rememberProfile(name) {
  const current = listProfiles();
  if (!current.includes(name)) {
    current.push(name);
    localStorage.setItem(SAVE_PROFILES_KEY, JSON.stringify(current));
  }
}

function weightedPick(list, getWeight) {
  const total = list.reduce((sum, item) => sum + getWeight(item), 0);
  let r = Math.random() * total;
  for (const item of list) {
    r -= getWeight(item);
    if (r <= 0) return item;
  }
  return list[list.length - 1];
}

function uberHeroChance(state) {
  return Math.min(0.003, 0.00025 + state.essence * 0.00001);
}

function godlikeHeroChance(state) {
  return Math.min(0.0004, 0.00003 + state.essence * 0.000002);
}

function uberItemUnlocked(state) {
  const highestWave = state.highestWave || 0;
  const prestiges = state.totalPrestiges || 0;
  const mastered = masteredZoneCount(state);
  return highestWave >= 260 && prestiges >= 8 && mastered >= 4;
}

function godlikeItemUnlocked(state) {
  const highestWave = state.highestWave || 0;
  const prestiges = state.totalPrestiges || 0;
  const mastered = masteredZoneCount(state);
  return highestWave >= 420 && prestiges >= 16 && mastered >= 6;
}

function uberItemChance(state) {
  if (!uberItemUnlocked(state)) return 0;
  const waveBonus = Math.min(0.00038, Math.max(0, (state.wave || 0) - 220) * 0.0000014);
  const zoneBonus = Math.min(0.0002, Math.max(0, (state.zoneIndex || 0) - 3) * 0.00005);
  const prestigeBonus = Math.min(0.00018, Math.max(0, (state.totalPrestiges || 0) - 8) * 0.00002);
  return 0.00005 + waveBonus + zoneBonus + prestigeBonus;
}

function godlikeItemChance(state) {
  if (!godlikeItemUnlocked(state)) return 0;
  const waveBonus = Math.min(0.000045, Math.max(0, (state.wave || 0) - 360) * 0.00000022);
  const zoneBonus = Math.min(0.00002, Math.max(0, (state.zoneIndex || 0) - 5) * 0.000005);
  const prestigeBonus = Math.min(0.00002, Math.max(0, (state.totalPrestiges || 0) - 16) * 0.0000028);
  return 0.000005 + waveBonus + zoneBonus + prestigeBonus;
}

function buildHero(state, rarityOverride, options) {
  let rarity = rarityOverride;
  const excludeCommon = Boolean(options && options.excludeCommon);
  if (!rarity) {
    if (Math.random() < godlikeHeroChance(state)) {
      rarity = HERO_RARITIES.find((r) => r.key === "godlike") || HERO_RARITIES[HERO_RARITIES.length - 1];
    } else if (Math.random() < uberHeroChance(state)) {
      rarity = HERO_RARITIES.find((r) => r.key === "uber") || HERO_RARITIES[HERO_RARITIES.length - 1];
    } else {
      const pool = HERO_RARITIES.filter(
        (r) => r.key !== "uber" && r.key !== "godlike" && (!excludeCommon || r.key !== "common")
      );
      rarity = weightedPick(pool, (r) => r.weight);
    }
  }
  const role = ROLES[Math.floor(Math.random() * ROLES.length)];
  const name = HERO_NAMES[Math.floor(Math.random() * HERO_NAMES.length)];
  return {
    id: state.nextHeroId++,
    name,
    roleKey: role.key,
    roleName: role.name,
    rarity: rarity.key,
    rarityName: rarity.name,
    rarityClass: rarity.className,
    // Snapshot the rarity's power multipliers at the moment this hero is
    // recruited (same principle as item stats, which already bake in their
    // numbers at drop time). If a future balance patch changes a rarity's
    // dps/hp/regen multipliers, heroes already recruited keep the power
    // level they were recruited at — only new recruits use the new values.
    dpsMult: rarity.dps,
    hpMult: rarity.hp,
    regenMult: rarity.regen,
    // Epic+ heroes get a real named ability (see rollHeroAbility), baked in
    // at recruit time for the same reason the stat multipliers are snapshot
    // above — future balance changes to ability power never retroactively
    // alter a hero you already own.
    ability: rollHeroAbility(rarity.key, role.key),
    // Uber/Godlike heroes ALSO get a unique signature ability on top of the
    // ability above — a distinct effect no lower rarity can ever roll.
    uniqueAbility: rollHeroUniqueAbility(rarity.key, role.key),
    level: 1,
    xp: 0,
    xpToNext: 32,
    ascensionLevel: 0,
    dupeCount: 0
  };
}

function baseState(profileName) {
  const zoneBest = {};
  for (const zone of ZONES) zoneBest[zone.id] = 0;
  zoneBest[0] = 1;
  const state = {
    version: SAVE_FORMAT_VERSION,
    profileName: normalizedProfileName(profileName || "default"),
    running: true,
    zoneIndex: 0,
    wave: 1,
    highestWave: 1,
    gold: 0,
    essence: 0,
    recruitTokens: 2,
    zoneBestWaves: zoneBest,
    heroShards: 0,
    gems: 0,
    zoneMasteryGemsGranted: {},
    prestigeMode: "auto",
    totalPrestiges: 0,
    runStance: "balanced",
    essenceSpend: { attack: 0, defense: 0, regen: 0, ability: 0 },
    totalKills: 0,
    manualClicks: 0,
    clickCombo: 0,
    focusEnergy: FOCUS_MAX,
    lastManualClickAt: 0,
    healPulseTimer: 0,
    critPulseTimer: 0,
    guardianAngelUsedThisWave: false,
    upgrades: { attack: 0, defense: 0, regen: 0 },
    autoEquip: true,
    equipment: { weapon: null, armor: null, charm: null },
    inventory: [],
    inventorySlotFilter: "all",
    inventoryRarityFilter: "all",
    inventorySortOrder: "newest",
    selectedInventoryItemId: null,
    heroes: [],
    partyRoleFilter: "all",
    partyQualityFilter: "all",
    selectedHeroIds: [],
    pinnedPanels: [],
    pinnedWidgets: [],
    pinnedDockOrder: [],
    pinnedMetrics: ["recruitTokens", "essence", "gold", "partyPower"],
    currentEnemy: null,
    partyHp: 0,
    logs: [],
    nextItemId: 1,
    nextHeroId: 1,
    lastSavedAt: Date.now(),
    lastTickAt: Date.now()
  };

  state.heroes.push(buildHero(state, HERO_RARITIES[0]));
  state.heroes.push(buildHero(state, HERO_RARITIES[0]));
  return state;
}

function ensureZoneBestWaves(state) {
  const raw = state.zoneBestWaves && typeof state.zoneBestWaves === "object" ? state.zoneBestWaves : {};
  const normalized = {};
  for (const zone of ZONES) {
    const value = Number(raw[zone.id]);
    normalized[zone.id] = Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  }
  const currentZone = ZONES[state.zoneIndex] ? state.zoneIndex : 0;
  normalized[currentZone] = Math.max(normalized[currentZone], Math.floor(state.wave || 0));
  state.zoneBestWaves = normalized;
}

function zoneProgressFraction(state, zoneIndex) {
  const best = state.zoneBestWaves[zoneIndex] || 0;
  return Math.max(0, Math.min(1, best / ZONE_MASTERY_WAVE));
}

function allZonesProgressFraction(state) {
  const total = ZONES.reduce((sum, zone) => sum + zoneProgressFraction(state, zone.id), 0);
  return total / ZONES.length;
}

function stanceProfile(state) {
  const key = String(state.runStance || "balanced");
  return RUN_STANCE_PROFILES[key] || RUN_STANCE_PROFILES.balanced;
}

function normalizeRunStance(state) {
  const key = String(state.runStance || "balanced");
  if (!RUN_STANCE_PROFILES[key]) state.runStance = "balanced";
}

function masteredZoneCount(state) {
  let count = 0;
  for (const zone of ZONES) {
    if (zoneProgressFraction(state, zone.id) >= 1) count += 1;
  }
  return count;
}

function zoneUnlockIssues(state, zoneIndex) {
  const zone = ZONES[zoneIndex];
  if (!zone) return ["invalid zone"];
  const issues = [];
  const highestWave = state.highestWave || 0;
  const currentEssence = state.essence || 0;
  const totalPrestiges = state.totalPrestiges || 0;
  const mastered = masteredZoneCount(state);
  if (highestWave < (zone.unlockWave || 1)) issues.push(`highest wave ${zone.unlockWave}`);
  if (zone.requireMasteredZones && mastered < zone.requireMasteredZones) issues.push(`${zone.requireMasteredZones} mastered zones`);
  if (zone.requireEssence && currentEssence < zone.requireEssence) issues.push(`${zone.requireEssence} essence`);
  if (zone.requirePrestiges && totalPrestiges < zone.requirePrestiges) issues.push(`${zone.requirePrestiges} prestiges`);
  return issues;
}

function isZoneUnlocked(state, zoneIndex) {
  return zoneUnlockIssues(state, zoneIndex).length === 0;
}

function normalizePrestigeProgress(state) {
  const explicitCount = Number(state.totalPrestiges);
  let count = Number.isFinite(explicitCount) && explicitCount >= 0 ? Math.floor(explicitCount) : 0;
  let legacyZeroLogCount = 0;

  if (Array.isArray(state.logs)) {
    for (const entry of state.logs) {
      const match = String(entry).match(/Prestige complete \(#(\d+)\)/i);
      if (!match) continue;
      const loggedCount = Number(match[1]) || 0;
      if (loggedCount === 0) {
        legacyZeroLogCount += 1;
      } else {
        count = Math.max(count, loggedCount);
      }
    }
  }

  // Older production builds incremented and then overwrote totalPrestiges
  // while resetting the run. Their recovery logs use #0 for every prestige.
  // Count those legacy entries only when no numbered count is available.
  if (count === 0 && legacyZeroLogCount > 0) {
    count = legacyZeroLogCount;
  }

  state.totalPrestiges = count;
}

function highestUnlockedZoneIndex(state) {
  let unlocked = 0;
  ZONES.forEach((zone, idx) => {
    if ((state.highestWave || 0) >= (zone.unlockWave || 1)) unlocked = idx;
  });
  return unlocked;
}

function ensureZoneAccess(state) {
  if (isZoneUnlocked(state, state.zoneIndex)) return;
  state.zoneIndex = highestUnlockedZoneIndex(state);
}

function nextZoneGateDetails(state) {
  const nextLockedIndex = ZONES.findIndex((zone, idx) => idx > state.zoneIndex && !isZoneUnlocked(state, idx));
  if (nextLockedIndex < 0) {
    return { summary: "All currently visible zone gates are open.", checks: [] };
  }
  const zone = ZONES[nextLockedIndex];
  const checks = [];
  const highestWave = state.highestWave || 0;
  const mastered = masteredZoneCount(state);
  const essence = state.essence || 0;
  const prestiges = state.totalPrestiges || 0;
  checks.push({
    label: `Wave ${highestWave}/${zone.unlockWave || 1}`,
    met: highestWave >= (zone.unlockWave || 1)
  });
  if (zone.requireMasteredZones) {
    checks.push({
      label: `Mastery ${mastered}/${zone.requireMasteredZones}`,
      met: mastered >= zone.requireMasteredZones
    });
  }
  if (zone.requireEssence) {
    checks.push({
      label: `Essence ${essence}/${zone.requireEssence}`,
      met: essence >= zone.requireEssence
    });
  }
  if (zone.requirePrestiges) {
    checks.push({
      label: `Prestiges ${prestiges}/${zone.requirePrestiges}`,
      met: prestiges >= zone.requirePrestiges
    });
  }
  const issues = zoneUnlockIssues(state, nextLockedIndex);
  const summary = issues.length
    ? `Next gate: ${zone.name} needs ${issues.join(" + ")}.`
    : `${zone.name} is unlocked and ready.`;
  return { summary, checks };
}

const ZONE_MASTERY_GEM_REWARD = 15;

// Premium currency (Gems) is only ever grantable through free gameplay
// sources right now — there is no real payment backend yet (see
// MONETIZATION-PLAN.md). This is one of those sources: a one-time Gem
// reward the first time a zone crosses 100% mastery. Track which zones
// already paid out so repeatedly re-crossing 100% can't farm Gems.
function checkZoneMasteryGemRewards(state) {
  if (!state.zoneMasteryGemsGranted || typeof state.zoneMasteryGemsGranted !== "object") {
    state.zoneMasteryGemsGranted = {};
  }
  for (const zone of ZONES) {
    if (zoneProgressFraction(state, zone.id) >= 1 && !state.zoneMasteryGemsGranted[zone.id]) {
      state.zoneMasteryGemsGranted[zone.id] = true;
      state.gems += ZONE_MASTERY_GEM_REWARD;
      log(state, `Zone Mastery! ${zone.name} fully mastered — +${ZONE_MASTERY_GEM_REWARD} Gems.`);
    }
  }
}

function normalizePinnedMetrics(state) {
  const validKeys = new Set(PINNABLE_METRICS.map((m) => m.key));
  const hasArray = Array.isArray(state.pinnedMetrics);
  const input = hasArray ? state.pinnedMetrics : ["recruitTokens", "recruitment"];
  const unique = [];
  for (const key of input) {
    if (validKeys.has(key) && !unique.includes(key)) unique.push(key);
    if (unique.length >= 24) break;
  }
  state.pinnedMetrics = unique;
}

function normalizePinnedPanels(state) {
  const valid = new Set(PINNABLE_PANELS);
  const hasArray = Array.isArray(state.pinnedPanels);
  const input = hasArray ? state.pinnedPanels : ["pinnedHud"];
  const unique = [];
  for (const id of input) {
    if (valid.has(id) && !unique.includes(id)) unique.push(id);
  }
  state.pinnedPanels = unique;
}

function normalizePinnedWidgets(state) {
  const valid = new Set(PINNABLE_WIDGETS);
  const input = Array.isArray(state.pinnedWidgets) ? state.pinnedWidgets : [];
  const unique = [];
  for (const id of input) {
    if (valid.has(id) && !unique.includes(id)) unique.push(id);
  }
  state.pinnedWidgets = unique;
}

function normalizePinnedDockOrder(state) {
  const allPinnedIds = new Set([
    ...state.pinnedPanels.map((id) => `panel:${id}`),
    ...state.pinnedWidgets.map((id) => `widget:${id}`)
  ]);
  const input = Array.isArray(state.pinnedDockOrder) ? state.pinnedDockOrder : [];
  const ordered = [];
  for (const id of input) {
    if (allPinnedIds.has(id) && !ordered.includes(id)) ordered.push(id);
  }
  for (const id of allPinnedIds) {
    if (!ordered.includes(id)) ordered.push(id);
  }
  state.pinnedDockOrder = ordered;
}

function metricValue(key, state, stats, enemy) {
  if (key === "wave") return String(state.wave);
  if (key === "highestWave") return String(state.highestWave);
  if (key === "zone") return ZONES[state.zoneIndex].name;
  if (key === "partySlots") return `${activePartySlots(state)} / 6`;
  if (key === "gold") return fmt(state.gold);
  if (key === "essence") return String(state.essence);
  if (key === "gems") return String(state.gems);
  if (key === "recruitTokens") return String(state.recruitTokens);
  if (key === "recruitment") return state.recruitTokens >= recruitCost(state) ? `Ready (${state.recruitTokens}/${recruitCost(state)})` : `Need ${recruitCost(state) - state.recruitTokens}`;
  if (key === "heroShards") return String(state.heroShards);
  if (key === "inventoryCount") return String(state.inventory.length);
  if (key === "partyPower") return fmt(stats.partyPower);
  if (key === "dps") return stats.dps.toFixed(1);
  if (key === "regen") return stats.regenPerSec.toFixed(2);
  if (key === "focus") return `${Math.floor(state.focusEnergy)} / ${FOCUS_MAX}`;
  if (key === "enemyHp") return `${fmt(enemy.hp)} / ${fmt(enemy.maxHp)}`;
  if (key === "kills") return String(state.totalKills);
  return "-";
}

function addPinnedMetric(state, key) {
  normalizePinnedMetrics(state);
  if (!PINNABLE_METRICS.some((m) => m.key === key)) return;
  if (state.pinnedMetrics.includes(key)) return;
  state.pinnedMetrics.push(key);
}

function removePinnedMetric(state, key) {
  normalizePinnedMetrics(state);
  state.pinnedMetrics = state.pinnedMetrics.filter((x) => x !== key);
}

function movePinnedMetric(state, key, direction) {
  normalizePinnedMetrics(state);
  const idx = state.pinnedMetrics.indexOf(key);
  if (idx < 0) return;
  const target = direction === "left" ? idx - 1 : idx + 1;
  if (target < 0 || target >= state.pinnedMetrics.length) return;
  const swap = state.pinnedMetrics[target];
  state.pinnedMetrics[target] = key;
  state.pinnedMetrics[idx] = swap;
}

function togglePanelPin(state, panelId) {
  normalizePinnedPanels(state);
  if (!PINNABLE_PANELS.includes(panelId)) return;
  if (state.pinnedPanels.includes(panelId)) {
    state.pinnedPanels = state.pinnedPanels.filter((x) => x !== panelId);
  } else {
    state.pinnedPanels.push(panelId);
  }
  normalizePinnedDockOrder(state);
}

function toggleWidgetPin(state, widgetId) {
  normalizePinnedWidgets(state);
  if (!PINNABLE_WIDGETS.includes(widgetId)) return;
  if (state.pinnedWidgets.includes(widgetId)) {
    state.pinnedWidgets = state.pinnedWidgets.filter((x) => x !== widgetId);
  } else {
    state.pinnedWidgets.push(widgetId);
  }
  normalizePinnedDockOrder(state);
}

function reorderPinnedDock(state, draggedId, targetId) {
  normalizePinnedDockOrder(state);
  const from = state.pinnedDockOrder.indexOf(draggedId);
  const to = state.pinnedDockOrder.indexOf(targetId);
  if (from < 0 || to < 0 || from === to) return;
  const next = [...state.pinnedDockOrder];
  next.splice(from, 1);
  next.splice(to, 0, draggedId);
  state.pinnedDockOrder = next;
}

function activePartySlots(state) {
  let slots = 2;
  for (const unlock of SLOT_UNLOCKS) {
    if (state.highestWave >= unlock.wave) slots = unlock.slots;
  }
  return slots;
}

function ensureEssencePlan(state) {
  const defaults = { attack: 0, defense: 0, regen: 0, ability: 0 };
  state.essenceSpend = Object.assign(defaults, state.essenceSpend || {});
  const keys = Object.keys(defaults);
  for (const key of keys) {
    const value = Number(state.essenceSpend[key]);
    state.essenceSpend[key] = Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  }
  if (state.prestigeMode !== "manual") state.prestigeMode = "auto";
  const spent = keys.reduce((sum, key) => sum + state.essenceSpend[key], 0);
  if (spent > state.essence) {
    let over = spent - state.essence;
    for (const key of ["ability", "regen", "defense", "attack"]) {
      if (over <= 0) break;
      const reduce = Math.min(over, state.essenceSpend[key]);
      state.essenceSpend[key] -= reduce;
      over -= reduce;
    }
  }
}

function essenceSpent(state) {
  ensureEssencePlan(state);
  return state.essenceSpend.attack + state.essenceSpend.defense + state.essenceSpend.regen + state.essenceSpend.ability;
}

function essenceAvailable(state) {
  return Math.max(0, state.essence - essenceSpent(state));
}

function addEssenceAllocation(state, bucket) {
  ensureEssencePlan(state);
  if (state.prestigeMode !== "manual") {
    log(state, "Switch to Manual prestige mode to allocate Essence.");
    return;
  }
  if (essenceAvailable(state) <= 0) {
    log(state, "No unspent Essence available.");
    return;
  }
  if (!(bucket in state.essenceSpend)) return;
  state.essenceSpend[bucket] += 1;
}

function refundEssenceAllocations(state) {
  ensureEssencePlan(state);
  state.essenceSpend = { attack: 0, defense: 0, regen: 0, ability: 0 };
}

function roleByKey(key) {
  return ROLES.find((r) => r.key === key) || ROLES[0];
}

function heroRoleType(hero) {
  if (hero.roleKey === "vanguard") return "tank";
  if (hero.roleKey === "mystic") return "healer";
  return "dps";
}

function normalizeFilterPrefs(state) {
  const validPartyFilters = new Set(["all", "tank", "healer", "dps"]);
  const validPartyQualityFilters = new Set(["all", ...HERO_RARITIES.map((r) => r.key)]);
  const validItemFilters = new Set(["all", "weapon", "armor", "charm"]);
  const validRarityFilters = new Set(["all", ...ITEM_RARITIES.map((r) => r.key)]);
  const validSortOrders = new Set(["newest", "oldest"]);
  if (!validPartyFilters.has(state.partyRoleFilter)) state.partyRoleFilter = "all";
  if (!validPartyQualityFilters.has(state.partyQualityFilter)) state.partyQualityFilter = "all";
  if (!validItemFilters.has(state.inventorySlotFilter)) state.inventorySlotFilter = "all";
  if (!validRarityFilters.has(state.inventoryRarityFilter)) state.inventoryRarityFilter = "all";
  if (!validSortOrders.has(state.inventorySortOrder)) state.inventorySortOrder = "newest";
}

function heroRarityByKey(key) {
  return HERO_RARITIES.find((r) => r.key === key) || HERO_RARITIES[0];
}

function heroRarityRank(hero) {
  const idx = HERO_RARITIES.findIndex((r) => r.key === hero.rarity);
  return idx >= 0 ? idx : 0;
}

function compareHeroesByQuality(a, b) {
  const rarityDiff = heroRarityRank(b) - heroRarityRank(a);
  if (rarityDiff !== 0) return rarityDiff;
  const powerDiff = heroPower(b) - heroPower(a);
  if (powerDiff !== 0) return powerDiff;
  return (b.id || 0) - (a.id || 0);
}

// Heroes snapshot their rarity multipliers at recruit time (dpsMult/hpMult/
// regenMult) so future balance patches to HERO_RARITIES can't retroactively
// change a hero you already own. This only falls back to a live table
// lookup for heroes saved before that snapshot existed.
function heroDpsMult(hero) {
  const base = typeof hero.dpsMult === "number" ? hero.dpsMult : heroRarityByKey(hero.rarity).dps;
  return base * heroAscensionMult(hero);
}

function heroHpMult(hero) {
  const base = typeof hero.hpMult === "number" ? hero.hpMult : heroRarityByKey(hero.rarity).hp;
  return base * heroAscensionMult(hero);
}

function heroRegenMult(hero) {
  const base = typeof hero.regenMult === "number" ? hero.regenMult : heroRarityByKey(hero.rarity).regen;
  return base * heroAscensionMult(hero);
}

// --- Hero Ascension (Hero Shards + Duplicate sink) ---
// Hero Shards (earned from duplicate recruits) previously had NO spend —
// a classic "dead currency" that idle-game economy design warns against:
// every resource needs an active sink or it just becomes pointless clutter.
// Ascension gives Shards real long-term purpose: permanently strengthen a
// specific hero you choose to invest in, with an exponentially rising cost
// per level (the same anti-inflation cost-curve pattern used by Upgrades).
//
// Ascension ALSO consumes duplicate copies of that exact hero (name + role +
// rarity), not just the generic Shard currency — the classic gacha "dupe
// fusion" pattern. Recruiting a duplicate now banks a dupe on the original
// hero (hero.dupeCount) in addition to the Shard payout, so Shards alone are
// never enough to ascend — you need copies of THAT specific hero too.
const HERO_ASCENSION_PERCENT_PER_LEVEL = 5;

function heroAscensionMult(hero) {
  const level = hero.ascensionLevel || 0;
  return 1 + (level * HERO_ASCENSION_PERCENT_PER_LEVEL) / 100;
}

function heroAscensionShardCost(hero) {
  const level = hero.ascensionLevel || 0;
  return Math.floor(20 * Math.pow(1.45, level));
}

function heroAscensionDupeCost(hero) {
  const level = hero.ascensionLevel || 0;
  return level + 1;
}

function ascendHero(state, heroId) {
  const hero = state.heroes.find((h) => h.id === heroId);
  if (!hero) return;
  const shardCost = heroAscensionShardCost(hero);
  const dupeCost = heroAscensionDupeCost(hero);
  const dupesOwned = hero.dupeCount || 0;
  if (dupesOwned < dupeCost) {
    log(state, `Need ${dupeCost} duplicate ${hero.name} (have ${dupesOwned}) to ascend.`);
    return;
  }
  if (state.heroShards < shardCost) {
    log(state, `Need ${shardCost} Hero Shards to ascend ${hero.name}.`);
    return;
  }
  state.heroShards -= shardCost;
  hero.dupeCount = dupesOwned - dupeCost;
  hero.ascensionLevel = (hero.ascensionLevel || 0) + 1;
  log(state, `${hero.name} ascended to level ${hero.ascensionLevel}! +${HERO_ASCENSION_PERCENT_PER_LEVEL}% stats, permanently.`);
}

// One-time migration for saves created before hero stat-snapshotting existed:
// bake in today's current rarity multipliers as that hero's permanent power
// level. After this runs once per hero, future balance changes to
// HERO_RARITIES can never retroactively affect that hero again — same
// grandfathering guarantee items already had.
function ensureHeroSnapshots(state) {
  if (!Array.isArray(state.heroes)) return;
  for (const hero of state.heroes) {
    if (typeof hero.dpsMult !== "number" || typeof hero.hpMult !== "number" || typeof hero.regenMult !== "number") {
      const rarity = heroRarityByKey(hero.rarity);
      hero.dpsMult = rarity.dps;
      hero.hpMult = rarity.hp;
      hero.regenMult = rarity.regen;
    }
  }
}

function itemScore(item) {
  if (!item) return 0;
  const affixScore = Array.isArray(item.affixes) ? item.affixes.reduce((sum, a) => sum + a.value, 0) * 4 : 0;
  return item.attack * 1.85 + item.hp * 0.11 + item.regen * 2.2 + affixScore;
}

function heroPower(hero) {
  const role = roleByKey(hero.roleKey);
  return hero.level * heroDpsMult(hero) * role.dps + hero.level * 0.45;
}

// Per-hero stat breakdown (same formulas calcStats sums across the party),
// used to show each hero's own DPS/HP/Regen contribution in the roster UI
// instead of just a single blended "Power" score.
function heroStatBreakdown(hero) {
  const role = roleByKey(hero.roleKey);
  const levelTerm = 4 + hero.level * 1.3;
  return {
    dps: levelTerm * heroDpsMult(hero) * role.dps,
    hp: (42 + hero.level * 13.5) * heroHpMult(hero) * role.hp,
    regen: (0.25 + hero.level * 0.045) * heroRegenMult(hero) * role.regen
  };
}

function activeHeroes(state) {
  const slots = activePartySlots(state);
  const selectedIds = Array.isArray(state.selectedHeroIds) ? state.selectedHeroIds : [];
  const selectedHeroes = [];
  const seen = new Set();
  for (const id of selectedIds) {
    const hero = state.heroes.find((h) => h.id === id);
    if (hero && !seen.has(hero.id)) {
      selectedHeroes.push(hero);
      seen.add(hero.id);
    }
    if (selectedHeroes.length >= slots) break;
  }

  if (selectedHeroes.length >= slots) {
    return selectedHeroes.slice(0, slots);
  }

  const remaining = [...state.heroes]
    .filter((h) => !seen.has(h.id))
    .sort((a, b) => heroPower(b) - heroPower(a));
  return selectedHeroes.concat(remaining.slice(0, slots - selectedHeroes.length));
}

function calcStats(state) {
  ensureEssencePlan(state);
  const party = activeHeroes(state);
  const equipAtk = (state.equipment.weapon?.attack || 0) + (state.equipment.armor?.attack || 0) + (state.equipment.charm?.attack || 0);
  const equipHp = (state.equipment.weapon?.hp || 0) + (state.equipment.armor?.hp || 0) + (state.equipment.charm?.hp || 0);
  const equipRegen = (state.equipment.weapon?.regen || 0) + (state.equipment.armor?.regen || 0) + (state.equipment.charm?.regen || 0);

  let heroDps = 0;
  let heroHp = 0;
  let heroRegen = 0;
  let totalLevels = 0;
  let vanguardCount = 0;
  let strikerCount = 0;
  let mysticCount = 0;
  let bestMystic = null;
  let bestStriker = null;
  let bulwarkPercent = 0;
  let healPowerPercent = 0;
  let critDamagePercent = 0;
  let guardianWrathPercent = 0;
  let hasGuardianAngel = false;
  let guardianAngelHpPercent = 0;
  let executionThresholdPercent = 0;
  let executionBonusPercent = 0;
  let executionHeroName = null;
  // Ascension skill accumulators (see ascensionSkillsForHero).
  let retaliatePercent = 0;
  let ironWillHpPercent = 0;
  let lastStandMitigationPercent = 0;
  let mysticHastePercent = 0;
  let reviveBlessingPercent = 0;
  let doubleStrikeChancePercent = 0;
  let frenzyPercent = 0;

  for (const hero of party) {
    const role = roleByKey(hero.roleKey);
    const levelTerm = 4 + hero.level * 1.3;
    heroDps += levelTerm * heroDpsMult(hero) * role.dps;
    heroHp += (42 + hero.level * 13.5) * heroHpMult(hero) * role.hp;
    heroRegen += (0.25 + hero.level * 0.045) * heroRegenMult(hero) * role.regen;
    totalLevels += hero.level;
    if (hero.roleKey === "vanguard") vanguardCount += 1;
    if (hero.roleKey === "striker") {
      strikerCount += 1;
      if (!bestStriker || hero.level > bestStriker.level) bestStriker = hero;
    }
    if (hero.roleKey === "mystic") {
      mysticCount += 1;
      if (!bestMystic || hero.level > bestMystic.level) bestMystic = hero;
    }
    // Epic+ heroes' named abilities (see rollHeroAbility) stack additively
    // across the active party — this is what makes a rare hero genuinely
    // more powerful than a common one of the same level, not just bigger
    // numbers on the same formula.
    if (hero.ability) {
      if (hero.ability.key === "bulwark") bulwarkPercent += hero.ability.percent;
      if (hero.ability.key === "greaterHeal") healPowerPercent += hero.ability.percent;
      if (hero.ability.key === "deadlyPrecision") critDamagePercent += hero.ability.percent;
    }
    // Uber/Godlike heroes' UNIQUE abilities (see rollHeroUniqueAbility) — a
    // distinct effect no lower rarity can ever have, on top of the ability above.
    if (hero.uniqueAbility) {
      if (hero.uniqueAbility.key === "guardianWrath") guardianWrathPercent += hero.uniqueAbility.value;
      if (hero.uniqueAbility.key === "guardianAngel") {
        hasGuardianAngel = true;
        guardianAngelHpPercent = Math.max(guardianAngelHpPercent, hero.uniqueAbility.value);
      }
      if (hero.uniqueAbility.key === "execution") {
        executionThresholdPercent = Math.max(executionThresholdPercent, hero.uniqueAbility.value.threshold);
        executionBonusPercent = Math.max(executionBonusPercent, hero.uniqueAbility.value.bonus);
        executionHeroName = hero.name;
      }
    }
    // Ascension skills (see ascensionSkillsForHero): unlocked at Ascension
    // milestone levels, stacking additively across the party just like the
    // base ability above.
    for (const skill of ascensionSkillsForHero(hero)) {
      if (skill.key === "retaliate") retaliatePercent += skill.percent;
      if (skill.key === "ironWill") ironWillHpPercent += skill.percent;
      if (skill.key === "lastStand") lastStandMitigationPercent += skill.percent;
      if (skill.key === "swiftMending") mysticHastePercent += skill.percent;
      if (skill.key === "overflowHeal") healPowerPercent += skill.percent;
      if (skill.key === "revivalBlessing") reviveBlessingPercent += skill.percent;
      if (skill.key === "huntersMark") critDamagePercent += skill.percent;
      if (skill.key === "doubleStrike") doubleStrikeChancePercent += skill.percent;
      if (skill.key === "frenzy") frenzyPercent += skill.percent;
    }
  }

  // Equipped item affixes (see rollItemAffixes) stack across weapon/armor/charm.
  let lifestealPercent = 0;
  let thornsPercent = guardianWrathPercent + retaliatePercent;
  let fortunePercent = 0;
  let hastePercent = 0;
  for (const slotKey of ["weapon", "armor", "charm"]) {
    const item = state.equipment[slotKey];
    if (!item || !Array.isArray(item.affixes)) continue;
    for (const affix of item.affixes) {
      if (affix.key === "lifesteal") lifestealPercent += affix.value;
      if (affix.key === "thorns") thornsPercent += affix.value;
      if (affix.key === "fortune") fortunePercent += affix.value;
      if (affix.key === "haste") hastePercent += affix.value;
      // Uber item unique: Vampiric Surge is both a lifesteal AND a thorns
      // effect at once. Godlike item unique: Aegis Core grants the same
      // party-wipe-insurance mechanic as the Mystic's Guardian Angel ability.
      if (affix.key === "vampiricSurge") {
        lifestealPercent += affix.value;
        thornsPercent += affix.value;
      }
      if (affix.key === "aegisCore") {
        hasGuardianAngel = true;
        guardianAngelHpPercent = Math.max(guardianAngelHpPercent, affix.value);
      }
    }
  }

  const avgLevel = party.length ? totalLevels / party.length : 1;
  const manual = state.prestigeMode === "manual";
  const attackPoints = manual ? state.essenceSpend.attack : state.essence;
  const defensePoints = manual ? state.essenceSpend.defense : state.essence;
  const regenPoints = manual ? state.essenceSpend.regen : state.essence;
  const abilityPoints = manual ? state.essenceSpend.ability : state.essence;
  const essenceAtk = 1 + (manual ? attackPoints * 0.055 : attackPoints * 0.03);
  const essenceDef = 1 + (manual ? defensePoints * 0.05 : defensePoints * 0.022);
  const regenBonus = manual ? regenPoints * 0.2 : regenPoints * 0.03;
  const abilityPower = 1 + (manual ? abilityPoints * 0.07 : abilityPoints * 0.03);
  const focusRegenBonus = manual ? abilityPoints * 0.14 : abilityPoints * 0.05;

  const stance = stanceProfile(state);
  const baseDps = (heroDps + state.upgrades.attack * 2.4 + equipAtk) * essenceAtk;
  const maxHp = (heroHp + 70 + state.upgrades.defense * 13 + equipHp) * essenceDef * (1 + ironWillHpPercent / 100);
  const baseRegenPerSec = heroRegen + 0.8 + state.upgrades.regen * 0.8 + equipRegen + regenBonus;
  const dps = baseDps * stance.dpsMult;
  const regenPerSec = baseRegenPerSec * stance.regenMult;
  const partyPower = dps * 1.4 + maxHp * 0.08 + regenPerSec * 4.5;

  // --- Role identity mechanics ---
  // Vanguards (tanks) passively mitigate incoming damage with diminishing
  // returns per additional tank (1st tank ~12%, 2nd stacks to ~23%, etc),
  // plus a flat bonus from any Bulwark ability on an Epic+ Vanguard. Capped
  // higher than the base-only cap so abilities can meaningfully push past it.
  const baseMitigation = vanguardCount > 0 ? 1 - Math.pow(0.88, vanguardCount) : 0;
  const mitigation = Math.min(0.9, Math.max(0, baseMitigation + bulwarkPercent / 100 + stance.mitigationBonus));

  // Mystics (healers) periodically channel a burst heal instead of just a
  // smoothed-in regen number, so healing reads as an actual healer action.
  // More/higher-level mystics heal more often and for more; Greater Heal
  // (Epic+ Mystic ability) scales the heal amount further. Haste affixes
  // speed up the cadence for every pulse-based role. Swift Mending (Mystic
  // Ascension skill) and Frenzy (Striker Ascension skill) further speed up
  // their own pulse only, on top of the shared gear Haste affix.
  const hasteMult = Math.max(0.4, 1 - hastePercent / 100);
  const healHasteMult = Math.max(0.4, 1 - (hastePercent + mysticHastePercent) / 100);
  const critHasteMult = Math.max(0.4, 1 - (hastePercent + frenzyPercent) / 100);
  const healPulseIntervalSec = mysticCount > 0 ? Math.max(1.5, (7 - mysticCount * 1.2) * healHasteMult) : 0;
  const healPulseAmount = mysticCount > 0 ? maxHp * (0.05 + mysticCount * 0.025 + bestMystic.level * 0.002) * (1 + healPowerPercent / 100) : 0;

  // Strikers (DPS) periodically land a visible critical strike burst on top
  // of steady DPS. Deadly Precision (Epic+ Striker ability) scales the crit
  // damage further.
  const critPulseIntervalSec = strikerCount > 0 ? Math.max(1.5, (6 - strikerCount * 1.1) * critHasteMult) : 0;
  const critPulseAmount = strikerCount > 0 ? dps * (1.2 + strikerCount * 0.35) * (1 + critDamagePercent / 100) : 0;

  return {
    dps,
    maxHp,
    regenPerSec,
    avgLevel,
    partyPower,
    runStance: stance.key,
    stanceLabel: stance.label,
    stanceLootBonus: stance.lootBonus,
    party,
    abilityPower,
    focusRegenBonus,
    vanguardCount,
    strikerCount,
    mysticCount,
    mitigation,
    bulwarkPercent,
    healPulseIntervalSec,
    healPulseAmount,
    healPowerPercent,
    healerName: bestMystic ? bestMystic.name : null,
    critPulseIntervalSec,
    critPulseAmount,
    critDamagePercent,
    strikerName: bestStriker ? bestStriker.name : null,
    lifestealPercent,
    thornsPercent,
    fortunePercent,
    hastePercent,
    guardianWrathPercent,
    hasGuardianAngel,
    guardianAngelHpPercent,
    executionThresholdPercent,
    executionBonusPercent,
    executionHeroName,
    lastStandMitigationPercent,
    reviveBlessingPercent,
    doubleStrikeChancePercent
  };
}

function upgradeCost(kind, level) {
  if (kind === "attack") return Math.floor(25 * Math.pow(1.35, level));
  if (kind === "defense") return Math.floor(30 * Math.pow(1.38, level));
  return Math.floor(40 * Math.pow(1.42, level));
}

function projectUpgradeStats(state, kind) {
  const projectedState = {
    ...state,
    upgrades: {
      ...state.upgrades,
      [kind]: (state.upgrades[kind] || 0) + 1
    }
  };
  return calcStats(projectedState);
}

function signedFixed(value, digits = 1) {
  return `${value >= 0 ? "+" : ""}${value.toFixed(digits)}`;
}

function signedPercentFromMultiplier(multiplier) {
  const delta = (multiplier - 1) * 100;
  return `${delta >= 0 ? "+" : ""}${Math.round(delta)}%`;
}

function heroRoleGlyph(hero) {
  if (hero.roleKey === "vanguard") return "V";
  if (hero.roleKey === "mystic") return "M";
  return "S";
}

function formatSecondsCompact(seconds) {
  if (!Number.isFinite(seconds)) return "stable";
  if (seconds >= 60) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.max(0, Math.round(seconds % 60));
    return `${mins}m ${secs}s`;
  }
  return `${seconds.toFixed(1)}s`;
}

function zoneOutlook(zone) {
  if (!zone) return "Zone outlook unavailable.";
  return `Zone outlook: rewards x${zone.rewardMult.toFixed(2)} | enemies x${zone.hpMult.toFixed(2)} HP / x${zone.dpsMult.toFixed(2)} DPS.`;
}

function zoneRouteRecommendation(state, stats, enemy) {
  const gate = nextZoneGateDetails(state);
  const pressure = pressureOutlook(state, stats, enemy);

  for (let idx = state.zoneIndex + 1; idx < ZONES.length; idx++) {
    if (isZoneUnlocked(state, idx)) {
      const nextZone = ZONES[idx];
      if (pressure.tier === "critical" || pressure.tier === "risky") {
        return `Route: stay here and stabilize before entering ${nextZone.name}; current pressure is ${pressure.summary.toLowerCase()}.`;
      }
      return `Route: enter ${nextZone.name} now for x${nextZone.rewardMult.toFixed(2)} rewards; the next gate is open.`;
    }
  }

  if (gate.checks.length) {
    const missing = gate.checks.filter((check) => !check.met);
    if (missing.length) {
      if (pressure.tier === "critical" || pressure.tier === "risky") {
        return `Route: stabilize in the current zone first; next gate needs ${missing.map((check) => check.label).join(" + ")}.`;
      }
      return `Route: farm here toward ${gate.checks[0] ? missing.map((check) => check.label).join(" + ") : "the next gate"}; maintain rewards while preparing for the unlock.`;
    }
  }

  return "Route: continue pushing the current route and bank resources for the next spike.";
}

function nextRunDecision(state, stats, enemy) {
  const pressure = pressureOutlook(state, stats, enemy);
  const hpRatio = Math.max(0, Math.min(1, state.partyHp / Math.max(1, stats.maxHp)));

  if (pressure.tier === "critical" || pressure.tier === "risky") {
    return {
      tone: "risk",
      action: "Recover and stabilize",
      reason: `Party is at ${Math.round(hpRatio * 100)}% HP. Use Defensive stance and Camp Recovery before risking the next gate.`
    };
  }

  if (pressure.tier === "advantage") {
    let openNextZone = null;
    for (let idx = state.zoneIndex + 1; idx < ZONES.length; idx++) {
      if (isZoneUnlocked(state, idx)) {
        openNextZone = ZONES[idx];
        break;
      }
    }
    if (openNextZone) {
      return {
        tone: "push",
        action: "Push the open route",
        reason: "Pressure is favorable and the next unlock is ready; spend the advantage now rather than letting it fade."
      };
    }
    return {
      tone: "push",
      action: "Push tempo",
      reason: "You have favorable fight pressure. Use Aggressive stance or Rally Strike, then bank a portion of Gold for the next tier."
    };
  }

  const atkCost = upgradeCost("attack", state.upgrades.attack);
  const defCost = upgradeCost("defense", state.upgrades.defense);
  const regCost = upgradeCost("regen", state.upgrades.regen);
  const nextCost = Math.min(atkCost, defCost, regCost);
  if (state.gold >= nextCost) {
    return {
      tone: "push",
      action: "Spend on the next upgrade",
      reason: "Resources are ready to improve tempo or survival now; keeping Gold idle does not change the current pressure."
    };
  }

  return {
    tone: "balanced",
    action: "Balance and bank",
    reason: `Maintain this route while saving Gold. Your next upgrade is ${fmt(nextCost - state.gold)} Gold away.`
  };
}

function pressureOutlook(state, stats, enemy) {
  if (!enemy) {
    return {
      tier: "stable",
      summary: "Steady",
      detail: "No active enemy in sight.",
      hint: "Resume the run to evaluate current pressure.",
      consequence: "No immediate fight risk; keep resources available for the next upgrade."
    };
  }
  const hpRatio = Math.max(0, Math.min(1, state.partyHp / Math.max(1, stats.maxHp)));
  const isCritical = hpRatio < 0.3;
  const effectiveMitigation =
    isCritical && stats.lastStandMitigationPercent > 0
      ? Math.min(0.95, stats.mitigation + stats.lastStandMitigationPercent / 100)
      : stats.mitigation;
  const incomingPerSec = enemy.dps * (1 - effectiveMitigation);
  const lifestealPerSec = stats.dps * (stats.lifestealPercent / 100);
  const pulsePerSec = stats.mysticCount > 0 && stats.healPulseIntervalSec > 0
    ? (stats.healPulseAmount * (isCritical && stats.reviveBlessingPercent > 0 ? (1 + stats.reviveBlessingPercent / 100) : 1)) /
      stats.healPulseIntervalSec
    : 0;
  const sustainPerSec = stats.regenPerSec + lifestealPerSec + pulsePerSec;
  const netDrainPerSec = incomingPerSec - sustainPerSec;
  const timeToRoute = netDrainPerSec > 0 ? state.partyHp / netDrainPerSec : Number.POSITIVE_INFINITY;
  const thornsDps = enemy.dps * (stats.thornsPercent / 100);
  const critPulseDps = stats.strikerCount > 0 && stats.critPulseIntervalSec > 0
    ? stats.critPulseAmount / stats.critPulseIntervalSec
    : 0;
  const enemyBurnPerSec = Math.max(0.1, stats.dps + thornsDps + critPulseDps);
  const timeToWin = enemy.hp / enemyBurnPerSec;

  let tier = "stable";
  let summary = "Holding";
  if (netDrainPerSec <= 0) {
    tier = timeToWin <= 8 ? "advantage" : "stable";
    summary = tier === "advantage" ? "Advantage" : "Holding";
  } else if (timeToWin <= timeToRoute * 0.75) {
    tier = "advantage";
    summary = "Advantage";
  } else if (timeToWin <= timeToRoute) {
    tier = "strained";
    summary = "Strained";
  } else if (timeToRoute <= 10) {
    tier = "critical";
    summary = "Critical";
  } else {
    tier = "risky";
    summary = "Risky";
  }

  let hint = "Balanced pace: decide between tempo push and banking resources.";
  let consequence = "Fight is sustainable; keep farming while saving for the next upgrade threshold.";
  if (tier === "advantage") {
    hint = "You can push tempo now; consider banking gold for the next cost spike.";
    consequence = "Likely win before collapse; keep tempo, then bank gold for the next cost spike.";
  } else if (tier === "strained") {
    hint = "Close tradeoff: one survival upgrade or a stance shift can flip this fight.";
    consequence = "Close fight: Defensive stance may preserve the run, at the cost of damage and loot tempo.";
  } else if (tier === "risky") {
    hint = "Pressure rising: Defensive stance or Guard/Recovery buys safer run momentum.";
    consequence = "Enemy may outlast the party; trade faster rewards for a safer run with Defensive stance.";
  } else if (tier === "critical") {
    hint = "Collapse risk: spend now on survival and avoid greedy stance choices.";
    consequence = "Wipe risk is immediate; prioritize survival over loot and tempo.";
  }

  return {
    tier,
    summary,
    detail: `Enemy burn ${formatSecondsCompact(timeToWin)} vs route ${formatSecondsCompact(timeToRoute)}.`,
    hint,
    consequence
  };
}

function createEnemy(state) {
  const zone = ZONES[state.zoneIndex];
  const enemyLevel = state.wave + state.zoneIndex * 12;
  const elite = state.wave % 10 === 0;
  const objective = state.wave % 25 === 0;
  const depthTier = Math.floor(state.wave / 60);
  const depthPressure = 1 + depthTier * 0.16 + state.zoneIndex * 0.09;
  const hp = (36 + enemyLevel * 19) * zone.hpMult * depthPressure * (elite ? 4.45 : 1) * (objective ? 1.75 : 1);
  const dps = (3 + enemyLevel * 1.42) * zone.dpsMult * (1 + depthTier * 0.14 + state.zoneIndex * 0.08) * (elite ? 2.45 : 1) * (objective ? 1.35 : 1);
  const gold = (8 + enemyLevel * 3.2) * zone.rewardMult * (1 + depthTier * 0.11) * (elite ? 5.4 : 1) * (objective ? 2.3 : 1);
  const xp = (7 + enemyLevel * 2.3) * (1 + depthTier * 0.1) * (elite ? 3.25 : 1) * (objective ? 2.15 : 1);
  const tokenDrop = objective ? 3 : elite ? 1 : 0;
  const prefix = ENEMY_PREFIXES[Math.floor(Math.random() * ENEMY_PREFIXES.length)];
  const type = ENEMY_TYPES[Math.floor(Math.random() * ENEMY_TYPES.length)];
  const name = objective ? `Warlord ${prefix} ${type}` : elite ? `Elite ${prefix} ${type}` : `${prefix} ${type}`;
  return { name, hp, maxHp: hp, dps, rewardGold: gold, rewardXp: xp, elite, objective, tokenDrop };
}

function enemySketchClass(enemy) {
  const lowered = String(enemy?.name || "").toLowerCase();
  let typeClass = "type-raider";
  if (lowered.includes("brute")) typeClass = "type-brute";
  else if (lowered.includes("sorcerer")) typeClass = "type-sorcerer";
  else if (lowered.includes("stalker")) typeClass = "type-stalker";
  else if (lowered.includes("howler")) typeClass = "type-howler";
  const eliteClass = enemy?.elite ? "elite boss-aura" : "";
  return `${typeClass} ${eliteClass}`.trim();
}

function rarityForWave(state) {
  const wave = state.wave || 0;
  const zoneDepth = state.zoneIndex || 0;
  const boost = Math.min(34, Math.floor(wave / 7) + zoneDepth * 2 + Math.floor((state.highestWave || 0) / 90));
  const allowUber = uberItemUnlocked(state);
  const allowGodlike = godlikeItemUnlocked(state);
  const adjusted = ITEM_RARITIES.map((r) => {
    let w = r.weight;
    if (r.key === "common") w -= boost * 1.25;
    if (r.key === "uncommon") w += boost * 0.2;
    if (r.key === "rare") w += boost * 0.52;
    if (r.key === "epic") w += boost * 0.29;
    if (r.key === "legendary") w += boost * 0.17;
    if (r.key === "mythic") w += boost * 0.08;
    if (r.key === "uber") {
      w = allowUber ? Math.min(0.012, 0.0012 + Math.max(0, wave - 240) * 0.000012) : 0;
    }
    if (r.key === "godlike") {
      w = allowGodlike ? Math.min(0.0012, 0.00005 + Math.max(0, wave - 400) * 0.0000012) : 0;
    }
    const minWeight = r.key === "godlike" ? 0.00001 : r.key === "uber" ? 0.0001 : 0.08;
    const weighted = Math.max(minWeight, w);
    return { ...r, weight: r.key === "uber" || r.key === "godlike" ? w : weighted };
  });
  return weightedPick(adjusted, (r) => r.weight);
}

function generateItem(state) {
  const slot = weightedPick(
    [{ slot: "weapon", w: 0.36 }, { slot: "armor", w: 0.36 }, { slot: "charm", w: 0.28 }],
    (x) => x.w
  ).slot;
  let rarity;
  if (Math.random() < godlikeItemChance(state)) {
    rarity = ITEM_RARITIES.find((r) => r.key === "godlike") || ITEM_RARITIES[ITEM_RARITIES.length - 1];
  } else if (Math.random() < uberItemChance(state)) {
    rarity = ITEM_RARITIES.find((r) => r.key === "uber") || ITEM_RARITIES[ITEM_RARITIES.length - 1];
  } else {
    rarity = rarityForWave(state);
  }
  const zone = ZONES[state.zoneIndex];
  const depthPower = 1 + Math.floor((state.wave || 0) / 70) * 0.12 + (state.zoneIndex || 0) * 0.08;
  const basePower = (state.wave * 1.6 + zone.rewardMult * 8) * rarity.power * depthPower;
  let attack = 0;
  let hp = 0;
  let regen = 0;

  if (slot === "weapon") {
    attack = Math.round(basePower * 0.52);
    hp = Math.round(basePower * 0.12);
  } else if (slot === "armor") {
    hp = Math.round(basePower * 2.6);
    attack = Math.round(basePower * 0.16);
  } else {
    regen = Math.round(basePower * 0.05 * 100) / 100;
    hp = Math.round(basePower * 0.66);
    attack = Math.round(basePower * 0.22);
  }

  const prefix = ITEM_PREFIXES[Math.floor(Math.random() * ITEM_PREFIXES.length)];
  const suffix = ITEM_SUFFIXES[Math.floor(Math.random() * ITEM_SUFFIXES.length)];
  const itemName = `${prefix} ${SLOT_LABELS[slot]} of the ${suffix}`;
  const sellValue = Math.max(2, Math.floor(basePower * rarity.sell));

  return {
    id: state.nextItemId++,
    name: itemName,
    slot,
    rarity: rarity.key,
    rarityName: rarity.name,
    rarityClass: rarity.colorClass,
    attack,
    hp,
    regen,
    sellValue,
    power: basePower,
    // Rare+ items roll real combat affixes (see rollItemAffixes). Baked in
    // at drop time, same as every other item stat, so they're permanent.
    // Uber/Godlike items ALSO guarantee one extra unique affix (see
    // rollItemUniqueAffix) on top of the normal rolls — a signature effect
    // no lower rarity item can ever carry.
    affixes: (() => {
      const affixes = rollItemAffixes(rarity.key);
      const unique = rollItemUniqueAffix(rarity.key);
      if (unique) affixes.push({ ...unique, isUnique: true });
      return affixes;
    })()
  };
}

function log(state, message, quiet = false) {
  if (quiet) return;
  state.logs.unshift(`[${new Date().toLocaleTimeString()}] ${message}`);
  if (state.logs.length > MAX_LOG_LINES) state.logs.pop();
}

function equipmentFortunePercent(state) {
  let total = 0;
  for (const slotKey of ["weapon", "armor", "charm"]) {
    const item = state.equipment[slotKey];
    if (!item || !Array.isArray(item.affixes)) continue;
    for (const affix of item.affixes) {
      if (affix.key === "fortune") total += affix.value;
    }
  }
  return total;
}

function tryDropLoot(state, enemy, quiet = false) {
  let chance = 0.18 + Math.min(0.29, state.wave * 0.0038) + Math.min(0.14, state.zoneIndex * 0.025);
  if (enemy.elite) chance += 0.35;
  if (enemy.objective) chance += 0.2;
  chance += stanceProfile(state).lootBonus;
  // Fortune affix (equipped gear): a straightforward +loot drop chance,
  // not a rarity-odds change — keeps the carefully-tuned Uber/Godlike odds
  // (and the anti-pay-to-win guardrails in MONETIZATION-PLAN.md) untouched.
  chance += equipmentFortunePercent(state) / 100;
  chance = Math.min(0.97, chance);
  if (Math.random() > chance) return;

  const item = generateItem(state);
  state.inventory.unshift(item);
  if (state.inventory.length > 70) state.inventory.pop();
  log(state, `Loot: ${item.rarityName} ${item.name}`, quiet);
  if (item.rarity === "godlike") {
    log(state, "GODLIKE DROP!!! A legend-tier item has fallen into your hands!", quiet);
  } else if (item.rarity === "uber") {
    log(state, "JACKPOT! Ultra-rare Uber Relic drop!", quiet);
  }

  if (state.autoEquip) {
    const current = state.equipment[item.slot];
    if (itemScore(item) > itemScore(current)) {
      state.equipment[item.slot] = item;
      state.inventory = state.inventory.filter((i) => i.id !== item.id);
      if (current) state.inventory.unshift(current);
      log(state, `Auto-equipped ${item.name}`, quiet);
    }
  }
}

function gainHeroXp(state, amount, quiet = false) {
  const party = activeHeroes(state);
  if (!party.length) return;
  const share = amount / party.length;
  for (const hero of party) {
    hero.xp += share;
    while (hero.xp >= hero.xpToNext) {
      hero.xp -= hero.xpToNext;
      hero.level += 1;
      hero.xpToNext = Math.floor(hero.xpToNext * 1.22 + 10);
      log(state, `${hero.name} reached level ${hero.level}.`, quiet);
    }
  }
}

function maybeUnlockPartySlot(state, quiet = false) {
  const slots = activePartySlots(state);
  const justReached = SLOT_UNLOCKS.find((x) => x.slots === slots && x.wave === state.highestWave);
  if (justReached) {
    log(state, `Party expanded: ${slots} active hero slots unlocked.`, quiet);
  }
}

function awardEnemyDefeat(state, enemy, quiet = false) {
  state.gold += Math.floor(enemy.rewardGold);
  gainHeroXp(state, Math.floor(enemy.rewardXp), quiet);
  state.totalKills += 1;
  state.wave += 1;
  // Guardian Angel / Aegis Core (see calcStats) only saves the party once
  // PER WAVE — refresh that guard every time a new wave begins.
  state.guardianAngelUsedThisWave = false;
  ensureZoneBestWaves(state);
  state.zoneBestWaves[state.zoneIndex] = Math.max(state.zoneBestWaves[state.zoneIndex] || 0, state.wave);
  if (state.wave > state.highestWave) {
    state.highestWave = state.wave;
    maybeUnlockPartySlot(state, quiet);
  }
  if (enemy.tokenDrop > 0) {
    state.recruitTokens += enemy.tokenDrop;
    log(state, `Found ${enemy.tokenDrop} Recruit Token.`, quiet);
  }
  tryDropLoot(state, enemy, quiet);
  state.currentEnemy = null;
}

function simulateTick(state, dt, quiet = false) {
  const stats = calcStats(state);
  if (state.partyHp <= 0 || state.partyHp > stats.maxHp) {
    state.partyHp = stats.maxHp;
  }
  state.focusEnergy = Math.min(FOCUS_MAX, state.focusEnergy + (FOCUS_REGEN_PER_SEC + stats.focusRegenBonus) * dt);
  if (state.clickCombo > 0 && Date.now() - state.lastManualClickAt > 2500) {
    state.clickCombo = 0;
  }

  if (!state.running) {
    state.partyHp = Math.min(stats.maxHp, state.partyHp + stats.regenPerSec * dt);
    return;
  }

  if (!state.currentEnemy) {
    state.currentEnemy = createEnemy(state);
  }

  const enemy = state.currentEnemy;
  enemy.hp -= stats.dps * dt;
  const isCritical = state.partyHp / stats.maxHp < 0.3;
  state.partyHp = Math.min(stats.maxHp, state.partyHp + stats.regenPerSec * dt);
  // Vanguards (tanks) passively mitigate incoming damage — see calcStats.
  // Last Stand (Vanguard Ascension skill) adds extra mitigation only while
  // the party is critically low (below 30% HP) — a comeback mechanic, not a
  // permanent buff.
  const effectiveMitigation =
    isCritical && stats.lastStandMitigationPercent > 0
      ? Math.min(0.95, stats.mitigation + stats.lastStandMitigationPercent / 100)
      : stats.mitigation;
  state.partyHp -= enemy.dps * dt * (1 - effectiveMitigation);

  // Lifesteal affix (equipped gear): continuously heals the party for a
  // percent of DPS dealt, every tick — an always-on effect rather than a
  // pulse, matching its "leeching" flavor.
  if (stats.lifestealPercent > 0) {
    state.partyHp = Math.min(stats.maxHp, state.partyHp + stats.dps * (stats.lifestealPercent / 100) * dt);
  }
  // Thorns affix (equipped gear): continuously reflects a percent of
  // incoming enemy damage back onto the enemy, every tick.
  if (stats.thornsPercent > 0) {
    enemy.hp -= enemy.dps * (stats.thornsPercent / 100) * dt;
  }

  // Mystics (healers) periodically land a visible burst heal on top of the
  // steady regen trickle, so healing reads as an actual healer doing work
  // instead of just a smoothed number. No mystics active = no pulse.
  if (stats.mysticCount > 0) {
    state.healPulseTimer += dt;
    if (state.healPulseTimer >= stats.healPulseIntervalSec) {
      state.healPulseTimer -= stats.healPulseIntervalSec;
      const before = state.partyHp;
      // Revival Blessing (Mystic Ascension skill): heal pulses hit harder
      // while the party is critically low (below 30% HP) — a comeback heal.
      const pulseAmount =
        isCritical && stats.reviveBlessingPercent > 0
          ? stats.healPulseAmount * (1 + stats.reviveBlessingPercent / 100)
          : stats.healPulseAmount;
      state.partyHp = Math.min(stats.maxHp, state.partyHp + pulseAmount);
      const healed = state.partyHp - before;
      if (healed > 0.5) {
        log(state, `${stats.healerName} channels a healing pulse, restoring ${Math.floor(healed)} HP.`, quiet);
      }
    }
  } else {
    state.healPulseTimer = 0;
  }

  // Strikers (DPS) periodically land a visible critical strike burst on top
  // of steady DPS, so damage-dealing reads as an actual striker doing work.
  if (stats.strikerCount > 0) {
    state.critPulseTimer += dt;
    if (state.critPulseTimer >= stats.critPulseIntervalSec) {
      state.critPulseTimer -= stats.critPulseIntervalSec;
      enemy.hp -= stats.critPulseAmount;
      log(state, `${stats.strikerName} lands a critical strike for ${Math.floor(stats.critPulseAmount)} damage!`, quiet);
      // Double Strike (Striker Ascension skill): a chance to immediately
      // land a second crit pulse on top of the one above.
      if (stats.doubleStrikeChancePercent > 0 && Math.random() * 100 < stats.doubleStrikeChancePercent) {
        enemy.hp -= stats.critPulseAmount;
        log(state, `${stats.strikerName} triggers Double Strike for an extra ${Math.floor(stats.critPulseAmount)} damage!`, quiet);
      }
    }
  } else {
    state.critPulseTimer = 0;
  }

  // Execution (Uber/Godlike Striker unique): a bonus finishing strike once
  // an enemy drops below a health threshold — a distinct "burst it down"
  // moment, separate from the regular crit pulse. Once per enemy.
  if (stats.executionThresholdPercent > 0 && enemy.hp > 0 && !enemy.executed) {
    if (enemy.hp / enemy.maxHp <= stats.executionThresholdPercent / 100) {
      enemy.executed = true;
      const executeDamage = enemy.maxHp * (stats.executionBonusPercent / 100);
      enemy.hp -= executeDamage;
      log(state, `${stats.executionHeroName} executes the weakened ${enemy.name} for ${Math.floor(executeDamage)} bonus damage!`, quiet);
    }
  }

  if (state.partyHp <= 0) {
    // Guardian Angel (Uber/Godlike Mystic unique) or Aegis Core (Godlike
    // item unique): once per wave, the party survives a killing blow
    // instead of being wiped back to wave 0.
    if (stats.hasGuardianAngel && !state.guardianAngelUsedThisWave) {
      state.guardianAngelUsedThisWave = true;
      state.partyHp = stats.maxHp * (stats.guardianAngelHpPercent / 100);
      log(state, `A guardian ward shatters, saving the party from total defeat! Revived at ${Math.round(stats.guardianAngelHpPercent)}% HP.`, quiet);
    } else {
      state.partyHp = 0;
      state.wave = 0;
      state.currentEnemy = null;
      state.clickCombo = 0;
      log(state, "Your party was routed and sent back to wave 0.", quiet);
      return;
    }
  }

  if (enemy.hp <= 0) {
    awardEnemyDefeat(state, enemy, quiet);
  }
}

function prestigeGain(state) {
  return Math.max(0, Math.floor((state.highestWave - 20) / 5));
}

function performPrestige(state) {
  const gain = prestigeGain(state);
  if (gain <= 0) return false;
  const nextPrestigeCount = (state.totalPrestiges || 0) + 1;
  const previousProfile = state.profileName;
  const carriedEssence = state.essence + gain;
  const carryTokens = state.recruitTokens + Math.floor(gain / 2);
  const keepLogs = state.logs.slice(0, 20);
  const carryShards = state.heroShards + Math.floor(gain / 3);
  // Gems are the premium currency (see MONETIZATION-PLAN.md) — they must
  // never be wiped by a prestige reset, paid-for or earned-for-free alike.
  // Prestige also grants a small, diminishing free Gem trickle.
  const gemGain = Math.max(1, Math.floor(gain / 10));
  const carriedGems = (state.gems || 0) + gemGain;
  const preservedZoneMasteryGems = Object.assign({}, state.zoneMasteryGemsGranted || {});
  const preservedHeroes = [...state.heroes];
  const preservedMode = state.prestigeMode;
  const preservedEssenceSpend = Object.assign({ attack: 0, defense: 0, regen: 0, ability: 0 }, state.essenceSpend || {});
  Object.assign(state, baseState(previousProfile));
  state.essence = carriedEssence;
  state.recruitTokens = carryTokens;
  state.heroShards = carryShards;
  state.gems = carriedGems;
  state.totalPrestiges = nextPrestigeCount;
  state.zoneMasteryGemsGranted = preservedZoneMasteryGems;
  state.heroes = preservedHeroes;
  state.prestigeMode = preservedMode;
  state.essenceSpend = preservedEssenceSpend;
  ensureEssencePlan(state);
  state.logs = keepLogs;
  log(state, `Prestige complete (#${state.totalPrestiges}). Gained ${gain} Echo Essence, +${gemGain} Gems.`);
  normalizePrestigeProgress(state);
  save(state);
  return true;
}

function manualStrike(state) {
  if (!state.running) {
    log(state, "Resume the run to use Rally Strike.");
    return;
  }
  if (state.focusEnergy < FOCUS_STRIKE_COST) {
    log(state, "Not enough Focus Energy for Rally Strike.");
    return;
  }
  if (!state.currentEnemy) {
    state.currentEnemy = createEnemy(state);
  }

  const now = Date.now();
  state.clickCombo = now - state.lastManualClickAt <= 1500 ? Math.min(20, state.clickCombo + 1) : 1;
  state.lastManualClickAt = now;
  state.manualClicks += 1;
  state.focusEnergy -= FOCUS_STRIKE_COST;

  const stats = calcStats(state);
  const comboMult = 1 + state.clickCombo * 0.12;
  const strikeDamage = stats.dps * 1.75 * comboMult * stats.abilityPower;
  const strikeGold = Math.max(1, Math.floor((2 + state.wave * 0.18) * comboMult));
  const strikeXp = Math.max(1, Math.floor(strikeGold * 0.8));

  state.currentEnemy.hp -= strikeDamage;
  state.gold += strikeGold;
  gainHeroXp(state, strikeXp);

  if (state.currentEnemy.hp <= 0) {
    awardEnemyDefeat(state, state.currentEnemy);
    log(state, `Rally Strike finished the enemy (combo x${state.clickCombo}).`);
  }
}

// --- Gem Store (premium currency sinks) ---
// Gems are the planned app-store premium currency (see MONETIZATION-PLAN.md).
// Every sink here is a *convenience/speed-up*, never a stat ceiling only
// payers can reach — a free player earns the same Gems slowly via Prestige
// and Zone Mastery and can use them exactly the same way.
const FOCUS_REFILL_GEM_COST = 5;
const GUARANTEED_RARE_RECRUIT_GEM_COST = 20;

function refillFocusWithGems(state) {
  if (state.focusEnergy >= FOCUS_MAX) {
    log(state, "Focus Energy is already full.");
    return;
  }
  if (state.gems < FOCUS_REFILL_GEM_COST) {
    log(state, `Need ${FOCUS_REFILL_GEM_COST} Gems to refill Focus Energy.`);
    return;
  }
  state.gems -= FOCUS_REFILL_GEM_COST;
  state.focusEnergy = FOCUS_MAX;
  log(state, `Spent ${FOCUS_REFILL_GEM_COST} Gems to refill Focus Energy.`);
}

function duplicateShardGain(rarityKey) {
  return rarityKey === "godlike" ? 150 : rarityKey === "uber" ? 70 : rarityKey === "mythic" ? 25 : rarityKey === "legendary" ? 12 : 5;
}

// Feeding a duplicate recruit now banks a dupe on the ORIGINAL hero (used by
// Ascension, see heroAscensionDupeCost) in addition to the Shard payout.
function applyDuplicateRecruit(state, duplicate, rarityKey) {
  const shardGain = duplicateShardGain(rarityKey);
  state.heroShards += shardGain;
  duplicate.dupeCount = (duplicate.dupeCount || 0) + 1;
  return shardGain;
}

function recruitGuaranteedRare(state) {
  if (state.gems < GUARANTEED_RARE_RECRUIT_GEM_COST) {
    log(state, `Need ${GUARANTEED_RARE_RECRUIT_GEM_COST} Gems for a guaranteed-rare recruit.`);
    return;
  }
  state.gems -= GUARANTEED_RARE_RECRUIT_GEM_COST;
  const hero = buildHero(state, null, { excludeCommon: true });
  const duplicate = state.heroes.find((h) => h.name === hero.name && h.roleKey === hero.roleKey && h.rarity === hero.rarity);
  if (duplicate) {
    const shardGain = applyDuplicateRecruit(state, duplicate, hero.rarity);
    log(state, `Gem recruit was a duplicate of ${duplicate.name} — +${shardGain} Hero Shards, +1 dupe (now ${duplicate.dupeCount}).`);
    return;
  }
  state.heroes.push(hero);
  log(state, `Gem recruit: ${hero.rarityName} ${hero.roleName} ${hero.name}.`);
  if (hero.rarity === "godlike") {
    log(state, "GODLIKE PULL!!! You recruited a Godlike hero!");
  } else if (hero.rarity === "uber") {
    log(state, "ULTRA PULL! You recruited an Uber hero.");
  }
}

function recruitCost(state) {
  const heroCount = state && Array.isArray(state.heroes) ? state.heroes.length : 0;
  // Recruiting starts cheap but gets pricier as your roster grows, so token
  // income can't just be dumped into an endless pile of heroes. +1 token
  // every 10 unique heroes recruited (duplicates don't raise the cost).
  return 1 + Math.floor(heroCount / 10);
}

function estimateAffordableRecruits(state) {
  let tokens = state.recruitTokens;
  let heroCount = state.heroes.length;
  let count = 0;
  while (count < 5000) {
    const cost = 1 + Math.floor(heroCount / 10);
    if (tokens < cost) break;
    tokens -= cost;
    heroCount += 1; // pessimistic: assumes every pull is a new unique hero
    count += 1;
  }
  return count;
}

function recruitOne(state, quiet) {
  const cost = recruitCost(state);
  if (state.recruitTokens < cost) return null;
  state.recruitTokens -= cost;
  const hero = buildHero(state);
  const duplicate = state.heroes.find((h) => h.name === hero.name && h.roleKey === hero.roleKey && h.rarity === hero.rarity);
  if (duplicate) {
    const shardGain = applyDuplicateRecruit(state, duplicate, hero.rarity);
    if (!quiet) log(state, `Duplicate recruit of ${duplicate.name} — +${shardGain} Hero Shards, +1 dupe (now ${duplicate.dupeCount}).`);
    return { type: "duplicate", shardGain };
  }
  state.heroes.push(hero);
  if (!quiet) {
    log(state, `Recruited ${hero.rarityName} ${hero.roleName} ${hero.name}.`);
    if (hero.rarity === "godlike") {
      log(state, "GODLIKE PULL!!! You recruited a Godlike hero!");
    } else if (hero.rarity === "uber") {
      log(state, "ULTRA PULL! You recruited an Uber hero.");
    }
  }
  return { type: "new", hero };
}

function recruitMultiple(state, count) {
  // Cost rises as the roster grows (see recruitCost), so we can't
  // pre-compute a fixed "affordable" count up front like before — each
  // pull in the batch may cost more than the last. Just keep pulling
  // (checking live affordability via recruitOne) until we hit the
  // requested count, run out of tokens, or hit the safety cap.
  const requestedCount = count === "all" ? Infinity : count;
  const safetyCap = 5000;
  let newHeroes = 0;
  let duplicates = 0;
  let shardsGained = 0;
  let uberPulls = 0;
  let godlikePulls = 0;
  let attempts = 0;
  while (attempts < requestedCount && attempts < safetyCap) {
    const result = recruitOne(state, true);
    if (!result) break;
    attempts += 1;
    if (result.type === "new") {
      newHeroes += 1;
      if (result.hero.rarity === "godlike") godlikePulls += 1;
      else if (result.hero.rarity === "uber") uberPulls += 1;
    } else {
      duplicates += 1;
      shardsGained += result.shardGain;
    }
  }
  if (attempts <= 0) {
    log(state, "Need more Recruit Tokens.");
    return;
  }
  const parts = [];
  if (newHeroes) parts.push(`${newHeroes} new hero${newHeroes === 1 ? "" : "es"}`);
  if (duplicates) parts.push(`${duplicates} duplicate${duplicates === 1 ? "" : "s"} (+${shardsGained} shards)`);
  log(state, `Recruited x${attempts}: ${parts.join(", ") || "no results"}.`);
  if (godlikePulls > 0) {
    log(state, `GODLIKE PULL!!! You recruited ${godlikePulls} Godlike hero${godlikePulls === 1 ? "" : "es"}!`);
  }
  if (uberPulls > 0) {
    log(state, `ULTRA PULL! You recruited ${uberPulls} Uber hero${uberPulls === 1 ? "" : "es"}.`);
  }
}

function normalizeSelections(state) {
  const heroIds = new Set(state.heroes.map((h) => h.id));
  state.selectedHeroIds = (Array.isArray(state.selectedHeroIds) ? state.selectedHeroIds : []).filter((id) => heroIds.has(id));
  const inventoryIds = new Set(state.inventory.map((i) => i.id));
  if (!inventoryIds.has(state.selectedInventoryItemId)) {
    state.selectedInventoryItemId = null;
  }
  normalizePinnedMetrics(state);
  normalizePinnedPanels(state);
  normalizePinnedWidgets(state);
  normalizePinnedDockOrder(state);
  normalizeFilterPrefs(state);
  normalizeRunStance(state);
  normalizePrestigeProgress(state);
  ensureZoneAccess(state);
  ensureZoneBestWaves(state);
  ensureHeroSnapshots(state);
  checkZoneMasteryGemRewards(state);
}

let lastPinnedLayoutSignature = null;

function renderPinnedPanels(state) {
  const layout = document.querySelector(".layout");
  const dockGrid = document.getElementById("pinnedWindowsGrid");
  if (!layout || !dockGrid) return;
  normalizePinnedPanels(state);
  normalizePinnedWidgets(state);
  normalizePinnedDockOrder(state);

  // Only touch the DOM (move nodes, toggle attributes) when the pinned
  // layout actually changed. Re-running this on every render tick was
  // moving live elements (like open <select> dropdowns) constantly,
  // which made filters appear to close/reset the instant you clicked them.
  const signature = JSON.stringify([state.pinnedPanels, state.pinnedWidgets, state.pinnedDockOrder]);
  if (signature === lastPinnedLayoutSignature) return;
  lastPinnedLayoutSignature = signature;

  const pinnedPanelSet = new Set(state.pinnedPanels);
  const pinnedWidgetSet = new Set(state.pinnedWidgets);

  for (const panelId of PINNABLE_PANELS) {
    const panel = layout.querySelector(`[data-panel="${panelId}"]`) || dockGrid.querySelector(`[data-panel="${panelId}"]`);
    if (!panel) continue;
    if (pinnedPanelSet.has(panelId)) {
      panel.classList.add("pinned-item");
      panel.setAttribute("draggable", "true");
      panel.setAttribute("data-pin-id", `panel:${panelId}`);
    } else {
      panel.classList.remove("pinned-item");
      panel.removeAttribute("draggable");
      panel.removeAttribute("data-pin-id");
      layout.appendChild(panel);
    }
  }

  for (const widgetId of PINNABLE_WIDGETS) {
    const widget = document.querySelector(`[data-widget="${widgetId}"]`);
    const anchor = document.getElementById(`widget-anchor-${widgetId}`);
    if (!widget || !anchor || !anchor.parentElement) continue;
    if (pinnedWidgetSet.has(widgetId)) {
      widget.classList.add("pinned-item");
      widget.setAttribute("draggable", "true");
      widget.setAttribute("data-pin-id", `widget:${widgetId}`);
    } else {
      widget.classList.remove("pinned-item");
      widget.removeAttribute("draggable");
      widget.removeAttribute("data-pin-id");
      anchor.parentElement.insertBefore(widget, anchor.nextSibling);
    }
  }
  normalizePinnedDockOrder(state);
  for (const pinId of state.pinnedDockOrder) {
    const pinnedEl = layout.querySelector(`[data-pin-id="${pinId}"]`) || dockGrid.querySelector(`[data-pin-id="${pinId}"]`);
    if (pinnedEl) dockGrid.appendChild(pinnedEl);
  }
  dockGrid.style.display = state.pinnedDockOrder.length ? "grid" : "none";
  document.querySelectorAll('[data-action="toggle-panel-pin"]').forEach((btn) => {
    const panelId = btn.getAttribute("data-panel");
    const isPinned = panelId ? pinnedPanelSet.has(panelId) : false;
    btn.textContent = isPinned ? "Unpin" : "Pin";
    btn.classList.toggle("active", isPinned);
  });
  document.querySelectorAll('[data-action="toggle-widget-pin"]').forEach((btn) => {
    const widgetId = btn.getAttribute("data-widget");
    const isPinned = widgetId ? pinnedWidgetSet.has(widgetId) : false;
    btn.textContent = isPinned ? "Unpin" : "Pin";
    btn.classList.toggle("active", isPinned);
  });
}

function toggleHeroSelection(state, heroId) {
  const slots = activePartySlots(state);
  if (!Array.isArray(state.selectedHeroIds)) state.selectedHeroIds = [];
  const idx = state.selectedHeroIds.indexOf(heroId);
  if (idx >= 0) {
    state.selectedHeroIds.splice(idx, 1);
    return;
  }
  if (state.selectedHeroIds.length >= slots) {
    log(state, `You can only select ${slots} active heroes at current progression.`);
    return;
  }
  state.selectedHeroIds.push(heroId);
}

function useInventoryItemById(state, itemId) {
  const item = state.inventory.find((i) => i.id === itemId);
  if (!item) {
    log(state, "Selected item is no longer available.");
    state.selectedInventoryItemId = null;
    return;
  }
  const current = state.equipment[item.slot];
  state.equipment[item.slot] = item;
  state.inventory = state.inventory.filter((i) => i.id !== item.id);
  if (current) state.inventory.unshift(current);
  state.selectedInventoryItemId = null;
  log(state, `Equipped ${item.name}.`);
}

function unequipSlot(state, slotKey) {
  const item = state.equipment[slotKey];
  if (!item) return;
  state.equipment[slotKey] = null;
  state.inventory.unshift(item);
  log(state, `Unequipped ${item.name}.`);
}

function sellInventoryItemById(state, itemId) {
  const item = state.inventory.find((i) => i.id === itemId);
  if (!item) {
    log(state, "Selected item is no longer available.");
    state.selectedInventoryItemId = null;
    return;
  }
  state.gold += item.sellValue;
  state.inventory = state.inventory.filter((i) => i.id !== item.id);
  state.selectedInventoryItemId = null;
  log(state, `Sold ${item.name} for ${item.sellValue}g.`);
}

function buyUpgrade(state, kind) {
  const level = state.upgrades[kind];
  const cost = upgradeCost(kind, level);
  if (state.gold < cost) {
    log(state, `Need ${cost}g for ${kind}.`);
    return;
  }
  state.gold -= cost;
  state.upgrades[kind] += 1;
}

function save(state) {
  state.lastSavedAt = Date.now();
  state.lastTickAt = Date.now();
  state.profileName = normalizedProfileName(state.profileName);
  rememberProfile(state.profileName);
  localStorage.setItem(profileSaveKey(state.profileName), JSON.stringify(state));
}

function load(profileName) {
  const normalized = normalizedProfileName(profileName);
  const raw = localStorage.getItem(profileSaveKey(normalized));
  if (!raw) return baseState(normalized);
  try {
    const parsed = JSON.parse(raw);
    const merged = Object.assign(baseState(normalized), parsed);
    merged.profileName = normalized;
    merged.upgrades = Object.assign({ attack: 0, defense: 0, regen: 0 }, parsed.upgrades || {});
    merged.prestigeMode = parsed.prestigeMode === "manual" ? "manual" : "auto";
    merged.essenceSpend = Object.assign({ attack: 0, defense: 0, regen: 0, ability: 0 }, parsed.essenceSpend || {});
    merged.equipment = Object.assign({ weapon: null, armor: null, charm: null }, parsed.equipment || {});
    merged.inventory = Array.isArray(parsed.inventory) ? parsed.inventory : [];
    merged.selectedInventoryItemId = parsed.selectedInventoryItemId || null;
    merged.heroes = Array.isArray(parsed.heroes) && parsed.heroes.length ? parsed.heroes : baseState(normalized).heroes;
    merged.selectedHeroIds = Array.isArray(parsed.selectedHeroIds) ? parsed.selectedHeroIds : [];
    merged.logs = Array.isArray(parsed.logs) ? parsed.logs : [];
    merged.zoneIndex = Math.max(0, Math.min(ZONES.length - 1, merged.zoneIndex || 0));
    merged.nextItemId = Math.max(1, merged.nextItemId || 1);
    merged.nextHeroId = Math.max(1, merged.nextHeroId || 1);
    ensureEssencePlan(merged);
    normalizeSelections(merged);
    normalizePinnedMetrics(merged);
    return merged;
  } catch {
    return baseState(normalized);
  }
}

function offlineSimulate(state) {
  const elapsedSec = Math.floor((Date.now() - (state.lastTickAt || Date.now())) / 1000);
  if (elapsedSec <= 1) return;
  const simSec = Math.min(MAX_OFFLINE_SECONDS, elapsedSec);
  for (let i = 0; i < simSec; i += 1) {
    simulateTick(state, 1, true);
  }
  log(state, `Offline progress: simulated ${simSec}s while away.`);
}

// --- Save integrity (anti-tamper for the Export/Import save-code feature) ---
// BUG: exportState was just base64(JSON.stringify(state)) with zero
// validation — anyone could Export, base64-decode it in a browser console,
// hand-edit ANY field (gold, gems, wave, zoneBestWaves, hero levels, item
// stats, you name it), re-encode, and Import it back with the game
// accepting it unconditionally. That's the "progression is hackable" bug.
//
// This cannot be made bulletproof without a server (a player with devtools
// open can always mutate the live `state` object directly in memory — no
// purely client-side code can stop that). What we CAN fix is the much more
// common vector: editing/sharing a save CODE as plain text. A checksum over
// the save payload means a hand-edited code fails validation and is
// rejected on import, closing the "paste code into a text editor, change a
// number, paste it back" exploit that doesn't even require touching the
// live game at all.
function saveIntegrityHash(str) {
  // FNV-1a 32-bit. Not cryptographically secure (the algorithm lives in this
  // same client-side file), but raises the bar from "edit any text field"
  // to "read and correctly reimplement this exact hash" — the realistic
  // ceiling for a save-code format with no server to validate against.
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16);
}

const SAVE_INTEGRITY_SALT = "echoes-shattered-wilds-save-v1";
const SAVE_TRANSFER_NEUTRAL_TEXT = "Integrity: Export signs this code; Import verifies tamper/corruption.";
let saveTransferStatus = { tone: "neutral", text: SAVE_TRANSFER_NEUTRAL_TEXT };

function computeSaveChecksum(dataJson) {
  return saveIntegrityHash(SAVE_INTEGRITY_SALT + dataJson);
}

function setSaveTransferStatus(tone, text) {
  saveTransferStatus = { tone, text };
  const statusEl = document.getElementById("saveIntegrityStatus");
  if (!statusEl) return;
  statusEl.className = `tiny save-integrity-status ${tone === "warn" ? "warn" : tone === "ok" ? "ok" : ""}`.trim();
  statusEl.textContent = text;
}

function updateSaveTransferStatusFromCode(rawCode, currentProfileName = "") {
  const code = String(rawCode || "").trim();
  if (!code) {
    setSaveTransferStatus("neutral", SAVE_TRANSFER_NEUTRAL_TEXT);
    return;
  }
  try {
    const text = decodeURIComponent(escape(atob(code)));
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || !parsed.data) {
      setSaveTransferStatus("warn", "Integrity: invalid code format. Export a fresh code and try again.");
      return;
    }
    const saveVersion = Number(parsed.version ?? parsed.data.version ?? 1);
    if (!Number.isFinite(saveVersion) || saveVersion < 1) {
      setSaveTransferStatus("warn", "Integrity: invalid save version metadata. Export a fresh code and try again.");
      return;
    }
    if (saveVersion > SAVE_FORMAT_VERSION) {
      setSaveTransferStatus(
        "warn",
        `Integrity: checksum pending, but this code is version v${saveVersion} and this build supports up to v${SAVE_FORMAT_VERSION}. Import will be blocked until you update.`
      );
      return;
    }
    const dataJson = JSON.stringify(parsed.data);
    if (!parsed.checksum || parsed.checksum !== computeSaveChecksum(dataJson)) {
      setSaveTransferStatus("warn", "Integrity: checksum mismatch (edited/corrupted). Import will be blocked.");
      return;
    }
    const sourceProfile = normalizedProfileName(parsed.profileName || parsed.data.profileName || "default");
    const targetProfile = normalizedProfileName(currentProfileName || sourceProfile || "default");
    if (sourceProfile !== targetProfile) {
      setSaveTransferStatus(
        "warn",
        `Integrity: checksum verified from "${sourceProfile}" (v${saveVersion}). Import will migrate it into current profile "${targetProfile}".`
      );
      return;
    }
    if (saveVersion < SAVE_FORMAT_VERSION) {
      setSaveTransferStatus(
        "warn",
        `Integrity: checksum verified (v${saveVersion}). Import will migrate this legacy save to v${SAVE_FORMAT_VERSION} for profile "${targetProfile}".`
      );
      return;
    }
    setSaveTransferStatus("ok", `Integrity: checksum verified for profile "${targetProfile}" (v${saveVersion}). Ready to import.`);
  } catch (_err) {
    setSaveTransferStatus("warn", "Integrity: invalid code format. Export a fresh code and try again.");
  }
}

function exportState(state) {
  const dataJson = JSON.stringify(state);
  const payload = JSON.stringify({
    version: SAVE_FORMAT_VERSION,
    profileName: state.profileName,
    checksum: computeSaveChecksum(dataJson),
    data: state
  });
  return btoa(unescape(encodeURIComponent(payload)));
}

function importState(code, profileName) {
  const text = decodeURIComponent(escape(atob(code.trim())));
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== "object" || !parsed.data) {
    throw new Error("Invalid save payload");
  }
  const saveVersion = Number(parsed.version ?? parsed.data.version ?? 1);
  if (!Number.isFinite(saveVersion) || saveVersion < 1) {
    throw new Error("Invalid save version metadata.");
  }
  if (saveVersion > SAVE_FORMAT_VERSION) {
    throw new Error(`Save code version v${saveVersion} is newer than this build (supports up to v${SAVE_FORMAT_VERSION}).`);
  }
  const dataJson = JSON.stringify(parsed.data);
  if (!parsed.checksum || parsed.checksum !== computeSaveChecksum(dataJson)) {
    throw new Error("Save code failed its integrity check — it looks like it was edited or corrupted.");
  }
  const data = parsed.data;
  data.profileName = normalizedProfileName(profileName || data.profileName || "default");
  return loadImported(data);
}

function loadImported(data) {
  const merged = Object.assign(baseState(data.profileName), data);
  merged.upgrades = Object.assign({ attack: 0, defense: 0, regen: 0 }, data.upgrades || {});
  merged.prestigeMode = data.prestigeMode === "manual" ? "manual" : "auto";
  merged.essenceSpend = Object.assign({ attack: 0, defense: 0, regen: 0, ability: 0 }, data.essenceSpend || {});
  merged.equipment = Object.assign({ weapon: null, armor: null, charm: null }, data.equipment || {});
  merged.inventory = Array.isArray(data.inventory) ? data.inventory : [];
  merged.selectedInventoryItemId = data.selectedInventoryItemId || null;
  merged.heroes = Array.isArray(data.heroes) && data.heroes.length ? data.heroes : baseState(data.profileName).heroes;
  merged.selectedHeroIds = Array.isArray(data.selectedHeroIds) ? data.selectedHeroIds : [];
  merged.logs = Array.isArray(data.logs) ? data.logs : [];
  merged.nextItemId = Math.max(1, merged.nextItemId || 1);
  merged.nextHeroId = Math.max(1, merged.nextHeroId || 1);
  merged.zoneIndex = Math.max(0, Math.min(ZONES.length - 1, merged.zoneIndex || 0));
  ensureEssencePlan(merged);
  normalizeSelections(merged);
  normalizePinnedMetrics(merged);
  return merged;
}

function fmt(n) {
  if (n >= 1000000) return `${(n / 1000000).toFixed(2)}m`;
  if (n >= 1000) return `${(n / 1000).toFixed(2)}k`;
  return `${Math.floor(n)}`;
}

function affixDescriptionHtml(affix) {
  const cls = affix.isUnique ? "unique-ability-text" : "affix-text";
  const prefix = affix.isUnique ? "★ " : "";
  return `<span class="tiny ${cls}">${prefix}${affix.description}</span>`;
}

function equipText(item) {
  if (!item) return "<span class='tiny'>Empty</span>";
  const affixLines =
    Array.isArray(item.affixes) && item.affixes.length
      ? `<br/>${item.affixes.map(affixDescriptionHtml).join("<br/>")}`
      : "";
  return `<span class="${item.rarityClass}"><strong>${item.rarityName}</strong> ${item.name}</span><br/>
  <span class="tiny">ATK +${item.attack} | HP +${item.hp} | REGEN +${item.regen.toFixed(2)}</span>${affixLines}`;
}

function nextSlotUnlockText(state) {
  const next = SLOT_UNLOCKS.find((x) => state.highestWave < x.wave);
  if (!next) return "All party slots unlocked (6/6).";
  return `Next slot unlock: reach wave ${next.wave} for ${next.slots} active slots.`;
}

function updateProfileInput(state) {
  const input = document.getElementById("profileInput");
  input.value = state.profileName;
  const passwordInput = document.getElementById("profilePasswordInput");
  passwordInput.value = "";
}

function closeZoneSelect() {
  const list = document.getElementById("zoneSelectList");
  const btn = document.getElementById("zoneSelectBtn");
  if (!list || !btn) return;
  list.hidden = true;
  btn.setAttribute("aria-expanded", "false");
}

function openZoneSelect() {
  const list = document.getElementById("zoneSelectList");
  const btn = document.getElementById("zoneSelectBtn");
  if (!list || !btn) return;
  list.hidden = false;
  btn.setAttribute("aria-expanded", "true");
}

// Generic custom dropdown (button + list) used for the filter/sort controls.
// Same reasoning as the Zone dropdown above: a native <select>'s open popup
// gets force-closed the instant this game's 4x/sec render loop touches the
// page, even with a render-pause guard — only fully custom DOM avoids it.
const customSelectRegistry = {};

function closeCustomSelect(idPrefix) {
  const entry = customSelectRegistry[idPrefix];
  if (!entry) return;
  entry.list.hidden = true;
  entry.btn.setAttribute("aria-expanded", "false");
}

function openCustomSelect(idPrefix) {
  Object.keys(customSelectRegistry).forEach((key) => {
    if (key !== idPrefix) closeCustomSelect(key);
  });
  const entry = customSelectRegistry[idPrefix];
  if (!entry) return;
  entry.list.hidden = false;
  entry.btn.setAttribute("aria-expanded", "true");
}

function setupCustomSelect(idPrefix, options, currentValue, onSelect) {
  const btn = document.getElementById(`${idPrefix}Btn`);
  const btnText = document.getElementById(`${idPrefix}BtnText`);
  const list = document.getElementById(`${idPrefix}List`);
  if (!btn || !btnText || !list) return;
  customSelectRegistry[idPrefix] = { btn, btnText, list };

  options.forEach((opt) => {
    const li = document.createElement("li");
    li.className = "custom-select-option";
    li.setAttribute("role", "option");
    li.setAttribute("data-value", opt.value);
    li.textContent = opt.label;
    li.addEventListener("click", () => {
      onSelect(opt.value);
      btnText.textContent = opt.label;
      closeCustomSelect(idPrefix);
    });
    list.appendChild(li);
  });

  const initial = options.find((o) => o.value === currentValue);
  if (initial) btnText.textContent = initial.label;

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (list.hidden) {
      openCustomSelect(idPrefix);
    } else {
      closeCustomSelect(idPrefix);
    }
  });
}

function syncCustomSelect(idPrefix, currentValue) {
  const entry = customSelectRegistry[idPrefix];
  if (!entry) return;
  entry.list.querySelectorAll(".custom-select-option").forEach((opt) => {
    const isSelected = opt.getAttribute("data-value") === String(currentValue);
    opt.classList.toggle("selected", isSelected);
    if (isSelected) entry.btnText.textContent = opt.textContent;
  });
}

document.addEventListener("click", (e) => {
  Object.entries(customSelectRegistry).forEach(([key, entry]) => {
    if (!entry.list.hidden && !entry.list.contains(e.target) && e.target !== entry.btn) {
      closeCustomSelect(key);
    }
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    Object.keys(customSelectRegistry).forEach(closeCustomSelect);
  }
});

function setupUi(stateRef) {
  // Custom zone dropdown: plain button + absolutely positioned list instead
  // of a native <select>. A native select's open popup is an OS-level
  // overlay that Chrome/Edge auto-closes the instant the page reflows under
  // it, and this game re-renders the HUD 4x/second — so a native dropdown
  // here would flash open and close on its own. This custom version is
  // ordinary DOM we fully control, so it can't be force-closed that way.
  const zoneList = document.getElementById("zoneSelectList");
  const zoneBtn = document.getElementById("zoneSelectBtn");
  const zoneBtnText = document.getElementById("zoneSelectBtnText");
  const saveTransferEl = document.getElementById("saveTransfer");
  saveTransferEl.addEventListener("input", () => {
    updateSaveTransferStatusFromCode(saveTransferEl.value, stateRef.get().profileName);
  });
  ZONES.forEach((zone, i) => {
    const option = document.createElement("li");
    option.className = "custom-select-option";
    option.setAttribute("role", "option");
    option.setAttribute("data-zone-index", String(i));
    option.textContent = `${zone.name} (x${zone.rewardMult.toFixed(2)} rewards)`;
    option.addEventListener("click", () => {
      const state = stateRef.get();
      if (!isZoneUnlocked(state, i)) {
        const issues = zoneUnlockIssues(state, i);
        log(state, `Zone locked: need ${issues.join(", ")} to enter ${zone.name}.`);
        return;
      }
      state.zoneIndex = i;
      state.currentEnemy = null;
      log(state, `Moved camp to ${ZONES[state.zoneIndex].name}.`);
      zoneBtnText.textContent = zone.name;
      closeZoneSelect();
    });
    zoneList.appendChild(option);
  });

  zoneBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (zoneList.hidden) {
      openZoneSelect();
    } else {
      closeZoneSelect();
    }
  });

  document.addEventListener("click", (e) => {
    if (!zoneList.hidden && !zoneList.contains(e.target) && e.target !== zoneBtn) {
      closeZoneSelect();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeZoneSelect();
  });

  document.getElementById("toggleRunBtn").addEventListener("click", () => {
    const state = stateRef.get();
    state.running = !state.running;
    log(state, state.running ? "Party resumes hunting." : "Party rests.");
  });
  document.getElementById("battlefieldPinBtn").addEventListener("click", () => {
    togglePanelPin(stateRef.get(), "battlefield");
  });

  document.getElementById("autoEquipChk").addEventListener("change", (e) => {
    stateRef.get().autoEquip = Boolean(e.target.checked);
  });
  document.getElementById("stanceDefensiveBtn").addEventListener("click", () => { stateRef.get().runStance = "defensive"; });
  document.getElementById("stanceBalancedBtn").addEventListener("click", () => { stateRef.get().runStance = "balanced"; });
  document.getElementById("stanceAggressiveBtn").addEventListener("click", () => { stateRef.get().runStance = "aggressive"; });
  setupCustomSelect(
    "partyRoleFilter",
    [
      { value: "all", label: "All Roles" },
      { value: "tank", label: "Vanguards" },
      { value: "healer", label: "Mystics" },
      { value: "dps", label: "Strikers" },
    ],
    stateRef.get().partyRoleFilter,
    (value) => {
      stateRef.get().partyRoleFilter = value;
    }
  );
  setupCustomSelect(
    "partyQualityFilter",
    [{ value: "all", label: "All Qualities" }].concat(
      HERO_RARITIES.map((rarity) => ({ value: rarity.key, label: rarity.name }))
    ),
    stateRef.get().partyQualityFilter || "all",
    (value) => {
      stateRef.get().partyQualityFilter = value;
    }
  );
  setupCustomSelect(
    "inventorySlotFilter",
    [
      { value: "all", label: "All Slots" },
      { value: "weapon", label: "Weapons" },
      { value: "armor", label: "Armor" },
      { value: "charm", label: "Charms" },
    ],
    stateRef.get().inventorySlotFilter,
    (value) => {
      stateRef.get().inventorySlotFilter = value;
    }
  );
  setupCustomSelect(
    "inventoryRarityFilter",
    [{ value: "all", label: "All Rarities" }].concat(
      ITEM_RARITIES.map((rarity) => ({ value: rarity.key, label: rarity.name }))
    ),
    stateRef.get().inventoryRarityFilter,
    (value) => {
      stateRef.get().inventoryRarityFilter = value;
    }
  );
  setupCustomSelect(
    "inventorySortOrder",
    [
      { value: "newest", label: "Newest First" },
      { value: "oldest", label: "Oldest First" },
    ],
    stateRef.get().inventorySortOrder,
    (value) => {
      stateRef.get().inventorySortOrder = value;
    }
  );

  document.getElementById("prestigeAutoMode").addEventListener("change", (e) => {
    const state = stateRef.get();
    if (e.target.checked) {
      state.prestigeMode = "auto";
    }
  });
  document.getElementById("prestigeManualMode").addEventListener("change", (e) => {
    const state = stateRef.get();
    if (e.target.checked) {
      state.prestigeMode = "manual";
    }
  });

  document.getElementById("essenceAttackBtn").addEventListener("click", () => addEssenceAllocation(stateRef.get(), "attack"));
  document.getElementById("essenceDefenseBtn").addEventListener("click", () => addEssenceAllocation(stateRef.get(), "defense"));
  document.getElementById("essenceRegenBtn").addEventListener("click", () => addEssenceAllocation(stateRef.get(), "regen"));
  document.getElementById("essenceAbilityBtn").addEventListener("click", () => addEssenceAllocation(stateRef.get(), "ability"));
  document.getElementById("essenceRefundBtn").addEventListener("click", () => refundEssenceAllocations(stateRef.get()));

  document.getElementById("prestigeBtn").addEventListener("click", () => {
    const state = stateRef.get();
    if (performPrestige(state)) {
      render(state);
    } else {
      log(state, "Push deeper before prestiging (reach wave 25+).");
      render(state);
    }
  });

  document.getElementById("buyAttackBtn").addEventListener("click", () => buyUpgrade(stateRef.get(), "attack"));
  document.getElementById("buyDefenseBtn").addEventListener("click", () => buyUpgrade(stateRef.get(), "defense"));
  document.getElementById("buyRegenBtn").addEventListener("click", () => buyUpgrade(stateRef.get(), "regen"));
  document.getElementById("recruitBtn").addEventListener("click", () => recruitMultiple(stateRef.get(), 1));
  document.getElementById("recruitBtn10").addEventListener("click", () => recruitMultiple(stateRef.get(), 10));
  document.getElementById("recruitBtn100").addEventListener("click", () => recruitMultiple(stateRef.get(), 100));
  document.getElementById("recruitBtnAll").addEventListener("click", () => recruitMultiple(stateRef.get(), "all"));
  document.getElementById("activeStrikeBtn").addEventListener("click", () => manualStrike(stateRef.get()));
  document.getElementById("gemRefillFocusBtn").addEventListener("click", () => refillFocusWithGems(stateRef.get()));
  document.getElementById("gemGuaranteedRecruitBtn").addEventListener("click", () => recruitGuaranteedRare(stateRef.get()));
  document.getElementById("useSelectedItemBtn").addEventListener("click", () => {
    const state = stateRef.get();
    if (!state.selectedInventoryItemId) {
      log(state, "Select an inventory item first.");
      return;
    }
    useInventoryItemById(state, state.selectedInventoryItemId);
  });
  document.getElementById("sellSelectedItemBtn").addEventListener("click", () => {
    const state = stateRef.get();
    if (!state.selectedInventoryItemId) {
      log(state, "Select an inventory item first.");
      return;
    }
    sellInventoryItemById(state, state.selectedInventoryItemId);
  });
  document.getElementById("clearSelectedItemBtn").addEventListener("click", () => {
    const state = stateRef.get();
    state.selectedInventoryItemId = null;
  });

  const pinnedGrid = document.getElementById("pinnedWindowsGrid");
  let draggedPinId = null;
  pinnedGrid.addEventListener("dragstart", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;
    const pinEl = target.closest("[data-pin-id]");
    if (!(pinEl instanceof HTMLElement)) return;
    draggedPinId = pinEl.getAttribute("data-pin-id");
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", draggedPinId || "");
    }
  });
  pinnedGrid.addEventListener("dragover", (e) => {
    if (!draggedPinId) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
  });
  pinnedGrid.addEventListener("drop", (e) => {
    if (!draggedPinId) return;
    e.preventDefault();
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;
    const dropEl = target.closest("[data-pin-id]");
    if (!(dropEl instanceof HTMLElement)) return;
    const targetId = dropEl.getAttribute("data-pin-id");
    if (!targetId || targetId === draggedPinId) return;
    reorderPinnedDock(stateRef.get(), draggedPinId, targetId);
  });
  pinnedGrid.addEventListener("dragend", () => {
    draggedPinId = null;
  });

  document.getElementById("pinnedMetrics").addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;
    const action = target.getAttribute("data-action");
    if (action !== "unpin-metric") return;
    const key = target.getAttribute("data-key");
    if (!key) return;
    removePinnedMetric(stateRef.get(), key);
  });

  document.getElementById("switchProfileBtn").addEventListener("click", () => {
    const nextProfile = normalizedProfileName(document.getElementById("profileInput").value);
    const passwordInput = document.getElementById("profilePasswordInput");
    const password = passwordInput.value || "";
    const current = stateRef.get();
    const existingPasswordHash = getProfilePasswordHash(nextProfile);
    const targetExists = profileExists(nextProfile) || listProfiles().includes(nextProfile);

    if (existingPasswordHash) {
      if (!password) {
        log(current, `Profile "${nextProfile}" is locked. Enter its password.`);
        return;
      }
      if (!verifyProfilePassword(nextProfile, password)) {
        log(current, `Incorrect password for profile "${nextProfile}".`);
        return;
      }
    } else if (!targetExists) {
      if (password.length < 4) {
        log(current, "New profiles require a password with at least 4 characters.");
        return;
      }
      setProfilePassword(nextProfile, password);
      rememberProfile(nextProfile);
      log(current, `Created profile "${nextProfile}" with password lock.`);
    } else if (password) {
      if (password.length < 4) {
        log(current, "Password must be at least 4 characters.");
        return;
      }
      setProfilePassword(nextProfile, password);
      log(current, `Password lock enabled for profile "${nextProfile}".`);
    }

    save(current);
    const nextState = load(nextProfile);
    offlineSimulate(nextState);
    if (nextState.partyHp <= 0) nextState.partyHp = calcStats(nextState).maxHp;
    stateRef.set(nextState);
    updateProfileInput(nextState);
    updateSaveTransferStatusFromCode(saveTransferEl.value, nextState.profileName);
    log(nextState, `Profile "${nextProfile}" loaded.`);
  });

  document.getElementById("exportSaveBtn").addEventListener("click", () => {
    const state = stateRef.get();
    saveTransferEl.value = exportState(state);
    updateSaveTransferStatusFromCode(saveTransferEl.value, state.profileName);
    log(state, `Exported save for profile "${state.profileName}".`);
  });

  document.getElementById("importSaveBtn").addEventListener("click", () => {
    const state = stateRef.get();
    const code = saveTransferEl.value.trim();
    if (!code) {
      setSaveTransferStatus("warn", "Integrity: no code pasted. Export or paste a code first.");
      log(state, "Paste an export code first.");
      return;
    }
    try {
      const imported = importState(code, state.profileName);
      imported.lastTickAt = Date.now();
      stateRef.set(imported);
      let sourceProfile = imported.profileName;
      let sourceVersionLabel = `v${SAVE_FORMAT_VERSION}`;
      let migrationSummary = "no migration";
      try {
        const parsed = JSON.parse(decodeURIComponent(escape(atob(code))));
        sourceProfile = normalizedProfileName(parsed.profileName || (parsed.data && parsed.data.profileName) || imported.profileName);
        const sourceVersion = Number(parsed.version ?? (parsed.data && parsed.data.version) ?? SAVE_FORMAT_VERSION);
        sourceVersionLabel = Number.isFinite(sourceVersion) && sourceVersion > 0 ? `v${sourceVersion}` : sourceVersionLabel;
        const migrations = [];
        if (sourceProfile !== imported.profileName) migrations.push(`profile ${sourceProfile}\u2192${imported.profileName}`);
        if (Number.isFinite(sourceVersion) && sourceVersion < SAVE_FORMAT_VERSION) migrations.push(`version v${sourceVersion}\u2192v${SAVE_FORMAT_VERSION}`);
        if (migrations.length) migrationSummary = migrations.join(" + ");
      } catch (_err) {
        // The import succeeded; this fallback only affects display detail text.
      }
      setSaveTransferStatus(
        "ok",
        `Integrity: verified ${sourceVersionLabel} from "${sourceProfile}" and imported into "${imported.profileName}" (${migrationSummary}).`
      );
      log(imported, `Imported save from "${sourceProfile}" (${sourceVersionLabel}) into profile "${imported.profileName}" (${migrationSummary}).`);
    } catch (err) {
      const message = err instanceof Error && err.message ? err.message : "Invalid save code.";
      if (/integrity check/i.test(message)) {
        setSaveTransferStatus("warn", "Integrity: import blocked because the checksum failed (edited/corrupted code).");
      } else if (/newer than this build/i.test(message)) {
        setSaveTransferStatus("warn", "Integrity: import blocked because this save code targets a newer game version.");
      } else {
        setSaveTransferStatus("warn", "Integrity: invalid save code format. Export again and retry.");
      }
      log(state, message);
    }
  });

  document.getElementById("inventoryList").addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;
    const action = target.getAttribute("data-action");
    if (!action) return;
    const itemId = Number(target.getAttribute("data-id"));
    const state = stateRef.get();
    const item = state.inventory.find((i) => i.id === itemId);
    if (!item) return;

    if (action === "equip") {
      useInventoryItemById(state, item.id);
    } else if (action === "sell") {
      sellInventoryItemById(state, item.id);
    } else if (action === "select") {
      state.selectedInventoryItemId = state.selectedInventoryItemId === item.id ? null : item.id;
    }
  });

  document.getElementById("heroRoster").addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;
    const action = target.getAttribute("data-action");
    const heroId = Number(target.getAttribute("data-id"));
    const state = stateRef.get();
    if (!heroId) return;
    if (action === "toggle-hero") {
      toggleHeroSelection(state, heroId);
    } else if (action === "ascend-hero") {
      ascendHero(state, heroId);
    }
  });

  document.querySelector(".layout").addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;
    const action = target.getAttribute("data-action");
    if (action === "toggle-panel-pin") {
      const panelId = target.getAttribute("data-panel");
      if (!panelId) return;
      togglePanelPin(stateRef.get(), panelId);
    } else if (action === "toggle-widget-pin") {
      const widgetId = target.getAttribute("data-widget");
      if (!widgetId) return;
      toggleWidgetPin(stateRef.get(), widgetId);
    } else if (action === "unequip") {
      const slotKey = target.getAttribute("data-slot");
      if (!slotKey) return;
      unequipSlot(stateRef.get(), slotKey);
    }
  });
}

function render(state) {
  // Skip the whole DOM refresh while a <select> dropdown (zone, filters) is
  // focused/open. The frequent (4x/sec) text + innerHTML updates below
  // reflow the page, and browsers auto-close an open native select popup
  // the instant its position shifts — this is what made the zone dropdown
  // (and filter dropdowns) appear to flash and close instantly on click.
  if (document.activeElement && document.activeElement.tagName === "SELECT") {
    return;
  }
  normalizeSelections(state);
  normalizePinnedMetrics(state);
  renderPinnedPanels(state);
  const stats = calcStats(state);
  const enemy = state.currentEnemy || createEnemy(state);
  if (!state.currentEnemy && state.running) state.currentEnemy = enemy;

  const quickStartSteps = document.getElementById("quickStartSteps");
  if (quickStartSteps) {
    const selectedCount = Array.isArray(state.selectedHeroIds) ? state.selectedHeroIds.length : 0;
    const nextUpgradeCost = Math.min(
      upgradeCost("attack", state.upgrades.attack),
      upgradeCost("defense", state.upgrades.defense),
      upgradeCost("regen", state.upgrades.regen)
    );
    const steps = [
      { complete: state.running, label: state.running ? "✓ Run active" : "1 Resume run" },
      { complete: selectedCount > 0, label: selectedCount > 0 ? `✓ Party ${selectedCount} selected` : "2 Select party" },
      { complete: state.gold >= nextUpgradeCost, label: state.gold >= nextUpgradeCost ? "✓ Upgrade ready" : `3 Save ${fmt(nextUpgradeCost - state.gold)}g` }
    ];
    quickStartSteps.innerHTML = steps.map((step) =>
      `<div class="quick-start-step ${step.complete ? "complete" : ""}">${step.label}</div>`
    ).join("");
  }

  document.getElementById("zoneName").textContent = ZONES[state.zoneIndex].name;
  const zoneProgressStrip = document.getElementById("zoneProgressStrip");
  if (zoneProgressStrip) {
    zoneProgressStrip.className = `zone-progress-strip zone-theme-${state.zoneIndex}`;
  }
  const currentZone = ZONES[state.zoneIndex];
  const currentBest = state.zoneBestWaves[state.zoneIndex] || 0;
  const currentFraction = zoneProgressFraction(state, state.zoneIndex);
  const allFraction = allZonesProgressFraction(state);
  const masteredZones = ZONES.filter((zone) => zoneProgressFraction(state, zone.id) >= 1).length;
  document.getElementById("currentZoneProgressTitle").textContent = `${currentZone.name} Progress`;
  document.getElementById("currentZoneProgressText").textContent = `${Math.min(currentBest, ZONE_MASTERY_WAVE)} / ${ZONE_MASTERY_WAVE}`;
  document.getElementById("currentZoneProgressFill").style.width = `${Math.round(currentFraction * 100)}%`;
  const journeyPct = Math.round(currentFraction * 100);
  const journeyMarker = document.getElementById("zoneJourneyMarker");
  if (journeyMarker && journeyMarker.parentElement) {
    const inset = 10;
    const travel = Math.max(0, journeyMarker.parentElement.clientWidth - inset * 2);
    journeyMarker.style.left = `${inset + travel * (journeyPct / 100)}px`;
  }
  const journeyText = document.getElementById("zoneJourneyProgressText");
  if (journeyText) journeyText.textContent = `${journeyPct}%`;
  document.getElementById("allZonesProgressText").textContent = `${Math.round(allFraction * 100)}% (${masteredZones}/${ZONES.length} mastered)`;
  document.getElementById("allZonesProgressFill").style.width = `${Math.round(allFraction * 100)}%`;
  document.getElementById("zoneMasteryRow").innerHTML = ZONES.map((zone) => {
    const best = state.zoneBestWaves[zone.id] || 0;
    const fraction = zoneProgressFraction(state, zone.id);
    const done = fraction >= 1;
    return `<div class="zone-chip ${done ? "done" : ""}">
      <div class="zone-chip-title">${zone.name}</div>
      <div class="bar"><div class="fill" style="width:${Math.round(fraction * 100)}%"></div></div>
      <div class="tiny">${Math.min(best, ZONE_MASTERY_WAVE)} / ${ZONE_MASTERY_WAVE}</div>
    </div>`;
  }).join("");
  const zoneEnemyName = document.getElementById("zoneEnemyName");
  if (zoneEnemyName) {
    zoneEnemyName.textContent = enemy.name;
  }
  const zoneEnemySketch = document.getElementById("zoneEnemySketch");
  if (zoneEnemySketch) {
    zoneEnemySketch.className = `enemy-sketch ${enemySketchClass(enemy)}`;
  }
  const zoneFightEnemySketch = document.getElementById("zoneFightEnemySketch");
  if (zoneFightEnemySketch) {
    zoneFightEnemySketch.className = `enemy-sketch ${enemySketchClass(enemy)}`;
    zoneFightEnemySketch.title = enemy.name;
  }
  const zoneFightLane = document.getElementById("zoneFightLane");
  if (zoneFightLane) zoneFightLane.classList.toggle("running", state.running);
  const zoneFightParty = document.getElementById("zoneFightParty");
  if (zoneFightParty) {
    const partyFighters = stats.party.slice(0, activePartySlots(state))
      .map((hero) =>
        `<div class="fight-hero role-${hero.roleKey}" title="${hero.rarityName} ${hero.roleName} ${hero.name}">${heroRoleGlyph(hero)}</div>`
      ).join("");
    zoneFightParty.innerHTML = partyFighters || "<div class='tiny'>No party</div>";
  }
  document.getElementById("wave").textContent = String(state.wave);
  document.getElementById("highestWave").textContent = String(state.highestWave);
  document.getElementById("gold").textContent = fmt(state.gold);
  document.getElementById("essence").textContent = String(state.essence);
  document.getElementById("gems").textContent = String(state.gems);
  document.getElementById("partySlots").textContent = `${activePartySlots(state)} / 6`;
  document.getElementById("recruitTokens").textContent = String(state.recruitTokens);
  document.getElementById("heroShards").textContent = String(state.heroShards);
  document.getElementById("kills").textContent = String(state.totalKills);
  document.getElementById("manualClicks").textContent = String(state.manualClicks);
  document.getElementById("clickCombo").textContent = `x${Math.max(1, state.clickCombo)}`;
  document.getElementById("dps").textContent = stats.dps.toFixed(1);
  document.getElementById("regen").textContent = stats.regenPerSec.toFixed(2);
  document.getElementById("heroLevel").textContent = stats.avgLevel.toFixed(1);
  document.getElementById("partyPower").textContent = fmt(stats.partyPower);

  document.getElementById("tankRoleStatus").textContent =
    stats.vanguardCount > 0
      ? `🛡️ ${stats.vanguardCount} Vanguard${stats.vanguardCount === 1 ? "" : "s"} mitigating ${Math.round(stats.mitigation * 100)}% of incoming damage${stats.bulwarkPercent > 0 ? ` (includes +${stats.bulwarkPercent}% from Bulwark)` : ""}.`
      : "🛡️ No Vanguards active — party takes full incoming damage.";
  document.getElementById("healerRoleStatus").textContent =
    stats.mysticCount > 0
      ? `✨ ${stats.mysticCount} Mystic${stats.mysticCount === 1 ? "" : "s"} (led by ${stats.healerName}) heals ~${Math.floor(stats.healPulseAmount)} HP every ${stats.healPulseIntervalSec.toFixed(1)}s${stats.healPowerPercent > 0 ? ` (includes +${stats.healPowerPercent}% from Greater Heal)` : ""}.`
      : "✨ No Mystics active — no healing pulses.";
  document.getElementById("strikerRoleStatus").textContent =
    stats.strikerCount > 0
      ? `⚔️ ${stats.strikerCount} Striker${stats.strikerCount === 1 ? "" : "s"} (led by ${stats.strikerName}) crits for ~${Math.floor(stats.critPulseAmount)} every ${stats.critPulseIntervalSec.toFixed(1)}s${stats.critDamagePercent > 0 ? ` (includes +${stats.critDamagePercent}% from Deadly Precision)` : ""}.`
      : "⚔️ No Strikers active — no bonus crits.";
  const affixParts = [];
  if (stats.lifestealPercent > 0) affixParts.push(`Lifesteal ${stats.lifestealPercent.toFixed(1)}%`);
  if (stats.thornsPercent > 0) affixParts.push(`Thorns ${stats.thornsPercent.toFixed(1)}%`);
  if (stats.fortunePercent > 0) affixParts.push(`Fortune +${stats.fortunePercent.toFixed(1)}%`);
  if (stats.hastePercent > 0) affixParts.push(`Haste +${stats.hastePercent.toFixed(1)}%`);
  document.getElementById("gearAffixStatus").textContent = affixParts.length
    ? `🧪 Gear Affixes: ${affixParts.join(" | ")}`
    : "🧪 Gear Affixes: none equipped (Rare+ items can roll affixes).";

  const uniqueParts = [];
  if (stats.hasGuardianAngel) {
    uniqueParts.push(
      `${state.guardianAngelUsedThisWave ? "used this wave" : "ready"}: revive at ${Math.round(stats.guardianAngelHpPercent)}% HP if wiped`
    );
  }
  if (stats.executionThresholdPercent > 0) {
    uniqueParts.push(`${stats.executionHeroName} executes enemies below ${stats.executionThresholdPercent}% HP`);
  }
  document.getElementById("uniqueAbilityStatus").textContent = uniqueParts.length
    ? `★ Unique: ${uniqueParts.join(" | ")}`
    : "★ Unique: none active (only Uber/Godlike heroes or gear grant these).";
  const pressure = pressureOutlook(state, stats, enemy);
  const pressureStatus = document.getElementById("pressureOutlookStatus");
  pressureStatus.className = `tiny pressure-outlook ${pressure.tier}`;
  pressureStatus.textContent = `${pressure.summary}: ${pressure.detail}`;
  document.getElementById("pressureOutlookHint").textContent = pressure.hint;
  document.getElementById("commandStanceReadout").textContent = `Stance: ${stats.stanceLabel}`;
  document.getElementById("commandPressureReadout").textContent = `Pressure: ${pressure.summary}`;
  document.getElementById("commandConsequenceReadout").textContent = `Tradeoff: ${pressure.consequence}`;

  document.getElementById("partyHpText").textContent = `${fmt(state.partyHp)} / ${fmt(stats.maxHp)}`;
  document.getElementById("partyHpBar").style.width = `${Math.max(0, Math.min(100, (state.partyHp / stats.maxHp) * 100))}%`;
  document.getElementById("enemyName").textContent = enemy.name;
  document.getElementById("enemyHpText").textContent = `${fmt(enemy.hp)} / ${fmt(enemy.maxHp)} HP`;
  document.getElementById("enemyHpBar").style.width = `${Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100))}%`;
  document.getElementById("focusText").textContent = `${Math.floor(state.focusEnergy)} / ${FOCUS_MAX}`;
  document.getElementById("focusBar").style.width = `${Math.max(0, Math.min(100, (state.focusEnergy / FOCUS_MAX) * 100))}%`;

  const zoneBtnTextEl = document.getElementById("zoneSelectBtnText");
  if (zoneBtnTextEl) {
    const zoneName = ZONES[state.zoneIndex].name;
    if (zoneBtnTextEl.textContent !== zoneName) zoneBtnTextEl.textContent = zoneName;
  }
  document.querySelectorAll("#zoneSelectList .custom-select-option").forEach((opt) => {
    const zoneIdx = Number(opt.getAttribute("data-zone-index"));
    const zone = ZONES[zoneIdx];
    if (!zone) return;
    const unlocked = isZoneUnlocked(state, zoneIdx);
    const issues = unlocked ? [] : zoneUnlockIssues(state, zoneIdx);
    opt.classList.toggle("selected", zoneIdx === state.zoneIndex);
    opt.classList.toggle("locked", !unlocked);
    opt.textContent = unlocked
      ? `${zone.name} (x${zone.rewardMult.toFixed(2)} rewards)`
      : `${zone.name} (Need ${issues.join(" + ")})`;
  });
  const gate = nextZoneGateDetails(state);
  document.getElementById("zoneGateStatus").textContent = gate.summary;
  document.getElementById("zoneOutlookReadout").textContent = zoneOutlook(ZONES[state.zoneIndex]);
  document.getElementById("zoneRouteRecommendation").textContent = zoneRouteRecommendation(state, stats, enemy);
  const nextRun = nextRunDecision(state, stats, enemy);
  const nextRunDecisionEl = document.getElementById("nextRunDecision");
  nextRunDecisionEl.className = `next-run-decision ${nextRun.tone}`.trim();
  document.getElementById("nextRunAction").textContent = nextRun.action;
  document.getElementById("nextRunReason").textContent = nextRun.reason;
  const gateChecklist = document.getElementById("zoneGateChecklist");
  if (gateChecklist) {
    gateChecklist.innerHTML = gate.checks
      .map((check) => `<div class="zone-gate-item ${check.met ? "met" : "missing"}">${check.met ? "✓" : "•"} ${check.label}</div>`)
      .join("");
  }
  document.getElementById("autoEquipChk").checked = state.autoEquip;
  syncCustomSelect("partyRoleFilter", state.partyRoleFilter);
  syncCustomSelect("partyQualityFilter", state.partyQualityFilter);
  syncCustomSelect("inventorySlotFilter", state.inventorySlotFilter);
  syncCustomSelect("inventoryRarityFilter", state.inventoryRarityFilter);
  syncCustomSelect("inventorySortOrder", state.inventorySortOrder);
  const saveIntegrityStatus = document.getElementById("saveIntegrityStatus");
  if (saveIntegrityStatus) {
    saveIntegrityStatus.className = `tiny save-integrity-status ${saveTransferStatus.tone === "warn" ? "warn" : saveTransferStatus.tone === "ok" ? "ok" : ""}`.trim();
    saveIntegrityStatus.textContent = saveTransferStatus.text;
  }
  document.getElementById("prestigeAutoMode").checked = state.prestigeMode === "auto";
  document.getElementById("prestigeManualMode").checked = state.prestigeMode === "manual";
  document.getElementById("toggleRunBtn").textContent = state.running ? "Rest" : "Resume";
  const battlefieldPinned = Array.isArray(state.pinnedPanels) && state.pinnedPanels.includes("battlefield");
  document.getElementById("battlefieldPinBtn").textContent = battlefieldPinned ? "Battlefield: Unpin" : "Battlefield: Pin";
  document.getElementById("battlefieldPinBtn").classList.toggle("active", battlefieldPinned);
  document.getElementById("prestigeBtn").textContent = `Prestige (+${prestigeGain(state)} Echo Essence)`;
  document.getElementById("prestigeBtn").disabled = prestigeGain(state) <= 0;
  document.getElementById("prestigeGainText").textContent = `Current prestige reward: +${prestigeGain(state)} Echo Essence`;
  const prestigeCountEl = document.getElementById("prestigeCountText");
  if (prestigeCountEl) prestigeCountEl.textContent = `Prestiges: ${state.totalPrestiges || 0}/4 for Frostvein Rift`;
  document.getElementById("activeStrikeBtn").textContent = `Rally Strike (${FOCUS_STRIKE_COST} focus)`;
  document.getElementById("activeStrikeBtn").disabled = !state.running || state.focusEnergy < FOCUS_STRIKE_COST;
  document.getElementById("stanceDefensiveBtn").classList.toggle("active", state.runStance === "defensive");
  document.getElementById("stanceBalancedBtn").classList.toggle("active", state.runStance === "balanced");
  document.getElementById("stanceAggressiveBtn").classList.toggle("active", state.runStance === "aggressive");
  const stanceRows = Object.values(RUN_STANCE_PROFILES).map((stance) => {
    const mitigationText = `${stance.mitigationBonus >= 0 ? "+" : ""}${Math.round(stance.mitigationBonus * 100)}%`;
    return `<div class="stance-card ${state.runStance === stance.key ? "active" : ""}">
      <div class="stance-card-name">${stance.label}</div>
      <div class="stance-card-lines">
        <div>DPS <strong>${signedPercentFromMultiplier(stance.dpsMult)}</strong></div>
        <div>Regen <strong>${signedPercentFromMultiplier(stance.regenMult)}</strong></div>
        <div>Loot <strong>${Math.round(stance.lootBonus * 100) >= 0 ? "+" : ""}${Math.round(stance.lootBonus * 100)}%</strong> | Mitigation <strong>${mitigationText}</strong></div>
      </div>
    </div>`;
  }).join("");
  document.getElementById("stanceTradeoffGrid").innerHTML = stanceRows;
  document.getElementById("stanceStatus").textContent =
    `${stats.stanceLabel}: pressure-vs-reward tradeoff active (${signedPercentFromMultiplier(stanceProfile(state).dpsMult)} DPS, ${signedPercentFromMultiplier(stanceProfile(state).regenMult)} regen, ${Math.round(stanceProfile(state).lootBonus * 100) >= 0 ? "+" : ""}${Math.round(stanceProfile(state).lootBonus * 100)}% loot).`;

  document.getElementById("gemRefillFocusBtn").textContent = `Refill Focus Energy (${FOCUS_REFILL_GEM_COST} gems)`;
  document.getElementById("gemRefillFocusBtn").disabled = state.gems < FOCUS_REFILL_GEM_COST || state.focusEnergy >= FOCUS_MAX;
  document.getElementById("gemGuaranteedRecruitBtn").textContent = `Guaranteed-Rare Recruit (${GUARANTEED_RARE_RECRUIT_GEM_COST} gems)`;
  document.getElementById("gemGuaranteedRecruitBtn").disabled = state.gems < GUARANTEED_RARE_RECRUIT_GEM_COST;
  document.getElementById("gemSpendStatus").textContent = `Gems: ${state.gems} | Earned free via Prestige + Zone Mastery`;

  const currentRecruitCost = recruitCost(state);
  const estimatedAffordable = estimateAffordableRecruits(state);
  document.getElementById("recruitBtn").textContent = `Recruit x1 (${currentRecruitCost}t)`;
  document.getElementById("recruitBtn").disabled = state.recruitTokens < currentRecruitCost;
  document.getElementById("recruitBtn10").textContent = `Recruit x10 (\u2265${currentRecruitCost * 10}t)`;
  document.getElementById("recruitBtn10").disabled = estimatedAffordable < 10;
  document.getElementById("recruitBtn100").textContent = `Recruit x100 (\u2265${currentRecruitCost * 100}t)`;
  document.getElementById("recruitBtn100").disabled = estimatedAffordable < 100;
  document.getElementById("recruitBtnAll").textContent = `Recruit All (${estimatedAffordable})`;
  document.getElementById("recruitBtnAll").disabled = estimatedAffordable <= 0;
  document.getElementById("recruitTokenStatus").textContent = `Recruit Tokens: ${state.recruitTokens} | Cost: ${currentRecruitCost} per recruit (rises every 10 heroes)`;
  document.getElementById("recruitHint").textContent = "Earn Recruit Tokens from elite wave kills (every 10th wave).";
  document.getElementById("slotUnlockPlan").textContent = `${nextSlotUnlockText(state)} Selected heroes: ${state.selectedHeroIds.length}/${activePartySlots(state)}.`;
  const essenceFree = essenceAvailable(state);
  const manualMode = state.prestigeMode === "manual";
  document.getElementById("essenceBudgetText").textContent = manualMode
    ? `Manual Echo Essence available: ${essenceFree}`
    : `Auto mode applies all ${state.essence} Echo Essence to every bonus type.`;
  document.getElementById("autoEssencePreview").textContent = manualMode
    ? `Manual allocation in use: ATK ${state.essenceSpend.attack}, DEF ${state.essenceSpend.defense}, REGEN ${state.essenceSpend.regen}, ABILITY ${state.essenceSpend.ability}`
    : `Auto allocation preview: ATK ${state.essence}, DEF ${state.essence}, REGEN ${state.essence}, ABILITY ${state.essence}`;
  document.getElementById("essenceAttackBtn").textContent = `+ Attack Scaling (${state.essenceSpend.attack})`;
  document.getElementById("essenceDefenseBtn").textContent = `+ Defense Scaling (${state.essenceSpend.defense})`;
  document.getElementById("essenceRegenBtn").textContent = `+ Regen Scaling (${state.essenceSpend.regen})`;
  document.getElementById("essenceAbilityBtn").textContent = `+ Ability Scaling (${state.essenceSpend.ability})`;
  document.getElementById("essenceAttackBtn").disabled = !manualMode || essenceFree <= 0;
  document.getElementById("essenceDefenseBtn").disabled = !manualMode || essenceFree <= 0;
  document.getElementById("essenceRegenBtn").disabled = !manualMode || essenceFree <= 0;
  document.getElementById("essenceAbilityBtn").disabled = !manualMode || essenceFree <= 0;
  document.getElementById("essenceRefundBtn").disabled = !manualMode || essenceSpent(state) <= 0;
  document.getElementById("manualPrestigePanel").classList.toggle("disabled", !manualMode);

  const atkLvl = state.upgrades.attack;
  const defLvl = state.upgrades.defense;
  const regLvl = state.upgrades.regen;
  const atkCost = upgradeCost("attack", atkLvl);
  const defCost = upgradeCost("defense", defLvl);
  const regCost = upgradeCost("regen", regLvl);
  document.getElementById("upgradesGoldStatus").textContent = `Gold: ${fmt(state.gold)} | Pressure plan: spend now for tempo, or bank for bigger next-tier upgrades.`;
  document.getElementById("buyAttackBtn").textContent = `Sharpen Arms Lv ${atkLvl} (${atkCost}g)`;
  document.getElementById("buyDefenseBtn").textContent = `Fortify Guard Lv ${defLvl} (${defCost}g)`;
  document.getElementById("buyRegenBtn").textContent = `Camp Recovery Lv ${regLvl} (${regCost}g)`;

  const attackPreviewStats = projectUpgradeStats(state, "attack");
  const defensePreviewStats = projectUpgradeStats(state, "defense");
  const regenPreviewStats = projectUpgradeStats(state, "regen");
  const upgradeRows = [
    {
      key: "attack",
      label: "Sharpen Arms",
      cost: atkCost,
      affordable: state.gold >= atkCost,
      deltaText: `${signedFixed(attackPreviewStats.dps - stats.dps, 1)} DPS`,
      pctPerGold: stats.dps > 0 ? ((attackPreviewStats.dps - stats.dps) / stats.dps) / Math.max(1, atkCost) : 0
    },
    {
      key: "defense",
      label: "Fortify Guard",
      cost: defCost,
      affordable: state.gold >= defCost,
      deltaText: `${signedFixed(defensePreviewStats.maxHp - stats.maxHp, 0)} HP`,
      pctPerGold: stats.maxHp > 0 ? ((defensePreviewStats.maxHp - stats.maxHp) / stats.maxHp) / Math.max(1, defCost) : 0
    },
    {
      key: "regen",
      label: "Camp Recovery",
      cost: regCost,
      affordable: state.gold >= regCost,
      deltaText: `${signedFixed(regenPreviewStats.regenPerSec - stats.regenPerSec, 2)} regen/s`,
      pctPerGold: stats.regenPerSec > 0 ? ((regenPreviewStats.regenPerSec - stats.regenPerSec) / stats.regenPerSec) / Math.max(1, regCost) : 0
    }
  ];
  const affordableRows = upgradeRows
    .filter((row) => row.affordable)
    .sort((a, b) => b.pctPerGold - a.pctPerGold);
  const bestRow = affordableRows[0] || null;
  const minUpgradeCost = Math.min(atkCost, defCost, regCost);
  const hpRatio = Math.max(0, Math.min(1, state.partyHp / Math.max(1, stats.maxHp)));
  const pressureHint = hpRatio < 0.4
    ? "High pressure: stabilize with Guard/Recovery before greed."
    : hpRatio < 0.75
      ? "Mid pressure: mix survival and damage to avoid stalls."
      : "Low pressure: push tempo with damage, then bank for bigger tiers.";
  const recommendation = bestRow
    ? `Best value now: ${bestRow.label} (${bestRow.deltaText}).`
    : `Bank ${fmt(Math.max(0, minUpgradeCost - state.gold))}g to unlock your next upgrade decision.`;
  document.getElementById("upgradeDecisionLens").innerHTML = `
    <div class="decision-lens-summary">${pressureHint} ${recommendation}</div>
    <div class="decision-lens-rows">
      ${upgradeRows.map((row) => `
        <div class="decision-lens-row ${row.affordable ? "can-afford" : ""}">
          <span class="decision-lens-name">${row.label}</span>
          <span class="decision-lens-meta">${row.deltaText} | ${row.cost}g${row.affordable ? " | ready" : ""}</span>
        </div>
      `).join("")}
    </div>
  `;

  document.getElementById("weaponSlot").innerHTML = equipText(state.equipment.weapon);
  document.getElementById("armorSlot").innerHTML = equipText(state.equipment.armor);
  document.getElementById("charmSlot").innerHTML = equipText(state.equipment.charm);
  document.getElementById("unequipWeaponBtn").disabled = !state.equipment.weapon;
  document.getElementById("unequipArmorBtn").disabled = !state.equipment.armor;
  document.getElementById("unequipCharmBtn").disabled = !state.equipment.charm;

  const visibleInventory = state.inventory
    .filter(
      (item) =>
        (state.inventorySlotFilter === "all" || item.slot === state.inventorySlotFilter) &&
        (state.inventoryRarityFilter === "all" || item.rarity === state.inventoryRarityFilter)
    )
    .sort((a, b) => (state.inventorySortOrder === "oldest" ? a.id - b.id : b.id - a.id));
  const slotLabelMap = {
    all: "All Slots",
    weapon: "Weapons",
    armor: "Armor",
    charm: "Charms"
  };
  const rarityLabelMap = { all: "All Rarities" };
  ITEM_RARITIES.forEach((r) => {
    rarityLabelMap[r.key] = r.name;
  });
  const filterLabel =
    state.inventoryRarityFilter === "all"
      ? slotLabelMap[state.inventorySlotFilter]
      : `${slotLabelMap[state.inventorySlotFilter]} / ${rarityLabelMap[state.inventoryRarityFilter]}`;
  document.getElementById("inventoryFilterStatus").textContent = `${filterLabel}: ${visibleInventory.length} shown (${state.inventory.length} total)`;
  const inventoryHtml = visibleInventory
    .slice(0, 28)
    .map((item) => {
      const affixLine =
        Array.isArray(item.affixes) && item.affixes.length
          ? `<div>${item.affixes.map(affixDescriptionHtml).join(" ")}</div>`
          : "";
      return `<div class="item-row ${state.selectedInventoryItemId === item.id ? "selected" : ""}">
        <div>
          <div class="${item.rarityClass}"><strong>${item.rarityName}</strong> ${item.name}</div>
          <div class="tiny">${SLOT_LABELS[item.slot]} | ATK +${item.attack} | HP +${item.hp} | REGEN +${item.regen.toFixed(2)} | Sell ${item.sellValue}g</div>
          ${affixLine}
        </div>
        <div class="item-actions">
          <button data-action="select" data-id="${item.id}">${state.selectedInventoryItemId === item.id ? "Unselect" : "Select"}</button>
          <button data-action="equip" data-id="${item.id}">Equip</button>
          <button data-action="sell" data-id="${item.id}">Sell</button>
        </div>
      </div>`;
    })
    .join("");
  document.getElementById("inventoryList").innerHTML = inventoryHtml || "<div class='tiny'>No items yet.</div>";
  const selectedItem = state.inventory.find((i) => i.id === state.selectedInventoryItemId);
  document.getElementById("selectedItemInfo").textContent = selectedItem
    ? `Selected: ${selectedItem.rarityName} ${selectedItem.name} (${SLOT_LABELS[selectedItem.slot]})`
    : "No item selected.";
  document.getElementById("useSelectedItemBtn").disabled = !selectedItem;
  document.getElementById("sellSelectedItemBtn").disabled = !selectedItem;
  document.getElementById("clearSelectedItemBtn").disabled = !selectedItem;

  const party = activeHeroes(state);
  const partyIds = new Set(party.map((h) => h.id));
  const selectedHeroIds = new Set(state.selectedHeroIds);
  const heroSlots = activePartySlots(state);
  const roleLabelMap = {
    all: "All Roles",
    tank: "Vanguards",
    healer: "Mystics",
    dps: "Strikers"
  };
  const qualityLabelMap = Object.fromEntries(
    [["all", "All Qualities"], ...HERO_RARITIES.map((r) => [r.key, r.name])]
  );
  const visibleHeroes = [...state.heroes]
    .sort(compareHeroesByQuality)
    .filter((hero) => (state.partyRoleFilter === "all" || heroRoleType(hero) === state.partyRoleFilter)
      && (state.partyQualityFilter === "all" || hero.rarity === state.partyQualityFilter));
  document.getElementById("partyFilterStatus").textContent =
    state.partyQualityFilter === "all"
      ? `${roleLabelMap[state.partyRoleFilter]}: ${visibleHeroes.length} shown (${state.heroes.length} total)`
      : `${roleLabelMap[state.partyRoleFilter]} / ${qualityLabelMap[state.partyQualityFilter]}: ${visibleHeroes.length} shown (${state.heroes.length} total)`;
  const selectedHeroes = state.heroes.filter((hero) => selectedHeroIds.has(hero.id));
  const selectedVanguards = selectedHeroes.filter((hero) => hero.roleKey === "vanguard").length;
  const selectedMystics = selectedHeroes.filter((hero) => hero.roleKey === "mystic").length;
  const selectedStrikers = selectedHeroes.filter((hero) => hero.roleKey === "striker").length;
  const openSlots = Math.max(0, heroSlots - selectedHeroes.length);
  const compositionText = `Selected ${selectedHeroes.length}/${heroSlots} | V ${selectedVanguards} • M ${selectedMystics} • S ${selectedStrikers}`;
  let compositionHint = openSlots > 0
    ? `${openSlots} slot${openSlots === 1 ? "" : "s"} open: fill for stronger wave consistency.`
    : "Party full: tune role mix for pressure windows and recovery windows.";
  if (selectedHeroes.length > 0 && selectedVanguards === 0) {
    compositionHint = "No Vanguard selected: incoming damage pressure rises quickly.";
  } else if (selectedHeroes.length > 2 && selectedMystics === 0) {
    compositionHint = "No Mystic selected: no heal pulses to recover after spikes.";
  }
  document.getElementById("partySelectionSummary").innerHTML =
    `<div class="summary-main">${compositionText}</div><div class="summary-hint">${compositionHint}</div>`;
  document.getElementById("heroShardsStatus").textContent = `Hero Shards: ${state.heroShards} (spend on Ascend below)`;
  const rosterHtml = visibleHeroes
    .map((hero) => {
      const activeTag = partyIds.has(hero.id) ? "<span class='hero-tag hero-tag-active'>Active</span>" : "";
      const selectedTag = selectedHeroIds.has(hero.id) ? "<span class='hero-tag hero-tag-selected'>Selected</span>" : "";
      const canAdd = selectedHeroIds.size < heroSlots || selectedHeroIds.has(hero.id);
      const breakdown = heroStatBreakdown(hero);
      const roleHint =
        hero.roleKey === "vanguard"
          ? "Vanguard: mitigates incoming damage"
          : hero.roleKey === "mystic"
          ? "Mystic: periodic burst healing"
          : "Striker: periodic crit burst";
      const abilityLine = hero.ability ? `<div class="tiny affix-text">✦ ${hero.ability.description}</div>` : "";
      const uniqueAbilityLine = hero.uniqueAbility
        ? `<div class="tiny unique-ability-text">★ ${hero.uniqueAbility.description}</div>`
        : "";
      const ascensionSkillLines = ascensionSkillsForHero(hero)
        .map((skill) => `<div class="tiny affix-text">⬆ ${skill.description}</div>`)
        .join("");
      const ascensionLevel = hero.ascensionLevel || 0;
      const dupeCount = hero.dupeCount || 0;
      const shardCost = heroAscensionShardCost(hero);
      const dupeCost = heroAscensionDupeCost(hero);
      const canAscend = state.heroShards >= shardCost && dupeCount >= dupeCost;
      const nextMilestone = ASCENSION_SKILL_MILESTONES.find((m) => ascensionLevel < m);
      const nextSkillHint = nextMilestone ? `<div class="tiny">Next skill unlocks at Ascension ${nextMilestone}</div>` : "";
      return `<div class="hero-row ${selectedHeroIds.has(hero.id) ? "selected" : ""}">
        <div>
          <div class="${hero.rarityClass}"><strong>${hero.rarityName}</strong> ${hero.roleName} ${hero.name} ${activeTag} ${selectedTag}</div>
          <div class="tiny">Lv ${hero.level} | Power ${heroPower(hero).toFixed(1)}${ascensionLevel > 0 ? ` | Ascension ${ascensionLevel}` : ""} | Dupes ${dupeCount}</div>
          <div class="tiny">DPS ${breakdown.dps.toFixed(1)} | HP ${breakdown.hp.toFixed(0)} | Regen ${breakdown.regen.toFixed(2)}/s</div>
          <div class="tiny">${roleHint}</div>
          ${abilityLine}
          ${uniqueAbilityLine}
          ${ascensionSkillLines}
          ${nextSkillHint}
        </div>
        <div class="item-actions">
          <button data-action="toggle-hero" data-id="${hero.id}" ${!canAdd ? "disabled" : ""}>
            ${selectedHeroIds.has(hero.id) ? "Unselect" : "Select"}
          </button>
          <button data-action="ascend-hero" data-id="${hero.id}" ${!canAscend ? "disabled" : ""} title="Permanently +${HERO_ASCENSION_PERCENT_PER_LEVEL}% stats — needs duplicate recruits of this exact hero">
            Ascend (${shardCost} shards, ${dupeCost} dupes)
          </button>
          <div class="tiny">XP ${Math.floor(hero.xp)} / ${hero.xpToNext}</div>
        </div>
      </div>`;
    })
    .join("");
  document.getElementById("heroRoster").innerHTML = rosterHtml || "<div class='tiny'>No heroes recruited.</div>";

  const pinnedHtml = state.pinnedMetrics
    .map((key) => {
      const metric = PINNABLE_METRICS.find((x) => x.key === key);
      if (!metric) return "";
      return `<div class="pin-chip pin-${metric.category}">
        <div class="pin-top">
          <span class="pin-label">${metric.label}</span>
          <button data-action="unpin-metric" data-key="${metric.key}" class="pin-chip-unpin">Unpin</button>
        </div>
        <div class="pin-value">${metricValue(metric.key, state, stats, enemy)}</div>
      </div>`;
    })
    .join("");
  document.getElementById("pinnedMetrics").innerHTML = pinnedHtml;

  document.getElementById("log").innerHTML = state.logs.map((x) => `<div>${x}</div>`).join("");
}

function bootstrap() {
  let state = load("default");
  rememberProfile(state.profileName);
  offlineSimulate(state);
  if (state.partyHp <= 0) state.partyHp = calcStats(state).maxHp;

  const stateRef = {
    get: () => state,
    set: (next) => {
      state = next;
      rememberProfile(state.profileName);
      updateProfileInput(state);
    }
  };

  setupUi(stateRef);
  updateProfileInput(state);
  render(state);

  // Permanent, intentional test seam for tests/regression.test.js — NOT a
  // stray debug leftover. Exposes the live state reference so the automated
  // suite can set up scenarios (inject heroes, force HP values, etc.) the
  // same way a player's real save data would. Read-only risk profile: this
  // is a client-side idle game with no server, so devtools access to state
  // is already unavoidable (see the Export/Import checksum hardening for the
  // one vector that actually matters — tampered save codes).
  window.__gameTestHooks = { getState: () => state };

  let saveEvery = 0;
  setInterval(() => {
    simulateTick(state, TICK_SECONDS);
    state.lastTickAt = Date.now();
    render(state);
    saveEvery += TICK_SECONDS;
    if (saveEvery >= 10) {
      save(state);
      saveEvery = 0;
    }
  }, TICK_SECONDS * 1000);

  window.addEventListener("beforeunload", () => {
    save(state);
  });
}

bootstrap();
