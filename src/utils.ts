/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UnitOfMeasurement, CalculatorSettings, CalculationBreakdown, VinylItem } from './types';

// Constants for converting to meters
export const CONVERSION_TO_METERS: Record<UnitOfMeasurement, number> = {
  [UnitOfMeasurement.METERS]: 1.0,
  [UnitOfMeasurement.MILLIMETERS]: 0.001,
};

// Friendly names for units
export const UNIT_DETAILS = {
  [UnitOfMeasurement.METERS]: { name: 'Meters', plural: 'Meters', abbr: 'm', label: 'm (Meters)' },
  [UnitOfMeasurement.MILLIMETERS]: { name: 'Millimeters', plural: 'Millimeters', abbr: 'mm', label: 'mm (Millimeters)' },
};

export function convertToMeters(value: number, unit: UnitOfMeasurement): number {
  const multiplier = CONVERSION_TO_METERS[unit];
  return value * multiplier;
}

export function convertFromMeters(valueInMeters: number, targetUnit: UnitOfMeasurement): number {
  const multiplier = CONVERSION_TO_METERS[targetUnit];
  return valueInMeters / multiplier;
}

/**
 * Calculates a single block of vinyl cost breakdown
 */
export function calculateItemBreakdown(
  width: number,
  length: number,
  unit: UnitOfMeasurement,
  quantity: number,
  settings: CalculatorSettings
): CalculationBreakdown {
  if (width <= 0 || length <= 0 || quantity <= 0) {
    return {
      rawAreaM2: 0,
      paddedWidthM: 0,
      paddedLengthM: 0,
      paddedAreaM2: 0,
      wasteAreaM2: 0,
      totalAreaWithWasteM2: 0,
      materialCost: 0,
      taxCost: 0,
      finalPrice: 0,
    };
  }

  // 1. Convert core dimensions to meters
  const widthM = convertToMeters(width, unit);
  const lengthM = convertToMeters(length, unit);
  
  // Raw combined area before waste
  const rawAreaM2 = widthM * lengthM * quantity;

  // 2. Add structural dimension padding (for roll edges, bleed, or crop margin)
  // Converting the dimension padding from Centimeters to Meters
  const paddingM = settings.dimensionPaddingCm / 100;
  const paddedWidthM = widthM + (paddingM * 2); // padding adds to both sides
  const paddedLengthM = lengthM + (paddingM * 2);

  const paddedAreaM2 = paddedWidthM * paddedLengthM * quantity;

  // 3. Add waste margin percentage to the padded value
  const wasteAreaM2 = paddedAreaM2 * (settings.wastePercent / 100);
  const totalAreaWithWasteM2 = paddedAreaM2 + wasteAreaM2;

  // 4. Calculate material base cost
  const materialCost = totalAreaWithWasteM2 * settings.pricePerSqM;

  // 5. Tax / VAT Calculations
  const taxCost = materialCost * (settings.taxRatePercent / 100);

  // 6. Grand total
  const finalPrice = materialCost + taxCost;

  return {
    rawAreaM2,
    paddedWidthM,
    paddedLengthM,
    paddedAreaM2,
    wasteAreaM2,
    totalAreaWithWasteM2,
    materialCost,
    taxCost,
    finalPrice,
  };
}

/**
 * Combine multiple vinyl items into a single bulk estimate
 */
export function calculateBulkEstimate(
  items: VinylItem[],
  settings: CalculatorSettings
): {
  totalRawAreaM2: number;
  totalPaddedAreaM2: number;
  totalWasteAreaM2: number;
  totalAreaWithWasteM2: number;
  totalMaterialCost: number;
  taxCost: number;
  finalPrice: number;
  itemBreakdowns: Record<string, CalculationBreakdown>;
} {
  let totalRawAreaM2 = 0;
  let totalPaddedAreaM2 = 0;
  let totalWasteAreaM2 = 0;
  let totalAreaWithWasteM2 = 0;
  let totalMaterialCost = 0;
  
  const itemBreakdowns: Record<string, CalculationBreakdown> = {};

  items.forEach((item) => {
    const breakdown = calculateItemBreakdown(
      item.width,
      item.length,
      item.unit,
      item.quantity,
      { ...settings, taxRatePercent: 0 }
    );

    totalRawAreaM2 += breakdown.rawAreaM2;
    totalPaddedAreaM2 += breakdown.paddedAreaM2;
    totalWasteAreaM2 += breakdown.wasteAreaM2;
    totalAreaWithWasteM2 += breakdown.totalAreaWithWasteM2;
    totalMaterialCost += breakdown.materialCost;

    itemBreakdowns[item.id] = breakdown;
  });

  // Calculate order-wide tax
  const taxCost = totalMaterialCost * (settings.taxRatePercent / 100);
  const finalPrice = totalMaterialCost + taxCost;

  return {
    totalRawAreaM2,
    totalPaddedAreaM2,
    totalWasteAreaM2,
    totalAreaWithWasteM2,
    totalMaterialCost,
    taxCost,
    finalPrice,
    itemBreakdowns,
  };
}

// Convert square meters to other units for descriptive details
export function formatArea(m2: number, targetUnit: UnitOfMeasurement): string {
  if (targetUnit === UnitOfMeasurement.METERS) {
    return `${m2.toFixed(3)} m²`;
  }
  
  // Calculate area in target unit
  const ratio = CONVERSION_TO_METERS[targetUnit];
  const areaInTarget = m2 / (ratio * ratio);
  
  let label = 'mm²';
  return `${areaInTarget.toLocaleString(undefined, { maximumFractionDigits: 0 })} ${label}`;
}

export function formatCurrency(amount: number, symbol: string): string {
  // Graceful formatting
  return `${symbol}${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
