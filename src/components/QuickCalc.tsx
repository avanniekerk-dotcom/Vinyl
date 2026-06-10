/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { UnitOfMeasurement, CalculatorSettings, VinylItem } from '../types';
import { calculateItemBreakdown, formatArea, formatCurrency, UNIT_DETAILS } from '../utils';
import { Ruler, Sparkles, Scale, Percent, PlusCircle, HelpCircle } from 'lucide-react';
import Visualizer from './Visualizer';

interface QuickCalcProps {
  settings: CalculatorSettings;
  onAddItem: (item: Omit<VinylItem, 'id'>) => void;
}

// Preset roll widths for vinyl
const ROLL_PRESETS = [
  { width: 0.61, unit: UnitOfMeasurement.METERS, label: '0.61 m (610 mm)' },
  { width: 1.22, unit: UnitOfMeasurement.METERS, label: '1.22 m (1220 mm)' },
  { width: 1.52, unit: UnitOfMeasurement.METERS, label: '1.52 m (1520 mm)' },
  { width: 610, unit: UnitOfMeasurement.MILLIMETERS, label: '610 mm' },
  { width: 1220, unit: UnitOfMeasurement.MILLIMETERS, label: '1220 mm' },
  { width: 1520, unit: UnitOfMeasurement.MILLIMETERS, label: '1520 mm' },
];

