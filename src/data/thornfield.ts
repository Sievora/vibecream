export interface Ingredient {
  id: 'santal' | 'moss' | 'jojoba' | 'vetiver';
  name: string;
  botanicalName: string;
  shortDesc: string;
  origin: string;
  harvestWindow: string;
  extraction: string;
  story: string;
  benefits: string[];
  image: string;
  featuredProductId: string;
  showInGrid: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: 'Body Care' | 'Bath & Oil' | 'Refills';
  subtitle: string;
  price: number;
  sizes: {label: string; priceDelta: number}[];
  volumeNote: string;
  description: string;
  keyNotes: string;
  image: string;
  inStock: boolean;
}

export interface InfoArticle {
  id: string;
  kicker: string;
  title: string;
  summary: string;
  sections: {heading: string; body: string}[];
}

export const ASSETS = {
  heroMossJar: '/src/assets/images/hero_moss_jar_1798212645814.jpg',
  botanicaStoneSlab: '/src/assets/images/botanica_stone_slab_1798212648495.jpg',
  handMossJar: '/src/assets/images/hand_moss_jar_1798212650899.jpg',
  stageHeroEmpty: '/src/assets/images/stage_hero_branch_empty_1798213300877.jpg',
  stageHeroWide: '/src/assets/images/hero_stage_wide.jpg',
  stageBotanicaEmpty: '/src/assets/images/stage_botanica_slab_empty_1798213302778.jpg',
  stageHandEmpty: '/src/assets/images/stage_hand_moss_empty_1798213302265.jpg',
  footerMossHorizon: '/src/assets/images/footer_moss_horizon.jpg',
  ingredientSantal: '/src/assets/images/ingredient_santal_1798212646412.jpg',
  ingredientMoss: '/src/assets/images/ingredient_moss_1798212649890.jpg',
  ingredientJojoba: '/src/assets/images/ingredient_jojoba_1798212648857.jpg',
};

