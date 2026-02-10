'use client';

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

interface ReportListProps {
  reports: Report[];
  onDelete: (id: number) => void;
}

export default function ReportList({ reports, onDelete }: ReportListProps) {
  const handleDownload = (reportId: number) => {
    window.open(`/api/reports/${reportId}/download`, '_blank');
  };

  const handleDelete = (reportId: number, title: string) => {
    if (confirm(`"${title}" 보고서를 삭제하시겠습니까?`)) {
      onDelete(reportId);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
      PENDING: { bg: 'bg-yellow-100', text: 'text-yellow-700', label: '대기 중' },
      PROCESSING: { bg: 'bg-blue-100', text: 'text-blue-700', label: '생성 중' },
      COMPLETED: { bg: 'bg-green-100', text: 'text-green-700', label: '완료' },
      FAILED: { bg: 'bg-red-100', text: 'text-red-700', label: '실패' },
    };

    const config = statusConfig[status] || { bg: 'bg-gray-100', text: 'text-gray-700', label: status };

    return (
      <span className={`px-2 py-1 ${config.bg} ${config.text} rounded-full text-xs font-medium`}>
        {config.label}
      </span>
    );
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">제목</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">유형</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">형식</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">기간</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">상태</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">생성일시</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">작업</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {reports.map((report) => (
            <tr key={report.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 text-sm font-medium text-gray-900">{report.title}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{report.report_type}</td>
              <td className="px-4 py-3 text-sm text-gray-600">
                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                  {report.format}
                </span>
              </td>
              <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                {new Date(report.date_from).toLocaleDateString('ko-KR')} ~ {new Date(report.date_to).toLocaleDateString('ko-KR')}
              </td>
              <td className="px-4 py-3 text-sm">{getStatusBadge(report.status)}</td>
              <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                {new Date(report.created_at).toLocaleString('ko-KR')}
              </td>
              <td className="px-4 py-3 text-sm space-x-2">
                <button
                  onClick={() => handleDownload(report.id)}
                  disabled={report.status !== 'COMPLETED'}
                  className={`font-medium ${
                    report.status === 'COMPLETED'
                      ? 'text-blue-600 hover:text-blue-800'
                      : 'text-gray-400 cursor-not-allowed'
                  }`}
                >
                  다운로드
                </button>
                <button
                  onClick={() => handleDelete(report.id, report.title)}
                  className="text-red-600 hover:text-red-800 font-medium"
                >
                  삭제
                </button>
              </td>
            </tr>
          ))}
          {reports.length === 0 && (
            <tr>
              <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                생성된 보고서가 없습니다
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
