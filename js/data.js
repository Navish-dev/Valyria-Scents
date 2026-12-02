/* ============================================================
   VALYRIA SCENTS — product + scent data
   Every visual on the site is generated from this file.
   No image assets required.
   Structure is identical to the original so all logic keeps working.
   ============================================================ */

window.PRODUCTS = [
  {
    id: "first-rain",
    name: "First Rain",
    tagline: "Wet stone, petrichor, and a violet left in the rain.",
    price: 649,
    weight: "50 ml",
    roast: "Eau de Parfum",
    roastLevel: 4,
    caffeine: "Regular",
    type: "Fragrance",
    origin: {
      region: "Grasse",
      state: "Provence, France",
      altitude: 350,
      producer: "Élodie Moreau",
      process: "Maceration",
      varietal: "Violet leaf absolute"
    },
    notes: ["Petrichor", "Violet", "Wet stone"],
    families: ["earthy", "floral"],
    methods: ["Fresh", "Floral"],
    weather: ["rainy"],
    flavor: { acidity: 2, body: 4, sweetness: 3, bitterness: 3, aroma: 4 },
    rating: 4.8,
    reviewCount: 214,
    badge: "Bestseller",
    palette: { bottle: "#2f4b50", label: "#f2e8d5", ink: "#1f3236", stage: "#dbe5df", accent: "#0047ff" },
    glyph: "rain",
    description:
      "Our house scent. Built around a distilled petrichor accord — the smell of rain on hot stone — sharpened with violet leaf and dried iris. Grounding, a little mineral, and absurdly good on a grey afternoon.",
    story:
      "The Moreau house in Grasse has been capturing storm-air in fattened glass for three generations. The violet is enfleuraged fresh each spring; the wet-stone note comes from a basalt tincture aged in oak. We bottle in small 12 kg batches to keep that mineral quality intact.",
    pairings: ["A linen shirt", "A rainy balcony", "Wool and tea"],
    bottledDaysAgo: 2,
    stock: 84
  },
  {
    id: "sunday-sun",
    name: "Sunday Sun",
    tagline: "Bergamot, neroli, and a window seat at 9 a.m.",
    price: 699,
    weight: "50 ml",
    roast: "Eau de Parfum",
    roastLevel: 1,
    caffeine: "Regular",
    type: "Fragrance",
    origin: {
      region: "Calabria",
      state: "Italy",
      altitude: 200,
      producer: "Agrumi Co-op",
      process: "Cold expression",
      varietal: "Bergamot essence"
    },
    notes: ["Bergamot", "Neroli", "White tea"],
    families: ["citrus", "fresh"],
    methods: ["Fresh", "Citrus"],
    weather: ["sunny"],
    flavor: { acidity: 4, body: 2, sweetness: 4, bitterness: 1, aroma: 4 },
    rating: 4.7,
    reviewCount: 168,
    badge: "New harvest",
    palette: { bottle: "#e2a13c", label: "#fff4dc", ink: "#5a3a12", stage: "#f6e2bd", accent: "#ffd60a" },
    glyph: "sun",
    description:
      "A bright, juicy lot from Calabria. Expect bergamot up front, a neroli heart, and a white-tea finish that hangs around like a good Sunday. Wear it in the sun.",
    story:
      "Grown by a co-operative of smallholder families on the toe of Italy. The bergamot is hand-peeled and cold-expressed within hours. This is the scent we wait all year for.",
    pairings: ["Linen trousers", "Fresh peaches", "A slow morning"],
    bottledDaysAgo: 3,
    stock: 61
  },
  {
    id: "midnight-oil",
    name: "Midnight Oil",
    tagline: "Oud, black cherry, and a little bit of trouble.",
    price: 749,
    weight: "50 ml",
    roast: "Extrait de Parfum",
    roastLevel: 5,
    caffeine: "Regular",
    type: "Fragrance",
    origin: {
      region: "Assam",
      state: "India",
      altitude: 150,
      producer: "Kaveri House",
      process: "Distillation",
      varietal: "Assam oud"
    },
    notes: ["Oud", "Black cherry", "Smoke"],
    families: ["oriental", "woody"],
    methods: ["Woody", "Oriental"],
    weather: ["midnight"],
    flavor: { acidity: 1, body: 5, sweetness: 2, bitterness: 4, aroma: 5 },
    rating: 4.9,
    reviewCount: 302,
    badge: "Cult favourite",
    palette: { bottle: "#1d1c24", label: "#e8dcc4", ink: "#1d1c24", stage: "#cbc6bc", accent: "#ff003c" },
    glyph: "moon",
    description:
      "A big, velvety extrait for the hours after everyone else has gone to bed. Black cherry up front, oud in the middle, and a whisper of woodsmoke at the end. Dangerous with a book.",
    story:
      "Kaveri House ages its oud in the fog belt of Assam. The cherry is macerated in grain spirit for six weeks, which gives the lot a faintly boozy, smoky edge. We bottle it at extrait strength.",
    pairings: ["Dark chocolate", "Whisky", "A 1 a.m. playlist"],
    bottledDaysAgo: 1,
    stock: 39
  },
  {
    id: "slow-morning",
    name: "Slow Morning",
    tagline: "Mimosa, toasted almond, and nowhere to be.",
    price: 599,
    weight: "50 ml",
    roast: "Eau de Toilette",
    roastLevel: 3,
    caffeine: "Regular",
    type: "Fragrance",
    origin: {
      region: "Provence",
      state: "France",
      altitude: 400,
      producer: "Blue Mountain Estate",
      process: "Enfleurage",
      varietal: "Mimosa absolute"
    },
    notes: ["Mimosa", "Toasted almond", "Milk"],
    families: ["floral", "powdery"],
    methods: ["Floral", "Fresh"],
    weather: ["slow"],
    flavor: { acidity: 3, body: 3, sweetness: 4, bitterness: 2, aroma: 3 },
    rating: 4.6,
    reviewCount: 189,
    badge: "",
    palette: { bottle: "#c47a5c", label: "#f8e9d9", ink: "#5a2d1f", stage: "#efd9cb", accent: "#ffd60a" },
    glyph: "sunrise",
    description:
      "The every-day scent. Rounded mimosa sweetness, toasted almond, and a lift of milk musk at the finish. Forgiving in any weather, which is exactly what a slow morning needs.",
    story:
      "The mimosa is enfleuraged on glass in Grasse, petals layered one by one. Blue Mountain Estate has been family-run since 1927. This is the scent we reach for when we are not overthinking it.",
    pairings: ["Almond croissant", "A good playlist", "No plans"],
    bottledDaysAgo: 4,
    stock: 112
  },
  {
    id: "cloud-nine",
    name: "Cloud Nine",
    tagline: "Aldehyde, lily of the valley, and clean cotton.",
    price: 679,
    weight: "50 ml",
    roast: "Eau de Parfum",
    roastLevel: 2,
    caffeine: "Regular",
    type: "Fragrance",
    origin: {
      region: "Paris",
      state: "Île-de-France, France",
      altitude: 40,
      producer: "Cloudline Farm",
      process: "Synthetic accord",
      varietal: "Lily of the valley"
    },
    notes: ["Aldehyde", "Lily of the valley", "Clean cotton"],
    families: ["floral", "clean"],
    methods: ["Fresh", "Clean"],
    weather: ["cloudy"],
    flavor: { acidity: 4, body: 2, sweetness: 4, bitterness: 1, aroma: 3 },
    rating: 4.5,
    reviewCount: 97,
    badge: "",
    palette: { bottle: "#8fb2c6", label: "#f9f3e6", ink: "#2f4c5e", stage: "#dbe7ec", accent: "#c47a5c" },
    glyph: "cloud",
    description:
      "A soapy, aldehydic scent that tastes like Earl Grey and whipped cream. Delicate, floral, and a little bit dreamy. Best when the sky is the colour of a blank page.",
    story:
      "Cloudline Farm is a five-acre plot that sits above the mist line. The aldehyde accord gives this scent its crisp, laundered lift. We keep the dose light so the lily of the valley keeps singing.",
    pairings: ["Lemon cake", "Afternoon light", "A good window"],
    bottledDaysAgo: 2,
    stock: 73
  },
  {
    id: "highland-mist",
    name: "Highland Mist",
    tagline: "Green tea, bamboo, and air thin enough to taste.",
    price: 849,
    weight: "50 ml",
    roast: "Eau de Parfum",
    roastLevel: 1,
    caffeine: "Regular",
    type: "Fragrance",
    origin: {
      region: "Uji",
      state: "Kyoto, Japan",
      altitude: 500,
      producer: "Paderu Collective",
      process: "Steam distillation",
      varietal: "Sencha"
    },
    notes: ["Green tea", "Bamboo", "Dew"],
    families: ["green", "fresh"],
    methods: ["Fresh", "Green"],
    weather: ["cloudy", "slow"],
    flavor: { acidity: 5, body: 2, sweetness: 3, bitterness: 1, aroma: 5 },
    rating: 4.8,
    reviewCount: 76,
    badge: "Limited · 120 bottles",
    palette: { bottle: "#3f5a46", label: "#eee4cf", ink: "#2a3d2f", stage: "#d8e2d5", accent: "#c9a86a" },
    glyph: "mountain",
    description:
      "Our most delicate scent. Green tea, bamboo, and a brown-butter richness that appears as the dries down. Only 120 bottles this harvest — when it is gone, it is gone.",
    story:
      "The Paderu Collective farms tiny plots at 1,500 metres, where the air is cool and the leaves flush unevenly. Each batch is picked by hand over three passes. We bottle it light and treat it gently, because it has a lot to say.",
    pairings: ["Matcha", "A quiet afternoon", "Something ceramic"],
    bottledDaysAgo: 1,
    stock: 120,
    limited: true
  },
  {
    id: "velvet-dusk",
    name: "Velvet Dusk",
    tagline: "Plum, cocoa, and toasted marshmallow, lights down low.",
    price: 699,
    weight: "50 ml",
    roast: "Eau de Parfum",
    roastLevel: 4,
    caffeine: "Decaf",
    type: "Fragrance",
    origin: {
      region: "Assam",
      state: "India",
      altitude: 200,
      producer: "Kaveri House",
      process: "Enfleurage",
      varietal: "Plum absolute"
    },
    notes: ["Plum", "Cocoa", "Toasted marshmallow"],
    families: ["gourmand", "fruity"],
    methods: ["Oriental", "Gourmand"],
    weather: ["midnight"],
    flavor: { acidity: 2, body: 3, sweetness: 4, bitterness: 2, aroma: 3 },
    rating: 4.4,
    reviewCount: 61,
    badge: "Alcohol-free",
    palette: { bottle: "#573a52", label: "#eedccb", ink: "#38252f", stage: "#e3d5de", accent: "#c9a86a" },
    glyph: "dusk",
    description:
      "All the dark, plummy comfort of an evening scent, without the 3 a.m. ceiling stare. Alcohol-free keeps the sweetness intact. Plum, cocoa, toasted marshmallow.",
    story:
      "The same Kaveri House lots, made alcohol-free using a natural fixative. No solvents, no shortcuts. The result keeps the syrupy body of the original and loses only the sting.",
    pairings: ["Pound cake", "A late film", "Actually sleeping"],
    bottledDaysAgo: 5,
    stock: 54
  },
  {
    id: "golden-hour",
    name: "Golden Hour",
    tagline: "Orange blossom, dark honey, and amber resin.",
    price: 729,
    weight: "50 ml",
    roast: "Eau de Parfum",
    roastLevel: 3,
    caffeine: "Regular",
    type: "Fragrance",
    origin: {
      region: "Valencia",
      state: "Spain",
      altitude: 80,
      producer: "Glenmorgan Estate",
      process: "Solvent extraction",
      varietal: "Orange blossom absolute"
    },
    notes: ["Orange blossom", "Dark honey", "Amber resin"],
    families: ["floral", "sweet"],
    methods: ["Sweet", "Floral"],
    weather: ["sunny", "slow"],
    flavor: { acidity: 3, body: 4, sweetness: 5, bitterness: 2, aroma: 4 },
    rating: 4.7,
    reviewCount: 133,
    badge: "Summer pick",
    palette: { bottle: "#c78a2c", label: "#fff1d2", ink: "#4f3210", stage: "#f2dfb9", accent: "#ffd60a" },
    glyph: "amber",
    description:
      "A naturally extracted lot built for late afternoons. Orange blossom, dark honey, and an amber finish that stays sweet as the glass sweats. Our most requested scent every summer.",
    story:
      "Glenmorgan Estate extracts this lot under the full sun, turning the petals every hour. The natural extraction gives it a big, boozy fruit character. We bottle it medium so the orange blossom stays bright, not jammy.",
    pairings: ["Tonic water", "A hot afternoon", "Very little ice"],
    bottledDaysAgo: 3,
    stock: 92
  }
];

