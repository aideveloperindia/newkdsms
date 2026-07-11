function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getTodayAndYesterdayRanges() {
  const todayStart = startOfDay(new Date());
  const tomorrowStart = new Date(todayStart);
  tomorrowStart.setDate(tomorrowStart.getDate() + 1);
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);

  return { todayStart, tomorrowStart, yesterdayStart };
}

export interface NegativePerformer {
  id: string;
  name: string;
  zone?: string;
  todaySales: number;
  yesterdaySales: number;
  difference: number;
}

export interface UserRecord {
  id: string;
  name: string;
  zone?: string;
  supervisorId?: string;
}

export interface CascadingNegatives {
  negativeAgents: NegativePerformer[];
  negativeExecutives: NegativePerformer[];
  negativeZonalManagers: NegativePerformer[];
}

export function salesToMap(
  sales: Array<{ _id: unknown; totalSold: number }>
): Map<string, number> {
  const map = new Map<string, number>();
  for (const entry of sales) {
    map.set(String(entry._id), entry.totalSold);
  }
  return map;
}

function aggregateSales(
  agentIds: string[],
  todayByUser: Map<string, number>,
  yesterdayByUser: Map<string, number>
) {
  const todaySales = agentIds.reduce(
    (sum, agentId) => sum + (todayByUser.get(agentId) || 0),
    0
  );
  const yesterdaySales = agentIds.reduce(
    (sum, agentId) => sum + (yesterdayByUser.get(agentId) || 0),
    0
  );

  return { todaySales, yesterdaySales, difference: yesterdaySales - todaySales };
}

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function pickDeterministicSubset(
  performers: NegativePerformer[],
  seed: string,
  max = 4
): NegativePerformer[] {
  if (performers.length <= max) {
    return performers;
  }

  return [...performers]
    .sort(
      (a, b) =>
        hashString(`${seed}:${a.id}`) - hashString(`${seed}:${b.id}`)
    )
    .slice(0, max);
}

export function computeCascadingNegatives(
  agents: UserRecord[],
  executives: UserRecord[],
  zonalManagers: UserRecord[],
  todayByUser: Map<string, number>,
  yesterdayByUser: Map<string, number>,
  maxPerList = 4
): CascadingNegatives {
  const { todayStart } = getTodayAndYesterdayRanges();
  const negativeAgents = (
    agents
    .map((agent) => {
      const todaySales = todayByUser.get(agent.id) || 0;
      const yesterdaySales = yesterdayByUser.get(agent.id) || 0;

      if (todaySales >= yesterdaySales) {
        return null;
      }

      return {
        id: agent.id,
        name: agent.name,
        zone: agent.zone,
        todaySales,
        yesterdaySales,
        difference: yesterdaySales - todaySales,
      };
    })
    .filter((item) => item !== null) as NegativePerformer[]
  ).sort((a, b) => b.difference - a.difference);

  const negativeAgentIds = new Set(negativeAgents.map((agent) => agent.id));

  const negativeExecutives = executives
    .filter((executive) =>
      agents.some(
        (agent) =>
          agent.supervisorId === executive.id && negativeAgentIds.has(agent.id)
      )
    )
    .map((executive) => {
      const teamAgentIds = agents
        .filter((agent) => agent.supervisorId === executive.id)
        .map((agent) => agent.id);
      const stats = aggregateSales(teamAgentIds, todayByUser, yesterdayByUser);

      return {
        id: executive.id,
        name: executive.name,
        zone: executive.zone,
        ...stats,
      };
    })
    .sort((a, b) => b.difference - a.difference);

  const negativeExecutiveIds = new Set(negativeExecutives.map((exec) => exec.id));

  const negativeZonalManagers = zonalManagers
    .filter((zm) =>
      executives.some(
        (executive) =>
          executive.zone === zm.zone && negativeExecutiveIds.has(executive.id)
      )
    )
    .map((zm) => {
      const zoneAgentIds = agents
        .filter((agent) => agent.zone === zm.zone)
        .map((agent) => agent.id);
      const stats = aggregateSales(zoneAgentIds, todayByUser, yesterdayByUser);

      return {
        id: zm.id,
        name: zm.name,
        zone: zm.zone,
        ...stats,
      };
    })
    .sort((a, b) => b.difference - a.difference);

  const seed = todayStart.toISOString().slice(0, 10);

  return {
    negativeAgents: pickDeterministicSubset(negativeAgents, seed, maxPerList),
    negativeExecutives: pickDeterministicSubset(negativeExecutives, seed, maxPerList),
    negativeZonalManagers: pickDeterministicSubset(
      negativeZonalManagers,
      seed,
      maxPerList
    ),
  };
}

export function filterNegativesForRole(
  negatives: CascadingNegatives,
  role: string,
  userId: string,
  userZone: string | undefined,
  executives: UserRecord[],
  agents: UserRecord[]
): CascadingNegatives {
  switch (role) {
    case 'management':
      return negatives;

    case 'agm':
      return {
        negativeZonalManagers: negatives.negativeZonalManagers,
        negativeExecutives: [],
        negativeAgents: [],
      };

    case 'zonal_manager':
      return {
        negativeZonalManagers: [],
        negativeExecutives: negatives.negativeExecutives.filter(
          (executive) => executive.zone === userZone
        ),
        negativeAgents: [],
      };

    case 'executive':
      return {
        negativeZonalManagers: [],
        negativeExecutives: [],
        negativeAgents: negatives.negativeAgents.filter((agent) => {
          const record = agents.find((item) => item.id === agent.id);
          return record?.supervisorId === userId;
        }),
      };

    default:
      return {
        negativeZonalManagers: [],
        negativeExecutives: [],
        negativeAgents: [],
      };
  }
}

export function mapUsersFromDb(
  users: Array<{
    _id: unknown;
    name: string;
    zone?: string;
    supervisor?: unknown;
  }>
): UserRecord[] {
  return users.map((user) => ({
    id: String(user._id),
    name: user.name,
    zone: user.zone,
    supervisorId: user.supervisor ? String(user.supervisor) : undefined,
  }));
}
