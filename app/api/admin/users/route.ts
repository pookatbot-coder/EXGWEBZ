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
      'SELECT id, name, codename, key, role, monthlySalary, totalSalaryBalance, lastClaimDate, kills, assists, wins, age, bloodGroup, contact FROM users'
    ) as {
      id: number;
      name: string;
      codename: string;
      key: string;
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
    }[];

    return NextResponse.json(
      rows.map((user) => ({
        id: String(user.id),
        name: user.name,
        codename: user.codename,
        key: user.key,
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
      }))
    );
  } catch (error) {
    console.error('Get users error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUser(request);
    if (!authUser || authUser.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const data = await request.json();
    const {
      name,
      codename,
      key,
      monthlySalary,
      kills,
      assists,
      wins,
      age,
      bloodGroup,
      contact,
    } = data;

    if (!name || !codename || !key) {
      return NextResponse.json(
        { error: 'Name, codename, and key are required' },
        { status: 400 }
      );
    }

    const db = await getDb();
    const insert = db.run(
      'INSERT INTO users (name, codename, key, role, monthlySalary, totalSalaryBalance, lastClaimDate, kills, assists, wins, age, bloodGroup, contact) VALUES (?, ?, ?, ?, ?, 0, NULL, ?, ?, ?, ?, ?, ?)',
      name,
      codename,
      key,
      'user',
      Number(monthlySalary) || 0,
      Number(kills) || 0,
      Number(assists) || 0,
      Number(wins) || 0,
      Number(age) || 0,
      bloodGroup || '',
      contact || ''
    );
    db.save();

    return NextResponse.json({
      success: true,
      id: String(insert.lastInsertRowid),
    });
  } catch (error) {
    console.error('Create user error:', error);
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

    const data = await request.json();
    const { id, ...rest } = data;

    if (!id) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    const db = await getDb();
    const allowed = [
      'name',
      'codename',
      'key',
      'monthlySalary',
      'kills',
      'assists',
      'wins',
      'age',
      'bloodGroup',
      'contact',
    ];
    const updates: string[] = [];
    const values: (string | number)[] = [];

    for (const key of allowed) {
      if (rest[key] !== undefined) {
        if (['monthlySalary', 'kills', 'assists', 'wins', 'age'].includes(key)) {
          updates.push(`${key} = ?`);
          values.push(Number(rest[key]));
        } else {
          updates.push(`${key} = ?`);
          values.push(rest[key]);
        }
      }
    }

    if (updates.length === 0) {
      return NextResponse.json({ success: true });
    }

    values.push(id);
    db.run(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, ...values);
    db.save();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update user error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const authUser = getAuthUser(request);
    if (!authUser || authUser.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    const db = await getDb();
    db.run('DELETE FROM users WHERE id = ?', id);
    db.save();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete user error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
