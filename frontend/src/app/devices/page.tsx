'use client';

import { useState, useEffect } from 'react';
import DeviceTable from '@/components/DeviceTable';
import DeviceFormModal from '@/components/DeviceFormModal';
import FilterBar from '@/components/FilterBar';

type DeviceType = 'FIREWALL' | 'IPS' | 'ANTI_DDOS' | 'WIPS';
type DeviceStatus = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'ERROR';

interface Device {
  id: number;
  name: string;
  ip_address: string;
  device_type: DeviceType;
  status: DeviceStatus;
  description: string | null;
  created_at: string;
  updated_at: string | null;
}

export default function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);

  // 필터 상태
  const [deviceType, setDeviceType] = useState('');
  const [status, setStatus] = useState('');
  const [keyword, setKeyword] = useState('');

  // 장비 목록 조회
  const fetchDevices = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (deviceType) params.append('device_type', deviceType);
      if (status) params.append('status', status);
      if (keyword) params.append('keyword', keyword);

      const response = await fetch(`/api/devices/?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setDevices(data);
      } else {
        console.error('Failed to fetch devices');
        setDevices([]);
      }
    } catch (error) {
      console.error('Error fetching devices:', error);
      setDevices([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, [deviceType, status, keyword]);

  // 장비 등록/수정
  const handleSubmit = async (
    data: Omit<Device, 'id' | 'created_at' | 'updated_at'>
  ) => {
    try {
      if (editingDevice) {
        // 수정
        const response = await fetch(`/api/devices/${editingDevice.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        if (response.ok) {
          fetchDevices();
          setIsModalOpen(false);
          setEditingDevice(null);
        } else {
          console.error('Failed to update device');
        }
      } else {
        // 등록
        const response = await fetch('/api/devices/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        if (response.ok) {
          fetchDevices();
          setIsModalOpen(false);
        } else {
          console.error('Failed to create device');
        }
      }
    } catch (error) {
      console.error('Error submitting device:', error);
    }
  };

  // 장비 삭제
  const handleDelete = async (id: number) => {
    try {
      const response = await fetch(`/api/devices/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        fetchDevices();
      } else {
        console.error('Failed to delete device');
      }
    } catch (error) {
      console.error('Error deleting device:', error);
    }
  };

  // 수정 버튼 클릭
  const handleEdit = (device: Device) => {
    setEditingDevice(device);
    setIsModalOpen(true);
  };

  // 등록 버튼 클릭
  const handleAddClick = () => {
    setEditingDevice(null);
    setIsModalOpen(true);
  };

  // 모달 닫기
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingDevice(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">장비 관리</h1>

        <FilterBar
          deviceType={deviceType}
          status={status}
          keyword={keyword}
          onDeviceTypeChange={setDeviceType}
          onStatusChange={setStatus}
          onKeywordChange={setKeyword}
          onAddClick={handleAddClick}
        />

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <DeviceTable
            devices={devices}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}

        <DeviceFormModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSubmit={handleSubmit}
          device={editingDevice}
        />
      </div>
    </div>
  );
}
