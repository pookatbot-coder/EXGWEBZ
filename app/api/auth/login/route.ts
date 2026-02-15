import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { createToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { key, codename } = await request.json();

    if (!key || !codename) {
      return NextResponse.json(
        { error: 'KEY and CODENAME are required' },
        { status: 400 }
      );
    }

    const db = await getDb();
    const codenameStr = String(codename).trim();
    const keyStr = String(key).trim();
    // Try exact match first
    let user = db.get<{ id: number; codename: string; role: string; key: string }>(
      'SELECT id, codename, role, key FROM users WHERE codename = ? LIMIT 1',
      codenameStr
    );
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid KEY or CODENAME' },
        { status: 401 }
      );
    }
    const storedKey = String(user.key).trim();
    const keysMatch =
      storedKey === keyStr ||
      (/^\d+$/.test(storedKey) && /^\d+$/.test(keyStr) && Number(storedKey) === Number(keyStr));
    if (!keysMatch) {
      return NextResponse.json(
        { error: 'Invalid KEY or CODENAME' },
        { status: 401 }
      );
    }

    const token = createToken({
      id: String(user.id),
      codename: user.codename,
      role: user.role as 'admin' | 'user',
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: String(user.id),
        codename: user.codename,
        role: user.role,
      },
    });

    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
