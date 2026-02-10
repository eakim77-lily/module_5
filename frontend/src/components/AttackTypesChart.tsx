'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface AttackType {
  attack_type: string;
  count: number;
}

interface AttackTypesChartProps {
  data: AttackType[];
  loading: boolean;
}

export default function AttackTypesChart({ data, loading }: AttackTypesChartProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6 h-96 flex items-center justify-center">
        <div className="text-gray-500">차트 로딩 중...</div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6 h-96 flex items-center justify-center">
        <div className="text-gray-500">데이터가 없습니다</div>
      </div>
    );
  }

  // Format data for chart
  const chartData = data.map((item) => ({
    type: item.attack_type,
    count: item.count,
  }));

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">공격 유형 분포</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="type"
            tick={{ fontSize: 12 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis />
          <Tooltip />
          <Bar dataKey="count" fill="#8b5cf6" name="이벤트 수" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
