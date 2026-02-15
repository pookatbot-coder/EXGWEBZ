import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const authUser = getAuthUser(request);
    if (!authUser || authUser.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const db = await getDb();
    const rows = db.all(
      'SELECT id, userId, amount, monthsIncluded, paymentMethod, paymentAddress, status, createdAt FROM salary_claims ORDER BY createdAt DESC'
    ) as {
      id: number;
      userId: number;
      amount: number;
      monthsIncluded: number;
      paymentMethod: string;
      paymentAddress: string;
      status: string;
      createdAt: string;
    }[];

    return NextResponse.json(
      rows.map((claim) => ({
        id: String(claim.id),
        userId: String(claim.userId),
        amount: Number(claim.amount),
        monthsIncluded: claim.monthsIncluded,
        paymentMethod: claim.paymentMethod,
        paymentAddress: claim.paymentAddress,
        status: claim.status,
        createdAt: claim.createdAt,
      }))
    );
  } catch (error) {
    console.error('Get claims error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const authUser = getAuthUser(request);
    if (!authUser || authUser.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id, status } = await request.json();

    if (!id || !status) {
      return NextResponse.json(
        { error: 'Claim ID and status are required' },
        { status: 400 }
      );
    }

    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      );
    }

    const db = await getDb();
    const claimId = typeof id === 'string' ? parseInt(id, 10) : id;
    if (isNaN(claimId)) {
      return NextResponse.json(
        { error: 'Invalid claim ID' },
        { status: 400 }
      );
    }

    if (status === 'approved') {
      const claim = db.get<{ userId: number | string; amount: number }>(
        'SELECT userId, amount FROM salary_claims WHERE id = ? LIMIT 1',
        claimId
      );
      if (claim) {
        const userId = Number(claim.userId);
        const u = db.get<{ totalSalaryBalance: number }>(
          'SELECT totalSalaryBalance FROM users WHERE id = ? LIMIT 1',
          userId
        );
        const currentBalance = Number(u?.totalSalaryBalance ?? 0);
        const claimAmount = Number(claim.amount);
        const newBalance = Math.max(0, currentBalance - claimAmount);
        const now = new Date().toISOString();
        db.run('UPDATE users SET totalSalaryBalance = ?, lastClaimDate = ? WHERE id = ?', newBalance, now, userId);
      }
    }

    db.run('UPDATE salary_claims SET status = ? WHERE id = ?', status, claimId);
    db.save();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update claim error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
