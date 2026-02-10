'use client';

import { useState, useEffect } from 'react';

interface AlertRule {
  id?: number;
  name: string;
  device_type: string;
  metric_field: string;
  operator: string;
  threshold_value: number;
  severity: string;
  window_seconds: number;
  is_active: boolean;
}

interface AlertRuleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (rule: AlertRule) => void;
  editRule?: AlertRule | null;
}

// 장비 타입별 선택 가능한 메트릭 필드
const METRIC_OPTIONS: Record<string, { value: string; label: string }[]> = {
  FIREWALL: [
    { value: 'session_count', label: '세션 수 (session_count)' },
    { value: 'bytes_total', label: '총 바이트 (bytes_total)' },
    { value: 'packets_total', label: '총 패킷 (packets_total)' },
    { value: 'cpu_usage', label: 'CPU 사용률 (cpu_usage)' },
    { value: 'memory_usage', label: '메모리 사용률 (memory_usage)' },
    { value: 'disk_usage', label: '디스크 사용률 (disk_usage)' },
  ],
  IPS: [
    { value: 'severity_count_critical', label: 'Critical 위협 건수' },
    { value: 'severity_count_high', label: 'High 위협 건수' },
    { value: 'cpu_usage', label: 'CPU 사용률 (cpu_usage)' },
    { value: 'memory_usage', label: '메모리 사용률 (memory_usage)' },
    { value: 'disk_usage', label: '디스크 사용률 (disk_usage)' },
  ],
  ANTI_DDOS: [
    { value: 'current_rate', label: '현재 Rate (current_rate)' },
    { value: 'threshold_value', label: '임계값 (threshold_value)' },
    { value: 'cpu_usage', label: 'CPU 사용률 (cpu_usage)' },
    { value: 'memory_usage', label: '메모리 사용률 (memory_usage)' },
    { value: 'disk_usage', label: '디스크 사용률 (disk_usage)' },
  ],
  WIPS: [
    { value: 'severity_count_critical', label: 'Critical 위협 건수' },
    { value: 'severity_count_high', label: 'High 위협 건수' },
    { value: 'cpu_usage', label: 'CPU 사용률 (cpu_usage)' },
    { value: 'memory_usage', label: '메모리 사용률 (memory_usage)' },
    { value: 'disk_usage', label: '디스크 사용률 (disk_usage)' },
  ],
};

export default function AlertRuleFormModal({ isOpen, onClose, onSubmit, editRule }: AlertRuleFormModalProps) {
  const [formData, setFormData] = useState<AlertRule>({
    name: '',
    device_type: 'FIREWALL',
    metric_field: '',
    operator: 'gt',
    threshold_value: 0,
    severity: 'medium',
    window_seconds: 300,
    is_active: true,
  });

  useEffect(() => {
    if (editRule) {
      setFormData(editRule);
    } else {
      setFormData({
        name: '',
        device_type: 'FIREWALL',
        metric_field: '',
        operator: 'gt',
        threshold_value: 0,
        severity: 'medium',
        window_seconds: 300,
        is_active: true,
      });
    }
  }, [editRule, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">
          {editRule ? '알림 규칙 수정' : '새 알림 규칙'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">규칙명</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">장비 타입</label>
              <select
                value={formData.device_type}
                onChange={(e) => {
                  const newType = e.target.value;
                  const newMetrics = METRIC_OPTIONS[newType] || [];
                  setFormData({
                    ...formData,
                    device_type: newType,
                    metric_field: newMetrics.length > 0 ? newMetrics[0].value : '',
                  });
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="FIREWALL">FIREWALL</option>
                <option value="IPS">IPS</option>
                <option value="ANTI_DDOS">ANTI_DDOS</option>
                <option value="WIPS">WIPS</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">메트릭 필드</label>
              <select
                value={formData.metric_field}
                onChange={(e) => setFormData({ ...formData, metric_field: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="" disabled>-- 메트릭 선택 --</option>
                {(METRIC_OPTIONS[formData.device_type] || []).map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">연산자</label>
                <select
                  value={formData.operator}
                  onChange={(e) => setFormData({ ...formData, operator: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="gt">&gt; (초과)</option>
                  <option value="gte">&gt;= (이상)</option>
                  <option value="lt">&lt; (미만)</option>
                  <option value="lte">&lt;= (이하)</option>
                  <option value="eq">= (같음)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">임계값</label>
                <input
                  type="number"
                  value={formData.threshold_value}
                  onChange={(e) => setFormData({ ...formData, threshold_value: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">심각도</label>
              <select
                value={formData.severity}
                onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">윈도우 (초)</label>
              <input
                type="number"
                value={formData.window_seconds}
                onChange={(e) => setFormData({ ...formData, window_seconds: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="is_active"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="is_active" className="ml-2 text-sm font-medium text-gray-700">
                활성화
              </label>
            </div>
          </div>

          <div className="flex justify-end space-x-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              {editRule ? '수정' : '생성'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
