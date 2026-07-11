'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { TruckIcon } from '@heroicons/react/24/outline';
import LocationBurstCapture from '@/components/executive/LocationBurstCapture';
import { LocationBurstResult } from '@/lib/locationBurst';
import { saveDutyWithLocation } from '@/lib/dutyStorage';

const MILK_TYPES = [
  { id: 'full_cream', name: 'Full Cream Milk' },
  { id: 'standardized', name: 'Standardized Milk' },
  { id: 'toned', name: 'Toned Milk' },
  { id: 'double_toned', name: 'Double Toned Milk' },
  { id: 'skimmed', name: 'Skimmed Milk' },
];

const DEMO_AGENTS = ['Agent 6', 'Agent 7', 'Agent 8', 'Agent 9', 'Agent 10'];

interface OutboundDutyFormData {
  date: string;
  startTime: string;
  endTime: string;
  agentName: string;
  milkType: string;
  quantityDelivered: number;
  deliveryStatus: string;
  remarks?: string;
}

interface OutboundDutyFormProps {
  executiveName: string;
  executiveZone?: string;
}

export default function OutboundDutyForm({
  executiveName,
  executiveZone,
}: OutboundDutyFormProps) {
  const [saved, setSaved] = useState(false);
  const [locationBurst, setLocationBurst] = useState<LocationBurstResult | null>(null);
  const [submitError, setSubmitError] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<OutboundDutyFormData>({
    defaultValues: {
      date: new Date().toISOString().slice(0, 10),
      startTime: '05:00',
      endTime: '08:00',
      deliveryStatus: 'completed',
    },
  });

  const onSubmit = (data: OutboundDutyFormData) => {
    if (!locationBurst) {
      setSubmitError('Live location burst is required before submitting outbound duty.');
      return;
    }

    setSubmitError('');
    saveDutyWithLocation({
      executiveName,
      executiveZone,
      dutyType: 'outbound',
      submittedAt: new Date().toISOString(),
      formData: data,
      locationBurst,
    });

    const key = `outboundDuty_${executiveName.replace(/\s+/g, '_')}`;
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    existing.unshift({ ...data, locationBurst, submittedAt: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(existing.slice(0, 20)));

    setSaved(true);
    setLocationBurst(null);
    reset({
      date: new Date().toISOString().slice(0, 10),
      startTime: '05:00',
      endTime: '08:00',
      deliveryStatus: 'completed',
      agentName: '',
      milkType: '',
      quantityDelivered: undefined,
      remarks: '',
    });
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="card border border-orange-100">
      <div className="flex items-center gap-2 mb-2">
        <TruckIcon className="w-6 h-6 text-orange-600" />
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Outbound Duty</h3>
          <p className="text-sm text-gray-500">Early morning to 8:00 AM — deliver products to agents</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
        <LocationBurstCapture
          capturedBurst={locationBurst}
          onCaptured={setLocationBurst}
          onClear={() => setLocationBurst(null)}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input type="date" {...register('date', { required: true })} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
            <input type="time" {...register('startTime', { required: true })} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
            <input type="time" {...register('endTime', { required: true })} className="input-field" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Agent</label>
            <select {...register('agentName', { required: 'Select an agent' })} className="input-field">
              <option value="">Select agent</option>
              {DEMO_AGENTS.map((agent) => (
                <option key={agent} value={agent}>{agent}</option>
              ))}
            </select>
            {errors.agentName && (
              <p className="text-error text-sm mt-1">{errors.agentName.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product / Milk Type</label>
            <select {...register('milkType', { required: 'Select product' })} className="input-field">
              <option value="">Select product</option>
              {MILK_TYPES.map((type) => (
                <option key={type.id} value={type.id}>{type.name}</option>
              ))}
            </select>
            {errors.milkType && (
              <p className="text-error text-sm mt-1">{errors.milkType.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantity Delivered (L)
            </label>
            <input
              type="number"
              step="0.1"
              {...register('quantityDelivered', {
                required: 'Quantity is required',
                min: { value: 0.1, message: 'Must be greater than 0' },
              })}
              className="input-field"
            />
            {errors.quantityDelivered && (
              <p className="text-error text-sm mt-1">{errors.quantityDelivered.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Status</label>
            <select {...register('deliveryStatus', { required: true })} className="input-field">
              <option value="completed">Completed</option>
              <option value="partial">Partial delivery</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Remarks (Optional)</label>
          <textarea
            {...register('remarks')}
            className="input-field h-20"
            placeholder="Delivery notes, agent feedback, stock issues..."
          />
        </div>

        <button
          type="submit"
          disabled={!locationBurst}
          className="btn-primary w-full md:w-auto disabled:opacity-60"
        >
          Submit Outbound Duty with Location
        </button>

        {submitError && <p className="text-error text-sm">{submitError}</p>}
        {saved && (
          <p className="text-success text-sm">Outbound duty and live location saved successfully.</p>
        )}
      </form>
    </div>
  );
}
