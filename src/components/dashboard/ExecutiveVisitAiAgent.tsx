'use client';

import { useEffect, useState } from 'react';
import {
  SparklesIcon,
  ShieldCheckIcon,
  ShieldExclamationIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';
import {
  getDutyLocationRecords,
  getDutyRecordsForZone,
  seedDemoDutyLocationsIfEmpty,
} from '@/lib/dutyStorage';
import {
  ExecutiveVisitAnalysis,
  runDutyVerificationAgent,
  verdictLabel,
} from '@/lib/dutyVerificationAgent';

interface ExecutiveVisitAiAgentProps {
  zone?: string;
}

function VerdictBadge({ verdict }: { verdict: ExecutiveVisitAnalysis['verdict'] }) {
  const styles = {
    verified_field_visit: 'bg-green-100 text-green-800 border-green-200',
    suspicious_home_spoof: 'bg-red-100 text-red-800 border-red-200',
    needs_review: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    no_duty_data: 'bg-gray-100 text-gray-700 border-gray-200',
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[verdict]}`}>
      {verdictLabel(verdict)}
    </span>
  );
}

export default function ExecutiveVisitAiAgent({ zone }: ExecutiveVisitAiAgentProps) {
  const [analyses, setAnalyses] = useState<ExecutiveVisitAnalysis[]>([]);
  const [running, setRunning] = useState(false);
  const [lastRun, setLastRun] = useState<string>('');

  const runAgent = () => {
    setRunning(true);
    seedDemoDutyLocationsIfEmpty();
    const records = zone ? getDutyRecordsForZone(zone) : getDutyLocationRecords();
    const results = runDutyVerificationAgent(records, zone);
    setAnalyses(results);
    setLastRun(new Date().toLocaleString());
    setRunning(false);
  };

  useEffect(() => {
    runAgent();
  }, [zone]);

  const suspiciousCount = analyses.filter(
    (item) => item.verdict === 'suspicious_home_spoof'
  ).length;
  const reviewCount = analyses.filter((item) => item.verdict === 'needs_review').length;

  return (
    <div className="card border border-violet-200 bg-gradient-to-br from-violet-50/80 to-white space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <SparklesIcon className="w-7 h-7 text-violet-600 mt-0.5" />
          <div>
            <h2 className="text-xl font-semibold text-gray-900">AI Duty Verification Agent</h2>
            <p className="text-sm text-gray-600 mt-1">
              Auto-checks whether executives actually visited the market or may have captured
              location from home using VPN / fake GPS.
              {zone ? ` Zone: ${zone}.` : ''}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={runAgent}
          disabled={running}
          className="btn-primary bg-violet-600 hover:bg-violet-700 disabled:opacity-60"
        >
          {running ? 'Analyzing...' : 'Re-run AI Check'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-lg bg-white border p-3 text-center">
          <p className="text-2xl font-bold text-red-600">{suspiciousCount}</p>
          <p className="text-xs text-gray-500">Suspicious (home spoof risk)</p>
        </div>
        <div className="rounded-lg bg-white border p-3 text-center">
          <p className="text-2xl font-bold text-yellow-600">{reviewCount}</p>
          <p className="text-xs text-gray-500">Needs ZM review</p>
        </div>
        <div className="rounded-lg bg-white border p-3 text-center">
          <p className="text-2xl font-bold text-gray-900">{analyses.length}</p>
          <p className="text-xs text-gray-500">Executives checked today</p>
        </div>
      </div>

      {lastRun && (
        <p className="text-xs text-gray-500">Last AI run: {lastRun}</p>
      )}

      <div className="space-y-4">
        {analyses.map((analysis) => (
          <div
            key={analysis.executiveName}
            className="rounded-lg border bg-white p-4 space-y-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-gray-900">{analysis.executiveName}</p>
                <p className="text-sm text-gray-500">{analysis.summary}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <VerdictBadge verdict={analysis.verdict} />
                <span className="text-xs text-gray-400">
                  AI confidence {analysis.confidence}%
                </span>
              </div>
            </div>

            <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
              {analysis.findings.map((finding) => (
                <li key={finding}>{finding}</li>
              ))}
            </ul>

            {analysis.locations.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-800">Captured locations today</p>
                {analysis.locations.map((location, index) => (
                  <div
                    key={`${analysis.executiveName}-${index}`}
                    className="flex flex-wrap items-center gap-2 text-sm bg-gray-50 rounded p-2"
                  >
                    <MapPinIcon className="w-4 h-4 text-gray-500" />
                    <span className="capitalize">{location.dutyType}</span>
                    <span>{location.time}</span>
                    <span>
                      {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
                    </span>
                    <span className="text-xs text-gray-500">
                      Trust {location.trustScore}%
                    </span>
                    <a
                      href={location.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Verify on map
                    </a>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-start gap-2 text-sm rounded-md bg-violet-50 p-3">
              {analysis.verdict === 'verified_field_visit' ? (
                <ShieldCheckIcon className="w-5 h-5 text-green-600 shrink-0" />
              ) : (
                <ShieldExclamationIcon className="w-5 h-5 text-red-600 shrink-0" />
              )}
              <p className="text-gray-700">
                <strong>ZM action:</strong> {analysis.recommendation}
              </p>
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-gray-500 border-t pt-3">
        ZMs can manually verify map pins daily. This AI agent automates pattern detection
        (same-home coordinates, low trust GPS, no market movement). For court-grade proof,
        add native app attestation and site photos.
      </p>
    </div>
  );
}
