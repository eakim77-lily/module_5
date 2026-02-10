'use client';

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

interface DashboardStatsProps {
  stats: Stats;
}

export default function DashboardStats({ stats }: DashboardStatsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
      {/* 전체 장비 수 */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-sm font-medium text-gray-500 mb-1">
          전체 장비 수
        </div>
        <div className="text-3xl font-bold text-gray-800">{stats.total}</div>
      </div>

      {/* 타입별 카운트 */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-sm font-medium text-gray-500 mb-3">
          타입별 장비
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">FIREWALL</span>
            <span className="font-semibold text-red-600">
              {stats.by_type.FIREWALL}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">IPS</span>
            <span className="font-semibold text-blue-600">
              {stats.by_type.IPS}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">ANTI_DDOS</span>
            <span className="font-semibold text-green-600">
              {stats.by_type.ANTI_DDOS}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">WIPS</span>
            <span className="font-semibold text-orange-600">
              {stats.by_type.WIPS}
            </span>
          </div>
        </div>
      </div>

      {/* 상태별 카운트 */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-sm font-medium text-gray-500 mb-3">
          상태별 장비
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">ACTIVE</span>
            <span className="font-semibold text-green-600">
              {stats.by_status.ACTIVE}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">INACTIVE</span>
            <span className="font-semibold text-gray-600">
              {stats.by_status.INACTIVE}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">MAINTENANCE</span>
            <span className="font-semibold text-orange-600">
              {stats.by_status.MAINTENANCE}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">ERROR</span>
            <span className="font-semibold text-red-600">
              {stats.by_status.ERROR}
            </span>
          </div>
        </div>
      </div>

      {/* 경고/알림 요약 */}
      <div className="bg-white rounded-lg shadow p-6 relative overflow-hidden">
        {(stats.by_status.ERROR > 0 || stats.by_status.MAINTENANCE > 0) && (
          <div className="absolute top-0 right-0 w-2 h-full bg-red-500 animate-pulse" />
        )}
        <div className="text-sm font-medium text-gray-500 mb-3">경고 현황</div>
        <div className="space-y-3">
          <div className={`flex items-center justify-between p-3 rounded-lg ${stats.by_status.ERROR > 0 ? 'bg-red-50 border-2 border-red-300' : 'bg-gray-50'}`}>
            <div className="flex items-center gap-2">
              <span className={`text-2xl ${stats.by_status.ERROR > 0 ? 'animate-pulse' : ''}`}>&#9888;</span>
              <span className={`text-sm font-semibold ${stats.by_status.ERROR > 0 ? 'text-red-700' : 'text-gray-500'}`}>ERROR</span>
            </div>
            <span className={`text-3xl font-bold ${stats.by_status.ERROR > 0 ? 'text-red-600' : 'text-gray-400'}`}>
              {stats.by_status.ERROR}
            </span>
          </div>
          <div className={`flex items-center justify-between p-3 rounded-lg ${stats.by_status.MAINTENANCE > 0 ? 'bg-orange-50 border-2 border-orange-300' : 'bg-gray-50'}`}>
            <div className="flex items-center gap-2">
              <span className="text-2xl">&#9881;</span>
              <span className={`text-sm font-semibold ${stats.by_status.MAINTENANCE > 0 ? 'text-orange-700' : 'text-gray-500'}`}>점검중</span>
            </div>
            <span className={`text-3xl font-bold ${stats.by_status.MAINTENANCE > 0 ? 'text-orange-600' : 'text-gray-400'}`}>
              {stats.by_status.MAINTENANCE}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
