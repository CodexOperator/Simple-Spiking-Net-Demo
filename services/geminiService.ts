
import { GoogleGenAI } from "@google/genai";
import { Neuron, Synapse } from "../types";

export const analyzeNetworkDynamics = async (neurons: Neuron[], synapses: Synapse[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    I have a small Spiking Neural Network (SNN) with ${neurons.length} neurons and ${synapses.length} synapses.
    The neurons use Leaky Integrate-and-Fire (LIF) dynamics similar to snnTorch.
    
    Neuron Data:
    ${neurons.map(n => `- ID: ${n.id}, Beta: ${n.beta}, Threshold: ${n.threshold}`).join('\n')}
    
    Synapse Weights:
    ${synapses.map(s => `- From ${s.sourceId} to ${s.targetId}: weight ${s.weight}`).join('\n')}
    
    Can you briefly explain how these neurons will likely interact? Identify if there are any feedback loops, pacemakers, or inhibition patterns. Keep the tone like a helpful AI Research Assistant.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "No analysis available.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to analyze network with Gemini.";
  }
};
