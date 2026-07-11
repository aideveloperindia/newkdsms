import { DutyLocationRecord } from '@/lib/dutyStorage';

export type VisitVerdict =
  | 'verified_field_visit'
  | 'suspicious_home_spoof'
  | 'needs_review'
  | 'no_duty_data';

export interface ExecutiveVisitAnalysis {
  executiveName: string;
  zone?: string;
  date: string;
  verdict: VisitVerdict;
  confidence: number;
  visitCount: number;
  summary: string;
  findings: string[];
  locations: Array<{
    dutyType: string;
    latitude: number;
    longitude: number;
    trustScore: number;
    time: string;
    mapsUrl: string;
  }>;
  recommendation: string;
}

/** Demo market centroid per zone — production would use geofenced agent/client coordinates */
const ZONE_MARKET_CENTroids: Record<string, { lat: number; lng: number; label: string }> = {
  Nizamabad: { lat: 18.6798, lng: 78.1012, label: 'Nizamabad market cluster' },
  Warangal: { lat: 17.9689, lng: 79.5941, label: 'Warangal market cluster' },
  Karimnagar: { lat: 18.4386, lng: 79.1288, label: 'Karimnagar market cluster' },
  Jagtial: { lat: 18.7947, lng: 78.9129, label: 'Jagtial market cluster' },
  Siddipet: { lat: 18.1018, lng: 78.8520, label: 'Siddipet market cluster' },
};

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

function distanceMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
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

function dateKey(iso: string) {
  return iso.slice(0, 10);
}

function verdictLabel(verdict: VisitVerdict) {
  switch (verdict) {
    case 'verified_field_visit':
      return 'Verified field visit';
    case 'suspicious_home_spoof':
      return 'Suspicious — possible home spoof';
    case 'needs_review':
      return 'Needs ZM review';
    default:
      return 'No duty data today';
  }
}

export function runDutyVerificationAgent(
  records: DutyLocationRecord[],
  zone?: string
): ExecutiveVisitAnalysis[] {
  const filtered = zone
    ? records.filter((record) => record.executiveZone === zone)
    : records;

  const today = new Date().toISOString().slice(0, 10);
  const byExecutive = new Map<string, DutyLocationRecord[]>();

  for (const record of filtered) {
    if (dateKey(record.submittedAt) !== today) {
      continue;
    }
    const list = byExecutive.get(record.executiveName) || [];
    list.push(record);
    byExecutive.set(record.executiveName, list);
  }

  const executivesInZone = zone
    ? ['Executive 11', 'Executive 15', 'Executive 16']
    : Array.from(byExecutive.keys());

  const results: ExecutiveVisitAnalysis[] = [];

  for (const executiveName of executivesInZone) {
    const dayRecords = byExecutive.get(executiveName) || [];
    const executiveZone = dayRecords[0]?.executiveZone || zone;

    if (dayRecords.length === 0) {
      results.push({
        executiveName,
        zone: executiveZone,
        date: today,
        verdict: 'no_duty_data',
        confidence: 100,
        visitCount: 0,
        summary: `${executiveName} has not submitted any duty with location today.`,
        findings: ['No outbound or inbound duty location burst found for today.'],
        locations: [],
        recommendation:
          'Call the executive and ask them to complete duty forms with live location capture.',
      });
      continue;
    }

    const findings: string[] = [];
    let suspicionScore = 0;
    const coords = dayRecords.map((record) => ({
      lat: record.locationBurst.latitude,
      lng: record.locationBurst.longitude,
    }));

    const maxSpread =
      coords.length > 1
        ? Math.max(
            ...coords.flatMap((a, i) =>
              coords.slice(i + 1).map((b) => distanceMeters(a.lat, a.lng, b.lat, b.lng))
            )
          )
        : 0;

    if (maxSpread < 80 && dayRecords.length >= 2) {
      suspicionScore += 40;
      findings.push(
        `All ${dayRecords.length} duty pings are within ${maxSpread.toFixed(0)}m — likely same place (home/office), not market rounds.`
      );
    } else if (maxSpread >= 200) {
      findings.push(
        `Location spread is ${(maxSpread / 1000).toFixed(1)} km across duties — consistent with field movement.`
      );
    }

    const lowTrust = dayRecords.filter((record) => record.locationBurst.trustScore < 60);
    if (lowTrust.length > 0) {
      suspicionScore += 30;
      findings.push(
        `${lowTrust.length} duty capture(s) had low GPS trust score (possible mock GPS / VPN interference).`
      );
    }

    const staticFlags = dayRecords.filter((record) =>
      record.locationBurst.flags.includes('static_coordinates')
    );
    if (staticFlags.length > 0) {
      suspicionScore += 25;
      findings.push('Static coordinate pattern detected across multiple GPS samples.');
    }

    const market = executiveZone ? ZONE_MARKET_CENTroids[executiveZone] : undefined;
    if (market) {
      const distances = dayRecords.map((record) =>
        distanceMeters(
          record.locationBurst.latitude,
          record.locationBurst.longitude,
          market.lat,
          market.lng
        )
      );
      const avgDistance = distances.reduce((sum, value) => sum + value, 0) / distances.length;

      if (avgDistance > 2500) {
        suspicionScore += 20;
        findings.push(
          `Average distance from ${market.label} is ${(avgDistance / 1000).toFixed(1)} km — unusually far for zone duty.`
        );
      } else if (avgDistance < 400) {
        findings.push(
          `Duty locations are near ${market.label} (${(avgDistance / 1000).toFixed(1)} km avg) — market visit pattern.`
        );
      }
    }

    const outbound = dayRecords.filter((record) => record.dutyType === 'outbound');
    const inbound = dayRecords.filter((record) => record.dutyType === 'inbound');
    if (outbound.length === 0) {
      suspicionScore += 10;
      findings.push('No outbound (agent delivery) duty logged today.');
    }
    if (inbound.length === 0) {
      findings.push('No inbound (new client) duty logged today.');
    }

    let verdict: VisitVerdict = 'verified_field_visit';
    if (suspicionScore >= 55) {
      verdict = 'suspicious_home_spoof';
    } else if (suspicionScore >= 25) {
      verdict = 'needs_review';
    }

    const confidence = Math.min(95, 60 + dayRecords.length * 8 + (100 - suspicionScore) * 0.2);

    results.push({
      executiveName,
      zone: executiveZone,
      date: today,
      verdict,
      confidence: Math.round(confidence),
      visitCount: dayRecords.length,
      summary: `${executiveName}: ${verdictLabel(verdict)} (${dayRecords.length} duty location burst(s) today).`,
      findings,
      locations: dayRecords.map((record) => ({
        dutyType: record.dutyType,
        latitude: record.locationBurst.latitude,
        longitude: record.locationBurst.longitude,
        trustScore: record.locationBurst.trustScore,
        time: new Date(record.submittedAt).toLocaleTimeString(),
        mapsUrl: `https://www.google.com/maps?q=${record.locationBurst.latitude},${record.locationBurst.longitude}`,
      })),
      recommendation:
        verdict === 'suspicious_home_spoof'
          ? 'ZM should verify on map, call the executive, and require photo proof at agent/client site tomorrow.'
          : verdict === 'needs_review'
            ? 'Open each map pin and confirm the executive was at agent shops or client locations.'
            : 'Executive duty pattern looks genuine. Continue daily monitoring.',
    });
  }

  return results.sort((a, b) => {
    const order = {
      suspicious_home_spoof: 0,
      needs_review: 1,
      no_duty_data: 2,
      verified_field_visit: 3,
    };
    return order[a.verdict] - order[b.verdict];
  });
}

export { verdictLabel };
