import { ALL_TYPES, calcChampionsStats, getEffectiveness } from './battleEngine';

const CACHE_KEY = 'champions_pokeapi_cache_v1';

// 1. Champions-Exclusive Abilities & Dec 2, 2026 Regulation M-D Balance Patch Overrides
export const CHAMPIONS_OVERRIDES = {
  abilities: {
    'special-order': {
      name: 'Special Order',
      championsExclusive: true,
      shortEffect: 'Raises Special Attack by 1 stage every time the Pokémon enters battle.',
      effect: 'Signature Ability of Mega Tatsugiri introduced in Pokémon Champions Regulation M-D (Dec 2, 2026). Functions like a Special Attack version of pre-nerf Intrepid Sword, granting +1 Sp. Atk on entry. Pairs dangerously with Dondozo endgames or solo Tatsugiri.',
      notableUsers: ['Mega Tatsugiri'],
    },
    'water-compaction': {
      name: 'Water Compaction',
      championsPatch: 'Assigned to Mega Heatran in Regulation M-D (Dec 2, 2026).',
      shortEffect: 'Sharply raises Defense (+2 stages) when hit by a Water-type move.',
      effect: 'When hit by a Water-type move (does NOT grant Water immunity), raises the Pokémon\'s Defense by 2 stages. In Pokémon Champions Reg M-D, Mega Heatran receives Water Compaction—and base Heatran can absorb a Fire move with Flash Fire first and keep the Fire Boost status after Mega Evolving.',
      notableUsers: ['Mega Heatran', 'Palossand'],
    },
    'flash-fire': {
      name: 'Flash Fire',
      championsPatch: 'Dec 2, 2026 Balance Patch: Fire Boost status now persists through Mega Evolution!',
      shortEffect: 'Grants Fire immunity and boosts Fire moves by 1.5×; boost now survives Mega Evolution.',
      effect: 'When hit by a Fire-type move, the Pokémon takes no damage and gains the Fire Boost state (+50% power to Fire-type attacks). As of the Dec 2, 2026 Champions patch, Mega Evolving (e.g., Heatran → Mega Heatran) no longer clears the active Flash Fire boost.',
      notableUsers: ['Heatran', 'Arcanine', 'Ceruledge', 'Chandelure'],
    },
    'stalwart': {
      name: 'Stalwart',
      championsPatch: 'Dec 2, 2026 Balance Patch: Now also ignores targets\' Substitutes!',
      shortEffect: 'Ignores redirection (Follow Me, Rage Powder, Storm Drain, Lightning Rod) AND bypasses Substitutes.',
      effect: 'Moves used by this Pokémon cannot be redirected by moves or Abilities. Following the Dec 2, 2026 Pokémon Champions balance update, Stalwart also ignores the effects of targets\' Substitutes (similar to Infiltrator).',
      notableUsers: ['Archaludon', 'Duraludon', 'Mega Skarmory'],
    },
    'eelevate': {
      name: 'Eelevate',
      championsExclusive: true,
      shortEffect: 'Grants Ground & entry hazard immunity, plus boosts highest stat by +1 stage on KO.',
      effect: 'Champions-exclusive Ability of Mega Eelektross. Combines Levitate (Ground + Spikes/Toxic Spikes/Sticky Web immunity) with Beast Boost (+1 stage to highest non-HP stat whenever it scores a knockout).',
      notableUsers: ['Mega Eelektross'],
    },
    'fire-mane': {
      name: 'Fire Mane',
      championsExclusive: true,
      shortEffect: 'Permanently boosts Fire-type move power by 50%.',
      effect: 'Champions-exclusive Ability of Mega Pyroar. Delivers an unconditional +50% boost to all Fire-type attacks at any HP (unlike Blaze, which requires <=1/3 HP).',
      notableUsers: ['Mega Pyroar'],
    },
    'mega-sol': {
      name: 'Mega Sol',
      championsExclusive: true,
      shortEffect: 'Uses all moves as if harsh sunlight were active.',
      effect: 'Champions-exclusive Ability of Mega Meganium. Allows 1-turn Solar Beam, boosted Synthesis healing, and Sun-enhanced move interactions without needing active Drought.',
      notableUsers: ['Mega Meganium'],
    },
    'dragonize': {
      name: 'Dragonize',
      championsExclusive: true,
      shortEffect: 'Turns Normal-type moves into Dragon-type and boosts their power by 20%.',
      effect: 'Champions-exclusive Ability of Mega Feraligatr. Works like Pixilate/Aerilate for Dragon-type moves, turning Normal attacks into boosted Dragon STAB.',
      notableUsers: ['Mega Feraligatr'],
    },
    'aura-guard': {
      name: 'Aura Guard',
      championsExclusive: true,
      shortEffect: 'Halves incoming physical attack damage.',
      effect: 'Champions-exclusive Ability of Mega Lucario Z. Functions identically to Fur Coat, effectively doubling physical Defense against physical moves.',
      notableUsers: ['Mega Lucario Z'],
    },
    'spicy-spray': {
      name: 'Spicy Spray',
      championsExclusive: true,
      shortEffect: 'Burns attackers that deal damage to this Pokémon.',
      effect: 'Champions-exclusive Ability of Mega Scovillain. Punishes attackers by inflicting Burn upon taking damage.',
      notableUsers: ['Mega Scovillain'],
    },
    'piercing-drill': {
      name: 'Piercing Drill',
      championsExclusive: true,
      shortEffect: 'Contact moves pierce through Protect/Detect for reduced chip damage.',
      effect: 'Champions-exclusive Ability of Mega Excadrill (tuned version of Unseen Fist). Allows contact moves to bypass protection moves.',
      notableUsers: ['Mega Excadrill'],
    },
    'contrary': {
      name: 'Contrary',
      championsPatch: 'Assigned to Mega Staraptor & Mega Malamar in Pokémon Champions.',
      shortEffect: 'Reverses all stat stage changes (drops become boosts, boosts become drops).',
      effect: 'Stat drops raise stats instead (e.g., Mega Staraptor\'s Close Combat gives +1 Def and +1 SpD, and opposing Intimidate gives +1 Atk!). Conversely, Coaching or Swords Dance would lower stats.',
      notableUsers: ['Mega Staraptor', 'Mega Malamar', 'Serperior'],
    },
    'fairy-aura': {
      name: 'Fairy Aura',
      championsPatch: 'Assigned to Mega Floette in Pokémon Champions.',
      shortEffect: 'Boosts the power of all Fairy-type moves on the field by 33%.',
      effect: 'While this Pokémon is active, every Fairy-type move used by any Pokémon (ally or opponent) gains a 1.33× power multiplier.',
      notableUsers: ['Mega Floette', 'Xerneas'],
    },
  },
  moves: {
    'rock-slide': {
      accuracy: 95,
      effectChance: 20,
      championsPatch: 'Dec 2, 2026 Patch: Accuracy buffed 90% → 95%; flinch chance reduced 30% → 20%.',
    },
    'screech': {
      accuracy: 100,
      championsPatch: 'Dec 2, 2026 Patch: Accuracy buffed 85% → 100%.',
    },
    'metal-sound': {
      accuracy: 100,
      championsPatch: 'Dec 2, 2026 Patch: Accuracy buffed 85% → 100%.',
    },
    'steel-wing': {
      accuracy: 100,
      championsPatch: 'Dec 2, 2026 Patch: Accuracy buffed 90% → 100%.',
    },
    'frost-breath': {
      accuracy: 100,
      championsPatch: 'Dec 2, 2026 Patch: Accuracy buffed 90% → 100%.',
    },
  },
};

