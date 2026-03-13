import { Category, ContentType, PromptItem } from './types';

// Shared options lists
export const AGES = ['Half-dead, Half alive', 'Ancient', 'Young adult dog', 'Preschooler', 'Middle schooler', 'Teenager', 'Young Adult', 'Middle-aged', 'Elderly', ...Array.from({ length: 100 }, (_, i) => `${i + 1} years old`)];
export const VISUAL_STYLES = ['Standard Anime', 'Contemporary digital anime', 'Cyberpunk', 'Fantasy', 'Retro 90s', 'Noir', 'Chibi', 'Mecha', 'Ufotable-style cinematic', 'Mappa-style gritty', 'Kyoto Animation-style soft'];
export const BACKGROUND_STYLES = [
  'Standard Anime', 
  'Cyberpunk Cityscape', 
  'Enchanted Forest', 
  'Modern Tokyo Street', 
  'Sci-Fi Space Station', 
  'Dark Fantasy Cathedral', 
  'Retro 90s Classroom', 
  'Watercolor Mountains', 
  'Noir Back Alley', 
  'Chibi Playroom', 
  'Mecha Hangar', 
  'Contemporary digital anime / light-novel illustration style'
];
export const BODY_TYPES = [
  'Slender', 
  'Muscular', 
  'Athletic', 
  'Average',
  'Lean-athletic',
  'Athletic-lean',
  'Muscular-lean',
  'Lean and athletic',
  'Lean and wiry',
  'Lean and muscular (built for power and precision, can strike and move with controlled force)',
  'Lean, compact build (built for endurance and controlled bursts of force)',
  'Lean and agile (built for speed and acrobatics, not raw strength)',
  'Slender and underweight (his body is constantly strained by existing between two states)',
  'Petite', 
  'Elegant',
  'Slim and flexible (built for mobility, balance, and expressive movement rather than raw strength)'
];
export const HAIR_COLORS = [
  'Black', 
  'Blonde', 
  'Ash blond', 
  'Jet black with silver streaks', 
  'Dark with streaks of silver or red',
  'Dark blue, almost like storm clouds, layered to fall just above his shoulders',
  'Dark bronze with subtle sandy highlights',
  'Vibrant yellow, like sunlight, radiating energy',
  'Smoke grey',
  'Dark grey',
  'Wind-white',
  'Silver', 
  'White', 
  'Pure white (transforms into a flowing rainbow spectrum when she uses her abilities)',
  'Divided at the part - Human side: pure white, soft and slightly unkempt; Undead side: deep black, coarse and shadow-dark',
  'Red', 
  'Blue', 
  'Light Blue', 
  'Green', 
  'Pink', 
  'Purple', 
  'Brown', 
  'Dark brown',
  'Dark brown with subtle green undertones', 
  'Orange', 
  'Multi-colored'
];
export const HAIR_STYLES = [
  'Spiky', 
  'Spiky, swept-back hair with uneven tips', 
  'Slicked-back undercut', 
  'Short undercut with swept-back top',
  'Medium-length, layered and slightly spiky',
  'Long, layered, slightly windswept hair',
  'Long, loose hair tied low or half-bound',
  'Long, flowing hair worn loose like a blank canvas, spreading and glowing with color during combat — elegant yet symbolic of her power',
  'Short to mid-length, layered, slightly windswept—keeps hair out of his face while projecting a confident, commanding look',
  'Short to mid-length, layered, slightly spiky; strands seem to shimmer as if catching ambient light',
  'Medium-length, layered, slightly messy; strands lift subtly when pressure builds, as if the air resists him',
  'Medium-length, uneven; the contrast between white and black is stark and impossible to ignore, as if death itself marked him',
  'Medium-length, messy fringe',
  'Scruffy',
  'Long Straight', 
  'Short', 
  'Messy', 
  'Messy medium-length hair with uneven layers', 
  'Ponytail', 
  'Twin Tails', 
  'Bob Cut', 
  'Braided', 
  'Wavy', 
  'Curly', 
  'Bald', 
  'Mohawk', 
  'Undercut', 
  'Buns', 
  'Short Straight Bob Cut with Bangs'
];
export const EYE_COLORS = [
  'Dark', 
  'Blue', 
  'Steel gray', 
  'Steel blue with a subtle shimmer (reflects his mastery over compressive forces)',
  'Deep steel-blue, darkening under intense pressure output',
  'Bright golden, almost glowing when using powers',
  'Split gaze — one ash-gray eye dulled by death, one pale silver eye still alive with emotion',
  'Prism iridescent (normally pale gray, but shifts through colors when her powers activate)',
  'Amber-gold',
  'Golden amber',
  'Glowing amber',
  'Pale silver',
  'Storm gray with faint silver rings',
  'Electric blue', 
  'Green', 
  'Forest green', 
  'Red', 
  'Gold', 
  'Purple', 
  'Grey', 
  'Hazel', 
  'Glowing Blue', 
  'Glowing Red', 
  'Yellow', 
  'Brown', 
  'Heterochromia'
];