/* Brew methods used by the product page and the Scent Lab — reinterpreted as scent families / application. */
window.BREW_METHODS = {
  pour: {
    id: "pour",
    name: "Fresh",
    short: "Spray",
    ratio: 16,
    temp: 94,
    grind: "Atmospheric",
    time: 180,
    icon: "pour",
    blurb: "Clean, bright, and endlessly tweakable. The family that shows off a light, citrusy scent.",
    steps: [
      { label: "First spray", sec: 15, note: "Mist the pulse points. Let the top notes speak." },
      { label: "Heart opens", sec: 45, note: "Wait for the middle to unfold on skin." },
      { label: "Dry down", sec: 45, note: "Let the base settle. Do not rub." },
      { label: "Skin scent", sec: 45, note: "What remains after an hour — your signature." },
      { label: "Reapply", sec: 30, note: "Top up as the day moves on." }
    ]
  },
  french: {
    id: "french",
    name: "Woody",
    short: "Press",
    ratio: 15,
    temp: 94,
    grind: "Resinous",
    time: 240,
    icon: "press",
    blurb: "Full-bodied and forgiving. The easiest way to make a deep, woody scent feel like velvet.",
    steps: [
      { label: "Top burst", sec: 10, note: "Spray generously. The opening is the invitation." },
      { label: "Heart settles", sec: 30, note: "Let the woody core find your skin temperature." },
      { label: "Steep", sec: 180, note: "Leave it alone. This is the hard part." },
      { label: "Dress", sec: 20, note: "Dress after the scent has set — no staining." }
    ]
  },
  aeropress: {
    id: "aeropress",
    name: "Floral",
    short: "Mist",
    ratio: 14,
    temp: 88,
    grind: "Delicate",
    time: 120,
    icon: "aero",
    blurb: "Fast, concentrated, and almost impossible to ruin. Great for fruity, floral lots.",
    steps: [
      { label: "Rinse pulse", sec: 15, note: "One spray on the wrists to warm the skin." },
      { label: "Add & bloom", sec: 30, note: "Second spray behind the ears. Stir with movement." },
      { label: "Fill", sec: 20, note: "Top up the recipe weight across pulse points." },
      { label: "Press", sec: 55, note: "Walk into it. Stop when you can just smell it." }
    ]
  },
  moka: {
    id: "moka",
    name: "Oriental",
    short: "Dab",
    ratio: 10,
    temp: 95,
    grind: "Rich",
    time: 210,
    icon: "moka",
    blurb: "Stovetop richness with a big, syrupy body. Built for our darkest, spiciest lots.",
    steps: [
      { label: "Warm skin", sec: 20, note: "Pulse points first. No higher than body temperature." },
      { label: "Add scent", sec: 30, note: "Dab the oriental core. Do not over-apply." },
      { label: "Heat", sec: 120, note: "Body heat does the work. Listen for the sillage." },
      { label: "Cool & pour", sec: 40, note: "Let it breathe before dressing. Pour into the day." }
    ]
  },
  cold: {
    id: "cold",
    name: "Citrus",
    short: "Dab",
    ratio: 8,
    temp: 20,
    grind: "Zesty",
    time: 43200,
    icon: "cold",
    blurb: "Sweet, low-impact, and absurdly refreshing. Start it tonight, wear it tomorrow.",
    steps: [
      { label: "Mix", sec: 120, note: "Citrus and alcohol. Stir until saturated." },
      { label: "Steep", sec: 42600, note: "Dark glass, covered, 12 hours. Patience." },
      { label: "Strain", sec: 480, note: "Double filter. Do not squeeze the macerate." }
    ]
  }
};

