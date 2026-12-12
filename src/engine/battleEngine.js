// Pokémon Champions Level 50 Battle Engine (66 SP / 32 max per stat)

export const ALL_TYPES = [
  'Normal', 'Fire', 'Water', 'Electric', 'Grass', 'Ice',
  'Fighting', 'Poison', 'Ground', 'Flying', 'Psychic', 'Bug',
  'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy'
];

export const TYPE_COLORS = {
  Normal: 'bg-stone-500/20 text-stone-300 border-stone-500/40',
  Fire: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
  Water: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  Electric: 'bg-amber-400/20 text-amber-300 border-amber-400/40',
  Grass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  Ice: 'bg-cyan-400/20 text-cyan-200 border-cyan-400/40',
  Fighting: 'bg-red-600/20 text-red-300 border-red-500/40',
  Poison: 'bg-fuchsia-600/20 text-fuchsia-300 border-fuchsia-500/40',
  Ground: 'bg-yellow-700/30 text-yellow-300 border-yellow-600/40',
  Flying: 'bg-indigo-400/20 text-indigo-300 border-indigo-400/40',
  Psychic: 'bg-pink-500/20 text-pink-300 border-pink-500/40',
  Bug: 'bg-lime-500/20 text-lime-300 border-lime-500/40',
  Rock: 'bg-amber-700/30 text-amber-200 border-amber-600/40',
  Ghost: 'bg-purple-600/25 text-purple-300 border-purple-500/40',
  Dragon: 'bg-violet-600/25 text-violet-300 border-violet-500/40',
  Dark: 'bg-slate-600/40 text-slate-200 border-slate-500/50',
  Steel: 'bg-zinc-400/20 text-zinc-200 border-zinc-400/40',
  Fairy: 'bg-rose-400/20 text-rose-200 border-rose-400/40',
};

const CHART = {
  Normal: { Rock: 0.5, Ghost: 0, Steel: 0.5 },
  Fire: { Fire: 0.5, Water: 0.5, Grass: 2, Ice: 2, Bug: 2, Rock: 0.5, Dragon: 0.5, Steel: 2 },
  Water: { Fire: 2, Water: 0.5, Grass: 0.5, Ground: 2, Rock: 2, Dragon: 0.5 },
  Electric: { Water: 2, Electric: 0.5, Grass: 0.5, Ground: 0, Flying: 2, Dragon: 0.5 },
  Grass: { Fire: 0.5, Water: 2, Grass: 0.5, Poison: 0.5, Ground: 2, Flying: 0.5, Bug: 0.5, Rock: 2, Dragon: 0.5, Steel: 0.5 },
  Ice: { Fire: 0.5, Water: 0.5, Grass: 2, Ice: 0.5, Ground: 2, Flying: 2, Dragon: 2, Steel: 0.5 },
  Fighting: { Normal: 2, Ice: 2, Poison: 0.5, Flying: 0.5, Psychic: 0.5, Bug: 0.5, Rock: 2, Ghost: 0, Dark: 2, Steel: 2, Fairy: 0.5 },
  Poison: { Grass: 2, Poison: 0.5, Ground: 0.5, Rock: 0.5, Ghost: 0.5, Steel: 0, Fairy: 2 },
  Ground: { Fire: 2, Electric: 2, Grass: 0.5, Poison: 2, Flying: 0, Bug: 0.5, Rock: 2, Steel: 2 },
  Flying: { Electric: 0.5, Grass: 2, Fighting: 2, Bug: 2, Rock: 0.5, Steel: 0.5 },
  Psychic: { Fighting: 2, Poison: 2, Psychic: 0.5, Dark: 0, Steel: 0.5 },
  Bug: { Fire: 0.5, Grass: 2, Fighting: 0.5, Poison: 0.5, Flying: 0.5, Psychic: 2, Ghost: 0.5, Dark: 2, Steel: 0.5, Fairy: 0.5 },
  Rock: { Fire: 2, Ice: 2, Fighting: 0.5, Ground: 0.5, Flying: 2, Bug: 2, Steel: 0.5 },
  Ghost: { Normal: 0, Psychic: 2, Ghost: 2, Dark: 0.5 },
  Dragon: { Dragon: 2, Steel: 0.5, Fairy: 0 },
  Dark: { Fighting: 0.5, Psychic: 2, Ghost: 2, Dark: 0.5, Fairy: 0.5 },
  Steel: { Fire: 0.5, Water: 0.5, Electric: 0.5, Ice: 2, Rock: 2, Steel: 0.5, Fairy: 2 },
  Fairy: { Fire: 0.5, Fighting: 2, Poison: 0.5, Dragon: 2, Dark: 2, Steel: 0.5 },
};

