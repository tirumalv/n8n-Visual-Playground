import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Plus, Play, Info, Loader2, Sparkles } from 'lucide-react';
import { NODE_TYPES, INITIAL_NODES, INITIAL_EDGES } from './constants';
import { Node, Edge, NodeType, WorkflowExecutionResult } from './types';
import { NodeItem } from './components/NodeItem';
import { CanvasNode } from './components/CanvasNode';
import { CodeBlock } from './components/CodeBlock';
import { simulateWorkflowExecution, explainConcept } from './services/gemini';

const App: React.FC = () => {
  // State
  const [nodes, setNodes] = useState<Node[]>(INITIAL_NODES);
  const [edges, setEdges] = useState<Edge[]>(INITIAL_EDGES);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResults, setExecutionResults] = useState<WorkflowExecutionResult[]>([]);
  const [explanation, setExplanation] = useState<string>("");
  const [isExplaining, setIsExplaining] = useState(false);

  // Dragging state
  const [draggedNode, setDraggedNode] = useState<string | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  // Node Drag Handlers
  const handleDragStart = (e: React.DragEvent, type: NodeType) => {
    e.dataTransfer.setData('nodeType', type);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('nodeType') as NodeType;
    if (!type) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const newNode: Node = {
      id: Date.now().toString(),
      type,
      position: {
        x: e.clientX - rect.left - 120, // Center the node roughly
        y: e.clientY - rect.top - 40,
      },
      data: {
        label: NODE_TYPES[type].label,
        description: NODE_TYPES[type].description,
      },
    };

    setNodes((prev) => [...prev, newNode]);
    
    // Auto-connect to previous node if exists (simple UX helper)
    if (nodes.length > 0) {
      const lastNode = nodes[nodes.length - 1];
      const newEdge: Edge = {
        id: `e${lastNode.id}-${newNode.id}`,
        source: lastNode.id,
        target: newNode.id
      };
      setEdges(prev => [...prev, newEdge]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  // Canvas Dragging (Moving Nodes)
  const handleNodeMouseDown = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setDraggedNode(id);
    const node = nodes.find((n) => n.id === id);
    if (node) {
      setOffset({
        x: e.clientX - node.position.x,
        y: e.clientY - node.position.y,
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggedNode) return;

    setNodes((prev) =>
      prev.map((n) => {
        if (n.id === draggedNode) {
          return {
            ...n,
            position: {
              x: e.clientX - offset.x,
              y: e.clientY - offset.y,
            },
          };
        }
        return n;
      })
    );
  };

  const handleMouseUp = () => {
    setDraggedNode(null);
  };

  // Actions
  const handleRunWorkflow = async () => {
    if (nodes.length === 0) return;
    
    setIsExecuting(true);
    setExecutionResults([]); // Clear previous
    
    // Simulate API delay for realism before calling Gemini
    await new Promise(r => setTimeout(r, 600));

    const results = await simulateWorkflowExecution(nodes, edges);
    setExecutionResults(results);
    setIsExecuting(false);
  };

  const deleteNode = (id: string) => {
    setNodes(nodes.filter(n => n.id !== id));
    setEdges(edges.filter(e => e.source !== id && e.target !== id));
    if (selectedNodeId === id) setSelectedNodeId(null);
  };

  const getExplanation = async () => {
    if (!selectedNodeId) return;
    const node = nodes.find(n => n.id === selectedNodeId);
    if (!node) return;

    setIsExplaining(true);
    const text = await explainConcept(`What does the ${node.data.label} node do in an n8n workflow?`);
    setExplanation(text);
    setIsExplaining(false);
  };

  // Derived State
  const selectedResult = executionResults.find(r => r.nodeId === selectedNodeId);
  const lastResult = executionResults.length > 0 ? executionResults[executionResults.length - 1] : null;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#1a1a1a] text-white">
      {/* Sidebar */}
      <div className="w-64 flex flex-col border-r border-[#333] bg-[#222]">
        <div className="p-4 border-b border-[#333] flex items-center gap-2">
           <span className="text-xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">n8n</span>
           <span className="text-xs font-mono text-gray-400 mt-1">Playground</span>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Nodes</div>
          {Object.keys(NODE_TYPES).map((type) => (
            <NodeItem 
              key={type} 
              type={type as NodeType} 
              onDragStart={handleDragStart} 
            />
          ))}
        </div>

        <div className="p-4 border-t border-[#333]">
           <div className="text-xs text-gray-500 mb-2">
             Drag nodes to canvas to build your workflow.
           </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative">
        {/* Toolbar */}
        <div className="h-14 border-b border-[#333] bg-[#222] flex items-center justify-between px-6 z-20">
          <div className="flex items-center gap-4">
             <h1 className="font-semibold text-sm text-gray-200">My Workflow</h1>
             <span className="px-2 py-0.5 rounded-full bg-green-900/30 text-green-500 text-xs border border-green-900">Active</span>
          </div>
          <button 
            onClick={handleRunWorkflow}
            disabled={isExecuting}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-md font-medium text-sm transition-all
              ${isExecuting 
                ? 'bg-gray-600 cursor-not-allowed opacity-70' 
                : 'bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-900/20'}
            `}
          >
            {isExecuting ? <Loader2 className="animate-spin" size={16} /> : <Play size={16} fill="currentColor" />}
            {isExecuting ? 'Executing...' : 'Execute Workflow'}
          </button>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 relative bg-[#1a1a1a] overflow-hidden">
          {/* Background Grid */}
          <div 
             className="absolute inset-0 opacity-10 pointer-events-none"
             style={{
               backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
               backgroundSize: '20px 20px'
             }}
          />

          {/* Interactive Canvas */}
          <div 
            ref={canvasRef}
            className="absolute inset-0"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onClick={() => setSelectedNodeId(null)}
          >
            {/* Edges (SVG Lines) */}
            <svg className="absolute inset-0 pointer-events-none w-full h-full z-0">
              {edges.map(edge => {
                const source = nodes.find(n => n.id === edge.source);
                const target = nodes.find(n => n.id === edge.target);
                if (!source || !target) return null;

                // Simple path calculation logic
                const sx = source.position.x + 240; // width of node is w-60 (240px)
                const sy = source.position.y + 40; // Approx middle height
                const tx = target.position.x;
                const ty = target.position.y + 40;

                const c1x = sx + (tx - sx) / 2;
                const c1y = sy;
                const c2x = sx + (tx - sx) / 2;
                const c2y = ty;

                return (
                  <path
                    key={edge.id}
                    d={`M ${sx} ${sy} C ${c1x} ${c1y} ${c2x} ${c2y} ${tx} ${ty}`}
                    stroke="#555"
                    strokeWidth="2"
                    fill="none"
                  />
                );
              })}
            </svg>

            {/* Nodes */}
            {nodes.map(node => (
              <CanvasNode
                key={node.id}
                node={node}
                isSelected={selectedNodeId === node.id}
                onSelect={setSelectedNodeId}
                onDelete={deleteNode}
                onMouseDown={handleNodeMouseDown}
                latestResult={executionResults.find(r => r.nodeId === node.id)}
              />
            ))}
            
            {nodes.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-gray-600 pointer-events-none">
                 <div className="text-center">
                    <p className="text-lg font-medium mb-1">Canvas is empty</p>
                    <p className="text-sm">Drag nodes from the sidebar to start</p>
                 </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Panel (Execution Results) */}
        <div className="h-64 bg-[#222] border-t border-[#333] flex flex-col z-20 shadow-[-10px_0_20px_rgba(0,0,0,0.5)]">
           <div className="flex items-center justify-between px-4 py-2 border-b border-[#333] bg-[#2a2a2a]">
              <span className="text-xs font-bold text-gray-300 uppercase tracking-wide">
                {selectedNodeId ? `Output: ${nodes.find(n => n.id === selectedNodeId)?.data.label}` : 'Workflow Output'}
              </span>
              {selectedNodeId && (
                <button 
                  onClick={getExplanation}
                  className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
                >
                   {isExplaining ? <Loader2 size={12} className="animate-spin"/> : <Sparkles size={12} />}
                   Explain Node
                </button>
              )}
           </div>
           
           <div className="flex-1 flex overflow-hidden">
             {/* Left: JSON Viewer */}
             <div className="flex-1 p-2 overflow-hidden flex flex-col">
               {selectedResult ? (
                 <CodeBlock data={selectedResult.output} title="JSON Output" />
               ) : lastResult ? (
                 <CodeBlock data={lastResult.output} title="Final Workflow Output" />
               ) : (
                 <div className="h-full flex items-center justify-center text-gray-500 text-sm italic">
                    {isExecuting ? 'Waiting for execution...' : 'Run the workflow to see data output.'}
                 </div>
               )}
             </div>
             
             {/* Right: AI Explanation (Contextual) */}
             {explanation && (
               <div className="w-80 border-l border-[#333] bg-[#1e1e1e] p-4 overflow-y-auto">
                 <div className="flex items-center gap-2 mb-3 text-blue-400">
                    <Info size={16} />
                    <span className="font-semibold text-sm">AI Insight</span>
                 </div>
                 <p className="text-sm text-gray-300 leading-relaxed">
                   {explanation}
                 </p>
               </div>
             )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default App;
