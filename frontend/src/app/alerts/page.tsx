'use client';

import { useState, useEffect } from 'react';
import AlertRuleTable from '@/components/AlertRuleTable';
import AlertRuleFormModal from '@/components/AlertRuleFormModal';
import AlertList from '@/components/AlertList';
import TelemetryMonitor from '@/components/TelemetryMonitor';

interface AlertRule {
  id: number;
  name: string;
  device_type: string;
  metric_field: string;
  operator: string;
  threshold_value: number;
  severity: string;
  window_seconds: number;
  is_active: boolean;
  created_at: string;
}

interface Alert {
  id: number;
  rule_id: number;
  device_id: number;
  message: string;
  current_value: number;
  threshold_value: number;
  is_acknowledged: boolean;
  triggered_at: string;
  rule_name: string;
  device_name: string;
}

export default function AlertsPage() {
  const [activeTab, setActiveTab] = useState<'rules' | 'alerts'>('rules');
  const [rules, setRules] = useState<AlertRule[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingRule, setEditingRule] = useState<AlertRule | null>(null);

  const fetchRules = async () => {
    try {
      const res = await fetch('/api/alerts/rules');
      if (!res.ok) throw new Error('Failed to fetch rules');
      const data = await res.json();
      setRules(data);
    } catch (error) {
      console.error('Error fetching rules:', error);
    }
  };

  const fetchAlerts = async () => {
    try {
      const res = await fetch('/api/alerts');
      if (!res.ok) throw new Error('Failed to fetch alerts');
      const data = await res.json();
      setAlerts(data);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };

  useEffect(() => {
    fetchRules();
    fetchAlerts();
  }, []);

  const handleCreateRule = async (ruleData: any) => {
    try {
      const res = await fetch('/api/alerts/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ruleData),
      });
      if (!res.ok) throw new Error('Failed to create rule');
      await fetchRules();
      setShowModal(false);
    } catch (error) {
      console.error('Error creating rule:', error);
      alert('규칙 생성에 실패했습니다.');
    }
  };

  const handleUpdateRule = async (id: number, ruleData: any) => {
    try {
      const res = await fetch(`/api/alerts/rules/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ruleData),
      });
      if (!res.ok) throw new Error('Failed to update rule');
      await fetchRules();
      setShowModal(false);
      setEditingRule(null);
    } catch (error) {
      console.error('Error updating rule:', error);
      alert('규칙 수정에 실패했습니다.');
    }
  };

  const handleDeleteRule = async (id: number) => {
    try {
      const res = await fetch(`/api/alerts/rules/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete rule');
      await fetchRules();
    } catch (error) {
      console.error('Error deleting rule:', error);
      alert('규칙 삭제에 실패했습니다.');
    }
  };

  const handleToggleActive = async (id: number, is_active: boolean) => {
    try {
      const res = await fetch(`/api/alerts/rules/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active }),
      });
      if (!res.ok) throw new Error('Failed to toggle rule');
      await fetchRules();
    } catch (error) {
      console.error('Error toggling rule:', error);
      alert('규칙 상태 변경에 실패했습니다.');
    }
  };

  const handleSeedRules = async () => {
    if (!confirm('샘플 규칙 3개를 생성하시겠습니까?')) return;
    setLoading(true);
    try {
      const res = await fetch('/api/alerts/rules/seed', {
        method: 'POST',
      });
      if (!res.ok) throw new Error('Failed to seed rules');
      const data = await res.json();
      alert(data.message);
      await fetchRules();
    } catch (error) {
      console.error('Error seeding rules:', error);
      alert('샘플 규칙 생성에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluate = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/alerts/evaluate');
      if (!res.ok) throw new Error('Failed to evaluate alerts');
      const data = await res.json();
      alert(data.message);
      await fetchAlerts();
    } catch (error) {
      console.error('Error evaluating alerts:', error);
      alert('알림 평가에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleAcknowledge = async (alertId: number) => {
    try {
      const res = await fetch(`/api/alerts/${alertId}/acknowledge`, {
        method: 'PUT',
      });
      if (!res.ok) throw new Error('Failed to acknowledge alert');
      await fetchAlerts();
    } catch (error) {
      console.error('Error acknowledging alert:', error);
      alert('알림 확인 처리에 실패했습니다.');
    }
  };

  const handleEditRule = (rule: AlertRule) => {
    setEditingRule(rule);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingRule(null);
  };

  const handleModalSubmit = (ruleData: any) => {
    if (editingRule) {
      handleUpdateRule(editingRule.id, ruleData);
    } else {
      handleCreateRule(ruleData);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">알림 관리</h1>

        {/* Tabs */}
        <div className="flex space-x-4 mb-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('rules')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'rules'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            규칙 관리
          </button>
          <button
            onClick={() => setActiveTab('alerts')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'alerts'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            발생 알림
          </button>
        </div>

        {/* Rules Tab */}
        {activeTab === 'rules' && (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">알림 규칙</h2>
              <div className="flex space-x-2">
                <button
                  onClick={handleSeedRules}
                  disabled={loading}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  {loading ? '처리 중...' : '샘플 규칙 생성'}
                </button>
                <button
                  onClick={handleEvaluate}
                  disabled={loading}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
                >
                  {loading ? '평가 중...' : '즉시 평가'}
                </button>
                <button
                  onClick={() => setShowModal(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  + 새 규칙
                </button>
              </div>
            </div>
            <AlertRuleTable
              rules={rules}
              onEdit={handleEditRule}
              onDelete={handleDeleteRule}
              onToggleActive={handleToggleActive}
            />
          </div>
        )}

        {/* Alerts Tab */}
        {activeTab === 'alerts' && (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">발생 알림</h2>
              <button
                onClick={fetchAlerts}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                새로고침
              </button>
            </div>
            <AlertList alerts={alerts} onAcknowledge={handleAcknowledge} />
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <AlertRuleFormModal
            isOpen={showModal}
            onClose={handleModalClose}
            onSubmit={handleModalSubmit}
            editRule={editingRule}
          />
        )}

        {/* Telemetry Monitor */}
        <div className="mt-8">
          <TelemetryMonitor />
        </div>
      </div>
    </div>
  );
}
