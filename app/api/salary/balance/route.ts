import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { updateMonthlySalaries } from '@/lib/salary';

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
    await updateMonthlySalaries(db);

    const user = db.get(
      'SELECT monthlySalary, totalSalaryBalance, lastClaimDate FROM users WHERE id = ? LIMIT 1',
      authUser.id
    ) as {
      monthlySalary: number;
      totalSalaryBalance: number;
      lastClaimDate: string | null;
    } | undefined;

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      monthlySalary: Number(user.monthlySalary),
      totalSalaryBalance: Number(user.totalSalaryBalance),
      lastClaimDate: user.lastClaimDate,
    });
  } catch (error) {
    console.error('Get balance error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
