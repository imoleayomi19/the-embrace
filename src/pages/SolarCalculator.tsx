import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Battery,
  Check,
  Clock3,
  Gauge,
  Loader2,
  Moon,
  Plus,
  Printer,
  ShoppingCart,
  MessageCircle,
  Sparkles,
  Sun,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../context/cartStore";
import calculatorConfig from "../data/solarCalculatorConfig.json";
import { shopProducts, type SolarConfiguration, type SolarProduct } from "../data/shopProducts";
import {
  LITHIUM_DEPTH_OF_DISCHARGE,
  describeBatteryChoice,
  formatKwh,
  getCatalogPanelWattages,
  getPriceSplit,
  getSoldBatteryConfigs,
  getStorageNominalKwh,
  getStorageUsableKwh,
  getSystemVoltage,
  isInStock,
  planBattery,
  planSolarPanels,
} from "../utils/solarSizing";

// Type definitions
type PowerUnit = "W" | "HP" | "BTU/h";
type ApplianceUnit = PowerUnit | "KG" | "Inches";
type AcType = "Inverter" | "Non-Inverter";
type WashingMachineType = "Top-Load" | "Front-Load";
type PrinterType = "Laser" | "Inkjet";
type ApplianceKind = "airConditioner" | "washingMachine" | "television" | "printer";
type MultiRowApplianceKind = "airConditioner" | "washingMachine" | "printer";
type Usage = "day" | "night" | "both";

type Appliance = {
  id: string;
  name: string;
  quantity: number;
  watts: number;
  powerValue: number;
  powerUnit: ApplianceUnit;
  kind?: ApplianceKind;
  acType?: AcType;
  washingMachineType?: WashingMachineType;
  printerType?: PrinterType;
  wattsOverridden?: boolean;
  usage: Usage;
  dayHours: number;
  nightHours: number;
  iconKey: string;
};

type Preset = {
  name: string;
  watts: number;
  usage: Usage;
  dayHours: number;
  nightHours: number;
  iconKey: string;
};

const CALCULATOR_STORAGE_KEY = "solar-calculator-state";

type PersistedCalculatorState = {
  appliances: Appliance[];
  hasCalculated: boolean;
  numericDrafts: Record<string, string>;
  customerBudget: number | "";
  customerBudgetDraft: string | null;
};

function loadCalculatorState(): PersistedCalculatorState {
  const savedState = sessionStorage.getItem(CALCULATOR_STORAGE_KEY);
  if (!savedState) {
    return {
      appliances: [],
      hasCalculated: false,
      numericDrafts: {},
      customerBudget: "",
      customerBudgetDraft: null,
    };
  }

  return JSON.parse(savedState) as PersistedCalculatorState;
}

const USAGE_LABELS: Record<Usage, string> = {
  day: "Day only",
  night: "Night only",
  both: "Day & night",
};

// Preset catalog with smart day / night defaults (all editable by the customer)
const APPLIANCE_PRESETS: Preset[] = [
  { name: "Fan", watts: 75, usage: "both", dayHours: 3, nightHours: 5, iconKey: "fan" },
  { name: "Ceiling Fan", watts: 90, usage: "both", dayHours: 3, nightHours: 5, iconKey: "fan" },
  { name: "Bulbs", watts: 15, usage: "night", dayHours: 0, nightHours: 8, iconKey: "bulbs" },
  { name: "Water Heater", watts: 2000, usage: "both", dayHours: 1, nightHours: 1, iconKey: "waterHeater" },
  { name: "Refrigerator", watts: 250, usage: "both", dayHours: 5, nightHours: 5, iconKey: "refrigerator" },
  { name: "Washing Machine", watts: 500, usage: "day", dayHours: 1, nightHours: 0, iconKey: "washingMachine" },
  { name: "Television", watts: 120, usage: "both", dayHours: 2, nightHours: 4, iconKey: "television" },
  { name: "Air Conditioner", watts: 1500, usage: "both", dayHours: 2, nightHours: 4, iconKey: "airConditioner" },
  { name: "WiFi Modem", watts: 20, usage: "both", dayHours: 12, nightHours: 12, iconKey: "wifiModem" },
  { name: "Pressing Iron", watts: 1000, usage: "day", dayHours: 1, nightHours: 0, iconKey: "pressingIron" },
  { name: "Drone", watts: 100, usage: "day", dayHours: 1, nightHours: 0, iconKey: "drone" },
  { name: "Laptop", watts: 65, usage: "both", dayHours: 6, nightHours: 2, iconKey: "laptop" },
  { name: "Pressure Pump", watts: 750, usage: "day", dayHours: 1, nightHours: 0, iconKey: "pressurePump" },
  { name: "Microwave", watts: 1200, usage: "night", dayHours: 0, nightHours: 1, iconKey: "microwave" },
  { name: "Water Pump", watts: 1000, usage: "day", dayHours: 1, nightHours: 0, iconKey: "waterPump" },
  { name: "Freezer", watts: 250, usage: "both", dayHours: 6, nightHours: 6, iconKey: "freezer" },
  { name: "Home Theatre", watts: 150, usage: "night", dayHours: 0, nightHours: 4, iconKey: "homeTheatre" },
  { name: "Decoder", watts: 30, usage: "both", dayHours: 2, nightHours: 6, iconKey: "decoder" },
  { name: "Water Dispenser", watts: 500, usage: "both", dayHours: 2, nightHours: 2, iconKey: "waterDispenser" },
  { name: "Printer", watts: 60, usage: "day", dayHours: 1, nightHours: 0, iconKey: "printer" },
];

const NIGERIAN_LOCATIONS = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "FCT (Abuja)",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
  "Other",
];

// Vector Appliance Graphics matching real home appliances
function ApplianceGraphic({ iconKey }: { iconKey: string }) {
  switch (iconKey) {
    case "printer":
      return <Printer className="w-11 h-11 text-slate-700" strokeWidth={1.8} />;
    case "fan":
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 text-slate-700" fill="none">
          <circle cx="24" cy="24" r="18" stroke="#002060" strokeWidth="2" strokeDasharray="3 3" opacity="0.3" />
          <circle cx="24" cy="24" r="5" fill="#002060" />
          <path d="M24 19C24 14 28 10 32 10C32 14 28 19 24 19Z" fill="#fd8d07" opacity="0.9" />
          <path d="M28 27C33 27 37 31 37 35C33 35 28 31 28 27Z" fill="#fd8d07" opacity="0.9" />
          <path d="M19 26C16 30 11 31 9 28C10 24 15 23 19 26Z" fill="#fd8d07" opacity="0.9" />
          <path d="M24 29V42M18 42H30" stroke="#002060" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "bulbs":
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 text-slate-700" fill="none">
          <path d="M16 18C16 13.58 19.58 10 24 10C28.42 10 32 13.58 32 18C32 21.5 30 23.5 28.5 26C27.5 27.5 27 29 27 31H21C21 29 20.5 27.5 19.5 26C18 23.5 16 21.5 16 18Z" fill="#fef08a" stroke="#fd8d07" strokeWidth="2" />
          <path d="M21 31H27V34H21V31ZM22 34H26V36H22V34Z" fill="#94a3b8" stroke="#475569" strokeWidth="1.5" />
          <path d="M24 15V22M21 18L27 18" stroke="#ea580c" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="24" cy="18" r="8" fill="#fdba74" opacity="0.2" />
        </svg>
      );
    case "waterHeater":
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 text-slate-700" fill="none">
          <rect x="15" y="8" width="18" height="28" rx="4" fill="#f8fafc" stroke="#002060" strokeWidth="2" />
          <rect x="18" y="12" width="12" height="6" rx="1.5" fill="#e2e8f0" />
          <circle cx="24" cy="24" r="3.5" fill="#ef4444" opacity="0.8" />
          <path d="M21 36V42M27 36V42M19 42H23M25 42H29" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "refrigerator":
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 text-slate-700" fill="none">
          <rect x="15" y="6" width="18" height="36" rx="3" fill="#f8fafc" stroke="#002060" strokeWidth="2" />
          <line x1="15" y1="18" x2="33" y2="18" stroke="#002060" strokeWidth="2" />
          <line x1="18" y1="11" x2="18" y2="15" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
          <line x1="18" y1="22" x2="18" y2="30" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "washingMachine":
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 text-slate-700" fill="none">
          <rect x="13" y="7" width="22" height="34" rx="3" fill="#f8fafc" stroke="#002060" strokeWidth="2" />
          <line x1="13" y1="15" x2="35" y2="15" stroke="#002060" strokeWidth="1.5" />
          <circle cx="18" cy="11" r="1.5" fill="#0284c7" />
          <circle cx="22" cy="11" r="1.5" fill="#fd8d07" />
          <circle cx="24" cy="27" r="8" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
          <circle cx="24" cy="27" r="4.5" fill="#38bdf8" opacity="0.6" />
        </svg>
      );
    case "television":
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 text-slate-700" fill="none">
          <rect x="9" y="10" width="30" height="22" rx="2" fill="#1e293b" stroke="#002060" strokeWidth="2" />
          <rect x="11" y="12" width="26" height="18" fill="#38bdf8" opacity="0.25" />
          <path d="M21 32L18 40M27 32L30 40M16 40H32" stroke="#002060" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "airConditioner":
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 text-slate-700" fill="none">
          <rect x="8" y="14" width="32" height="16" rx="3" fill="#f8fafc" stroke="#002060" strokeWidth="2" />
          <rect x="11" y="23" width="26" height="4" rx="1" fill="#e2e8f0" />
          <circle cx="34" cy="18" r="1.5" fill="#10b981" />
          <path d="M14 34Q16 38 18 34M22 34Q24 38 26 34M30 34Q32 38 34 34" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "wifiModem":
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 text-slate-700" fill="none">
          <rect x="11" y="25" width="26" height="12" rx="2" fill="#1e293b" stroke="#002060" strokeWidth="2" />
          <line x1="15" y1="10" x2="15" y2="25" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="33" y1="10" x2="33" y2="25" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="17" cy="31" r="1.5" fill="#10b981" />
          <circle cx="22" cy="31" r="1.5" fill="#10b981" />
          <circle cx="27" cy="31" r="1.5" fill="#38bdf8" />
        </svg>
      );
    case "pressingIron":
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 text-slate-700" fill="none">
          <path d="M10 32C10 26 15 22 24 22H36C38 22 40 24 38 27L35 32H10Z" fill="#0284c7" stroke="#002060" strokeWidth="2" />
          <path d="M8 33H40V35H8V33Z" fill="#94a3b8" />
          <path d="M14 22V14H30V22" stroke="#002060" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "drone":
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 text-slate-700" fill="none">
          <line x1="12" y1="14" x2="36" y2="34" stroke="#002060" strokeWidth="2.5" />
          <line x1="36" y1="14" x2="12" y2="34" stroke="#002060" strokeWidth="2.5" />
          <circle cx="24" cy="24" r="5" fill="#1e293b" stroke="#002060" strokeWidth="1.5" />
          <ellipse cx="12" cy="14" rx="5" ry="2" stroke="#fd8d07" strokeWidth="1.5" />
          <ellipse cx="36" cy="14" rx="5" ry="2" stroke="#fd8d07" strokeWidth="1.5" />
          <ellipse cx="12" cy="34" rx="5" ry="2" stroke="#fd8d07" strokeWidth="1.5" />
          <ellipse cx="36" cy="34" rx="5" ry="2" stroke="#fd8d07" strokeWidth="1.5" />
        </svg>
      );
    case "laptop":
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 text-slate-700" fill="none">
          <rect x="13" y="11" width="22" height="17" rx="1.5" fill="#1e293b" stroke="#002060" strokeWidth="2" />
          <rect x="15" y="13" width="18" height="13" fill="#38bdf8" opacity="0.3" />
          <path d="M9 31C9 30 11 29 13 29H35C37 29 39 30 39 31L41 35H7L9 31Z" fill="#94a3b8" stroke="#002060" strokeWidth="1.5" />
        </svg>
      );
    case "pressurePump":
    case "waterPump":
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 text-slate-700" fill="none">
          <rect x="12" y="17" width="18" height="16" rx="2" fill="#0284c7" stroke="#002060" strokeWidth="2" />
          <circle cx="34" cy="25" r="7" fill="#64748b" stroke="#002060" strokeWidth="2" />
          <rect x="10" y="33" width="26" height="4" fill="#334155" />
          <path d="M34 14V18M38 25H42" stroke="#002060" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "microwave":
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 text-slate-700" fill="none">
          <rect x="9" y="13" width="30" height="22" rx="2.5" fill="#f8fafc" stroke="#002060" strokeWidth="2" />
          <rect x="13" y="17" width="16" height="14" rx="1.5" fill="#1e293b" />
          <rect x="31" y="17" width="5" height="14" rx="1" fill="#e2e8f0" />
          <circle cx="33.5" cy="20" r="1.5" fill="#10b981" />
        </svg>
      );
    case "freezer":
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 text-slate-700" fill="none">
          <rect x="9" y="14" width="30" height="24" rx="2" fill="#f8fafc" stroke="#002060" strokeWidth="2" />
          <line x1="9" y1="19" x2="39" y2="19" stroke="#002060" strokeWidth="1.5" />
          <line x1="20" y1="16.5" x2="28" y2="16.5" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "homeTheatre":
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 text-slate-700" fill="none">
          <rect x="10" y="8" width="6" height="32" rx="1.5" fill="#1e293b" stroke="#002060" strokeWidth="1.5" />
          <rect x="32" y="8" width="6" height="32" rx="1.5" fill="#1e293b" stroke="#002060" strokeWidth="1.5" />
          <rect x="18" y="24" width="12" height="16" rx="2" fill="#334155" stroke="#002060" strokeWidth="1.5" />
          <circle cx="24" cy="32" r="3.5" fill="#002060" />
        </svg>
      );
    case "decoder":
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 text-slate-700" fill="none">
          <rect x="10" y="20" width="28" height="10" rx="2" fill="#1e293b" stroke="#002060" strokeWidth="2" />
          <rect x="14" y="23" width="8" height="4" rx="1" fill="#0284c7" opacity="0.6" />
          <circle cx="32" cy="25" r="1.5" fill="#10b981" />
        </svg>
      );
    case "waterDispenser":
    default:
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 text-slate-700" fill="none">
          <rect x="16" y="20" width="16" height="22" rx="2" fill="#f8fafc" stroke="#002060" strokeWidth="2" />
          <path d="M19 20V12C19 9 29 9 29 12V20H19Z" fill="#38bdf8" opacity="0.7" stroke="#0284c7" strokeWidth="1.5" />
          <circle cx="21" cy="27" r="1.5" fill="#ef4444" />
          <circle cx="27" cy="27" r="1.5" fill="#0284c7" />
        </svg>
      );
  }
}

