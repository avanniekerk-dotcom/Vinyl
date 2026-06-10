/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { CalculatorSettings, VinylItem } from './types';
import QuickCalc from './components/QuickCalc';
import SettingsPanel from './components/SettingsPanel';
import ItemList from './components/ItemList';
import { Calculator, AlertCircle, Sparkles, BookOpen, Layers, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';

const LOCAL_STORAGE_SETTINGS_KEY = 'vinyl_calc_settings';
const LOCAL_STORAGE_ITEMS_KEY = 'vinyl_calc_items';

const DEFAULT_SETTINGS: CalculatorSettings = {
  pricePerSqM: 18.50,
  wastePercent: 10,
  dimensionPaddingCm: 0,
  currency: '$',
  taxRatePercent: 0,
};

export default function App() {
  // Load settings with fallback
  const [settings, setSettings] = useState<CalculatorSettings>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_SETTINGS_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Load quote list items with fallback
  const [items, setItems] = useState<VinylItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_ITEMS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // UI state states
  const [showSettings, setShowSettings] = useState<boolean>(true);
  const [showHelpGuide, setShowHelpGuide] = useState<boolean>(false);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_ITEMS_KEY, JSON.stringify(items));
  }, [items]);

  const handleAddItem = (newItem: Omit<VinylItem, 'id'>) => {
    const itemWithId: VinylItem = {
      ...newItem,
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
    };
    setItems((prev) => [...prev, itemWithId]);
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearList = () => {
    if (window.confirm('Are you sure you want to empty your active calculation list?')) {
      setItems([]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-800 flex flex-col font-sans select-none antialiased print:bg-white print:text-black">
      
      {/* Decorative Top Accent Accent Line */}
      <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-indigo-600 to-emerald-500 print:hidden" />

      {/* Main Container */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 py-8 sm:py-10 flex flex-col gap-6 sm:gap-8 justify-start print:p-0">
        
        {/* Header Block */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/60 pb-6 print:pb-4 print:border-b-2">
          <div className="flex gap-4 items-start md:items-center">
            <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-500/15 shrink-0 print:hidden">
              <Calculator className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 leading-tight">
                Vinyl Material Cost Calculator
              </h1>
              <p className="text-sm text-slate-500 font-medium">
                Professional dimensional estimator for signage, auto wrap, and decal plotting
              </p>
            </div>
          </div>
          
          {/* Quick Stats overview top-right */}
          <div className="flex items-center gap-3 self-start md:self-auto print:hidden">
            <button
              onClick={() => setShowHelpGuide(!showHelpGuide)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition ${
                showHelpGuide
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{showHelpGuide ? 'Hide Help' : 'Vinyl Guide'}</span>
            </button>

            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition ${
                showSettings
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{showSettings ? 'Hide Options' : 'Cost Options'}</span>
            </button>
          </div>
        </header>

        {/* Dynamic Help Drawer */}
        {showHelpGuide && (
          <div id="vinyl-guide-drawer" className="bg-indigo-950 text-indigo-100 rounded-2xl p-6 shadow-md border border-indigo-900/40 relative overflow-hidden flex flex-col gap-4 animate-fadeIn print:hidden">
            <div className="absolute top-0 right-0 p-8 transform translate-x-4 -translate-y-4 opacity-5 pointer-events-none select-none">
              <BookOpen className="w-48 h-48 text-white" />
            </div>
            
            <div className="flex gap-2 items-center border-b border-indigo-900 pb-3">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <h3 className="font-bold text-sm uppercase tracking-wider text-indigo-300">Pro Vinyl Estimation Principles</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-indigo-200/90 leading-relaxed">
              <div className="flex flex-col gap-1.5">
                <span className="font-semibold text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Waste Factor Margins</span>
                </span>
                <p>
                  Weeding complex designs typically results in 10-15% area loss. Solid block decals have less waste, while cut letters and narrow shapes result in higher waste fractions.
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-semibold text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Roll Trim Boundaries</span>
                </span>
                <p>
                  Feed loaders on plotting machines grasp 2 to 5 cm of margins on left/right roll borders. Factoring a Roll Trim boundary calculates correct billable widths before plotting.
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-semibold text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Local VAT &amp; Sales Tax</span>
                </span>
                <p>
                  Include local tax rates if you are registered to invoice. Standard taxes or VAT percentages are calculated globally over all material and waste components.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Settings Side drawer */}
        {showSettings && (
          <div className="animate-fadeIn">
            <SettingsPanel settings={settings} onSettingsChange={setSettings} />
          </div>
        )}

        {/* Main Application interactive panel */}
        <div className="flex flex-col gap-8 print:gap-4">
          
          {/* Component: Quick calculator input pane & interactive spatial canvas */}
          <div className="print:hidden">
            <QuickCalc settings={settings} onAddItem={handleAddItem} />
          </div>

          {/* Component: Compiled Quote Estimate Lists Table */}
          <div className="w-full">
            <ItemList
              items={items}
              settings={settings}
              onRemoveItem={handleRemoveItem}
              onClearList={handleClearList}
            />
          </div>
        </div>

      </main>

      {/* Humble Footer */}
      <footer className="py-6 mt-12 bg-slate-150 border-t border-slate-200 text-center text-xs text-slate-400 print:hidden font-mono select-none">
        <p>© 2026 Vinyl Material Cost Calculator. All measurements normalized to standard m² rates.</p>
      </footer>
    </div>
  );
}