/* Mood worlds — each one re-scents the whole store. */
window.WEATHERS = {
  sunny: {
    id: "sunny",
    label: "Sunlit",
    word: "sun",
    headline: "Scent the sun.",
    copy: "Bright, juicy fragrances for balconies, open windows, and the good kind of heat.",
    rec: "sunday-sun",
    scene: "For sun on the balcony",
    temp: "26°",
    time: "9:41 am"
  },
  rainy: {
    id: "rainy",
    label: "Petrichor",
    word: "rain",
    headline: "Scent the rain.",
    copy: "Earthy, grounding fragrances for grey skies, wet verandas, and the sound of it all.",
    rec: "first-rain",
    scene: "For rain on a tin roof",
    temp: "21°",
    time: "4:12 pm"
  },
  midnight: {
    id: "midnight",
    label: "Nocturne",
    word: "dark",
    headline: "Scent the dark.",
    copy: "Velvety, low-light fragrances for late pages, slow films, and the long hours after the candles gutter.",
    rec: "midnight-oil",
    scene: "For the hours after everyone else",
    temp: "18°",
    time: "11:48 pm"
  },
  slow: {
    id: "slow",
    label: "Slow",
    word: "slow",
    headline: "Scent the slow.",
    copy: "Rounded, comforting fragrances for unhurried mornings, old stone verandas, and absolutely no plans.",
    rec: "slow-morning",
    scene: "For a morning with nowhere to be",
    temp: "23°",
    time: "7:06 am"
  }
};

