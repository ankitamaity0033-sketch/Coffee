/* ==========================================================================
   CALDERA ROASTERS — Curated Domain Data
   ========================================================================== */

window.CALDERA_DATA = {
  roastStages: [
    {
      id: 0,
      fraction: 0.24,
      temp: '118°C',
      elapsed: '02:15',
      ror: '+14.2°/m',
      focus: 'Moisture Evaporation',
      notes:
        'Dense high-altitude cherries hit 198°C cast iron. Gentle airflow clears residual moisture evenly from core to surface without scorching delicate floral lipids.'
    },
    {
      id: 1,
      fraction: 0.64,
      temp: '172°C',
      elapsed: '06:40',
      ror: '+9.4°/m',
      focus: 'Maillard Browning',
      notes:
        'Amino acids and natural sugars weave hundreds of aromatic compounds—turning raw herbaceous greens toward toasted almond, browned butter, and warm stone fruit.'
    },
    {
      id: 2,
      fraction: 0.94,
      temp: '204.6°C',
      elapsed: '10:42',
      ror: '+3.8°/m',
      focus: '16.4% Development & Drop',
      notes:
        'Following a crisp first crack at 09:18, heat is tapered by hand so volatile jasmine and cacao notes lock cleanly before the beans cascade onto cool copper.'
    }
  ],

  microLots: [
    {
      id: 'guji-uraga',
      name: 'Guji Uraga Heirloom',
      origin: 'Ethiopia · Sidama / Guji',
      elevation: 2240,
      process: 'Washed Highland',
      roast: 'light',
      roastLabel: 'Light Filter',
      basePrice: 26,
      image: 'assets/images/origin-ethiopia.jpg',
      alt: 'Smoked glass V60 pour-over carafe with luminous amber Guji coffee and bergamot peel on slate',
      notes: 'Bergamot · White Peach · Jasmine Tea',
      acidity: 92,
      body: 64,
      sweetness: 86,
      producer: 'Ture Waji Washing Station · 42 Smallholders',
      harvest: 'January 2026 Crop · 74110 & 74112 Varietals',
      story:
        'Grown beneath highland shade trees at 2,240 meters in Uraga, this lot undergoes a 48-hour submerged cold fermentation before drying on raised bamboo beds for 16 days. Expect crystalline Darjeeling tea clarity with lingering bergamot zest.'
    },
    {
      id: 'boquete-geisha',
      name: 'Boquete La Esmeralda Geisha',
      origin: 'Panama · Volcán Barú',
      elevation: 1920,
      process: 'Natural Lot #14',
      roast: 'light',
      roastLabel: 'Light Filter',
      basePrice: 48,
      image: 'assets/images/origin-panama.jpg',
      alt: 'Smoked crystal tasting glass of golden Geisha coffee beside pale blonde beans and white jasmine blossoms',
      notes: 'Mandarin Blossom · Honeydew · Bergamot',
      acidity: 94,
      body: 60,
      sweetness: 92,
      producer: 'Finca Las Nubes · Volcanic Ridge Parcel',
      harvest: 'February 2026 Micro-Lot · Green-Tip Geisha',
      story:
        'Nurtured in Pacific mountain mist along the slopes of Volcán Barú, only 180 tins of Lot #14 were allocated this season. Perfumed, silky, and extraordinarily floral—brewed best at 94°C to let orange blossom aromatics bloom effortlessly.'
    },
    {
      id: 'huila-bourbon',
      name: 'Huila Pink Bourbon',
      origin: 'Colombia · San Agustín',
      elevation: 1860,
      process: 'Black Honey',
      roast: 'medium',
      roastLabel: 'Medium Omni',
      basePrice: 24,
      image: 'assets/images/origin-colombia.jpg',
      alt: 'Walnut espresso portafilter beside caramelized medium-roast coffee beans and raw cacao nibs on charred oak',
      notes: 'Blood Orange · Panela · Raw Cacao',
      acidity: 78,
      body: 82,
      sweetness: 90,
      producer: 'Finca El Mirador · Rodrigo Sánchez',
      harvest: 'Spring 2026 · Rare Pink Bourbon Hybrid',
      story:
        'A luminous cross between Red and Yellow Bourbon, dried slowly inside its sticky mucilage layer for 22 days. Balanced enough to shine both as a velvet filter pour and a syrupy single-origin espresso.'
    },
    {
      id: 'nyeri-kamwangi',
      name: 'Nyeri Kamwangi AA',
      origin: 'Kenya · Mount Kenya Foothills',
      elevation: 1950,
      process: 'Double Washed',
      roast: 'medium',
      roastLabel: 'Medium Omni',
      basePrice: 28,
      image: 'assets/images/origin-kenya.jpg',
      alt: 'Brushed brass Kalita Wave dripper steaming over smoked glass beside dark berries and coffee beans',
      notes: 'Blackcurrant · Dark Plum · Spiced Cane',
      acidity: 86,
      body: 80,
      sweetness: 84,
      producer: 'New Ngariama Co-op · Red Volcanic Loam',
      harvest: 'December 2025 Main Crop · SL28 & SL34',
      story:
        'Grown in iron-rich red volcanic soil fed by glacial snowmelt off Mount Kenya. Double-fermented in cold river water for vibrant blackcurrant juiciness anchored by silky raw cane sweetness.'
    },
    {
      id: 'aceh-gayo',
      name: 'Aceh Gayo Midnight',
      origin: 'Sumatra · Takengon Highlands',
      elevation: 1710,
      process: 'Wet-Hulled Reserve',
      roast: 'dark',
      roastLabel: 'Dark Espresso',
      basePrice: 25,
      image: 'assets/images/origin-sumatra.jpg',
      alt: 'Matte dark stoneware ristretto cup with antique copper scoop and dark roasted coffee beans on travertine',
      notes: '70% Cacao · Cedar Smoke · Dark Molasses',
      acidity: 46,
      body: 96,
      sweetness: 78,
      producer: 'Pantan Musara Women’s Collective',
      harvest: 'January 2026 · Abyssinia & Timtim',
      story:
        'Our signature dark-roast espresso expression. Slowly developed past first crack until oils gleam like polished obsidian, yielding heavy bittersweet chocolate crema without harsh ashiness.'
    },
    {
      id: 'antigua-volcan',
      name: 'Antigua Volcán Reserve',
      origin: 'Guatemala · Sacatepéquez',
      elevation: 1780,
      process: 'Volcanic Washed',
      roast: 'dark',
      roastLabel: 'Dark Espresso',
      basePrice: 23,
      image: 'assets/images/origin-guatemala.jpg',
      alt: 'Matte black espresso cup beside glossy dark beans, toasted hazelnuts, and cinnamon bark on basalt stone',
      notes: 'Toasted Hazelnut · Brown Butter · Cinnamon',
      acidity: 54,
      body: 92,
      sweetness: 85,
      producer: 'Finca Santa Clara · Pumice Valley',
      harvest: 'January 2026 · Bourbon & Caturra',
      story:
        'Cultivated amidst mineral-dense pumice ash deposited by Volcán de Agua. Deep caramelization unlocks roasted hazelnut praline, warm baking spice, and velvety persistence in milk or straight ristretto.'
    }
  ],

  brewMethods: {
    v60: {
      name: 'V60 Pour-Over',
      defaultDose: 18,
      minDose: 12,
      maxDose: 34,
      temp: '93°C',
      grind: '620 μm · Medium-Fine',
      durationSec: 175,
      ratios: { delicate: 17.0, balanced: 16.0, intense: 14.5 },
      steps: [
        { at: 0, label: 'Bloom & gentle swirl', pct: 0.17 },
        { at: 40, label: 'Center spiral first pour', pct: 0.60 },
        { at: 75, label: 'Perimeter pulse pour', pct: 1.00 },
        { at: 120, label: 'Gentle swirl & clean drawdown', pct: 1.00 }
      ]
    },
    espresso: {
      name: 'Espresso Pull',
      defaultDose: 19,
      minDose: 15,
      maxDose: 24,
      temp: '93.5°C',
      grind: '240 μm · Fine Espresso',
      durationSec: 30,
      ratios: { delicate: 2.5, balanced: 2.1, intense: 1.7 },
      steps: [
        { at: 0, label: '6-bar gentle pre-infusion', pct: 0.12 },
        { at: 7, label: 'Ramp to 9-bar extraction', pct: 0.55 },
        { at: 19, label: 'Declining pressure tail (7 bar)', pct: 1.00 },
        { at: 26, label: 'Tiger-stripe honey finish', pct: 1.00 }
      ]
    },
    aeropress: {
      name: 'AeroPress',
      defaultDose: 16,
      minDose: 12,
      maxDose: 24,
      temp: '91°C',
      grind: '540 μm · Fine-Medium',
      durationSec: 130,
      ratios: { delicate: 16.0, balanced: 14.5, intense: 12.5 },
      steps: [
        { at: 0, label: 'Pour full water & stir 4×', pct: 1.00 },
        { at: 35, label: 'Seal plunger & steep undisturbed', pct: 1.00 },
        { at: 95, label: 'Slow 35-second controlled press', pct: 1.00 },
        { at: 122, label: 'Stop before hiss for clean cup', pct: 1.00 }
      ]
    },
    chemex: {
      name: 'Chemex Carafe',
      defaultDose: 30,
      minDose: 22,
      maxDose: 48,
      temp: '94°C',
      grind: '780 μm · Medium-Coarse',
      durationSec: 255,
      ratios: { delicate: 17.0, balanced: 16.0, intense: 15.0 },
      steps: [
        { at: 0, label: 'Saturate bed evenly for bloom', pct: 0.16 },
        { at: 45, label: 'Steady concentric main pour', pct: 0.58 },
        { at: 115, label: 'Final lift pour to target weight', pct: 1.00 },
        { at: 185, label: 'Steady bonded-paper drawdown', pct: 1.00 }
      ]
    }
  },

  barMenu: {
    espresso: [
      {
        title: 'Obsidian Cortado',
        price: '$6.50',
        meta: 'HUILA PINK BOURBON · STEAMED JERSEY MILK',
        desc: 'Equal parts syrupy double ristretto and velvety 58°C Jersey micro-foam finished with shaved raw cacao.'
      },
      {
        title: 'Gold Leaf Einspänner',
        price: '$8.00',
        meta: 'ACEH GAYO MIDNIGHT · VANILLA BEAN CHANTILLY',
        desc: 'Rich double espresso crowned with cold unsweetened Madagascar vanilla cream and a whisper of sea salt.'
      },
      {
        title: 'Single-Origin Tasting Flight',
        price: '$14.00',
        meta: 'TWO EXPRESSIONS · SPARKLING MINERAL PALATE CLEANSER',
        desc: 'Side-by-side double espresso and piccolo cortado showcasing the same micro-lot roasted two ways.'
      },
      {
        title: 'Smoked Cardamom Flat White',
        price: '$7.25',
        meta: 'ANTIGUA VOLCÁN · GREEN CARDAMOM REDUCTION',
        desc: 'Velvety espresso pulled over lightly torched cardamom pod syrup and textured oat or whole milk.'
      }
    ],
    pourover: [
      {
        title: 'Boquete Geisha Crystal Carafe',
        price: '$16.00',
        meta: 'PANAMA VOLCÁN BARÚ · SMOKED GLASS V60',
        desc: 'Hand-poured tableside into chilled tasting stemware to reveal jasmine, mandarin blossom, and honeydew.'
      },
      {
        title: 'Guji Uraga Kalita Service',
        price: '$9.50',
        meta: 'ETHIOPIA 2,240M · BRASS FLAT-BOTTOM DRIPPER',
        desc: 'High-altitude washed heirloom steeped for tea-like transparency, crisp bergamot, and white peach.'
      },
      {
        title: 'Nyeri Kamwangi AA Nel Drip',
        price: '$10.50',
        meta: 'KENYA · FLANNEL CLOTH EXTRACTION',
        desc: 'Traditional Japanese flannel drip extraction amplifying velvety texture around vibrant blackcurrant fruit.'
      },
      {
        title: 'Chemex Reserve Sharing Pot',
        price: '$15.00',
        meta: 'TWO GLASSES · CUSTOM LOT PAIRING',
        desc: 'Prepared for two guests with our bonded heavy-paper filtration for ultra-clean aromatic precision.'
      }
    ],
    botanical: [
      {
        title: 'Kyoto 14-Hour Slow Drip',
        price: '$8.50',
        meta: 'ETHIOPIA & KENYA BLEND · HAND-CARVED ICE',
        desc: 'Ice-water tower extracted drop by drop over fourteen hours, yielding wine-like depth and zero bitterness.'
      },
      {
        title: 'Espresso & Yuzu Tonic',
        price: '$8.75',
        meta: 'GUJI URAGA · ARTISAN QUININE & KOCHI YUZU',
        desc: 'Bright floral espresso floated over crisp dry tonic, fresh yuzu zest, and charred rosemary mist.'
      },
      {
        title: 'Black Sesame Cold Cream',
        price: '$9.00',
        meta: 'ACEH GAYO · TOASTED BLACK SESAME FOAM',
        desc: 'Silky cold brew layered beneath savory roasted black sesame cream and raw Okinawa kokuto sugar.'
      },
      {
        title: 'Cascara Hibiscus Fizz',
        price: '$7.50',
        meta: 'SUN-DRIED COFFEE CHERRY · CARBONATED INFUSION',
        desc: 'Steeped coffee cherry husks bright with rosehip, blood orange peel, and delicate effervescence.'
      }
    ],
    patisserie: [
      {
        title: 'Burnt Basque Espresso Tart',
        price: '$8.50',
        meta: 'CARAMELIZED CHEVRE · DARK CACAO CRUST',
        desc: 'Custard-soft dark chocolate and espresso-infused Basque cheesecake finished with flaky Maldon salt.'
      },
      {
        title: 'Kuromitsu Croissant Kouign-Amann',
        price: '$6.75',
        meta: 'CULTURED FRENCH BUTTER · BLACK SUGAR GLAZE',
        desc: 'Shattering laminated pastry caramelized with Okinawa black sugar syrup and roasted hazelnut nibs.'
      },
      {
        title: 'Hoji-Cha & Praline Mille-Feuille',
        price: '$9.25',
        meta: 'ROASTED GREEN TEA · HAZELNUT GIANDUJA',
        desc: 'Crisp inverted puff pastry layered with smoky Kyoto hojicha cream and stone-ground praline.'
      },
      {
        title: 'Single-Origin Cacao Canelé (2 pcs)',
        price: '$7.00',
        meta: 'BEESWAX CRUST · RUM & ESPRESSO CUSTARD',
        desc: 'Baked in copper molds with beeswax for a crackling caramelized shell and warm vanilla-espresso heart.'
      }
    ]
  }
};
