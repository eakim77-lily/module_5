'use client';

import { useState } from 'react';

interface ReportGenerateModalProps {
  onClose: () => void;
  onSubmit: (data: ReportFormData) => void;
}

interface ReportFormData {
  title: string;
  report_type: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'CUSTOM';
  format: 'PDF' | 'EXCEL';
  date_from: string;
  date_to: string;
  device_types: string[];
}

const DEVICE_TYPES = ['FIREWALL', 'IPS', 'ANTI_DDOS', 'WIPS'];

export default function ReportGenerateModal({ onClose, onSubmit }: ReportGenerateModalProps) {
  const [formData, setFormData] = useState<ReportFormData>({
    title: '',
    report_type: 'DAILY',
    format: 'PDF',
    date_from: new Date().toISOString().split('T')[0],
    date_to: new Date().toISOString().split('T')[0],
    device_types: [],
  });

  const handleCheckboxChange = (deviceType: string) => {
    setFormData((prev) => ({
      ...prev,
      device_types: prev.device_types.includes(deviceType)
        ? prev.device_types.filter((t) => t !== deviceType)
        : [...prev.device_types, deviceType],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      alert('보고서 제목을 입력하세요.');
      return;
    }

    if (formData.device_types.length === 0) {
      alert('최소 1개 이상의 장비 타입을 선택하세요.');
      return;
    }

    // Convert dates to ISO strings
    const submitData = {
      ...formData,
      date_from: new Date(formData.date_from).toISOString(),
      date_to: new Date(formData.date_to).toISOString(),
    };

    onSubmit(submitData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">새 보고서 생성</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">보고서 제목</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="예: 2025년 1월 보안 위협 분석 보고서"
              required
            />
          </div>

          {/* Report Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">보고서 유형</label>
            <select
              value={formData.report_type}
              onChange={(e) => setFormData({ ...formData, report_type: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="DAILY">일간</option>
              <option value="WEEKLY">주간</option>
              <option value="MONTHLY">월간</option>
              <option value="CUSTOM">사용자 지정</option>
            </select>
          </div>

          {/* Format */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">출력 형식</label>
            <select
              value={formData.format}
              onChange={(e) => setFormData({ ...formData, format: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="PDF">PDF</option>
              <option value="EXCEL">EXCEL</option>
            </select>
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">시작 날짜</label>
              <input
                type="date"
                value={formData.date_from}
                onChange={(e) => setFormData({ ...formData, date_from: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">종료 날짜</label>
              <input
                type="date"
                value={formData.date_to}
                onChange={(e) => setFormData({ ...formData, date_to: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          {/* Device Types */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">장비 타입 (복수 선택 가능)</label>
            <div className="grid grid-cols-2 gap-2">
              {DEVICE_TYPES.map((type) => (
                <label key={type} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.device_types.includes(type)}
                    onChange={() => handleCheckboxChange(type)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{type}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              생성
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
