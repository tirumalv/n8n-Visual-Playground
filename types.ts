export type NodeType = 'webhook' | 'http-request' | 'code' | 'gemini' | 'schedule' | 'slack' | 'email';

export interface NodeData {
  label: string;
  description?: string;
  config?: Record<string, any>;
}

export interface Node {
  id: string;
  type: NodeType;
  position: { x: number; y: number };
  data: NodeData;
}

export interface Edge {
  id: string;
  source: string;
  target: string;
}

export interface WorkflowExecutionResult {
  nodeId: string;
  output: any;
  status: 'success' | 'error' | 'pending';
  executionTime: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