export const NATURES = {
  Adamant: { up: 'atk', down: 'spa' },
  Jolly: { up: 'spe', down: 'spa' },
  Modest: { up: 'spa', down: 'atk' },
  Timid: { up: 'spe', down: 'atk' },
  Bold: { up: 'def', down: 'atk' },
  Calm: { up: 'spd', down: 'atk' },
  Careful: { up: 'spd', down: 'spa' },
  Impish: { up: 'def', down: 'spa' },
  Quiet: { up: 'spa', down: 'spe' },
  Brave: { up: 'atk', down: 'spe' },
  Relaxed: { up: 'def', down: 'spe' },
  Sassy: { up: 'spd', down: 'spe' },
  Hardy: { up: null, down: null },
};

export const MOVES_DB = {
  'Fake Out': { type: 'Normal', cat: 'Physical', bp: 40, spread: false, priority: 3, contact: true },
  'Grassy Glide': { type: 'Grass', cat: 'Physical', bp: 55, spread: false, priority: 1, contact: true },
  'Wood Hammer': { type: 'Grass', cat: 'Physical', bp: 120, spread: false, contact: true },
  'U-turn': { type: 'Bug', cat: 'Physical', bp: 70, spread: false, contact: true },
  'High Horsepower': { type: 'Ground', cat: 'Physical', bp: 95, spread: false, contact: true },
  'Dire Claw': { type: 'Poison', cat: 'Physical', bp: 80, spread: false, contact: true },
  'Close Combat': { type: 'Fighting', cat: 'Physical', bp: 120, spread: false, contact: true },
  'Acrobatics': { type: 'Flying', cat: 'Physical', bp: 110, spread: false, contact: true },
  'Flare Blitz': { type: 'Fire', cat: 'Physical', bp: 120, spread: false, contact: true },
  'Knock Off': { type: 'Dark', cat: 'Physical', bp: 97.5, spread: false, contact: true },
  'Parting Shot': { type: 'Dark', cat: 'Status', bp: 0 },
  'Protect': { type: 'Normal', cat: 'Status', bp: 0 },
  'Hyper Voice': { type: 'Normal', cat: 'Special', bp: 90, spread: true, sound: true },
  'Moonblast': { type: 'Fairy', cat: 'Special', bp: 95, spread: false },
  'Haze': { type: 'Ice', cat: 'Status', bp: 0 },
  'Icy Wind': { type: 'Ice', cat: 'Special', bp: 55, spread: true },
  'Blizzard': { type: 'Ice', cat: 'Special', bp: 110, spread: true },
  'Shadow Ball': { type: 'Ghost', cat: 'Special', bp: 80, spread: false },
  'Aurora Veil': { type: 'Ice', cat: 'Status', bp: 0 },
  'Light of Ruin': { type: 'Fairy', cat: 'Special', bp: 140, spread: false },
  'Dazzling Gleam': { type: 'Fairy', cat: 'Special', bp: 80, spread: true },
  'Energy Ball': { type: 'Grass', cat: 'Special', bp: 90, spread: false },
  'Heat Wave': { type: 'Fire', cat: 'Special', bp: 95, spread: true },
  'Solar Beam': { type: 'Grass', cat: 'Special', bp: 120, spread: false },
  'Overheat': { type: 'Fire', cat: 'Special', bp: 130, spread: false },
  'Earthquake': { type: 'Ground', cat: 'Physical', bp: 100, spread: true },
  'Dragon Claw': { type: 'Dragon', cat: 'Physical', bp: 80, spread: false, contact: true },
  'Stomping Tantrum': { type: 'Ground', cat: 'Physical', bp: 75, spread: false, contact: true },
  'Rock Slide': { type: 'Rock', cat: 'Physical', bp: 75, spread: true },
  'Draco Meteor': { type: 'Dragon', cat: 'Special', bp: 130, spread: false },
  'Double-Edge': { type: 'Normal', cat: 'Physical', bp: 120, spread: false, contact: true },
  'Tailwind': { type: 'Flying', cat: 'Status', bp: 0 },
  'Make It Rain': { type: 'Steel', cat: 'Special', bp: 120, spread: true },
  'Power Gem': { type: 'Rock', cat: 'Special', bp: 80, spread: false },
  'Trick': { type: 'Psychic', cat: 'Status', bp: 0 },
  'Brave Bird': { type: 'Flying', cat: 'Physical', bp: 120, spread: false, contact: true },
  'Earth Power': { type: 'Ground', cat: 'Special', bp: 90, spread: false },
  'Flash Cannon': { type: 'Steel', cat: 'Special', bp: 80, spread: false },
  'Kowtow Cleave': { type: 'Dark', cat: 'Physical', bp: 85, spread: false, contact: true },
  'Sucker Punch': { type: 'Dark', cat: 'Physical', bp: 70, spread: false, priority: 1, contact: true },
  'Iron Head': { type: 'Steel', cat: 'Physical', bp: 80, spread: false, contact: true },
  'Trick Room': { type: 'Psychic', cat: 'Status', bp: 0 },
  'Psychic': { type: 'Psychic', cat: 'Special', bp: 90, spread: false },
  'Helping Hand': { type: 'Normal', cat: 'Status', bp: 0 },
  'Encore': { type: 'Normal', cat: 'Status', bp: 0 },
  'Sunny Day': { type: 'Fire', cat: 'Status', bp: 0 },
  'Electro Shot': { type: 'Electric', cat: 'Special', bp: 130, spread: false },
  'Body Press': { type: 'Fighting', cat: 'Physical', bp: 80, spread: false, usesDef: true, contact: true },
  'Weather Ball': { type: 'Water', cat: 'Special', bp: 100, spread: false },
  'Hurricane': { type: 'Flying', cat: 'Special', bp: 110, spread: false },
  'Wide Guard': { type: 'Rock', cat: 'Status', bp: 0 },
  'Wave Crash': { type: 'Water', cat: 'Physical', bp: 120, spread: false, contact: true },
  'Order Up': { type: 'Dragon', cat: 'Physical', bp: 80, spread: false },
  'Muddy Water': { type: 'Water', cat: 'Special', bp: 90, spread: true },
  'Flamethrower': { type: 'Fire', cat: 'Special', bp: 90, spread: false },
  'Sludge Bomb': { type: 'Poison', cat: 'Special', bp: 90, spread: false },
  'Perish Song': { type: 'Normal', cat: 'Status', bp: 0 },
  'Low Kick': { type: 'Fighting', cat: 'Physical', bp: 100, spread: false, contact: true },
  'Quick Attack': { type: 'Normal', cat: 'Physical', bp: 40, spread: false, priority: 1, contact: true },
  'Yawn': { type: 'Normal', cat: 'Status', bp: 0 },
  'Stored Power': { type: 'Psychic', cat: 'Special', bp: 100, spread: false },
  'Calm Mind': { type: 'Psychic', cat: 'Status', bp: 0 },
  'Recover': { type: 'Normal', cat: 'Status', bp: 0 },
  'Head Smash': { type: 'Rock', cat: 'Physical', bp: 150, spread: false, contact: true },
  'Zen Headbutt': { type: 'Psychic', cat: 'Physical', bp: 80, spread: false, contact: true },
  'Extreme Speed': { type: 'Normal', cat: 'Physical', bp: 80, spread: false, priority: 2, contact: true },
  'Outrage': { type: 'Dragon', cat: 'Physical', bp: 120, spread: false, contact: true },
  'Matcha Gotcha': { type: 'Grass', cat: 'Special', bp: 80, spread: true },
  'Rage Powder': { type: 'Bug', cat: 'Status', bp: 0 },
  'Life Dew': { type: 'Water', cat: 'Status', bp: 0 },
  'Leaf Storm': { type: 'Grass', cat: 'Special', bp: 130, spread: false },
  'Sleep Powder': { type: 'Grass', cat: 'Status', bp: 0 },
  'Last Respects': { type: 'Ghost', cat: 'Physical', bp: 100, spread: false },
  'Aqua Jet': { type: 'Water', cat: 'Physical', bp: 40, spread: false, priority: 1, contact: true },
  'Flip Turn': { type: 'Water', cat: 'Physical', bp: 60, spread: false, contact: true },
  'Heavy Slam': { type: 'Steel', cat: 'Physical', bp: 100, spread: false, contact: true },
  'Psychic Fangs': { type: 'Psychic', cat: 'Physical', bp: 85, spread: false, contact: true },
  'Bullet Punch': { type: 'Steel', cat: 'Physical', bp: 40, spread: false, priority: 1, contact: true },
  'Rage Fist': { type: 'Ghost', cat: 'Physical', bp: 100, spread: false, contact: true },
  'Drain Punch': { type: 'Fighting', cat: 'Physical', bp: 75, spread: false, contact: true },
  'Bulk Up': { type: 'Fighting', cat: 'Status', bp: 0 },
  'Follow Me': { type: 'Normal', cat: 'Status', bp: 0 },
  'Beat Up': { type: 'Dark', cat: 'Physical', bp: 20, spread: false },
  'Super Fang': { type: 'Normal', cat: 'Physical', bp: 60, spread: false },
  'Reflect': { type: 'Psychic', cat: 'Status', bp: 0 },
  'Light Screen': { type: 'Psychic', cat: 'Status', bp: 0 },
  'Spirit Break': { type: 'Fairy', cat: 'Physical', bp: 75, spread: false, contact: true },
  'Thunder Wave': { type: 'Electric', cat: 'Status', bp: 0 },
};

