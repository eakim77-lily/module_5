'use client';

import { useState, useEffect } from 'react';

interface TelemetryEvent {
  id: number;
  device_id: number;
  event_type: string;
  severity: string;
  source_ip: string;
  dest_ip: string;
  action: string;
  threat_name?: string;
  attack_type?: string;
  current_rate?: number;
  threshold_value?: number;
  session_count?: number;
  timestamp: string;
}

export default function TelemetryMonitor() {
  const [events, setEvents] = useState<TelemetryEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEvents = async () => {
    try {
      const response = await fetch('/api/telemetry/events?limit=20');
      if (response.ok) {
        const data = await response.json();
        setEvents(data);
      }
    } catch (error) {
      console.error('Error fetching telemetry events:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
    const interval = setInterval(fetchEvents, 5000); // 5-second polling
    return () => clearInterval(interval);
  }, []);

  const isThresholdExceeded = (event: TelemetryEvent) => {
    if (event.current_rate && event.current_rate > 10000) return true;
    if (event.session_count && event.session_count > 5000) return true;
    return false;
  };

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical':
        return 'text-red-600';
      case 'high':
        return 'text-orange-600';
      case 'medium':
        return 'text-yellow-600';
      case 'low':
        return 'text-green-600';
      default:
        return 'text-gray-600';
    }
  };

  if (loading) {
    return <div className="text-center py-4">로딩 중...</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">텔레메트리 모니터 (5초 자동 갱신)</h3>
        <div className="flex items-center">
          <div className="animate-pulse w-2 h-2 bg-green-500 rounded-full mr-2"></div>
          <span className="text-sm text-gray-600">실시간</span>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">시간</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">장비 ID</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">이벤트 타입</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">심각도</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">출발지 IP</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">목적지 IP</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">조치</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {events.map((event) => (
              <tr
                key={event.id}
                className={isThresholdExceeded(event) ? 'text-red-600 bg-red-50' : ''}
              >
                <td className="px-4 py-3 text-sm whitespace-nowrap">
                  {new Date(event.timestamp).toLocaleString('ko-KR')}
                </td>
                <td className="px-4 py-3 text-sm">{event.device_id}</td>
                <td className="px-4 py-3 text-sm">{event.event_type}</td>
                <td className={`px-4 py-3 text-sm font-semibold ${getSeverityColor(event.severity)}`}>
                  {event.severity}
                </td>
                <td className="px-4 py-3 text-sm">{event.source_ip}</td>
                <td className="px-4 py-3 text-sm">{event.dest_ip}</td>
                <td className="px-4 py-3 text-sm">{event.action}</td>
              </tr>
            ))}
            {events.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-3 text-sm text-center text-gray-500">
                  데이터가 없습니다
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
