'use client';

import { useState, useEffect } from 'react';
import ReportGenerateModal from '@/components/ReportGenerateModal';
import ReportList from '@/components/ReportList';

interface Report {
  id: number;
  title: string;
  report_type: string;
  format: string;
  date_from: string;
  date_to: string;
  status: string;
  created_at: string;
}

interface ReportFormData {
  title: string;
  report_type: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'CUSTOM';
  format: 'PDF' | 'EXCEL';
  date_from: string;
  date_to: string;
  device_types: string[];
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/reports');
      if (!res.ok) throw new Error('Failed to fetch reports');
      const data = await res.json();
      setReports(data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleGenerateReport = async (formData: ReportFormData) => {
    try {
      const res = await fetch('/api/reports/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.detail || 'Failed to generate report');
      }

      const data = await res.json();
      alert('보고서 생성이 시작되었습니다.');
      setShowModal(false);
      await fetchReports();
    } catch (error) {
      console.error('Error generating report:', error);
      alert(error instanceof Error ? error.message : '보고서 생성에 실패했습니다.');
    }
  };

  const handleDeleteReport = async (reportId: number) => {
    try {
      const res = await fetch(`/api/reports/${reportId}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to delete report');

      alert('보고서가 삭제되었습니다.');
      await fetchReports();
    } catch (error) {
      console.error('Error deleting report:', error);
      alert('보고서 삭제에 실패했습니다.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">보고서 관리</h1>
          <div className="flex space-x-3">
            <button
              onClick={fetchReports}
              disabled={loading}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50"
            >
              {loading ? '로딩 중...' : '새로고침'}
            </button>
            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              + 새 보고서 생성
            </button>
          </div>
        </div>

        {/* Reports List */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">보고서 목록</h2>
          {loading && reports.length === 0 ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">로딩 중...</p>
            </div>
          ) : (
            <ReportList reports={reports} onDelete={handleDeleteReport} />
          )}
        </div>

        {/* Modal */}
        {showModal && (
          <ReportGenerateModal
            onClose={() => setShowModal(false)}
            onSubmit={handleGenerateReport}
          />
        )}
      </div>
    </div>
  );
}
