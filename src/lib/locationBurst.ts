export interface LocationSample {
  latitude: number;
  longitude: number;
  accuracy: number;
  altitude: number | null;
  altitudeAccuracy: number | null;
  heading: number | null;
  speed: number | null;
  capturedAt: string;
}

export interface LocationBurstResult {
  samples: LocationSample[];
  latitude: number;
  longitude: number;
  accuracy: number;
  capturedAt: string;
  trustScore: number;
  trustLevel: 'high' | 'medium' | 'low';
  flags: string[];
  deviceNote: string;
}

const SAMPLE_COUNT = 5;
const SAMPLE_INTERVAL_MS = 1500;
const MAX_ACCURACY_METERS = 80;
const MAX_JUMP_METERS = 500;
const MAX_SPEED_MPS = 40;

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

function distanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
) {
  const earthRadius = 6371000;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;
  return 2 * earthRadius * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function readPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported on this device.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    });
  });
}

function mapSample(position: GeolocationPosition): LocationSample {
  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
    accuracy: position.coords.accuracy,
    altitude: position.coords.altitude,
    altitudeAccuracy: position.coords.altitudeAccuracy,
    heading: position.coords.heading,
    speed: position.coords.speed,
    capturedAt: new Date(position.timestamp || Date.now()).toISOString(),
  };
}

function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function evaluateBurst(samples: LocationSample[]): LocationBurstResult {
  const flags: string[] = [];
  let trustScore = 100;

  const poorAccuracy = samples.some((sample) => sample.accuracy > MAX_ACCURACY_METERS);
  if (poorAccuracy) {
    flags.push('low_gps_accuracy');
    trustScore -= 25;
  } else {
    flags.push('high_gps_accuracy');
  }

  for (let index = 1; index < samples.length; index += 1) {
    const prev = samples[index - 1];
    const curr = samples[index];
    const jump = distanceMeters(
      prev.latitude,
      prev.longitude,
      curr.latitude,
      curr.longitude
    );
    const elapsedSeconds =
      (new Date(curr.capturedAt).getTime() -
        new Date(prev.capturedAt).getTime()) /
      1000;
    const impliedSpeed = elapsedSeconds > 0 ? jump / elapsedSeconds : 0;

    if (jump > MAX_JUMP_METERS) {
      flags.push('suspicious_location_jump');
      trustScore -= 35;
    }

    if (impliedSpeed > MAX_SPEED_MPS) {
      flags.push('impossible_movement_speed');
      trustScore -= 30;
    }
  }

  const uniquePoints = new Set(
    samples.map(
      (sample) =>
        `${sample.latitude.toFixed(5)},${sample.longitude.toFixed(5)}`
    )
  );
  if (uniquePoints.size <= 1 && samples.length > 2) {
    flags.push('static_coordinates');
    trustScore -= 10;
  } else {
    flags.push('consistent_live_samples');
  }

  trustScore = Math.max(0, Math.min(100, trustScore));
  const trustLevel =
    trustScore >= 75 ? 'high' : trustScore >= 45 ? 'medium' : 'low';

  return {
    samples,
    latitude: median(samples.map((sample) => sample.latitude)),
    longitude: median(samples.map((sample) => sample.longitude)),
    accuracy: median(samples.map((sample) => sample.accuracy)),
    capturedAt: samples[samples.length - 1].capturedAt,
    trustScore,
    trustLevel,
    flags,
    deviceNote:
      'Live GPS burst captured from device sensors. Web apps cannot fully block fake GPS apps; native app + device attestation is required for maximum protection.',
  };
}

export async function captureLocationBurst(
  onProgress?: (current: number, total: number) => void
): Promise<LocationBurstResult> {
  const samples: LocationSample[] = [];

  for (let index = 0; index < SAMPLE_COUNT; index += 1) {
    onProgress?.(index + 1, SAMPLE_COUNT);
    const position = await readPosition();
    samples.push(mapSample(position));

    if (index < SAMPLE_COUNT - 1) {
      await new Promise((resolve) => setTimeout(resolve, SAMPLE_INTERVAL_MS));
    }
  }

  const burst = evaluateBurst(samples);

  if (burst.trustLevel === 'low') {
    throw new Error(
      'Location verification failed. Please disable mock location/VPN tools, move outdoors, and retry.'
    );
  }

  return burst;
}

export function getMapsUrl(latitude: number, longitude: number) {
  return `https://www.google.com/maps?q=${latitude},${longitude}`;
}
