import dagre from 'dagre';
import { Node, Edge, Position } from 'reactflow';

const nodeWidth = 200;
const nodeHeight = 100;

export const getLayoutedElements = (
  nodes: Node[],
  edges: Edge[],
  direction: 'TB' | 'LR' = 'TB'
) => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  const isHorizontal = direction === 'LR';
  dagreGraph.setGraph({ rankdir: direction, nodesep: 100, ranksep: 150 });

  nodes.forEach((node) => {
    // Adjust node dimensions based on type
    let width = nodeWidth;
    let height = nodeHeight;

    if (node.type === 'start' || node.type === 'end') {
      width = 96; // 24 * 4 (w-24 in Tailwind)
      height = 96;
    } else if (node.type === 'decision') {
      width = 128; // 32 * 4 (w-32 in Tailwind)
      height = 128;
    }

    dagreGraph.setNode(node.id, { width, height });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    
    // We need to pass a slightly different position to notify ReactFlow about the change
    const newNode: Node = {
      ...node,
      targetPosition: isHorizontal ? Position.Left : Position.Top,
      sourcePosition: isHorizontal ? Position.Right : Position.Bottom,
      position: {
        x: nodeWithPosition.x - (nodeWithPosition.width / 2),
        y: nodeWithPosition.y - (nodeWithPosition.height / 2),
      },
    };

    return newNode;
  });

  return { nodes: layoutedNodes, edges };
};

export const shouldApplyLayout = (nodes: Node[]): boolean => {
  // Check if any node has been manually positioned (not at default 0,0)
  const hasManualPositions = nodes.some(
    (node) => node.position.x !== 0 || node.position.y !== 0
  );
  
  // If all nodes are at 0,0, they need layout
  return !hasManualPositions || nodes.length === 0;
};
