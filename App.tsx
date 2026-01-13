
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Neuron, Synapse, SimulationState } from './types';
import { stepSNN } from './services/snnEngine';
import NetworkCanvas from './components/NetworkCanvas';
import NeuronDetails from './components/NeuronDetails';
import { analyzeNetworkDynamics } from './services/geminiService';

const INITIAL_NEURONS: Neuron[] = [
  { id: 'N1', x: 200, y: 300, membranePotential: 0, beta: 0.9, threshold: 1.0, spiking: false, trace: Array(50).fill(0) },
  { id: 'N2', x: 400, y: 150, membranePotential: 0, beta: 0.8, threshold: 1.2, spiking: false, trace: Array(50).fill(0) },
  { id: 'N3', x: 400, y: 450, membranePotential: 0, beta: 0.8, threshold: 1.2, spiking: false, trace: Array(50).fill(0) },
  { id: 'N4', x: 600, y: 300, membranePotential: 0, beta: 0.95, threshold: 1.5, spiking: false, trace: Array(50).fill(0) },
];

const INITIAL_SYNAPSES: Synapse[] = [
  { id: 'S1-2', sourceId: 'N1', targetId: 'N2', weight: 0.5 },
  { id: 'S1-3', sourceId: 'N1', targetId: 'N3', weight: 0.5 },
  { id: 'S2-4', sourceId: 'N2', targetId: 'N4', weight: 0.8 },
  { id: 'S3-4', sourceId: 'N3', targetId: 'N4', weight: -0.4 }, // Inhibitory
  { id: 'S4-1', sourceId: 'N4', targetId: 'N1', weight: 0.1 },  // Recurrent feedback
];

