/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { UnitOfMeasurement, CalculatorSettings } from '../types';
import { UNIT_DETAILS, convertToMeters } from '../utils';

interface VisualizerProps {
  width: number;
  length: number;
  unit: UnitOfMeasurement;
  quantity: number;
  settings: CalculatorSettings;
}

export default function Visualizer({ width, length, unit, quantity, settings }: VisualizerProps) {
  // Convert dimensions to display labels and meter values
  const unitAbbr = UNIT_DETAILS[unit].abbr;
  
  const wMeters = useMemo(() => convertToMeters(width, unit), [width, unit]);
  const lMeters = useMemo(() => convertToMeters(length, unit), [length, unit]);
  
  // Calculate relative aspect ratio for rendering, capped to prevent extreme tall/wide lines
  const aspectRatio = useMemo(() => {
    if (wMeters <= 0 || lMeters <= 0) return 1;
    const ratio = wMeters / lMeters;
    return Math.max(0.25, Math.min(4, ratio)); // cap between 1:4 and 4:1
  }, [wMeters, lMeters]);

  // Determine SVG box size (width is fixed, height is derived from aspect ratio)
  const svgWidth = 400;
  const svgHeight = svgWidth / aspectRatio;
  
  // We want to limit the height inside comfort zones
  const finalSvgHeight = Math.max(120, Math.min(260, svgHeight));
  const finalSvgWidth = finalSvgHeight * aspectRatio;

  // Render variables
  const paddingM = settings.dimensionPaddingCm / 100;
  
  // Calculate the fraction of the box representing the raw material vs padded area
  const paddingRatioW = wMeters > 0 ? (paddingM * 2) / (wMeters + paddingM * 2) : 0;
  const paddingRatioL = lMeters > 0 ? (paddingM * 2) / (lMeters + paddingM * 2) : 0;

  // Dimensions of elements in SVG space
  const borderMargin = 15; // margin from SVG edge for dimensions text
  const drawWidth = finalSvgWidth - borderMargin * 2;
  const drawHeight = finalSvgHeight - borderMargin * 2;

  const hasDimensions = width > 0 && length > 0;

  return (
    <div id="vinyl-visualizer-container" className="bg-slate-50 dark:bg-slate-900/40 border border-slate-100 rounded-xl p-5 flex flex-col items-center justify-center min-h-[280px]">
      <div className="w-full flex justify-between items-center mb-3">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Spatial Material Model
        </h4>
        <span className="text-[10px] font-mono bg-slate-200/60 dark:bg-slate-800 text-slate-600 px-2 py-0.5 rounded-full">
          {quantity}x Piece{quantity > 1 ? 's' : ''}
        </span>
      </div>

      {!hasDimensions ? (
        <div id="visualizer-empty-state" className="flex flex-col items-center text-center p-8 text-slate-400">
          <svg className="w-12 h-12 stroke-current opacity-60 mb-2 stroke-1" fill="none" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918" />
          </svg>
          <p className="text-xs">Enter a valid width & length to see dynamic sheet model.</p>
        </div>
      ) : (
        <div className="relative flex flex-col items-center w-full">
          {/* SVG canvas */}
          <div className="w-full flex justify-center py-2 max-w-[320px]">
            <svg
              viewBox={`0 0 ${finalSvgWidth} ${finalSvgHeight}`}
              width="100%"
              height="auto"
              className="overflow-visible select-none drop-shadow-sm font-mono text-[9px] fill-current"
            >
              {/* Grid patterns */}
              <defs>
                <pattern id="wasteGrid" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="6" stroke="#94a3b8" strokeWidth="1" className="opacity-30" />
                </pattern>
                <pattern id="padGrid" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(135)">
                  <line x1="0" y1="0" x2="0" y2="8" stroke="#f43f5e" strokeWidth="1.2" className="opacity-25" />
                </pattern>
              </defs>

              {/* Total Sheet Outline with padding (Feed outline) */}
              <rect
                x={borderMargin}
                y={borderMargin}
                width={drawWidth}
                height={drawHeight}
                className="fill-rose-500/5 stroke-rose-400 stroke-[1.5] stroke-dashed stroke-offset-2"
                rx={4}
              />
              
              {/* If we have dimension padding, overlay the padGrid */}
              {settings.dimensionPaddingCm > 0 && (
                <rect
                  x={borderMargin}
                  y={borderMargin}
                  width={drawWidth}
                  height={drawHeight}
                  fill="url(#padGrid)"
                  rx={4}
                  className="pointer-events-none"
                />
              )}

              {/* Raw Material Area Rect (Inner vinyl space) */}
              {(() => {
                const innerPadX = drawWidth * (paddingRatioW / 2);
                const innerPadY = drawHeight * (paddingRatioL / 2);
                
                const innerX = borderMargin + innerPadX;
                const innerY = borderMargin + innerPadY;
                const innerW = Math.max(10, drawWidth - innerPadX * 2);
                const innerH = Math.max(10, drawHeight - innerPadY * 2);

                return (
                  <>
                    <rect
                      x={innerX}
                      y={innerY}
                      width={innerW}
                      height={innerH}
                      className="fill-emerald-500/20 stroke-emerald-600 stroke-[1.5] transition-all"
                      rx={2}
                    />

                    {/* Central Area text */}
                    <text
                      x={innerX + innerW / 2}
                      y={innerY + innerH / 2 + 3}
                      textAnchor="middle"
                      className="font-semibold fill-emerald-800 dark:fill-emerald-400 text-[10px]"
                    >
                      {width} x {length} {unitAbbr}
                    </text>
                  </>
                );
              })()}

              {/* Waste percentage corner representation */}
              {settings.wastePercent > 0 && (
                <g className="opacity-40">
                  <path
                    d={`M ${borderMargin} ${borderMargin} L ${borderMargin + drawWidth * 0.15} ${borderMargin} L ${borderMargin} ${borderMargin + drawHeight * 0.15} Z`}
                    fill="url(#wasteGrid)"
                  />
                  <path
                    d={`M ${borderMargin + drawWidth} ${borderMargin + drawHeight} L ${borderMargin + drawWidth - drawWidth * 0.15} ${borderMargin + drawHeight} L ${borderMargin + drawWidth} ${borderMargin + drawHeight - drawHeight * 0.15} Z`}
                    fill="url(#wasteGrid)"
                  />
                </g>
              )}

              {/* Dimension markers */}
              {/* Width Marker (Top) */}
              <path
                d={`M ${borderMargin} ${borderMargin - 6} L ${borderMargin + drawWidth} ${borderMargin - 6}`}
                stroke="#64748b"
                strokeWidth="1"
              />
              <path d={`M ${borderMargin} ${borderMargin - 9} L ${borderMargin} ${borderMargin - 3}`} stroke="#64748b" strokeWidth="1" />
              <path d={`M ${borderMargin + drawWidth} ${borderMargin - 9} L ${borderMargin + drawWidth} ${borderMargin - 3}`} stroke="#64748b" strokeWidth="1" />
              <text x={borderMargin + drawWidth / 2} y={borderMargin - 10} textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 font-medium text-[8px]">
                W: {(width + (settings.dimensionPaddingCm > 0 ? (settings.dimensionPaddingCm * 2 * (unit === UnitOfMeasurement.METERS ? 0.01 : 10)) : 0)).toFixed(unit === UnitOfMeasurement.METERS ? 3 : 0)} {unitAbbr}
              </text>

              {/* Height / Length Marker (Left) */}
              <path
                d={`M ${borderMargin - 6} ${borderMargin} L ${borderMargin - 6} ${borderMargin + drawHeight}`}
                stroke="#64748b"
                strokeWidth="1"
              />
              <path d={`M ${borderMargin - 9} ${borderMargin} L ${borderMargin - 3} ${borderMargin}`} stroke="#64748b" strokeWidth="1" />
              <path d={`M ${borderMargin - 9} ${borderMargin + drawHeight} L ${borderMargin - 3} ${borderMargin + drawHeight}`} stroke="#64748b" strokeWidth="1" />
              <text
                x={borderMargin - 10}
                y={borderMargin + drawHeight / 2 + 3}
                textAnchor="end"
                className="fill-slate-600 dark:fill-slate-400 font-medium text-[8px]"
              >
                L: {(length + (settings.dimensionPaddingCm > 0 ? (settings.dimensionPaddingCm * 2 * (unit === UnitOfMeasurement.METERS ? 0.01 : 10)) : 0)).toFixed(unit === UnitOfMeasurement.METERS ? 3 : 0)} {unitAbbr}
              </text>
            </svg>
          </div>

          {/* Map legend labels */}
          <div className="flex flex-wrap justify-center items-center gap-4 mt-1 text-[11px] text-slate-500">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-emerald-500/20 border border-emerald-600 rounded"></span>
              <span>Raw Cuts Area</span>
            </div>
            {settings.dimensionPaddingCm > 0 && (
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 fill-rose-500/5 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-rose-500/10 via-rose-500/5 to-rose-500/10 border border-rose-400 border-dashed rounded"></span>
                <span>Trim Margin (+{settings.dimensionPaddingCm * 2} cm / +{settings.dimensionPaddingCm * 20} mm)</span>
              </div>
            )}
            {settings.wastePercent > 0 && (
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-slate-200 border border-slate-400 rounded" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #94a3b8, #94a3b8 1px, transparent 1px, transparent 4px)' }}></span>
                <span>Flat Waste (+{settings.wastePercent}%)</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