function formatCurrency(value: number) {
  return `₦${Math.round(value).toLocaleString("en-NG")}`;
}

function formatHours(hours: number) {
  return Number.isFinite(hours) ? `${hours.toFixed(1)} hours` : "N/A";
}

const WATTS_PER_UNIT: Record<PowerUnit, number> = {
  W: 1,
  HP: 746,
  "BTU/h": 0.293071,
};

const AC_HP_WATTS: Record<AcType, [number, number][]> = {
  "Non-Inverter": [
    [1, 900],
    [1.5, 1200],
    [2, 1800],
    [2.5, 2400],
    [3, 2800],
    [5, 4500],
  ],
  Inverter: [
    [1, 600],
    [1.5, 800],
    [2, 1200],
    [2.5, 1600],
    [3, 1800],
    [5, 3200],
  ],
};

const WASHING_MACHINE_WATTS: Record<WashingMachineType, [number, number][]> = {
  "Top-Load": [
    [6, 400],
    [8, 500],
    [10, 550],
    [12, 600],
  ],
  "Front-Load": [
    [6, 1200],
    [8, 1500],
    [10, 1700],
    [12, 1800],
  ],
};

const TELEVISION_INCHES_WATTS: [number, number][] = [
  [32, 40],
  [43, 65],
  [55, 100],
  [65, 120],
  [75, 150],
];

function interpolate(points: [number, number][], value: number): number {
  let lower = points[0];
  let upper = points[1];

  if (value <= points[0][0]) {
    upper = points[1];
  } else if (value >= points[points.length - 1][0]) {
    lower = points[points.length - 2];
    upper = points[points.length - 1];
  } else {
    for (let index = 1; index < points.length; index += 1) {
      if (value <= points[index][0]) {
        lower = points[index - 1];
        upper = points[index];
        break;
      }
    }
  }

  const ratio = (value - lower[0]) / (upper[0] - lower[0]);
  return lower[1] + ratio * (upper[1] - lower[1]);
}

function getEstimatedWashingWatts(type: WashingMachineType, kg: number): number {
  return interpolate(WASHING_MACHINE_WATTS[type], kg);
}

function getPowerValueWatts(item: Appliance, value = item.powerValue): number {
  if (item.kind === "airConditioner") {
    if (item.powerUnit === "HP") {
      return interpolate(AC_HP_WATTS[item.acType ?? "Non-Inverter"], value);
    }
    if (item.powerUnit === "BTU/h") return value / 9;
  }
  if (item.kind === "washingMachine" && item.powerUnit === "KG") {
    return item.wattsOverridden
      ? item.watts
      : getEstimatedWashingWatts(item.washingMachineType ?? "Top-Load", value);
  }
  if (item.kind === "television" && item.powerUnit === "Inches") {
    return interpolate(TELEVISION_INCHES_WATTS, value);
  }
  if (item.powerUnit === "HP" || item.powerUnit === "BTU/h") {
    return powerToWatts(value, item.powerUnit);
  }
  return value;
}

// ---------------------------------------------------------------------------
// DAY / NIGHT SIZING CONSTANTS
// ---------------------------------------------------------------------------
// Diversity factor applied to energy (not to peak load). 1 = no reduction.
// Lower it (e.g. 0.8) if you want to assume appliances never all run together.
const DIVERSITY_FACTOR = 1;
// Max hours that can be entered for the day window and for the night window.
const MAX_HOURS_PER_PERIOD = 12;

const INVERTER_EFFICIENCY = 0.8;
const POWER_FACTOR = 0.8;
const INVERTER_SIZING_SAFETY_FACTOR = 1.25;

const BATTERY_ROUND_TRIP_EFFICIENCY = 0.85;
const BATTERY_DEPTH_OF_DISCHARGE = 0.9;

const PEAK_SUN_HOURS = 4.5;
const PV_PERFORMANCE_RATIO = 0.8;

// NOTE: battery sizes, panel wattages and inverter sizes are NOT constants here.
// They are read from shopProducts (see solarSizing.ts and the totals calculation below).

const MPPT_MIN_VOLTAGE = 120;
const MPPT_MAX_VOLTAGE = 450;
const MAX_PV_INPUT_CURRENT_AMPS = 18;

const EPSILON = 1e-9;

function getMaxPvInputWatts(inverterCapacityKva: number): number {
  if (inverterCapacityKva <= 4) return 5000;
  if (inverterCapacityKva <= 6) return 6500;
  if (inverterCapacityKva <= 8) return 8000;
  return 12000;
}

function getMaxBatteryChargingCurrentAmps(inverterCapacityKva: number): number {
  if (inverterCapacityKva <= 6) return 60;
  if (inverterCapacityKva <= 8) return 80;
  return 100;
}

type PackageOption = {
  product: SolarProduct;
  configuration: SolarConfiguration;
  price: number;
  inverterCapacityKva: number;
  maxPvInputWatts: number;
  maxBatteryChargingCurrentAmps: number;
  solarCapacityKw: number;
  batteryCapacityKwh: number;
  usableBatteryCapacityKwh: number;
  pvInputVoltageV: number;
  pvInputCurrentA: number;
  batteryChargingCurrentA: number;
  compatibilityFailures: string[];
  backupHours: number;
  inStock: boolean;
};

type Requirements = {
  inverterKva: number;
  batteryKwh: number;
  solarKw: number;
};

const BATTERY_TOLERANCE_RATIO = 0.9;

type PackageRecommendation = {
  label: string;
  option: PackageOption;
  fullyMeets: boolean;
  shortfalls: string[];
};

function formatUsableShortfall(usableKwh: number, requiredKwh: number): string {
  return `This package provides only ${formatKwh(usableKwh)} kWh usable vs ${requiredKwh.toFixed(1)} kWh needed`;
}

function getPackageOptions(batteryVoltage: number, peakNightLoadWatts: number): PackageOption[] {
  return shopProducts.flatMap((product) =>
    product.configurations.flatMap((configuration) => {
      if (typeof configuration.price !== "number") return [];

      const inverterCapacityKva = Number.parseFloat(product.powerSize) || 0;
      const systemVoltage = getSystemVoltage(inverterCapacityKva);
      const solarCapacityKw = Number.parseFloat(configuration.solar) || 0;
      const batteryDescription = configuration.storage || configuration.battery;
      const batteryCapacityKwh = getStorageNominalKwh(batteryDescription, systemVoltage);
      const usableBatteryCapacityKwh = getStorageUsableKwh(
        batteryDescription,
        batteryCapacityKwh
      );
      const maxPvInputWatts = getMaxPvInputWatts(inverterCapacityKva);
      const maxBatteryChargingCurrentAmps = getMaxBatteryChargingCurrentAmps(inverterCapacityKva);
      const pvInputWatts = solarCapacityKw * 1000;
      const pvInputVoltageV = Math.max(
        MPPT_MIN_VOLTAGE,
        pvInputWatts / MAX_PV_INPUT_CURRENT_AMPS
      );
      const pvInputCurrentA = pvInputWatts / pvInputVoltageV;
      const batteryChargingCurrentA = (pvInputWatts * PV_PERFORMANCE_RATIO) / batteryVoltage;

      const compatibilityFailures: string[] = [];
      if (pvInputWatts > maxPvInputWatts) {
        compatibilityFailures.push(`PV input exceeds the ${maxPvInputWatts} W inverter limit.`);
      }
      if (pvInputVoltageV < MPPT_MIN_VOLTAGE || pvInputVoltageV > MPPT_MAX_VOLTAGE) {
        compatibilityFailures.push(
          `PV operating voltage is outside the ${MPPT_MIN_VOLTAGE}-${MPPT_MAX_VOLTAGE} V default MPPT range.`
        );
      }
      if (pvInputCurrentA > MAX_PV_INPUT_CURRENT_AMPS) {
        compatibilityFailures.push(`PV input current exceeds the ${MAX_PV_INPUT_CURRENT_AMPS} A default limit.`);
      }
      if (batteryChargingCurrentA > maxBatteryChargingCurrentAmps) {
        compatibilityFailures.push(
          `PV battery charging current exceeds the ${maxBatteryChargingCurrentAmps} A inverter limit.`
        );
      }

      return [
        {
          product,
          configuration,
          price: configuration.price,
          inverterCapacityKva,
          maxPvInputWatts,
          maxBatteryChargingCurrentAmps,
          solarCapacityKw,
          batteryCapacityKwh,
          usableBatteryCapacityKwh,
          pvInputVoltageV,
          pvInputCurrentA,
          batteryChargingCurrentA,
          compatibilityFailures,
          backupHours:
            peakNightLoadWatts > 0
              ? usableBatteryCapacityKwh / (peakNightLoadWatts / 1000)
              : Number.POSITIVE_INFINITY,
          inStock: isInStock(product) && isInStock(configuration),
        },
      ];
    })
  );
}

function getShortfalls(option: PackageOption, requirements: Requirements): string[] {
  const shortfalls: string[] = [];
  if (option.inverterCapacityKva < requirements.inverterKva - EPSILON) {
    shortfalls.push(
      `Inverter (${option.inverterCapacityKva} kVA) is below the required ${requirements.inverterKva.toFixed(1)} kVA.`
    );
  }
  if (option.usableBatteryCapacityKwh < requirements.batteryKwh - EPSILON) {
    shortfalls.push(
      formatUsableShortfall(option.usableBatteryCapacityKwh, requirements.batteryKwh)
    );
  }
  if (option.solarCapacityKw < requirements.solarKw - EPSILON) {
    shortfalls.push(
      `Solar (${option.solarCapacityKw.toFixed(2)} kWp) is below the required ${requirements.solarKw.toFixed(2)} kWp.`
    );
  }
  return shortfalls;
}

function recommendPackages(
  options: PackageOption[],
  requirements: Requirements
): PackageRecommendation[] {
  const evaluated = options.map((option) => ({
    option,
    shortfalls: getShortfalls(option, requirements),
  }));

  const fullMatches = evaluated
    .filter((entry) => entry.shortfalls.length === 0 && entry.option.compatibilityFailures.length === 0)
    .sort((a, b) => a.option.price - b.option.price);

  const withinToleranceMatches = evaluated
    .filter(
      (entry) =>
        entry.option.compatibilityFailures.length === 0 &&
        entry.option.inverterCapacityKva >= requirements.inverterKva - EPSILON &&
        entry.option.solarCapacityKw >= requirements.solarKw - EPSILON &&
        entry.option.usableBatteryCapacityKwh < requirements.batteryKwh - EPSILON &&
        entry.option.usableBatteryCapacityKwh >=
          requirements.batteryKwh * BATTERY_TOLERANCE_RATIO - EPSILON
    )
    .sort(
      (a, b) =>
        b.option.usableBatteryCapacityKwh - a.option.usableBatteryCapacityKwh ||
        a.option.price - b.option.price
    );

  // No catalog package strictly satisfies every requirement: show the closest match, flagged.
  if (fullMatches.length === 0) {
    if (withinToleranceMatches.length > 0) {
      const toleranceMatch = withinToleranceMatches[0];
      return [
        {
          label: "Closest match",
          option: toleranceMatch.option,
          fullyMeets: false,
          shortfalls: toleranceMatch.shortfalls,
        },
      ];
    }

    const closest = evaluated
      .filter((entry) => entry.option.inverterCapacityKva >= requirements.inverterKva - EPSILON)
      .sort(
        (a, b) =>
          a.shortfalls.length - b.shortfalls.length ||
          Math.max(0, requirements.batteryKwh - a.option.usableBatteryCapacityKwh) -
            Math.max(0, requirements.batteryKwh - b.option.usableBatteryCapacityKwh) ||
          a.option.compatibilityFailures.length - b.option.compatibilityFailures.length ||
          a.option.price - b.option.price
      )[0];
    return closest
      ? [
          {
            label: "Closest match",
            option: closest.option,
            fullyMeets: false,
            shortfalls: [...closest.shortfalls, ...closest.option.compatibilityFailures],
          },
        ]
      : [];
  }

  const best = fullMatches[0];
  const closestTolerance = withinToleranceMatches.find(
    (entry) => entry.option.price < best.option.price
  );
  const otherProducts = [...new Set(fullMatches.map((entry) => entry.option.product.slug))]
    .filter((slug) => slug !== best.option.product.slug)
    .map((slug) => fullMatches.find((entry) => entry.option.product.slug === slug))
    .filter((entry): entry is (typeof fullMatches)[number] => entry !== undefined)
    .slice(0, closestTolerance ? 1 : 2);

  return [
    { label: "Best-value package", option: best.option, fullyMeets: true, shortfalls: [] },
    ...otherProducts.map((entry) => ({
      label:
        entry.option.inverterCapacityKva > best.option.inverterCapacityKva ||
        entry.option.usableBatteryCapacityKwh > best.option.usableBatteryCapacityKwh
          ? "Higher-capacity upgrade"
          : "Alternative match",
      option: entry.option,
      fullyMeets: true,
      shortfalls: [] as string[],
    })),
    ...(closestTolerance
      ? [
          {
            label: "Closest match",
            option: closestTolerance.option,
            fullyMeets: false,
            shortfalls: closestTolerance.shortfalls,
          },
        ]
      : []),
  ];
}

function getPartialBackupPackages(
  options: PackageOption[],
  requirements: Requirements,
  excludedSlugs: Set<string>
): PackageRecommendation[] {
  const candidates = options
    .filter(
      (option) =>
        !excludedSlugs.has(option.product.slug) &&
        option.compatibilityFailures.length === 0 &&
        option.inverterCapacityKva >= requirements.inverterKva - EPSILON &&
        option.solarCapacityKw >= requirements.solarKw - EPSILON &&
        option.usableBatteryCapacityKwh < requirements.batteryKwh - EPSILON
    )
    .sort((a, b) => a.price - b.price);

  const uniqueBySlug = [...new Set(candidates.map((option) => option.product.slug))]
    .map((slug) => candidates.find((option) => option.product.slug === slug))
    .filter((option): option is PackageOption => option !== undefined);

  return uniqueBySlug.map((option) => ({
    label: "PARTIAL BACKUP - Undersized Battery",
    option,
    fullyMeets: false,
    shortfalls: [formatUsableShortfall(option.usableBatteryCapacityKwh, requirements.batteryKwh)],
  }));
}

