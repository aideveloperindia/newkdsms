'use client';

import { useState } from 'react';
import {
  ArrowTrendingDownIcon,
  ChevronRightIcon,
  ChevronDownIcon,
} from '@heroicons/react/24/outline';
import { NegativePerformer } from '@/lib/salesComparison';
import {
  getAgentsForExecutive,
  getExecutivesForZm,
} from '@/lib/demoData';

export type NestedStartLevel = 'zonal_managers' | 'executives' | 'agents';

interface NestedNegativePerformersProps {
  negativeZonalManagers?: NegativePerformer[];
  negativeExecutives?: NegativePerformer[];
  negativeAgents?: NegativePerformer[];
  startLevel?: NestedStartLevel;
  loading?: boolean;
}

function SalesStats({ performer }: { performer: NegativePerformer }) {
  return (
    <div className="mt-2 flex flex-wrap gap-4 text-xs text-gray-600">
      <span>
        Yesterday: <strong>{performer.yesterdaySales.toFixed(1)} L</strong>
      </span>
      <span>
        Today:{' '}
        <strong className="text-red-600">{performer.todaySales.toFixed(1)} L</strong>
      </span>
      <span className="text-red-600 font-semibold">
        -{performer.difference.toFixed(1)} L
      </span>
    </div>
  );
}

function AgentRow({ agent }: { agent: NegativePerformer }) {
  return (
    <div className="ml-8 mt-2 rounded-lg border border-red-200 bg-white p-3">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold uppercase text-red-500">Agent</span>
        <p className="font-medium text-gray-900">{agent.name}</p>
        {agent.zone && <span className="text-xs text-gray-500">({agent.zone})</span>}
      </div>
      <SalesStats performer={agent} />
    </div>
  );
}

function ExecutiveRow({
  executive,
  defaultExpanded = false,
}: {
  executive: NegativePerformer;
  defaultExpanded?: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const agents = getAgentsForExecutive(executive.id);

  return (
    <div className="ml-4 mt-2">
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        className="w-full text-left rounded-lg border border-red-200 bg-red-50/70 p-3 hover:bg-red-50 transition-colors"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            {expanded ? (
              <ChevronDownIcon className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
            ) : (
              <ChevronRightIcon className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
            )}
            <div>
              <span className="text-xs font-semibold uppercase text-red-500">
                Executive
              </span>
              <p className="font-medium text-gray-900">{executive.name}</p>
              {executive.zone && (
                <p className="text-xs text-gray-500">{executive.zone}</p>
              )}
            </div>
          </div>
          <span className="text-sm font-semibold text-red-600 whitespace-nowrap">
            -{executive.difference.toFixed(1)} L
          </span>
        </div>
        <SalesStats performer={executive} />
        {!expanded && agents.length > 0 && (
          <p className="text-xs text-red-600 mt-2 ml-7">
            Click to view {agents.length} negative agent{agents.length > 1 ? 's' : ''}
          </p>
        )}
      </button>
      {expanded && (
        <div className="border-l-2 border-red-200 ml-4 pl-2">
          {agents.length === 0 ? (
            <p className="ml-8 mt-2 text-sm text-gray-500">No negative agents</p>
          ) : (
            agents.map((agent) => <AgentRow key={agent.id} agent={agent} />)
          )}
        </div>
      )}
    </div>
  );
}

function ZmRow({ zm }: { zm: NegativePerformer }) {
  const [expanded, setExpanded] = useState(false);
  const executives = getExecutivesForZm(zm.id);

  return (
    <div className="rounded-lg border border-red-100 bg-red-50/30 p-3">
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        className="w-full text-left"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            {expanded ? (
              <ChevronDownIcon className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
            ) : (
              <ChevronRightIcon className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
            )}
            <div>
              <span className="text-xs font-semibold uppercase text-red-500">
                Zonal Manager
              </span>
              <p className="font-medium text-gray-900">{zm.name}</p>
              {zm.zone && <p className="text-xs text-gray-500">{zm.zone}</p>}
            </div>
          </div>
          <span className="text-sm font-semibold text-red-600 whitespace-nowrap">
            -{zm.difference.toFixed(1)} L
          </span>
        </div>
        <SalesStats performer={zm} />
        {!expanded && executives.length > 0 && (
          <p className="text-xs text-red-600 mt-2 ml-7">
            Click to view {executives.length} negative executive
            {executives.length > 1 ? 's' : ''}
          </p>
        )}
      </button>

      {expanded && (
        <div className="mt-2 border-l-2 border-red-200 ml-2 pl-2">
          {executives.length === 0 ? (
            <p className="ml-4 text-sm text-gray-500">No negative executives</p>
          ) : (
            executives.map((executive) => (
              <ExecutiveRow key={executive.id} executive={executive} />
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function NestedNegativePerformers({
  negativeZonalManagers = [],
  negativeExecutives = [],
  negativeAgents = [],
  startLevel = 'zonal_managers',
  loading = false,
}: NestedNegativePerformersProps) {
  if (loading) {
    return (
      <div className="card">
        <p className="text-sm text-gray-500">Loading negative performers...</p>
      </div>
    );
  }

  const subtitle =
    startLevel === 'zonal_managers'
      ? 'Click a negative ZM to expand executives, then click an executive to see negative agents'
      : startLevel === 'executives'
        ? 'Click a negative executive to expand and view their negative agents'
        : 'Agents with lower sales today than yesterday';

  const isEmpty =
    (startLevel === 'zonal_managers' && negativeZonalManagers.length === 0) ||
    (startLevel === 'executives' && negativeExecutives.length === 0) ||
    (startLevel === 'agents' && negativeAgents.length === 0);

  return (
    <div className="card border border-red-100 space-y-4">
      <div className="flex items-center gap-2">
        <ArrowTrendingDownIcon className="w-5 h-5 text-red-600" />
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Negative Performers</h2>
          <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
        </div>
      </div>

      {isEmpty ? (
        <p className="text-sm text-gray-500">No negative performers to show</p>
      ) : (
        <div className="space-y-3">
          {startLevel === 'zonal_managers' &&
            negativeZonalManagers.map((zm) => <ZmRow key={zm.id} zm={zm} />)}

          {startLevel === 'executives' &&
            negativeExecutives.map((executive) => (
              <ExecutiveRow key={executive.id} executive={executive} />
            ))}

          {startLevel === 'agents' &&
            negativeAgents.map((agent) => (
              <div
                key={agent.id}
                className="rounded-lg border border-red-100 bg-red-50/50 p-3"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase text-red-500">
                    Agent
                  </span>
                  <p className="font-medium text-gray-900">{agent.name}</p>
                </div>
                <SalesStats performer={agent} />
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
