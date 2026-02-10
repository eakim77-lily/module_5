'use client';

import { useState, useEffect } from 'react';
import DashboardStats from '@/components/DashboardStats';
import NetworkTopology from '@/components/NetworkTopology';
import DevicesByTypeTable from '@/components/DevicesByTypeTable';

type DeviceType = 'FIREWALL' | 'IPS' | 'ANTI_DDOS' | 'WIPS';
type DeviceStatus = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'ERROR';

interface Device {
  id: number;
  name: string;
  ip_address: string;
  device_type: DeviceType;
  status: DeviceStatus;
  description: string | null;
}

interface Stats {
  total: number;
  by_type: {
    FIREWALL: number;
    IPS: number;
    ANTI_DDOS: number;
    WIPS: number;
  };
  by_status: {
    ACTIVE: number;
    INACTIVE: number;
    MAINTENANCE: number;
    ERROR: number;
  };
}

interface DevicesByType {
  FIREWALL: Device[];
  IPS: Device[];
  ANTI_DDOS: Device[];
  WIPS: Device[];
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({
    total: 0,
    by_type: { FIREWALL: 0, IPS: 0, ANTI_DDOS: 0, WIPS: 0 },
    by_status: { ACTIVE: 0, INACTIVE: 0, MAINTENANCE: 0, ERROR: 0 },
  });
  const [topologyDevices, setTopologyDevices] = useState<Device[]>([]);
  const [topologyEdges, setTopologyEdges] = useState<any[]>([]);
  const [topologyLayers, setTopologyLayers] = useState<any[]>([]);
  const [devicesByType, setDevicesByType] = useState<DevicesByType>({
    FIREWALL: [],
    IPS: [],
    ANTI_DDOS: [],
    WIPS: [],
  });
  const [deviceRiskMap, setDeviceRiskMap] = useState<Record<number, { risk_score: number; risk_level: string; factors: any }>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        // 통계 데이터 조회
        const statsResponse = await fetch('/api/dashboard/stats');
        if (statsResponse.ok) {
          const statsData = await statsResponse.json();
          setStats(statsData);
        } else {
          console.error('Failed to fetch stats');
        }

        // 토폴로지 데이터 조회
        const topologyResponse = await fetch('/api/dashboard/topology');
        if (topologyResponse.ok) {
          const topologyData = await topologyResponse.json();
          setTopologyDevices(topologyData.nodes || []);
          setTopologyEdges(topologyData.edges || []);
          setTopologyLayers(topologyData.layers || []);
        } else {
          console.error('Failed to fetch topology');
        }

        // 타입별 장비 목록 조회
        const devicesByTypeResponse = await fetch(
          '/api/dashboard/devices-by-type'
        );
        if (devicesByTypeResponse.ok) {
          const devicesByTypeData = await devicesByTypeResponse.json();
          setDevicesByType(devicesByTypeData);
        } else {
          console.error('Failed to fetch devices by type');
        }
        // 장비별 결함 확률 조회
        const riskResponse = await fetch('/api/dashboard/device-risk');
        if (riskResponse.ok) {
          const riskData = await riskResponse.json();
          const riskMap: Record<number, any> = {};
          riskData.forEach((r: any) => {
            riskMap[r.device_id] = { risk_score: r.risk_score, risk_level: r.risk_level, factors: r.factors };
          });
          setDeviceRiskMap(riskMap);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">대시보드</h1>

        {/* 통계 카드 */}
        <DashboardStats stats={stats} />

        {/* 네트워크 구성도 */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            네트워크 구성도
          </h2>
          <NetworkTopology devices={topologyDevices} edges={topologyEdges} layers={topologyLayers} />
        </div>

        {/* 제품군별 장비 목록 */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            제품군별 장비 목록
          </h2>
          <DevicesByTypeTable devicesByType={devicesByType} deviceRiskMap={deviceRiskMap} />
        </div>
      </div>
    </div>
  );
}
