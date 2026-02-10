'use client';

interface ThreatSummary {
  total_events: number;
  critical_count: number;
  high_count: number;
  medium_count: number;
  low_count: number;
}

interface ThreatSummaryCardsProps {
  summary: ThreatSummary | null;
  loading: boolean;
}

export default function ThreatSummaryCards({ summary, loading }: ThreatSummaryCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow p-6 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
            <div className="h-8 bg-gray-200 rounded w-3/4"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!summary) return null;

  const cards = [
    {
      label: '전체 이벤트',
      value: summary.total_events,
      bgColor: 'bg-gray-50',
      textColor: 'text-gray-900',
      labelColor: 'text-gray-600',
    },
    {
      label: 'Critical',
      value: summary.critical_count,
      bgColor: 'bg-red-50',
      textColor: 'text-red-700',
      labelColor: 'text-red-600',
    },
    {
      label: 'High',
      value: summary.high_count,
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-700',
      labelColor: 'text-orange-600',
    },
    {
      label: 'Medium',
      value: summary.medium_count,
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-700',
      labelColor: 'text-yellow-600',
    },
    {
      label: 'Low',
      value: summary.low_count,
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
      labelColor: 'text-green-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
      {cards.map((card, index) => (
        <div key={index} className={`${card.bgColor} rounded-lg shadow p-6`}>
          <p className={`text-sm font-medium ${card.labelColor} mb-2`}>{card.label}</p>
          <p className={`text-3xl font-bold ${card.textColor}`}>{card.value}</p>
        </div>
      ))}
    </div>
  );
}