// 2. Instant Offline Champions & Doubles Mechanics Encyclopedia
export const MECHANICS_KB = [
  {
    id: 'stat-points',
    title: 'Champions Stat Points (SP) System',
    keywords: ['sp', 'stat points', 'ev', 'iv', '66', '32', 'stats formula', 'level 50'],
    summary: 'Pokémon Champions replaces EVs/IVs with a 66 Stat Point (SP) total budget (max 32 SP per stat).',
    details: [
      '1 SP = +1 final stat point at Level 50 (before Nature ×1.1 / ×0.9 rounding).',
      'Total budget per Pokémon: 66 SP across all 6 stats; hard cap of 32 SP in any single stat.',
      'Equivalent to maximum 31 IVs baseline: HP = Base + 75 + SP; Other Stats = floor((Base + 20 + SP) × Nature).',
      'Tip: Two maxed stats take 32 + 32 = 64 SP, leaving exactly 2 SP (e.g., 2 HP or 2 Def) — never waste those 2 points!',
    ],
  },
  {
    id: 'priority-brackets',
    title: 'Doubles Move Priority Brackets',
    keywords: ['priority', 'bracket', 'fake out', 'protect', 'helping hand', 'extreme speed', 'sucker punch', 'grassy glide', 'trick room', 'tailwind'],
    summary: 'Higher priority always moves first regardless of Speed (even under Trick Room). Within the same bracket, Speed / Trick Room decides order.',
    details: [
      '+5: Helping Hand',
      '+4: Protect, Detect, Spiky Shield, Baneful Bunker, Silk Trap, King\'s Shield',
      '+3: Fake Out, Quick Guard, Wide Guard, Crafty Shield',
      '+2: Extreme Speed, Follow Me, Rage Powder, Ally Switch, Feint',
      '+1: Aqua Jet, Bullet Punch, Grassy Glide (in Grassy Terrain), Ice Shard, Mach Punch, Quick Attack, Sucker Punch, Shadow Sneak, Jet Punch, Prankster status moves',
      '0: Standard attacking & status moves (Tailwind, Icy Wind, Heat Wave, Blizzard, etc.)',
      '-3: Focus Punch | -4: Avalanche, Revenge | -6: Roar, Whirlwind, Dragon Tail, Circle Throw | -7: Trick Room',
    ],
  },
  {
    id: 'spread-moves',
    title: 'Doubles Spread Move Reduction (0.75×)',
    keywords: ['spread', '0.75', 'multi target', 'heat wave', 'rock slide', 'blizzard', 'dazzling gleam', 'earthquake', 'hyper voice', 'make it rain'],
    summary: 'When a spread move hits 2 or more targets in Doubles, its damage is multiplied by 0.75×.',
    details: [
      'If only ONE opponent remains on the field (or only 1 target is hit because the other fainted earlier), spread moves deal full 1.0× single-target damage!',
      'Using Protect on one opponent does NOT restore 1.0× damage to the other target—the 0.75× check happens because 2 targets exist on the field.',
      'Wide Guard blocks ALL spread moves targeting your side (Heat Wave, Blizzard, Rock Slide, Hyper Voice, Make It Rain, Earthquake, Dazzling Gleam).',
    ],
  },
  {
    id: 'weather-mechanics',
    title: 'Weather Mechanics (Sun, Rain, Sand, Snow)',
    keywords: ['weather', 'sun', 'drought', 'rain', 'drizzle', 'sand', 'sandstorm', 'snow', 'hail', 'snow warning'],
    summary: 'Weather lasts 5 turns (8 with Heat/Damp/Smooth/Icy Rock). Setting a new weather immediately overwrites the active one.',
    details: [
      'Sun (Drought): Fire moves ×1.5, Water moves ×0.5, Solar Beam fires in 1 turn, Chlorophyll doubles Speed, Thunder/Hurricane drop to 50% accuracy.',
      'Rain (Drizzle): Water moves ×1.5, Fire moves ×0.5, Electro Shot fires in 1 turn, Thunder/Hurricane never miss, Swift Swim doubles Speed.',
      'Sandstorm (Sand Stream): Rock-types get ×1.5 Sp. Def; non-Rock/Ground/Steel take 1/16 chip per turn; Sand Rush doubles Speed.',
      'Snow (Snow Warning): Ice-types get ×1.5 physical Defense (NO chip damage in Gen 9/Champions!); Blizzard has 100% accuracy; enables Aurora Veil.',
    ],
  },
  {
    id: 'terrain-mechanics',
    title: 'Terrain Mechanics (Grassy, Psychic, Electric, Misty)',
    keywords: ['terrain', 'grassy', 'psychic terrain', 'electric terrain', 'misty', 'grounded', 'grassy glide'],
    summary: 'Terrains last 5 turns and affect ONLY grounded Pokémon (Flying-types and Levitate users are unaffected).',
    details: [
      'Grassy Terrain: Grass moves ×1.3, heals grounded mons 1/16 HP per turn, halves Earthquake / Bulldoze / Magnitude damage, makes Grassy Glide +1 priority.',
      'Psychic Terrain: Psychic moves ×1.3, blocks ALL opposing priority moves (+1 or higher like Fake Out, Sucker Punch, Extreme Speed, Prankster status) targeting grounded Pokémon.',
      'Electric Terrain: Electric moves ×1.3, prevents grounded Pokémon from falling asleep (blocks Spore/Sleep Powder/Yawn).',
      'Misty Terrain: Halves Dragon damage against grounded targets and prevents non-volatile status conditions (Burn/Paralysis/Sleep/Poison) on grounded Pokémon.',
    ],
  },
  {
    id: 'status-conditions',
    title: 'Status Conditions (Burn, Paralysis, Sleep, Poison, Freeze)',
    keywords: ['status', 'burn', 'paralyze', 'paralysis', 'sleep', 'poison', 'toxic', 'freeze', 'frozen', 'confusion'],
    summary: 'Quick breakdown of competitive status penalties in Doubles.',
    details: [
      'Burn (BRN): Halves physical attack damage (0.5×, ignored by Guts/Facade) and deals 1/16 max HP chip per turn. Fire-types are immune.',
      'Paralysis (PAR): Halves Speed (0.5×) and has a 25% chance to be fully paralyzed each turn. Electric-types are immune.',
      'Sleep (SLP): Target cannot act for 1–3 turns (random wake check). Blocked by Electric/Misty Terrain, Safety Goggles (for Spore/Sleep Powder), and Grass-types (for powder moves).',
      'Poison (PSN / TOX): Regular Poison deals 1/8 HP per turn; Badly Poisoned escalates 1/16, 2/16, 3/16... Steel and Poison-types are immune.',
      'Freeze (FRZ): 20% chance to thaw each turn; thawed immediately if hit by a Fire-type move or using Scald/Flare Blitz/Flame Wheel. Ice-types cannot be frozen.',
    ],
  },
  {
    id: 'trick-room-speed',
    title: 'Trick Room & Dynamic Speed Order',
    keywords: ['trick room', 'speed', 'dynamic speed', 'tailwind', 'icy wind', 'speed tie', 'mega speed'],
    summary: 'Champions uses dynamic mid-turn Speed updates: Speed changes take effect IMMEDIATELY on the same turn!',
    details: [
      'Dynamic Speed: If Whimsicott sets Prankster Tailwind (or Icy Wind drops speed, or Unburden triggers, or Mega Evolution changes Base Speed), remaining Pokémon move in the NEW speed order immediately that same turn.',
      'Trick Room (-7 priority, lasts 5 turns): Reverses turn order within each priority bracket so slower Pokémon move first. Priority moves (+1/+2/+3) STILL go before 0-priority moves!',
      'Speed Ties: Resolved by a 50/50 coin flip each turn.',
      'Speed Cap Glitch Threshold: Pokémon reaching >= 1809 effective Speed wrap around under Trick Room (rare in Level 50).',
    ],
  },
  {
    id: 'prankster-redirection',
    title: 'Prankster, Redirection & Anti-Priority Rules',
    keywords: ['prankster', 'dark type', 'follow me', 'rage powder', 'armor tail', 'dazzling', 'queenly majesty', 'safety goggles', 'encore', 'taunt'],
    summary: 'Key targeting interactions that decide Doubles games.',
    details: [
      'Prankster (+1 priority to Status moves): FAILS against Dark-type targets (e.g., Whimsicott Encore/Taunt fails into Incineroar or Kingambit). Field moves like Tailwind/Sunny Day still work.',
      'Armor Tail / Dazzling / Queenly Majesty (e.g., Farigiraf): Blocks ALL opposing priority moves targeting either Pokémon on your side—including Fake Out, Sucker Punch, Extreme Speed, and Prankster Taunt/Encore.',
      'Rage Powder vs Follow Me: Rage Powder is a powder move—Grass-types, Overcoat, and Safety Goggles IGNORE it! Follow Me works against everyone except Stalwart/Propeller Tail.',
      'Stalwart (Dec 2026 Patch): Ignores BOTH redirection AND Substitutes.',
    ],
  },
  {
    id: 'protect-odds',
    title: 'Protect, Detect & Consecutive Use Odds',
    keywords: ['protect', 'detect', 'wide guard', 'quick guard', 'consecutive', 'double protect', 'feint'],
    summary: 'Success rate divides by 3 each consecutive turn a protection move is used.',
    details: [
      '1st turn: 100% | 2nd consecutive turn: 33.3% (1/3) | 3rd consecutive turn: 11.1% (1/9).',
      'Wide Guard and Quick Guard do NOT decay when used consecutively by themselves—you can click Wide Guard multiple turns in a row at 100%! However, using Protect AFTER Wide Guard still checks the 1/3 decay.',
      'Feint (+2 priority) breaks Protect/Wide Guard/Quick Guard for the rest of the turn, letting your partner hit through.',
    ],
  },
  {
    id: 'crits-stages',
    title: 'Critical Hits & Stat Stage Multipliers',
    keywords: ['crit', 'critical', 'stat stage', 'intimidate', 'screens', 'reflect', 'light screen', 'aurora veil'],
    summary: 'Crits deal 1.5× damage and ignore your Attack drops, the opponent\'s Defense boosts, and Reflect/Light Screen/Aurora Veil.',
    details: [
      'Base Crit Rate: Stage 0 = 1/24 (4.17%) | Stage +1 = 1/8 (12.5%) | Stage +2 = 1/2 (50%) | Stage +3 = 100%.',
      'Stat Stage Multipliers: +1 = 1.5×, +2 = 2.0×, +3 = 2.5×, +4 = 3.0×, +6 = 4.0× | -1 = 0.67×, -2 = 0.5×, -3 = 0.4×.',
      'Screens (Reflect / Light Screen / Aurora Veil) reduce damage by 1/3 (0.667×) in Doubles (half in Singles), and last 5 turns (8 with Light Clay).',
    ],
  },
  {
    id: 'commander-dozogiri',
    title: 'Dondozo + Tatsugiri Commander Mechanics',
    keywords: ['commander', 'dondozo', 'tatsugiri', 'order up', 'haze', 'clear smog', 'unaware'],
    summary: 'When Tatsugiri (Commander) and Dondozo are on the field together, Tatsugiri enters Dondozo\'s mouth and gives Dondozo +2 to Atk, Def, SpA, SpD, and Spe.',
    details: [
      'While combined, neither Dondozo nor Tatsugiri can switch out, and Tatsugiri cannot be targeted or damaged (though Toxic/Perish Song counters still tick).',
      'Order Up grants an extra +1 boost depending on Tatsugiri form: Curly (+1 Atk), Droopy (+1 Def), Stretchy (+1 Spe).',
      'Best Reg M-D Answers: Haze (Primarina / Murkrow), Clear Smog (Amoonguss), Unaware walls, Intimidate cycling + burn, or timing the KO on Dondozo so Tatsugiri eats a free hit before Mega Evolving into Special Order Mega Tatsugiri.',
    ],
  },
  {
    id: 'reg-md-patch',
    title: 'Regulation M-D Rules & Dec 2, 2026 Balance Patch',
    keywords: ['reg m-d', 'regulation', 'patch', 'update', 'december', 'balance', 'new moves', 'new megas', 'rules'],
    summary: 'Regulation M-D runs Dec 2, 2026 – Mar 3, 2027 (Doubles, Bring 4 of 6, Level 50, Mega Evolution active, No Terastallization).',
    details: [
      'New Megas: Mega Heatran (Water Compaction), Mega Tatsugiri (Special Order: +1 SpA on entry), plus Mega Latias/Latios & 24 newly added Pokémon.',
      'Accuracy Buffs: Rock Slide (90% → 95% acc, flinch 30% → 20%), Screech (85% → 100%), Metal Sound (85% → 100%), Steel Wing (90% → 100%), Frost Breath (90% → 100%).',
      'Ability Buffs: Flash Fire boost persists through Mega Evolution; Stalwart now also bypasses Substitutes.',
      'New Move Distributions: Eeveelutions get Play Rough; Annihilape/Alakazam/Weavile/Rotom get Psych Up; Emboar gets Slack Off; Hydreigon/Beedrill get Roost; Emolga gets Tailwind.',
    ],
  },
];

function getCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
  } catch {
    return {};
  }
}

function setCache(key, value) {
  try {
    const c = getCache();
    c[key] = { ts: Date.now(), data: value };
    // Keep cache compact (max ~100 entries)
    const keys = Object.keys(c);
    if (keys.length > 100) {
      keys.sort((a, b) => (c[a].ts || 0) - (c[b].ts || 0)).slice(0, 20).forEach((k) => delete c[k]);
    }
    localStorage.setItem(CACHE_KEY, JSON.stringify(c));
  } catch {}
}

async function fetchPokeApi(endpoint, slug) {
  const cacheKey = `${endpoint}:${slug}`;
  const cache = getCache();
  if (cache[cacheKey] && Date.now() - cache[cacheKey].ts < 7 * 24 * 3600 * 1000) {
    return cache[cacheKey].data;
  }
  const res = await fetch(`https://pokeapi.co/api/v2/${endpoint}/${encodeURIComponent(slug)}`);
  if (!res.ok) return null;
  const data = await res.json();
  setCache(cacheKey, data);
  return data;
}

function cleanQueryToSlug(raw) {
  let q = raw.toLowerCase().trim();
  // Strip conversational phrasing
  const prefixes = [
    /^how does (the )?(ability |move |item )?/,
    /^what does (the )?(ability |move |item )?/,
    /^what is (the )?(accuracy|power|effect|priority|pp|typing|type|weakness|weaknesses|base stats|stats) (of |for )?/,
    /^explain (the )?(ability |move |item )?/,
    /^(ability|move|item|pokemon|pokémon|mon)\s*[:\-]\s*/,
    /^tell me about /,
    /^info (on |about )?/,
    /^details (on |about |for )?/,
  ];
  for (const rx of prefixes) q = q.replace(rx, '');
  const suffixes = [
    /\s+(work|do|mean|effect|effects|accuracy|power|priority|pp|stats|base stats|weakness|weaknesses|resistances)\?*$/,
    /\s+in (doubles|champions|vgc|pokemon)\?*$/,
    /\?+$/,
  ];
  for (const rx of suffixes) q = q.replace(rx, '');
  return q.trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');
}

