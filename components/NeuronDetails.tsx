
import React from 'react';
import { LineChart, Line, YAxis, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Neuron, Synapse } from '../types';

interface NeuronDetailsProps {
  neuron: Neuron;
  synapses: Synapse[];
  allNeurons: Neuron[];
  onUpdateNeuron: (updates: Partial<Neuron>) => void;
  onUpdateSynapse: (id: string, weight: number) => void;
}

const NeuronDetails: React.FC<NeuronDetailsProps> = ({ 
  neuron, 
  synapses, 
  allNeurons, 
  onUpdateNeuron,
  onUpdateSynapse 
}) => {
  const chartData = neuron.trace.map((val, idx) => ({ t: idx, v: val }));
  const outgoingSynapses = synapses.filter(s => s.sourceId === neuron.id);

  return (
    <div className="flex flex-col gap-6 p-6 bg-slate-900 border-l border-slate-800 h-full overflow-y-auto">
      <div>
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
          Neuron: {neuron.id}
        </h2>
        <p className="text-sm text-slate-400">Leaky Integrate-and-Fire Model</p>
      </div>

      <div className="h-40 bg-slate-950 rounded-lg p-2 border border-slate-800">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <YAxis domain={[0, neuron.threshold * 1.5]} hide />
            <Line 
              type="monotone" 
              dataKey="v" 
              stroke="#3b82f6" 
              strokeWidth={2} 
              dot={false} 
              isAnimationActive={false} 
            />
            {/* Threshold Line */}
            <Line 
              type="monotone" 
              dataKey={() => neuron.threshold} 
              stroke="#ef4444" 
              strokeDasharray="5 5" 
              dot={false} 
              isAnimationActive={false} 
            />
          </LineChart>
        </ResponsiveContainer>
        <div className="text-[10px] text-center text-slate-500 uppercase mt-1">Membrane Potential (V)</div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-2">
            Beta (Decay Rate: {neuron.beta.toFixed(2)})
          </label>
          <input 
            type="range" min="0" max="1" step="0.01" value={neuron.beta}
            onChange={(e) => onUpdateNeuron({ beta: parseFloat(e.target.value) })}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
          <div className="flex justify-between text-[10px] text-slate-600 mt-1">
            <span>Fast Decay (0)</span>
            <span>Infinite Memory (1)</span>
          </div>
        </div>

        <div>
          <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-2">
            Spiking Threshold (θ: {neuron.threshold.toFixed(2)})
          </label>
          <input 
            type="range" min="0.1" max="5" step="0.1" value={neuron.threshold}
            onChange={(e) => onUpdateNeuron({ threshold: parseFloat(e.target.value) })}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-red-500"
          />
        </div>
      </div>

      <div className="border-t border-slate-800 pt-6">
        <h3 className="text-sm font-bold text-slate-300 mb-4 uppercase tracking-widest">Effector Synapses</h3>
        {outgoingSynapses.length === 0 ? (
          <p className="text-xs text-slate-500 italic">No outgoing connections.</p>
        ) : (
          <div className="space-y-4">
            {outgoingSynapses.map(syn => {
              const target = allNeurons.find(n => n.id === syn.targetId);
              return (
                <div key={syn.id} className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-mono text-slate-400">→ {target?.id}</span>
                    <span className={`text-xs font-bold ${syn.weight >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {syn.weight >= 0 ? 'Excitatory' : 'Inhibitory'}
                    </span>
                  </div>
                  <input 
                    type="range" min="-3" max="3" step="0.1" value={syn.weight}
                    onChange={(e) => onUpdateSynapse(syn.id, parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-slate-500"
                  />
                  <div className="text-center text-[10px] text-slate-500 mt-1">Weight: {syn.weight.toFixed(1)}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default NeuronDetails;
