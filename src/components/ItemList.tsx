/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { VinylItem, CalculatorSettings, UnitOfMeasurement } from '../types';
import { calculateBulkEstimate, formatArea, formatCurrency, UNIT_DETAILS } from '../utils';
import { Trash2, FileText, Download, Quote, Grid, CircleAlert, Printer } from 'lucide-react';

interface ItemListProps {
  items: VinylItem[];
  settings: CalculatorSettings;
  onRemoveItem: (id: string) => void;
  onClearList: () => void;
}

export default function ItemList({ items, settings, onRemoveItem, onClearList }: ItemListProps) {
  // Aggregate calculations using the helper
  const estimate = useMemo(() => {
    return calculateBulkEstimate(items, settings);
  }, [items, settings]);

  // Convert list to copyable CSV string
  const handleExportCSV = () => {
    if (items.length === 0) return;
    
    const headers = ['Item Name', 'Width', 'Length', 'Unit', 'Quantity', 'Raw Area (m2)', 'Est. Material Cost'];
    const rows = items.map((item) => {
      const b = estimate.itemBreakdowns[item.id];
      return [
        `"${item.name || 'Vinyl Sheet'}"`,
        item.width,
        item.length,
        item.unit,
        item.quantity,
        b?.rawAreaM2.toFixed(3) || 0,
        b?.materialCost.toFixed(2) || 0
      ];
    });

    // Add totals summary rows
    rows.push([]);
    rows.push(['Total Raw Area', `${estimate.totalRawAreaM2.toFixed(3)} m2`]);
    rows.push(['Total Billable Area (+Waste)', `${estimate.totalAreaWithWasteM2.toFixed(3)} m2`]);
    rows.push(['Base Material Subtotal', `${estimate.totalMaterialCost.toFixed(2)}`]);
    rows.push(['Sales Tax / VAT', `${estimate.taxCost.toFixed(2)}`]);
    rows.push(['Final Estimate Quote', `${estimate.finalPrice.toFixed(2)}`]);

    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    // Trigger file download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Vinyl_Quote_Estimate_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  if (items.length === 0) {
    return (
      <div id="item-list-empty" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-slate-400 font-sans shadow-sm flex flex-col items-center">
        <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800/60 rounded-full flex items-center justify-center text-slate-400 dark:text-slate-500 mb-3 border border-slate-100 dark:border-slate-800">
          <Grid className="w-5 h-5" />
        </div>
        <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-1">Quote Estimator Workspace</h3>
        <p className="text-xs text-slate-500 max-w-sm mb-4">
          Add calculated pieces to compile a multi-sheet project quote with a detailed cost summary sheet.
        </p>
      </div>
    );
  }

  return (
    <div id="cost-estimate-workspace" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden flex flex-col">
      {/* Header toolbar */}
      <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap gap-3 items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
        <div>
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
            <span>Quote Estimator ({items.length} item{items.length > 1 ? 's' : ''})</span>
          </h3>
          <p className="text-xs text-slate-500">Combine custom dimensions into a single quote sheet</p>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            title="Print Quote"
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg transition border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 text-xs font-medium"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">Print</span>
          </button>
          
          <button
            onClick={handleExportCSV}
            title="Download CSV Estimate"
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg transition border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 text-xs font-medium"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">CSV</span>
          </button>
          
          <button
            onClick={onClearList}
            className="px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/25 border border-rose-100 hover:border-rose-200 rounded-lg transition font-medium"
          >
            Reset Workspace
          </button>
        </div>
      </div>

      {/* Tables container - scrolls on small devices */}
      <div className="overflow-x-auto print:overflow-x-visible">
        <table className="w-full text-left border-collapse min-w-[600px] print:min-w-0">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 text-[11px] font-bold uppercase tracking-wider bg-slate-50/20 dark:bg-slate-900/25">
              <th className="py-3.5 px-6">Item description</th>
              <th className="py-3.5 px-3">Dimensions</th>
              <th className="py-3.5 px-3">Qty</th>
              <th className="py-3.5 px-3">Raw Area</th>
              <th className="py-3.5 px-3">Billable Area</th>
              <th className="py-3.5 px-3 text-right">Est. Price</th>
              <th className="py-3.5 px-6 text-center print:hidden">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300 text-sm">
            {items.map((item) => {
              const b = estimate.itemBreakdowns[item.id];
              const unitLabel = UNIT_DETAILS[item.unit].abbr;
              return (
                <tr key={item.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/30 transition-colors">
                  <td className="py-3 px-6 font-medium text-slate-800 dark:text-slate-200">
                    {item.name || 'Vinyl Cut Sheet'}
                  </td>
                  <td className="py-3 px-3 font-mono text-xs">
                    {item.width} x {item.length} <span className="text-slate-400 font-sans">{unitLabel}</span>
                  </td>
                  <td className="py-3 px-3 font-medium">
                    {item.quantity}
                  </td>
                  <td className="py-3 px-3 font-mono text-xs text-slate-500">
                    {b ? formatArea(b.rawAreaM2, UnitOfMeasurement.METERS) : '0 m²'}
                  </td>
                  <td className="py-3 px-3 font-mono text-xs text-slate-600 dark:text-slate-400">
                    {b ? formatArea(b.totalAreaWithWasteM2, UnitOfMeasurement.METERS) : '0 m²'}
                  </td>
                  <td className="py-3 px-3 text-right font-semibold font-mono text-slate-800 dark:text-slate-100">
                    {b ? formatCurrency(b.materialCost, settings.currency) : '$0.00'}
                  </td>
                  <td className="py-3 px-6 text-center print:hidden">
                    <button
                      onClick={() => onRemoveItem(item.id)}
                      className="p-1 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-600 rounded-md transition"
                      title="Remove Item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Summary Footer */}
      <div className="bg-slate-50/50 dark:bg-slate-950/20 px-6 py-6 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-6 print:grid-cols-2">
        {/* Descriptive details (fine-print style / notes) */}
        <div className="md:col-span-6 flex flex-col justify-between">
          <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-4 flex gap-3 text-xs text-emerald-800 dark:text-emerald-400">
            <FileText className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
            <div className="flex flex-col gap-1">
              <span className="font-semibold leading-normal">Estimation Notes</span>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[11px]">
                Calculated flat waste allowance of <strong>{settings.wastePercent}%</strong> is factored directly into the billable space.
                {settings.dimensionPaddingCm > 0 ? (
                  <span> Extra <strong>+{settings.dimensionPaddingCm} cm</strong> feed margins applied to each edge of dimensions.</span>
                ) : null}
              </p>
            </div>
          </div>
          
          <div className="mt-4 text-[11px] text-slate-400 py-1 font-mono leading-none flex items-center gap-1.5">
            <CircleAlert className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            <span>Valid for shop quoting workflow. Print to generate client quote copy.</span>
          </div>
        </div>

        {/* Totals values column */}
        <div className="md:col-span-6 flex flex-col gap-2 font-sans text-sm">
          <div className="flex justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800/80">
            <span className="text-slate-500">Cumulative Raw Area:</span>
            <span className="font-mono text-slate-700 dark:text-slate-300">{estimate.totalRawAreaM2.toFixed(3)} m² ({formatArea(estimate.totalRawAreaM2, UnitOfMeasurement.MILLIMETERS)})</span>
          </div>
          <div className="flex justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800/80">
            <span className="text-slate-500">Total Billable Area (+Waste):</span>
            <span className="font-mono text-slate-700 dark:text-slate-300 font-semibold">{estimate.totalAreaWithWasteM2.toFixed(3)} m²</span>
          </div>
          <div className="flex justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800/80">
            <span className="text-slate-500">Materials Subtotal:</span>
            <span className="font-mono font-medium text-slate-800 dark:text-slate-200">{formatCurrency(estimate.totalMaterialCost, settings.currency)}</span>
          </div>

          {settings.taxRatePercent > 0 && (
            <div className="flex justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800/80">
              <span className="text-slate-500">VAT / Sales Tax ({settings.taxRatePercent}%):</span>
              <span className="font-mono text-slate-700 dark:text-slate-300">{formatCurrency(estimate.taxCost, settings.currency)}</span>
            </div>
          )}

          <div className="flex justify-between items-center py-2 px-3 bg-indigo-50/40 dark:bg-indigo-950/15 rounded-xl border border-indigo-100/50 dark:border-indigo-900/55 mt-2">
            <span className="font-bold text-slate-800 dark:text-slate-100">Grand Total estimate:</span>
            <span className="font-mono text-lg font-bold text-indigo-700 dark:text-indigo-400">
              {formatCurrency(estimate.finalPrice, settings.currency)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
