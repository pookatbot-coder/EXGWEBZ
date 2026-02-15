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
    const rows = db.all(
      'SELECT id, amount, monthsIncluded, paymentMethod, status, createdAt FROM salary_claims WHERE userId = ? ORDER BY createdAt DESC',
      authUser.id
    ) as {
      id: number;
      amount: number;
      monthsIncluded: number;
      paymentMethod: string;
      status: string;
      createdAt: string;
    }[];

    return NextResponse.json(
      rows.map((claim) => ({
        id: String(claim.id),
        amount: Number(claim.amount),
        monthsIncluded: claim.monthsIncluded,
        paymentMethod: claim.paymentMethod,
        status: claim.status,
        date: claim.createdAt,
      }))
    );
  } catch (error) {
    console.error('Get history error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
