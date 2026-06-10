/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CalculatorSettings } from '../types';
import { Settings, Percent, DollarSign, Truck, Sparkles, Sliders } from 'lucide-react';

interface SettingsPanelProps {
  settings: CalculatorSettings;
  onSettingsChange: (settings: CalculatorSettings) => void;
}

const COMMON_CURRENCIES = [
  { symbol: '$', code: 'USD / CAD / AUD' },
  { symbol: '£', code: 'GBP (Pounds)' },
  { symbol: '€', code: 'EUR (Euros)' },
  { symbol: 'R', code: 'ZAR (Rands)' },
  { symbol: '¥', code: 'JPY / CNY' },
  { symbol: '₹', code: 'INR (Rupees)' },
];

export default function SettingsPanel({ settings, onSettingsChange }: SettingsPanelProps) {
  const handleChange = (key: keyof CalculatorSettings, value: any) => {
    onSettingsChange({
      ...settings,
      [key]: value,
    });
  };

  return (
    <div id="calculator-settings-panel" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center gap-2.5 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-300">
          <Settings id="settings-icon" className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base leading-tight">Calculator Settings</h3>
          <p className="text-xs text-slate-500">Define constants &amp; cost markup overrides</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Vinyl Base Price */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center justify-between">
            <span>Price per Square Meter (m²)</span>
            <span className="font-mono text-[10px] text-slate-400">Main charge rate</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <span className="font-semibold text-sm">{settings.currency}</span>
            </div>
            <input
              type="number"
              min="0.01"
              step="0.05"
              value={settings.pricePerSqM}
              onChange={(e) => handleChange('pricePerSqM', Math.max(0.01, parseFloat(e.target.value) || 0))}
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl outline-none transition font-medium"
            />
          </div>
        </div>

        {/* Currency Picker */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Currency Symbol
          </label>
          <select
            value={settings.currency}
            onChange={(e) => handleChange('currency', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl outline-none transition font-medium"
          >
            {COMMON_CURRENCIES.map((currency) => (
              <option key={currency.symbol} value={currency.symbol}>
                {currency.symbol} — {currency.code}
              </option>
            ))}
            {!COMMON_CURRENCIES.some((c) => c.symbol === settings.currency) && (
              <option value={settings.currency}>{settings.currency} (Custom)</option>
            )}
          </select>
        </div>

        {/* Waste Percentage Margin */}
        <div className="flex flex-col gap-1.5 md:col-span-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
              <Percent className="w-3.5 h-3.5 text-slate-400" />
              <span>Waste Allowance (%)</span>
            </label>
            <span className="font-mono text-xs font-semibold text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-400 px-2 py-0.5 rounded">
              {settings.wastePercent}%
            </span>
          </div>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="0"
              max="50"
              step="1"
              value={settings.wastePercent}
              onChange={(e) => handleChange('wastePercent', parseInt(e.target.value) || 0)}
              className="w-full accent-indigo-600 cursor-pointer h-1.5 bg-slate-100 rounded-lg appearance-none"
            />
            <input
              type="number"
              min="0"
              max="100"
              value={settings.wastePercent}
              onChange={(e) => handleChange('wastePercent', Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
              className="w-16 px-2 py-1 text-xs text-center border border-slate-200 bg-slate-50 rounded-lg outline-none font-mono"
            />
          </div>
          <p className="text-[10px] text-slate-400 leading-normal">
            Compensates for graphics transfer failures, material curl, weeding errors, or cutting tolerances.
          </p>
        </div>

        {/* Dimension Padding CM */}
        <div className="flex flex-col gap-1.5 col-span-1">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-slate-400" />
              <span>Roll Trim Margin (cm)</span>
            </span>
            <span className="font-mono text-[10px] text-slate-400">Per side</span>
          </label>
          <div className="relative">
            <input
              type="number"
              min="0"
              max="50"
              step="0.5"
              value={settings.dimensionPaddingCm}
              onChange={(e) => handleChange('dimensionPaddingCm', Math.max(0, parseFloat(e.target.value) || 0))}
              className="w-full pr-12 pl-3.5 py-2 text-sm bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl outline-none transition font-medium"
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
              <span className="text-xs font-medium">cm</span>
            </div>
          </div>
          <p className="text-[10px] text-slate-400 leading-normal">
            Appends margin to all sides of the cuts (e.g. 5cm / 50mm grip lines for roll alignment in vinyl cutters).
          </p>
        </div>

        {/* Subtotal Tax VAT */}
        <div className="flex flex-col gap-1.5 col-span-1">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            VAT / Sales Tax Rate (%)
          </label>
          <div className="relative">
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={settings.taxRatePercent}
              onChange={(e) => handleChange('taxRatePercent', Math.max(0, parseFloat(e.target.value) || 0))}
              className="w-full pr-12 pl-3.5 py-2 text-sm bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl outline-none transition font-medium"
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
              <span className="text-xs font-medium">%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