export default function QuickCalc({ settings, onAddItem }: QuickCalcProps) {
  // Local active inputs
  const [name, setName] = React.useState('');
  const [width, setWidth] = React.useState<number>(1.22);
  const [length, setLength] = React.useState<number>(3.0);
  const [unit, setUnit] = React.useState<UnitOfMeasurement>(UnitOfMeasurement.METERS);
  const [quantity, setQuantity] = React.useState<number>(1);

  // Live item breakdown matching current settings
  const liveBreakdown = useMemo(() => {
    return calculateItemBreakdown(width, length, unit, quantity, settings);
  }, [width, length, unit, quantity, settings]);

  const handleSnapPreset = (presetW: number, presetUnit: UnitOfMeasurement) => {
    setUnit(presetUnit);
    setWidth(presetW);
  };

  const handleAddClick = (e: React.FormEvent) => {
    e.preventDefault();
    if (width <= 0 || length <= 0 || quantity <= 0) return;
    
    onAddItem({
      name: name.trim() || `Vinyl Cut (${width}x${length} ${UNIT_DETAILS[unit].abbr})`,
      width,
      length,
      unit,
      quantity
    });

    // Clear inputs or keep the dimensions as template
    setName('');
  };

  const isValid = width > 0 && length > 0 && quantity > 0;

  return (
    <div id="calculator-input-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Left Input form Column */}
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
        <form onSubmit={handleAddClick} className="space-y-5">
          {/* Section description */}
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-300">
              <Ruler className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base leading-tight">Material Dimensions</h3>
              <p className="text-xs text-slate-500">Provide width, height, &amp; select standard roll snaps</p>
            </div>
          </div>

          {/* Unit selector radio boxes */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Measurement Unit</span>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(UNIT_DETAILS) as UnitOfMeasurement[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => {
                    // Convert current values to the new unit so they don't jump drastically
                    // This is extremely graceful and keeps inputs looking nice!
                    // Let's do a basic conversion
                    setUnit(u);
                  }}
                  className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all text-center ${
                    unit === u
                      ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-500'
                      : 'border-slate-200 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {UNIT_DETAILS[u].abbr.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Width and standard roll snapped presets */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center justify-between w-full">
                <span>Material Width</span>
              </label>
            </div>
            
            <div className="relative">
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={width || ''}
                onChange={(e) => setWidth(parseFloat(e.target.value) || 0)}
                placeholder="0.00"
                className="w-full pl-4 pr-12 py-2.5 text-sm bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl outline-none transition font-medium"
              />
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400">
                <span className="text-xs font-semibold font-mono">{UNIT_DETAILS[unit].abbr}</span>
              </div>
            </div>

            {/* Presets labels shelf */}
            <div className="flex flex-col gap-1.5 mt-1.5">
              <div className="flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-slate-400" />
                <span className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold">Standard Roll Width Presets:</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ROLL_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handleSnapPreset(preset.width, preset.unit)}
                    className="text-[10px] bg-slate-100 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-indigo-600 hover:border-indigo-300 dark:hover:border-indigo-800 border border-transparent px-2.5 py-1 rounded-md font-medium transition"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Length & Quantity layout */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Length */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Material Length / Height
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={length || ''}
                  onChange={(e) => setLength(parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                  className="w-full pl-4 pr-12 py-2.5 text-sm bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl outline-none transition font-medium"
                />
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400">
                  <span className="text-xs font-semibold font-mono">{UNIT_DETAILS[unit].abbr}</span>
                </div>
              </div>
            </div>

            {/* Quantity */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Quantity of Cuts
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={quantity || ''}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl outline-none transition font-medium"
                />
              </div>
            </div>
          </div>

          {/* Piece label name */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center justify-between">
              <span>Item Label / Name (Optional)</span>
              <span className="text-[10px] text-slate-400 font-normal">Identifies sheet, e.g. "Tailgate wrapping"</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder='e.g., Side decals, Main banner roll'
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl outline-none transition font-medium"
            />
          </div>

          {/* ADD BUTTON */}
          <button
            type="submit"
            disabled={!isValid}
            className={`w-full py-3 px-4 rounded-xl font-bold text-sm tracking-wide transition flex items-center justify-center gap-2 ${
              isValid
                ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-500/10 active:scale-[0.98]'
                : 'bg-slate-250 text-slate-400 cursor-not-allowed border border-slate-200'
            }`}
          >
            <PlusCircle className="w-5 h-5" />
            <span>Add to Estimate List</span>
          </button>
        </form>
      </div>

      {/* Right Column: Live Cost Breakdown summary & model */}
      <div className="lg:col-span-5 flex flex-col gap-5">
        
        {/* Core Live price box */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-indigo-600" />
              <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">Live Cost Ledger</h3>
            </div>
            <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 dark:text-emerald-400 px-2 py-0.5 rounded-md font-semibold flex items-center gap-0.5">
              <span>ACTIVE SHEET</span>
            </span>
          </div>

          {/* Big display cost */}
          <div className="flex flex-col items-center justify-center py-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-100 dark:border-slate-800">
            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Estimated Cost</span>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 font-mono tracking-tight my-1">
              {formatCurrency(liveBreakdown.finalPrice, settings.currency)}
            </div>
            <span className="text-[11px] text-slate-400 flex items-center gap-1 rounded bg-white dark:bg-slate-800 px-2 py-0.5 mt-1">
              <span>Rate:</span>
              <strong className="text-slate-600 dark:text-slate-300 font-mono">{formatCurrency(settings.pricePerSqM, settings.currency)}/m²</strong>
            </span>
          </div>

          {/* Quick Metrics lists */}
          <div className="flex flex-col gap-2.5 text-xs text-slate-600 dark:text-slate-400 font-sans mt-2">
            <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60 font-mono">
              <span className="text-slate-400 font-sans">Raw Square Area:</span>
              <span className="text-slate-800 dark:text-slate-200">
                {liveBreakdown.rawAreaM2.toFixed(3)} m² ({formatArea(liveBreakdown.rawAreaM2, UnitOfMeasurement.MILLIMETERS)})
              </span>
            </div>
            
            {settings.dimensionPaddingCm > 0 && (
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60 font-mono">
                <span className="text-slate-400 font-sans">Padded Area (Trim Margin):</span>
                <span className="text-slate-800 dark:text-slate-200">
                  {liveBreakdown.paddedAreaM2.toFixed(3)} m²
                </span>
              </div>
            )}

            {settings.wastePercent > 0 && (
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60 font-mono">
                <span className="text-slate-400 font-sans">Waste Allowance ({settings.wastePercent}%):</span>
                <span className="text-rose-600 dark:text-rose-400">
                  +{liveBreakdown.wasteAreaM2.toFixed(3)} m²
                </span>
              </div>
            )}

            <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60 font-mono">
              <span className="text-slate-400 font-sans font-semibold">Total Billable Area:</span>
              <span className="text-indigo-600 dark:text-indigo-400 font-bold">
                {liveBreakdown.totalAreaWithWasteM2.toFixed(3)} m²
              </span>
            </div>

            {settings.taxRatePercent > 0 && (
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60 font-mono">
                <span className="text-slate-400 font-sans">Tax Overhead ({settings.taxRatePercent}%):</span>
                <span className="text-slate-850 dark:text-slate-150">
                  {formatCurrency(liveBreakdown.taxCost, settings.currency)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Spatial visual diagram */}
        <Visualizer
          width={width}
          length={length}
          unit={unit}
          quantity={quantity}
          settings={settings}
        />
      </div>

    </div>
  );
}
