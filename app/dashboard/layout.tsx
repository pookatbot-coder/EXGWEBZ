'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => {
        if (!res.ok) {
          router.push('/');
          return;
        }
        return res.json();
      })
      .then(data => {
        if (data) {
          setUser(data);
          setLoading(false);
        }
      })
      .catch(() => {
        router.push('/');
      });
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return null;
  }

  return (
    <div>
      <header className="header">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '16px' }}>
            <img src="https://i.ibb.co/Y7jD6p8b/92c18083-46ef-479f-8e9b-9c459edac656-removebg-preview.png" alt="Egoistix United" className="header-logo" />
            <span style={{ fontSize: '20px', fontWeight: 700, letterSpacing: '2px', verticalAlign: 'middle' }}>EGOISTIX UNITED</span>
          </div>
          <nav className="nav">
            <Link href="/dashboard/stats" className={pathname === '/dashboard/stats' ? 'active' : ''}>
              STATS
            </Link>
            <Link href="/dashboard/salary" className={pathname === '/dashboard/salary' ? 'active' : ''}>
              SALARY
            </Link>
            <Link href="/dashboard/info" className={pathname === '/dashboard/info' ? 'active' : ''}>
              INFO
            </Link>
            <Link href="/dashboard/history" className={pathname === '/dashboard/history' ? 'active' : ''}>
              HISTORY
            </Link>
            <button onClick={handleLogout} className="btn" style={{ margin: 0 }}>
              LOGOUT
            </button>
          </nav>
        </div>
      </header>
      <div className="container">
        {children}
      </div>
    </div>
  );
}
