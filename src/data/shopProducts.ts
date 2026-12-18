export type ShopProduct = {
  id: number;
  name: string;
  category: string;
  price: number;
  image: string;      // first image, still used by the cart etc.
  images: string[];   // all images for the slider
  description: string;
};

export type SolarConfiguration = {
  id: string;
  solar: string;
  label?: string;
  battery: string;
  price: number | null;
  storage: string;
  code?: string;
  panels?: string;
  panelBrand?: string;
};

export type SolarProduct = ShopProduct & {
  slug: string;
  application: "Residential" | "Commercial / Industrial";
  brand: string;
  powerSize: string;
  tagline: string;
  configurations: SolarConfiguration[];
  withoutSolarPrice?: number;
  systemStorage?: string;
  systemStorageAlternative?: string;
  systemBadge?: string;
};

// Fallback used for any product that has no image of its own yet.
const flyerImage = "/product.webp";

// One image per product, keyed by slug. Products not listed here use the fallback.
const productImages: Record<string, string> = {
  "ivem-4-classic-lite": "/products/ivem-4-classic-lite.webp",
  "ivem-4-classic-plus": "/products/ivem-4-classic-plus.webp",
  "ivem-4-smart-lite": "/products/ivem-4-smart-lite.webp",
  "ivem-4-dual-lite": "/products/ivem-4-dual-lite.webp",
  "ivem-6-classic-plus": "/products/ivem-4-classic-plus.webp",
  "ivem-6-smart-plus": "/products/ivem-6-smart-plus.webp",
  "ivem-6-smart-pro": "/products/ivem-6-smart-pro.webp",
  "ivem-6-smart-force": "/products/ivem-6-smart-force.webp",
  "ivem-6-smart-boost": "/products/ivem-6-smart-boost.webp",
  "ivem-6-smart-max": "/products/ivem-6-smart-max.webp",
  "ivem-6-dual-plus": "/products/ivem-6-dual-plus.webp",
  "ivem-6-dual-pro": "/products/ivem-6-dual-pro.webp",
  "ivem-8-smart-plus": "/products/ivem-8-smart-plus.webp",
  "ivem-8-smart-pro": "/products/ivem-8-smart-pro.webp",
  "ivem-8-smart-force": "/products/ivem-8-smart-force.webp",
  "ivem-8-smart-boost": "/products/ivem-8-smart-boost.webp",
  "ivem-8-smart-max": "/products/ivem-8-smart-max.webp",
  "ivem-8-dual-plus": "/products/ivem-8-dual-plus.webp",
  "ivem-8-dual-pro": "/products/ivem-8-dual-pro.webp",
  "ivem-8-dual-force": "/products/ivem-8-dual-force.webp",
  "ivem-8-dual-boost": "/products/ivem-8-dual-boost.webp",
  "ivem-12-smart-force": "/products/ivem-12-smart-force.webp",
  "ivem-12-smart-boost": "/products/ivem-12-smart-boost.webp",
  "ivem-12-smart-max": "/products/ivem-12-smart-max.webp",
  "ivem-12-dual-plus": "/products/ivem-12-dual-plus.webp",
  "ivem-12-dual-pro": "/products/ivem-12-dual-pro.webp",
  "ivem-12-dual-force": "/products/ivem-12-dual-force.webp",
  "ivem-12-dual-boost": "/products/ivem-12-dual-boost.webp",
  "sms-1-2-smart-mini": "/products/sms-1.2-smart-mini.webp",
  "sms-2-5-smart-mini": "/products/sms-2.5-smart-mini.webp",
  "sms-2-5-smart-wave": "/products/sms-2.5-smart-wave.webp",
  "sms-3-6-smart-lite": "/products/sms-3.6-smart-lite.webp",
  "sms-3-6-dual-lite": "/products/sms-3.6-dual-lite.webp",
  "sms-3-6-smart-core": "/products/sms-3.6-smart-core.webp",
  "sms-3-6-dual-core": "/products/sms-3.6-dual-core.webp",
  "sms-4-2-smart-lite": "/products/sms-4.2-smart-lite.webp",
  "sms-4-2-smart-core": "/products/sms-4.2-smart-core.webp",
  "sms-4-2-dual-lite": "/products/sms-4.2-dual-lite.webp",
  "sms-4-2-dual-core": "/products/sms-4.2-dual-core.webp",
  "sms-5-smart-lite": "/products/sms-5-smart-lite.webp",
  "sms-5-smart-core": "/products/sms-5-smart-core.webp",
  "sms-5-dual-lite": "/products/sms-5-dual-lite.webp",
  "sms-5-dual-core": "/products/sms-5-dual-core.webp",
  "sms-6-5-smart-core": "/products/sms-6.5-smart-core.webp",
  "sms-6-5-smart-plus": "/products/sms-6.5-smart-plus.webp",
  "sms-6-5-dual-core": "/products/sms-6.5-dual-core.webp",
  "sms-6-5-dual-plus": "/products/sms-6.5-dual-plus.webp",
  "sms-10-2-smart-plus": "/products/sms-10.2-smart-plus.webp",
  "sms-10-2-dual-plus": "/products/sms-10.2-dual-plus.webp",
  "sms-10-2-smart-force": "/products/sms-10.2-smart-force.webp",
  "sms-10-2-dual-force": "/products/sms-10.2-dual-force.webp",
  "sms-12-smart-force": "/products/sms-12-smart-force.webp",
  "sms-12-dual-force": "/products/sms-12-dual-force.webp",
  "sms-12-squad-force": "/products/sms-12-squad-force.webp",
};

// Additional photos, shown after the main one. Add more slugs as you get photos.
const extraImages: Record<string, string[]> = {
  "ivem-4-classic-plus": [
    // "/products/ivem-4-classic-plus-2.webp",
    // "/products/ivem-4-classic-plus-3.webp",
  ],
  "ivem-4-smart-lite": [
    "/products/ivem-4-smart-lite-2.webp",
    "/products/ivem-4-smart-lite-3.webp",
  ],
  "ivem-6-smart-pro": [
    "/products/ivem-6-smart-pro-2.webp",
    // "/products/ivem-4-smart-lite-3.webp",
  ],
  "ivem-8-smart-boost": [
    "/products/ivem-8-smart-boost-2.webp",
    // "/products/ivem-4-classic-plus-3.webp",
  ],
};

function configurations(power: number, startingPrice: number): SolarConfiguration[] {
  const solarSizes = power <= 4 ? ["2.3KW", "3.5KW", "4.6KW"] : [
    `${Math.max(2.3, power - 1.7).toFixed(1)}KW`,
    `${power}KW`,
    `${power + 1.1}KW`,
  ];
  const batteryCounts = power <= 4 ? [2, 2, 3] : [2, 3, 4];

  return solarSizes.map((solar, index) => ({
    id: `${power}-${index + 1}`,
    solar,
    battery: `${batteryCounts[index]}x 220Ah Battery`,
    price: startingPrice + index * Math.round(startingPrice * 0.26),
    storage: `${batteryCounts[index] * 5.12}kWh LiFePO4`,
  }));
}

function product(
  id: number,
  name: string,
  slug: string,
  application: SolarProduct["application"],
  brand: string,
  powerSize: string,
  startingPrice: number,
  tagline: string,
  productConfigurations?: SolarConfiguration[],
  productDetails?: Pick<SolarProduct, "withoutSolarPrice" | "systemStorage" | "systemStorageAlternative" | "systemBadge">
): SolarProduct {
  const power = Number.parseFloat(powerSize);
  return {
    id,
    name,
    slug,
    category: application,
    application,
    brand,
    powerSize,
    price: startingPrice,
    image: productImages[slug] ?? flyerImage,
    images: [productImages[slug] ?? flyerImage, ...(extraImages[slug] ?? [])],
    description: tagline,
    tagline,
    configurations: productConfigurations ?? configurations(power, startingPrice),
    ...productDetails,
  };
}

type SmsPanelOption = {
  quantity: number;
  watts: number;
  price?: number;
};

