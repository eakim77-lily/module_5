'use client';

import { useState } from 'react';

interface Alert {
  id: number;
  rule_id: number;
  device_id: number;
  message: string;
  current_value: number;
  threshold_value: number;
  is_acknowledged: boolean;
  triggered_at: string;
  rule_name: string;
  device_name: string;
}

interface AlertListProps {
  alerts: Alert[];
  onAcknowledge: (id: number) => void;
}

export default function AlertList({ alerts, onAcknowledge }: AlertListProps) {
  const [filter, setFilter] = useState<'all' | 'unacknowledged'>('all');

  const filteredAlerts = filter === 'unacknowledged'
    ? alerts.filter(a => !a.is_acknowledged)
    : alerts;

  return (
    <div>
      <div className="flex space-x-2 mb-4">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        >
          전체
        </button>
        <button
          onClick={() => setFilter('unacknowledged')}
          className={`px-4 py-2 rounded ${filter === 'unacknowledged' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        >
          미확인
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">규칙명</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">장비명</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">메시지</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">현재값</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">임계값</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">상태</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">발생시간</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">작업</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredAlerts.map((alert) => {
              const exceeded = alert.current_value > alert.threshold_value;
              return (
                <tr key={alert.id} className={exceeded ? 'text-red-600 bg-red-50' : ''}>
                  <td className="px-4 py-3 text-sm font-medium">{alert.rule_name}</td>
                  <td className="px-4 py-3 text-sm">{alert.device_name}</td>
                  <td className="px-4 py-3 text-sm">{alert.message}</td>
                  <td className="px-4 py-3 text-sm font-semibold">{alert.current_value?.toFixed(1)}</td>
                  <td className="px-4 py-3 text-sm">{alert.threshold_value?.toFixed(1)}</td>
                  <td className="px-4 py-3 text-sm">
                    {alert.is_acknowledged
                      ? <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">확인됨</span>
                      : <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs">미확인</span>}
                  </td>
                  <td className="px-4 py-3 text-sm whitespace-nowrap">{new Date(alert.triggered_at).toLocaleString('ko-KR')}</td>
                  <td className="px-4 py-3 text-sm">
                    {!alert.is_acknowledged && (
                      <button
                        onClick={() => onAcknowledge(alert.id)}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        확인
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {filteredAlerts.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                  알림이 없습니다
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
