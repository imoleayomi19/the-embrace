// src/utils/solarSizing.ts
// Catalogue-driven sizing helpers. Nothing in here hardcodes 16 kWh, 12 kVA, 620 W etc.
// Every size comes from looping through shopProducts.

import type { SolarProduct } from "../data/shopProducts";

const EPSILON = 1e-9;

function ceilSafe(value: number): number {
  return Math.ceil(value - EPSILON);
}

/**
 * Stock check. The catalogue has no stock field yet, so everything counts as in stock
 * unless a product or configuration has `inStock: false` or `stock: 0`.
 */
export function isInStock(item: object): boolean {
  const { inStock, stock } = item as { inStock?: boolean; stock?: number };
  if (inStock === false) return false;
  if (typeof stock === "number" && stock <= 0) return false;
  return true;
}

// ---------------------------------------------------------------------------
// SOLAR PANELS
// ---------------------------------------------------------------------------
export type PanelPlan = { watts: number; qty: number; totalKwp: number };

/** Every panel wattage found in the in-stock catalogue, e.g. [590, 620, 635, 640, 650, 725]. */
export function getCatalogPanelWattages(products: SolarProduct[]): number[] {
  const wattages = new Set<number>();
  for (const product of products) {
    for (const config of product.configurations) {
      if (!isInStock(product) || !isInStock(config)) continue;
      const match = /(\d+)\s*[x×]\s*(\d+(?:\.\d+)?)\s*W/i.exec(config.panels ?? "");
      if (match) wattages.add(Number(match[2]));
    }
  }
  return [...wattages].sort((a, b) => a - b);
}

/**
 * Qty = CEIL(requiredKwp x 1000 / panelWatts) for every catalogue wattage.
 * Picks the plan with the least oversizing (then fewest panels).
 */
export function planSolarPanels(requiredKw: number, wattages: number[]): PanelPlan | null {
  if (requiredKw <= 0 || wattages.length === 0) return null;
  return wattages
    .map((watts) => {
      const qty = ceilSafe((requiredKw * 1000) / watts);
      return { watts, qty, totalKwp: (qty * watts) / 1000 };
    })
    .sort((a, b) => a.totalKwp - b.totalKwp || a.qty - b.qty)[0];
}

// ---------------------------------------------------------------------------
// BATTERY
// ---------------------------------------------------------------------------
export type BatteryChoice = { unitKwh: number; qty: number; totalKwh: number };
export type BatteryPlan = {
  single: BatteryChoice | null; // Option A: one battery
  multi: BatteryChoice | null; // Option B: several identical batteries
  recommended: BatteryChoice | null;
};

/** Lithium battery configurations we actually sell, e.g. 1 x 15 kWh, 2 x 10 kWh. */
export function getSoldBatteryConfigs(products: SolarProduct[]): BatteryChoice[] {
  const sold = new Map<string, BatteryChoice>();
  for (const product of products) {
    for (const config of product.configurations) {
      if (!isInStock(product) || !isInStock(config)) continue;
      const text = config.storage || config.battery || "";
      const match = /(?:(\d+)\s*[x×]\s*)?(\d+(?:\.\d+)?)\s*kWh/i.exec(text);
      if (!match) continue; // tubular (Ah) banks are handled by package matching
      const qty = Number(match[1] || 1);
      const unitKwh = Number(match[2]);
      sold.set(`${unitKwh}x${qty}`, { unitKwh, qty, totalKwh: unitKwh * qty });
    }
  }
  return [...sold.values()].sort((a, b) => a.totalKwh - b.totalKwh || a.qty - b.qty);
}

/**
 * Option A: first single battery >= required (sorted ascending).
 * Option B: smallest multi-battery set >= required (Qty = CEIL(required / unit), limited to what we sell).
 * Recommended: Option B when it is the smaller / cheaper total, otherwise Option A.
 * Never returns a size that is not in the catalogue.
 */
export function planBattery(requiredKwh: number, sold: BatteryChoice[]): BatteryPlan {
  if (requiredKwh <= 0) return { single: null, multi: null, recommended: null };

  const fits = sold.filter((choice) => choice.totalKwh >= requiredKwh - EPSILON);
  const single = fits.filter((c) => c.qty === 1).sort((a, b) => a.totalKwh - b.totalKwh)[0] ?? null;
  const multi =
    fits.filter((c) => c.qty > 1).sort((a, b) => a.totalKwh - b.totalKwh || a.qty - b.qty)[0] ?? null;

  const recommended =
    single && multi ? (multi.totalKwh <= single.totalKwh ? multi : single) : single ?? multi;

  return { single, multi, recommended };
}

export const BATTERY_UNIT_VOLTAGE = 12;
export const LITHIUM_DEPTH_OF_DISCHARGE = 0.9;
export const TUBULAR_DEPTH_OF_DISCHARGE = 0.5;

export function getSystemVoltage(inverterCapacityKva: number): number {
  if (inverterCapacityKva <= 1.5) return 12;
  if (inverterCapacityKva <= 4.5) return 24;
  return 48;
}

export function isLithiumStorage(storage: string): boolean {
  return /lithium|lifepo4/i.test(storage);
}

/**
 * Nominal battery bank energy in kWh.
 * For Ah-rated 12V batteries (e.g. Tubular/Lead-Acid), series batteries build up to systemVoltage
 * without adding Ah; only parallel strings multiply total Ah.
 */
export function getStorageNominalKwh(storage: string, systemVoltage: number): number {
  const capacityPattern = /(?:(\d+(?:\.\d+)?)\s*[x×]\s*)?(\d+(?:\.\d+)?)\s*(Ah|kWh)/gi;
  let capacityKwh = 0;
  let match: RegExpExecArray | null;

  while ((match = capacityPattern.exec(storage)) !== null) {
    const quantity = Number(match[1] || 1);
    const capacity = Number(match[2]);
    if (match[3].toLowerCase() === "ah") {
      const seriesCount = Math.max(1, Math.round(systemVoltage / BATTERY_UNIT_VOLTAGE));
      const effectiveVoltage =
        quantity < seriesCount ? quantity * BATTERY_UNIT_VOLTAGE : systemVoltage;
      const parallelStrings = quantity < seriesCount ? 1 : quantity / seriesCount;
      const totalAh = capacity * parallelStrings;
      capacityKwh += (effectiveVoltage * totalAh) / 1000;
    } else {
      capacityKwh += quantity * capacity;
    }
  }

  return capacityKwh;
}

export function getStorageUsableKwh(storage: string, nominalKwh: number): number {
  const depthOfDischarge = isLithiumStorage(storage)
    ? LITHIUM_DEPTH_OF_DISCHARGE
    : TUBULAR_DEPTH_OF_DISCHARGE;
  return nominalKwh * depthOfDischarge;
}

export function formatKwh(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? rounded.toFixed(1) : String(rounded);
}

export function describeBatteryChoice(choice: BatteryChoice): string {
  return choice.qty === 1
    ? `1 x ${choice.unitKwh} kWh`
    : `${choice.qty} x ${choice.unitKwh} kWh = ${choice.totalKwh} kWh`;
}

// ---------------------------------------------------------------------------
// PRICE BREAKDOWN
// ---------------------------------------------------------------------------
/**
 * Inverter + battery vs solar panels, using the product's withoutSolarPrice.
 * Returns null if the product has no withoutSolarPrice.
 */
export function getPriceSplit(product: object, packagePrice: number) {
  const base = (product as { withoutSolarPrice?: number }).withoutSolarPrice;
  if (typeof base !== "number") return null;
  return { inverterAndBattery: base, solar: Math.max(0, packagePrice - base) };
}