const smsPanelPremiums: Record<number, Record<number, number>> = {
  1: { 620: 310000 },
  3: { 585: 520000, 620: 590000, 650: 650000 },
  4: { 585: 730000, 590: 780000, 620: 830000, 630: 840000, 635: 850000, 640: 890000, 650: 910000 },
  6: { 585: 1070000, 590: 1130000, 620: 1210000, 630: 1230000, 635: 1240000, 640: 1280000, 650: 1310000 },
  8: { 585: 1320000, 590: 1420000, 620: 1510000, 630: 1540000, 635: 1560000, 640: 1610000, 650: 1660000 },
  9: { 585: 1450000, 590: 1560000, 620: 1680000, 630: 1710000, 635: 1760000, 640: 1780000, 650: 1820000 },
};

const smsStandardPanels = [585, 590, 620, 630, 635, 640, 650];
const smsSolarOptions = (...groups: Array<[number, number[]]>): SmsPanelOption[] =>
  groups.flatMap(([quantity, watts]) => watts.map((panelWattage) => ({ quantity, watts: panelWattage })));
const smsPricedOptions = (
  entries: Array<[quantity: number, watts: number, price: number]>
): SmsPanelOption[] => entries.map(([quantity, watts, price]) => ({ quantity, watts, price }));

const smsProducts: SolarProduct[] = [
  {
    power: "1.2", family: "SMART MINI", familyCode: "SM", batteryKwh: 2.56, withoutSolarPrice: 580000,
    panels: smsSolarOptions([1, [620]]),
  },
  {
    power: "2.5", family: "SMART MINI", familyCode: "SM", batteryKwh: 2.56, withoutSolarPrice: 780000,
    panels: smsSolarOptions([3, [585, 620, 650]]),
  },
  {
    power: "2.5", family: "SMART WAVE", familyCode: "SW", batteryKwh: 3.84, withoutSolarPrice: 840000,
    panels: smsSolarOptions([3, [585, 620, 650]]),
  },
  {
    power: "3.6", family: "SMART LITE", familyCode: "SL", batteryKwh: 5, withoutSolarPrice: 1620000,
    panels: smsSolarOptions([4, smsStandardPanels], [6, smsStandardPanels], [8, smsStandardPanels], [9, [585, 590]]),
  },
  {
    power: "3.6", family: "SMART CORE", familyCode: "SC", batteryKwh: 7.6, withoutSolarPrice: 1810000,
    panels: smsSolarOptions([6, smsStandardPanels], [8, [585, 590]]),
  },
  {
    power: "3.6", family: "DUAL LITE", familyCode: "DL", batteryKwh: 10, withoutSolarPrice: 2790000,
    panels: smsSolarOptions([6, smsStandardPanels], [8, [585, 590, 620]], [9, [590, 620]]),
  },
  {
    power: "3.6", family: "DUAL CORE", familyCode: "DC", batteryKwh: 15.2, withoutSolarPrice: 3160000,
    panels: smsSolarOptions([6, smsStandardPanels], [8, [585, 590]]),
  },
  {
    power: "4.2", family: "SMART LITE", familyCode: "SL", batteryKwh: 5, withoutSolarPrice: 1700000,
    panels: smsSolarOptions([4, smsStandardPanels], [6, smsStandardPanels]),
  },
  {
    power: "4.2", family: "SMART CORE", familyCode: "SC", batteryKwh: 7.6, withoutSolarPrice: 1880000,
    panels: smsSolarOptions([6, smsStandardPanels], [8, [585, 590]]),
  },
  {
    power: "4.2", family: "DUAL LITE", familyCode: "DL", batteryKwh: 10, withoutSolarPrice: 2870000,
    panels: smsSolarOptions([6, smsStandardPanels], [8, smsStandardPanels], [9, [585, 590, 620]]),
  },
  {
    power: "4.2", family: "DUAL CORE", familyCode: "DC", batteryKwh: 15.2, withoutSolarPrice: 3230000,
    panels: smsSolarOptions([6, smsStandardPanels], [8, [585, 590]]),
  },
  {
    power: "5", family: "SMART LITE", familyCode: "SL", batteryKwh: 5, withoutSolarPrice: 1760000,
    panels: smsSolarOptions([6, smsStandardPanels], [8, smsStandardPanels], [9, [585, 590, 620, 630, 640, 650]]),
  },
  {
    power: "5", family: "SMART CORE", familyCode: "SC", batteryKwh: 7.6, withoutSolarPrice: 1940000,
    panels: smsSolarOptions([6, smsStandardPanels], [8, [585, 590]]),
  },
  {
    power: "5", family: "DUAL LITE", familyCode: "DL", batteryKwh: 10, withoutSolarPrice: 2900000,
    panels: smsSolarOptions([6, smsStandardPanels], [8, smsStandardPanels], [9, [585, 590, 620, 630, 640]]),
  },
  {
    power: "5", family: "DUAL CORE", familyCode: "DC", batteryKwh: 15.2, withoutSolarPrice: 3260000,
    panels: smsSolarOptions([6, smsStandardPanels], [8, [585, 590]]),
  },
  {
    power: "6.5", family: "SMART CORE", familyCode: "SC", batteryKwh: 7.6, withoutSolarPrice: 1990000,
    panels: smsSolarOptions([6, smsStandardPanels], [8, [585, 590]]),
  },
  {
    power: "6.5", family: "SMART PLUS", familyCode: "SP", batteryKwh: 10, withoutSolarPrice: 2590000,
    panels: smsSolarOptions([6, smsStandardPanels], [8, [585, 590]]),
  },
  {
    power: "6.5", family: "DUAL CORE", familyCode: "DC", batteryKwh: 15.2, withoutSolarPrice: 3310000,
    panels: smsSolarOptions([6, smsStandardPanels], [8, [585, 590]]),
  },
  {
    power: "6.5", family: "DUAL PLUS", familyCode: "DP", batteryKwh: 20, withoutSolarPrice: 4510000,
    panels: smsSolarOptions([6, smsStandardPanels], [8, [585, 590]]),
  },
  {
    power: "10.2", family: "SMART PLUS", familyCode: "SP", batteryKwh: 10, withoutSolarPrice: 2910000,
    panels: smsPricedOptions([
      [6, 585, 3980000], [6, 620, 4130000], [6, 650, 4240000],
      [8, 585, 4240000], [8, 620, 4440000], [8, 650, 4580000],
      [9, 585, 4380000], [9, 620, 4590000], [9, 650, 4750000],
    ]),
  },
   {
    power: "10.2", family: "SMART FORCE", familyCode: "SF", batteryKwh: 15.5, withoutSolarPrice: 3270000,
    panels: smsPricedOptions([
      [6, 585, 4340000], [6, 620, 4490000], [6, 650, 4600000],
      [8, 585, 4600000], [8, 620, 4800000], [8, 650, 4940000],
      [9, 585, 4740000], [9, 620, 4950000], [9, 650, 5110000],
    ]),
  },
  {
    power: "10.2", family: "DUAL PLUS", familyCode: "DP", batteryKwh: 20, withoutSolarPrice: 4830000,
    panels: smsPricedOptions([
      [6, 585, 5900000], [6, 620, 6050000], [6, 650, 6150000],
      [8, 585, 6160000], [8, 620, 6360000], [8, 650, 6500000],
      [9, 585, 6300000], [9, 620, 6510000], [9, 650, 6670000],
    ]),
  },
  {
    power: "10.2", family: "DUAL FORCE", familyCode: "DF", batteryKwh: 31, withoutSolarPrice: 5550000,
    panels: smsPricedOptions([
      [6, 585, 6620000], [6, 620, 6770000], [6, 650, 6870000],
      [8, 585, 6880000], [8, 620, 7080000], [8, 650, 7220000],
      [9, 585, 7010000], [9, 620, 7230000], [9, 650, 7390000],
    ]),
  },
  {
    power: "12", family: "SMART FORCE", familyCode: "SF", batteryKwh: 15.5, withoutSolarPrice: 3310000,
    panels: smsPricedOptions([
      [6, 585, 4380000], [6, 620, 4520000], [6, 650, 4630000],
      [8, 585, 4640000], [8, 620, 4830000], [8, 650, 4980000],
      [9, 585, 4770000], [9, 620, 4990000], [9, 650, 5150000],
    ]),
  },
  {
    power: "12", family: "DUAL FORCE", familyCode: "DF", batteryKwh: 31, withoutSolarPrice: 5590000,
    panels: smsPricedOptions([
      [6, 585, 6660000], [6, 620, 6800000], [6, 650, 6910000],
      [8, 585, 6920000], [8, 620, 7110000], [8, 650, 7260000],
      [9, 585, 7050000], [9, 620, 7270000], [9, 650, 7430000],
    ]),
  },
  {
    power: "12", family: "SQUAD FORCE", familyCode: "SQF", batteryKwh: 46.5, withoutSolarPrice: 7870000,
    panels: smsPricedOptions([
      [6, 585, 8940000], [6, 620, 9080000], [6, 650, 9190000],
      [8, 585, 9200000], [8, 620, 9390000], [8, 650, 9530000],
      [9, 585, 9330000], [9, 620, 9550000], [9, 650, 9710000],
    ]),
  },
].map((definition, index) => {
  const slug = `sms-${definition.power.replace(".", "-")}-${definition.family.toLowerCase().replace(/ /g, "-")}`;
  const battery = `${definition.batteryKwh}kWh Lithium Battery`;
  const configurations = definition.panels.map(({ quantity, watts, price: explicitPrice }) => {
    const premium = smsPanelPremiums[quantity]?.[watts];
    if (explicitPrice === undefined && premium === undefined) {
      throw new Error(`Missing SMS panel price for ${quantity} x ${watts}W`);
    }

    const solarCapacity = (quantity * watts) / 1000;
    const solarCode = solarCapacity.toFixed(2).replace(".", "k");
    const code = `SMS-${definition.power}-${definition.familyCode}-${solarCode}`;

    return {
      id: code,
      code,
      solar: `${solarCapacity.toFixed(2)} kWp`,
      panels: `${quantity} x ${watts}W`,
      panelBrand: watts === 585 ? "Solar Space" : "Jinko",
      battery,
      price: explicitPrice ?? definition.withoutSolarPrice + (premium ?? 0),
      storage: `${definition.batteryKwh}kWh LiFePO4 (Lithium)`,
    };
  });

  const name = `SMS-${definition.power} ${definition.family}`;
  const tagline = `${definition.power}kVA SMS hybrid inverter with ${definition.batteryKwh}kWh lithium storage.`;

  return product(
    300 + index,
    name,
    slug,
    "Residential",
    "SMS",
    `${definition.power}KW`,
    definition.withoutSolarPrice,
    tagline,
    configurations,
    { withoutSolarPrice: definition.withoutSolarPrice, systemStorage: battery, systemBadge: "SMS system" }
  );
});