function formatEnglishEffect(entries = [], flavor = []) {
  const enEff = entries.find((e) => e.language?.name === 'en');
  const enFlav = [...flavor].reverse().find((f) => f.language?.name === 'en');
  return {
    shortEffect: enEff?.short_effect || enFlav?.flavor_text?.replace(/\s+/g, ' ') || 'No description available.',
    effect: (enEff?.effect || enFlav?.flavor_text || '').replace(/\s+/g, ' ').trim(),
  };
}

function computeTypeChart(defTypes, ability = '') {
  const buckets = { weak4: [], weak2: [], resistHalf: [], resistQuarter: [], immune: [] };
  for (const atkType of ALL_TYPES) {
    const mult = getEffectiveness(atkType, defTypes, ability);
    if (mult === 4) buckets.weak4.push(atkType);
    else if (mult === 2) buckets.weak2.push(atkType);
    else if (mult === 0.5) buckets.resistHalf.push(atkType);
    else if (mult === 0.25) buckets.resistQuarter.push(atkType);
    else if (mult === 0) buckets.immune.push(atkType);
  }
  return buckets;
}

function formatMoveCard(apiData, slug) {
  const override = CHAMPIONS_OVERRIDES.moves[slug];
  const { shortEffect, effect } = formatEnglishEffect(apiData.effect_entries, apiData.flavor_text_entries);
  const effChance = override?.effectChance ?? apiData.effect_chance;
  const cleanShort = shortEffect.replace(/\$effect_chance/g, effChance ?? '');
  const cleanLong = effect.replace(/\$effect_chance/g, effChance ?? '');

  const targetMap = {
    'selected-pokemon': 'Single Target',
    'all-opponents': 'Both Opponents (Spread 0.75×)',
    'all-other-pokemon': 'All Other Pokémon (Hits Ally + Foes, 0.75×)',
    'user': 'Self',
    'users-field': 'Your Side of Field',
    'opponents-field': 'Opponent Side of Field',
    'entire-field': 'Entire Field',
    'ally': 'Ally Only',
    'user-or-ally': 'Self or Ally',
    'random-opponent': 'Random Opponent',
  };

  return {
    kind: 'move',
    name: apiData.name.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' '),
    type: apiData.type?.name ? apiData.type.name[0].toUpperCase() + apiData.type.name.slice(1) : 'Normal',
    category: apiData.damage_class?.name ? apiData.damage_class.name[0].toUpperCase() + apiData.damage_class.name.slice(1) : 'Status',
    power: apiData.power ?? '—',
    accuracy: override?.accuracy ?? (apiData.accuracy ?? 'Always Hits (—)'),
    pp: apiData.pp ?? '—',
    priority: apiData.priority ?? 0,
    target: targetMap[apiData.target?.name] || apiData.target?.name || 'Single Target',
    effectChance: effChance,
    shortEffect: cleanShort,
    effect: cleanLong,
    championsPatch: override?.championsPatch || null,
    source: 'PokéAPI v2 (Live)' + (override ? ' + Champions Dec 2026 Patch' : ''),
  };
}

