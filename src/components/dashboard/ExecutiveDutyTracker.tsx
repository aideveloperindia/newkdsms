'use client';

import { useEffect, useState } from 'react';
import { MapPinIcon, TruckIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import {
  DutyLocationRecord,
  getDutyLocationRecords,
  getDutyRecordsForZone,
  seedDemoDutyLocationsIfEmpty,
} from '@/lib/dutyStorage';
import { getMapsUrl } from '@/lib/locationBurst';

interface ExecutiveDutyTrackerProps {
  zone?: string;
}

function TrustBadge({ score, level }: { score: number; level: string }) {
  const color =
    level === 'high'
      ? 'bg-green-100 text-green-700'
      : level === 'medium'
        ? 'bg-yellow-100 text-yellow-700'
        : 'bg-red-100 text-red-700';

  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${color}`}>
      Trust {score}%
    </span>
  );
}

export default function ExecutiveDutyTracker({ zone }: ExecutiveDutyTrackerProps) {
  const [records, setRecords] = useState<DutyLocationRecord[]>([]);

  useEffect(() => {
    seedDemoDutyLocationsIfEmpty();
    setRecords(zone ? getDutyRecordsForZone(zone) : getDutyLocationRecords());
  }, [zone]);

  return (
    <div className="card border border-emerald-100 space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Executive Duty Locations</h2>
        <p className="text-sm text-gray-500 mt-1">
          Live GPS bursts from outbound (agent delivery) and inbound (new client) duties
          {zone ? ` in ${zone}` : ''}.
        </p>
      </div>

      {records.length === 0 ? (
        <p className="text-sm text-gray-500">No duty location records yet.</p>
      ) : (
        <div className="space-y-3">
          {records.map((record) => {
            const mapsUrl = getMapsUrl(
              record.locationBurst.latitude,
              record.locationBurst.longitude
            );

            const formData = record.formData as Record<string, unknown>;

            return (
              <div
                key={record.id}
                className="rounded-lg border border-gray-200 bg-white p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {record.dutyType === 'outbound' ? (
                      <TruckIcon className="w-5 h-5 text-orange-600 mt-1" />
                    ) : (
                      <UserGroupIcon className="w-5 h-5 text-blue-600 mt-1" />
                    )}
                    <div>
                      <p className="font-semibold text-gray-900">{record.executiveName}</p>
                      <p className="text-sm text-gray-500">
                        {record.dutyType === 'outbound' ? 'Outbound duty' : 'Inbound duty'}
                        {record.executiveZone ? ` · ${record.executiveZone}` : ''}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(record.submittedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <TrustBadge
                    score={record.locationBurst.trustScore}
                    level={record.locationBurst.trustLevel}
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                  <MapPinIcon className="w-4 h-4 text-emerald-600" />
                  <span>
                    {record.locationBurst.latitude.toFixed(5)},{' '}
                    {record.locationBurst.longitude.toFixed(5)} (±
                    {record.locationBurst.accuracy.toFixed(0)}m)
                  </span>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    View on map
                  </a>
                </div>

                <div className="mt-2 text-xs text-gray-500">
                  {record.dutyType === 'outbound' && !!formData.agentName && (
                    <span>Agent visit: {String(formData.agentName)} · </span>
                  )}
                  {record.dutyType === 'inbound' && !!formData.clientName && (
                    <span>New client: {String(formData.clientName)} · </span>
                  )}
                  Flags: {record.locationBurst.flags.join(', ')}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="text-xs text-gray-500 border-t pt-3">
        Maximum anti-spoof protection needs a native mobile app with device attestation
        (Google Play Integrity / Apple DeviceCheck). This web demo uses multi-sample live
        GPS bursts and rejects suspicious readings.
      </p>
    </div>
  );
}
