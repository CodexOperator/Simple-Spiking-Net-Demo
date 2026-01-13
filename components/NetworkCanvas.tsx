
import React, { useRef, useState, useEffect } from 'react';
import { Neuron, Synapse } from '../types';

interface NetworkCanvasProps {
  neurons: Neuron[];
  synapses: Synapse[];
  onManualStimulate: (id: string) => void;
  onUpdateWeight: (id: string, weight: number) => void;
  onSelectNeuron: (id: string | null) => void;
}

const NetworkCanvas: React.FC<NetworkCanvasProps> = ({ 
  neurons, 
  synapses, 
  onManualStimulate,
  onUpdateWeight,
  onSelectNeuron
}) => {
  const [hoveredNeuron, setHoveredNeuron] = useState<string | null>(null);

  return (
    <div className="relative w-full h-full bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden cursor-crosshair shadow-inner">
      <svg className="w-full h-full" viewBox="0 0 800 600">
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="25" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#475569" />
          </marker>
        </defs>

        {/* Synapses (Connections) */}
        {synapses.map((synapse) => {
          const source = neurons.find(n => n.id === synapse.sourceId);
          const target = neurons.find(n => n.id === synapse.targetId);
          if (!source || !target) return null;

          const isActive = source.spiking;

          return (
            <g key={synapse.id}>
              <line
                x1={source.x}
                y1={source.y}
                x2={target.x}
                y2={target.y}
                stroke={isActive ? "#fbbf24" : "#475569"}
                strokeWidth={Math.abs(synapse.weight) * 5 + 1}
                strokeDasharray={synapse.weight < 0 ? "5,5" : "0"}
                className="transition-all duration-100"
                markerEnd="url(#arrowhead)"
              />
              {/* Visual Pulse for spikes */}
              {isActive && (
                <circle r="4" fill="#fbbf24">
                  <animateMotion
                    dur="0.2s"
                    repeatCount="1"
                    path={`M ${source.x} ${source.y} L ${target.x} ${target.y}`}
                  />
                </circle>
              )}
            </g>
          );
        })}

        {/* Neurons */}
        {neurons.map((neuron) => {
          const fillOpacity = Math.min(1, neuron.membranePotential / neuron.threshold);
          
          return (
            <g 
              key={neuron.id}
              className="cursor-pointer group"
              onMouseEnter={() => setHoveredNeuron(neuron.id)}
              onMouseLeave={() => setHoveredNeuron(null)}
              onClick={() => onSelectNeuron(neuron.id)}
            >
              {/* Halo */}
              {neuron.spiking && (
                <circle
                  cx={neuron.x}
                  cy={neuron.y}
                  r={30}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="2"
                >
                  <animate attributeName="r" from="20" to="40" dur="0.2s" repeatCount="1" />
                  <animate attributeName="opacity" from="1" to="0" dur="0.2s" repeatCount="1" />
                </circle>
              )}

              {/* Main Circle */}
              <circle
                cx={neuron.x}
                cy={neuron.y}
                r={20}
                fill="#1e293b"
                stroke={neuron.spiking ? "#f59e0b" : (hoveredNeuron === neuron.id ? "#60a5fa" : "#334155")}
                strokeWidth="2"
                className="transition-colors duration-200"
              />
              
              {/* Potential Indicator (Fill) */}
              <circle
                cx={neuron.x}
                cy={neuron.y}
                r={16 * fillOpacity}
                fill={neuron.spiking ? "#fbbf24" : "#3b82f6"}
                className="pointer-events-none transition-all duration-75"
              />

              {/* Label */}
              <text
                x={neuron.x}
                y={neuron.y + 40}
                textAnchor="middle"
                className="text-[10px] fill-slate-400 font-medium select-none uppercase tracking-widest"
              >
                {neuron.id}
              </text>

              {/* Action Buttons Overlay */}
              {hoveredNeuron === neuron.id && (
                <foreignObject x={neuron.x - 30} y={neuron.y - 60} width="60" height="30">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onManualStimulate(neuron.id);
                    }}
                    className="bg-amber-500 hover:bg-amber-600 text-slate-900 text-[10px] font-bold py-1 px-2 rounded-full shadow-lg transition-all"
                  >
                    IMPULSE
                  </button>
                </foreignObject>
              )}
            </g>
          );
        })}
      </svg>
      
      {/* Legend */}
      <div className="absolute bottom-4 left-4 flex gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
          <span>Potential (V)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
          <span>Spike (S)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 border-t border-dashed border-slate-500"></div>
          <span>Inhibitory (-W)</span>
        </div>
      </div>
    </div>
  );
};

export default NetworkCanvas;
