'use client';

import { ArrowTrendingDownIcon } from '@heroicons/react/24/outline';

export interface NegativePerformer {
  id: string;
  name: string;
  zone?: string;
  todaySales: number;
  yesterdaySales: number;
  difference: number;
}

export type NegativePerformersView =
  | 'all'
  | 'zonal_managers'
  | 'executives'
  | 'agents';

interface NegativePerformersProps {
  negativeZonalManagers?: NegativePerformer[];
  negativeExecutives?: NegativePerformer[];
  negativeAgents?: NegativePerformer[];
  view?: NegativePerformersView;
  loading?: boolean;
}

function PerformerList({
  title,
  performers,
  emptyMessage,
}: {
  title: string;
  performers: NegativePerformer[];
  emptyMessage: string;
}) {
  return (
    <div className="card border border-red-100">
      <div className="flex items-center gap-2 mb-4">
        <ArrowTrendingDownIcon className="w-5 h-5 text-red-600" />
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <span className="ml-auto text-sm font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
          {performers.length}
        </span>
      </div>

      {performers.length === 0 ? (
        <p className="text-sm text-gray-500">{emptyMessage}</p>
      ) : (
        <div className="space-y-3">
          {performers.map((performer) => (
            <div
              key={performer.id}
              className="rounded-lg border border-red-100 bg-red-50/50 p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-gray-900">{performer.name}</p>
                  {performer.zone && (
                    <p className="text-xs text-gray-500">{performer.zone}</p>
                  )}
                </div>
                <span className="text-sm font-semibold text-red-600 whitespace-nowrap">
                  -{performer.difference.toFixed(1)} L
                </span>
              </div>
              <div className="mt-2 flex gap-4 text-xs text-gray-600">
                <span>
                  Yesterday: <strong>{performer.yesterdaySales.toFixed(1)} L</strong>
                </span>
                <span>
                  Today:{' '}
                  <strong className="text-red-600">
                    {performer.todaySales.toFixed(1)} L
                  </strong>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const VIEW_CONFIG: Record<
  NegativePerformersView,
  Array<{
    key: 'negativeZonalManagers' | 'negativeExecutives' | 'negativeAgents';
    title: string;
    emptyMessage: string;
  }>
> = {
  all: [
    {
      key: 'negativeZonalManagers',
      title: 'Negative ZMs',
      emptyMessage: 'No zonal managers with declining sales',
    },
    {
      key: 'negativeExecutives',
      title: 'Negative Executives',
      emptyMessage: 'No executives with declining sales',
    },
    {
      key: 'negativeAgents',
      title: 'Negative Agents',
      emptyMessage: 'No agents with declining sales',
    },
  ],
  zonal_managers: [
    {
      key: 'negativeZonalManagers',
      title: 'Negative ZMs',
      emptyMessage: 'No zonal managers with declining sales',
    },
  ],
  executives: [
    {
      key: 'negativeExecutives',
      title: 'Negative Executives',
      emptyMessage: 'No executives with declining sales in your zone',
    },
  ],
  agents: [
    {
      key: 'negativeAgents',
      title: 'Negative Agents',
      emptyMessage: 'No agents with declining sales in your team',
    },
  ],
};

export default function NegativePerformers({
  negativeZonalManagers = [],
  negativeExecutives = [],
  negativeAgents = [],
  view = 'all',
  loading = false,
}: NegativePerformersProps) {
  if (loading) {
    return (
      <div className="card">
        <p className="text-sm text-gray-500">Loading negative performers...</p>
      </div>
    );
  }

  const data = {
    negativeZonalManagers,
    negativeExecutives,
    negativeAgents,
  };

  const sections = VIEW_CONFIG[view];
  const gridClass =
    view === 'all'
      ? 'grid grid-cols-1 lg:grid-cols-3 gap-6'
      : 'grid grid-cols-1 gap-6';

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Negative Performers</h2>
        <p className="text-sm text-gray-500 mt-1">
          {view === 'all' &&
            'Teams and individuals with lower sales today compared to yesterday'}
          {view === 'zonal_managers' &&
            'Zones with declining sales driven by underperforming executives'}
          {view === 'executives' &&
            'Executives in your zone with agents showing declining sales'}
          {view === 'agents' &&
            'Agents in your team with lower sales today than yesterday'}
        </p>
      </div>

      <div className={gridClass}>
        {sections.map((section) => (
          <PerformerList
            key={section.key}
            title={section.title}
            performers={data[section.key]}
            emptyMessage={section.emptyMessage}
          />
        ))}
      </div>
    </div>
  );
}
