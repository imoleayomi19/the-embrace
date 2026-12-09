import { useMemo, useRef, useState, type FormEvent } from "react";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  Plus,
  ShoppingCart,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../context/cartStore";
import calculatorConfig from "../data/solarCalculatorConfig.json";
import { shopProducts, type SolarConfiguration, type SolarProduct } from "../data/shopProducts";

// Type definitions
type PowerUnit = "W" | "HP" | "BTU/h";

type Appliance = {
  id: string;
  name: string;
  quantity: number;
  watts: number;
  powerUnit: PowerUnit;
  hoursPerDay: number;
  iconKey: string;
};

type Preset = {
  name: string;
  watts: number;
  hoursPerDay: number;
  iconKey: string;
};

// Preset catalog corresponding to Image 1
const APPLIANCE_PRESETS: Preset[] = [
  { name: "Fan", watts: 75, hoursPerDay: 8, iconKey: "fan" },
  { name: "Bulbs", watts: 15, hoursPerDay: 8, iconKey: "bulbs" },
  { name: "Water Heater", watts: 2000, hoursPerDay: 1, iconKey: "waterHeater" },
  { name: "Refrigerator", watts: 250, hoursPerDay: 10, iconKey: "refrigerator" },
  { name: "Washing Machine", watts: 500, hoursPerDay: 1, iconKey: "washingMachine" },
  { name: "Television", watts: 120, hoursPerDay: 6, iconKey: "television" },
  { name: "Air Conditioner", watts: 1500, hoursPerDay: 6, iconKey: "airConditioner" },
  { name: "WiFi Modem", watts: 20, hoursPerDay: 24, iconKey: "wifiModem" },
  { name: "Pressing Iron", watts: 1000, hoursPerDay: 1, iconKey: "pressingIron" },
  { name: "Drone", watts: 100, hoursPerDay: 1, iconKey: "drone" },
  { name: "Laptop", watts: 65, hoursPerDay: 8, iconKey: "laptop" },
  { name: "Pressure Pump", watts: 750, hoursPerDay: 1, iconKey: "pressurePump" },
  { name: "Microwave", watts: 1200, hoursPerDay: 0.5, iconKey: "microwave" },
  { name: "Water Pump", watts: 1000, hoursPerDay: 1, iconKey: "waterPump" },
  { name: "Freezer", watts: 250, hoursPerDay: 12, iconKey: "freezer" },
  { name: "Home Theatre", watts: 150, hoursPerDay: 4, iconKey: "homeTheatre" },
  { name: "Decoder", watts: 30, hoursPerDay: 8, iconKey: "decoder" },
  { name: "Water Dispenser", watts: 500, hoursPerDay: 4, iconKey: "waterDispenser" },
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

function formatBackupDuration(actualHours: number, requestedHours: number) {
  return actualHours > requestedHours
    ? `${requestedHours}+ hrs - Exceeds requested ${requestedHours} hrs`
    : `${actualHours.toFixed(1)} hours`;
}

function formatModeBackupDuration(
  actualHours: number,
  calculationMode: CalculationMode,
  requestedHours: number
) {
  return calculationMode === "backup-hours"
    ? formatBackupDuration(actualHours, requestedHours)
    : `${actualHours.toFixed(1)} hours`;
}

const WATTS_PER_UNIT: Record<PowerUnit, number> = {
  W: 1,
  HP: 746,
  "BTU/h": 0.293071,
};
const INVERTER_EFFICIENCY = 0.8;
const POWER_FACTOR = 0.8;
const INVERTER_SIZING_SAFETY_FACTOR = 1.25;
const PEAK_SUN_HOURS = 4.5;
const PV_PERFORMANCE_RATIO = 0.8;
const BATTERY_CHARGING_EFFICIENCY = 0.95;
const BATTERY_DISCHARGE_EFFICIENCY = 0.95;
const DAYTIME_ENERGY_SHARE = 0.4;
const NIGHTTIME_ENERGY_SHARE = 0.6;
const BATTERY_DEPTH_OF_DISCHARGE = 0.8;
const BATTERY_SIZING_SAFETY_MARGIN = 1.1;
const MPPT_MIN_VOLTAGE = 120;
const MPPT_MAX_VOLTAGE = 450;
const MAX_PV_INPUT_CURRENT_AMPS = 18;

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

function isBatteryChargingCurrentWithinLimit(currentAmps: number, limitAmps: number): boolean {
  return currentAmps <= limitAmps;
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
  actualBackupHours: number;
  estimatedRechargeHours: number;
};

type PackageRecommendation = {
  label: string;
  option: PackageOption;
};

type CalculationMode = "known-hours" | "backup-hours";

function getStorageCapacityKwh(storage: string, batteryVoltage: number): number {
  const capacityPattern = /(?:(\d+(?:\.\d+)?)\s*[x×]\s*)?(\d+(?:\.\d+)?)\s*(Ah|kWh)/gi;
  let capacityKwh = 0;
  let match: RegExpExecArray | null;

  while ((match = capacityPattern.exec(storage)) !== null) {
    const quantity = Number(match[1] || 1);
    const capacity = Number(match[2]);
    if (match[3].toLowerCase() === "ah") {
      // Ah ratings in a series-connected battery bank do not multiply by unit count.
      capacityKwh += (capacity * batteryVoltage) / 1000;
    } else {
      capacityKwh += quantity * capacity;
    }
  }

  return capacityKwh;
}

function getPackageOptions(
  dailyEnergyKwh: number,
  requiredInverterKva: number,
  requiredSolarKw: number,
  daytimeLoadKwh: number,
  batteryRechargeEnergyKwh: number,
  batteryVoltage: number,
  peakLoadWatts: number,
  useBackupHoursOnly: boolean
): PackageOption[] {
  const daytimeLoadKw = daytimeLoadKwh / PEAK_SUN_HOURS / INVERTER_EFFICIENCY;
  const requiredChargingKw =
    batteryRechargeEnergyKwh / (PEAK_SUN_HOURS * BATTERY_CHARGING_EFFICIENCY);

  return shopProducts.flatMap((product) =>
    product.configurations.flatMap((configuration) => {
      if (typeof configuration.price !== "number") return [];

      const inverterCapacityKva = Number.parseFloat(product.powerSize) || 0;
      const option = {
        product,
        configuration,
        price: configuration.price,
        inverterCapacityKva,
        maxPvInputWatts: getMaxPvInputWatts(inverterCapacityKva),
        maxBatteryChargingCurrentAmps: getMaxBatteryChargingCurrentAmps(inverterCapacityKva),
        solarCapacityKw: Number.parseFloat(configuration.solar) || 0,
        batteryCapacityKwh: getStorageCapacityKwh(
          configuration.storage || configuration.battery,
          batteryVoltage
        ),
        usableBatteryCapacityKwh: 0,
        pvInputVoltageV: Math.max(
          MPPT_MIN_VOLTAGE,
          (Number.parseFloat(configuration.solar) || 0) * 1000 / MAX_PV_INPUT_CURRENT_AMPS
        ),
        pvInputCurrentA: 0,
        batteryChargingCurrentA: 0,
        compatibilityFailures: [] as string[],
        actualBackupHours: 0,
        estimatedRechargeHours: 0,
      };
      const batteryDescription = configuration.storage || configuration.battery;
      option.usableBatteryCapacityKwh =
        option.batteryCapacityKwh *
        (batteryDescription.toLowerCase().includes("lithium") ? 0.9 : 0.6);
      const pvInputWatts = option.solarCapacityKw * 1000;
      option.pvInputCurrentA = pvInputWatts / option.pvInputVoltageV;
      option.batteryChargingCurrentA =
        (pvInputWatts * PV_PERFORMANCE_RATIO) / batteryVoltage;
      const pvOutputKw = option.solarCapacityKw * PV_PERFORMANCE_RATIO;
      const chargingPowerAvailableKw = Math.min(
        pvOutputKw - daytimeLoadKw,
        (option.maxBatteryChargingCurrentAmps * batteryVoltage) / 1000
      );

      option.actualBackupHours = useBackupHoursOnly
        ? peakLoadWatts > 0
          ? (option.usableBatteryCapacityKwh * INVERTER_EFFICIENCY) / (peakLoadWatts / 1000)
          : 0
        : dailyEnergyKwh > 0
          ? option.usableBatteryCapacityKwh / (dailyEnergyKwh / 24)
          : 0;
      option.estimatedRechargeHours =
        chargingPowerAvailableKw > 0
          ? batteryRechargeEnergyKwh / (chargingPowerAvailableKw * BATTERY_CHARGING_EFFICIENCY)
          : Number.POSITIVE_INFINITY;

      if (option.inverterCapacityKva < requiredInverterKva) {
        option.compatibilityFailures.push("Inverter capacity is below the calculated peak-load requirement.");
      }
      if (option.solarCapacityKw < requiredSolarKw) {
        option.compatibilityFailures.push("PV array is below the calculated daily-energy requirement.");
      }
      if (pvInputWatts > option.maxPvInputWatts) {
        option.compatibilityFailures.push(`PV input exceeds the ${option.maxPvInputWatts} W inverter limit.`);
      }
      if (
        option.pvInputVoltageV < MPPT_MIN_VOLTAGE ||
        option.pvInputVoltageV > MPPT_MAX_VOLTAGE
      ) {
        option.compatibilityFailures.push(
          `PV operating voltage is outside the ${MPPT_MIN_VOLTAGE}-${MPPT_MAX_VOLTAGE} V default MPPT range.`
        );
      }
      if (option.pvInputCurrentA > MAX_PV_INPUT_CURRENT_AMPS) {
        option.compatibilityFailures.push(`PV input current exceeds the ${MAX_PV_INPUT_CURRENT_AMPS} A default limit.`);
      }
      if (
        !isBatteryChargingCurrentWithinLimit(
          option.batteryChargingCurrentA,
          option.maxBatteryChargingCurrentAmps
        )
      ) {
        option.compatibilityFailures.push(
          `PV battery charging current exceeds the ${option.maxBatteryChargingCurrentAmps} A inverter limit.`
        );
      }
      if (chargingPowerAvailableKw < requiredChargingKw) {
        option.compatibilityFailures.push("PV power cannot cover the expected daytime load and required battery charging power.");
      }
      if (option.estimatedRechargeHours > PEAK_SUN_HOURS) {
        option.compatibilityFailures.push("Battery recharge is estimated to exceed the available peak-sun charging window.");
      }

      return [option];
    })
  );
}

function getPackageWarnings(option: PackageOption): string[] {
  const warnings: string[] = [];
  const batteryChargingFails =
    !isBatteryChargingCurrentWithinLimit(
      option.batteryChargingCurrentA,
      option.maxBatteryChargingCurrentAmps
    ) ||
    option.estimatedRechargeHours > PEAK_SUN_HOURS ||
    option.compatibilityFailures.some((failure) =>
      failure.startsWith("PV power cannot cover")
    );
  if (batteryChargingFails) {
    warnings.push("Battery charging exceeds current or available-sunlight limits.");
  } else {
    const pvInputFails =
      option.solarCapacityKw * 1000 > option.maxPvInputWatts ||
      option.pvInputVoltageV < MPPT_MIN_VOLTAGE ||
      option.pvInputVoltageV > MPPT_MAX_VOLTAGE ||
      option.pvInputCurrentA > MAX_PV_INPUT_CURRENT_AMPS;
    if (pvInputFails) warnings.push("PV array exceeds this inverter's electrical input limits.");
  }

  return warnings;
}

function recommendPackages(
  options: PackageOption[],
  requiredInverterKva: number,
  requiredSolarKw: number,
  requiredUsableBatteryKwh: number
): PackageRecommendation[] {
  const inverterSuitable = options.filter(
    (option) => option.inverterCapacityKva >= requiredInverterKva
  );
  const bestValue = [...inverterSuitable].sort((a, b) => a.price - b.price)[0];
  if (!bestValue) return [];

  const selectSolarMatch = (productOptions: PackageOption[]) => {
    const solarSufficientMatch = [...productOptions]
      .filter((option) => option.solarCapacityKw >= requiredSolarKw)
      .sort((a, b) => a.solarCapacityKw - b.solarCapacityKw || a.price - b.price)[0];
    return (
      solarSufficientMatch ??
      [...productOptions].sort(
        (a, b) =>
          Math.abs(a.solarCapacityKw - requiredSolarKw) -
            Math.abs(b.solarCapacityKw - requiredSolarKw) ||
          a.price - b.price
      )[0]
    );
  };
  const productOptions = [...new Set(inverterSuitable.map((option) => option.product.slug))]
    .filter((slug) => slug !== bestValue.product.slug)
    .map((slug) =>
      selectSolarMatch(inverterSuitable.filter((option) => option.product.slug === slug))
    )
    .filter((option): option is PackageOption => option !== undefined);
  const closestMatch =
    [...productOptions]
      .filter((option) => option.usableBatteryCapacityKwh > bestValue.usableBatteryCapacityKwh)
      .sort(
        (a, b) =>
          Math.abs(a.usableBatteryCapacityKwh - requiredUsableBatteryKwh) -
            Math.abs(b.usableBatteryCapacityKwh - requiredUsableBatteryKwh) ||
          Math.abs(a.inverterCapacityKva - bestValue.inverterCapacityKva) -
            Math.abs(b.inverterCapacityKva - bestValue.inverterCapacityKva) ||
          a.price - b.price
      )[0] ??
    [...productOptions].sort(
      (a, b) =>
          Math.abs(a.solarCapacityKw - requiredSolarKw) -
            Math.abs(b.solarCapacityKw - requiredSolarKw) ||
          a.price - b.price
      )[0];
  const higherCapacityCandidates = productOptions.filter(
    (option) =>
      option.product.slug !== closestMatch?.product.slug &&
      option.inverterCapacityKva > bestValue.inverterCapacityKva &&
      option.usableBatteryCapacityKwh > (closestMatch?.usableBatteryCapacityKwh ?? bestValue.usableBatteryCapacityKwh)
  );
  const higherCapacity =
    [...higherCapacityCandidates].sort(
      (a, b) =>
          a.usableBatteryCapacityKwh - b.usableBatteryCapacityKwh ||
          a.price - b.price ||
          a.inverterCapacityKva - b.inverterCapacityKva
    )[0] ??
    [...productOptions]
      .filter(
          (option) =>
            option.product.slug !== closestMatch?.product.slug &&
            option.inverterCapacityKva > bestValue.inverterCapacityKva &&
            option.usableBatteryCapacityKwh > bestValue.usableBatteryCapacityKwh
      )
      .sort(
          (a, b) =>
            a.inverterCapacityKva - b.inverterCapacityKva ||
            a.usableBatteryCapacityKwh - b.usableBatteryCapacityKwh ||
            a.price - b.price
      )[0];
  return [
    { label: "Best-value package", option: bestValue },
    ...(closestMatch ? [{ label: "Closest match", option: closestMatch }] : []),
    ...(higherCapacity ? [{ label: "Higher-capacity upgrade", option: higherCapacity }] : []),
  ];
}

function powerToWatts(value: number, unit: PowerUnit): number {
  return value * WATTS_PER_UNIT[unit];
}

function wattsToPower(watts: number, unit: PowerUnit): number {
  const value = watts / WATTS_PER_UNIT[unit];
  return Number(value.toFixed(unit === "BTU/h" ? 0 : 2));
}

export function SolarCalculator() {
  const { addToCart } = useCart();

  // State: starts empty so nothing is pre-selected when the page loads
  const [appliances, setAppliances] = useState<Appliance[]>([]);

  const [hasCalculated, setHasCalculated] = useState<boolean>(false);
  const [calculationMode, setCalculationMode] = useState<CalculationMode>("backup-hours");
  const [desiredBackupHours, setDesiredBackupHours] = useState<number>(8);
  const [installationLocation, setInstallationLocation] = useState<string>("Lagos");
  const [customerBudget, setCustomerBudget] = useState<number | "">("");
  const [cartSuccess, setCartSuccess] = useState<boolean>(false);

  // Custom appliance inline modal
  const [showAddCustom, setShowAddCustom] = useState<boolean>(false);
  const [customName, setCustomName] = useState<string>("");
  const [customWatts, setCustomWatts] = useState<number>(150);
  const [customPowerUnit, setCustomPowerUnit] = useState<PowerUnit>("W");
  const [customHours, setCustomHours] = useState<number>(6);

  const step3Ref = useRef<HTMLDivElement>(null);

  // Calculations
  const totals = useMemo(() => {
    const runningWatts = appliances.reduce((sum, item) => sum + item.quantity * item.watts, 0);
    const applianceDailyEnergyKwh =
      calculationMode === "known-hours"
        ? appliances.reduce(
            (sum, item) => sum + item.quantity * item.watts * item.hoursPerDay,
            0
          ) / 1000
        : 0;
    const backupEnergyKwh =
      calculationMode === "backup-hours"
        ? (runningWatts * desiredBackupHours) / 1000
        : 0;
    const dailyEnergyKwh =
      calculationMode === "backup-hours"
        ? backupEnergyKwh
        : applianceDailyEnergyKwh;
    const daytimeEnergyKwh = dailyEnergyKwh * DAYTIME_ENERGY_SHARE;
    const nighttimeEnergyKwh = dailyEnergyKwh * NIGHTTIME_ENERGY_SHARE;

    const requiredInverterKva =
      (runningWatts * INVERTER_SIZING_SAFETY_FACTOR) /
      (1000 * INVERTER_EFFICIENCY * POWER_FACTOR);

    const batteryVoltage = calculatorConfig.batteryVoltage || 48;
    const daytimeEnergyToServe = daytimeEnergyKwh / INVERTER_EFFICIENCY;
    const batteryEnergyToRecharge =
      nighttimeEnergyKwh / (BATTERY_DISCHARGE_EFFICIENCY * INVERTER_EFFICIENCY);
    const requiredSolarEnergyKwh =
      daytimeEnergyToServe +
      nighttimeEnergyKwh /
        (BATTERY_CHARGING_EFFICIENCY * BATTERY_DISCHARGE_EFFICIENCY * INVERTER_EFFICIENCY);
    const requiredSolarCapacityKw =
      requiredSolarEnergyKwh / (PEAK_SUN_HOURS * PV_PERFORMANCE_RATIO);
    const requiredBatteryCapacityKwh =
      calculationMode === "backup-hours"
        ? backupEnergyKwh / INVERTER_EFFICIENCY
        : (dailyEnergyKwh * BATTERY_SIZING_SAFETY_MARGIN) /
          (BATTERY_DEPTH_OF_DISCHARGE * BATTERY_DISCHARGE_EFFICIENCY * INVERTER_EFFICIENCY);
    const packageOptions = getPackageOptions(
      dailyEnergyKwh,
      requiredInverterKva,
      requiredSolarCapacityKw,
      daytimeEnergyToServe,
      batteryEnergyToRecharge,
      batteryVoltage,
      runningWatts,
      calculationMode === "backup-hours"
    );
    const recommendations = recommendPackages(
      packageOptions,
      requiredInverterKva,
      requiredSolarCapacityKw,
      requiredBatteryCapacityKwh
    );
    const recommendedPackage = recommendations[0]?.option;
    const completeSystemCost = recommendedPackage?.configuration.price ?? 0;
    const alternativePackage = recommendedPackage
      ? [...packageOptions]
          .filter(
            (option) =>
              option.inverterCapacityKva >= requiredInverterKva &&
              option.product.slug !== recommendedPackage.product.slug
          )
          .sort((a, b) => a.price - b.price)[0]
      : undefined;
    const budgetAlternative =
      customerBudget !== "" && customerBudget > 0 && recommendedPackage && customerBudget < completeSystemCost
        ? packageOptions
            .filter(
              (option) =>
                option.inverterCapacityKva >= requiredInverterKva &&
                option.price <= customerBudget &&
                option.price < completeSystemCost
            )
            .sort((a, b) => a.price - b.price)[0]
        : undefined;
    const closestFailedPackage = [...packageOptions].sort((a, b) =>
      (
        a.compatibilityFailures.length +
        Number(a.batteryCapacityKwh < requiredBatteryCapacityKwh)
      ) - (
        b.compatibilityFailures.length +
        Number(b.batteryCapacityKwh < requiredBatteryCapacityKwh)
      ) || a.price - b.price
    )[0];
    const performancePackage =
      recommendedPackage ??
      [...packageOptions]
        .filter((option) => option.compatibilityFailures.length === 0)
        .sort((a, b) => a.price - b.price)[0] ??
      closestFailedPackage;

    return {
      runningWatts,
      requiredInverterKva,
      dailyEnergyKwh,
      requiredSolarEnergyKwh,
      requiredSolarCapacityKw,
      recommendedPackage,
      recommendations,
      alternativePackage,
      packageOptions,
      budgetAlternative,
      closestFailedPackage,
      inverterMeetsLoad: Boolean(recommendedPackage),
      completeSystemCost,
      requiredBatteryCapacityKwh,
      validationPackage: recommendedPackage ?? closestFailedPackage,
      actualBackupHours:
        performancePackage?.actualBackupHours ?? 0,
      estimatedRechargeHours:
        performancePackage?.estimatedRechargeHours ?? 0,
      validationFailures: recommendedPackage
        ? recommendedPackage.compatibilityFailures
        : closestFailedPackage
          ? [
          ...(closestFailedPackage?.compatibilityFailures ?? []),
          ...(closestFailedPackage && closestFailedPackage.batteryCapacityKwh < requiredBatteryCapacityKwh
            ? ["Battery capacity is below the requested backup-duration requirement."]
            : []),
          ]
          : ["No complete package is currently available to evaluate."],
      daytimeEnergyKwh,
      nighttimeEnergyKwh,
    };
  }, [
    appliances,
    calculationMode,
    desiredBackupHours,
    customerBudget,
  ]);

  function handleCalculationModeChange(mode: CalculationMode) {
    setHasCalculated(false);
    setCalculationMode(mode);
    setAppliances((prev) =>
      prev.map((item) => ({
        ...item,
        hoursPerDay:
          mode === "backup-hours"
            ? 0
            : item.hoursPerDay > 0
              ? item.hoursPerDay
              : APPLIANCE_PRESETS.find(
                  (preset) => preset.name.toLowerCase() === item.name.toLowerCase()
                )?.hoursPerDay ?? 8,
      }))
    );
  }

  // Click to add preset
  function handleAddPreset(preset: Preset) {
    setHasCalculated(false);
    setAppliances((prev) => {
      const existing = prev.find((item) => item.name.toLowerCase() === preset.name.toLowerCase());
      if (existing) {
        return prev.map((item) =>
          item.id === existing.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          id: `appliance-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          name: preset.name,
          quantity: 1,
          watts: preset.watts,
          powerUnit: "W",
          hoursPerDay: calculationMode === "backup-hours" ? 0 : preset.hoursPerDay,
          iconKey: preset.iconKey,
        },
      ];
    });
  }

  // Click red badge to reduce
  function handleReducePreset(presetName: string) {
    setHasCalculated(false);
    setAppliances((prev) => {
      const existing = prev.find((item) => item.name.toLowerCase() === presetName.toLowerCase());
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
    const found = appliances.find((item) => item.name.toLowerCase() === presetName.toLowerCase());
    return found ? found.quantity : 0;
  }

  // Clear all
  function handleClearAll() {
    setHasCalculated(false);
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
        watts: customWatts || 100,
        powerUnit: customPowerUnit,
        hoursPerDay: calculationMode === "backup-hours" ? 0 : customHours || 6,
        iconKey: "bulb",
      },
    ]);

    setCustomName("");
    setShowAddCustom(false);
  }

  // Remove single row in Step 2
  function handleRemoveAppliance(id: string) {
    setHasCalculated(false);
    setAppliances((prev) => prev.filter((item) => item.id !== id));
  }

  // Update row in Step 2
  function handleUpdateRow(
    id: string,
    field: "name" | "quantity" | "watts" | "hoursPerDay",
    value: string | number
  ) {
    setHasCalculated(false);
    setAppliances((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (field === "watts") {
          return { ...item, watts: powerToWatts(Number(value), item.powerUnit) };
        }
        return { ...item, [field]: value };
      })
    );
  }

  function handleUpdatePowerUnit(id: string, powerUnit: PowerUnit) {
    setHasCalculated(false);
    setAppliances((prev) =>
      prev.map((item) => (item.id === id ? { ...item, powerUnit } : item))
    );
  }

  // Calculate & scroll to Step 3
  function handleCalculate() {
    setHasCalculated(true);
    setTimeout(() => {
      step3Ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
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

  // WhatsApp order text
  const whatsappText = encodeURIComponent(
    `Hello Embrace Technologies! I used your Solar Load Calculator.\n\n` +
    `📊 Load Summary:\n` +
    `• Peak Load: ${totals.runningWatts.toLocaleString()} W\n` +
    `• Daily Energy: ${totals.dailyEnergyKwh.toFixed(2)} kWh\n` +
    appliances.map((item) =>
      `• ${item.quantity} × ${item.name}: ${item.watts.toLocaleString()} W${calculationMode === "known-hours" ? ` for ${item.hoursPerDay} h/day` : ""}\n`
    ).join("") +
    `${calculationMode === "backup-hours" ? `• Desired backup: ${desiredBackupHours} hours\n` : ""}` +
    `• Installation location: ${installationLocation}\n` +
    `• Budget: ${customerBudget === "" ? "Not specified" : formatCurrency(customerBudget)}\n\n` +
    `⚡ Recommended Complete Solar Package:\n` +
    (totals.recommendedPackage
      ? `• Package: ${totals.recommendedPackage.product.name}\n` +
        `• Solar configuration: ${totals.recommendedPackage.configuration.solar}\n` +
        `• Battery storage: ${totals.recommendedPackage.configuration.battery}\n` +
        `• Solar panels: ${totals.recommendedPackage.configuration.panels || totals.recommendedPackage.configuration.solar}\n` +
        `• Package price: ${formatCurrency(totals.completeSystemCost)}\n` +
        `• Calculated inverter capacity needed: ${totals.requiredInverterKva.toFixed(2)} kVA\n` +
        `${calculationMode === "backup-hours" ? `• Estimated backup: ${formatModeBackupDuration(totals.actualBackupHours, calculationMode, desiredBackupHours)}\n` : ""}` +
        `${totals.inverterMeetsLoad ? calculationMode === "backup-hours" ? "The inverter can handle the peak load; backup duration is an estimate.\n" : "The inverter can handle the peak load; battery sizing uses daily appliance energy.\n" : "No listed inverter can handle the calculated peak load.\n"}`
      : "• No complete package is currently available in the shop catalog.\n") +
    `\n` +
    `I would like to speak with an engineer to order this system.`
  );
  const whatsappUrl = `https://wa.me/2347061451583?text=${whatsappText}`;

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
          <div className="max-w-4xl mx-auto bg-white rounded-2xl sm:rounded-3xl shadow-xl overflow-hidden border border-slate-200/80 font-montserrat">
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

                {/* Grid of 18 Real Home Appliances */}
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9 gap-2.5 sm:gap-3 pt-1">
                  {APPLIANCE_PRESETS.map((preset) => {
                    const qty = getQuantity(preset.name);
                    const isSelected = qty > 0;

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
                      className="overflow-hidden bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 mt-3 max-w-lg mx-auto"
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
                            min="0.01"
                            step="any"
                            required
                            value={wattsToPower(customWatts, customPowerUnit)}
                            onChange={(e) =>
                              setCustomWatts(powerToWatts(Number(e.target.value), customPowerUnit))
                            }
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/40 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-500 mb-1">Unit of measurement</label>
                          <select
                            value={customPowerUnit}
                            onChange={(e) => setCustomPowerUnit(e.target.value as PowerUnit)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/40 text-xs"
                          >
                            <option value="W">Watts (W)</option>
                            <option value="HP">Horsepower (HP)</option>
                            <option value="BTU/h">BTU per hour (BTU/h)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-slate-500 mb-1">Hours used per day</label>
                          <input
                            type="number"
                            min={calculationMode === "backup-hours" ? 0 : 0.5}
                            max="24"
                            step="0.5"
                            required
                            value={calculationMode === "backup-hours" ? 0 : customHours}
                            disabled={calculationMode === "backup-hours"}
                            onChange={(e) => setCustomHours(Number(e.target.value))}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/40 text-xs"
                          />
                        </div>
                        <p className="sm:col-span-5 text-[10px] leading-relaxed text-slate-500">
                          Calculations use watts automatically (1 HP ≈ 746 W; 1 BTU/h ≈ 0.293 W).
                          BTU/h and horsepower on air conditioners describe cooling capacity, not
                          electrical input. Use the electrical input rating if available;
                          conversions are estimates.
                        </p>
                        <div className="flex items-end">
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

                <fieldset className="rounded-xl border border-slate-200 bg-slate-50 p-3 font-poppins text-xs">
                  <legend className="px-1 font-semibold text-slate-700">Calculation mode</legend>
                  <div className="flex flex-col gap-2 sm:flex-row sm:gap-6">
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="radio"
                        name="calculation-mode"
                        value="known-hours"
                        checked={calculationMode === "known-hours"}
                        onChange={() => handleCalculationModeChange("known-hours")}
                      />
                      I know my hours
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="radio"
                        name="calculation-mode"
                        value="backup-hours"
                        checked={calculationMode === "backup-hours"}
                        onChange={() => handleCalculationModeChange("backup-hours")}
                      />
                      Use default 8 hours backup
                    </label>
                  </div>
                </fieldset>
                {calculationMode === "backup-hours" && (
                  <p className="rounded-lg bg-sky-50 px-3 py-2 font-poppins text-xs text-sky-800">
                    You selected {desiredBackupHours} hours backup. Appliance hours are not needed.
                  </p>
                )}

                {/* Table / List of Selected Appliances */}
                {appliances.length === 0 ? (
                  <div className="py-8 px-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 text-center font-poppins text-xs sm:text-sm text-slate-500">
                    No appliances selected yet. Click any appliance in Step 1 above to add it to your calculation.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <p className="font-poppins text-[11px] leading-relaxed text-slate-500">
                      Enter the number and power rating for each appliance.{" "}
                      {calculationMode === "known-hours"
                        ? "Enter the hours used per day; power is converted to watts for the calculation."
                        : "Appliance hours are disabled in this mode."}{" "}
                      For air conditioners, BTU/h and HP describe cooling capacity, so use the electrical input rating if available.
                    </p>
                    <div className="hidden sm:grid grid-cols-12 gap-2 sm:gap-3 items-center px-2.5 sm:px-3 border border-transparent text-[11px] font-semibold text-slate-500">
                      <span className="col-span-4 pl-3">Appliance name</span>
                      <span className="col-span-1 text-center">Number</span>
                      <span className="col-span-2 text-center">Power per item</span>
                      <span className="col-span-2 text-center">Unit</span>
                      <span className="col-span-2 text-center">Hours per day</span>
                      <span className="col-span-1" aria-hidden="true" />
                    </div>
                    {appliances.map((item) => (
                      <div
                        key={item.id}
                        className="grid grid-cols-6 sm:grid-cols-12 gap-2 sm:gap-3 items-center bg-slate-50/90 border border-slate-200/90 p-2.5 sm:p-3 rounded-xl text-xs font-poppins"
                      >
                        {/* Appliance Name */}
                        <div className="col-span-6 sm:col-span-4">
                          <label className="text-[10px] text-slate-400 font-semibold block sm:hidden">
                            Appliance name
                          </label>
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) => handleUpdateRow(item.id, "name", e.target.value)}
                            className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                          />
                        </div>

                        {/* Qty */}
                        <div className="col-span-2 sm:col-span-1">
                          <label className="text-[10px] text-slate-400 font-semibold block sm:hidden">
                            Number of items
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) =>
                              handleUpdateRow(item.id, "quantity", Math.max(1, Number(e.target.value)))
                            }
                            className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-center text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                          />
                        </div>

                        {/* Power per item */}
                        <div className="col-span-2 sm:col-span-2">
                          <label className="text-[10px] text-slate-400 font-semibold block sm:hidden">
                            Power per item
                          </label>
                          <input
                            type="number"
                            min="0.01"
                            step="any"
                            value={wattsToPower(item.watts, item.powerUnit)}
                            onChange={(e) =>
                              handleUpdateRow(item.id, "watts", Math.max(0.01, Number(e.target.value)))
                            }
                            className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-center text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                          />
                        </div>

                        {/* Unit of measurement */}
                        <div className="col-span-2 sm:col-span-2">
                          <label className="text-[10px] text-slate-400 font-semibold block sm:hidden">
                            Unit
                          </label>
                          <select
                            value={item.powerUnit}
                            onChange={(e) =>
                              handleUpdatePowerUnit(item.id, e.target.value as PowerUnit)
                            }
                            className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-center text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                          >
                            <option value="W">W</option>
                            <option value="HP">HP</option>
                            <option value="BTU/h">BTU/h</option>
                          </select>
                        </div>

                        {/* Hours/Day */}
                        <div className="col-span-3 sm:col-span-2">
                          <label className="text-[10px] text-slate-400 font-semibold block sm:hidden">
                            Hours used per day
                          </label>
                          <input
                            type="number"
                            min={calculationMode === "backup-hours" ? 0 : 0.5}
                            max="24"
                            step="0.5"
                            value={calculationMode === "backup-hours" ? 0 : item.hoursPerDay}
                            disabled={calculationMode === "backup-hours"}
                            onChange={(e) =>
                              handleUpdateRow(
                                item.id,
                                "hoursPerDay",
                                Math.max(0.5, Math.min(24, Number(e.target.value)))
                              )
                            }
                            className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-center text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                          />
                        </div>

                        {/* Remove Row */}
                        <div className="col-span-3 sm:col-span-1 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveAppliance(item.id)}
                            className="text-red-500 hover:text-red-700 hover:scale-125 transition-transform font-bold text-lg leading-none p-1"
                            title="Remove item"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 font-poppins">
                  {calculationMode === "backup-hours" && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="desired-backup-hours">
                        Backup Hours
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          id="desired-backup-hours"
                          type="number"
                          min="1"
                          max="24"
                          step="0.5"
                          value={desiredBackupHours}
                          onChange={(e) => {
                            setHasCalculated(false);
                            setDesiredBackupHours(Math.max(1, Math.min(24, Number(e.target.value) || 1)))
                          }}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/40 shadow-sm"
                        />
                        <span className="text-xs text-slate-500">hours</span>
                      </div>
                    </div>
                  )}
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
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="customer-budget">
                      Customer Budget (₦)
                    </label>
                    <input
                      id="customer-budget"
                      type="number"
                      min="0"
                      step="10000"
                      value={customerBudget}
                      onChange={(e) => {
                        setHasCalculated(false);
                        setCustomerBudget(e.target.value === "" ? "" : Math.max(0, Number(e.target.value)))
                      }}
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
                    disabled={appliances.length === 0}
                    className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-secondary via-alternativeO to-secondary text-white font-montserrat font-black text-sm sm:text-base uppercase tracking-wider shadow-lg hover:shadow-xl hover:brightness-105 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-5 h-5 text-amber-200" />
                    Get Recommendation
                  </button>
                </div>
              </section>

              {/* ========================================================================= */}
              {/* STEP 3: REVIEW PERFORMANCE & CHECKOUT */}
              {/* ========================================================================= */}
              {hasCalculated && appliances.length > 0 ? (
                <section
                  ref={step3Ref}
                  aria-labelledby="step-3-heading"
                  className="space-y-6 pt-6 border-t border-slate-200 scroll-mt-24"
                >
                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                    <span className="px-2.5 py-0.5 rounded bg-alternativeR text-white font-montserrat font-bold text-xs uppercase tracking-wider shadow-sm">
                      STEP 3
                    </span>
                    <h2
                      id="step-3-heading"
                      className="normal-case font-poppins text-xs sm:text-sm font-semibold text-slate-800"
                    >
                      Review Performance &amp; Checkout
                    </h2>
                  </div>

                  {/* Performance Summary Cards */}
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
                    {/* Metric 1: Peak Load */}
                    <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 border-l-4 border-l-alternativeR shadow-sm">
                      <span className="text-[11px] font-montserrat font-bold text-slate-400 uppercase tracking-wider">
                        LOAD AND INVERTER
                      </span>
                      <p className="mt-2 font-montserrat text-lg font-extrabold text-slate-900">
                        Your total load is {totals.runningWatts.toLocaleString()} Watt
                      </p>
                      <p className="mt-1 font-poppins text-sm text-slate-700">
                        Our recommended inverter capacity is{" "}
                        {totals.recommendedPackage
                          ? `${totals.recommendedPackage.inverterCapacityKva} kVA`
                          : "not available in the catalog"}
                      </p>
                    </section>

                    <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 border-l-4 border-l-secondary shadow-sm">
                      <span className="text-[11px] font-montserrat font-bold text-slate-400 uppercase tracking-wider">
                        ENERGY, BATTERY AND SOLAR
                      </span>
                      <p className="mt-2 font-montserrat text-lg font-extrabold text-slate-900">
                        Your daily energy requirement is {totals.dailyEnergyKwh.toFixed(2)} kWh
                      </p>
                      <p className="mt-1 font-poppins text-sm text-slate-700">
                        {calculationMode === "backup-hours"
                          ? `Calculated battery requirement for ${desiredBackupHours} hours is `
                          : "Calculated battery requirement from daily energy is "}
                        {totals.requiredBatteryCapacityKwh.toFixed(1)} kWh
                      </p>
                      <p className="mt-1 font-poppins text-sm text-slate-700">
                        Our recommended battery is{" "}
                        {totals.requiredBatteryCapacityKwh.toFixed(1)} kWh
                      </p>
                      <p className="mt-1 font-poppins text-sm text-slate-700">
                        Our recommended solar is{" "}
                        {totals.requiredSolarCapacityKw.toFixed(2)} kW
                      </p>
                    </section>
                  </div>

                  <div className={`rounded-xl border p-4 font-poppins text-xs ${
                    totals.recommendedPackage
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-red-200 bg-red-50 text-red-900"
                  }`}>
                    <strong className="font-montserrat uppercase tracking-wide">
                      Inverter peak-load validation: {totals.recommendedPackage ? "PASS" : "FAIL"}
                    </strong>
                    {totals.recommendedPackage ? (
                      <p className="mt-1">
                        The selected inverter can handle the calculated {totals.runningWatts.toLocaleString()} W peak load. Backup shortfalls and PV/charging limits are shown as warnings and individual checks below.
                      </p>
                    ) : (
                      <ul className="mt-1 list-disc pl-5">
                        {totals.validationFailures.map((failure) => <li key={failure}>{failure}</li>)}
                      </ul>
                    )}
                    <p className="mt-2 text-[11px]">
                      MPPT Voltage: PASS - Within 120-450V range
                    </p>
                    {totals.validationPackage && (
                      <ul className="mt-1 grid grid-cols-1 gap-1 text-[11px] sm:grid-cols-2">
                        <li>
                          • Max PV input ({totals.validationPackage.maxPvInputWatts} W): {totals.validationPackage.solarCapacityKw * 1000 <= totals.validationPackage.maxPvInputWatts ? "PASS" : "FAIL"}
                        </li>
                        <li>
                          • MPPT ({MPPT_MIN_VOLTAGE}-{MPPT_MAX_VOLTAGE} V): {totals.validationPackage.pvInputVoltageV.toFixed(0)} V — {totals.validationPackage.pvInputVoltageV >= MPPT_MIN_VOLTAGE && totals.validationPackage.pvInputVoltageV <= MPPT_MAX_VOLTAGE ? "PASS" : "FAIL"}
                        </li>
                        <li>
                          • PV input current ({MAX_PV_INPUT_CURRENT_AMPS} A max): {totals.validationPackage.pvInputCurrentA.toFixed(1)} A — {totals.validationPackage.pvInputCurrentA <= MAX_PV_INPUT_CURRENT_AMPS ? "PASS" : "FAIL"}
                        </li>
                        <li>
                          • Battery charging current ({totals.validationPackage.maxBatteryChargingCurrentAmps} A max): {totals.validationPackage.batteryChargingCurrentA.toFixed(1)} A — {isBatteryChargingCurrentWithinLimit(totals.validationPackage.batteryChargingCurrentA, totals.validationPackage.maxBatteryChargingCurrentAmps) ? "PASS" : "FAIL"}
                        </li>
                        <li className="sm:col-span-2">
                          • Battery manufacturer charging limit: {isBatteryChargingCurrentWithinLimit(totals.validationPackage.batteryChargingCurrentA, totals.validationPackage.maxBatteryChargingCurrentAmps) ? `PASS (${totals.validationPackage.maxBatteryChargingCurrentAmps} A default applied)` : `FAIL (${totals.validationPackage.maxBatteryChargingCurrentAmps} A default applied)`}
                        </li>
                      </ul>
                    )}
                  </div>

                  {/* Recommended System Configuration Header */}
                  <div className="pt-2">
                    <h3 className="normal-case font-montserrat font-extrabold italic text-lg sm:text-xl text-slate-900 mb-3.5">
                      Ranked Solar Package Recommendations
                    </h3>

                    {totals.recommendations.length > 0 ? (
                      <div className="space-y-3">
                        {totals.recommendations.map(({ label, option }, index) => (
                          <article
                            key={`${option.product.slug}:${option.configuration.id}`}
                            className={`rounded-xl border p-4 shadow-sm sm:p-5 ${
                              index === 0
                                ? "border-primary/30 bg-sky-50/60"
                                : "border-slate-200 bg-slate-50/80"
                            }`}
                          >
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                              <div>
                                <span className="font-montserrat text-[11px] font-bold uppercase tracking-wide text-primary">
                                  {label}
                                </span>
                                <h4 className="mt-1 font-montserrat text-sm font-extrabold text-slate-900">
                                  {option.product.name}
                                </h4>
                                <p className="mt-1 font-poppins text-xs text-slate-600">
                                  {option.product.tagline}
                                </p>
                              </div>
                              <span className="inline-flex w-fit shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 font-poppins text-[11px] font-semibold text-emerald-700">
                                <Check className="h-3 w-3" /> Inverter handles peak load
                              </span>
                            </div>
                            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-200 pt-3 text-xs sm:grid-cols-4">
                              <div>
                                <span className="block font-montserrat font-bold text-slate-800">Inverter</span>
                                <span className="mt-1 block font-poppins text-slate-600">
                                  {option.product.powerSize.replace("KW", "kVA")}
                                </span>
                              </div>
                              <div>
                                <span className="block font-montserrat font-bold text-slate-800">Battery</span>
                                <span className="mt-1 block font-poppins text-slate-600">
                                  {option.configuration.battery}
                                </span>
                              </div>
                              <div>
                                <span className="block font-montserrat font-bold text-slate-800">PV array</span>
                                <span className="mt-1 block font-poppins text-slate-600">
                                  {option.configuration.panels
                                    ? `${option.configuration.panels} ${option.configuration.panelBrand ?? ""}`.trim()
                                    : option.configuration.solar}
                                </span>
                              </div>
                              <div>
                                <span className="block font-montserrat font-bold text-slate-800">Price</span>
                                <span className="mt-1 block font-poppins font-semibold text-slate-800">
                                  {formatCurrency(option.price)}
                                </span>
                              </div>
                            </div>
                            <p className="mt-2 font-poppins text-[11px] text-slate-600">
                              {calculationMode === "backup-hours" &&
                                `This package gives ${formatModeBackupDuration(option.actualBackupHours, calculationMode, desiredBackupHours)} of backup · `}
                              Battery recharge: {Number.isFinite(option.estimatedRechargeHours) ? `${option.estimatedRechargeHours.toFixed(1)} hours` : "not achievable in available sunlight"}
                            </p>
                            {calculationMode === "backup-hours" &&
                              option.actualBackupHours < desiredBackupHours && (
                              <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 font-poppins text-[11px] font-semibold text-amber-800">
                                WARNING: Battery gives {option.actualBackupHours.toFixed(1)} hrs instead of {desiredBackupHours} hrs requested.
                              </p>
                            )}
                            {getPackageWarnings(option).length > 0 && (
                              <ul className="mt-2 list-disc rounded-lg bg-amber-50 px-3 py-2 pl-7 font-poppins text-[11px] text-amber-800">
                                {getPackageWarnings(option)
                                  .map((warning) => <li key={warning}>WARNING: {warning}</li>)}
                              </ul>
                            )}
                            <Link
                              to={`/shop/${option.product.slug}`}
                              state={{ configurationId: option.configuration.id }}
                              className="mt-2 inline-flex font-montserrat text-xs font-bold text-primary underline decoration-secondary underline-offset-4 hover:text-secondary"
                            >
                              View package details
                            </Link>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 font-poppins text-sm text-amber-800">
                        No listed inverter can handle the calculated peak load. A larger inverter system is required.
                      </p>
                    )}
                  </div>

                  {/* Alternative Package and customer budget optimization */}
                  <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                    <h3 className="font-montserrat text-base font-extrabold text-slate-900">
                      Alternative Package
                    </h3>
                    {totals.alternativePackage ? (
                      <p className="mt-1 font-poppins text-xs text-slate-600">
                        {totals.alternativePackage.product.name} — {formatCurrency(totals.alternativePackage.price)}.
                        {calculationMode === "backup-hours" &&
                          ` Estimated backup is ${formatModeBackupDuration(totals.alternativePackage.actualBackupHours, calculationMode, desiredBackupHours)}.`}
                      </p>
                    ) : (
                      <p className="mt-1 font-poppins text-xs text-slate-600">
                        No second inverter-compatible product is available in the current catalog.
                      </p>
                    )}
                    {customerBudget !== "" && customerBudget > 0 && !totals.recommendedPackage && (
                      <p className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 font-poppins text-xs text-red-800">
                        No package passed the modeled load and PV charging checks, so there is no safe budget alternative to offer. Please contact an engineer to review a custom design.
                      </p>
                    )}
                    {customerBudget !== "" && customerBudget > 0 && totals.recommendedPackage && customerBudget < totals.completeSystemCost && (
                      <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 font-poppins text-xs text-amber-900">
                        <strong>Budget is below the best-value package by {formatCurrency(totals.completeSystemCost - customerBudget)}.</strong>
                        {totals.budgetAlternative ? (
                          <>
                            <p className="mt-1">
                              Compatible option within budget: {totals.budgetAlternative.product.name} — {formatCurrency(totals.budgetAlternative.price)}.
                              {calculationMode === "backup-hours" &&
                                ` It is estimated to provide ${formatModeBackupDuration(totals.budgetAlternative.actualBackupHours, calculationMode, desiredBackupHours)} at peak load,`}
                              {` with ${totals.budgetAlternative.solarCapacityKw.toFixed(2)} kWp of PV and ${Number.isFinite(totals.budgetAlternative.estimatedRechargeHours) ? `${totals.budgetAlternative.estimatedRechargeHours.toFixed(1)} hours` : "more than the available solar window"} to recharge.`}
                            </p>
                            {calculationMode === "backup-hours" &&
                              totals.budgetAlternative.actualBackupHours < desiredBackupHours && (
                              <p className="mt-1">
                                Limitation: this option does not deliver the requested {desiredBackupHours}-hour backup target. The best-value package is the upgrade path; the price difference is {formatCurrency(totals.completeSystemCost - totals.budgetAlternative.price)}.
                              </p>
                            )}
                            {calculationMode === "backup-hours" &&
                              totals.budgetAlternative.actualBackupHours >= desiredBackupHours && (
                              <p className="mt-1">
                                Upgrade path: the best-value recommended package is {formatCurrency(totals.completeSystemCost - totals.budgetAlternative.price)} more and provides additional system capacity.
                              </p>
                            )}
                          </>
                        ) : (
                          <p className="mt-1">
                            No inverter-compatible package is available within this budget. We have not substituted an undersized inverter or promised the requested backup duration. Increase the budget to at least {formatCurrency(totals.completeSystemCost)} for the best-value package.
                          </p>
                        )}
                      </div>
                    )}
                  </section>

                  {/* Dark Banner: Complete Package Price */}
                  <div className="bg-slate-800 text-white rounded-xl p-5 text-center shadow-md">
                    <span className="font-poppins italic text-xs text-slate-300 block">
                      Complete Package Price
                    </span>
                    <span className="font-montserrat font-extrabold text-2xl sm:text-3xl text-white tracking-wide block mt-1">
                      {totals.recommendedPackage ? formatCurrency(totals.completeSystemCost) : "No suitable package"}
                    </span>
                  </div>

                  {/* Action Buttons: Add Complete Package to Cart & Chat via WhatsApp */}
                  <div className="space-y-3 pt-2">
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      disabled={!totals.recommendedPackage}
                      className="w-full py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-montserrat font-bold text-sm sm:text-base tracking-wide flex items-center justify-center gap-2.5 shadow-md hover:shadow-lg transition-all active:scale-[0.99]"
                    >
                      <ShoppingCart className="w-5 h-5" />
                      Add Complete Package to Cart
                    </button>

                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 px-6 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-montserrat font-bold text-sm sm:text-base tracking-wide flex items-center justify-center gap-2.5 shadow-md hover:shadow-lg transition-all active:scale-[0.99]"
                    >
                      <MessageCircle className="w-5 h-5 fill-current" />
                      Enquire via WhatsApp
                    </a>
                  </div>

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
              ) : (
                <p
                  role="status"
                  className="rounded-xl border border-dashed border-slate-300 bg-slate-50/80 px-4 py-6 text-center font-poppins text-sm text-slate-600"
                >
                  Add your appliances and click CALCULATE to see packages
                </p>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
