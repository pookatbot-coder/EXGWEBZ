'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ThankYouPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push('/dashboard/salary');
    }, 5000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      textAlign: 'center'
    }}>
      <div className="card" style={{ maxWidth: '600px' }}>
        <h1 style={{ 
          fontSize: '48px', 
          marginBottom: '30px',
          color: 'var(--text)',
          textTransform: 'uppercase',
          letterSpacing: '3px'
        }}>
          THANK YOU!
        </h1>
        <p style={{ 
          fontSize: '24px', 
          marginBottom: '20px',
          color: 'var(--text)'
        }}>
          Bot will send the money under 72h
        </p>
        <p style={{ 
          fontSize: '32px', 
          fontWeight: 'bold',
          color: 'var(--text)',
          textTransform: 'uppercase',
          letterSpacing: '2px'
        }}>
          PAKYU!!!
        </p>
        <p style={{ 
          marginTop: '30px',
          color: 'var(--text-muted)',
          fontSize: '14px'
        }}>
          Redirecting to salary page in 5 seconds...
        </p>
      </div>
    </div>
  );
}