export const INGREDIENTS: Ingredient[] = [
  {
    id: 'santal',
    name: 'Santal',
    botanicalName: 'Santalum spicatum',
    shortDesc:
      'Warm, grounding heartwood. Softens dry skin and holds moisture through the day.',
    origin: 'Western Australian drylands',
    harvestWindow: 'Autumn dry season, naturally fallen heartwood',
    extraction: 'Slow 48-hour steam distillation',
    story:
      'Harvested only from deadwood and managed regenerative groves, our sandalwood heartwood yields a creamy, balsamic oil rich in alpha- and beta-santalol. It quiets surface irritation while leaving a hushed woody warmth that sits close to the skin.',
    benefits: [
      'Reinforces compromised lipid barriers against dry air',
      'Calms post-bath redness and tight seasonal skin',
      'Provides quiet natural fragrance without synthetic fixatives',
    ],
    image: ASSETS.ingredientSantal,
    featuredProductId: 'santal-moss-cream',
    showInGrid: true,
  },
  {
    id: 'moss',
    name: 'Moss Extract',
    botanicalName: 'Physcomitrella patens & Evernia prunastri',
    shortDesc:
      'Cool woodland cushion moss. Draws water into skin and settles without shine.',
    origin: 'Temperate coastal forests, Pacific Northwest',
    harvestWindow: 'Late spring after rainfall',
    extraction: 'Low-temperature aqueous cold pressing',
    story:
      'Woodland moss survives centuries of wind and mist by retaining extraordinary moisture per gram of leaf. Cold-pressed slowly without harsh solvents, its polysaccharides form a breathable humectant veil over damp skin.',
    benefits: [
      'Sustained multi-hour hydration on dry elbows, shins, and hands',
      'Supports resilience against cold wind and indoor heating',
      'Absorbs cleanly into skin for an unhurried matte-satin feel',
    ],
    image: ASSETS.ingredientMoss,
    featuredProductId: 'santal-moss-cream',
    showInGrid: true,
  },
  {
    id: 'jojoba',
    name: 'Cold-Pressed Jojoba',
    botanicalName: 'Simmondsia chinensis',
    shortDesc:
      'Golden unrefined seed oil. Mirrors skin lipids for rapid, weightless absorption.',
    origin: 'Sonoran high desert estates',
    harvestWindow: 'First cold press, late summer harvest',
    extraction: 'Single mechanical expeller pressing',
    story:
      'Unlike heavy nut butters that sit above the epidermis, jojoba is a liquid wax ester remarkably close to human sebum. Our golden first-press oil carries santal and moss deep into the skin without leaving residue on linen or wool.',
    benefits: [
      'Delivers natural vitamin E and essential fatty acids',
      'Softens rough texture without clogging pores',
      'Leaves skin supple immediately after dressing',
    ],
    image: ASSETS.ingredientJojoba,
    featuredProductId: 'jojoba-body-oil',
    showInGrid: true,
  },
  {
    id: 'vetiver',
    name: 'Vetiver Root',
    botanicalName: 'Chrysopogon zizanioides',
    shortDesc:
      'Deep earthen root oil distilled for cooling calm and grounding aromatic depth.',
    origin: 'Highland volcanic slopes, Java',
    harvestWindow: '18-month mature root harvest',
    extraction: 'Small-batch copper-still hydrodistillation',
    story:
      'Woven deep into cool dark earth, vetiver roots are lifted only after a full year and a half of growth. Used in trace proportion beside sandalwood, it anchors our evening body cream with a quiet green-mineral finish.',
    benefits: [
      'Cools skin after warm baths or long travel',
      'Adds lasting aromatic equilibrium to base blends',
      'Harvested to prevent hillside erosion and enrich soil',
    ],
    image: ASSETS.ingredientSantal,
    featuredProductId: 'hand-moss-balm',
    showInGrid: false,
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'santal-moss-cream',
    name: 'Santal & Moss Body Cream',
    category: 'Body Care',
    subtitle: 'Slow-absorbing daily barrier cream',
    price: 58,
    sizes: [
      {label: '100 ml', priceDelta: 0},
      {label: '200 ml', priceDelta: 34},
    ],
    volumeNote: 'Heavy flint glass jar with recyclable matte cap',
    description:
      'Our flagship whipped emulsion combining sandalwood heartwood, cold-pressed woodland moss, and first-press jojoba oil. Applies rich and settles softly into damp skin after bathing.',
    keyNotes: 'Santal · Wild Moss · Vetiver Root',
    image: ASSETS.botanicaStoneSlab,
    inStock: true,
  },
  {
    id: 'hand-moss-balm',
    name: 'Santal & Moss Recovery Balm',
    category: 'Body Care',
    subtitle: 'Concentrated overnight moisture salve',
    price: 46,
    sizes: [
      {label: '60 ml', priceDelta: 0},
      {label: '120 ml', priceDelta: 26},
    ],
    volumeNote: 'Refillable apothecary glass vessel',
    description:
      'A denser botanical balm formulated for winter hands, forearms, and knees. Cold-pressed moss extract pairs with unrefined jojoba esters to seal in warmth overnight.',
    keyNotes: 'Heartwood Santal · Unrefined Jojoba · Moss',
    image: ASSETS.handMossJar,
    inStock: true,
  },
  {
    id: 'jojoba-body-oil',
    name: 'Golden Jojoba Bath & Body Oil',
    category: 'Bath & Oil',
    subtitle: 'First-press dry botanical oil',
    price: 64,
    sizes: [
      {label: '100 ml', priceDelta: 0},
      {label: '150 ml', priceDelta: 22},
    ],
    volumeNote: 'UV-shielded clear pouring bottle',
    description:
      'Single-origin golden jojoba softly infused with steam-distilled sandalwood and crushed vetiver root. Press directly into wet skin after showering or disperse two capfuls in a warm bath.',
    keyNotes: 'Cold-Pressed Jojoba · Santal · Amber Seed',
    image: ASSETS.ingredientJojoba,
    inStock: true,
  },
  {
    id: 'santal-moss-refill',
    name: 'Body Cream Glass Refill Pod',
    category: 'Refills',
    subtitle: 'Direct refill for 100 ml & 200 ml jars',
    price: 44,
    sizes: [
      {label: '100 ml Pod', priceDelta: 0},
      {label: '200 ml Pod', priceDelta: 30},
    ],
    volumeNote: 'Uses 78% less glass & zero secondary lid',
    description:
      'Replenish your original Thornfield glass vessel with fresh cold-poured Santal & Moss Body Cream. Twist out the empty inner pod and return it via our prepaid post mailer.',
    keyNotes: 'Santal · Wild Moss · Cold-Pressed Jojoba',
    image: ASSETS.heroMossJar,
    inStock: true,
  },
];