export function getEffectiveness(moveType, defTypes, defAbility = '') {
  if (moveType === 'Ground' && defAbility === 'Levitate') return 0;
  if (moveType === 'Fire' && defAbility === 'Flash Fire') return 0;
  return defTypes.reduce((mult, t) => {
    const val = CHART[moveType]?.[t];
    return mult * (val === undefined ? 1 : val);
  }, 1);
}

// Champions Level 50 Stat Points: 1 SP = +1 stat before Nature multiplier
export function calcChampionsStats(base, sp = {}, nature = 'Hardy') {
  const nat = NATURES[nature] || NATURES.Hardy;
  const hp = base.hp + 75 + (sp.hp || 0);
  const calcOther = (stat) => {
    const raw = base[stat] + 20 + (sp[stat] || 0);
    if (nat.up === stat) return Math.floor(raw * 1.1);
    if (nat.down === stat) return Math.floor(raw * 0.9);
    return raw;
  };
  return {
    hp,
    atk: calcOther('atk'),
    def: calcOther('def'),
    spa: calcOther('spa'),
    spd: calcOther('spd'),
    spe: calcOther('spe'),
  };
}

export function getEffectiveSpeed(monData, set, field = {}) {
  const stats = calcChampionsStats(monData.base, set.sp, set.nature);
  let spe = stats.spe;
  if (set.item === 'Choice Scarf') spe = Math.floor(spe * 1.5);
  if (field.tailwind) spe = Math.floor(spe * 2);
  if (field.unburden && set.ability === 'Unburden') spe = Math.floor(spe * 2);
  if (field.weather === 'Sun' && set.ability === 'Chlorophyll') spe = Math.floor(spe * 2);
  if (field.weather === 'Rain' && set.ability === 'Swift Swim') spe = Math.floor(spe * 2);
  if (field.weather === 'Sand' && set.ability === 'Sand Rush') spe = Math.floor(spe * 2);
  return spe;
}

