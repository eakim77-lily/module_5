'use client';

type DeviceType = 'FIREWALL' | 'IPS' | 'ANTI_DDOS' | 'WIPS';
type DeviceStatus = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'ERROR';

interface FilterBarProps {
  deviceType: string;
  status: string;
  keyword: string;
  onDeviceTypeChange: (type: string) => void;
  onStatusChange: (status: string) => void;
  onKeywordChange: (keyword: string) => void;
  onAddClick: () => void;
}

export default function FilterBar({
  deviceType,
  status,
  keyword,
  onDeviceTypeChange,
  onStatusChange,
  onKeywordChange,
  onAddClick,
}: FilterBarProps) {
  return (
    <div className="bg-white rounded-lg shadow p-4 mb-4">
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            장비 타입
          </label>
          <select
            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={deviceType}
            onChange={(e) => onDeviceTypeChange(e.target.value)}
          >
            <option value="">전체</option>
            <option value="FIREWALL">FIREWALL</option>
            <option value="IPS">IPS</option>
            <option value="ANTI_DDOS">ANTI_DDOS</option>
            <option value="WIPS">WIPS</option>
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            상태
          </label>
          <select
            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
          >
            <option value="">전체</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
            <option value="MAINTENANCE">MAINTENANCE</option>
            <option value="ERROR">ERROR</option>
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            검색
          </label>
          <input
            type="text"
            placeholder="장비명, IP 주소로 검색"
            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
          />
        </div>
        <div className="pt-6">
          <button
            onClick={onAddClick}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium"
          >
            + 장비 등록
          </button>
        </div>
      </div>
    </div>
  );
}