/* The origin trail on the homepage — perfume houses & noses. */
window.ORIGINS = [
  {
    id: "coorg",
    region: "Assam",
    state: "India",
    altitude: 150,
    producer: "Kaveri House",
    process: "Distillation",
    varietal: "Assam oud",
    product: "midnight-oil",
    note: "Oud, cardamom, and a patio full of drying resins.",
    x: 16,
    y: 76
  },
  {
    id: "chikmagalur",
    region: "Grasse",
    state: "Provence, France",
    altitude: 350,
    producer: "Moreau Perfumery",
    process: "Enfleurage",
    varietal: "Violet leaf",
    product: "first-rain",
    note: "Storm-air captured in fattened glass.",
    x: 37,
    y: 62
  },
  {
    id: "araku",
    region: "Uji",
    state: "Kyoto, Japan",
    altitude: 500,
    producer: "Paderu Collective",
    process: "Steam distillation",
    varietal: "Sencha",
    product: "highland-mist",
    note: "Forty-two smallholder plots. One delicate lot.",
    x: 62,
    y: 42
  },
  {
    id: "nilgiris",
    region: "Calabria",
    state: "Italy",
    altitude: 200,
    producer: "Agrumi Co-op",
    process: "Cold expression",
    varietal: "Bergamot",
    product: "sunday-sun",
    note: "The sun sits low. The bergamot ripens slowly.",
    x: 84,
    y: 22
  }
];

