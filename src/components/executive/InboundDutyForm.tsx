'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { UserGroupIcon } from '@heroicons/react/24/outline';
import LocationBurstCapture from '@/components/executive/LocationBurstCapture';
import { LocationBurstResult } from '@/lib/locationBurst';
import { saveDutyWithLocation } from '@/lib/dutyStorage';

interface InboundDutyFormData {
  date: string;
  startTime: string;
  endTime: string;
  clientName: string;
  clientPhone: string;
  clientLocation: string;
  currentProducts: string;
  clientRemarks: string;
  discussionNotes: string;
  subscriptionInterest: string;
  followUpDate?: string;
  remarks?: string;
}

interface InboundDutyFormProps {
  executiveName: string;
  executiveZone?: string;
}

export default function InboundDutyForm({
  executiveName,
  executiveZone,
}: InboundDutyFormProps) {
  const [saved, setSaved] = useState(false);
  const [locationBurst, setLocationBurst] = useState<LocationBurstResult | null>(null);
  const [submitError, setSubmitError] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InboundDutyFormData>({
    defaultValues: {
      date: new Date().toISOString().slice(0, 10),
      startTime: '10:00',
      endTime: '18:00',
      subscriptionInterest: 'interested',
    },
  });

  const onSubmit = (data: InboundDutyFormData) => {
    if (!locationBurst) {
      setSubmitError('Live location burst is required before submitting inbound duty.');
      return;
    }

    setSubmitError('');
    saveDutyWithLocation({
      executiveName,
      executiveZone,
      dutyType: 'inbound',
      submittedAt: new Date().toISOString(),
      formData: data,
      locationBurst,
    });

    const key = `inboundDuty_${executiveName.replace(/\s+/g, '_')}`;
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    existing.unshift({ ...data, locationBurst, submittedAt: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(existing.slice(0, 20)));

    setSaved(true);
    setLocationBurst(null);
    reset({
      date: new Date().toISOString().slice(0, 10),
      startTime: '10:00',
      endTime: '18:00',
      subscriptionInterest: 'interested',
      clientName: '',
      clientPhone: '',
      clientLocation: '',
      currentProducts: '',
      clientRemarks: '',
      discussionNotes: '',
      followUpDate: '',
      remarks: '',
    });
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="card border border-blue-100">
      <div className="flex items-center gap-2 mb-2">
        <UserGroupIcon className="w-6 h-6 text-blue-600" />
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Inbound Duty</h3>
          <p className="text-sm text-gray-500">
            10:00 AM to evening — onboard new clients, gather feedback & convince subscriptions
          </p>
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Client Name</label>
            <input
              type="text"
              {...register('clientName', { required: 'Client name is required' })}
              className="input-field"
              placeholder="Shop / client name"
            />
            {errors.clientName && (
              <p className="text-error text-sm mt-1">{errors.clientName.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Client Phone</label>
            <input
              type="tel"
              {...register('clientPhone', {
                required: 'Phone is required',
                pattern: { value: /^[0-9]{10}$/, message: 'Enter 10-digit phone' },
              })}
              className="input-field"
              placeholder="10-digit number"
            />
            {errors.clientPhone && (
              <p className="text-error text-sm mt-1">{errors.clientPhone.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location (Text)</label>
            <input
              type="text"
              {...register('clientLocation', { required: 'Location is required' })}
              className="input-field"
              placeholder="Area / address"
            />
            {errors.clientLocation && (
              <p className="text-error text-sm mt-1">{errors.clientLocation.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Present Products They Are Using
          </label>
          <textarea
            {...register('currentProducts', { required: 'List current products' })}
            className="input-field h-20"
            placeholder="Which dairy brands/products is the client currently using?"
          />
          {errors.currentProducts && (
            <p className="text-error text-sm mt-1">{errors.currentProducts.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Client Remarks & Opinions
          </label>
          <textarea
            {...register('clientRemarks', { required: 'Capture client feedback' })}
            className="input-field h-20"
            placeholder="What did the client say about quality, pricing, delivery, competition..."
          />
          {errors.clientRemarks && (
            <p className="text-error text-sm mt-1">{errors.clientRemarks.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Discussion & Convincing Notes
          </label>
          <textarea
            {...register('discussionNotes', { required: 'Add discussion notes' })}
            className="input-field h-24"
            placeholder="How you pitched our products, offers discussed, objections handled..."
          />
          {errors.discussionNotes && (
            <p className="text-error text-sm mt-1">{errors.discussionNotes.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subscription Interest
            </label>
            <select {...register('subscriptionInterest', { required: true })} className="input-field">
              <option value="subscribed">Subscribed today</option>
              <option value="interested">Interested — follow up needed</option>
              <option value="considering">Considering — needs more time</option>
              <option value="declined">Declined for now</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Follow-up Date (Optional)
            </label>
            <input type="date" {...register('followUpDate')} className="input-field" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Additional Remarks</label>
          <textarea
            {...register('remarks')}
            className="input-field h-16"
            placeholder="Any other notes..."
          />
        </div>

        <button
          type="submit"
          disabled={!locationBurst}
          className="btn-primary w-full md:w-auto disabled:opacity-60"
        >
          Submit Inbound Duty with Location
        </button>

        {submitError && <p className="text-error text-sm">{submitError}</p>}
        {saved && (
          <p className="text-success text-sm">Inbound duty and live location saved successfully.</p>
        )}
      </form>
    </div>
  );
}
