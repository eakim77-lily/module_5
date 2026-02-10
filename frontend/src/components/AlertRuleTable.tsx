'use client';

interface AlertRule {
  id: number;
  name: string;
  device_type: string;
  metric_field: string;
  operator: string;
  threshold_value: number;
  severity: string;
  window_seconds: number;
  is_active: boolean;
  created_at: string;
}

interface AlertRuleTableProps {
  rules: AlertRule[];
  onEdit: (rule: AlertRule) => void;
  onDelete: (id: number) => void;
  onToggleActive: (id: number, isActive: boolean) => void;
}

export default function AlertRuleTable({ rules, onEdit, onDelete, onToggleActive }: AlertRuleTableProps) {
  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical':
        return 'text-red-600 bg-red-100';
      case 'high':
        return 'text-orange-600 bg-orange-100';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100';
      case 'low':
        return 'text-green-600 bg-green-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getOperatorLabel = (operator: string) => {
    const labels: Record<string, string> = {
      'gt': '>',
      'gte': '>=',
      'lt': '<',
      'lte': '<=',
      'eq': '=',
    };
    return labels[operator] || operator;
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">규칙명</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">장비 타입</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">메트릭</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">조건</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">심각도</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">윈도우(초)</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">활성화</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">작업</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {rules.map((rule) => (
            <tr key={rule.id}>
              <td className="px-4 py-3 text-sm font-medium text-gray-900">{rule.name}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{rule.device_type}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{rule.metric_field}</td>
              <td className="px-4 py-3 text-sm text-gray-600">
                {getOperatorLabel(rule.operator)} {rule.threshold_value}
              </td>
              <td className="px-4 py-3 text-sm">
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getSeverityColor(rule.severity)}`}>
                  {rule.severity}
                </span>
              </td>
              <td className="px-4 py-3 text-sm text-gray-600">{rule.window_seconds}</td>
              <td className="px-4 py-3 text-sm">
                <button
                  onClick={() => onToggleActive(rule.id, !rule.is_active)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    rule.is_active ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      rule.is_active ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </td>
              <td className="px-4 py-3 text-sm space-x-2">
                <button
                  onClick={() => onEdit(rule)}
                  className="text-blue-600 hover:text-blue-800 font-medium"
                >
                  수정
                </button>
                <button
                  onClick={() => {
                    if (confirm('정말 삭제하시겠습니까?')) {
                      onDelete(rule.id);
                    }
                  }}
                  className="text-red-600 hover:text-red-800 font-medium"
                >
                  삭제
                </button>
              </td>
            </tr>
          ))}
          {rules.length === 0 && (
            <tr>
              <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                알림 규칙이 없습니다
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