function powerToWatts(value: number, unit: PowerUnit): number {
  return value * WATTS_PER_UNIT[unit];
}

function wattsToPower(watts: number, unit: PowerUnit): number {
  const value = watts / WATTS_PER_UNIT[unit];
  return Number(value.toFixed(unit === "BTU/h" ? 0 : 2));
}

function findPreset(name: string): Preset | undefined {
  return APPLIANCE_PRESETS.find((preset) => preset.name.toLowerCase() === name.toLowerCase());
}

function getApplianceKind(name: string): ApplianceKind | undefined {
  switch (name.toLowerCase()) {
    case "air conditioner":
      return "airConditioner";
    case "washing machine":
      return "washingMachine";
    case "television":
      return "television";
    case "printer":
      return "printer";
    default:
      return undefined;
  }
}

const MULTI_ROW_APPLIANCE_KINDS: ReadonlySet<MultiRowApplianceKind> = new Set([
  "airConditioner",
  "washingMachine",
  "printer",
]);

function isMultiRowAppliance(kind?: ApplianceKind): kind is MultiRowApplianceKind {
  return kind !== undefined && MULTI_ROW_APPLIANCE_KINDS.has(kind as MultiRowApplianceKind);
}

function clampHours(value: number): number {
  return Math.max(0, Math.min(MAX_HOURS_PER_PERIOD, value));
}

function handleIntegerKeyDown(event: KeyboardEvent<HTMLInputElement>) {
  if ([".", ",", "e", "E", "+", "-"].includes(event.key)) event.preventDefault();
}

function handleIntegerPaste(
  event: ClipboardEvent<HTMLInputElement>,
  onChange: (value: string) => void
) {
  event.preventDefault();
  const input = event.currentTarget;
  const start = input.selectionStart ?? input.value.length;
  const end = input.selectionEnd ?? input.value.length;
  const pasted = event.clipboardData.getData("text").replace(/\D/g, "");
  onChange(`${input.value.slice(0, start)}${pasted}${input.value.slice(end)}`);
}

