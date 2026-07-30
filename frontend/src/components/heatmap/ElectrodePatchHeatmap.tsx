import React, { useRef, useEffect, useState } from 'react';
import { DetailedMeasurement } from '../../types/telemetry';
import { Activity, Layers, Crosshair, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

interface ElectrodePatchHeatmapProps {
  batch: DetailedMeasurement[];
  latestMeasurement: DetailedMeasurement | null;
}

interface ElectrodeNode {
  id: string;
  x: number; // 0 to 1 normalized
  y: number; // 0 to 1 normalized
  pair: string;
  rValue: number;
  phaseValue: number;
}

export const ElectrodePatchHeatmap: React.FC<ElectrodePatchHeatmapProps> = ({ batch, latestMeasurement }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedElectrode, setSelectedElectrode] = useState<ElectrodeNode | null>(null);

  // Define 8-node circular/matrix flexible patch geometry
  const nodes: ElectrodeNode[] = [
    { id: 'N1', x: 0.25, y: 0.25, pair: 'E1-E2', rValue: 720, phaseValue: 18.2 },
    { id: 'N2', x: 0.75, y: 0.25, pair: 'E2-E3', rValue: 715, phaseValue: 17.8 },
    { id: 'N3', x: 0.75, y: 0.75, pair: 'E3-E4', rValue: 722, phaseValue: 18.5 },
    { id: 'N4', x: 0.25, y: 0.75, pair: 'E4-E5', rValue: 718, phaseValue: 18.0 },
    { id: 'N5', x: 0.50, y: 0.20, pair: 'E5-E6', rValue: 725, phaseValue: 18.3 },
    { id: 'N6', x: 0.80, y: 0.50, pair: 'E6-E7', rValue: 710, phaseValue: 17.5 },
    { id: 'N7', x: 0.50, y: 0.80, pair: 'E7-E8', rValue: 728, phaseValue: 18.7 },
    { id: 'N8', x: 0.20, y: 0.50, pair: 'E8-E1', rValue: 719, phaseValue: 17.9 },
  ];

  // Update node values from batch if available
  if (batch && batch.length > 0) {
    nodes.forEach((n) => {
      const match = batch.find((b) => b.electrodePair === n.pair);
      if (match) {
        n.rValue = match.real;
        n.phaseValue = match.phase;
      }
    });
  } else if (latestMeasurement) {
    nodes.forEach((n) => {
      n.rValue = latestMeasurement.real;
      n.phaseValue = latestMeasurement.phase;
    });
  }

  // Draw smooth continuous interpolated spatial heatmap on HTML5 Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    // Create offscreen buffer for pixel-level Gaussian interpolation
    const imgData = ctx.createImageData(width, height);
    const data = imgData.data;

    // Normalizing values (baseline centered around 720 Ohms)
    // Low resistance (<600) -> Fluid / Congestion (Teal/Blue)
    // High resistance (>800) -> Early Ischemia (Amber/Red)
    // Normal (700-750) -> Emerald/Cyan

    for (let py = 0; py < height; py += 3) {
      for (let px = 0; px < width; px += 3) {
        const nx = px / width;
        const ny = py / height;

        let totalWeight = 0;
        let weightedR = 0;

        for (const node of nodes) {
          const dx = nx - node.x;
          const dy = ny - node.y;
          const distSq = dx * dx + dy * dy;
          // Gaussian RBF weight kernel
          const weight = Math.exp(-distSq / 0.08);
          totalWeight += weight;
          weightedR += node.rValue * weight;
        }

        const avgR = totalWeight > 0 ? weightedR / totalWeight : 720;

        // Color Mapping
        let r = 20, g = 180, b = 160; // Default Teal
        if (avgR < 650) {
          // Congestion / Fluid drop -> Blue/Indigo
          const ratio = Math.max(0, (650 - avgR) / 150);
          r = Math.round(30 * (1 - ratio) + 90 * ratio);
          g = Math.round(180 * (1 - ratio) + 90 * ratio);
          b = Math.round(200 * (1 - ratio) + 240 * ratio);
        } else if (avgR > 760) {
          // Ischemia rise -> Amber/Orange
          const ratio = Math.min(1, (avgR - 760) / 120);
          r = Math.round(20 * (1 - ratio) + 240 * ratio);
          g = Math.round(180 * (1 - ratio) + 140 * ratio);
          b = Math.round(160 * (1 - ratio) + 40 * ratio);
        } else {
          // Healthy range -> Smooth emerald cyan
          const norm = (avgR - 650) / 110;
          r = Math.round(15 + norm * 20);
          g = Math.round(160 + norm * 30);
          b = Math.round(170 - norm * 20);
        }

        // Fill 3x3 block for performance
        for (let dy = 0; dy < 3 && py + dy < height; dy++) {
          for (let dx = 0; dx < 3 && px + dx < width; dx++) {
            const idx = ((py + dy) * width + (px + dx)) * 4;
            data[idx] = r;
            data[idx + 1] = g;
            data[idx + 2] = b;
            data[idx + 3] = 160; // Semi-transparent overlay
          }
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);

    // Draw flexible patch contour outline
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(15, 15, width - 30, height - 30, 24);
    ctx.stroke();

    // Draw grid wires
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    nodes.forEach((n, idx) => {
      const next = nodes[(idx + 1) % nodes.length];
      ctx.moveTo(n.x * width, n.y * height);
      ctx.lineTo(next.x * width, next.y * height);
    });
    ctx.stroke();

    // Render interactive electrode pins
    nodes.forEach((node) => {
      const nx = node.x * width;
      const ny = node.y * height;
      const isSel = selectedElectrode?.id === node.id;

      // Glow circle
      ctx.beginPath();
      ctx.arc(nx, ny, isSel ? 12 : 8, 0, 2 * Math.PI);
      ctx.fillStyle = isSel ? 'rgba(255, 255, 255, 0.9)' : 'rgba(15, 23, 42, 0.8)';
      ctx.fill();
      ctx.strokeStyle = isSel ? '#2dd4bf' : 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = isSel ? 3 : 1.5;
      ctx.stroke();

      // Pin center text
      ctx.fillStyle = isSel ? '#0f172a' : '#ffffff';
      ctx.font = 'bold 9px Inter';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(node.pair, nx, ny);
    });
  }, [batch, latestMeasurement, selectedElectrode]);

  // Handle canvas click to select electrode region
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) / rect.width;
    const clickY = (e.clientY - rect.top) / rect.height;

    // Find closest electrode node
    let minDistance = 999;
    let closestNode: ElectrodeNode | null = null;
    nodes.forEach((node) => {
      const dist = Math.hypot(clickX - node.x, clickY - node.y);
      if (dist < minDistance) {
        minDistance = dist;
        closestNode = node;
      }
    });

    if (closestNode && minDistance < 0.15) {
      setSelectedElectrode(closestNode);
    } else {
      setSelectedElectrode(null);
    }
  };

  const currentSel = selectedElectrode || nodes[0];
  const rDiff = ((currentSel.rValue - 720) / 720) * 100;

  return (
    <div className="glass-card rounded-2xl p-5 border border-clinical-700/60 shadow-xl space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100">Flexible Electrode Patch Heatmap</h3>
            <p className="text-[11px] text-slate-400">Continuous 2D Gaussian Bioimpedance Interpolation</p>
          </div>
        </div>
        <span className="text-[10px] font-mono bg-clinical-800 text-teal-300 px-2.5 py-1 rounded-lg border border-clinical-700">
          8-Point Active Array
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Heatmap Canvas */}
        <div className="md:col-span-7 relative flex justify-center bg-clinical-950/60 rounded-xl p-3 border border-clinical-800">
          <canvas
            ref={canvasRef}
            width={340}
            height={260}
            onClick={handleCanvasClick}
            className="cursor-pointer rounded-xl transition-transform hover:scale-[1.01]"
          />
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[10px] bg-clinical-900/90 border border-clinical-700/60 px-3 py-1.5 rounded-lg text-slate-300 backdrop-blur-sm">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block"></span> Congestion / Edema
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-400 inline-block"></span> Normal Baseline
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block"></span> Elevated R
            </span>
          </div>
        </div>

        {/* Electrode Region Details */}
        <div className="md:col-span-5 bg-clinical-800/60 border border-clinical-700/50 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-clinical-700/40 pb-2">
            <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
              <Crosshair className="w-3.5 h-3.5 text-teal-400" />
              Region {currentSel.pair} Details
            </span>
            <span className="text-[10px] font-mono text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded">
              Selected
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-clinical-900/60 p-2.5 rounded-lg border border-clinical-700/30">
              <span className="text-[10px] text-slate-400 block">Resistance (Real R)</span>
              <span className="text-base font-bold font-mono text-slate-100">{currentSel.rValue} Ω</span>
            </div>

            <div className="bg-clinical-900/60 p-2.5 rounded-lg border border-clinical-700/30">
              <span className="text-[10px] text-slate-400 block">Reactance (Xc)</span>
              <span className="text-base font-bold font-mono text-slate-100">165.2 Ω</span>
            </div>

            <div className="bg-clinical-900/60 p-2.5 rounded-lg border border-clinical-700/30">
              <span className="text-[10px] text-slate-400 block">Impedance (|Z|)</span>
              <span className="text-base font-bold font-mono text-teal-300">
                {Math.round(Math.hypot(currentSel.rValue, 165.2))} Ω
              </span>
            </div>

            <div className="bg-clinical-900/60 p-2.5 rounded-lg border border-clinical-700/30">
              <span className="text-[10px] text-slate-400 block">Phase Angle (θ)</span>
              <span className="text-base font-bold font-mono text-slate-100">{currentSel.phaseValue}°</span>
            </div>
          </div>

          {/* Regional Deviation vs Patient Baseline */}
          <div className="pt-2">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-400">Deviation from Baseline:</span>
              <span
                className={`font-mono font-semibold flex items-center gap-1 ${
                  Math.abs(rDiff) < 5
                    ? 'text-emerald-400'
                    : rDiff > 0
                    ? 'text-amber-400'
                    : 'text-indigo-400'
                }`}
              >
                {rDiff > 0 ? (
                  <ArrowUpRight className="w-3.5 h-3.5" />
                ) : rDiff < 0 ? (
                  <ArrowDownRight className="w-3.5 h-3.5" />
                ) : (
                  <Minus className="w-3.5 h-3.5" />
                )}
                {rDiff > 0 ? '+' : ''}
                {rDiff.toFixed(1)}%
              </span>
            </div>
            <p className="text-[10px] text-slate-400 leading-tight">
              Click any node on the patch map to inspect localized micro-impedance shifts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