window.REVIEWS = [
  {
    name: "Ananya R.",
    city: "Bengaluru",
    product: "First Rain",
    weather: "rainy",
    rating: 5,
    text: "I wore this while it was actually raining outside. Felt like the website knew. Petrichor, violet, done."
  },
  {
    name: "Kabir M.",
    city: "Mumbai",
    product: "Midnight Oil",
    weather: "midnight",
    rating: 5,
    text: "The 1 a.m. scent. Black cherry and smoke. I have stopped buying anything else for late shifts."
  },
  {
    name: "Meera S.",
    city: "Goa",
    product: "Golden Hour",
    weather: "sunny",
    rating: 5,
    text: "Layered this for a beach lunch. Orange blossom and honey, no sugar needed. The bottle was empty before the food arrived."
  },
  {
    name: "Rohan T.",
    city: "Delhi",
    product: "Sunday Sun",
    weather: "sunny",
    rating: 4,
    text: "Bright and clean on the skin. I get neroli, my partner gets white tea. We are both right."
  },
  {
    name: "Ishita P.",
    city: "Pune",
    product: "Slow Morning",
    weather: "slow",
    rating: 5,
    text: "The scent quiz matched me with this and it was unsettlingly accurate. Mimosa, almond, no thinking required."
  },
  {
    name: "Dev A.",
    city: "Hyderabad",
    product: "Velvet Dusk",
    weather: "midnight",
    rating: 4,
    text: "Alcohol-free that does not taste like a punishment. Plum and cocoa. I sleep. Revolutionary."
  }
];
