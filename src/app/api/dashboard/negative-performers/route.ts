import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import connectDB from '@/lib/db';
import User from '@/models/User';
import Sale from '@/models/Sale';
import {
  computeCascadingNegatives,
  filterNegativesForRole,
  getTodayAndYesterdayRanges,
  mapUsersFromDb,
  salesToMap,
} from '@/lib/salesComparison';

const ALLOWED_ROLES = ['management', 'agm', 'zonal_manager', 'executive'];

export async function GET() {
  try {
    const headersList = headers();
    const userRole = headersList.get('x-user-role');
    const userId = headersList.get('x-user-id');

    if (!userRole || !userId || !ALLOWED_ROLES.includes(userRole)) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    await connectDB();

    const currentUser = await User.findById(userId).select('role zone');
    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const { todayStart, tomorrowStart, yesterdayStart } = getTodayAndYesterdayRanges();

    const [todaySales, yesterdaySales, agentDocs, executiveDocs, zmDocs] =
      await Promise.all([
        Sale.aggregate([
          { $match: { date: { $gte: todayStart, $lt: tomorrowStart } } },
          { $group: { _id: '$userId', totalSold: { $sum: '$quantitySold' } } },
        ]),
        Sale.aggregate([
          { $match: { date: { $gte: yesterdayStart, $lt: todayStart } } },
          { $group: { _id: '$userId', totalSold: { $sum: '$quantitySold' } } },
        ]),
        User.find({ role: 'agent', isActive: true }).select('_id name zone supervisor'),
        User.find({ role: 'executive', isActive: true }).select('_id name zone'),
        User.find({ role: 'zonal_manager', isActive: true }).select('_id name zone'),
      ]);

    const agents = mapUsersFromDb(agentDocs);
    const executives = mapUsersFromDb(executiveDocs);
    const zonalManagers = mapUsersFromDb(zmDocs);
    const todayByUser = salesToMap(todaySales);
    const yesterdayByUser = salesToMap(yesterdaySales);

    const allNegatives = computeCascadingNegatives(
      agents,
      executives,
      zonalManagers,
      todayByUser,
      yesterdayByUser
    );

    const scopedNegatives = filterNegativesForRole(
      allNegatives,
      userRole,
      userId,
      currentUser.zone,
      executives,
      agents
    );

    return NextResponse.json(scopedNegatives);
  } catch (error) {
    console.error('Failed to fetch negative performers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch negative performers' },
      { status: 500 }
    );
  }
}