function stageMult(stage = 0) {
  if (stage >= 0) return (2 + stage) / 2;
  return 2 / (2 - stage);
}

export function calculateDamage(attackerInfo, defenderInfo, moveName, opts = {}) {
  const move = MOVES_DB[moveName] || { type: 'Normal', cat: 'Physical', bp: 80, spread: false };
  if (move.cat === 'Status' || !move.bp) {
    return { minPct: 0, maxPct: 0, rolls: Array(16).fill(0), koText: 'Status move', eff: 1, minDmg: 0, maxDmg: 0, defHp: 100 };
  }

  const atkStats = calcChampionsStats(attackerInfo.dex.base, attackerInfo.set.sp, attackerInfo.set.nature);
  const defStats = calcChampionsStats(defenderInfo.dex.base, defenderInfo.set.sp, defenderInfo.set.nature);

  let moveType = move.type;
  let bp = move.bp;
  const atkAbil = attackerInfo.set.ability;
  const defAbil = defenderInfo.set.ability;

  // -ate / Liquid Voice abilities
  if (moveType === 'Normal' && atkAbil === 'Pixilate') { moveType = 'Fairy'; bp = Math.floor(bp * 1.2); }
  if (moveType === 'Normal' && atkAbil === 'Aerilate') { moveType = 'Flying'; bp = Math.floor(bp * 1.2); }
  if (move.sound && atkAbil === 'Liquid Voice') { moveType = 'Water'; }
  if (atkAbil === 'Tough Claws' && move.contact) bp = Math.floor(bp * 1.3);
  if (atkAbil === 'Sheer Force' && !['Protect', 'Head Smash'].includes(moveName)) bp = Math.floor(bp * 1.3);
  if (opts.terrain === 'Grassy' && moveType === 'Grass') bp = Math.floor(bp * 1.3);
  if (opts.terrain === 'Grassy' && moveName === 'Earthquake') bp = Math.floor(bp * 0.5);
  if (atkAbil === 'Fairy Aura' && moveType === 'Fairy') bp = Math.floor(bp * 1.33);
  if (atkAbil === 'Fire Mane' && moveType === 'Fire') bp = Math.floor(bp * 1.5);
  if (opts.helpingHand) bp = Math.floor(bp * 1.5);

  const eff = getEffectiveness(moveType, defenderInfo.dex.types, defAbil);
  if (eff === 0) {
    return { minPct: 0, maxPct: 0, rolls: Array(16).fill(0), koText: 'Immune (0%)', eff: 0, minDmg: 0, maxDmg: 0, defHp: defStats.hp };
  }

  const isPhys = move.cat === 'Physical';
  let A = move.usesDef ? atkStats.def : (isPhys ? atkStats.atk : atkStats.spa);
  let D = isPhys ? defStats.def : defStats.spd;

  const atkStage = opts.atkStage || 0;
  const defStage = opts.defStage || 0;
  A = Math.floor(A * stageMult(opts.crit && atkStage < 0 ? 0 : atkStage));
  D = Math.floor(D * stageMult(opts.crit && defStage > 0 ? 0 : defStage));

  if (isPhys && attackerInfo.set.item === 'Choice Band') A = Math.floor(A * 1.5);
  if (!isPhys && attackerInfo.set.item === 'Choice Specs') A = Math.floor(A * 1.5);
  if (!isPhys && defenderInfo.set.item === 'Assault Vest') D = Math.floor(D * 1.5);
  if (opts.weather === 'Sand' && !isPhys && defenderInfo.dex.types.includes('Rock')) D = Math.floor(D * 1.5);
  if (opts.weather === 'Snow' && isPhys && defenderInfo.dex.types.includes('Ice')) D = Math.floor(D * 1.5);

  const baseDmg = Math.floor(Math.floor(Math.floor((2 * 50) / 5 + 2) * bp * (A / Math.max(1, D))) / 50) + 2;

  let mod = 1;
  if (move.spread && opts.doublesSpread !== false) mod *= 0.75;
  if (opts.weather === 'Sun' && moveType === 'Fire') mod *= 1.5;
  if (opts.weather === 'Sun' && moveType === 'Water') mod *= 0.5;
  if (opts.weather === 'Rain' && moveType === 'Water') mod *= 1.5;
  if (opts.weather === 'Rain' && moveType === 'Fire') mod *= 0.5;
  if (opts.crit) mod *= 1.5;
  if (attackerInfo.dex.types.includes(moveType)) mod *= (atkAbil === 'Adaptability' ? 2.0 : 1.5);
  mod *= eff;
  if (opts.burned && isPhys) mod *= 0.5;
  if (!opts.crit && opts.screens) mod *= 0.667;
  if (attackerInfo.set.item === 'Life Orb') mod *= 1.3;
  if (attackerInfo.set.item === 'Miracle Seed' && moveType === 'Grass') mod *= 1.2;
  if (attackerInfo.set.item === 'Black Glasses' && moveType === 'Dark') mod *= 1.2;
  if (attackerInfo.set.item === 'Metal Coat' && moveType === 'Steel') mod *= 1.2;

  const rolls = [];
  for (let i = 0; i < 16; i++) {
    const r = Math.floor(baseDmg * ((85 + i) / 100));
    rolls.push(Math.max(1, Math.floor(r * mod)));
  }

  const minDmg = rolls[0];
  const maxDmg = rolls[15];
  const minPct = Number(((minDmg / defStats.hp) * 100).toFixed(1));
  const maxPct = Number(((maxDmg / defStats.hp) * 100).toFixed(1));

  const ohkoCount = rolls.filter((r) => r >= defStats.hp).length;
  const twoHkoCount = rolls.filter((r) => r * 2 >= defStats.hp).length;
  let koText = '3HKO+';
  if (ohkoCount === 16) koText = 'Guaranteed OHKO';
  else if (ohkoCount > 0) koText = `${((ohkoCount / 16) * 100).toFixed(1)}% OHKO`;
  else if (twoHkoCount === 16) koText = 'Guaranteed 2HKO';
  else if (twoHkoCount > 0) koText = `${((twoHkoCount / 16) * 100).toFixed(1)}% 2HKO`;

  return { minPct, maxPct, rolls, koText, eff, minDmg, maxDmg, defHp: defStats.hp, ohkoProb: ohkoCount / 16 };
}

