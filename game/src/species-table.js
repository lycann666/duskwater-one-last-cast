// The twelve Duskwater species: where and when each bites, how it fights, what it pays.
export const SPECIES = [
  { id:'ember-perch', name:'Ember Perch', rarity:'Common', spots:['reeds','dock'], times:['Dawn','Midday','Dusk'], kg:[0.2,0.9], coinsPerKg:14, fight:0.35, body:'#e88a3a', belly:'#ffd9a0', fin:'#b84a2a', pattern:'stripes', shape:0.42 },
  { id:'reed-darter', name:'Reed Darter', rarity:'Common', spots:['reeds'], times:['Dawn','Midday'], kg:[0.1,0.5], coinsPerKg:16, fight:0.3, body:'#7ec850', belly:'#e8f6b0', fin:'#3a8a4a', pattern:'stripe', shape:0.3 },
  { id:'silver-minnow', name:'Silver Minnow', rarity:'Common', spots:['reeds','dock','deep'], times:['Dawn','Midday','Dusk','Night'], kg:[0.05,0.3], coinsPerKg:20, fight:0.2, body:'#c8d8e8', belly:'#ffffff', fin:'#8aa8c0', pattern:'plain', shape:0.28 },
  { id:'dock-bream', name:'Dock Bream', rarity:'Common', spots:['dock'], times:['Midday','Dusk'], kg:[0.5,1.6], coinsPerKg:12, fight:0.45, body:'#a89878', belly:'#e8dcc0', fin:'#6e5c3a', pattern:'scales', shape:0.55 },
  { id:'dusk-pike', name:'Dusk Pike', rarity:'Uncommon', spots:['dock','deep'], times:['Dusk','Night'], kg:[1.2,4.2], coinsPerKg:18, fight:0.75, body:'#4a7a5e', belly:'#d8e8c0', fin:'#2a4a3a', pattern:'spots', shape:0.26 },
  { id:'copper-trout', name:'Copper Trout', rarity:'Uncommon', spots:['dock','deep'], times:['Dawn','Dusk'], kg:[0.6,2.0], coinsPerKg:24, fight:0.65, body:'#c06a3a', belly:'#ffe0b8', fin:'#7a3a1e', pattern:'spots', shape:0.36 },
  { id:'moon-koi', name:'Moon Koi', rarity:'Rare', spots:['deep','dock'], times:['Dusk','Night'], kg:[2.5,7.5], coinsPerKg:22, fight:0.9, body:'#f2e8d8', belly:'#ffffff', fin:'#e85a3a', pattern:'patches', shape:0.48 },
  { id:'lantern-eel', name:'Lantern Eel', rarity:'Rare', spots:['deep'], times:['Night'], kg:[0.8,2.6], coinsPerKg:34, fight:0.7, body:'#2a3a6e', belly:'#7ef0d8', fin:'#1a2447', pattern:'glow', shape:0.16 },
  { id:'velvet-catfish', name:'Velvet Catfish', rarity:'Uncommon', spots:['deep','dock'], times:['Night','Dusk'], kg:[1.5,5.0], coinsPerKg:15, fight:0.8, body:'#5e4a6e', belly:'#c0a8d0', fin:'#3a2a4a', pattern:'plain', shape:0.4, whiskers:true },
  { id:'sunscale', name:'Sunscale', rarity:'Rare', spots:['reeds','dock'], times:['Midday'], kg:[0.4,1.4], coinsPerKg:40, fight:0.55, body:'#f6c832', belly:'#fff3b0', fin:'#e88a1e', pattern:'scales', shape:0.5 },
  { id:'storm-bass', name:'Storm Bass', rarity:'Uncommon', spots:['deep','dock'], times:['Dawn','Midday','Dusk'], kg:[0.9,3.4], coinsPerKg:19, fight:0.85, body:'#3a6ea8', belly:'#d0e8f8', fin:'#1e3a5e', pattern:'stripes', shape:0.44 },
  { id:'grandmother', name:'Old Grandmother', rarity:'Legendary', spots:['deep'], times:['Dusk','Night'], kg:[6,12], coinsPerKg:30, fight:1.25, body:'#8a5aa8', belly:'#e8d0f8', fin:'#f6c832', pattern:'glow', shape:0.52 },
];
export const RARITY_COLOR = { Common:'#c8d8e8', Uncommon:'#7ef0a8', Rare:'#6ec8ff', Legendary:'#ffd76e' };
export function speciesById(id) { return SPECIES.find((s) => s.id === id); }
// Weighted pick: spot and time of day gate the pool, bait tilts rarity, depth favours weight.
export function pickSpecies(rng, spotId, phase, bait) {
  const pool = SPECIES.filter((s) => s.spots.includes(spotId) && s.times.includes(phase));
  const usable = pool.length ? pool : SPECIES.filter((s) => s.spots.includes(spotId));
  const weightOf = (s) => {
    let w = { Common: 10, Uncommon: 5, Rare: 2, Legendary: 0.35 }[s.rarity];
    if (bait && bait.loves === s.rarity) w *= 3.2;
    if (bait && bait.loves === 'all') w *= 1.5;
    return w;
  };
  let total = usable.reduce((sum, s) => sum + weightOf(s), 0), roll = rng() * total;
  for (const s of usable) { roll -= weightOf(s); if (roll <= 0) return s; }
  return usable[usable.length - 1];
}
export function rollWeightKg(rng, species, depthBonus) {
  const t = Math.pow(rng(), 1.6 - depthBonus * 0.5);
  return +(species.kg[0] + (species.kg[1] - species.kg[0]) * t).toFixed(2);
}
export function priceOfCatch(species, kg) { return Math.max(2, Math.round(kg * species.coinsPerKg)); }
