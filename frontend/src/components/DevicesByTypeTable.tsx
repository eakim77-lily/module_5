'use client';

import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';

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

interface TelemetryEvent {
  id: number;
  device_id: number;
  event_type: string;
  severity: string;
  source_ip: string | null;
  dest_ip: string | null;
  source_port: number | null;
  dest_port: number | null;
  protocol: string | null;
  action: string | null;
  threat_name: string | null;
  attack_type: string | null;
  bytes_total: number | null;
  packets_total: number | null;
  session_count: number | null;
  current_rate: number | null;
  threshold_value: number | null;
  cpu_usage: number | null;
  memory_usage: number | null;
  disk_usage: number | null;
  timestamp: string;
}

interface DeviceRisk {
  risk_score: number;
  risk_level: string;
  factors: {
    cpu_trend: number;
    memory_trend: number;
    disk_trend: number;
    cpu_current: number;
    memory_current: number;
    disk_current: number;
    critical_events: number;
    high_events: number;
  };
}

interface DevicesByTypeTableProps {
  devicesByType: {
    FIREWALL: Device[];
    IPS: Device[];
    ANTI_DDOS: Device[];
    WIPS: Device[];
  };
  deviceRiskMap?: Record<number, DeviceRisk>;
}

interface ChartDataPoint {
  time: string;
  value: number;
}

// 장비 타입별 차트 메트릭 정의
const CHART_METRICS: Record<DeviceType, { key: string; label: string; color: string; type: 'avg' | 'count' | 'sum' }[]> = {
  FIREWALL: [
    { key: 'cpu_usage', label: 'CPU %', color: '#EF4444', type: 'avg' },
    { key: 'memory_usage', label: 'MEM %', color: '#F59E0B', type: 'avg' },
    { key: 'disk_usage', label: 'DISK %', color: '#10B981', type: 'avg' },
    { key: 'session_count', label: '세션 수', color: '#3B82F6', type: 'sum' },
    { key: 'bytes_total', label: '트래픽(Bytes)', color: '#8B5CF6', type: 'sum' },
  ],
  IPS: [
    { key: 'cpu_usage', label: 'CPU %', color: '#EF4444', type: 'avg' },
    { key: 'memory_usage', label: 'MEM %', color: '#F59E0B', type: 'avg' },
    { key: 'disk_usage', label: 'DISK %', color: '#10B981', type: 'avg' },
    { key: 'threat_count', label: '위협 탐지 건수', color: '#3B82F6', type: 'count' },
  ],
  ANTI_DDOS: [
    { key: 'cpu_usage', label: 'CPU %', color: '#EF4444', type: 'avg' },
    { key: 'memory_usage', label: 'MEM %', color: '#F59E0B', type: 'avg' },
    { key: 'disk_usage', label: 'DISK %', color: '#10B981', type: 'avg' },
    { key: 'current_rate', label: '현재 Rate', color: '#3B82F6', type: 'avg' },
    { key: 'threshold_value', label: '임계값', color: '#6B7280', type: 'avg' },
  ],
  WIPS: [
    { key: 'cpu_usage', label: 'CPU %', color: '#EF4444', type: 'avg' },
    { key: 'memory_usage', label: 'MEM %', color: '#F59E0B', type: 'avg' },
    { key: 'disk_usage', label: 'DISK %', color: '#10B981', type: 'avg' },
    { key: 'threat_count', label: '위협 탐지 건수', color: '#3B82F6', type: 'count' },
  ],
};