export const CLOTHING = [
  'Lumina Garb: Sleek, layered outfit blending urban street style with ceremonial flair, white and gold fabrics that reflect light and shimmer, featuring a long flowing scarf-like accessory',
  'Atmos Thread Mantle: Layered street-tech outfit with a long, sleeveless mantle-coat made of pressure-resistant woven fibers and reactive matte black fabric with blue linework',
  'Pressure Suit “Abyssveil”: Lightweight, high-durability combat suit reinforced at joints and torso with dark navy and subtle metallic silver accents',
  'Chroma Attire / Living Palette Outfit: Lightweight artist-combat wear in soft white and light gray, featuring color-reactive fabric with ink vials at the waist, color-seal wristbands, and a hooded short jacket that flutters like paint strokes in motion',
  'Omnisuit: high-adaptability combat outfit',
  'Elementalist Suit: fitted high-collar combat suit',
  'Seerstreet Jacket: urban combat jacket',
  'Torn Jacket', 
  'School Uniform', 
  'Gothic Battle Armor', 
  'Hooded Cloak', 
  'Casual Streetwear with oversized hoodie', 
  'Ninja Stealth Gear', 
  'Wizard Robes', 
  'Business Suit', 
  'Kimono', 
  'Hooded Ranger Cloak',
  'High-Collar Combat Jacket',
  'Armored Tech-Coat',
  'Duneveil Cloak',
  'Mistshade Cloak',
  'Tempest Mantle'
];

export const WEAPONS = [
  'Spur: Multi-mode weapon that can shift between kunai, short sword, twin blades, or energy lance forms',
  'Gravechain: a death-bound chain weapon designed to bind, anchor, and restrain souls rather than simply kill',
  'Compression Hammer: Massive hammer designed to concentrate and release pressure in controlled strikes',
  'Chromabrush: Oversized enchanted paintbrush that manifests drawings (creatures, weapons, terrain) to life using chromatic essence',
  'Shard Ring',
  'No Weapon', 
  'Glowing Pendant', 
  'Katana', 
  'Greatsword', 
  'Dual daggers', 
  'Side Sword', 
  'Magical Staff', 
  'Longbow', 
  'Scythe', 
  'Spear', 
  'Energy Pistol', 
  'Shield & Sword', 
  'Grimoire', 
  'Magnetic Core Reactors', 
  'Sabre'
];

export const WEAPON_MATERIALS = [
  'Photonite Alloy: Lightweight metallic compound that channels and amplifies light energy',
  'Thanesteel: metal forged from iron exposed to mass death sites, unnaturally cold and resistant to decay',
  'Titanium Core Alloy',
  'Prismweave Core & Aether Bristles: Prismweave Crystal handle storing chromatic energy with glowing Aether-thread bristles infused with liquid pigment',
  'Trifluxium: elemental alloy',
  'Resonant Stonefiber',
  'Seercrystal',
  'None',
  'Steel', 
  'Crystal', 
  'Plasma', 
  'Energy', 
  'Living Alloy',
  'Phantom Vaporsteel',
  'Aetherstorm Crystal',
  'Abyss Shard'
];

