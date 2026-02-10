'use client';

import { useMemo } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  BackgroundVariant,
  Position,
  useNodesState,
  useEdgesState,
} from 'reactflow';
import 'reactflow/dist/style.css';
import DeviceNode from './DeviceNode';

type DeviceType = 'FIREWALL' | 'IPS' | 'ANTI_DDOS' | 'WIPS';
type DeviceStatus = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'ERROR';

interface Device {
  id: number;
  name: string;
  ip_address: string;
  device_type: DeviceType;
  status: DeviceStatus;
}

interface TopologyEdge {
  source: string;
  target: string;
  order: number;
}

interface TopologyLayer {
  id: string;
  label: string;
  order: number;
}

interface NetworkTopologyProps {
  devices: Device[];
  edges?: TopologyEdge[];
  layers?: TopologyLayer[];
}

const LAYER_X_SPACING = 280;
const DEVICE_Y_SPACING = 120;
const DEVICE_NODE_HEIGHT = 90;

export default function NetworkTopology({ devices, edges = [], layers = [] }: NetworkTopologyProps) {
  const nodeTypes = useMemo(() => ({ deviceNode: DeviceNode }), []);

  // Horizontal layout: Internet(left) → device layers → Internal LAN(right)
  const initialNodes: Node[] = useMemo(() => {
    const nodes: Node[] = [];

    // Group devices by type
    const devicesByType: Record<DeviceType, Device[]> = {
      FIREWALL: [],
      IPS: [],
      ANTI_DDOS: [],
      WIPS: [],
    };

    devices.forEach((device) => {
      devicesByType[device.device_type]?.push(device);
    });

    // Determine active layers (only types with devices)
    const deviceTypeOrder: DeviceType[] = ['ANTI_DDOS', 'FIREWALL', 'IPS', 'WIPS'];
    const activeLayers: { type: string; devices: Device[] }[] = [];

    deviceTypeOrder.forEach((type) => {
      if (devicesByType[type].length > 0) {
        activeLayers.push({ type, devices: devicesByType[type] });
      }
    });

    // Calculate max devices in any layer for vertical centering
    const maxDevicesInLayer = Math.max(1, ...activeLayers.map((l) => l.devices.length));
    const totalHeight = maxDevicesInLayer * DEVICE_Y_SPACING;
    const centerY = totalHeight / 2;

    let currentX = 0;

    // Internet node (left)
    nodes.push({
      id: 'internet',
      type: 'default',
      position: { x: currentX, y: centerY - 25 },
      data: { label: 'Internet' },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      style: {
        background: '#1e40af',
        color: 'white',
        border: '2px solid #1e3a8a',
        borderRadius: '50%',
        width: '100px',
        height: '100px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '13px',
        fontWeight: 'bold',
      },
    });
    currentX += LAYER_X_SPACING;

    // Device layers (left to right)
    activeLayers.forEach((layer) => {
      const layerDeviceCount = layer.devices.length;
      const layerHeight = layerDeviceCount * DEVICE_Y_SPACING;
      const startY = centerY - layerHeight / 2 + (DEVICE_Y_SPACING - DEVICE_NODE_HEIGHT) / 2;

      layer.devices.forEach((device, index) => {
        nodes.push({
          id: `device-${device.id}`,
          type: 'deviceNode',
          position: { x: currentX, y: startY + index * DEVICE_Y_SPACING },
          sourcePosition: Position.Right,
          targetPosition: Position.Left,
          data: {
            name: device.name,
            ip_address: device.ip_address,
            device_type: device.device_type,
            status: device.status,
          },
        });
      });

      currentX += LAYER_X_SPACING;
    });

    // Internal LAN node (right)
    nodes.push({
      id: 'internal_lan',
      type: 'default',
      position: { x: currentX, y: centerY - 25 },
      data: { label: 'Internal LAN' },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      style: {
        background: '#059669',
        color: 'white',
        border: '2px solid #047857',
        borderRadius: '50%',
        width: '100px',
        height: '100px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '12px',
        fontWeight: 'bold',
      },
    });

    return nodes;
  }, [devices]);

  const initialEdges: Edge[] = useMemo(() => {
    const edgeList: Edge[] = [];

    const devicesByType: Record<string, Device[]> = {
      FIREWALL: [],
      IPS: [],
      ANTI_DDOS: [],
      WIPS: [],
    };

    devices.forEach((device) => {
      devicesByType[device.device_type]?.push(device);
    });

    const activeTypes: string[] = [];
    if (devicesByType.ANTI_DDOS.length > 0) activeTypes.push('ANTI_DDOS');
    if (devicesByType.FIREWALL.length > 0) activeTypes.push('FIREWALL');
    if (devicesByType.IPS.length > 0) activeTypes.push('IPS');
    if (devicesByType.WIPS.length > 0) activeTypes.push('WIPS');

    // Internet → first layer
    if (activeTypes.length > 0) {
      const firstType = activeTypes[0];
      devicesByType[firstType].forEach((device) => {
        edgeList.push({
          id: `edge-internet-${device.id}`,
          source: 'internet',
          target: `device-${device.id}`,
          sourceHandle: null,
          targetHandle: null,
          animated: device.status === 'ACTIVE',
          style: { stroke: device.status === 'ERROR' ? '#ef4444' : '#94a3b8', strokeWidth: 2 },
        });
      });
    }

    // Between layers
    for (let i = 0; i < activeTypes.length - 1; i++) {
      const sourceType = activeTypes[i];
      const targetType = activeTypes[i + 1];

      devicesByType[sourceType].forEach((sourceDevice) => {
        devicesByType[targetType].forEach((targetDevice) => {
          edgeList.push({
            id: `edge-${sourceDevice.id}-${targetDevice.id}`,
            source: `device-${sourceDevice.id}`,
            target: `device-${targetDevice.id}`,
            animated: sourceDevice.status === 'ACTIVE' && targetDevice.status === 'ACTIVE',
            style: {
              stroke: sourceDevice.status === 'ERROR' || targetDevice.status === 'ERROR' ? '#ef4444' : '#94a3b8',
              strokeWidth: 1.5,
            },
          });
        });
      });
    }

    // Last layer → Internal LAN
    if (activeTypes.length > 0) {
      const lastType = activeTypes[activeTypes.length - 1];
      devicesByType[lastType].forEach((device) => {
        edgeList.push({
          id: `edge-${device.id}-lan`,
          source: `device-${device.id}`,
          target: 'internal_lan',
          animated: device.status === 'ACTIVE',
          style: { stroke: device.status === 'ERROR' ? '#ef4444' : '#94a3b8', strokeWidth: 2 },
        });
      });
    }

    return edgeList;
  }, [devices]);

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edgesState, , onEdgesChange] = useEdgesState(initialEdges);

  return (
    <div className="bg-white rounded-lg shadow" style={{ height: '500px' }}>
      <ReactFlow
        nodes={nodes}
        edges={edgesState}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        attributionPosition="bottom-right"
      >
        <Controls />
        <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
      </ReactFlow>
    </div>
  );
}