export const shopProducts: SolarProduct[] = [
  ...smsProducts,
  // ===== SEGMENT A: replace the existing IVEM-4 SMART LITE (219) and IVEM-4 DUAL LITE (220) entries =====
  product(219, "IVEM-4 SMART LITE", "ivem-4-smart-lite", "Residential", "IVEM", "4KW", 2520000, "4kVA hybrid inverter with a compact lithium battery backup.", [
    { id: "SLite-2K34", code: "SLite-2K34", solar: "2.34 kWp", panels: "4 x 585W", panelBrand: "Solar Space", battery: "5kWh Lithium Battery", price: 2520000, storage: "5kWh LiFePO4 (Lithium)" },
    { id: "SLite-2K36", code: "SLite-2K36", solar: "2.36 kWp", panels: "4 x 590W", panelBrand: "Jinko", battery: "5kWh Lithium Battery", price: 2570000, storage: "5kWh LiFePO4 (Lithium)" },
    { id: "SLite-2K48", code: "SLite-2K48", solar: "2.48 kWp", panels: "4 x 620W", panelBrand: "Jinko", battery: "5kWh Lithium Battery", price: 2620000, storage: "5kWh LiFePO4 (Lithium)" },
    { id: "SLite-2K52", code: "SLite-2K52", solar: "2.52 kWp", panels: "4 x 630W", panelBrand: "Jinko", battery: "5kWh Lithium Battery", price: 2640000, storage: "5kWh LiFePO4 (Lithium)" },
    { id: "SLite-2K54", code: "SLite-2K54", solar: "2.54 kWp", panels: "4 x 635W", panelBrand: "Jinko", battery: "5kWh Lithium Battery", price: 2650000, storage: "5kWh LiFePO4 (Lithium)" },
    { id: "SLite-2K56", code: "SLite-2K56", solar: "2.56 kWp", panels: "4 x 640W", panelBrand: "Jinko", battery: "5kWh Lithium Battery", price: 2670000, storage: "5kWh LiFePO4 (Lithium)" },
    { id: "SLite-2K60", code: "SLite-2K60", solar: "2.60 kWp", panels: "4 x 650W", panelBrand: "Jinko", battery: "5kWh Lithium Battery", price: 2700000, storage: "5kWh LiFePO4 (Lithium)" },
    { id: "SLite-3K51", code: "SLite-3K51", solar: "3.51 kWp", panels: "6 x 585W", panelBrand: "Solar Space", battery: "5kWh Lithium Battery", price: 2810000, storage: "5kWh LiFePO4 (Lithium)" },
    { id: "SLite-3K54", code: "SLite-3K54", solar: "3.54 kWp", panels: "6 x 590W", panelBrand: "Jinko", battery: "5kWh Lithium Battery", price: 2890000, storage: "5kWh LiFePO4 (Lithium)" },
    { id: "SLite-3K72", code: "SLite-3K72", solar: "3.72 kWp", panels: "6 x 620W", panelBrand: "Jinko", battery: "5kWh Lithium Battery", price: 2960000, storage: "5kWh LiFePO4 (Lithium)" },
    { id: "SLite-3K78", code: "SLite-3K78", solar: "3.78 kWp", panels: "6 x 630W", panelBrand: "Jinko", battery: "5kWh Lithium Battery", price: 2980000, storage: "5kWh LiFePO4 (Lithium)" },
    { id: "SLite-3K81", code: "SLite-3K81", solar: "3.81 kWp", panels: "6 x 635W", panelBrand: "Jinko", battery: "5kWh Lithium Battery", price: 3000000, storage: "5kWh LiFePO4 (Lithium)" },
    { id: "SLite-3K84", code: "SLite-3K84", solar: "3.84 kWp", panels: "6 x 640W", panelBrand: "Jinko", battery: "5kWh Lithium Battery", price: 3040000, storage: "5kWh LiFePO4 (Lithium)" },
    { id: "SLite-3K90", code: "SLite-3K90", solar: "3.90 kWp", panels: "6 x 650W", panelBrand: "Jinko", battery: "5kWh Lithium Battery", price: 3070000, storage: "5kWh LiFePO4 (Lithium)" },
  ], { withoutSolarPrice: 1790000, systemStorage: "5kWh LiFePO4 (Lithium)", systemStorageAlternative: "Felicity 12.5kWh Lithium alternative for higher configurations", systemBadge: "Felicity system" }),
  product(220, "IVEM-4 DUAL LITE", "ivem-4-dual-lite", "Residential", "IVEM", "4KW", 4070000, "4kVA hybrid inverter with dual lithium battery capacity for longer backup.", [
    { id: "DLite-3K51", code: "DLite-3K51", solar: "3.51 kWp", panels: "6 x 585W", panelBrand: "Solar Space", battery: "2 x 5kWh Lithium Batteries", price: 4070000, storage: "2 x 5kWh LiFePO4 (Lithium)" },
    { id: "DLite-3K54", code: "DLite-3K54", solar: "3.54 kWp", panels: "6 x 590W", panelBrand: "Jinko", battery: "2 x 5kWh Lithium Batteries", price: 4140000, storage: "2 x 5kWh LiFePO4 (Lithium)" },
    { id: "DLite-3K72", code: "DLite-3K72", solar: "3.72 kWp", panels: "6 x 620W", panelBrand: "Jinko", battery: "2 x 5kWh Lithium Batteries", price: 4220000, storage: "2 x 5kWh LiFePO4 (Lithium)" },
    { id: "DLite-3K78", code: "DLite-3K78", solar: "3.78 kWp", panels: "6 x 630W", panelBrand: "Jinko", battery: "2 x 5kWh Lithium Batteries", price: 4240000, storage: "2 x 5kWh LiFePO4 (Lithium)" },
    { id: "DLite-3K81", code: "DLite-3K81", solar: "3.81 kWp", panels: "6 x 635W", panelBrand: "Jinko", battery: "2 x 5kWh Lithium Batteries", price: 4250000, storage: "2 x 5kWh LiFePO4 (Lithium)" },
    { id: "DLite-3K84", code: "DLite-3K84", solar: "3.84 kWp", panels: "6 x 640W", panelBrand: "Jinko", battery: "2 x 5kWh Lithium Batteries", price: 4290000, storage: "2 x 5kWh LiFePO4 (Lithium)" },
    { id: "DLite-3K90", code: "DLite-3K90", solar: "3.90 kWp", panels: "6 x 650W", panelBrand: "Jinko", battery: "2 x 5kWh Lithium Batteries", price: 4330000, storage: "2 x 5kWh LiFePO4 (Lithium)" },
    { id: "DLite-4K68", code: "DLite-4K68", solar: "4.68 kWp", panels: "8 x 585W", panelBrand: "JA Solar", battery: "2 x 5kWh Lithium Batteries", price: 4340000, storage: "2 x 5kWh LiFePO4 (Lithium)" },
    { id: "DLite-4K72", code: "DLite-4K72", solar: "4.72 kWp", panels: "8 x 590W", panelBrand: "Jinko", battery: "2 x 5kWh Lithium Batteries", price: 4430000, storage: "2 x 5kWh LiFePO4 (Lithium)" },
    { id: "DLite-4K96", code: "DLite-4K96", solar: "4.96 kWp", panels: "8 x 620W", panelBrand: "Jinko", battery: "2 x 5kWh Lithium Batteries", price: 4530000, storage: "2 x 5kWh LiFePO4 (Lithium)" },
    { id: "DLite-5K04", code: "DLite-5K04", solar: "5.04 kWp", panels: "8 x 630W", panelBrand: "Jinko", battery: "2 x 5kWh Lithium Batteries", price: 4560000, storage: "2 x 5kWh LiFePO4 (Lithium)" },
    { id: "DLite-5K08", code: "DLite-5K08", solar: "5.08 kWp", panels: "8 x 635W", panelBrand: "Jinko", battery: "2 x 5kWh Lithium Batteries", price: 4580000, storage: "2 x 5kWh LiFePO4 (Lithium)" },
    { id: "DLite-5K12", code: "DLite-5K12", solar: "5.12 kWp", panels: "8 x 640W", panelBrand: "Jinko", battery: "2 x 5kWh Lithium Batteries", price: 4630000, storage: "2 x 5kWh LiFePO4 (Lithium)" },
    { id: "DLite-5K20", code: "DLite-5K20", solar: "5.20 kWp", panels: "8 x 650W", panelBrand: "Jinko", battery: "2 x 5kWh Lithium Batteries", price: 4680000, storage: "2 x 5kWh LiFePO4 (Lithium)" },
    { id: "DLite-5K31", code: "DLite-5K31", solar: "5.31 kWp", panels: "9 x 590W", panelBrand: "Jinko", battery: "2 x 5kWh Lithium Batteries", price: 4580000, storage: "2 x 5kWh LiFePO4 (Lithium)" },
    { id: "DLite-5K58", code: "DLite-5K58", solar: "5.58 kWp", panels: "9 x 620W", panelBrand: "Jinko", battery: "2 x 5kWh Lithium Batteries", price: 4690000, storage: "2 x 5kWh LiFePO4 (Lithium)" },
    { id: "DLite-5K67", code: "DLite-5K67", solar: "5.67 kWp", panels: "9 x 630W", panelBrand: "Jinko", battery: "2 x 5kWh Lithium Batteries", price: 4720000, storage: "2 x 5kWh LiFePO4 (Lithium)" },
    { id: "DLite-5K76", code: "DLite-5K76", solar: "5.76 kWp", panels: "9 x 640W", panelBrand: "Jinko", battery: "2 x 5kWh Lithium Batteries", price: 4800000, storage: "2 x 5kWh LiFePO4 (Lithium)" },
    { id: "DLite-5K85", code: "DLite-5K85", solar: "5.85 kWp", panels: "9 x 650W", panelBrand: "Jinko", battery: "2 x 5kWh Lithium Batteries", price: 4860000, storage: "2 x 5kWh LiFePO4 (Lithium)" },
  ], { withoutSolarPrice: 3000000, systemStorage: "2 x 5kWh LiFePO4 (Lithium)", systemBadge: "Felicity system" }),

// ===== SEGMENT B: replace every entry from IVEM-6 SMART PLUS (222) through IVEM-8 DUAL PLUS (234) =====
  product(222, "IVEM-6 SMART PLUS", "ivem-6-smart-plus", "Residential", "IVEM", "6KW", 4090000, "6kVA hybrid inverter with a single 10kWh lithium battery package.", [
    { id: "SPlus-3K51", code: "SPlus-3K51", solar: "3.51 kWp", panels: "6 x 585W", panelBrand: "Solar Space", battery: "10kWh Lithium Battery", price: 4090000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-3K54", code: "SPlus-3K54", solar: "3.54 kWp", panels: "6 x 590W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4160000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-3K72", code: "SPlus-3K72", solar: "3.72 kWp", panels: "6 x 620W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4240000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-3K78", code: "SPlus-3K78", solar: "3.78 kWp", panels: "6 x 630W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4260000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-3K81", code: "SPlus-3K81", solar: "3.81 kWp", panels: "6 x 635W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4280000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-3K84", code: "SPlus-3K84", solar: "3.84 kWp", panels: "6 x 640W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4310000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-4K10", code: "SPlus-4K10", solar: "4.10 kWp", panels: "7 x 585W", panelBrand: "Solar Space", battery: "10kWh Lithium Battery", price: 4220000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-4K13", code: "SPlus-4K13", solar: "4.13 kWp", panels: "7 x 590W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4310000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-4K34", code: "SPlus-4K34", solar: "4.34 kWp", panels: "7 x 620W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4400000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-4K45", code: "SPlus-4K45", solar: "4.45 kWp", panels: "7 x 635W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4440000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-4K48", code: "SPlus-4K48", solar: "4.48 kWp", panels: "7 x 640W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4480000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-4K55", code: "SPlus-4K55", solar: "4.55 kWp", panels: "7 x 650W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4520000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-4K68", code: "SPlus-4K68", solar: "4.68 kWp", panels: "8 x 585W", panelBrand: "Solar Space", battery: "10kWh Lithium Battery", price: 4360000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-4K72", code: "SPlus-4K72", solar: "4.72 kWp", panels: "8 x 590W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4450000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-4K96", code: "SPlus-4K96", solar: "4.96 kWp", panels: "8 x 620W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4550000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-5K08", code: "SPlus-5K08", solar: "5.08 kWp", panels: "8 x 635W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4600000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-5K12", code: "SPlus-5K12", solar: "5.12 kWp", panels: "8 x 640W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4650000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-5K20", code: "SPlus-5K20", solar: "5.20 kWp", panels: "8 x 650W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4700000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-5K27", code: "SPlus-5K27", solar: "5.27 kWp", panels: "9 x 585W", panelBrand: "Solar Space", battery: "10kWh Lithium Battery", price: 4490000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-5K31", code: "SPlus-5K31", solar: "5.31 kWp", panels: "9 x 590W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4600000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-5K58", code: "SPlus-5K58", solar: "5.58 kWp", panels: "9 x 620W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4710000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-5K72", code: "SPlus-5K72", solar: "5.72 kWp", panels: "9 x 635W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4760000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-5K76", code: "SPlus-5K76", solar: "5.76 kWp", panels: "9 x 640W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4820000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-5K85", code: "SPlus-5K85", solar: "5.85 kWp", panels: "9 x 650W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4880000, storage: "10kWh LiFePO4 (Lithium)" },
  ], { withoutSolarPrice: 3010000, systemStorage: "10kWh LiFePO4 (Lithium)", systemBadge: "Felicity system" }),
  product(223, "IVEM-6 SMART PRO", "ivem-6-smart-pro", "Residential", "IVEM", "6KW", 4400000, "6kVA hybrid inverter with a 12.5kWh lithium battery configuration.", [
    { id: "SPro-4K10", code: "SPro-4K10", solar: "4.10 kWp", panels: "7 x 585W", panelBrand: "JA Solar", battery: "12.5kWh Lithium Battery", price: 4400000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-4K13", code: "SPro-4K13", solar: "4.13 kWp", panels: "7 x 590W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 4480000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-4K34", code: "SPro-4K34", solar: "4.34 kWp", panels: "7 x 620W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 4570000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-4K45", code: "SPro-4K45", solar: "4.45 kWp", panels: "7 x 635W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 4610000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-4K48", code: "SPro-4K48", solar: "4.48 kWp", panels: "7 x 640W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 4660000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-4K55", code: "SPro-4K55", solar: "4.55 kWp", panels: "7 x 650W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 4700000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-4K68", code: "SPro-4K68", solar: "4.68 kWp", panels: "8 x 585W", panelBrand: "Solar Space", battery: "12.5kWh Lithium Battery", price: 4530000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-4K72", code: "SPro-4K72", solar: "4.72 kWp", panels: "8 x 590W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 4630000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-4K96", code: "SPro-4K96", solar: "4.96 kWp", panels: "8 x 620W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 4730000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-5K08", code: "SPro-5K08", solar: "5.08 kWp", panels: "8 x 635W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 4780000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-5K12", code: "SPro-5K12", solar: "5.12 kWp", panels: "8 x 640W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 4830000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-5K20", code: "SPro-5K20", solar: "5.20 kWp", panels: "8 x 650W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 4880000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-5K27", code: "SPro-5K27", solar: "5.27 kWp", panels: "9 x 585W", panelBrand: "Solar Space", battery: "12.5kWh Lithium Battery", price: 4660000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-5K31", code: "SPro-5K31", solar: "5.31 kWp", panels: "9 x 590W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 4770000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-5K58", code: "SPro-5K58", solar: "5.58 kWp", panels: "9 x 620W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 4880000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-5K72", code: "SPro-5K72", solar: "5.72 kWp", panels: "9 x 635W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 4940000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-5K76", code: "SPro-5K76", solar: "5.76 kWp", panels: "9 x 640W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 4990000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-5K85", code: "SPro-5K85", solar: "5.85 kWp", panels: "9 x 650W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 5050000, storage: "12.5kWh LiFePO4 (Lithium)" },
  ], { withoutSolarPrice: 3190000, systemStorage: "12.5kWh LiFePO4 (Lithium)", systemBadge: "Felicity system" }),
  product(224, "IVEM-6 SMART FORCE", "ivem-6-smart-force", "Residential", "IVEM", "6KW", 5020000, "6kVA hybrid inverter with a 15kWh lithium battery stack.", [
    { id: "SForce-4K55", code: "SForce-4K55", solar: "4.55 kWp", panels: "7 x 650W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 5190000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-4K68", code: "SForce-4K68", solar: "4.68 kWp", panels: "8 x 585W", panelBrand: "Solar Space", battery: "15kWh Lithium Battery", price: 5020000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-4K72", code: "SForce-4K72", solar: "4.72 kWp", panels: "8 x 590W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 5120000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-4K96", code: "SForce-4K96", solar: "4.96 kWp", panels: "8 x 620W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 5220000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-5K04", code: "SForce-5K04", solar: "5.04 kWp", panels: "8 x 630W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 5250000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-5K08", code: "SForce-5K08", solar: "5.08 kWp", panels: "8 x 635W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 5270000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-5K12", code: "SForce-5K12", solar: "5.12 kWp", panels: "8 x 640W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 5320000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-5K20", code: "SForce-5K20", solar: "5.20 kWp", panels: "8 x 650W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 5370000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-5K27", code: "SForce-5K27", solar: "5.27 kWp", panels: "9 x 585W", panelBrand: "Solar Space", battery: "15kWh Lithium Battery", price: 5150000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-5K31", code: "SForce-5K31", solar: "5.31 kWp", panels: "9 x 590W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 5270000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-5K58", code: "SForce-5K58", solar: "5.58 kWp", panels: "9 x 620W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 5380000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-5K67", code: "SForce-5K67", solar: "5.67 kWp", panels: "9 x 630W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 5410000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-5K72", code: "SForce-5K72", solar: "5.72 kWp", panels: "9 x 635W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 5430000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-5K76", code: "SForce-5K76", solar: "5.76 kWp", panels: "9 x 640W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 5490000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-5K85", code: "SForce-5K85", solar: "5.85 kWp", panels: "9 x 650W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 5540000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-6K53", code: "SForce-6K53", solar: "6.53 kWp", panels: "9 x 725W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 5740000, storage: "15kWh LiFePO4 (Lithium)" },
  ], { withoutSolarPrice: 3680000, systemStorage: "15kWh LiFePO4 (Lithium)", systemBadge: "Felicity system" }),
  product(225, "IVEM-6 SMART BOOST", "ivem-6-smart-boost", "Residential", "IVEM", "6KW", 5210000, "6kVA hybrid inverter with a 17.5kWh lithium battery backup.", [
    { id: "SBoost-4K68", code: "SBoost-4K68", solar: "4.68 kWp", panels: "8 x 585W", panelBrand: "Solar Space", battery: "17.5kWh Lithium Battery", price: 5210000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-4K72", code: "SBoost-4K72", solar: "4.72 kWp", panels: "8 x 590W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 5310000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-4K96", code: "SBoost-4K96", solar: "4.96 kWp", panels: "8 x 620W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 5400000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-5K04", code: "SBoost-5K04", solar: "5.04 kWp", panels: "8 x 630W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 5430000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-5K08", code: "SBoost-5K08", solar: "5.08 kWp", panels: "8 x 635W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 5450000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-5K12", code: "SBoost-5K12", solar: "5.12 kWp", panels: "8 x 640W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 5500000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-5K20", code: "SBoost-5K20", solar: "5.20 kWp", panels: "8 x 650W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 5550000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-5K27", code: "SBoost-5K27", solar: "5.27 kWp", panels: "9 x 585W", panelBrand: "Solar Space", battery: "17.5kWh Lithium Battery", price: 5340000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-5K31", code: "SBoost-5K31", solar: "5.31 kWp", panels: "9 x 590W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 5450000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-5K58", code: "SBoost-5K58", solar: "5.58 kWp", panels: "9 x 620W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 5560000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-5K72", code: "SBoost-5K72", solar: "5.72 kWp", panels: "9 x 635W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 5620000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-5K76", code: "SBoost-5K76", solar: "5.76 kWp", panels: "9 x 640W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 5670000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-5K85", code: "SBoost-5K85", solar: "5.85 kWp", panels: "9 x 650W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 5730000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-6K53", code: "SBoost-6K53", solar: "6.53 kWp", panels: "9 x 725W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 5930000, storage: "17.5kWh LiFePO4 (Lithium)" },
  ], { withoutSolarPrice: 3870000, systemStorage: "17.5kWh LiFePO4 (Lithium)", systemBadge: "Felicity system" }),
  product(226, "IVEM-6 SMART MAX", "ivem-6-smart-max", "Residential", "IVEM", "6KW", 8640000, "6kVA hybrid inverter with a 25kWh lithium battery and high-capacity backup.", [
    { id: "SMax-5K58", code: "SMax-5K58", solar: "5.58 kWp", panels: "9 x 620W", panelBrand: "Jinko", battery: "25kWh Lithium Battery", price: 8640000, storage: "25kWh LiFePO4 (Lithium)" },
    { id: "SMax-5K72", code: "SMax-5K72", solar: "5.72 kWp", panels: "9 x 635W", panelBrand: "Jinko", battery: "25kWh Lithium Battery", price: 8700000, storage: "25kWh LiFePO4 (Lithium)" },
    { id: "SMax-5K85", code: "SMax-5K85", solar: "5.85 kWp", panels: "9 x 650W", panelBrand: "Jinko", battery: "25kWh Lithium Battery", price: 8810000, storage: "25kWh LiFePO4 (Lithium)" },
    { id: "SMax-6K53", code: "SMax-6K53", solar: "6.53 kWp", panels: "9 x 725W", panelBrand: "Jinko", battery: "25kWh Lithium Battery", price: 9010000, storage: "25kWh LiFePO4 (Lithium)" },
    { id: "SMax-7K02", code: "SMax-7K02", solar: "7.02 kWp", panels: "12 x 585W", panelBrand: "Solar Space", battery: "25kWh Lithium Battery", price: 8850000, storage: "25kWh LiFePO4 (Lithium)" },
    { id: "SMax-7K08", code: "SMax-7K08", solar: "7.08 kWp", panels: "12 x 590W", panelBrand: "Jinko", battery: "25kWh Lithium Battery", price: 9000000, storage: "25kWh LiFePO4 (Lithium)" },
  ], { withoutSolarPrice: 6940000, systemStorage: "25kWh LiFePO4 (Lithium)", systemBadge: "Felicity system" }),
  product(227, "IVEM-6 DUAL PLUS", "ivem-6-dual-plus", "Residential", "IVEM", "6KW", 6740000, "6kVA hybrid inverter with dual 10kWh battery storage for extended autonomy.", [
    { id: "DPlus-5K27", code: "DPlus-5K27", solar: "5.27 kWp", panels: "9 x 585W", panelBrand: "Solar Space", battery: "2 x 10kWh Lithium Batteries", price: 6740000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-5K31", code: "DPlus-5K31", solar: "5.31 kWp", panels: "9 x 590W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 6850000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-5K58", code: "DPlus-5K58", solar: "5.58 kWp", panels: "9 x 620W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 6960000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-5K72", code: "DPlus-5K72", solar: "5.72 kWp", panels: "9 x 635W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 7010000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-5K76", code: "DPlus-5K76", solar: "5.76 kWp", panels: "9 x 640W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 7070000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-5K85", code: "DPlus-5K85", solar: "5.85 kWp", panels: "9 x 650W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 7130000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-6K53", code: "DPlus-6K53", solar: "6.53 kWp", panels: "9 x 725W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 7320000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-7K02", code: "DPlus-7K02", solar: "7.02 kWp", panels: "12 x 585W", panelBrand: "Solar Space", battery: "2 x 10kWh Lithium Batteries", price: 7170000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-7K08", code: "DPlus-7K08", solar: "7.08 kWp", panels: "12 x 590W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 7310000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-7K44", code: "DPlus-7K44", solar: "7.44 kWp", panels: "12 x 620W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 7460000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-7K62", code: "DPlus-7K62", solar: "7.62 kWp", panels: "12 x 635W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 7540000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-7K68", code: "DPlus-7K68", solar: "7.68 kWp", panels: "12 x 640W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 7610000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-7K80", code: "DPlus-7K80", solar: "7.80 kWp", panels: "12 x 650W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 7680000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
  ], { withoutSolarPrice: 5250000, systemStorage: "2 x 10kWh LiFePO4 (Lithium)", systemBadge: "Felicity system" }),
  product(228, "IVEM-6 DUAL PRO", "ivem-6-dual-pro", "Residential", "IVEM", "6KW", 7110000, "6kVA hybrid inverter with dual 12.5kWh battery support for higher reserve capacity.", [
    { id: "DPro-5K27", code: "DPro-5K27", solar: "5.27 kWp", panels: "9 x 585W", panelBrand: "Solar Space", battery: "2 x 12.5kWh Lithium Batteries", price: 7110000, storage: "2 x 12.5kWh LiFePO4 (Lithium)" },
    { id: "DPro-5K31", code: "DPro-5K31", solar: "5.31 kWp", panels: "9 x 590W", panelBrand: "Jinko", battery: "2 x 12.5kWh Lithium Batteries", price: 7220000, storage: "2 x 12.5kWh LiFePO4 (Lithium)" },
    { id: "DPro-5K58", code: "DPro-5K58", solar: "5.58 kWp", panels: "9 x 620W", panelBrand: "Jinko", battery: "2 x 12.5kWh Lithium Batteries", price: 7330000, storage: "2 x 12.5kWh LiFePO4 (Lithium)" },
    { id: "DPro-5K72", code: "DPro-5K72", solar: "5.72 kWp", panels: "9 x 635W", panelBrand: "Jinko", battery: "2 x 12.5kWh Lithium Batteries", price: 7380000, storage: "2 x 12.5kWh LiFePO4 (Lithium)" },
    { id: "DPro-5K76", code: "DPro-5K76", solar: "5.76 kWp", panels: "9 x 640W", panelBrand: "Jinko", battery: "2 x 12.5kWh Lithium Batteries", price: 7440000, storage: "2 x 12.5kWh LiFePO4 (Lithium)" },
    { id: "DPro-5K85", code: "DPro-5K85", solar: "5.85 kWp", panels: "9 x 650W", panelBrand: "Jinko", battery: "2 x 12.5kWh Lithium Batteries", price: 7490000, storage: "2 x 12.5kWh LiFePO4 (Lithium)" },
    { id: "DPro-6K53", code: "DPro-6K53", solar: "6.53 kWp", panels: "9 x 725W", panelBrand: "Jinko", battery: "2 x 12.5kWh Lithium Batteries", price: 7690000, storage: "2 x 12.5kWh LiFePO4 (Lithium)" },
    { id: "DPro-7K02", code: "DPro-7K02", solar: "7.02 kWp", panels: "12 x 585W", panelBrand: "Solar Space", battery: "2 x 12.5kWh Lithium Batteries", price: 7540000, storage: "2 x 12.5kWh LiFePO4 (Lithium)" },
    { id: "DPro-7K08", code: "DPro-7K08", solar: "7.08 kWp", panels: "12 x 590W", panelBrand: "Jinko", battery: "2 x 12.5kWh Lithium Batteries", price: 7680000, storage: "2 x 12.5kWh LiFePO4 (Lithium)" },
    { id: "DPro-7K44", code: "DPro-7K44", solar: "7.44 kWp", panels: "12 x 620W", panelBrand: "Jinko", battery: "2 x 12.5kWh Lithium Batteries", price: 7830000, storage: "2 x 12.5kWh LiFePO4 (Lithium)" },
    { id: "DPro-7K62", code: "DPro-7K62", solar: "7.62 kWp", panels: "12 x 635W", panelBrand: "Jinko", battery: "2 x 12.5kWh Lithium Batteries", price: 7900000, storage: "2 x 12.5kWh LiFePO4 (Lithium)" },
    { id: "DPro-7K68", code: "DPro-7K68", solar: "7.68 kWp", panels: "12 x 640W", panelBrand: "Jinko", battery: "2 x 12.5kWh Lithium Batteries", price: 7980000, storage: "2 x 12.5kWh LiFePO4 (Lithium)" },
    { id: "DPro-7K80", code: "DPro-7K80", solar: "7.80 kWp", panels: "12 x 650W", panelBrand: "Jinko", battery: "2 x 12.5kWh Lithium Batteries", price: 8050000, storage: "2 x 12.5kWh LiFePO4 (Lithium)" },
  ], { withoutSolarPrice: 5620000, systemStorage: "2 x 12.5kWh LiFePO4 (Lithium)", systemBadge: "Felicity system" }),
  product(229, "IVEM-8 SMART PLUS", "ivem-8-smart-plus", "Residential", "IVEM", "8KW", 4890000, "8kVA hybrid inverter for medium-sized homes and essential commercial loads.", [
    { id: "SPlus-4K96", code: "SPlus-4K96", solar: "4.96 kWp", panels: "8 x 620W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 4890000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-7K02", code: "SPlus-7K02", solar: "7.02 kWp", panels: "12 x 585W", panelBrand: "Solar Space", battery: "10kWh Lithium Battery", price: 5380000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-7K08", code: "SPlus-7K08", solar: "7.08 kWp", panels: "12 x 590W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 5530000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-7K44", code: "SPlus-7K44", solar: "7.44 kWp", panels: "12 x 620W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 5680000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-7K62", code: "SPlus-7K62", solar: "7.62 kWp", panels: "12 x 635W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 5750000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-7K80", code: "SPlus-7K80", solar: "7.80 kWp", panels: "12 x 650W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 5900000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-8K19", code: "SPlus-8K19", solar: "8.19 kWp", panels: "14 x 585W", panelBrand: "Solar Space", battery: "10kWh Lithium Battery", price: 5640000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-8K26", code: "SPlus-8K26", solar: "8.26 kWp", panels: "14 x 590W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 5810000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-8K68", code: "SPlus-8K68", solar: "8.68 kWp", panels: "14 x 620W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 5980000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-8K89", code: "SPlus-8K89", solar: "8.89 kWp", panels: "14 x 635W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 6070000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-9K10", code: "SPlus-9K10", solar: "9.10 kWp", panels: "14 x 650W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 6240000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-9K36", code: "SPlus-9K36", solar: "9.36 kWp", panels: "16 x 585W", panelBrand: "Solar Space", battery: "10kWh Lithium Battery", price: 5910000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-9K44", code: "SPlus-9K44", solar: "9.44 kWp", panels: "16 x 590W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 6100000, storage: "10kWh LiFePO4 (Lithium)" },
    { id: "SPlus-9K92", code: "SPlus-9K92", solar: "9.92 kWp", panels: "16 x 620W", panelBrand: "Jinko", battery: "10kWh Lithium Battery", price: 6300000, storage: "10kWh LiFePO4 (Lithium)" },
  ], { withoutSolarPrice: 3360000, systemStorage: "10kWh LiFePO4 (Lithium)", systemBadge: "Felicity system" }),
  product(230, "IVEM-8 SMART PRO", "ivem-8-smart-pro", "Residential", "IVEM", "8KW", 5240000, "8kVA hybrid inverter with a 12.5kWh lithium battery package.", [
    { id: "SPro-4K96", code: "SPro-4K96", solar: "4.96 kWp", panels: "8 x 620W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 5240000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-7K02", code: "SPro-7K02", solar: "7.02 kWp", panels: "12 x 585W", panelBrand: "Solar Space", battery: "12.5kWh Lithium Battery", price: 5560000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-7K08", code: "SPro-7K08", solar: "7.08 kWp", panels: "12 x 590W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 5710000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-7K44", code: "SPro-7K44", solar: "7.44 kWp", panels: "12 x 620W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 5860000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-7K62", code: "SPro-7K62", solar: "7.62 kWp", panels: "12 x 635W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 5930000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-7K80", code: "SPro-7K80", solar: "7.80 kWp", panels: "12 x 650W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 6080000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-8K19", code: "SPro-8K19", solar: "8.19 kWp", panels: "14 x 585W", panelBrand: "Solar Space", battery: "12.5kWh Lithium Battery", price: 5820000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-8K26", code: "SPro-8K26", solar: "8.26 kWp", panels: "14 x 590W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 6000000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-8K68", code: "SPro-8K68", solar: "8.68 kWp", panels: "14 x 620W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 6170000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-8K89", code: "SPro-8K89", solar: "8.89 kWp", panels: "14 x 635W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 6260000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-9K10", code: "SPro-9K10", solar: "9.10 kWp", panels: "14 x 650W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 6430000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-9K36", code: "SPro-9K36", solar: "9.36 kWp", panels: "16 x 585W", panelBrand: "Solar Space", battery: "12.5kWh Lithium Battery", price: 6090000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-9K44", code: "SPro-9K44", solar: "9.44 kWp", panels: "16 x 590W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 6290000, storage: "12.5kWh LiFePO4 (Lithium)" },
    { id: "SPro-9K92", code: "SPro-9K92", solar: "9.92 kWp", panels: "16 x 620W", panelBrand: "Jinko", battery: "12.5kWh Lithium Battery", price: 6490000, storage: "12.5kWh LiFePO4 (Lithium)" },
  ], { withoutSolarPrice: 3550000, systemStorage: "12.5kWh LiFePO4 (Lithium)", systemBadge: "Felicity system" }),
  product(231, "IVEM-8 SMART FORCE", "ivem-8-smart-force", "Residential", "IVEM", "8KW", 5390000, "8kVA hybrid inverter with a 15kWh lithium battery option.", [
    { id: "SForce-4K68", code: "SForce-4K68", solar: "4.68 kWp", panels: "8 x 585W", panelBrand: "Solar Space", battery: "15kWh Lithium Battery", price: 5390000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-4K96", code: "SForce-4K96", solar: "4.96 kWp", panels: "8 x 620W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 5590000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-7K02", code: "SForce-7K02", solar: "7.02 kWp", panels: "12 x 585W", panelBrand: "Solar Space", battery: "15kWh Lithium Battery", price: 6060000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-7K08", code: "SForce-7K08", solar: "7.08 kWp", panels: "12 x 590W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 6200000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-7K44", code: "SForce-7K44", solar: "7.44 kWp", panels: "12 x 620W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 6350000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-7K56", code: "SForce-7K56", solar: "7.56 kWp", panels: "12 x 630W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 6400000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-7K62", code: "SForce-7K62", solar: "7.62 kWp", panels: "12 x 635W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 6430000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-7K68", code: "SForce-7K68", solar: "7.68 kWp", panels: "12 x 640W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 6500000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-7K80", code: "SForce-7K80", solar: "7.80 kWp", panels: "12 x 650W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 6570000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-8K19", code: "SForce-8K19", solar: "8.19 kWp", panels: "14 x 585W", panelBrand: "Solar Space", battery: "15kWh Lithium Battery", price: 6320000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-8K26", code: "SForce-8K26", solar: "8.26 kWp", panels: "14 x 590W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 6490000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-8K68", code: "SForce-8K68", solar: "8.68 kWp", panels: "14 x 620W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 6660000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-8K82", code: "SForce-8K82", solar: "8.82 kWp", panels: "14 x 630W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 6710000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-8K89", code: "SForce-8K89", solar: "8.89 kWp", panels: "14 x 635W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 6750000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-8K96", code: "SForce-8K96", solar: "8.96 kWp", panels: "14 x 640W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 6830000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-9K10", code: "SForce-9K10", solar: "9.10 kWp", panels: "14 x 650W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 6920000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-9K36", code: "SForce-9K36", solar: "9.36 kWp", panels: "16 x 585W", panelBrand: "Solar Space", battery: "15kWh Lithium Battery", price: 6580000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-9K44", code: "SForce-9K44", solar: "9.44 kWp", panels: "16 x 590W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 6780000, storage: "15kWh LiFePO4 (Lithium)" },
    { id: "SForce-9K92", code: "SForce-9K92", solar: "9.92 kWp", panels: "16 x 620W", panelBrand: "Jinko", battery: "15kWh Lithium Battery", price: 6970000, storage: "15kWh LiFePO4 (Lithium)" },
  ], { withoutSolarPrice: 4040000, systemStorage: "15kWh LiFePO4 (Lithium)", systemBadge: "Felicity system" }),
  product(232, "IVEM-8 SMART BOOST", "ivem-8-smart-boost", "Residential", "IVEM", "8KW", 6260000, "8kVA hybrid inverter with a 17.5kWh lithium battery upgrade.", [
    { id: "SBoost-7K02", code: "SBoost-7K02", solar: "7.02 kWp", panels: "12 x 585W", panelBrand: "Solar Space", battery: "17.5kWh Lithium Battery", price: 6260000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-7K08", code: "SBoost-7K08", solar: "7.08 kWp", panels: "12 x 590W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 6390000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-7K44", code: "SBoost-7K44", solar: "7.44 kWp", panels: "12 x 620W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 6540000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-7K56", code: "SBoost-7K56", solar: "7.56 kWp", panels: "12 x 630W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 6580000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-7K62", code: "SBoost-7K62", solar: "7.62 kWp", panels: "12 x 635W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 6610000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-7K68", code: "SBoost-7K68", solar: "7.68 kWp", panels: "12 x 640W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 6680000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-7K80", code: "SBoost-7K80", solar: "7.80 kWp", panels: "12 x 650W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 6760000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-8K19", code: "SBoost-8K19", solar: "8.19 kWp", panels: "14 x 585W", panelBrand: "Solar Space", battery: "17.5kWh Lithium Battery", price: 6500000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-8K26", code: "SBoost-8K26", solar: "8.26 kWp", panels: "14 x 590W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 6670000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-8K68", code: "SBoost-8K68", solar: "8.68 kWp", panels: "14 x 620W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 6850000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-8K82", code: "SBoost-8K82", solar: "8.82 kWp", panels: "14 x 630W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 6900000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-8K89", code: "SBoost-8K89", solar: "8.89 kWp", panels: "14 x 635W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 6930000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-8K96", code: "SBoost-8K96", solar: "8.96 kWp", panels: "14 x 640W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 7020000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-9K10", code: "SBoost-9K10", solar: "9.10 kWp", panels: "14 x 650W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 7100000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-9K36", code: "SBoost-9K36", solar: "9.36 kWp", panels: "16 x 585W", panelBrand: "Solar Space", battery: "17.5kWh Lithium Battery", price: 6770000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-9K44", code: "SBoost-9K44", solar: "9.44 kWp", panels: "16 x 590W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 6970000, storage: "17.5kWh LiFePO4 (Lithium)" },
    { id: "SBoost-9K92", code: "SBoost-9K92", solar: "9.92 kWp", panels: "16 x 620W", panelBrand: "Jinko", battery: "17.5kWh Lithium Battery", price: 7160000, storage: "17.5kWh LiFePO4 (Lithium)" },
  ], { withoutSolarPrice: 4220000, systemStorage: "17.5kWh LiFePO4 (Lithium)", systemBadge: "Felicity system" }),
  product(233, "IVEM-8 SMART MAX", "ivem-8-smart-max", "Residential", "IVEM", "8KW", 9350000, "8kVA hybrid inverter with 25kWh storage for full-day power resilience.", [
    { id: "SMax-7K02", code: "SMax-7K02", solar: "7.02 kWp", panels: "12 x 585W", panelBrand: "Solar Space", battery: "25kWh Lithium Battery", price: 9350000, storage: "25kWh LiFePO4 (Lithium)" },
    { id: "SMax-7K08", code: "SMax-7K08", solar: "7.08 kWp", panels: "12 x 590W", panelBrand: "Jinko", battery: "25kWh Lithium Battery", price: 9500000, storage: "25kWh LiFePO4 (Lithium)" },
    { id: "SMax-7K44", code: "SMax-7K44", solar: "7.44 kWp", panels: "12 x 620W", panelBrand: "Jinko", battery: "25kWh Lithium Battery", price: 9650000, storage: "25kWh LiFePO4 (Lithium)" },
    { id: "SMax-7K62", code: "SMax-7K62", solar: "7.62 kWp", panels: "12 x 635W", panelBrand: "Jinko", battery: "25kWh Lithium Battery", price: 9720000, storage: "25kWh LiFePO4 (Lithium)" },
    { id: "SMax-7K68", code: "SMax-7K68", solar: "7.68 kWp", panels: "12 x 640W", panelBrand: "Jinko", battery: "25kWh Lithium Battery", price: 9870000, storage: "25kWh LiFePO4 (Lithium)" },
    { id: "SMax-8K19", code: "SMax-8K19", solar: "8.19 kWp", panels: "14 x 585W", panelBrand: "Solar Space", battery: "25kWh Lithium Battery", price: 9610000, storage: "25kWh LiFePO4 (Lithium)" },
    { id: "SMax-8K26", code: "SMax-8K26", solar: "8.26 kWp", panels: "14 x 590W", panelBrand: "Jinko", battery: "25kWh Lithium Battery", price: 9780000, storage: "25kWh LiFePO4 (Lithium)" },
    { id: "SMax-8K68", code: "SMax-8K68", solar: "8.68 kWp", panels: "14 x 620W", panelBrand: "Jinko", battery: "25kWh Lithium Battery", price: 9960000, storage: "25kWh LiFePO4 (Lithium)" },
    { id: "SMax-8K89", code: "SMax-8K89", solar: "8.89 kWp", panels: "14 x 635W", panelBrand: "Jinko", battery: "25kWh Lithium Battery", price: 10040000, storage: "25kWh LiFePO4 (Lithium)" },
    { id: "SMax-9K10", code: "SMax-9K10", solar: "9.10 kWp", panels: "14 x 650W", panelBrand: "Jinko", battery: "25kWh Lithium Battery", price: 10210000, storage: "25kWh LiFePO4 (Lithium)" },
    { id: "SMax-9K36", code: "SMax-9K36", solar: "9.36 kWp", panels: "16 x 585W", panelBrand: "Solar Space", battery: "25kWh Lithium Battery", price: 9880000, storage: "25kWh LiFePO4 (Lithium)" },
    { id: "SMax-9K44", code: "SMax-9K44", solar: "9.44 kWp", panels: "16 x 590W", panelBrand: "Jinko", battery: "25kWh Lithium Battery", price: 10080000, storage: "25kWh LiFePO4 (Lithium)" },
    { id: "SMax-9K92", code: "SMax-9K92", solar: "9.92 kWp", panels: "16 x 620W", panelBrand: "Jinko", battery: "25kWh Lithium Battery", price: 10270000, storage: "25kWh LiFePO4 (Lithium)" },
  ], { withoutSolarPrice: 7330000, systemStorage: "25kWh LiFePO4 (Lithium)", systemBadge: "Felicity system" }),
  product(234, "IVEM-8 DUAL PLUS", "ivem-8-dual-plus", "Residential", "IVEM", "8KW", 7630000, "8kVA hybrid inverter with two 10kWh battery packs for extended backup.", [
    { id: "DPlus-7K02", code: "DPlus-7K02", solar: "7.02 kWp", panels: "12 x 585W", panelBrand: "Solar Space", battery: "2 x 10kWh Lithium Batteries", price: 7630000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-7K08", code: "DPlus-7K08", solar: "7.08 kWp", panels: "12 x 590W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 7780000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-7K44", code: "DPlus-7K44", solar: "7.44 kWp", panels: "12 x 620W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 7920000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-7K62", code: "DPlus-7K62", solar: "7.62 kWp", panels: "12 x 635W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 8000000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-7K80", code: "DPlus-7K80", solar: "7.80 kWp", panels: "12 x 650W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 8150000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-8K19", code: "DPlus-8K19", solar: "8.19 kWp", panels: "14 x 585W", panelBrand: "Solar Space", battery: "2 x 10kWh Lithium Batteries", price: 7890000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-8K26", code: "DPlus-8K26", solar: "8.26 kWp", panels: "14 x 590W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 8060000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-8K68", code: "DPlus-8K68", solar: "8.68 kWp", panels: "14 x 620W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 8230000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-8K89", code: "DPlus-8K89", solar: "8.89 kWp", panels: "14 x 635W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 8320000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-9K10", code: "DPlus-9K10", solar: "9.10 kWp", panels: "14 x 650W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 8490000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-9K36", code: "DPlus-9K36", solar: "9.36 kWp", panels: "16 x 585W", panelBrand: "Solar Space", battery: "2 x 10kWh Lithium Batteries", price: 8160000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-9K44", code: "DPlus-9K44", solar: "9.44 kWp", panels: "16 x 590W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 8350000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
    { id: "DPlus-9K92", code: "DPlus-9K92", solar: "9.92 kWp", panels: "16 x 620W", panelBrand: "Jinko", battery: "2 x 10kWh Lithium Batteries", price: 8550000, storage: "2 x 10kWh LiFePO4 (Lithium)" },
  ], { withoutSolarPrice: 5610000, systemStorage: "2 x 10kWh LiFePO4 (Lithium)", systemBadge: "Felicity system" }),
];

export function getShopProduct(slug: string | undefined): SolarProduct | undefined {
  return shopProducts.find((item) => item.slug === slug);
}