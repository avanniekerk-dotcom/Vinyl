/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UnitOfMeasurement {
  METERS = 'm',
  MILLIMETERS = 'mm',
}

export interface VinylItem {
  id: string;
  name: string;
  width: number;
  length: number;
  unit: UnitOfMeasurement;
  quantity: number;
}

export interface CalculatorSettings {
  pricePerSqM: number;
  wastePercent: number; // e.g. 10%
  dimensionPaddingCm: number; // e.g. 5cm padding added to width & length for vinyl roll-feed waste
  currency: string; // $, €, £, R, etc.
  taxRatePercent: number; // optional tax/vat
}

export interface CalculationBreakdown {
  rawAreaM2: number;
  paddedWidthM: number;
  paddedLengthM: number;
  paddedAreaM2: number;
  wasteAreaM2: number;
  totalAreaWithWasteM2: number;
  materialCost: number;
  taxCost: number;
  finalPrice: number;
}