export const INFO_ARTICLES: Record<string, InfoArticle> = {
  journal: {
    id: 'journal',
    kicker: 'Field Notes',
    title: 'Why we formulate on damp skin',
    summary:
      'Most body creams fight evaporation instead of holding existing water. Here is how our slow-absorbing botanical ratio changes how moisture behaves.',
    sections: [
      {
        heading: '01. Water before oil',
        body: 'Within three minutes of stepping out of warm water, skin holds its highest hydration gradient. Applying cold-pressed moss polysaccharides immediately binds that moisture against the epidermis before it escapes into dry room air.',
      },
      {
        heading: '02. Matching native lipids',
        body: 'Instead of synthetic silicones that create temporary slipperiness, our golden jojoba wax esters mirror the weight of human sebum. That is why Thornfield feels substantial on the fingers yet leaves linen untouched minutes later.',
      },
      {
        heading: '03. Aged aromatics over sharp perfume',
        body: 'Heartwood sandalwood and 18-month vetiver roots evolve slowly with body warmth rather than projecting loudly from the jar.',
      },
    ],
  },
  shipping: {
    id: 'shipping',
    kicker: 'Support',
    title: 'Shipping & Returns',
    summary:
      'Orders dispatch within two business days in molded paper-pulp mailers with plastic-free kraft tape.',
    sections: [
      {
        heading: 'Domestic delivery',
        body: 'Standard ground shipping is complimentary on orders over $75 (flat $7 below threshold) and arrives in 3–5 business days.',
      },
      {
        heading: '30-day returns',
        body: 'If a formula does not suit your skin, write to us within 30 days of delivery for a full refund or studio exchange—even if the jar has been opened.',
      },
    ],
  },
  care: {
    id: 'care',
    kicker: 'Support',
    title: 'Care Guide',
    summary:
      'Keeping cold-pressed botanicals fresh, aromatic, and effective from the first scoop to the bottom of the glass.',
    sections: [
      {
        heading: 'Storage',
        body: 'Keep your jar out of direct afternoon sunlight and away from standing shower steam. Room temperature between 14°C and 24°C preserves the whipped moss emulsion.',
      },
      {
        heading: 'Daily ritual',
        body: 'Warm a coin-sized scoop between clean palms and press slowly upward along calves, forearms, and shoulders while skin remains slightly damp.',
      },
    ],
  },
  refill: {
    id: 'refill',
    kicker: 'Support',
    title: 'Refill Program',
    summary:
      'Heavy flint glass jars are built to stay on your shelf for years, not enter recycling bins every season.',
    sections: [
      {
        heading: 'How it works',
        body: 'Order any Refill Pod at a 24% savings compared to a new full jar. Remove the finished inner insert, drop in the fresh pod, and reuse your original matte lid.',
      },
      {
        heading: 'Return mailers',
        body: 'Every refill shipment includes a prepaid return slip for up to three empty pods so we can sanitize and re-pour them in our Portland workshop.',
      },
    ],
  },
  stockists: {
    id: 'stockists',
    kicker: 'Support',
    title: 'Stockists & Apothecaries',
    summary:
      'Experience the texture and quiet wood-moss scent of Thornfield in person at our partner spaces.',
    sections: [
      {
        heading: 'North America',
        body: 'Portland — Alder & Stone General · Seattle — Northwind Bath House · New York — Crosby Botanical Room · San Francisco — Clement Paper & Soap.',
      },
      {
        heading: 'Europe & Japan',
        body: 'London — Redchurch Apothecary · Copenhagen — Bredgade Study · Kyoto — Nakagyo Craft Gallery.',
      },
    ],
  },
};