// 1시간 단위로 데이터 집계
function aggregateByHour(events: TelemetryEvent[], metricKey: string, aggregationType: 'avg' | 'count' | 'sum'): ChartDataPoint[] {
  if (events.length === 0) return [];

  const hourlyGroups: Record<string, number[]> = {};

  events.forEach((event) => {
    const date = new Date(event.timestamp);
    const hourKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:00`;

    if (!hourlyGroups[hourKey]) {
      hourlyGroups[hourKey] = [];
    }

    if (metricKey === 'threat_count') {
      // threat_count는 각 시간대의 이벤트 건수
      hourlyGroups[hourKey].push(1);
    } else {
      const value = (event as any)[metricKey];
      if (value !== null && value !== undefined) {
        hourlyGroups[hourKey].push(Number(value));
      }
    }
  });

  const result: ChartDataPoint[] = [];
  const sortedKeys = Object.keys(hourlyGroups).sort();

  sortedKeys.forEach((hourKey) => {
    const values = hourlyGroups[hourKey];
    let aggregatedValue = 0;

    if (values.length > 0) {
      if (aggregationType === 'avg') {
        aggregatedValue = values.reduce((sum, val) => sum + val, 0) / values.length;
      } else if (aggregationType === 'count') {
        aggregatedValue = values.length;
      } else if (aggregationType === 'sum') {
        aggregatedValue = values.reduce((sum, val) => sum + val, 0);
      }
    }

    // 시간 포맷: "MM-DD HH:00"
    const [datePart, timePart] = hourKey.split(' ');
    const [year, month, day] = datePart.split('-');
    const timeLabel = `${month}-${day} ${timePart}`;

    result.push({
      time: timeLabel,
      value: aggregatedValue,
    });
  });

  return result;
}

// 단일 차트 컴포넌트
function MetricChart({
  data,
  label,
  color,
  showWarningLine
}: {
  data: ChartDataPoint[];
  label: string;
  color: string;
  showWarningLine?: boolean;
}) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 bg-gray-50 rounded border border-gray-200">
        <p className="text-sm text-gray-400">데이터 없음</p>
      </div>
    );
  }

  return (
    <div className="border border-gray-200 rounded p-3 bg-white">
      <h4 className="text-sm font-semibold text-gray-700 mb-2">{label}</h4>
      <ResponsiveContainer width="100%" height={160}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 10 }}
            stroke="#6b7280"
          />
          <YAxis
            tick={{ fontSize: 10 }}
            stroke="#6b7280"
          />
          <Tooltip
            contentStyle={{ fontSize: 12 }}
            formatter={(value: number) => value.toFixed(2)}
          />
          {showWarningLine && (
            <ReferenceLine y={85} stroke="#EF4444" strokeDasharray="3 3" label={{ value: '경고', fontSize: 10, fill: '#EF4444' }} />
          )}
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function getRiskStyle(level: string): { bg: string; text: string; bar: string } {
  switch (level) {
    case '위험': return { bg: 'bg-red-100', text: 'text-red-700', bar: 'bg-red-500' };
    case '경고': return { bg: 'bg-orange-100', text: 'text-orange-700', bar: 'bg-orange-500' };
    case '주의': return { bg: 'bg-yellow-100', text: 'text-yellow-700', bar: 'bg-yellow-500' };
    default: return { bg: 'bg-green-100', text: 'text-green-700', bar: 'bg-green-500' };
  }
}

export default function DevicesByTypeTable({ devicesByType, deviceRiskMap = {} }: DevicesByTypeTableProps) {
  const [expandedDevice, setExpandedDevice] = useState<number | null>(null);
  const [telemetryMap, setTelemetryMap] = useState<Record<number, TelemetryEvent[]>>({});
  const [loadingDevice, setLoadingDevice] = useState<number | null>(null);

  const getStatusColor = (status: DeviceStatus) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-100 text-green-800';
      case 'INACTIVE': return 'bg-gray-100 text-gray-800';
      case 'MAINTENANCE': return 'bg-yellow-100 text-yellow-800';
      case 'ERROR': return 'bg-red-100 text-red-800';
    }
  };

  const getTypeColor = (type: DeviceType) => {
    switch (type) {
      case 'FIREWALL': return 'border-red-500';
      case 'IPS': return 'border-blue-500';
      case 'ANTI_DDOS': return 'border-green-500';
      case 'WIPS': return 'border-orange-500';
    }
  };

  const getTypeLabel = (type: DeviceType) => {
    switch (type) {
      case 'FIREWALL': return 'Firewall';
      case 'IPS': return 'IPS';
      case 'ANTI_DDOS': return 'Anti-DDoS';
      case 'WIPS': return 'WIPS';
    }
  };

  const fetchTelemetry = async (deviceId: number) => {
    if (telemetryMap[deviceId]) return; // already cached
    setLoadingDevice(deviceId);
    try {
      const res = await fetch(`/api/telemetry/events?device_id=${deviceId}&limit=200`);
      if (res.ok) {
        const data = await res.json();
        setTelemetryMap((prev) => ({ ...prev, [deviceId]: data }));
      }
    } catch (error) {
      console.error('Error fetching telemetry:', error);
    } finally {
      setLoadingDevice(null);
    }
  };

  const toggleDevice = (deviceId: number) => {
    if (expandedDevice === deviceId) {
      setExpandedDevice(null);
    } else {
      setExpandedDevice(deviceId);
      fetchTelemetry(deviceId);
    }
  };

  const renderTypeSection = (type: DeviceType, devices: Device[]) => {
    const metrics = CHART_METRICS[type];

    return (
      <div key={type} className={`bg-white rounded-lg shadow border-l-4 ${getTypeColor(type)} mb-6`}>
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-bold text-gray-800">
            {getTypeLabel(type)} ({devices.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-8"></th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">장비명</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">IP 주소</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">상태</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">결함 확률</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">설명</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {devices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-gray-500 text-sm">
                    등록된 {getTypeLabel(type)} 장비가 없습니다.
                  </td>
                </tr>
              ) : (
                devices.map((device) => (
                  <>
                    <tr
                      key={device.id}
                      className="hover:bg-gray-50 cursor-pointer"
                      onClick={() => toggleDevice(device.id)}
                    >
                      <td className="px-6 py-4 text-sm text-gray-400">
                        {expandedDevice === device.id ? '▼' : '▶'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {device.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {device.ip_address}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(device.status)}`}>
                          {device.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {(() => {
                          const risk = deviceRiskMap[device.id];
                          if (!risk) return <span className="text-xs text-gray-400">-</span>;
                          const style = getRiskStyle(risk.risk_level);
                          return (
                            <div className="flex items-center gap-2 min-w-[140px]">
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-1">
                                  <span className={`text-xs font-bold ${style.text}`}>
                                    {risk.risk_score.toFixed(1)}%
                                  </span>
                                  <span className={`text-xs px-1.5 py-0.5 rounded font-semibold ${style.bg} ${style.text}`}>
                                    {risk.risk_level}
                                  </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div
                                    className={`h-2 rounded-full ${style.bar}`}
                                    style={{ width: `${Math.min(risk.risk_score, 100)}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                        {device.description || '-'}
                      </td>
                    </tr>
                    {expandedDevice === device.id && (
                      <tr key={`telemetry-${device.id}`}>
                        <td colSpan={6} className="px-6 py-4 bg-gray-50">
                          {loadingDevice === device.id ? (
                            <div className="text-center py-4 text-gray-500">
                              <div className="animate-spin inline-block w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full mr-2"></div>
                              텔레메트리 로딩 중...
                            </div>
                          ) : (telemetryMap[device.id] && telemetryMap[device.id].length > 0) ? (
                            <div>
                              <div className="text-sm font-semibold text-gray-700 mb-3">
                                텔레메트리 차트 (최근 {telemetryMap[device.id].length}건 기반, 1시간 단위 집계)
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {metrics.map((metric) => {
                                  const chartData = aggregateByHour(
                                    telemetryMap[device.id],
                                    metric.key,
                                    metric.type
                                  );
                                  const showWarningLine = ['cpu_usage', 'memory_usage', 'disk_usage'].includes(metric.key);

                                  return (
                                    <MetricChart
                                      key={metric.key}
                                      data={chartData}
                                      label={metric.label}
                                      color={metric.color}
                                      showWarningLine={showWarningLine}
                                    />
                                  );
                                })}
                              </div>
                            </div>
                          ) : (
                            <div className="text-center py-4 text-gray-400 text-sm">
                              이 장비의 텔레메트리 데이터가 없습니다.
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div>
      {renderTypeSection('FIREWALL', devicesByType.FIREWALL)}
      {renderTypeSection('IPS', devicesByType.IPS)}
      {renderTypeSection('ANTI_DDOS', devicesByType.ANTI_DDOS)}
      {renderTypeSection('WIPS', devicesByType.WIPS)}
    </div>
  );
}
