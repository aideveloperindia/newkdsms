'use client';

import { useState } from 'react';
import { MapPinIcon } from '@heroicons/react/24/outline';
import { captureLocationBurst, LocationBurstResult } from '@/lib/locationBurst';

interface LocationBurstCaptureProps {
  onCaptured: (burst: LocationBurstResult) => void;
  onClear?: () => void;
  capturedBurst?: LocationBurstResult | null;
}

export default function LocationBurstCapture({
  onCaptured,
  onClear,
  capturedBurst,
}: LocationBurstCaptureProps) {
  const [capturing, setCapturing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 5 });
  const [error, setError] = useState('');

  const handleCapture = async () => {
    setError('');
    setCapturing(true);

    try {
      const burst = await captureLocationBurst((current, total) => {
        setProgress({ current, total });
      });
      onCaptured(burst);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to capture live location';
      setError(message);
    } finally {
      setCapturing(false);
      setProgress({ current: 0, total: 5 });
    }
  };

  return (
    <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4 space-y-3">
      <div className="flex items-start gap-2">
        <MapPinIcon className="w-5 h-5 text-emerald-700 mt-0.5" />
        <div>
          <h4 className="font-semibold text-gray-900">Live Location Burst Required</h4>
          <p className="text-sm text-gray-600 mt-1">
            We capture 5 live GPS readings in ~8 seconds before submit. Mock GPS,
            VPN location spoofing, and low-accuracy readings are flagged or rejected.
          </p>
        </div>
      </div>

      {!capturedBurst ? (
        <button
          type="button"
          onClick={handleCapture}
          disabled={capturing}
          className="btn-primary disabled:opacity-60"
        >
          {capturing
            ? `Capturing live GPS ${progress.current}/${progress.total}...`
            : 'Capture Live Location Burst'}
        </button>
      ) : (
        <div className="rounded-md bg-white border border-emerald-200 p-3 text-sm space-y-2">
          <div className="flex flex-wrap gap-2 items-center">
            <span className="font-medium text-emerald-700">Location verified</span>
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                capturedBurst.trustLevel === 'high'
                  ? 'bg-green-100 text-green-700'
                  : capturedBurst.trustLevel === 'medium'
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-red-100 text-red-700'
              }`}
            >
              Trust {capturedBurst.trustScore}% ({capturedBurst.trustLevel})
            </span>
          </div>
          <p className="text-gray-700">
            {capturedBurst.latitude.toFixed(5)}, {capturedBurst.longitude.toFixed(5)}
            {' · '}±{capturedBurst.accuracy.toFixed(0)}m
          </p>
          <p className="text-xs text-gray-500">
            Flags: {capturedBurst.flags.join(', ')}
          </p>
          {onClear && (
            <button
              type="button"
              onClick={onClear}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              Recapture location
            </button>
          )}
        </div>
      )}

      {error && <p className="text-error text-sm">{error}</p>}
    </div>
  );
}
