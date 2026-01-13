
export interface Neuron {
  id: string;
  x: number;
  y: number;
  membranePotential: number; // V[t]
  beta: number; // Decay rate (0.0 to 1.0)
  threshold: number; // Spiking threshold
  spiking: boolean; // Is it spiking this frame?
  trace: number[]; // History of membrane potential for graphing
}

export interface Synapse {
  id: string;
  sourceId: string;
  targetId: string;
  weight: number;
}

export interface SimulationState {
  neurons: Neuron[];
  synapses: Synapse[];
  timeStep: number;
  isRunning: boolean;
}