function formatAbilityCard(apiData, slug) {
  const override = CHAMPIONS_OVERRIDES.abilities[slug];
  const { shortEffect, effect } = formatEnglishEffect(apiData.effect_entries, apiData.flavor_text_entries);
  const notable = (apiData.pokemon || []).slice(0, 6).map((p) =>
    p.pokemon.name.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')
  );
  return {
    kind: 'ability',
    name: override?.name || apiData.name.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' '),
    shortEffect: override?.shortEffect || shortEffect,
    effect: override?.effect || effect || shortEffect,
    championsPatch: override?.championsPatch || (override?.championsExclusive ? 'Pokémon Champions Exclusive Ability' : null),
    notableUsers: override?.notableUsers || notable,
    source: 'PokéAPI v2 (Live)' + (override ? ' + Champions Reg M-D' : ''),
  };
}

function formatItemCard(apiData) {
  const { shortEffect, effect } = formatEnglishEffect(apiData.effect_entries, apiData.flavor_text_entries);
  return {
    kind: 'item',
    name: apiData.name.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' '),
    category: apiData.category?.name?.replace(/-/g, ' ') || 'Held Item',
    shortEffect,
    effect: effect || shortEffect,
    sprite: apiData.sprites?.default || null,
    source: 'PokéAPI v2 (Live)',
  };
}