export function analyzeMatchup(myTeam, oppTeam, pokedex, fieldOpts = {}) {
  const validMy = myTeam.filter((m) => m && pokedex[m.species]);
  const validOpp = oppTeam.filter((m) => m && pokedex[m.species]);
  if (validMy.length === 0 || validOpp.length === 0) return null;

  // Build 6x6 matrix
  const matrix = validMy.map((mine) =>
    validOpp.map((opp) => {
      const myDex = pokedex[mine.species];
      const oppDex = pokedex[opp.species];

      let bestOff = { maxPct: 0, minPct: 0, move: '-', koText: '-' };
      for (const mv of mine.moves || myDex.defaultSet.moves) {
        const res = calculateDamage({ dex: myDex, set: mine }, { dex: oppDex, set: opp }, mv, fieldOpts);
        if (res.maxPct > bestOff.maxPct) bestOff = { ...res, move: mv };
      }

      let worstDef = { maxPct: 0, minPct: 0, move: '-', koText: '-' };
      for (const mv of opp.moves || oppDex.defaultSet.moves) {
        const res = calculateDamage({ dex: oppDex, set: opp }, { dex: myDex, set: mine }, mv, fieldOpts);
        if (res.maxPct > worstDef.maxPct) worstDef = { ...res, move: mv };
      }

      const mySpe = getEffectiveSpeed(myDex, mine, fieldOpts);
      const oppSpe = getEffectiveSpeed(oppDex, opp, fieldOpts);
      const faster = fieldOpts.trickRoom ? mySpe < oppSpe : mySpe > oppSpe;

      // Pairwise score (-3 to +3)
      let score = 0;
      if (bestOff.maxPct >= 100) score += 2.0;
      else if (bestOff.maxPct >= 55) score += 1.0;
      if (worstDef.maxPct >= 100) score -= 2.2;
      else if (worstDef.maxPct >= 55) score -= 1.0;
      if (faster) score += 0.5;
      else if (mySpe !== oppSpe) score -= 0.4;

      return { mine, opp, bestOff, worstDef, mySpe, oppSpe, faster, score };
    })
  );

  // Detect opponent archetypes
  const oppNames = validOpp.map((o) => o.species);
  const oppRoles = validOpp.flatMap((o) => pokedex[o.species].roles || []);
  const archetypes = [];
  if (oppNames.includes('Dondozo') && oppNames.includes('Tatsugiri')) archetypes.push('Commander (DozoGiri)');
  if (oppNames.includes('Rillaboom') && oppNames.includes('Sneasler')) archetypes.push('Grassy Seed Sneasler Core');
  if (oppNames.includes('Mega Charizard Y') || oppNames.includes('Venusaur')) archetypes.push('Drought Sun Offense');
  if (oppNames.includes('Pelipper') && (oppNames.includes('Archaludon') || oppNames.includes('Basculegion'))) archetypes.push('Drizzle Rain');
  if (oppNames.includes('Mega Froslass')) archetypes.push('Snow Warning Blizzard');
  if (oppNames.includes('Mega Tyranitar') && oppNames.includes('Excadrill')) archetypes.push('Sand Rush Offense');
  if (oppRoles.filter((r) => r === 'Trick Room').length >= 1) archetypes.push('Trick Room Mode');
  if (oppRoles.filter((r) => r === 'Tailwind').length >= 1) archetypes.push('Tailwind Speed Control');
  if (archetypes.length === 0) archetypes.push('Balanced Goodstuffs');

  // Individual mon scores across the opponent 6
  const monScores = validMy.map((m, idx) => {
    const row = matrix[idx];
    const avg = row.reduce((acc, cell) => acc + cell.score, 0) / row.length;
    const ohkos = row.filter((c) => c.bestOff.maxPct >= 100).length;
    const threatened = row.filter((c) => c.worstDef.maxPct >= 100).length;
    const roles = pokedex[m.species].roles || [];
    const roleBonus =
      (roles.includes('Fake Out') || roles.includes('Tailwind') || roles.includes('Trick Room') ? 0.35 : 0) +
      (roles.includes('Intimidate') ? 0.25 : 0);
    return { index: idx, mon: m, avg: avg + roleBonus, ohkos, threatened, roles };
  });

  // Evaluate all C(n, 2) lead pairs
  const leadPairs = [];
  for (let i = 0; i < monScores.length; i++) {
    for (let j = i + 1; j < monScores.length; j++) {
      const a = monScores[i];
      const b = monScores[j];
      const synergy =
        (a.roles.includes('Tailwind') || a.roles.includes('Fake Out') || a.roles.includes('Trick Room') ? 0.6 : 0) +
        (b.roles.includes('Spread Attacker') || b.roles.includes('Mega') ? 0.45 : 0);
      // Penalize both leads getting OHKO'd by the same opponent
      let sharedThreatPenalty = 0;
      for (let k = 0; k < validOpp.length; k++) {
        if (matrix[i][k].worstDef.maxPct >= 95 && matrix[j][k].worstDef.maxPct >= 95) {
          sharedThreatPenalty += 0.9;
        }
      }
      // Reward covering top opponent threats cleanly
      let oppCoverage = 0;
      for (let k = 0; k < validOpp.length; k++) {
        const bestIntoK = Math.max(matrix[i][k].bestOff.maxPct, matrix[j][k].bestOff.maxPct);
        if (bestIntoK >= 95) oppCoverage += 0.45;
      }
      leadPairs.push({
        lead: [a.mon, b.mon],
        indices: [i, j],
        score: a.avg + b.avg + synergy + oppCoverage - sharedThreatPenalty,
        sharedThreatPenalty,
      });
    }
  }
  leadPairs.sort((x, y) => y.score - x.score);

  const primaryLead = leadPairs[0] || { lead: validMy.slice(0, 2), indices: [0, 1], score: 0 };
  const altLead = leadPairs.find((p) => !p.indices.every((i) => primaryLead.indices.includes(i))) || leadPairs[1] || primaryLead;

  const remaining = monScores
    .filter((m) => !primaryLead.indices.includes(m.index))
    .sort((a, b) => b.avg - a.avg);
  const backTwo = remaining.slice(0, 2).map((r) => r.mon);

  // Overall matchup rating (0-100)
  const top4Avg = [...primaryLead.indices, ...remaining.slice(0, 2).map((r) => r.index)]
    .map((idx) => monScores[idx]?.avg || 0)
    .reduce((a, b) => a + b, 0) / Math.min(4, validMy.length);
  const rating = Math.max(15, Math.min(92, Math.round(52 + top4Avg * 14)));

  // Watchouts
  const watchouts = [];
  for (const opp of validOpp) {
    const dex = pokedex[opp.species];
    const scarfEntry = (dex.itemOdds || []).find(([it]) => it === 'Choice Scarf');
    if (scarfEntry && scarfEntry[1] >= 12) {
      watchouts.push({
        severity: 'high',
        title: `Choice Scarf Alert: ${opp.species} (${scarfEntry[1]}% meta usage)`,
        detail: `Can jump to ${getEffectiveSpeed(dex, { ...opp, item: 'Choice Scarf' }, fieldOpts)} Speed and snipe fragile leads.`,
      });
    }
  }

  for (let i = 0; i < validMy.length; i++) {
    for (let j = 0; j < validOpp.length; j++) {
      const cell = matrix[i][j];
      if (cell.worstDef.maxPct >= 100 && primaryLead.indices.includes(i)) {
        watchouts.push({
          severity: 'critical',
          title: `Lead OHKO Threat: ${cell.opp.species} → ${cell.mine.species}`,
          detail: `${cell.worstDef.move} deals ${cell.worstDef.minPct}–${cell.worstDef.maxPct}% (${cell.worstDef.koText}). Position Protect or pivot.`,
        });
      }
    }
  }

  if (archetypes.includes('Commander (DozoGiri)')) {
    watchouts.push({
      severity: 'critical',
      title: 'Dondozo + Tatsugiri Commander Check',
      detail: 'Keep Haze / Clear Smog / Intimidate cycling or fast Special nukes healthy in the back to avoid getting swept at +2.',
    });
  }
  if (archetypes.includes('Trick Room Mode')) {
    watchouts.push({
      severity: 'medium',
      title: 'Trick Room Setter Detected',
      detail: 'Respect Fake Out + Trick Room or Armor Tail Farigiraf blocking your priority; double-target or lead Taunt/Encore.',
    });
  }
  if (archetypes.includes('Grassy Seed Sneasler Core')) {
    watchouts.push({
      severity: 'high',
      title: 'Unburden Sneasler Speed Flip',
      detail: 'Grassy Seed procs instantly on Rillaboom Terrain, doubling Sneasler speed (~340+ Spe) and boosting Def +1.',
    });
  }

  // Build 12-mon turn order
  const speedOrder = [
    ...validMy.map((m) => ({
      side: 'my',
      species: m.species,
      item: m.item,
      spe: getEffectiveSpeed(pokedex[m.species], m, { ...fieldOpts, tailwind: fieldOpts.myTailwind }),
    })),
    ...validOpp.map((m) => ({
      side: 'opp',
      species: m.species,
      item: m.item,
      spe: getEffectiveSpeed(pokedex[m.species], m, { ...fieldOpts, tailwind: fieldOpts.oppTailwind }),
    })),
  ].sort((a, b) => (fieldOpts.trickRoom ? a.spe - b.spe : b.spe - a.spe));

  return {
    rating,
    verdict: rating >= 62 ? 'Favorable' : rating <= 44 ? 'Unfavorable' : 'Even / Skill Matchup',
    archetypes,
    primaryLead: primaryLead.lead,
    altLead: altLead.lead,
    backTwo,
    watchouts: watchouts.slice(0, 7),
    matrix,
    speedOrder,
    monScores,
  };
}