function clampInteger(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

// Hours that actually count, based on the chosen usage.
function getEffectiveHours(item: Appliance): { day: number; night: number } {
  return {
    day: item.usage === "night" ? 0 : item.dayHours,
    night: item.usage === "day" ? 0 : item.nightHours,
  };
}

// Smart defaults when the customer changes Day / Night / Both.
function applyUsage(item: Appliance, usage: Usage): Appliance {
  const preset = findPreset(item.name);
  const presetTotal = preset ? preset.dayHours + preset.nightHours : 0;
  const currentTotal = item.dayHours + item.nightHours;
  const totalHours = currentTotal > 0 ? currentTotal : presetTotal > 0 ? presetTotal : 4;

  if (usage === "day") {
    return { ...item, usage, dayHours: clampHours(Math.round(totalHours)), nightHours: 0 };
  }
  if (usage === "night") {
    return { ...item, usage, dayHours: 0, nightHours: clampHours(Math.round(totalHours)) };
  }

  // Both
  if (item.dayHours > 0 && item.nightHours > 0) return { ...item, usage };
  if (preset && preset.dayHours > 0 && preset.nightHours > 0) {
    return { ...item, usage, dayHours: preset.dayHours, nightHours: preset.nightHours };
  }
  const half = clampHours(Math.max(1, Math.round(totalHours / 2)));
  return { ...item, usage, dayHours: half, nightHours: half };
}

function PackageRecommendationCard({
  recommendation,
  isFeatured,
  badgeTone,
  peakNightLoadWatts,
}: {
  recommendation: PackageRecommendation;
  isFeatured: boolean;
  badgeTone: "featured" | "default" | "warning";
  peakNightLoadWatts: number;
}) {
  const { label, option, fullyMeets, shortfalls } = recommendation;
  const badgeClass =
    badgeTone === "featured"
      ? "bg-[#FFB800] text-[#0A1A2F]"
      : badgeTone === "warning"
        ? "bg-[#FFF6DF] text-[#815000]"
        : "bg-[#EEF0F3] text-[#64748B]";

  const packageSpecifications = (
    <div
      className={`mt-4 grid grid-cols-2 gap-3 rounded-[16px] p-4 text-xs sm:grid-cols-4 ${
        isFeatured ? "bg-white/10" : "bg-[#F7F8FA]"
      }`}
    >
      <div>
        <span
          className={`block font-montserrat text-[10px] font-bold uppercase tracking-wider ${
            isFeatured ? "text-white/60" : "text-[#64748B]"
          }`}
        >
          Inverter
        </span>
        <span
          className={`mt-1 block font-poppins font-semibold ${
            isFeatured ? "text-white" : "text-[#0A1A2F]"
          }`}
        >
          {option.product.powerSize.replace("KW", "kVA")}
        </span>
      </div>
      <div>
        <span
          className={`block font-montserrat text-[10px] font-bold uppercase tracking-wider ${
            isFeatured ? "text-white/60" : "text-[#64748B]"
          }`}
        >
          Battery
        </span>
        <span
          className={`mt-1 block font-poppins font-semibold ${
            isFeatured ? "text-white" : "text-[#0A1A2F]"
          }`}
        >
          {option.configuration.battery}
        </span>
        <span
          className={`mt-0.5 block font-poppins text-[11px] ${
            isFeatured ? "text-white/75" : "text-[#64748B]"
          }`}
        >
          {formatKwh(option.batteryCapacityKwh)} kWh nominal ·{" "}
          {formatKwh(option.usableBatteryCapacityKwh)} kWh usable
        </span>
      </div>
      <div>
        <span
          className={`block font-montserrat text-[10px] font-bold uppercase tracking-wider ${
            isFeatured ? "text-white/60" : "text-[#64748B]"
          }`}
        >
          PV array
        </span>
        <span
          className={`mt-1 block font-poppins font-semibold ${
            isFeatured ? "text-white" : "text-[#0A1A2F]"
          }`}
        >
          {option.configuration.panels
            ? `${option.configuration.panels} ${option.configuration.panelBrand ?? ""}`.trim()
            : option.configuration.solar}
        </span>
      </div>
      <div>
        <span
          className={`block font-montserrat text-[10px] font-bold uppercase tracking-wider ${
            isFeatured ? "text-white/60" : "text-[#64748B]"
          }`}
        >
          Price
        </span>
        <span
          className={`mt-1 block font-montserrat text-base font-extrabold ${
            isFeatured ? "text-[#FFB800]" : "text-[#0A1A2F]"
          }`}
        >
          {formatCurrency(option.price)}
        </span>
      </div>
    </div>
  );

  return (
    <article
      className={`relative overflow-hidden rounded-[20px] p-4 shadow-[0_14px_38px_rgba(10,26,47,0.1)] sm:p-5 ${
        isFeatured ? "bg-[#0A1A2F] text-white" : "bg-white text-[#0A1A2F]"
      }`}
    >
      {isFeatured && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-10 top-4 h-32 w-32 rounded-full bg-[#FFB800]/25 blur-3xl"
        />
      )}
      <div className="relative">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <span
              className={`inline-flex rounded-full px-3 py-1 font-montserrat text-[10px] font-extrabold uppercase tracking-[0.16em] ${badgeClass}`}
            >
              {label}
            </span>
            <h4
              className={`mt-2 font-montserrat text-base font-extrabold sm:text-lg ${
                isFeatured ? "text-white" : "text-[#0A1A2F]"
              }`}
            >
              {option.product.name}
            </h4>
            <p
              className={`mt-1 font-poppins text-xs ${
                isFeatured ? "text-white/70" : "text-[#64748B]"
              }`}
            >
              {option.product.tagline}
            </p>
          </div>
        </div>
        {isFeatured ? (
          packageSpecifications
        ) : (
          <details className="group mt-4">
            <summary className="flex w-fit cursor-pointer list-none items-center gap-2 rounded-full bg-[#F7F8FA] px-4 py-2 font-montserrat text-xs font-bold text-[#0A1A2F] marker:hidden">
              Compare
              <Plus className="h-4 w-4 transition-transform group-open:rotate-45" aria-hidden="true" />
            </summary>
            {packageSpecifications}
          </details>
        )}
        <p
          className={`mt-3 font-poppins text-[11px] ${
            isFeatured ? "text-white/70" : "text-[#64748B]"
          }`}
        >
          Nominal: {formatKwh(option.batteryCapacityKwh)} kWh · Usable:{" "}
          {formatKwh(option.usableBatteryCapacityKwh)} kWh · Backup at peak night load:{" "}
          {peakNightLoadWatts > 0 ? formatHours(option.backupHours) : "N/A"}
        </p>
        {!fullyMeets && shortfalls.length > 0 && (
          <ul className="mt-3 list-disc space-y-1 rounded-[16px] bg-[#FFF6DF] px-4 py-3 pl-7 font-poppins text-[11px] font-semibold text-[#815000]">
            {shortfalls.map((shortfall) => (
              <li key={shortfall}>{shortfall}</li>
            ))}
          </ul>
        )}
        <Link
          to={`/shop/${option.product.slug}`}
          state={{ configurationId: option.configuration.id }}
          className={`mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-montserrat text-xs font-bold transition-colors ${
            isFeatured
              ? "bg-[#FFB800] text-[#0A1A2F] hover:bg-[#FFD15C]"
              : "bg-[#0A1A2F] text-white hover:bg-[#17395F]"
          }`}
        >
          See What&apos;s Inside
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export function SolarCalculator() {
  const { addToCart } = useCart();
  const [initialState] = useState(loadCalculatorState);

  const [appliances, setAppliances] = useState<Appliance[]>(initialState.appliances);

  const [hasCalculated, setHasCalculated] = useState<boolean>(initialState.hasCalculated);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);
  const [recommendationError, setRecommendationError] = useState<string | null>(null);
  const [customerApplication, setCustomerApplication] = useState<"Residential" | "Commercial">("Residential");
  const [installationLocation, setInstallationLocation] = useState<string>("Lagos");
  const [customerBudget, setCustomerBudget] = useState<number | "">(initialState.customerBudget);
  const [customerBudgetDraft, setCustomerBudgetDraft] = useState<string | null>(initialState.customerBudgetDraft);
  const [cartSuccess, setCartSuccess] = useState<boolean>(false);

  // Custom appliance inline modal
  const [showAddCustom, setShowAddCustom] = useState<boolean>(false);
  const [customName, setCustomName] = useState<string>("");
  const [customWatts, setCustomWatts] = useState<number>(150);
  const [customPowerDraft, setCustomPowerDraft] = useState<string | null>(null);
  const customPowerUnit: PowerUnit = "W";
  const [customUsage, setCustomUsage] = useState<Usage>("both");
  const [customDayHours, setCustomDayHours] = useState<number>(3);
  const [customNightHours, setCustomNightHours] = useState<number>(3);
  const [customDayHoursDraft, setCustomDayHoursDraft] = useState<string | null>(null);
  const [customNightHoursDraft, setCustomNightHoursDraft] = useState<string | null>(null);
  const [numericDrafts, setNumericDrafts] = useState<Record<string, string>>(initialState.numericDrafts);

  const step3Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (appliances.length === 0 && !hasCalculated) {
      sessionStorage.removeItem(CALCULATOR_STORAGE_KEY);
      return;
    }

    sessionStorage.setItem(
      CALCULATOR_STORAGE_KEY,
      JSON.stringify({
        appliances,
        hasCalculated,
        numericDrafts,
        customerBudget,
        customerBudgetDraft,
      } satisfies PersistedCalculatorState)
    );
  }, [appliances, hasCalculated, numericDrafts, customerBudget, customerBudgetDraft]);

  // -------------------------------------------------------------------------
  // Calculations (day / night split). Requirements first, then loop the catalogue.
  // -------------------------------------------------------------------------
  const totals = useMemo(() => {
    let peakLoadWatts = 0;
    let peakNightLoadWatts = 0;
    let dayWattHours = 0;
    let nightWattHours = 0;

    appliances.forEach((item) => {
      const quantityDraft = numericDrafts[`${item.id}:quantity`];
      const wattsDraft = numericDrafts[`${item.id}:watts`];
      const wattsOverrideDraft = numericDrafts[`${item.id}:wattsOverride`];
      const dayHoursDraft = numericDrafts[`${item.id}:dayHours`];
      const nightHoursDraft = numericDrafts[`${item.id}:nightHours`];
      const powerValue =
        wattsDraft === undefined
          ? item.powerValue
          : Number.parseFloat(wattsDraft || "0");
      const hasWattOverride = item.kind === "washingMachine" && item.powerUnit === "KG";
      const conversionItem = {
        ...item,
        powerValue,
        wattsOverridden: wattsDraft === undefined ? item.wattsOverridden : false,
      };
      const calculationItem = {
        ...conversionItem,
        quantity:
          quantityDraft === undefined
            ? item.quantity
            : Number.parseInt(quantityDraft || "0", 10),
        watts: hasWattOverride
          ? wattsOverrideDraft === undefined
            ? getPowerValueWatts(conversionItem, powerValue)
            : Number.parseFloat(wattsOverrideDraft || "0")
          : getPowerValueWatts(conversionItem, powerValue),
        dayHours:
          dayHoursDraft === undefined
            ? item.dayHours
            : Number.parseInt(dayHoursDraft || "0", 10),
        nightHours:
          nightHoursDraft === undefined
            ? item.nightHours
            : Number.parseInt(nightHoursDraft || "0", 10),
      };
      const { day, night } = getEffectiveHours(calculationItem);
      const load = calculationItem.quantity * calculationItem.watts;
      peakLoadWatts += load;
      if (night > 0) peakNightLoadWatts += load;
      dayWattHours += load * day * DIVERSITY_FACTOR;
      nightWattHours += load * night * DIVERSITY_FACTOR;
    });

    const dayEnergyKwh = dayWattHours / 1000;
    const nightEnergyKwh = nightWattHours / 1000;
    const totalEnergyKwh = dayEnergyKwh + nightEnergyKwh;

    // 1. Requirements (formulas only, no catalogue values)
    const requiredInverterKva =
      (peakLoadWatts * INVERTER_SIZING_SAFETY_FACTOR) /
      (1000 * INVERTER_EFFICIENCY * POWER_FACTOR);
    const requiredBatteryKwh =
      nightEnergyKwh / (BATTERY_ROUND_TRIP_EFFICIENCY * BATTERY_DEPTH_OF_DISCHARGE);
    const requiredSolarKw = totalEnergyKwh / PEAK_SUN_HOURS / PV_PERFORMANCE_RATIO;
    const requirements: Requirements = {
      inverterKva: requiredInverterKva,
      batteryKwh: requiredBatteryKwh,
      solarKw: requiredSolarKw,
    };

    // 2. Catalogue (loop through shopProducts, in-stock only)
    const batteryVoltage = calculatorConfig.batteryVoltage || 48;
    const packageOptions = getPackageOptions(batteryVoltage, peakNightLoadWatts);
    const inStockOptions = packageOptions.filter((option) => option.inStock);

    // Inverter: first catalogue size >= required, sorted ascending
    const inverterSizes = [...new Set(inStockOptions.map((o) => o.inverterCapacityKva))].sort(
      (a, b) => a - b
    );
    const recommendedInverterCapacityKva =
      inverterSizes.find((size) => size >= requiredInverterKva - EPSILON) ?? null;
    const largestInverterKva = inverterSizes[inverterSizes.length - 1] ?? 0;
    const needsParallelInverters = peakLoadWatts > 0 && recommendedInverterCapacityKva === null;

    // Battery: Option A (single) / Option B (multiple), only sizes we sell
    const batteryPlan = planBattery(requiredBatteryKwh, getSoldBatteryConfigs(shopProducts));
    const maxCatalogBatteryKwh = Math.max(0, ...inStockOptions.map((o) => o.batteryCapacityKwh));
    const maxCatalogUsableBatteryKwh = Math.max(
      0,
      ...inStockOptions.map((o) => o.usableBatteryCapacityKwh)
    );
    const requiresCustomBattery = requiredBatteryKwh > maxCatalogUsableBatteryKwh + EPSILON;

    // Solar: Qty = CEIL(required kWp x 1000 / panel W) for each catalogue wattage
    const panelPlan = planSolarPanels(requiredSolarKw, getCatalogPanelWattages(shopProducts));
    const panelCount = panelPlan?.qty ?? 0;
    const panelWatts = panelPlan?.watts ?? 0;
    const recommendedSolarKwp = panelPlan?.totalKwp ?? 0;

    // 3. Packages
    const recommendations = requiresCustomBattery
      ? []
      : recommendPackages(inStockOptions, requirements);
    const recommendedSlugs = new Set(
      recommendations.map((entry) => entry.option.product.slug)
    );
    const partialBackupPackages = getPartialBackupPackages(
      inStockOptions,
      requirements,
      recommendedSlugs
    );
    const recommendedPackage = recommendations[0]?.fullyMeets ? recommendations[0].option : undefined;
    const completeSystemCost = recommendedPackage?.configuration.price ?? 0;
    const priceSplit = recommendedPackage
      ? getPriceSplit(recommendedPackage.product, recommendedPackage.price)
      : null;

    // Backup time: from the recommended package, else from the planned battery
    const plannedBattery = batteryPlan.recommended;
    const backupHours = recommendedPackage
      ? recommendedPackage.backupHours
      : peakNightLoadWatts > 0 && plannedBattery
        ? (plannedBattery.totalKwh * LITHIUM_DEPTH_OF_DISCHARGE) /
          (peakNightLoadWatts / 1000)
        : Number.POSITIVE_INFINITY;

    // View Alternative: cheapest in-stock package that still meets every requirement but gives more backup
    const alternativePackage = recommendedPackage
      ? inStockOptions
          .filter(
            (option) =>
              option.compatibilityFailures.length === 0 &&
              getShortfalls(option, requirements).length === 0 &&
              option.usableBatteryCapacityKwh >
                recommendedPackage.usableBatteryCapacityKwh + EPSILON
          )
          .sort((a, b) => a.price - b.price)[0]
      : undefined;

    // Out of stock: a package that would have been picked first, but is skipped
    const skippedOutOfStock = packageOptions
      .filter(
        (option) =>
          !option.inStock &&
          option.compatibilityFailures.length === 0 &&
          getShortfalls(option, requirements).length === 0 &&
          (!recommendedPackage || option.price <= recommendedPackage.price)
      )
      .sort((a, b) => a.price - b.price)[0];

    const calculationBudget =
      customerBudgetDraft === null
        ? customerBudget
        : customerBudgetDraft === ""
          ? ""
          : Number.parseInt(customerBudgetDraft, 10);
    const budgetAlternative =
      calculationBudget !== "" &&
      calculationBudget > 0 &&
      recommendedPackage &&
      calculationBudget < completeSystemCost
        ? inStockOptions
            .filter(
              (option) =>
                option.inverterCapacityKva >= requiredInverterKva - EPSILON &&
                option.price <= calculationBudget &&
                option.price < completeSystemCost &&
                option.compatibilityFailures.length === 0
            )
            .sort((a, b) => a.price - b.price)[0]
        : undefined;
    const budgetAlternativeShortfalls = budgetAlternative
      ? getShortfalls(budgetAlternative, requirements)
      : [];

    return {
      peakLoadWatts,
      peakNightLoadWatts,
      dayEnergyKwh,
      nightEnergyKwh,
      totalEnergyKwh,
      requiredInverterKva,
      recommendedInverterCapacityKva,
      largestInverterKva,
      needsParallelInverters,
      requiredBatteryKwh,
      batteryPlan,
      maxCatalogBatteryKwh,
      backupHours,
      requiresCustomBattery,
      requiredSolarKw,
      panelCount,
      panelWatts,
      recommendedSolarKwp,
      recommendations,
      partialBackupPackages,
      recommendedPackage,
      completeSystemCost,
      priceSplit,
      alternativePackage,
      skippedOutOfStock,
      budgetAlternative,
      budgetAlternativeShortfalls,
    };
  }, [appliances, customerBudget, customerBudgetDraft, numericDrafts]);

  function createPresetAppliance(preset: Preset, presetKind?: ApplianceKind): Appliance {
    return {
      id: `appliance-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      name: preset.name,
      quantity: 1,
      watts: preset.watts,
      powerValue: preset.watts,
      powerUnit: "W",
      ...(presetKind ? { kind: presetKind } : {}),
      ...(preset.name === "Air Conditioner" ? { acType: "Non-Inverter" as const } : {}),
      ...(preset.name === "Washing Machine"
        ? { washingMachineType: "Top-Load" as const }
        : {}),
      ...(preset.name === "Printer" ? { printerType: "Inkjet" as const } : {}),
      usage: preset.usage,
      dayHours: preset.dayHours,
      nightHours: preset.nightHours,
      iconKey: preset.iconKey,
    };
  }

  // Click Step 1 card to add preset (or increment Qty on all existing rows for that appliance)
  function handleAddPreset(preset: Preset) {
    setHasCalculated(false);
    setRecommendationError(null);
    const presetKind = getApplianceKind(preset.name);
    setAppliances((prev) => {
      const isMatchingItem = (item: Appliance) =>
        presetKind
          ? item.kind === presetKind
          : item.name.toLowerCase() === preset.name.toLowerCase();
      if (prev.some(isMatchingItem)) {
        return prev.map((item) =>
          isMatchingItem(item)
            ? { ...item, quantity: Math.min(100, item.quantity + 1) }
            : item
        );
      }
      return [...prev, createPresetAppliance(preset, presetKind)];
    });
  }

  // Click bottom-right "+" icon on AC / WM / Printer box in Step 1 to create 1 new independent row
  function handleAddNewMultiRowPreset(preset: Preset) {
    setHasCalculated(false);
    setRecommendationError(null);
    const presetKind = getApplianceKind(preset.name);
    if (!isMultiRowAppliance(presetKind)) return;
    setAppliances((prev) => [...prev, createPresetAppliance(preset, presetKind)]);
  }

  // Click red badge to reduce
  function handleReducePreset(presetName: string) {
    setHasCalculated(false);
    setRecommendationError(null);
    setAppliances((prev) => {
      const presetKind = getApplianceKind(presetName);
      const matching = prev.filter((item) =>
        presetKind
          ? item.kind === presetKind
          : item.name.toLowerCase() === presetName.toLowerCase()
      );
      const existing = matching[matching.length - 1];
      if (!existing) return prev;
      if (existing.quantity <= 1) {
        return prev.filter((item) => item.id !== existing.id);
      }
      return prev.map((item) =>
        item.id === existing.id ? { ...item, quantity: item.quantity - 1 } : item
      );
    });
  }

  // Get active quantity for badge display
  function getQuantity(presetName: string): number {
    const presetKind = getApplianceKind(presetName);
    return appliances
      .filter((item) =>
        presetKind
          ? item.kind === presetKind
          : item.name.toLowerCase() === presetName.toLowerCase()
      )
      .reduce((total, item) => total + item.quantity, 0);
  }

  // Clear all
  function handleClearAll() {
    sessionStorage.removeItem(CALCULATOR_STORAGE_KEY);
    setHasCalculated(false);
    setRecommendationError(null);
    setAppliances([]);
  }

  // Add custom appliance
  function handleAddCustomAppliance(e: FormEvent) {
    e.preventDefault();
    if (!customName.trim()) return;

    setHasCalculated(false);
    setAppliances((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        name: customName.trim(),
        quantity: 1,
        watts: customPowerDraft === null
          ? customWatts
          : powerToWatts(
              clampNumber(Number.parseFloat(customPowerDraft || "0"), 0, 100000),
              customPowerUnit
            ),
        powerValue: customPowerDraft === null
          ? wattsToPower(customWatts, customPowerUnit)
          : Number.parseFloat(customPowerDraft || "0"),
        powerUnit: customPowerUnit,
        usage: customUsage,
        dayHours:
          customUsage === "night"
            ? 0
            : clampHours(
                customDayHoursDraft === null
                  ? customDayHours
                  : Number.parseInt(customDayHoursDraft || "0", 10)
              ),
        nightHours:
          customUsage === "day"
            ? 0
            : clampHours(
                customNightHoursDraft === null
                  ? customNightHours
                  : Number.parseInt(customNightHoursDraft || "0", 10)
              ),
        iconKey: "bulb",
      },
    ]);

    setCustomName("");
    setShowAddCustom(false);
  }

  // Duplicate single row in Step 2 (AC, Washing Machine, Printer only)
  function handleDuplicateAppliance(id: string) {
    setHasCalculated(false);
    setRecommendationError(null);
    setAppliances((prev) => {
      const sourceIndex = prev.findIndex((item) => item.id === id);
      if (sourceIndex === -1) return prev;
      const source = prev[sourceIndex];
      if (!isMultiRowAppliance(source.kind)) return prev;
      const duplicate: Appliance = {
        ...source,
        id: `appliance-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        quantity: 1,
      };
      const next = [...prev];
      next.splice(sourceIndex + 1, 0, duplicate);
      return next;
    });
  }

  // Remove single row in Step 2
  function handleRemoveAppliance(id: string) {
    setHasCalculated(false);
    setAppliances((prev) => prev.filter((item) => item.id !== id));
    setNumericDrafts((prev) =>
      Object.fromEntries(Object.entries(prev).filter(([key]) => !key.startsWith(`${id}:`)))
    );
  }

  // Update row in Step 2
  function handleUpdateRow(
    id: string,
    field: "name" | "quantity" | "dayHours" | "nightHours",
    value: string | number
  ) {
    setHasCalculated(false);
    setAppliances((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (field === "dayHours" || field === "nightHours") {
          return { ...item, [field]: clampHours(Number(value)) };
        }
        return { ...item, [field]: value };
      })
    );
  }

  function handleNumericRowChange(
    id: string,
    field: "quantity" | "dayHours" | "nightHours",
    rawValue: string
  ) {
    const value = rawValue.replace(/\D/g, "");
    setHasCalculated(false);
    setNumericDrafts((prev) => ({ ...prev, [`${id}:${field}`]: value }));
  }

  function handlePowerValueChange(id: string, rawValue: string) {
    setHasCalculated(false);
    setNumericDrafts((prev) => ({ ...prev, [`${id}:watts`]: rawValue }));
  }

  function handleWashingWattsOverrideChange(id: string, rawValue: string) {
    setHasCalculated(false);
    setNumericDrafts((prev) => ({ ...prev, [`${id}:wattsOverride`]: rawValue }));
  }

  function commitPowerValue(id: string, fallback: number) {
    const key = `${id}:watts`;
    const rawValue = numericDrafts[key];
    if (rawValue === undefined) return;
    const value = rawValue === "" ? 0 : Number.parseFloat(rawValue);
    const safeValue = clampNumber(Number.isFinite(value) ? value : fallback, 0, 100000);
    setNumericDrafts((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setAppliances((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = {
          ...item,
          powerValue: safeValue,
          ...(item.kind === "washingMachine" && item.powerUnit === "KG"
            ? { wattsOverridden: false }
            : {}),
        };
        return { ...updated, watts: getPowerValueWatts(updated) };
      })
    );
  }

  function commitWashingWattsOverride(id: string, fallback: number) {
    const key = `${id}:wattsOverride`;
    const rawValue = numericDrafts[key];
    if (rawValue === undefined) return;
    const value = rawValue === "" ? 0 : Number.parseFloat(rawValue);
    const watts = clampNumber(Number.isFinite(value) ? value : fallback, 0, 100000);
    setNumericDrafts((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setAppliances((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, watts, wattsOverridden: true } : item
      )
    );
  }

  function commitNumericRow(
    id: string,
    field: "quantity" | "dayHours" | "nightHours",
    min: number,
    max: number,
    fallback: number
  ) {
    const key = `${id}:${field}`;
    if (numericDrafts[key] === "") {
      handleUpdateRow(id, field, 0);
      return;
    }
    setNumericDrafts((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    const value = Number.parseInt(numericDrafts[key] ?? String(fallback), 10);
    handleUpdateRow(id, field, clampInteger(Number.isNaN(value) ? fallback : value, min, max));
  }

  function handleCustomPowerChange(rawValue: string) {
    setCustomPowerDraft(rawValue);
  }

  function commitCustomPower() {
    const rawValue =
      customPowerDraft ?? String(wattsToPower(customWatts, customPowerUnit));
    const value = Number.parseFloat(rawValue || "0");
    setCustomWatts(
      powerToWatts(clampNumber(Number.isNaN(value) ? 0 : value, 0, 100000), customPowerUnit)
    );
    if (rawValue !== "") setCustomPowerDraft(null);
  }

  function handleCustomHoursChange(period: "day" | "night", rawValue: string) {
    const value = rawValue.replace(/\D/g, "");
    if (period === "day") {
      setCustomDayHoursDraft(value);
    } else {
      setCustomNightHoursDraft(value);
    }
  }

  function commitCustomHours(period: "day" | "night") {
    const draft = period === "day" ? customDayHoursDraft : customNightHoursDraft;
    const fallback = period === "day" ? customDayHours : customNightHours;
    const value = Number.parseInt(draft ?? String(fallback), 10);
    const hours = clampInteger(Number.isNaN(value) ? fallback : value, 0, MAX_HOURS_PER_PERIOD);
    if (period === "day") {
      setCustomDayHours(hours);
      if (draft !== "") setCustomDayHoursDraft(null);
    } else {
      setCustomNightHours(hours);
      if (draft !== "") setCustomNightHoursDraft(null);
    }
  }

  function handleCustomerBudgetChange(rawValue: string) {
    setHasCalculated(false);
    setCustomerBudgetDraft(rawValue.replace(/\D/g, ""));
  }

  function commitCustomerBudget() {
    if (customerBudgetDraft === null) return;
    setCustomerBudget(
      customerBudgetDraft === "" ? "" : Number.parseInt(customerBudgetDraft, 10)
    );
    if (customerBudgetDraft !== "") setCustomerBudgetDraft(null);
  }

  function handleUpdateApplianceUnit(id: string, powerUnit: ApplianceUnit) {
    setHasCalculated(false);
    setNumericDrafts((prev) => {
      const next = { ...prev };
      delete next[`${id}:watts`];
      delete next[`${id}:wattsOverride`];
      return next;
    });
    setAppliances((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const currentWatts = getPowerValueWatts(item);
        let powerValue = currentWatts;
        if (item.kind === "airConditioner" && powerUnit === "HP") powerValue = 1;
        if (item.kind === "airConditioner" && powerUnit === "BTU/h") powerValue = 9000;
        if (item.kind === "washingMachine" && powerUnit === "KG") powerValue = 8;
        if (item.kind === "television" && powerUnit === "Inches") powerValue = 65;
        const updated = {
          ...item,
          powerUnit,
          powerValue,
          wattsOverridden: false,
        };
        return { ...updated, watts: getPowerValueWatts(updated) };
      })
    );
  }

  function handleUpdateAcType(id: string, acType: AcType) {
    setHasCalculated(false);
    setAppliances((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, acType };
        return { ...updated, watts: getPowerValueWatts(updated) };
      })
    );
  }

  function handleUpdateWashingMachineType(id: string, washingMachineType: WashingMachineType) {
    setHasCalculated(false);
    setAppliances((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, washingMachineType };
        return {
          ...updated,
          watts: getPowerValueWatts(updated),
        };
      })
    );
  }

  function handleUpdatePrinterType(id: string, printerType: PrinterType) {
    const watts = printerType === "Laser" ? 500 : 60;
    setHasCalculated(false);
    setAppliances((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, printerType, watts, powerValue: watts } : item
      )
    );
  }

  function handleUpdateUsage(id: string, usage: Usage) {
    setHasCalculated(false);
    setNumericDrafts((prev) => {
      const next = { ...prev };
      delete next[`${id}:dayHours`];
      delete next[`${id}:nightHours`];
      return next;
    });
    setAppliances((prev) => prev.map((item) => (item.id === id ? applyUsage(item, usage) : item)));
  }

  // Calculate & scroll to Step 3
  function handleCalculate() {
    if (isCalculating) return;

    setIsCalculating(true);
    setRecommendationError(null);
    window.setTimeout(() => {
      if (appliances.length === 0) {
        setRecommendationError("Please select at least 1 appliance");
        setIsCalculating(false);
        return;
      }

      setHasCalculated(true);
      setIsCalculating(false);
      window.setTimeout(() => {
        step3Ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }, 350);
  }

  function handleClearRecommendation() {
    setHasCalculated(false);
  }

  // Add to cart
  function handleAddToCart() {
    const recommendation = totals.recommendedPackage;
    if (!recommendation) return;

    addToCart({
      id: `${recommendation.product.slug}:${recommendation.configuration.id}`,
      productName: recommendation.product.name,
      configurationName: recommendation.configuration.solar,
      price: recommendation.configuration.price,
    });

    setCartSuccess(true);
    setTimeout(() => setCartSuccess(false), 3500);
  }

const inverterText =
    totals.recommendedInverterCapacityKva !== null
      ? `1 x ${totals.recommendedInverterCapacityKva} kVA`
      : totals.needsParallelInverters
        ? `Custom Setup - Contact Us`
        : "No inverter needed";

  const batteryText = totals.batteryPlan.recommended
    ? describeBatteryChoice(totals.batteryPlan.recommended)
    : totals.requiredBatteryKwh > 0
      ? "Above our largest battery set"
      : "No battery needed for your usage";

  const solarText =
    totals.panelCount > 0
      ? `${totals.recommendedSolarKwp.toFixed(2)} kWp (${totals.panelCount} x ${totals.panelWatts}W)`
      : "No solar needed";

  const displayPanelCount = totals.recommendedPackage?.configuration.panels
    ? Number.parseInt(totals.recommendedPackage.configuration.panels, 10) || totals.panelCount
    : totals.panelCount;

  // WhatsApp order text
  const whatsappText = encodeURIComponent(
    `Hello Embrace Technologies! I used your Solar Load Calculator.\n\n` +
    `📊 Load Summary:\n` +
    `• Peak Load: ${totals.peakLoadWatts.toLocaleString()} W\n` +
    `• Day Energy: ${totals.dayEnergyKwh.toFixed(2)} kWh (covered by solar)\n` +
    `• Night Energy: ${totals.nightEnergyKwh.toFixed(2)} kWh (covered by battery)\n` +
    `• Total Energy: ${totals.totalEnergyKwh.toFixed(2)} kWh\n` +
    appliances.map((item) => {
      const { day, night } = getEffectiveHours(item);
      return `• ${item.quantity} × ${item.name}: ${item.watts.toLocaleString()} W (Day ${day} h, Night ${night} h)\n`;
    }).join("") +
    `• Installation location: ${installationLocation}\n` +
    `• Budget: ${customerBudget === "" ? "Not specified" : formatCurrency(customerBudget)}\n\n` +
    `⚡ Calculated System Size:\n` +
    `• Inverter: ${inverterText}\n` +
    `• Battery: ${batteryText}\n` +
    `• Solar: ${solarText}\n\n` +
    `📦 Recommended Complete Solar Package:\n` +
    (totals.recommendedPackage
      ? `• Package: ${totals.recommendedPackage.product.name}\n` +
        `• Solar configuration: ${totals.recommendedPackage.configuration.solar}\n` +
        `• Battery storage: ${totals.recommendedPackage.configuration.battery}\n` +
        `• Solar panels: ${totals.recommendedPackage.configuration.panels || totals.recommendedPackage.configuration.solar}\n` +
        `• Package price: ${formatCurrency(totals.completeSystemCost)}\n`
      : "• No complete package in the shop catalog fully meets this requirement.\n") +
    `\n` +
    `I would like to speak with an engineer to order this system.`
  );
  const whatsappUrl = `https://wa.me/2349110152566?text=${whatsappText}`;
  const customQuoteMessage =
    `This load is very high. Our biggest battery setup is ${totals.maxCatalogBatteryKwh} kWh. ` +
    `Based on a night usage of ${totals.nightEnergyKwh.toFixed(1)} kWh, I need about ${totals.requiredBatteryKwh.toFixed(1)} kWh of battery. ` +
    `Please send me a custom quote.`;
  const contactUrl = totals.requiresCustomBattery
    ? `https://wa.me/2349110152566?text=${encodeURIComponent(customQuoteMessage)}`
    : whatsappUrl;

  // WhatsApp link for loads bigger than our largest inverter ("Custom Setup - Contact Us")
  const customSetupMessage =
    `Hello Embrace Technologies! I used your Solar Load Calculator. ` +
    `My peak load is ${totals.peakLoadWatts.toLocaleString()} W, which is above your largest inverter (${totals.largestInverterKva} kVA). ` +
    `I need a custom solar setup. Please contact me.`;
  const customSetupUrl = `https://wa.me/2349110152566?text=${encodeURIComponent(customSetupMessage)}`;

  return (
    <>
      <Helmet>
        <title>Solar Load Calculator | Embrace Technologies Limited</title>
        <meta
          name="description"
          content="Calculate your home or office solar energy requirement, peak load, battery storage, and recommended solar package with the EmbraceTech Solar Load Calculator."
        />
        <link rel="canonical" href="https://embracetechng.com/solar-calculator" />
      </Helmet>

      <main className="min-h-screen bg-slate-100/80 pb-8 sm:pb-12 md:pb-16">
        {/* ========================================================================= */}
        {/* HERO SECTION: full width, with top margin */}
        {/* ========================================================================= */}
        <header className="w-full mt-8 sm:mt-12 md:mt-16 bg-gradient-to-r from-primary via-[#002b80] to-primary text-white text-center py-10 sm:py-14 md:py-16 px-4 relative overflow-hidden">
          {/* Ambient pattern */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fd8d07_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

          <h1
            className="relative flex flex-col items-center gap-2.5 sm:gap-3 font-extrabold tracking-wide text-white drop-shadow-sm font-montserrat !leading-[1.25] text-center text-xl sm:text-3xl md:text-4xl lg:text-5xl"
            style={{ textTransform: "none" }}
          >
            {/* Line 1: EMBRACE TECHNOLOGIES LIMITED, uppercase, underlined with an orange line */}
            <span
              className="inline-block pb-1.5 sm:pb-2 border-b-[3px] sm:border-b-4 border-[#fd8d07]"
              style={{ textTransform: "uppercase" }}
            >
              E T L
            </span>
            {/* Line 2: Solar Load Calculator */}
            <span style={{ textTransform: "none" }}>Solar Load Calculator</span>
          </h1>
          {/* Line 3: calculator subtitle */}
          <p
            className="relative font-poppins text-slate-200 mt-4 sm:mt-5 font-normal mx-auto leading-relaxed whitespace-nowrap"
            style={{ fontSize: "clamp(8px, 2.5vw, 16px)", textTransform: "none" }}
          >
            Follow the steps below to find your perfect solar power system
          </p>
        </header>

        {/* CALCULATOR CARD */}
        <div className="px-3 sm:px-6 mt-6 sm:mt-8">
          <div className="max-w-5xl mx-auto bg-white rounded-2xl sm:rounded-3xl shadow-xl overflow-hidden border border-slate-200/80 font-montserrat">
            <div className="p-4 sm:p-7 md:p-9 space-y-10 sm:space-y-12">
              {/* ========================================================================= */}
              {/* STEP 1: APPLIANCE SELECTION GRID */}
              {/* ========================================================================= */}
              <section aria-labelledby="step-1-heading" className="space-y-4">
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <span className="px-2.5 py-0.5 rounded bg-alternativeR text-white font-montserrat font-bold text-xs uppercase tracking-wider shadow-sm">
                    STEP 1
                  </span>
                  <h2
                    id="step-1-heading"
                    className="normal-case font-poppins text-xs sm:text-sm font-semibold text-slate-800"
                  >
                    Click to add, click the red number to reduce
                  </h2>
                </div>

                {/* Grid of available home appliances */}
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9 gap-2.5 sm:gap-3 pt-1">
                  {APPLIANCE_PRESETS.map((preset) => {
                    const qty = getQuantity(preset.name);
                    const isSelected = qty > 0;
                    const isMultiRow = isMultiRowAppliance(getApplianceKind(preset.name));

                    return (
                      <div
                        key={preset.name}
                        onClick={() => handleAddPreset(preset)}
                        className={`relative p-2 sm:p-2.5 rounded-xl border transition-all duration-200 flex flex-col items-center justify-between min-h-[105px] sm:min-h-[114px] cursor-pointer select-none group text-center ${isSelected
                          ? "bg-amber-50/40 border-secondary ring-1 ring-secondary/30 shadow-sm"
                          : "bg-white border-slate-200/90 hover:border-primary/50 hover:shadow-md"
                          }`}
                        title={`Click to add ${preset.name} (${preset.watts}W)`}
                      >
                        {/* Red Number Badge (Click to Reduce) */}
                        {isSelected && (
                          <span
                            onClick={(e) => {
                              e.stopPropagation();
                              handleReducePreset(preset.name);
                            }}
                            title="Click to reduce"
                            className="absolute -top-2 -right-2 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-orange-600 text-white font-montserrat font-black text-[11px] sm:text-xs flex items-center justify-center shadow-md hover:bg-orange-600 hover:scale-110 active:scale-95 transition-transform z-10 cursor-pointer"
                          >
                            {qty}
                          </span>
                        )}

                        {/* Bottom-Right "+" Icon (AC, Washing Machine, Printer only) */}
                        {isSelected && isMultiRow && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAddNewMultiRowPreset(preset);
                            }}
                            title={`Add another ${preset.name} type`}
                            aria-label={`Add another ${preset.name} row`}
                            className="absolute -bottom-2 -right-2 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-primary text-white flex items-center justify-center shadow-md hover:bg-primary/90 hover:scale-110 active:scale-95 transition-transform z-10"
                          >
                            <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                          </button>
                        )}

                        {/* Graphic Icon (Medium Size) */}
                        <div className="w-12 h-12 sm:w-13 sm:h-13 flex items-center justify-center my-auto transition-transform group-hover:scale-105">
                          <ApplianceGraphic iconKey={preset.iconKey} />
                        </div>

                        {/* Appliance Name */}
                        <span className="text-[10px] sm:text-[11px] font-poppins font-medium text-slate-700 text-center leading-tight line-clamp-2 mt-1 group-hover:text-primary transition-colors">
                          {preset.name}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Bottom Buttons: Add Other Appliance & Clear All */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowAddCustom((prev) => !prev)}
                    className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-800 text-white font-montserrat font-bold text-xs tracking-wide shadow-sm transition-colors flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Other Appliance
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-montserrat font-semibold text-xs transition-colors"
                  >
                    Clear All
                  </button>
                </div>

                {/* Collapsible Custom Appliance Form */}
                <AnimatePresence>
                  {showAddCustom && (
                    <motion.form
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      onSubmit={handleAddCustomAppliance}
                      className="overflow-hidden bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 mt-3 max-w-2xl mx-auto"
                    >
                      <h3 className="normal-case font-montserrat font-bold text-xs sm:text-sm text-slate-800 mb-3">
                        Add Custom Appliance
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs font-poppins">
                        <div className="sm:col-span-5">
                          <label className="block text-slate-500 mb-1">Appliance Name</label>
                          <input
                            type="text"
                            required
                            value={customName}
                            onChange={(e) => setCustomName(e.target.value)}
                            placeholder="e.g. Deep Fryer, CCTV NVR"
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/40 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-500 mb-1">Power per item</label>
                          <input
                            type="number"
                            step="0.1"
                            autoComplete="off"
                            min="0"
                            max="100000"
                            value={
                              customPowerDraft ??
                              String(wattsToPower(customWatts, customPowerUnit))
                            }
                            onChange={(e) => handleCustomPowerChange(e.target.value)}
                            onBlur={commitCustomPower}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/40 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-500 mb-1">Unit of measurement</label>
                          <span className="block w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-slate-800 text-xs">
                            Watts (W)
                          </span>
                        </div>
                        <div>
                          <label className="block text-slate-500 mb-1">Usage</label>
                          <select
                            value={customUsage}
                            onChange={(e) => {
                              commitCustomHours("day");
                              commitCustomHours("night");
                              setCustomDayHoursDraft(null);
                              setCustomNightHoursDraft(null);
                              setCustomUsage(e.target.value as Usage);
                            }}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/40 text-xs"
                          >
                            <option value="day">{USAGE_LABELS.day}</option>
                            <option value="night">{USAGE_LABELS.night}</option>
                            <option value="both">{USAGE_LABELS.both}</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-slate-500 mb-1">Day hours</label>
                          <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            autoComplete="off"
                            min="0"
                            max={MAX_HOURS_PER_PERIOD}
                            disabled={customUsage === "night"}
                            value={
                              customUsage === "night"
                                ? "0"
                                : customDayHoursDraft ?? String(Math.round(customDayHours))
                            }
                            onKeyDown={handleIntegerKeyDown}
                            onPaste={(e) =>
                              handleIntegerPaste(e, (value) => handleCustomHoursChange("day", value))
                            }
                            onChange={(e) => handleCustomHoursChange("day", e.target.value)}
                            onBlur={() => commitCustomHours("day")}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/40 text-xs disabled:bg-slate-100 disabled:text-slate-400"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-500 mb-1">Night hours</label>
                          <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            autoComplete="off"
                            min="0"
                            max={MAX_HOURS_PER_PERIOD}
                            disabled={customUsage === "day"}
                            value={
                              customUsage === "day"
                                ? "0"
                                : customNightHoursDraft ?? String(Math.round(customNightHours))
                            }
                            onKeyDown={handleIntegerKeyDown}
                            onPaste={(e) =>
                              handleIntegerPaste(e, (value) =>
                                handleCustomHoursChange("night", value)
                              )
                            }
                            onChange={(e) => handleCustomHoursChange("night", e.target.value)}
                            onBlur={() => commitCustomHours("night")}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/40 text-xs disabled:bg-slate-100 disabled:text-slate-400"
                          />
                        </div>
                        <p className="sm:col-span-5 text-[10px] leading-relaxed text-slate-500">
                          Enter the appliance's rated power in watts. Power values can include decimals.
                        </p>
                        <div className="sm:col-span-5">
                          <button
                            type="submit"
                            className="w-full py-2 bg-primary hover:bg-primary/90 text-white font-montserrat font-bold rounded-lg text-xs"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </section>

              {/* ========================================================================= */}
              {/* STEP 2: VERIFY LOAD */}
              {/* ========================================================================= */}
              <section aria-labelledby="step-2-heading" className="space-y-4 pt-6 border-t border-slate-200">
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <span className="px-2.5 py-0.5 rounded bg-alternativeR text-white font-montserrat font-bold text-xs uppercase tracking-wider shadow-sm">
                    STEP 2
                  </span>
                  <h2
                    id="step-2-heading"
                    className="normal-case font-poppins text-xs sm:text-sm font-semibold text-slate-800"
                  >
                    Verify Load &amp; Confirm System Requirements
                  </h2>
                </div>

                {/* Table / List of Selected Appliances */}
                {appliances.length === 0 ? (
                  <div className="py-8 px-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 text-center font-poppins text-xs sm:text-sm text-slate-500">
                    No appliances selected yet. Click any appliance in Step 1 above to add it to your calculation.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <p className="font-poppins text-[11px] leading-relaxed text-slate-500">
                      Enter the number and power rating for each appliance, then choose when it is used.
                      Day-time use is covered by solar; night-time use is covered by the battery. Hours can be
                      entered up to {MAX_HOURS_PER_PERIOD} per period. Special appliance units are converted to
                      estimated electrical watts where needed.
                    </p>
                    <div className="hidden sm:grid grid-cols-12 gap-2 sm:gap-3 items-center px-2.5 sm:px-3 border border-transparent text-[11px] font-semibold text-slate-500">
                      <span className="col-span-3 pl-3">Appliance name</span>
                      <span className="col-span-1 text-center">Number</span>
                      <span className="col-span-2 text-center">Power per item</span>
                      <span className="col-span-1 text-center">Unit</span>
                      <span className="col-span-2 text-center">Usage</span>
                      <span className="col-span-1 text-center">Day hrs</span>
                      <span className="col-span-1 text-center">Night hrs</span>
                      <span className="col-span-1" aria-hidden="true" />
                    </div>
                    {appliances.map((item, index) => {
                      const isMultiRow = isMultiRowAppliance(item.kind);
                      const rowTypeNumber = isMultiRow
                        ? appliances
                            .slice(0, index)
                            .filter((entry) => entry.kind === item.kind)
                            .length + 1
                        : 0;
                      const powerValue = numericDrafts[`${item.id}:watts`] === undefined
                        ? item.powerValue
                        : Number.parseFloat(numericDrafts[`${item.id}:watts`] || "0");
                      const washingEstimate = item.kind === "washingMachine"
                        ? getEstimatedWashingWatts(
                            item.washingMachineType ?? "Top-Load",
                            powerValue
                          )
                        : 0;
                      return (
                      <div
                        key={item.id}
                        className="space-y-1"
                      >
                        <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 sm:gap-3 items-center bg-slate-50/90 border border-slate-200/90 p-2.5 sm:p-3 rounded-xl text-xs font-poppins">
                        {/* Appliance Name */}
                        <div className="col-span-6 sm:col-span-3">
                          <label className="text-[10px] text-slate-400 font-semibold block sm:hidden">
                            Appliance name{isMultiRow ? ` · Type ${rowTypeNumber}` : ""}
                          </label>
                          {isMultiRow && (
                            <span className="hidden sm:block text-[10px] text-slate-400 font-semibold">
                              Type {rowTypeNumber}
                            </span>
                          )}
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) => handleUpdateRow(item.id, "name", e.target.value)}
                            className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                          />
                          {item.kind === "airConditioner" && (
                            <select
                              aria-label="AC Type"
                              value={item.acType ?? "Non-Inverter"}
                              onChange={(e) =>
                                handleUpdateAcType(item.id, e.target.value as AcType)
                              }
                              className="mt-1 w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                            >
                              <option value="Inverter">Inverter</option>
                              <option value="Non-Inverter">Non-Inverter</option>
                            </select>
                          )}
                          {item.kind === "washingMachine" && item.powerUnit === "KG" && (
                            <select
                              aria-label="Washing machine type"
                              value={item.washingMachineType ?? "Top-Load"}
                              onChange={(e) =>
                                handleUpdateWashingMachineType(
                                  item.id,
                                  e.target.value as WashingMachineType
                                )
                              }
                              className="mt-1 w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                            >
                              <option value="Top-Load">Top-Load</option>
                              <option value="Front-Load">Front-Load</option>
                            </select>
                          )}
                          {item.kind === "printer" && (
                            <select
                              aria-label="Printer type"
                              value={item.printerType ?? "Inkjet"}
                              onChange={(e) =>
                                handleUpdatePrinterType(item.id, e.target.value as PrinterType)
                              }
                              className="mt-1 w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                            >
                              <option value="Laser">Laser</option>
                              <option value="Inkjet">Inkjet</option>
                            </select>
                          )}
                        </div>

                        {/* Qty */}
                        <div className="col-span-2 sm:col-span-1">
                          <label className="text-[10px] text-slate-400 font-semibold block sm:hidden">
                            Number of items
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            autoComplete="off"
                            min="1"
                            max="100"
                            value={numericDrafts[`${item.id}:quantity`] ?? String(item.quantity)}
                            onKeyDown={handleIntegerKeyDown}
                            onPaste={(e) =>
                              handleIntegerPaste(e, (value) =>
                                handleNumericRowChange(item.id, "quantity", value)
                              )
                            }
                            onChange={(e) =>
                              handleNumericRowChange(item.id, "quantity", e.target.value)
                            }
                            onBlur={() =>
                              commitNumericRow(item.id, "quantity", 1, 100, item.quantity)
                            }
                            className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-center text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                          />
                        </div>

                        {/* Power per item */}
                        <div className="col-span-2 sm:col-span-2">
                          <label className="text-[10px] text-slate-400 font-semibold block sm:hidden">
                            {item.kind === "washingMachine" && item.powerUnit === "KG"
                              ? "Capacity"
                              : "Power per item"}
                          </label>
                          <input
                            type="number"
                            step="0.1"
                            autoComplete="off"
                            min="0"
                            max="100000"
                            list={
                              item.kind === "airConditioner" && item.powerUnit === "HP"
                                ? `hp-options-${item.id}`
                                : undefined
                            }
                            value={numericDrafts[`${item.id}:watts`] ?? String(item.powerValue)}
                            onChange={(e) =>
                              handlePowerValueChange(item.id, e.target.value)
                            }
                            onBlur={() => commitPowerValue(item.id, item.powerValue)}
                            className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-center text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                          />
                          {item.kind === "airConditioner" &&
                            (item.powerUnit === "HP" || item.powerUnit === "BTU/h") && (
                              <p className="mt-1 text-[10px] text-slate-500">
                                = {Math.round(getPowerValueWatts(item, powerValue)).toLocaleString()}W
                              </p>
                            )}
                          {item.kind === "television" && item.powerUnit === "Inches" && (
                            <p className="mt-1 text-[10px] text-slate-500">
                              = {Math.round(getPowerValueWatts(item, powerValue)).toLocaleString()}W
                            </p>
                          )}
                          {item.kind === "washingMachine" && item.powerUnit === "W" && (
                            <p className="mt-1 text-[10px] leading-tight text-slate-500">
                              Check back sticker for Rated Power. Example: 1.2kW = 1200W
                            </p>
                          )}
                          {item.kind === "washingMachine" && item.powerUnit === "KG" && (
                            <>
                              <p className="mt-1 text-[10px] text-slate-500">
                                {Math.round(washingEstimate).toLocaleString()}W (Estimated)
                              </p>
                              <label className="mt-1 flex items-center gap-1 text-[10px] text-slate-500">
                                Override W
                                <input
                                  type="number"
                                  step="0.1"
                                  min="0"
                                  max="100000"
                                  aria-label="Override estimated washing machine watts"
                                  value={
                                    numericDrafts[`${item.id}:wattsOverride`] ??
                                    String(
                                      Math.round(
                                        item.wattsOverridden ? item.watts : washingEstimate
                                      )
                                    )
                                  }
                                  onChange={(e) =>
                                    handleWashingWattsOverrideChange(item.id, e.target.value)
                                  }
                                  onBlur={() =>
                                    commitWashingWattsOverride(
                                      item.id,
                                      item.wattsOverridden ? item.watts : washingEstimate
                                    )
                                  }
                                  className="min-w-0 w-16 bg-white border border-slate-300 rounded px-1 py-0.5 text-center text-slate-800"
                                />
                              </label>
                            </>
                          )}
                          {item.kind === "printer" && (
                            <p className="mt-1 text-[10px] leading-tight text-slate-500">
                              {item.printerType === "Laser"
                                ? "Toner + heater; fast, for office/business centre."
                                : "Liquid ink; small and slow, for house."}
                            </p>
                          )}
                        </div>

                        {/* Unit of measurement */}
                        <div className="col-span-2 sm:col-span-1">
                          <label className="text-[10px] text-slate-400 font-semibold block sm:hidden">
                            Unit
                          </label>
                          {item.kind === "airConditioner" ||
                          item.kind === "washingMachine" ||
                          item.kind === "television" ? (
                            <select
                              value={item.powerUnit}
                              onChange={(e) =>
                                handleUpdateApplianceUnit(
                                  item.id,
                                  e.target.value as ApplianceUnit
                                )
                              }
                              className="w-full bg-white border border-slate-300 rounded-lg px-1 py-1.5 text-center text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                            >
                              <option value="W">W</option>
                              {item.kind === "airConditioner" && (
                                <>
                                  <option value="HP">HP</option>
                                  <option value="BTU/h">BTU/h</option>
                                </>
                              )}
                              {item.kind === "washingMachine" && <option value="KG">KG</option>}
                              {item.kind === "television" && (
                                <option value="Inches">Inches</option>
                              )}
                            </select>
                          ) : (
                            <span className="block rounded-lg px-1 py-1.5 text-center text-slate-600">
                              W
                            </span>
                          )}
                          {item.kind === "airConditioner" && item.powerUnit === "HP" && (
                            <datalist id={`hp-options-${item.id}`}>
                              {[0.5, 1, 1.5, 2, 2.5, 3, 5].map((hp) => (
                                <option key={hp} value={hp} />
                              ))}
                            </datalist>
                          )}
                        </div>

                        {/* Usage: Day / Night / Both */}
                        <div className="col-span-6 sm:col-span-2">
                          <label className="text-[10px] text-slate-400 font-semibold block sm:hidden">
                            Usage
                          </label>
                          <select
                            value={item.usage}
                            onChange={(e) => handleUpdateUsage(item.id, e.target.value as Usage)}
                            className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                          >
                            <option value="day">{USAGE_LABELS.day}</option>
                            <option value="night">{USAGE_LABELS.night}</option>
                            <option value="both">{USAGE_LABELS.both}</option>
                          </select>
                        </div>

                        {/* Day hours */}
                        <div className="col-span-3 sm:col-span-1">
                          <label className="text-[10px] text-slate-400 font-semibold block sm:hidden">
                            Day hours
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            autoComplete="off"
                            min="0"
                            max={MAX_HOURS_PER_PERIOD}
                            value={
                              item.usage === "night"
                                ? "0"
                                : numericDrafts[`${item.id}:dayHours`] ??
                                  String(Math.round(item.dayHours))
                            }
                            disabled={item.usage === "night"}
                            onKeyDown={handleIntegerKeyDown}
                            onPaste={(e) =>
                              handleIntegerPaste(e, (value) =>
                                handleNumericRowChange(item.id, "dayHours", value)
                              )
                            }
                            onChange={(e) =>
                              handleNumericRowChange(item.id, "dayHours", e.target.value)
                            }
                            onBlur={() =>
                              commitNumericRow(
                                item.id,
                                "dayHours",
                                0,
                                MAX_HOURS_PER_PERIOD,
                                Math.round(item.dayHours)
                              )
                            }
                            className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-center text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-primary disabled:bg-slate-100 disabled:text-slate-400"
                          />
                        </div>

                        {/* Night hours */}
                        <div className="col-span-3 sm:col-span-1">
                          <label className="text-[10px] text-slate-400 font-semibold block sm:hidden">
                            Night hours
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            autoComplete="off"
                            min="0"
                            max={MAX_HOURS_PER_PERIOD}
                            value={
                              item.usage === "day"
                                ? "0"
                                : numericDrafts[`${item.id}:nightHours`] ??
                                  String(Math.round(item.nightHours))
                            }
                            disabled={item.usage === "day"}
                            onKeyDown={handleIntegerKeyDown}
                            onPaste={(e) =>
                              handleIntegerPaste(e, (value) =>
                                handleNumericRowChange(item.id, "nightHours", value)
                              )
                            }
                            onChange={(e) =>
                              handleNumericRowChange(item.id, "nightHours", e.target.value)
                            }
                            onBlur={() =>
                              commitNumericRow(
                                item.id,
                                "nightHours",
                                0,
                                MAX_HOURS_PER_PERIOD,
                                Math.round(item.nightHours)
                              )
                            }
                            className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-center text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-primary disabled:bg-slate-100 disabled:text-slate-400"
                          />
                        </div>

                        {/* Duplicate (AC, WM, Printer only) & Remove Row */}
                        <div className="col-span-6 sm:col-span-1 flex items-center justify-end sm:justify-center gap-1.5">
                          {isMultiRow && (
                            <button
                              type="button"
                              onClick={() => handleDuplicateAppliance(item.id)}
                              className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-1 sm:p-1 text-primary hover:bg-primary hover:text-white transition-colors"
                              title={`Duplicate ${item.name} row`}
                              aria-label={`Duplicate ${item.name} row`}
                            >
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              <span className="sm:hidden text-[11px] font-semibold">Duplicate</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveAppliance(item.id)}
                            className="text-red-500 hover:text-red-700 hover:scale-125 transition-transform font-bold text-lg leading-none p-1"
                            title="Remove item"
                            aria-label={`Remove ${item.name}`}
                          >
                            ×
                          </button>
                        </div>
                        </div>
                        {item.kind === "airConditioner" &&
                          item.powerUnit === "HP" &&
                          powerValue === 5 && (
                            <p className="px-2 text-[10px] text-amber-700">
                              ⚠️ 5 HP AC usually needs 3-phase supply. For solar, you will need a 3-phase inverter.
                            </p>
                          )}
                      </div>
                      );
                    })}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 pt-1 font-poppins sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="installation-location">
                      Installation Location
                    </label>
                    <select
                      id="installation-location"
                      value={installationLocation}
                      onChange={(e) => {
                        setHasCalculated(false);
                        setInstallationLocation(e.target.value);
                      }}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/40 shadow-sm"
                    >
                      {NIGERIAN_LOCATIONS.map((location) => (
                        <option key={location} value={location}>{location}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="customer-application">
                      Application
                    </label>
                    <select
                      id="customer-application"
                      value={customerApplication}
                      onChange={(e) => setCustomerApplication(e.target.value as "Residential" | "Commercial")}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/40 shadow-sm"
                    >
                      <option value="Residential">Residential</option>
                      <option value="Commercial">Commercial & Industrial</option>
                      <option value="Commercial">Mini Grid</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="customer-budget">
                      Customer Budget (₦)
                    </label>
                    <input
                      id="customer-budget"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      autoComplete="off"
                      min="0"
                      value={customerBudgetDraft ?? String(customerBudget)}
                      onKeyDown={handleIntegerKeyDown}
                      onPaste={(e) =>
                        handleIntegerPaste(e, handleCustomerBudgetChange)
                      }
                      onChange={(e) => handleCustomerBudgetChange(e.target.value)}
                      onBlur={commitCustomerBudget}
                      placeholder="Optional"
                      className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/40 shadow-sm"
                    />
                  </div>
                </div>

                {/* Calculator Button */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleCalculate}
                    disabled={isCalculating}
                    className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-secondary via-alternativeO to-secondary text-white font-montserrat font-black text-sm sm:text-base uppercase tracking-wider shadow-lg hover:shadow-xl hover:brightness-105 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isCalculating ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                        Getting Recommendation...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 text-amber-200" />
                        Get Recommendation
                      </>
                    )}
                  </button>
                  {recommendationError && (
                    <p role="alert" className="mt-3 text-center font-poppins text-sm font-semibold text-red-700">
                      {recommendationError}
                    </p>
                  )}
                </div>
              </section>

              {/* ========================================================================= */}
              {/* STEP 3: REVIEW PERFORMANCE & CHECKOUT */}
              {/* ========================================================================= */}
              {hasCalculated ? (
                <section
                  ref={step3Ref}
                  aria-labelledby="step-3-heading"
                    className="scroll-mt-24 space-y-6 rounded-[28px] bg-[#F7F8FA] px-4 py-6 shadow-[0_20px_60px_rgba(10,26,47,0.08)] sm:space-y-8 sm:px-7 sm:py-8"
                >
                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                      <span className="rounded-full bg-[#FFB800] px-3 py-1 font-montserrat text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#0A1A2F]">
                      STEP 3
                    </span>
                    <h2
                      id="step-3-heading"
                        className="font-montserrat text-lg font-extrabold text-[#0A1A2F] sm:text-xl"
                    >
                      Review Performance &amp; Checkout
                    </h2>
                    <button
                      type="button"
                      onClick={handleClearRecommendation}
                      className="ml-auto rounded-full border border-[#CBD5E1] bg-white px-4 py-2 font-montserrat text-xs font-bold text-[#334155] transition-colors hover:bg-[#F1F5F9]"
                    >
                      Clear
                    </button>
                  </div>

                  {/* Load & energy summary */}
                    <div className="overflow-hidden rounded-[20px] bg-white shadow-[0_12px_36px_rgba(10,26,47,0.08)]">
                      <div className="grid grid-cols-2 lg:grid-cols-4">
                        {[
                          {
                            label: "Peak Load",
                            value: totals.peakLoadWatts.toLocaleString(),
                            subtext: "Sets your inverter size",
                            Icon: Zap,
                          },
                          {
                            label: "Day Energy",
                            value: `${totals.dayEnergyKwh.toFixed(1)} kWh`,
                            subtext: "Covered by Solar",
                            Icon: Sun,
                          },
                          {
                            label: "Night Energy",
                            value: `${totals.nightEnergyKwh.toFixed(1)} kWh`,
                            subtext: "Covered by Battery",
                            Icon: Moon,
                          },
                          {
                            label: "Total Energy",
                            value: `${totals.totalEnergyKwh.toFixed(1)} kWh`,
                            subtext: "Day + Night",
                            Icon: Battery,
                          },
                        ].map(({ label, value, subtext, Icon }, index) => (
                          <div
                            key={label}
                            className={`p-4 sm:p-5 ${
                              index % 2 === 0 ? "border-r border-[#E8EBF0] lg:border-r" : ""
                            } ${
                              index < 2 ? "border-b border-[#E8EBF0] lg:border-b-0" : ""
                            } ${index === 1 ? "lg:border-r" : ""} ${
                              index === 2 ? "lg:border-r" : ""
                            }`}
                          >
                            <div className="flex items-center gap-2 text-[#D97706]">
                              <Icon className="h-5 w-5" aria-hidden="true" />
                              <span className="font-montserrat text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                                {label}
                              </span>
                            </div>
                            <p className="mt-2 font-montserrat text-2xl font-black tracking-tight text-[#0A1A2F] sm:text-3xl">
                              {value}
                            </p>
                            <p className="mt-1 font-poppins text-[11px] text-[#64748B]">{subtext}</p>
                            {index === 3 && (
                              <div className="mt-3" aria-label="Day and night energy split">
                                <div className="mb-1.5 flex justify-between font-poppins text-[9px] font-semibold text-[#64748B]">
                                  <span>Day {totals.dayEnergyKwh.toFixed(1)} kWh</span>
                                  <span>Night {totals.nightEnergyKwh.toFixed(1)} kWh</span>
                                </div>
                                <div className="flex h-1.5 overflow-hidden rounded-full bg-[#E8EBF0]">
                                  <span
                                    className="bg-[#FFB800]"
                                    style={{
                                      width: `${totals.totalEnergyKwh > 0
                                        ? (totals.dayEnergyKwh / totals.totalEnergyKwh) * 100
                                        : 0}%`,
                                    }}
                                  />
                                  <span
                                    className="bg-[#0A1A2F]"
                                    style={{
                                      width: `${totals.totalEnergyKwh > 0
                                        ? (totals.nightEnergyKwh / totals.totalEnergyKwh) * 100
                                        : 0}%`,
                                    }}
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                  </div>

                  {/* Sizing cards */}
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    {/* Inverter */}
                      <section className="overflow-hidden rounded-[20px] bg-white shadow-[0_12px_36px_rgba(10,26,47,0.08)]">
                        <div className="flex min-h-[76px] items-center justify-between gap-3 rounded-t-[16px] bg-[#0A1A2F] px-4 py-3.5 text-white sm:px-5">
                          <div className="flex items-center gap-3">
                            <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-white/10 text-[#FFB800]">
                              <Gauge className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <span className="font-montserrat text-sm font-extrabold uppercase tracking-[0.12em]">Inverter</span>
                          </div>
                          {/* <span className="rounded-full bg-white/10 px-3 py-1.5 text-right font-poppins text-[10px] font-semibold text-white/90">
                            Calculated: {totals.requiredInverterKva.toFixed(2)} kVA
                          </span> */}
                        </div>
                        <div className="p-4 sm:p-5">
                          <p className="font-montserrat text-[10px] font-bold uppercase tracking-[0.14em] text-[#64748B]">
                            Our recommended inverter is
                          </p>
                          <p className="mt-1 break-words font-montserrat text-2xl font-black leading-tight text-[#0A1A2F]">
                            {totals.needsParallelInverters ? (
                              <>
                                Custom Setup -{" "}
                                <a
                                  href={customSetupUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#008F70] underline underline-offset-4 hover:text-[#0A1A2F]"
                                >
                                  Contact Us
                                </a>
                              </>
                            ) : (
                              inverterText
                            )}
                          </p>
                          {/* {totals.needsParallelInverters && (
                            <p className="mt-3 rounded-2xl bg-[#FFF6DF] px-3.5 py-3 font-poppins text-xs font-semibold text-[#815000]">
                              Need 2x inverters in parallel.{totals.largestInverterKva} kVA.
                            </p>
                          )}
                          {customerApplication === "Residential" && totals.peakLoadWatts > 2000 && (
                            <p className="mt-3 rounded-2xl bg-[#FFF6DF] px-3.5 py-3 font-poppins text-xs font-semibold text-[#815000]">
                              {totals.peakLoadWatts.toLocaleString()}W is high for residential. Are you running 2 ACs + other heavy loads together?
                            </p>
                          )} */}
                          <details className="group mt-4 border-t border-[#EEF0F3] pt-3">
                            <summary className="cursor-pointer list-none font-montserrat text-xs font-bold text-[#64748B] marker:hidden">
                              Why this size?
                            </summary>
                            <p className="mt-2 font-poppins text-xs leading-relaxed text-[#64748B]">
                              Peak load is used to set your inverter size.
                            </p>
                          </details>
                        </div>
                      </section>

                    {/* Battery */}
                      <section className="overflow-hidden rounded-[20px] bg-white shadow-[0_12px_36px_rgba(10,26,47,0.08)]">
                        <div className="flex min-h-[76px] items-center justify-between gap-3 rounded-t-[16px] bg-[#FFB800] px-4 py-3.5 text-[#0A1A2F] sm:px-5">
                          <div className="flex items-center gap-3">
                            <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-[#0A1A2F]/10 text-[#0A1A2F]">
                              <Battery className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <span className="font-montserrat text-sm font-extrabold uppercase tracking-[0.12em]">Battery</span>
                          </div>
                          <span className="rounded-full bg-[#0A1A2F]/10 px-3 py-1.5 text-right font-poppins text-[10px] font-semibold text-[#0A1A2F]">
                            Calculated: {totals.requiredBatteryKwh.toFixed(1)} kWh
                          </span>
                        </div>
                        <div className="p-4 sm:p-5">
                          <p className="font-montserrat text-[10px] font-bold uppercase tracking-[0.14em] text-[#64748B]">
                            Our recommended battery is
                          </p>
                          <p className="mt-1 break-words font-montserrat text-2xl font-black leading-tight text-[#0A1A2F]">
                            {batteryText}
                          </p>
                          {(totals.batteryPlan.single || totals.batteryPlan.multi) && (
                            <div className="mt-4 space-y-2">
                              {totals.batteryPlan.single && (
                                <div className="flex gap-2.5 rounded-2xl bg-[#F7F8FA] px-3 py-2.5 font-poppins text-xs text-[#334155]">
                                  <Battery className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
                                  <span>
                                    Option A (single battery):{" "}
                                    <strong>{describeBatteryChoice(totals.batteryPlan.single)}</strong>
                                  </span>
                                </div>
                              )}
                              {totals.batteryPlan.multi && (
                                <div className="flex gap-2.5 rounded-2xl bg-[#F7F8FA] px-3 py-2.5 font-poppins text-xs text-[#334155]">
                                  <Battery className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
                                  <span>
                                    Option B (multiple batteries):{" "}
                                    <strong>{describeBatteryChoice(totals.batteryPlan.multi)}</strong>
                                  </span>
                                </div>
                              )}
                            </div>
                          )}
                          <div className="mt-4 inline-flex max-w-full items-center gap-2 rounded-full bg-[#FFF6DF] px-4 py-2.5 text-[#815000]">
                            <Clock3 className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="font-poppins text-xs font-semibold">
                              Backup time at peak night load:{" "}
                              <strong className="font-montserrat text-sm font-extrabold">
                                {totals.peakNightLoadWatts > 0 ? formatHours(totals.backupHours) : "N/A"}
                              </strong>
                            </span>
                          </div>
                          {totals.requiresCustomBattery && (
                            <p className="mt-3 rounded-2xl bg-[#FFF6DF] px-3.5 py-3 font-poppins text-xs font-semibold text-[#815000]">
                              This is above our biggest battery setup ({totals.maxCatalogBatteryKwh} kWh). Please contact us for a custom quote.
                            </p>
                          )}
                          <details className="group mt-4 border-t border-[#EEF0F3] pt-3">
                            <summary className="cursor-pointer list-none font-montserrat text-xs font-bold text-[#64748B] marker:hidden">
                              Why this size?
                            </summary>
                            <p className="mt-2 font-poppins text-xs leading-relaxed text-[#64748B]">
                              Battery is sized for your night usage only. Day usage is covered by solar.
                            </p>
                          </details>
                        </div>
                      </section>

                    {/* Solar */}
                      <section className="overflow-hidden rounded-[20px] bg-white shadow-[0_12px_36px_rgba(10,26,47,0.08)]">
                        <div className="flex min-h-[76px] items-center justify-between gap-3 rounded-t-[16px] bg-[#00B894] px-4 py-3.5 text-[#0A1A2F] sm:px-5">
                          <div className="flex items-center gap-3">
                            <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-[#0A1A2F]/10 text-[#0A1A2F]">
                              <Sun className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <span className="font-montserrat text-sm font-extrabold uppercase tracking-[0.12em]">Solar</span>
                          </div>
                          <span className="rounded-full bg-[#0A1A2F]/10 px-3 py-1.5 text-right font-poppins text-[10px] font-semibold text-[#0A1A2F]">
                            Calculated: {totals.requiredSolarKw.toFixed(2)} kWp
                          </span>
                        </div>
                        <div className="p-4 sm:p-5">
                          <p className="font-montserrat text-[10px] font-bold uppercase tracking-[0.14em] text-[#64748B]">
                            Our recommended solar is
                          </p>
                          <p className="mt-1 break-words font-montserrat text-2xl font-black leading-tight text-[#0A1A2F]">
                            {solarText}
                          </p>
                          {displayPanelCount > 0 && (
                            <div className="mt-4 flex flex-wrap gap-1.5" aria-label={`${displayPanelCount} solar panels`}>
                              {Array.from({ length: displayPanelCount }, (_, panelIndex) => (
                                <span
                                  key={panelIndex}
                                  className="grid h-8 w-9 place-items-center rounded-lg bg-[#E8F8F3]"
                                >
                                  <svg
                                    viewBox="0 0 24 24"
                                    className="h-5 w-5 text-[#008F70]"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                  >
                                    <path d="M5 5h14l2 12H3L5 5Z" />
                                    <path d="M4 9h16M4 13h16M9 5 7 17m8-12 2 12M8 20h8" />
                                  </svg>
                                </span>
                              ))}
                            </div>
                          )}
                          {totals.recommendedPackage?.configuration.panels && (
                            <p className="mt-3 font-poppins text-xs text-[#334155]">
                              Recommended package panels:{" "}
                              <strong className="font-bold text-[#0A1A2F]">
                                {totals.recommendedPackage.configuration.panels}
                                {totals.recommendedPackage.configuration.panelBrand
                                  ? ` ${totals.recommendedPackage.configuration.panelBrand}`
                                  : ""}
                              </strong>
                            </p>
                          )}
                          <details className="group mt-4 border-t border-[#EEF0F3] pt-3">
                            <summary className="cursor-pointer list-none font-montserrat text-xs font-bold text-[#64748B] marker:hidden">
                              Why this size?
                            </summary>
                            <p className="mt-2 font-poppins text-xs leading-relaxed text-[#64748B]">
                              Solar is sized to carry your day load AND charge your battery for night.
                            </p>
                          </details>
                        </div>
                      </section>
                  </div>

                  {/* Recommended System Configuration Header */}
                    <div className="pt-1">
                      <h3 className="mb-4 font-montserrat text-lg font-extrabold text-[#0A1A2F] sm:text-xl">
                      Choose available solar package
                    </h3>

                    {totals.skippedOutOfStock && (
                        <p className="mb-4 rounded-2xl bg-[#FFF6DF] px-4 py-3 font-poppins text-xs font-semibold text-[#815000]">
                        Out of stock: {totals.skippedOutOfStock.product.name} ({totals.skippedOutOfStock.configuration.solar}).
                        Showing the next bigger in-stock package instead.
                      </p>
                    )}

                    {totals.recommendations.length > 0 ? (
                      <div className="space-y-4">
                        {totals.recommendations.map((recommendation, index) => {
                          const isFeatured = index === 0 && recommendation.fullyMeets;
                          return (
                            <PackageRecommendationCard
                              key={`${recommendation.option.product.slug}:${recommendation.option.configuration.id}`}
                              recommendation={recommendation}
                              isFeatured={isFeatured}
                              badgeTone={
                                isFeatured
                                  ? "featured"
                                  : recommendation.fullyMeets
                                    ? "default"
                                    : "warning"
                              }
                              peakNightLoadWatts={totals.peakNightLoadWatts}
                            />
                          );
                        })}
                      </div>
                    ) : (
                     <p className="rounded-[20px] bg-[#FFF6DF] p-4 font-poppins text-sm text-[#815000]">
  {totals.requiresCustomBattery ? (
    "Your night usage needs a custom battery setup. Please contact us for a custom quote."
  ) : totals.needsParallelInverters ? (
    <>
      Need a bigger system?{" "}
      <a
        href={customSetupUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="font-bold underline underline-offset-2 hover:text-[#0A1A2F]"
      >
        Contact us
      </a>{" "}
      and we&apos;ll design a custom solution for you.
    </>
  ) : (
    "No in-stock package meets the calculated requirements."
  )}
</p>
                    )}

                    {totals.partialBackupPackages.length > 0 && (
                      <div className="mt-6 space-y-4">
                        <div>
                          <h4 className="font-montserrat text-sm font-extrabold uppercase tracking-[0.08em] text-[#815000]">
                            PARTIAL BACKUP - Undersized Battery
                          </h4>
                          <p className="mt-1 font-poppins text-xs text-[#64748B]">
                            These packages cover your peak inverter load and solar requirement, but their usable battery capacity is below {totals.requiredBatteryKwh.toFixed(1)} kWh needed for full backup.
                          </p>
                        </div>
                        <div className="space-y-4">
                          {totals.partialBackupPackages.map((recommendation) => (
                            <PackageRecommendationCard
                              key={`partial-${recommendation.option.product.slug}:${recommendation.option.configuration.id}`}
                              recommendation={recommendation}
                              isFeatured={false}
                              badgeTone="warning"
                              peakNightLoadWatts={totals.peakNightLoadWatts}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* View Alternative and customer budget optimization */}
                  {/* <details className="group rounded-[20px] border-2 border-dashed border-[#FFB800]/70 bg-white/80 p-4 shadow-[0_10px_28px_rgba(10,26,47,0.05)] sm:p-5">
                    <summary className="flex cursor-pointer list-none items-center gap-3 font-montserrat text-base font-extrabold text-[#0A1A2F] marker:hidden">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-[#FFF6DF] text-[#D97706]">
                        <Plus className="h-5 w-5 transition-transform group-open:rotate-45" aria-hidden="true" />
                      </span>
                      View Alternative (more backup)
                    </summary>
                    <div className="pt-4">
                      {totals.alternativePackage ? (
                        <p className="font-poppins text-xs text-[#64748B]">
                          {totals.alternativePackage.product.name} — {formatCurrency(totals.alternativePackage.price)}.
                          {totals.peakNightLoadWatts > 0 &&
                            ` Estimated backup at peak night load is ${formatHours(totals.alternativePackage.backupHours)}.`}
                        </p>
                      ) : (
                        <p className="font-poppins text-xs text-[#64748B]">
                          No bigger in-stock package meets your requirements.
                        </p>
                      )}
                      {customerBudget !== "" && customerBudget > 0 && !totals.recommendedPackage && (
                        <p className="mt-3 rounded-2xl bg-[#FFF6DF] p-3 font-poppins text-xs text-[#815000]">
                          No package fully meets the calculated inverter, battery and solar requirements, so there is no safe budget alternative to offer. Please contact an engineer to review a custom design.
                        </p>
                      )}
                      {customerBudget !== "" && customerBudget > 0 && totals.recommendedPackage && customerBudget < totals.completeSystemCost && (
                        <div className="mt-3 rounded-2xl bg-[#FFF6DF] p-3 font-poppins text-xs text-[#815000]">
                          <strong>Budget is below the best-value package by {formatCurrency(totals.completeSystemCost - customerBudget)}.</strong>
                          {totals.budgetAlternative ? (
                            <>
                              <p className="mt-1">
                                Compatible option within budget: {totals.budgetAlternative.product.name} — {formatCurrency(totals.budgetAlternative.price)}.
                                {totals.peakNightLoadWatts > 0 &&
                                  ` It is estimated to provide ${formatHours(totals.budgetAlternative.backupHours)} of backup at peak night load,`}
                                {` with ${totals.budgetAlternative.solarCapacityKw.toFixed(2)} kWp of PV and ${totals.budgetAlternative.batteryCapacityKwh.toFixed(1)} kWh of battery.`}
                              </p>
                              {totals.budgetAlternativeShortfalls.length > 0 ? (
                                <ul className="mt-1 list-disc pl-5">
                                  {totals.budgetAlternativeShortfalls.map((shortfall) => (
                                    <li key={shortfall}>{shortfall}</li>
                                  ))}
                                  <li>
                                    The best-value package is the upgrade path; the price difference is {formatCurrency(totals.completeSystemCost - totals.budgetAlternative.price)}.
                                  </li>
                                </ul>
                              ) : (
                                <p className="mt-1">
                                  Upgrade path: the best-value recommended package is {formatCurrency(totals.completeSystemCost - totals.budgetAlternative.price)} more and provides additional system capacity.
                                </p>
                              )}
                            </>
                          ) : (
                            <p className="mt-1">
                              No inverter-compatible package is available within this budget. We have not substituted an undersized inverter. Increase the budget to at least {formatCurrency(totals.completeSystemCost)} for the best-value package.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </details> */}

                  {/* Dark Banner: Complete Package Price */}
                  {/* <div className="space-y-3 pt-1">
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      disabled={!totals.recommendedPackage}
                      className="flex w-full items-center justify-center gap-2.5 rounded-[16px] bg-[#FFB800] px-6 py-3.5 font-montserrat text-sm font-extrabold tracking-wide text-[#0A1A2F] shadow-[0_10px_24px_rgba(255,184,0,0.2)] transition-all hover:bg-[#FFD15C] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
                    >
                      <ShoppingCart className="h-5 w-5" />
                      Add Complete Package to Cart
                    </button>
                  </div> */}

                  <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#0A1A2F]/95 px-4 py-3 text-white shadow-[0_-12px_38px_rgba(10,26,47,0.22)] backdrop-blur-xl md:static md:rounded-[20px] md:border-0 md:px-6 md:py-5 md:shadow-[0_16px_40px_rgba(10,26,47,0.14)]">
                    <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 md:gap-6">
                      <div className="min-w-0">
                        <span className="block font-montserrat text-[9px] font-bold uppercase tracking-[0.15em] text-white/65 sm:text-[10px]">
                          Complete Package Price
                        </span>
                        <span className="mt-0.5 block truncate font-montserrat text-lg font-black tracking-tight text-[#FFB800] sm:text-2xl">
                          {totals.recommendedPackage ? formatCurrency(totals.completeSystemCost) : ""}
                        </span>
                        <span className="block font-poppins text-[9px] text-white/60 sm:text-[10px]"></span>
                        {totals.priceSplit && (
                          <div className="mt-2 hidden gap-4 font-poppins text-[10px] text-white/65 sm:flex">
                            <span>Inverter + battery: {formatCurrency(totals.priceSplit.inverterAndBattery)}</span>
                            <span>Solar panels: {formatCurrency(totals.priceSplit.solar)}</span>
                          </div>
                        )}
                      </div>
                      <a
                        href={contactUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex shrink-0 items-center gap-2 rounded-[16px] bg-white px-3.5 py-2.5 font-montserrat text-xs font-extrabold text-[#0A1A2F] shadow-lg transition-colors hover:bg-[#FFF6DF] sm:gap-3 sm:px-5 sm:py-3"
                      >
                        <MessageCircle className="h-5 w-5 shrink-0 fill-current text-[#008F70]" aria-hidden="true" />
                        <span className="text-left">
                          <span className="block whitespace-nowrap">Get This Package</span>
                          <span className="mt-0.5 block font-poppins text-[9px] font-medium text-[#64748B] sm:text-[10px]">
                            Chat on WhatsApp
                          </span>
                        </span>
                      </a>
                    </div>
                  </div>
                  <div className="h-16 md:hidden" aria-hidden="true" />

                  {/* Cart Success Toast */}
                  <AnimatePresence>
                    {cartSuccess && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="p-3 bg-emerald-100 border border-emerald-300 rounded-xl text-center text-emerald-800 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2"
                      >
                        <Check className="w-4 h-4 text-emerald-600" />
                        Complete package added to your cart! You can view it in the cart drawer.
                      </motion.div>
                    )}
                  </AnimatePresence>
                </section>
              ) : null}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}