function formatPokemonCard(name, types, base, abilities, sourceLabel, metaExtra = null) {
  const stats0 = calcChampionsStats(base, { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 }, 'Hardy');
  const statsMax = calcChampionsStats(base, { hp: 32, atk: 32, def: 32, spa: 32, spd: 32, spe: 32 }, 'Timid');
  const statsMaxAtk = calcChampionsStats(base, { hp: 32, atk: 32, def: 32, spa: 32, spd: 32, spe: 32 }, 'Adamant');
  return {
    kind: 'pokemon',
    name,
    types,
    base,
    bst: Object.values(base).reduce((a, b) => a + b, 0),
    abilities,
    speedRange: { min: stats0.spe, maxNeutral: base.spe + 20 + 32, maxPositive: statsMax.spe },
    hpRange: { min: stats0.hp, max: statsMaxAtk.hp },
    matchups: computeTypeChart(types, abilities[0] || ''),
    metaExtra,
    source: sourceLabel,
  };
}

export async function runFreeQuery(rawQuery, category = 'auto', pokedex = {}) {
  const q = rawQuery.trim();
  if (!q) return { results: [], query: '' };
  const lower = q.toLowerCase();
  const results = [];

  // A. Direct Type-vs-Type query ("fire vs water", "does ice beat dragon ground")
  const mentionedTypes = ALL_TYPES.filter((t) => new RegExp(`\\b${t.toLowerCase()}\\b`).test(lower));
  if (mentionedTypes.length >= 2 && /\b(vs|versus|against|beat|beats|hit|hits|effective|on)\b/.test(lower)) {
    const atk = mentionedTypes[0];
    const defs = mentionedTypes.slice(1, 3);
    const mult = getEffectiveness(atk, defs);
    results.push({
      kind: 'type-check',
      title: `${atk} → ${defs.join(' / ')}`,
      multiplier: mult,
      verdict:
        mult === 4 ? '4× Super Effective!' :
        mult === 2 ? '2× Super Effective' :
        mult === 0.5 ? '0.5× Not Very Effective (Resisted)' :
        mult === 0.25 ? '0.25× Doubly Resisted' :
        mult === 0 ? '0× No Effect (Immune)' :
        '1× Neutral Damage',
      source: 'Local Type Engine (0 ms)',
    });
  }

  // B. Check local Reg M-D Pokédex match (covers Mega Heatran, Mega Froslass, Mega Staraptor, etc. accurately!)
  const wantsWeakness = /\b(weak|weakness|weaknesses|resist|resistances|counter|types|typing|stats)\b/.test(lower);
  const localMonKey = Object.keys(pokedex).find((name) => {
    const nl = name.toLowerCase();
    return lower === nl || lower.includes(nl) || nl === cleanQueryToSlug(q).replace(/-/g, ' ');
  });
  if (localMonKey && (category === 'auto' || category === 'pokemon')) {
    const d = pokedex[localMonKey];
    results.push(formatPokemonCard(
      localMonKey,
      d.types,
      d.base,
      d.abilities,
      'Champions Reg M-D Dex (Verified)',
      { usage: d.usage, itemOdds: d.itemOdds, topMoves: d.topMoves, roles: d.roles }
    ));
    if (wantsWeakness) return { results, query: q };
  }

  // C. Check Champions-Exclusive Abilities directly (won't exist on PokéAPI yet!)
  const slug = cleanQueryToSlug(q);
  if ((category === 'auto' || category === 'ability') && CHAMPIONS_OVERRIDES.abilities[slug]) {
    const ov = CHAMPIONS_OVERRIDES.abilities[slug];
    if (ov.championsExclusive) {
      results.push({
        kind: 'ability',
        name: ov.name,
        shortEffect: ov.shortEffect,
        effect: ov.effect,
        championsPatch: 'Pokémon Champions Exclusive Ability (2026)',
        notableUsers: ov.notableUsers,
        source: 'Champions Mechanics Database (0 ms)',
      });
    }
  }

  // D. Check Offline Mechanics Knowledge Base
  if (category === 'auto' || category === 'mechanics') {
    const scoredKb = MECHANICS_KB.map((entry) => {
      let score = 0;
      for (const kw of entry.keywords) {
        if (lower.includes(kw)) score += kw.length > 5 ? 3 : 2;
      }
      if (lower.includes(entry.title.toLowerCase())) score += 5;
      return { entry, score };
    }).filter((x) => x.score >= 2).sort((a, b) => b.score - a.score);

    for (const item of scoredKb.slice(0, 2)) {
      results.push({
        kind: 'mechanics',
        ...item.entry,
        source: 'Champions Doubles Guide (Offline)',
      });
    }
  }

  // E. Live Free PokéAPI v2 Lookup (Moves / Abilities / Items / Pokémon)
  if (slug && slug.length >= 2 && category !== 'mechanics') {
    const endpoints =
      category === 'move' ? ['move'] :
      category === 'ability' ? ['ability'] :
      category === 'item' ? ['item'] :
      category === 'pokemon' ? ['pokemon'] :
      // Smart priority ordering in Auto mode based on query clues
      /\b(accuracy|power|bp|priority|pp|spread|flinch|move)\b/.test(lower) ? ['move', 'ability', 'item', 'pokemon'] :
      /\b(ability|proc|trigger|switch-in)\b/.test(lower) ? ['ability', 'move', 'item', 'pokemon'] :
      /\b(item|held|berry|vest|scarf|sash|band|specs|seed|orb|amulet|cloak)\b/.test(lower) ? ['item', 'move', 'ability', 'pokemon'] :
      ['move', 'ability', 'item', 'pokemon'];

    // Avoid duplicate fetch if already satisfied by Champions-exclusive ability
    const alreadyHasExactAbility = results.some((r) => r.kind === 'ability' && r.name.toLowerCase().replace(/\s+/g, '-') === slug);
    const alreadyHasExactMon = results.some((r) => r.kind === 'pokemon' && r.name.toLowerCase().replace(/\s+/g, '-') === slug);

    const tasks = endpoints.map(async (ep) => {
      if (ep === 'ability' && alreadyHasExactAbility) return null;
      if (ep === 'pokemon' && alreadyHasExactMon) return null;
      try {
        const data = await fetchPokeApi(ep, slug);
        if (!data) return null;
        if (ep === 'move') return formatMoveCard(data, slug);
        if (ep === 'ability') return formatAbilityCard(data, slug);
        if (ep === 'item') return formatItemCard(data);
        if (ep === 'pokemon') {
          const base = { hp: 80, atk: 80, def: 80, spa: 80, spd: 80, spe: 80 };
          const map = { hp: 'hp', attack: 'atk', defense: 'def', 'special-attack': 'spa', 'special-defense': 'spd', speed: 'spe' };
          (data.stats || []).forEach((s) => { if (map[s.stat.name]) base[map[s.stat.name]] = s.base_stat; });
          const types = (data.types || []).map((t) => t.type.name[0].toUpperCase() + t.type.name.slice(1));
          const abils = (data.abilities || []).map((a) => a.ability.name.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' '));
          const dispName = data.name.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
          return formatPokemonCard(dispName, types, base, abils, 'PokéAPI v2 (Live)');
        }
      } catch {
        return null;
      }
      return null;
    });

    const settled = (await Promise.all(tasks)).filter(Boolean);
    results.push(...settled);
  }

  return { results, query: q, slug };
}

// Optional Tier 4: Free-Tier Gemini Direct Browser Q&A (Bring Your Own Free Google AI Studio Key)
export async function askGeminiFreeKey(question, apiKey) {
  const systemPrompt =
    'You are a concise, accurate Pokémon Champions (Regulation M-D, Dec 2026 – Mar 2027) Doubles rules and competitive mechanics expert. ' +
    'Remember Champions rules: Level 50 Doubles (bring 4 of 6), 66 Stat Points (max 32/stat, 1 SP = +1 stat), Mega Evolution active, No Terastallization. ' +
    'Dec 2, 2026 patch facts: Rock Slide is 95% accuracy / 20% flinch; Screech/Metal Sound/Steel Wing/Frost Breath are 100% accuracy; Flash Fire boost persists through Mega Evolution; Stalwart bypasses Substitutes; Mega Heatran has Water Compaction; Mega Tatsugiri has Special Order (+1 SpA on entry); Mega Staraptor has Contrary; Mega Floette has Fairy Aura. ' +
    'Answer in clear, crisp bullet points with exact numbers.';

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: question }] }],
      }),
    }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API HTTP ${res.status}: ${errText.slice(0, 180)}`);
  }
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response returned.';
}
