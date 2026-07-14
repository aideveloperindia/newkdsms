import {
  CascadingNegatives,
  NegativePerformer,
} from '@/lib/salesComparison';

export interface DemoRole {
  id: string;
  name: string;
  role: string;
  zone?: string;
  description: string;
}

export const DEMO_ROLES: DemoRole[] = [
  {
    id: 'management',
    name: 'Management User',
    role: 'management',
    description: 'Chairman AI voice summary + full company negatives & duty verification',
  },
  {
    id: 'agm',
    name: 'AGM User',
    role: 'agm',
    description: 'Negative zonal managers across all zones',
  },
  {
    id: 'zm-3',
    name: 'ZM 3',
    role: 'zonal_manager',
    zone: 'Nizamabad',
    description: 'Negative executives in Nizamabad zone',
  },
  {
    id: 'exec-16',
    name: 'Executive 16',
    role: 'executive',
    zone: 'Nizamabad',
    description: 'Negative agents under Executive 16',
  },
  {
    id: 'agent-6',
    name: 'Agent 6',
    role: 'agent',
    zone: 'Nizamabad',
    description: 'Agent daily sales view',
  },
];

const ALL_DEMO_NEGATIVES: CascadingNegatives = {
  negativeAgents: [
    {
      id: 'agent-6',
      name: 'Agent 6',
      zone: 'Nizamabad',
      yesterdaySales: 96,
      todaySales: 41,
      difference: 55,
    },
    {
      id: 'agent-23',
      name: 'Agent 23',
      zone: 'Warangal',
      yesterdaySales: 93,
      todaySales: 48,
      difference: 45,
    },
    {
      id: 'agent-38',
      name: 'Agent 38',
      zone: 'Warangal',
      yesterdaySales: 98,
      todaySales: 53,
      difference: 45,
    },
    {
      id: 'agent-51',
      name: 'Agent 51',
      zone: 'Nizamabad',
      yesterdaySales: 101,
      todaySales: 61,
      difference: 40,
    },
    {
      id: 'agent-72',
      name: 'Agent 72',
      zone: 'Nizamabad',
      yesterdaySales: 92,
      todaySales: 52,
      difference: 40,
    },
    {
      id: 'agent-88',
      name: 'Agent 88',
      zone: 'Jagtial',
      yesterdaySales: 98,
      todaySales: 66,
      difference: 32,
    },
  ],
  negativeExecutives: [
    {
      id: 'exec-16',
      name: 'Executive 16',
      zone: 'Nizamabad',
      yesterdaySales: 480,
      todaySales: 320,
      difference: 160,
    },
    {
      id: 'exec-11',
      name: 'Executive 11',
      zone: 'Nizamabad',
      yesterdaySales: 420,
      todaySales: 290,
      difference: 130,
    },
    {
      id: 'exec-15',
      name: 'Executive 15',
      zone: 'Nizamabad',
      yesterdaySales: 390,
      todaySales: 280,
      difference: 110,
    },
    {
      id: 'exec-5',
      name: 'Executive 5',
      zone: 'Warangal',
      yesterdaySales: 350,
      todaySales: 260,
      difference: 90,
    },
    {
      id: 'exec-8',
      name: 'Executive 8',
      zone: 'Warangal',
      yesterdaySales: 310,
      todaySales: 240,
      difference: 70,
    },
    {
      id: 'exec-18',
      name: 'Executive 18',
      zone: 'Jagtial',
      yesterdaySales: 280,
      todaySales: 220,
      difference: 60,
    },
  ],
  negativeZonalManagers: [
    {
      id: 'zm-3',
      name: 'ZM 3',
      zone: 'Nizamabad',
      yesterdaySales: 1850,
      todaySales: 1320,
      difference: 530,
    },
    {
      id: 'zm-2',
      name: 'ZM 2',
      zone: 'Warangal',
      yesterdaySales: 1420,
      todaySales: 1080,
      difference: 340,
    },
    {
      id: 'zm-5',
      name: 'ZM 5',
      zone: 'Jagtial',
      yesterdaySales: 980,
      todaySales: 760,
      difference: 220,
    },
  ],
};

const EXECUTIVE_AGENTS: Record<string, string[]> = {
  'exec-16': ['agent-6'],
  'exec-11': ['agent-51'],
  'exec-15': ['agent-72'],
  'exec-5': ['agent-23'],
  'exec-8': ['agent-38'],
  'exec-18': ['agent-88'],
};

const ZM_EXECUTIVES: Record<string, string[]> = {
  'zm-3': ['exec-16', 'exec-11', 'exec-15'],
  'zm-2': ['exec-5', 'exec-8'],
  'zm-5': ['exec-18'],
};

export function getAllDemoNegatives(): CascadingNegatives {
  return ALL_DEMO_NEGATIVES;
}

export function getExecutivesForZm(zmId: string): NegativePerformer[] {
  const execIds = new Set(ZM_EXECUTIVES[zmId] || []);
  return ALL_DEMO_NEGATIVES.negativeExecutives.filter((executive) =>
    execIds.has(executive.id)
  );
}

export function getAgentsForExecutive(execId: string): NegativePerformer[] {
  const agentIds = new Set(EXECUTIVE_AGENTS[execId] || []);
  return ALL_DEMO_NEGATIVES.negativeAgents.filter((agent) =>
    agentIds.has(agent.id)
  );
}

export function getZmIdForExecutive(execId: string): string | undefined {
  return Object.entries(ZM_EXECUTIVES).find(([, execs]) =>
    execs.includes(execId)
  )?.[0];
}

export function getDemoNegativesForRole(
  role: string,
  userName: string,
  zone?: string
): CascadingNegatives {
  switch (role) {
    case 'management':
      return ALL_DEMO_NEGATIVES;

    case 'agm':
      return {
        negativeZonalManagers: ALL_DEMO_NEGATIVES.negativeZonalManagers,
        negativeExecutives: [],
        negativeAgents: [],
      };

    case 'zonal_manager':
      return {
        negativeZonalManagers: [],
        negativeExecutives: ALL_DEMO_NEGATIVES.negativeExecutives.filter(
          (executive) => executive.zone === zone
        ),
        negativeAgents: [],
      };

    case 'executive': {
      const execId = userName.toLowerCase().replace(' ', '-');
      const agentIds = new Set(EXECUTIVE_AGENTS[execId] || []);
      return {
        negativeZonalManagers: [],
        negativeExecutives: [],
        negativeAgents: ALL_DEMO_NEGATIVES.negativeAgents.filter((agent) =>
          agentIds.has(agent.id)
        ),
      };
    }

    default:
      return {
        negativeZonalManagers: [],
        negativeExecutives: [],
        negativeAgents: [],
      };
  }
}

export function getDemoRoleById(id: string): DemoRole | undefined {
  return DEMO_ROLES.find((role) => role.id === id);
}
