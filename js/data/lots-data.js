/* ==========================================================================
   DATA — Single-Origin Micro-Lots Catalog (Chapter II)
   ========================================================================== */

(function () {
  'use strict';

  const Caldera = (window.Caldera = window.Caldera || { data: {} });
  Caldera.data = Caldera.data || {};

  Caldera.data.microLots = [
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
  ];
})();
