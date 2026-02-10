'use client';

import { useState, useEffect } from 'react';

type DeviceType = 'FIREWALL' | 'IPS' | 'ANTI_DDOS' | 'WIPS';
type DeviceStatus = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'ERROR';

interface Device {
  id: number;
  name: string;
  ip_address: string;
  device_type: DeviceType;
  status: DeviceStatus;
  description: string | null;
}

interface DeviceFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Device, 'id' | 'created_at' | 'updated_at'>) => void;
  device?: Device | null;
}

export default function DeviceFormModal({
  isOpen,
  onClose,
  onSubmit,
  device,
}: DeviceFormModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    ip_address: '',
    device_type: 'FIREWALL' as DeviceType,
    status: 'ACTIVE' as DeviceStatus,
    description: '',
  });

  useEffect(() => {
    if (device) {
      setFormData({
        name: device.name,
        ip_address: device.ip_address,
        device_type: device.device_type,
        status: device.status,
        description: device.description || '',
      });
    } else {
      setFormData({
        name: '',
        ip_address: '',
        device_type: 'FIREWALL',
        status: 'ACTIVE',
        description: '',
      });
    }
  }, [device, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      description: formData.description || null,
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4">
          {device ? '장비 수정' : '장비 등록'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                장비명 *
              </label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                IP 주소 *
              </label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.ip_address}
                onChange={(e) =>
                  setFormData({ ...formData, ip_address: e.target.value })
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                장비 타입 *
              </label>
              <select
                required
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.device_type}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    device_type: e.target.value as DeviceType,
                  })
                }
              >
                <option value="FIREWALL">FIREWALL</option>
                <option value="IPS">IPS</option>
                <option value="ANTI_DDOS">ANTI_DDOS</option>
                <option value="WIPS">WIPS</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                상태 *
              </label>
              <select
                required
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value as DeviceStatus,
                  })
                }
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
                <option value="MAINTENANCE">MAINTENANCE</option>
                <option value="ERROR">ERROR</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                설명
              </label>
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
            </div>
          </div>
          <div className="flex justify-end space-x-2 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              {device ? '수정' : '등록'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
