'use client';

import { useCallback, useMemo, useEffect, useRef } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Panel,
  ReactFlowProvider,
  useNodesState,
  useEdgesState,
  Connection,
  Edge,
  Node as ReactFlowNode,
  NodeTypes,
  MarkerType,
  useReactFlow,
} from 'reactflow';
import 'reactflow/dist/style.css';

import { useDiagramStore, Node as DiagramNode, Edge as DiagramEdge } from '@/store/diagramStore';
import { StartNode, EndNode, ActionNode, DecisionNode, CustomNode } from './nodes';
import { getLayoutedElements } from '@/lib/layoutUtils';
import NodeToolbar from './NodeToolbar';
import NodePropertiesPanel from './NodePropertiesPanel';
import CanvasHelp from './CanvasHelp';
import CustomEdge from './CustomEdge';

// Convert diagram store nodes to ReactFlow nodes
const convertToReactFlowNodes = (nodes: DiagramNode[]): ReactFlowNode[] => {
  return nodes.map((node) => ({
    id: node.id,
    type: node.type,
    position: node.position,
    data: {
      label: node.label,
      ...node.data,
    },
  }));
};

// Convert diagram store edges to ReactFlow edges
const convertToReactFlowEdges = (edges: DiagramEdge[]): Edge[] => {
  return edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    label: edge.label,
    type: edge.type === 'conditional' ? 'smoothstep' : 'default',
    animated: true,
    selectable: true,
    deletable: true,
    focusable: true,
    markerEnd: {
      type: MarkerType.ArrowClosed,
      width: 20,
      height: 20,
    },
    style: {
      strokeWidth: 2,
      stroke: edge.type === 'conditional' ? '#f59e0b' : '#6366f1',
    },
  }));
};