export function exportPokepaste(team) {
  return team
    .filter((m) => m && m.species)
    .map((m) => {
      const spParts = Object.entries(m.sp || {})
        .filter(([, v]) => v > 0)
        .map(([k, v]) => `${v} ${k.toUpperCase()}`)
        .join(' / ');
      const moves = (m.moves || []).map((mv) => `- ${mv}`).join('\n');
      return `${m.species} @ ${m.item || 'No Item'}\nAbility: ${m.ability}\nLevel: 50\nEVs: ${spParts || '0 HP'}\n${m.nature || 'Hardy'} Nature\n${moves}`;
    })
    .join('\n\n');
}

export function importPokepaste(text, pokedex) {
  const blocks = text.trim().split(/\n\s*\n/).filter(Boolean);
  const team = [];
  for (const block of blocks.slice(0, 6)) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    const first = lines[0];
    const [rawName, rawItem] = first.split('@').map((s) => s.trim());
    const cleanName = rawName.replace(/\s*\([MF]\)\s*$/, '').replace(/^.*\((.+)\)$/, '$1').trim();
    const matchedKey = Object.keys(pokedex).find((k) => k.toLowerCase() === cleanName.toLowerCase());
    if (!matchedKey) continue;
    const defSet = pokedex[matchedKey].defaultSet;
    const mon = {
      species: matchedKey,
      item: rawItem || defSet.item,
      ability: defSet.ability,
      nature: defSet.nature,
      sp: { ...defSet.sp },
      moves: [],
    };
    for (const line of lines.slice(1)) {
      if (line.startsWith('Ability:')) mon.ability = line.replace('Ability:', '').trim();
      else if (line.endsWith('Nature')) mon.nature = line.replace('Nature', '').trim();
      else if (line.startsWith('EVs:')) {
        const parsed = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
        line.replace('EVs:', '').split('/').forEach((chunk) => {
          const m = chunk.trim().match(/^(\d+)\s+(\w+)$/);
          if (m) {
            const key = m[2].toLowerCase();
            if (key in parsed) parsed[key] = Number(m[1]);
          }
        });
        const total = Object.values(parsed).reduce((a, b) => a + b, 0);
        if (total > 66) {
          Object.keys(parsed).forEach((k) => { parsed[k] = Math.min(32, Math.round(parsed[k] / 8)); });
        }
        mon.sp = parsed;
      } else if (line.startsWith('-')) {
        mon.moves.push(line.replace(/^-+\s*/, '').trim());
      }
    }
    if (mon.moves.length === 0) mon.moves = [...defSet.moves];
    team.push(mon);
  }
  return team;
}
