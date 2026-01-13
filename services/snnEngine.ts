
import { Neuron, Synapse } from '../types';

/**
 * Implements a simplified LIF (Leaky Integrate-and-Fire) step.
 * V[t+1] = beta * V[t] + I[t] - S[t] * V_threshold
 */
export const stepSNN = (
  neurons: Neuron[], 
  synapses: Synapse[], 
  inputs: Record<string, number> = {}
): Neuron[] => {
  // 1. Calculate input current (I) for each target neuron from spikes in previous frame
  const inputCurrents: Record<string, number> = { ...inputs };
  
  synapses.forEach(synapse => {
    const source = neurons.find(n => n.id === synapse.sourceId);
    if (source?.spiking) {
      inputCurrents[synapse.targetId] = (inputCurrents[synapse.targetId] || 0) + synapse.weight;
    }
  });

  // 2. Update each neuron
  return neurons.map(neuron => {
    const I = inputCurrents[neuron.id] || 0;
    
    // Spiking logic: Did we spike last step? If so, we reset (simplified subtractive reset)
    // Actually, in snnTorch, reset happens if spike occurred at t.
    let nextV = neuron.membranePotential;
    
    // Decay: beta * V[t]
    nextV = neuron.beta * nextV + I;

    // Check for spike
    const isSpiking = nextV >= neuron.threshold;

    // Subtractive reset (common in snnTorch)
    if (isSpiking) {
      nextV -= neuron.threshold;
    }

    // Clamp potential to prevent it from going too negative (optional but stable)
    if (nextV < 0) nextV = 0;

    // Update history trace
    const nextTrace = [...neuron.trace.slice(-49), nextV];

    return {
      ...neuron,
      membranePotential: nextV,
      spiking: isSpiking,
      trace: nextTrace
    };
  });
};
