'use client';

import { useState, useEffect } from 'react';
import ThreatSummaryCards from '@/components/ThreatSummaryCards';
import ThreatTrendChart from '@/components/ThreatTrendChart';
import TopSourcesTable from '@/components/TopSourcesTable';
import AttackTypesChart from '@/components/AttackTypesChart';

type Period = '1h' | '6h' | '24h' | '7d' | '30d';

interface ThreatSummary {
  total_events: number;
  critical_count: number;
  high_count: number;
  medium_count: number;
  low_count: number;
}

interface TopSource {
  source_ip: string;
  count: number;
  last_seen: string;
}

interface AttackType {
  attack_type: string;
  count: number;
}

interface TrendPoint {
  timestamp: string;
  count: number;
}

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<Period>('24h');
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const [summary, setSummary] = useState<ThreatSummary | null>(null);
  const [topSources, setTopSources] = useState<TopSource[]>([]);
  const [attackTypes, setAttackTypes] = useState<AttackType[]>([]);
  const [trendData, setTrendData] = useState<TrendPoint[]>([]);

  const fetchData = async (selectedPeriod: Period = period) => {
    setLoading(true);
    try {
      const [summaryRes, sourcesRes, typesRes, trendRes] = await Promise.all([
        fetch(`/api/analytics/threat-summary?period=${selectedPeriod}`),
        fetch(`/api/analytics/top-sources?period=${selectedPeriod}`),
        fetch(`/api/analytics/attack-types?period=${selectedPeriod}`),
        fetch(`/api/analytics/trend?period=${selectedPeriod}`),
      ]);

      if (summaryRes.ok) {
        const data = await summaryRes.json();
        setSummary(data);
      }

      if (sourcesRes.ok) {
        const data = await sourcesRes.json();
        setTopSources(data);
      }

      if (typesRes.ok) {
        const data = await typesRes.json();
        setAttackTypes(data);
      }

      if (trendRes.ok) {
        const data = await trendRes.json();
        setTrendData(data.points || []);
      }

      setLastRefresh(new Date());
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [period]);

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchData();
    }, 10000); // 10 seconds

    return () => clearInterval(interval);
  }, [autoRefresh, period]);

  const handleExportExcel = () => {
    window.open(`/api/analytics/export/excel?period=${period}`, '_blank');
  };

  const periodButtons: { value: Period; label: string }[] = [
    { value: '1h', label: '1시간' },
    { value: '6h', label: '6시간' },
    { value: '24h', label: '24시간' },
    { value: '7d', label: '7일' },
    { value: '30d', label: '30일' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">위협 분석</h1>
          <div className="flex items-center space-x-4">
            {autoRefresh && (
              <span className="text-sm text-green-600 font-medium animate-pulse">
                자동 갱신 중... (마지막: {lastRefresh.toLocaleTimeString('ko-KR')})
              </span>
            )}
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                autoRefresh
                  ? 'bg-green-100 text-green-700 hover:bg-green-200'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {autoRefresh ? '자동 갱신 ON' : '자동 갱신 OFF'}
            </button>
            <button
              onClick={handleExportExcel}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Excel 내보내기
            </button>
          </div>
        </div>

        {/* Period Selector */}
        <div className="flex space-x-2 mb-6">
          {periodButtons.map((btn) => (
            <button
              key={btn.value}
              onClick={() => setPeriod(btn.value)}
              className={`px-4 py-2 rounded-lg font-medium ${
                period === btn.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Summary Cards */}
        <ThreatSummaryCards summary={summary} loading={loading} />

        {/* Trend Chart */}
        <ThreatTrendChart data={trendData} loading={loading} />

        {/* Bottom Section: Top Sources and Attack Types side by side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TopSourcesTable sources={topSources} loading={loading} />
          <AttackTypesChart data={attackTypes} loading={loading} />
        </div>
      </div>
    </div>
  );
}