const App: React.FC = () => {
  const [neurons, setNeurons] = useState<Neuron[]>(INITIAL_NEURONS);
  const [synapses, setSynapses] = useState<Synapse[]>(INITIAL_SYNAPSES);
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [simulationSpeed, setSimulationSpeed] = useState<number>(100); // ms between steps
  const [selectedNeuronId, setSelectedNeuronId] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  // Manual input buffer for "Stimulate" actions
  const pendingInputs = useRef<Record<string, number>>({});

  const handleManualStimulate = useCallback((id: string) => {
    pendingInputs.current[id] = (pendingInputs.current[id] || 0) + 1.0;
  }, []);

  const runStep = useCallback(() => {
    setNeurons(prev => stepSNN(prev, synapses, pendingInputs.current));
    pendingInputs.current = {};
  }, [synapses]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(runStep, simulationSpeed);
    return () => clearInterval(interval);
  }, [isRunning, simulationSpeed, runStep]);

  const handleUpdateNeuron = (id: string, updates: Partial<Neuron>) => {
    setNeurons(prev => prev.map(n => n.id === id ? { ...n, ...updates } : n));
  };

  const handleUpdateSynapse = (id: string, weight: number) => {
    setSynapses(prev => prev.map(s => s.id === id ? { ...s, weight } : s));
  };

  const selectedNeuron = neurons.find(n => n.id === selectedNeuronId);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const result = await analyzeNetworkDynamics(neurons, synapses);
    setAnalysis(result);
    setIsAnalyzing(false);
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-500/30">
      {/* Header */}
      <header className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900/50 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/20">
            <i className="fa-solid fa-brain text-white"></i>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">snnTorch Playground</h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">LIF Neuron Dynamics Simulation</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-lg border border-slate-800">
            <button 
              onClick={() => setIsRunning(!isRunning)}
              className={`w-10 h-10 rounded-md flex items-center justify-center transition-all ${isRunning ? 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20' : 'bg-green-500/10 text-green-500 hover:bg-green-500/20'}`}
            >
              <i className={`fa-solid ${isRunning ? 'fa-pause' : 'fa-play'}`}></i>
            </button>
            <button 
              onClick={runStep}
              className="w-10 h-10 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-100 hover:bg-slate-800"
              title="Step Forward"
            >
              <i className="fa-solid fa-forward-step"></i>
            </button>
            <button 
              onClick={() => {
                setNeurons(INITIAL_NEURONS);
                setSynapses(INITIAL_SYNAPSES);
                setAnalysis(null);
              }}
              className="w-10 h-10 rounded-md flex items-center justify-center text-slate-400 hover:text-red-400 hover:bg-red-950/20"
              title="Reset"
            >
              <i className="fa-solid fa-rotate-left"></i>
            </button>
          </div>

          <div className="h-8 w-px bg-slate-800 mx-2"></div>

          <div className="flex flex-col">
            <label className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">Latency</label>
            <select 
              className="bg-transparent text-xs font-mono outline-none cursor-pointer text-slate-300"
              value={simulationSpeed}
              onChange={(e) => setSimulationSpeed(parseInt(e.target.value))}
            >
              <option value={200} className="bg-slate-900">200ms (Slow)</option>
              <option value={100} className="bg-slate-900">100ms (Normal)</option>
              <option value={50} className="bg-slate-900">50ms (Fast)</option>
              <option value={16} className="bg-slate-900">16ms (Realtime)</option>
            </select>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Toolbar/Analysis Area */}
        <aside className="w-80 border-r border-slate-800 flex flex-col bg-slate-900/30 overflow-y-auto">
          <div className="p-6">
            <h2 className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-4">Laboratory Assistant</h2>
            <button 
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white rounded-lg text-sm font-semibold shadow-lg shadow-indigo-900/20 flex items-center justify-center gap-2 transition-all"
            >
              {isAnalyzing ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-wand-magic-sparkles"></i>}
              Analyze Dynamics
            </button>

            {analysis && (
              <div className="mt-6 bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs leading-relaxed text-slate-400 space-y-3 animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="flex items-center gap-2 text-indigo-400 font-bold uppercase tracking-tighter text-[10px]">
                  <i className="fa-solid fa-comment-nodes"></i>
                  Gemini Insights
                </div>
                <div className="prose prose-invert prose-xs">
                  {analysis}
                </div>
              </div>
            )}

            {!analysis && !isAnalyzing && (
              <div className="mt-6 p-4 border border-dashed border-slate-800 rounded-xl text-center">
                <i className="fa-solid fa-microscope text-slate-700 text-3xl mb-3"></i>
                <p className="text-[11px] text-slate-500">Stimulate neurons or adjust weights, then ask Gemini to interpret the emergent patterns.</p>
              </div>
            )}
          </div>

          <div className="mt-auto p-6 border-t border-slate-800 bg-slate-950/50">
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 mb-2">
              <span>SYSTEM STATUS</span>
              <span className="text-green-500 flex items-center gap-1">
                <span className="w-1 h-1 bg-green-500 rounded-full animate-pulse"></span>
                ACTIVE
              </span>
            </div>
            <div className="space-y-1">
              <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 w-3/4"></div>
              </div>
              <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 w-1/2"></div>
              </div>
            </div>
          </div>
        </aside>

        {/* Workspace */}
        <section className="flex-1 relative flex flex-col min-w-0">
          <div className="flex-1 p-8">
            <NetworkCanvas 
              neurons={neurons} 
              synapses={synapses} 
              onManualStimulate={handleManualStimulate}
              onUpdateWeight={handleUpdateSynapse}
              onSelectNeuron={setSelectedNeuronId}
            />
          </div>
        </section>

        {/* Right Details Panel */}
        <aside className="w-96">
          {selectedNeuron ? (
            <NeuronDetails 
              neuron={selectedNeuron}
              synapses={synapses}
              allNeurons={neurons}
              onUpdateNeuron={(updates) => handleUpdateNeuron(selectedNeuron.id, updates)}
              onUpdateSynapse={handleUpdateSynapse}
            />
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-12 text-center bg-slate-900/50">
              <div className="w-20 h-20 rounded-full bg-slate-800/50 flex items-center justify-center mb-6 border border-slate-700">
                <i className="fa-solid fa-crosshairs text-slate-600 text-2xl"></i>
              </div>
              <h3 className="text-slate-300 font-bold mb-2">No Selection</h3>
              <p className="text-slate-500 text-xs">Select a neuron on the canvas to configure its Leaky Integrate-and-Fire parameters.</p>
            </div>
          )}
        </aside>
      </main>

      {/* Footer / Status Bar */}
      <footer className="h-8 bg-indigo-950/20 border-t border-slate-800 flex items-center px-4 justify-between text-[10px] text-slate-500 font-mono">
        <div className="flex gap-4">
          <span>COORDINATES: READY</span>
          <span>SNN_VERSION: 1.0.0-ALPHA</span>
        </div>
        <div className="flex items-center gap-2">
          <span>MODEL: L.I.F. (Leaky Integrate-and-Fire)</span>
          <div className="w-2 h-2 rounded-full bg-blue-500"></div>
        </div>
      </footer>
    </div>
  );
};

export default App;