export const CHARMS = [
  'None',
  'Wolf Demon Sigil Collar',
  'Eye of the Storm Amulet',
  'Crystal snowflake', 
  'Sigil of the Void',
  'Celestial Compass',
  'Lunar Amulet'
];

export const POWERS = [
  'None',
  'Light Manipulation',
  'Pressure Manipulation',
  'Fire', 
  'Water', 
  'Air', 
  'Earth', 
  'Sound', 
  'Gravity', 
  'Forcefield', 
  'Thunder', 
  'Lightning', 
  'Shadow', 
  'Metal', 
  'Sand', 
  'Dark', 
  'Animals', 
  'Electricity', 
  'Fog/Smoke', 
  'Shapeshifter', 
  'Weather', 
  'Ice', 
  'Healing', 
  'Death', 
  'Colours'
];

export const GENDER_OPTIONS = ['male', 'female', 'non-binary', 'transgender', 'custom'];

// Helper for shared character options
const getCharacterOptions = (powerRequired = true, includeGender = false) => {
  const options = [
    { id: 'visualStyle', label: 'Visual Style', options: VISUAL_STYLES, defaultValue: 'Contemporary digital anime' },
    { id: 'backgroundStyle', label: 'Background Style', options: BACKGROUND_STYLES, defaultValue: 'Cyberpunk Cityscape' },
    { id: 'age', label: 'Age', options: AGES, defaultValue: '18 years old' },
    { id: 'bodyType', label: 'Body Type', options: BODY_TYPES, defaultValue: 'Muscular-lean' },
    { id: 'hairColor', label: 'Hair Color', options: HAIR_COLORS, defaultValue: 'Jet black with silver streaks' },
    { id: 'hairStyle', label: 'Hair Style', options: HAIR_STYLES, defaultValue: 'Slicked-back undercut' },
    { id: 'eyeColor', label: 'Eye Color', options: EYE_COLORS, defaultValue: 'Steel gray' },
    { id: 'clothes', label: 'Clothing', options: CLOTHING, defaultValue: 'Armored Tech-Coat' },
    { id: 'weapon', label: 'Weapon', options: WEAPONS, defaultValue: 'Katana' },
    { id: 'weaponMaterial', label: 'Weapon Material', options: WEAPON_MATERIALS, defaultValue: 'Living Alloy' },
    { id: 'charm', label: 'Charm', options: CHARMS, defaultValue: 'None' },
  ];
  
  if (includeGender) {
    options.unshift({ id: 'gender', label: 'Gender', options: GENDER_OPTIONS, defaultValue: 'male' });
  }

  if (powerRequired) {
    options.push({ id: 'power', label: 'Power', options: POWERS, defaultValue: ['Electricity'], allowMultiple: true } as any);
  }
  return options;
};

