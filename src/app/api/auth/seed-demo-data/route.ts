import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/models/User';
import Sale from '@/models/Sale';
import { getTodayAndYesterdayRanges } from '@/lib/salesComparison';

const ZONES = ['Karimnagar', 'Warangal', 'Nizamabad', 'Siddipet', 'Jagtial'];

const DEMO_PHONES = {
  management: '9000000001',
  agm: '9000000002',
  zm3: '9000000003',
  executive16: '9000000004',
  agent6: '9000000005',
};

// Cascading demo negatives: agent -> executive -> ZM zone
const NEGATIVE_AGENT_NUMBERS = [6, 23, 38, 51, 72, 88];

function phoneForRole(index: number, role: string): string {
  const prefix =
    role === 'zonal_manager' ? '9000001' : role === 'executive' ? '9000002' : '9000003';
  return `${prefix}${String(index).padStart(3, '0')}`;
}

function getZoneForExecutive(executiveNumber: number): string {
  if (executiveNumber >= 13 && executiveNumber <= 16) {
    return ZONES[2];
  }
  return ZONES[Math.floor((executiveNumber - 1) / 4) % ZONES.length];
}

function getExecutiveForAgent(agentNumber: number): number {
  if (agentNumber === 6) {
    return 16;
  }
  return Math.ceil(agentNumber / 5);
}

function middayOffset(dayStart: Date): Date {
  const date = new Date(dayStart);
  date.setHours(12, 0, 0, 0);
  return date;
}

export async function POST() {
  try {
    await connectDB();

    const { todayStart, yesterdayStart } = getTodayAndYesterdayRanges();
    const todayDate = middayOffset(todayStart);
    const yesterdayDate = middayOffset(yesterdayStart);

    await Promise.all([User.deleteMany({}), Sale.deleteMany({})]);

    await User.create({
      name: 'Management User',
      phone: DEMO_PHONES.management,
      role: 'management',
      isActive: true,
    });

    await User.create({
      name: 'AGM User',
      phone: DEMO_PHONES.agm,
      role: 'agm',
      isActive: true,
    });

    const zonalManagers = await Promise.all(
      ZONES.map((zone, index) =>
        User.create({
          name: `ZM ${index + 1}`,
          phone: index === 2 ? DEMO_PHONES.zm3 : phoneForRole(index + 1, 'zonal_manager'),
          role: 'zonal_manager',
          zone,
          isActive: true,
        })
      )
    );

    const executives = await Promise.all(
      Array.from({ length: 20 }, (_, index) => {
        const executiveNumber = index + 1;
        const zone = getZoneForExecutive(executiveNumber);

        return User.create({
          name: `Executive ${executiveNumber}`,
          phone:
            executiveNumber === 16
              ? DEMO_PHONES.executive16
              : phoneForRole(executiveNumber, 'executive'),
          role: 'executive',
          zone,
          isActive: true,
        });
      })
    );

    const agents = await Promise.all(
      Array.from({ length: 100 }, (_, index) => {
        const agentNumber = index + 1;
        const executiveNumber = getExecutiveForAgent(agentNumber);
        const executive = executives[executiveNumber - 1];

        return User.create({
          name: `Agent ${agentNumber}`,
          phone:
            agentNumber === 6 ? DEMO_PHONES.agent6 : phoneForRole(agentNumber, 'agent'),
          role: 'agent',
          zone: executive.zone,
          supervisor: executive._id,
          isActive: true,
        });
      })
    );

    const salesEntries = [];

    for (const agent of agents) {
      const agentNumber = Number(agent.name.replace('Agent ', ''));
      const isNegative = NEGATIVE_AGENT_NUMBERS.includes(agentNumber);
      const yesterdaySold = isNegative
        ? 90 + (agentNumber % 20)
        : 55 + (agentNumber % 15);
      const todaySold = isNegative
        ? 35 + (agentNumber % 15)
        : yesterdaySold + 10 + (agentNumber % 12);

      for (const [date, quantitySold] of [
        [yesterdayDate, yesterdaySold],
        [todayDate, todaySold],
      ] as const) {
        salesEntries.push({
          userId: agent._id,
          date,
          milkType: 'toned',
          quantityReceived: quantitySold + 15,
          quantitySold,
          quantityExpired: 2,
          unsoldQuantity: 13,
        });
      }
    }

    await Sale.insertMany(salesEntries);

    return NextResponse.json({
      message: 'Demo data seeded successfully',
      hierarchyExample: {
        negativeAgent: 'Agent 6',
        negativeExecutive: 'Executive 16',
        negativeZM: 'ZM 3',
        zone: ZONES[2],
      },
      negativeAgents: NEGATIVE_AGENT_NUMBERS.map((num) => `Agent ${num}`),
      demoLogins: [
        { role: 'Management', phone: DEMO_PHONES.management },
        { role: 'AGM', phone: DEMO_PHONES.agm },
        { role: 'ZM 3', phone: DEMO_PHONES.zm3 },
        { role: 'Executive 16', phone: DEMO_PHONES.executive16 },
        { role: 'Agent 6', phone: DEMO_PHONES.agent6 },
      ],
      counts: {
        zonalManagers: zonalManagers.length,
        executives: executives.length,
        agents: agents.length,
        salesRecords: salesEntries.length,
      },
    });
  } catch (error: unknown) {
    console.error('Error seeding demo data:', error);
    const message = error instanceof Error ? error.message : 'Failed to seed demo data';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
