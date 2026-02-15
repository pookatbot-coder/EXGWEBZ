import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { updateMonthlySalaries } from '@/lib/salary';

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUser(request);
    if (!authUser || authUser.role !== 'user') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { code, key, paymentMethod, paymentAddress } = await request.json();

    if (!code || !key || !paymentMethod || !paymentAddress) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    if (code.length !== 7 || !key || key.length > 10) {
      return NextResponse.json(
        { error: 'CODE must be 7 digits. Enter your KEY.' },
        { status: 400 }
      );
    }

    const db = await getDb();
    await updateMonthlySalaries(db);

    const user = db.get<{
      id: number;
      key: string;
      totalSalaryBalance: number;
      lastClaimDate: string | null;
    }>(
      'SELECT id, key, totalSalaryBalance, lastClaimDate FROM users WHERE id = ? LIMIT 1',
      authUser.id
    );

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const storedKey = String(user.key).trim();
    const inputKey = String(key).trim();
    const keysMatch =
      storedKey === inputKey ||
      (/^\d+$/.test(storedKey) && /^\d+$/.test(inputKey) && Number(storedKey) === Number(inputKey));
    if (!keysMatch) {
      return NextResponse.json(
        { error: 'Invalid KEY' },
        { status: 401 }
      );
    }

    const balance = Number(user.totalSalaryBalance);
    if (balance <= 0) {
      return NextResponse.json(
        { error: 'No salary balance to claim' },
        { status: 400 }
      );
    }

    const pending = db.get<{ id: number }>(
      'SELECT id FROM salary_claims WHERE userId = ? AND status = ? LIMIT 1',
      user.id,
      'pending'
    );
    if (pending) {
      return NextResponse.json(
        { error: 'You already have a pending claim. Wait for admin to approve or reject it.' },
        { status: 400 }
      );
    }

    const lastClaim = user.lastClaimDate ? new Date(user.lastClaimDate) : new Date();
    const now = new Date();
    const monthsIncluded = Math.max(
      1,
      Math.floor((now.getTime() - lastClaim.getTime()) / (1000 * 60 * 60 * 24 * 30))
    );

    const insert = db.run(
      'INSERT INTO salary_claims (userId, amount, monthsIncluded, paymentMethod, paymentAddress, status) VALUES (?, ?, ?, ?, ?, ?)',
      user.id,
      balance,
      monthsIncluded,
      paymentMethod,
      paymentAddress,
      'pending'
    );

    // Balance will go to 0 when admin approves the claim (not on submit)
    db.save();

    return NextResponse.json({
      success: true,
      claimId: String(insert.lastInsertRowid),
    });
  } catch (error) {
    console.error('Claim salary error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