export const PROMPT_DATA: PromptItem[] = [
  {
    id: 1,
    title: "1. Anime Protagonist (Male)",
    description: "Anime-style teenage boy with sharp features and heroic aura.",
    prompt: "Anime-style teenage boy, {age}, {hairStyle} {hairColor} hair, sharp {eyeColor} eyes, {bodyType} build, {visualStyle} style, wearing {clothes}, wielding a {weapon} crafted from {weaponMaterial}, adorned with a unique {charm}, channeling {power} power, {backgroundStyle} background, cinematic lighting, high-quality digital art.",
    category: Category.CHARACTER,
    type: ContentType.IMAGE,
    customizationOptions: getCharacterOptions()
  },
  {
    id: 2,
    title: "2. Anime Protagonist (Female)",
    description: "Powerful female lead character with elegant design.",
    prompt: "Anime-style teenage girl, {age}, {hairStyle} {hairColor} hair, {eyeColor} eyes, {bodyType} build, {visualStyle} style, wearing {clothes}, wielding a {weapon} crafted from {weaponMaterial}, adorned with a unique {charm}, channeling {power} power, {backgroundStyle} background, cinematic lighting, high-quality digital art.",
    category: Category.CHARACTER,
    type: ContentType.IMAGE,
    customizationOptions: getCharacterOptions()
  },
  {
    id: 22,
    title: "3. Stoic Rival",
    description: "A cool-headed, powerful rival character.",
    prompt: "Stoic anime {gender} character, sharp features, {age}, {hairStyle} {hairColor} hair, piercing {eyeColor} eyes, {bodyType} build, {visualStyle} style, wearing {clothes}, wielding a {weapon} made of {weaponMaterial}, {power} aura, {backgroundStyle} background, cold dramatic lighting.",
    category: Category.CHARACTER,
    type: ContentType.IMAGE,
    customizationOptions: getCharacterOptions(true, true)
  },
  {
    id: 23,
    title: "4. Magical Prodigy",
    description: "A student of magic with immense potential.",
    prompt: "Young anime {gender} magic student, {age}, {hairStyle} {hairColor} hair, large expressive {eyeColor} eyes, {visualStyle} style, wearing intricate {clothes}, wielding a {weapon}, surrounded by {power} energy circles, {backgroundStyle} background, ethereal magical lighting.",
    category: Category.CHARACTER,
    type: ContentType.IMAGE,
    customizationOptions: getCharacterOptions(true, true)
  },
  {
    id: 3,
    title: "Villain Design",
    description: "Create a menacing antagonist for your story.",
    prompt: "Menacing {gender} {bodyType} anime villain character, {visualStyle} style, {age}, {hairStyle} {hairColor} hair, glowing {eyeColor} eyes, wearing {clothes}, wielding a {weapon} made of {weaponMaterial}, featuring a sinister {charm} emblem, {power} aura, dark cinematic lighting, {backgroundStyle} background.",
    category: Category.CHARACTER,
    type: ContentType.IMAGE,
    customizationOptions: getCharacterOptions(true, true)
  },
  {
    id: 4,
    title: "Demonic Wolf Companion",
    description: "Design a mystical canine partner.",
    prompt: "Anime-style mystical {bodyType} demonic wolf-dog, {visualStyle} style, {age}, {hairStyle} {hairColor} fur, {eyeColor} eyes, adorned with a {charm}, channeling {power} energy, {backgroundStyle} background.",
    category: Category.CHARACTER,
    type: ContentType.IMAGE,
    customizationOptions: [
      { id: 'visualStyle', label: 'Visual Style', options: VISUAL_STYLES, defaultValue: 'Contemporary digital anime' },
      { id: 'backgroundStyle', label: 'Background Style', options: BACKGROUND_STYLES, defaultValue: 'Dark Fantasy Cathedral' },
      { id: 'age', label: 'Age', options: AGES, defaultValue: 'Young adult dog' },
      { id: 'bodyType', label: 'Body Type', options: BODY_TYPES, defaultValue: 'Lean and muscular' },
      { id: 'hairColor', label: 'Fur Color', options: HAIR_COLORS, defaultValue: 'Dark grey' },
      { id: 'hairStyle', label: 'Fur Texture', options: HAIR_STYLES, defaultValue: 'Spiky' },
      { id: 'eyeColor', label: 'Eye Color', options: EYE_COLORS, defaultValue: 'Glowing amber' },
      { id: 'charm', label: 'Accessory', options: CHARMS, defaultValue: 'Wolf Demon Sigil Collar' },
      { id: 'power', label: 'Power', options: POWERS, defaultValue: ['Shadow'], allowMultiple: true } as any
    ]
  },
  {
    id: 20,
    title: "Side Character",
    description: "Diverse supporting characters for your world.",
    prompt: "Anime side character, {bodyType} build, {visualStyle} style, {age}, {hairStyle} {hairColor} hair, {eyeColor} eyes, wearing {clothes}, carrying a {weapon} made of {weaponMaterial} with a {charm} trinket, supporting look, {backgroundStyle} background.",
    category: Category.CHARACTER,
    type: ContentType.IMAGE,
    customizationOptions: getCharacterOptions()
  },
  {
    id: 21,
    title: "NPC (Townsperson)",
    description: "Civilians, shopkeepers, and background inhabitants.",
    prompt: "Anime townsperson NPC named {name}, {visualStyle} style, {age}, simple {clothes}, friendly expression, background character, {backgroundStyle} background.",
    category: Category.CHARACTER,
    type: ContentType.IMAGE,
    customizationOptions: [
      { id: 'name', label: 'Character Name', options: ['Haruto', 'Aoi', 'Sora', 'Yuki', 'Ren', 'Hana', 'Kaito', 'Mei', 'Riku', 'Sakura', 'Tsubasa', 'Yuna'], defaultValue: 'Haruto' },
      { id: 'visualStyle', label: 'Visual Style', options: VISUAL_STYLES, defaultValue: 'Standard Anime' },
      { id: 'backgroundStyle', label: 'Background Style', options: BACKGROUND_STYLES, defaultValue: 'Modern Tokyo Street' },
      { id: 'age', label: 'Age', options: AGES, defaultValue: '25 years old' },
      { id: 'hairColor', label: 'Hair Color', options: HAIR_COLORS, defaultValue: 'Black' },
      { id: 'clothes', label: 'Clothing', options: ['Casual Streetwear', 'Kimono', 'Business Suit', 'A slightly messy school uniform (blazer open, tie loose).'], defaultValue: 'Casual Streetwear' }
    ]
  },
  {
    id: 5,
    title: "Cinematic Environment",
    description: "Detailed anime backgrounds with custom lighting, weather, and atmosphere.",
    prompt: "Masterpiece anime background illustration, {setting}, {backgroundStyle} theme, {timeOfDay}, {weather}, {atmosphere} atmosphere, {visualStyle} art style, highly detailed, cinematic lighting, vibrant colors, 8k resolution.",
    category: Category.BACKGROUND,
    type: ContentType.IMAGE,
    customizationOptions: [
      { id: 'visualStyle', label: 'Art Style', options: VISUAL_STYLES, defaultValue: 'Ufotable-style cinematic' },
      { id: 'backgroundStyle', label: 'Base Theme', options: BACKGROUND_STYLES, defaultValue: 'Modern Tokyo Street' },
      { id: 'setting', label: 'Setting Type', options: ['Urban Cityscape', 'Rural Village', 'Deep Nature', 'Indoor Room', 'Grand Exterior', 'Sci-Fi Facility', 'High Fantasy Realm', 'Industrial Zone', 'School Campus'], defaultValue: 'Urban Cityscape' },
      { id: 'timeOfDay', label: 'Time of Day', options: ['Bright Daytime', 'Deep Night', 'Vibrant Sunset', 'Golden Hour', 'Blue Hour Twilight', 'Early Dawn'], defaultValue: 'Vibrant Sunset' },
      { id: 'weather', label: 'Weather', options: ['Clear Sky', 'Light Rain', 'Heavy Snowfall', 'Dense Fog', 'Thunderstorm', 'Partly Cloudy'], defaultValue: 'Clear Sky' },
      { id: 'atmosphere', label: 'Atmosphere', options: ['Peaceful & Calm', 'Chaotic & Busy', 'Ethereal & Magical', 'Gritty & Dark', 'Nostalgic & Warm', 'Mysterious & Silent', 'Vibrant & Energetic'], defaultValue: 'Nostalgic & Warm' }
    ]
  }
];