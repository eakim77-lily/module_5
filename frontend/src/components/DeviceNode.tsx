'use client';

import { Handle, Position } from 'reactflow';

type DeviceType = 'FIREWALL' | 'IPS' | 'ANTI_DDOS' | 'WIPS';
type DeviceStatus = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'ERROR';

interface DeviceNodeData {
  name: string;
  ip_address: string;
  device_type: DeviceType;
  status: DeviceStatus;
}

interface DeviceNodeProps {
  data: DeviceNodeData;
}

export default function DeviceNode({ data }: DeviceNodeProps) {
  const getTypeBorderColor = (type: DeviceType) => {
    switch (type) {
      case 'FIREWALL':
        return 'border-l-red-500';
      case 'IPS':
        return 'border-l-blue-500';
      case 'ANTI_DDOS':
        return 'border-l-green-500';
      case 'WIPS':
        return 'border-l-orange-500';
    }
  };

  const getTypeBadgeColor = (type: DeviceType) => {
    switch (type) {
      case 'FIREWALL':
        return 'bg-red-100 text-red-700';
      case 'IPS':
        return 'bg-blue-100 text-blue-700';
      case 'ANTI_DDOS':
        return 'bg-green-100 text-green-700';
      case 'WIPS':
        return 'bg-orange-100 text-orange-700';
    }
  };

  const getStatusColor = (status: DeviceStatus) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-400';
      case 'INACTIVE':
        return 'bg-gray-400';
      case 'MAINTENANCE':
        return 'bg-orange-400';
      case 'ERROR':
        return 'bg-red-500';
    }
  };

  return (
    <div
      className={`bg-white border-l-4 ${getTypeBorderColor(
        data.device_type
      )} rounded-lg shadow-lg p-4 min-w-[180px]`}
    >
      <Handle type="target" position={Position.Left} />
      <div className="flex items-start justify-between mb-2">
        <div className="font-bold text-sm text-gray-900">{data.name}</div>
        <div
          className={`${getStatusColor(
            data.status
          )} w-3 h-3 rounded-full ml-2`}
          title={data.status}
        />
      </div>
      <div className="text-xs text-gray-600">{data.ip_address}</div>
      <div className={`text-xs mt-1 px-1.5 py-0.5 rounded inline-block ${getTypeBadgeColor(data.device_type)}`}>{data.device_type}</div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
