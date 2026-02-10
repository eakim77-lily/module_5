'use client';

interface TopSource {
  source_ip: string;
  count: number;
  last_seen: string;
}

interface TopSourcesTableProps {
  sources: TopSource[];
  loading: boolean;
}

export default function TopSourcesTable({ sources, loading }: TopSourcesTableProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">상위 공격 출발지 IP</h3>
        <div className="animate-pulse space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-8 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">상위 공격 출발지 IP</h3>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">순위</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">출발지 IP</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">횟수</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">최근 발생</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sources.map((source, index) => (
              <tr key={source.source_ip} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-gray-900">{index + 1}</td>
                <td className="px-4 py-3 text-sm font-mono text-blue-600">{source.source_ip}</td>
                <td className="px-4 py-3 text-sm font-semibold text-gray-900">{source.count}</td>
                <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                  {new Date(source.last_seen).toLocaleString('ko-KR')}
                </td>
              </tr>
            ))}
            {sources.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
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