function CanvasContent() {
  const { nodes: diagramNodes, edges: diagramEdges, setEdges, updateNode, setSelectedNode } = useDiagramStore();
  const { fitView } = useReactFlow();
  const hasAppliedLayoutRef = useRef(false);

  // Convert store data to ReactFlow format
  const initialNodes = useMemo(() => convertToReactFlowNodes(diagramNodes), [diagramNodes]);
  const initialEdges = useMemo(() => convertToReactFlowEdges(diagramEdges), [diagramEdges]);

  const [nodes, setNodesState, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdgesState, onEdgesChange] = useEdgesState(initialEdges);

  // Apply auto-layout when nodes are added
  useEffect(() => {
    if (diagramNodes.length > 0 && !hasAppliedLayoutRef.current) {
      // Check if nodes need layout (all at 0,0 or new nodes added)
      const needsLayout = diagramNodes.some(
        (node) => node.position.x === 0 && node.position.y === 0
      );

      if (needsLayout) {
        const reactFlowNodes = convertToReactFlowNodes(diagramNodes);
        const reactFlowEdges = convertToReactFlowEdges(diagramEdges);
        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
          reactFlowNodes,
          reactFlowEdges,
          'TB'
        );

        setNodesState(layoutedNodes);
        setEdgesState(layoutedEdges);

        // Update store with new positions
        layoutedNodes.forEach((node) => {
          updateNode(node.id, { position: node.position });
        });

        hasAppliedLayoutRef.current = true;

        // Fit view after layout
        setTimeout(() => {
          fitView({ padding: 0.2, duration: 300 });
        }, 50);
      }
    }
  }, [diagramNodes, diagramEdges, setNodesState, setEdgesState, updateNode, fitView]);

  // Sync with store when nodes/edges change externally
  useEffect(() => {
    const reactFlowNodes = convertToReactFlowNodes(diagramNodes);
    const reactFlowEdges = convertToReactFlowEdges(diagramEdges);

    setNodesState(reactFlowNodes);
    setEdgesState(reactFlowEdges);
  }, [diagramNodes, diagramEdges, setNodesState, setEdgesState]);

  // Register custom node types
  const nodeTypes: NodeTypes = useMemo(
    () => ({
      start: StartNode,
      end: EndNode,
      action: ActionNode,
      decision: DecisionNode,
      custom: CustomNode,
    }),
    []
  );

  // Register custom edge types
  const edgeTypes = useMemo(
    () => ({
      default: CustomEdge,
      smoothstep: CustomEdge,
      conditional: CustomEdge,
    }),
    []
  );

  // Handle new connections
  const onConnect = useCallback(
    (connection: Connection) => {
      const newEdge: DiagramEdge = {
        id: `edge-${connection.source}-${connection.target}-${Date.now()}`,
        source: connection.source!,
        target: connection.target!,
        label: '',
        type: 'default',
      };

      // Add to store
      setEdges([...diagramEdges, newEdge]);
    },
    [diagramEdges, setEdges]
  );

  // Handle node drag end - update store with new positions
  const onNodeDragStop = useCallback(
    (_event: React.MouseEvent, node: ReactFlowNode) => {
      updateNode(node.id, { position: node.position });
    },
    [updateNode]
  );

  // Handle nodes delete
  const onNodesDelete = useCallback(
    (deleted: ReactFlowNode[]) => {
      deleted.forEach((node) => {
        const storeNode = diagramNodes.find((n) => n.id === node.id);
        if (storeNode) {
          useDiagramStore.getState().deleteNode(node.id);
        }
      });
    },
    [diagramNodes]
  );

  // Handle edges delete
  const onEdgesDelete = useCallback(
    (deleted: Edge[]) => {
      deleted.forEach((edge) => {
        const storeEdge = diagramEdges.find((e) => e.id === edge.id);
        if (storeEdge) {
          useDiagramStore.getState().deleteEdge(edge.id);
        }
      });
    },
    [diagramEdges]
  );

  // Handle node selection
  const onNodeClick = useCallback(
    (_event: React.MouseEvent, node: ReactFlowNode) => {
      setSelectedNode(node.id);
    },
    [setSelectedNode]
  );

  // Handle pane click (deselect)
  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, [setSelectedNode]);

  // Handle edge click (for debugging)
  const onEdgeClick = useCallback(
    (_event: React.MouseEvent, edge: Edge) => {
      console.log('Edge clicked:', edge.id);
    },
    []
  );

  return (
    <div className="w-full h-full bg-gray-50 relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeDragStop={onNodeDragStop}
        onNodesDelete={onNodesDelete}
        onEdgesDelete={onEdgesDelete}
        onNodeClick={onNodeClick}
        onEdgeClick={onEdgeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        attributionPosition="bottom-left"
        minZoom={0.1}
        maxZoom={4}
        defaultEdgeOptions={{
          animated: true,
          style: { strokeWidth: 2 },
        }}
        deleteKeyCode="Delete"
        multiSelectionKeyCode="Shift"
        selectNodesOnDrag={false}
      >
        <Background color="#aaa" gap={16} />
        <Controls />
        <MiniMap
          nodeColor={(node) => {
            switch (node.type) {
              case 'start':
                return '#22c55e';
              case 'end':
                return '#ef4444';
              case 'action':
                return '#3b82f6';
              case 'decision':
                return '#facc15';
              case 'custom':
                return '#a855f7';
              default:
                return '#6366f1';
            }
          }}
          maskColor="rgba(0, 0, 0, 0.1)"
        />
        <Panel position="top-left" className="bg-white rounded-lg shadow-md p-3 m-2">
          <div className="text-sm font-semibold text-gray-700">
            Nodos: {nodes.length} | Conexiones: {edges.length}
          </div>
        </Panel>

        {/* Node Toolbar */}
        <Panel position="top-right" className="m-2">
          <NodeToolbar />
        </Panel>

        {/* Node Properties Panel */}
        <Panel position="bottom-right" className="m-2">
          <NodePropertiesPanel />
        </Panel>
      </ReactFlow>
    </div>
  );
}

export default function Canvas() {
  return (
    <ReactFlowProvider>
      <CanvasContent />
      <CanvasHelp />
    </ReactFlowProvider>
  );
}
