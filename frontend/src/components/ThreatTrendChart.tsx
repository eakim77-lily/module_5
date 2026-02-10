'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface TrendPoint {
  timestamp: string;
  count: number;
}

interface ThreatTrendChartProps {
  data: TrendPoint[];
  loading: boolean;
}

export default function ThreatTrendChart({ data, loading }: ThreatTrendChartProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6 h-96 flex items-center justify-center mb-6">
        <div className="text-gray-500">차트 로딩 중...</div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6 h-96 flex items-center justify-center mb-6">
        <div className="text-gray-500">데이터가 없습니다</div>
      </div>
    );
  }

  const chartData = data.map((item) => ({
    time: new Date(item.timestamp).toLocaleString('ko-KR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    count: item.count,
  }));

  return (
    <div className="bg-white rounded-lg shadow p-6 mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">위협 이벤트 추이</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 12 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="count"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
            name="이벤트 수"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
