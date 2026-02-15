import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const authUser = getAuthUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const db = await getDb();
    const user = db.get<{
      id: number;
      name: string;
      codename: string;
      role: string;
      monthlySalary: number;
      totalSalaryBalance: number;
      lastClaimDate: string | null;
      kills: number;
      assists: number;
      wins: number;
      age: number;
      bloodGroup: string;
      contact: string;
    }>(
      'SELECT id, name, codename, role, monthlySalary, totalSalaryBalance, lastClaimDate, kills, assists, wins, age, bloodGroup, contact FROM users WHERE id = ? LIMIT 1',
      authUser.id
    );

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: String(user.id),
      name: user.name,
      codename: user.codename,
      role: user.role,
      monthlySalary: Number(user.monthlySalary),
      totalSalaryBalance: Number(user.totalSalaryBalance),
      lastClaimDate: user.lastClaimDate,
      kills: user.kills,
      assists: user.assists,
      wins: user.wins,
      age: user.age,
      bloodGroup: user.bloodGroup,
      contact: user.contact,
    });
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
