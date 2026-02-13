import { GoogleGenAI } from "@google/genai";
import { Node, Edge, WorkflowExecutionResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Simulates a workflow execution using Gemini to hallucinate/simulate the data flow.
 * It takes the current workflow structure and asks Gemini to pretend it ran the workflow.
 */
export const simulateWorkflowExecution = async (
  nodes: Node[],
  edges: Edge[]
): Promise<WorkflowExecutionResult[]> => {
  const model = 'gemini-3-flash-preview';
  
  // Sort nodes topologically (simple version: find start, follow edges)
  // For this simulation, we will send the entire graph structure to Gemini 
  // and ask it to return an array of execution results for each node.
  
  const prompt = `
    You are a backend workflow engine simulator for n8n.
    I will provide a list of nodes and connections representing an automation workflow.
    
    Your task is to SIMULATE the execution of this workflow step-by-step.
    For each node, generate realistic JSON output data that would result from that node's execution.
    
    The workflow starts at the 'webhook' or 'schedule' node.
    Pass data from one node to the next.
    
    If there is a 'gemini' node, simulate a smart AI response based on previous input.
    If there is a 'http-request' node, simulate a realistic API response (e.g., from JSONPlaceholder or GitHub).
    If there is a 'code' node, simulate a data transformation.
    
    NODES:
    ${JSON.stringify(nodes.map(n => ({ id: n.id, type: n.type, label: n.data.label })), null, 2)}
    
    EDGES:
    ${JSON.stringify(edges, null, 2)}
    
    Return ONLY a JSON array of objects. Each object must have:
    - nodeId: string
    - output: object (the JSON data produced by this node)
    - status: 'success'
    - executionTime: number (random realistic ms)
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = response.text;
    if (!text) return [];
    
    return JSON.parse(text) as WorkflowExecutionResult[];
  } catch (error) {
    console.error("Simulation failed", error);
    return [];
  }
};

/**
 * Helper to explain a specific n8n concept or node
 */
export const explainConcept = async (query: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Explain this n8n concept simply in 2 sentences: ${query}`,
    });
    return response.text || "Could not generate explanation.";
  } catch (e) {
    return "AI service unavailable.";
  }
};
