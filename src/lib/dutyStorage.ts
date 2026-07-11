import { LocationBurstResult } from '@/lib/locationBurst';

export type DutyType = 'outbound' | 'inbound';

export interface DutyLocationRecord {
  id: string;
  executiveName: string;
  executiveZone?: string;
  dutyType: DutyType;
  submittedAt: string;
  formData: Record<string, unknown>;
  locationBurst: LocationBurstResult;
}

const STORAGE_KEY = 'kdsms_duty_location_records';

export function saveDutyWithLocation(record: Omit<DutyLocationRecord, 'id'>) {
  const existing = getDutyLocationRecords();
  const entry: DutyLocationRecord = {
    ...record,
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
  };
  existing.unshift(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing.slice(0, 100)));
  return entry;
}

export function getDutyLocationRecords(): DutyLocationRecord[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function getDutyRecordsForZone(zone?: string) {
  const records = getDutyLocationRecords();
  if (!zone) {
    return records;
  }
  return records.filter((record) => record.executiveZone === zone);
}

export function seedDemoDutyLocationsIfEmpty() {
  if (getDutyLocationRecords().length > 0) {
    return;
  }

  const demoRecords: Omit<DutyLocationRecord, 'id'>[] = [
    {
      executiveName: 'Executive 16',
      executiveZone: 'Nizamabad',
      dutyType: 'outbound',
      submittedAt: new Date().toISOString(),
      formData: { agentName: 'Agent 6', deliveryStatus: 'completed' },
      locationBurst: {
        latitude: 18.6798,
        longitude: 78.1015,
        accuracy: 18,
        capturedAt: new Date().toISOString(),
        trustScore: 92,
        trustLevel: 'high',
        flags: ['high_gps_accuracy', 'consistent_live_samples'],
        deviceNote: 'Demo — market area visit',
        samples: [],
      },
    },
    {
      executiveName: 'Executive 16',
      executiveZone: 'Nizamabad',
      dutyType: 'inbound',
      submittedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
      formData: { clientName: 'Raja Traders', subscriptionInterest: 'interested' },
      locationBurst: {
        latitude: 18.6821,
        longitude: 78.1042,
        accuracy: 22,
        capturedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
        trustScore: 89,
        trustLevel: 'high',
        flags: ['high_gps_accuracy', 'consistent_live_samples'],
        deviceNote: 'Demo — different market pin',
        samples: [],
      },
    },
    {
      executiveName: 'Executive 11',
      executiveZone: 'Nizamabad',
      dutyType: 'inbound',
      submittedAt: new Date(Date.now() - 3600000).toISOString(),
      formData: { clientName: 'Sri Lakshmi Store', subscriptionInterest: 'interested' },
      locationBurst: {
        latitude: 18.6789,
        longitude: 78.1008,
        accuracy: 24,
        capturedAt: new Date(Date.now() - 3600000).toISOString(),
        trustScore: 88,
        trustLevel: 'high',
        flags: ['high_gps_accuracy', 'consistent_live_samples'],
        deviceNote: 'Demo seeded location',
        samples: [],
      },
    },
    {
      executiveName: 'Executive 15',
      executiveZone: 'Nizamabad',
      dutyType: 'outbound',
      submittedAt: new Date(Date.now() - 1800000).toISOString(),
      formData: { agentName: 'Agent 72', deliveryStatus: 'completed' },
      locationBurst: {
        latitude: 18.6712,
        longitude: 78.0893,
        accuracy: 95,
        capturedAt: new Date(Date.now() - 1800000).toISOString(),
        trustScore: 38,
        trustLevel: 'low',
        flags: ['static_coordinates', 'low_gps_accuracy'],
        deviceNote: 'Demo — suspicious home-like static pin',
        samples: [],
      },
    },
    {
      executiveName: 'Executive 15',
      executiveZone: 'Nizamabad',
      dutyType: 'inbound',
      submittedAt: new Date(Date.now() - 900000).toISOString(),
      formData: { clientName: 'Fake Client', subscriptionInterest: 'declined' },
      locationBurst: {
        latitude: 18.6713,
        longitude: 78.0891,
        accuracy: 102,
        capturedAt: new Date(Date.now() - 900000).toISOString(),
        trustScore: 35,
        trustLevel: 'low',
        flags: ['static_coordinates', 'low_gps_accuracy', 'suspicious_location_jump'],
        deviceNote: 'Demo — same home coordinates as outbound',
        samples: [],
      },
    },
  ];

  demoRecords.forEach((record) => saveDutyWithLocation(record));
}
