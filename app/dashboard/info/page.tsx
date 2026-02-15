'use client';

import { useState, useEffect } from 'react';

export default function InfoPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        setUser(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="loading">Loading info...</div>;
  }

  if (!user) {
    return <div className="error">Failed to load info</div>;
  }

  return (
    <div>
      <h1 style={{ 
        fontSize: '36px', 
        marginBottom: '30px',
        textAlign: 'center',
        color: 'var(--text)',
        textTransform: 'uppercase',
        letterSpacing: '3px'
      }}>
        INFO
      </h1>
      <div className="card">
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>
            Name
          </h3>
          <p style={{ fontSize: '18px' }}>{user.name || 'N/A'}</p>
        </div>
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>
            Age
          </h3>
          <p style={{ fontSize: '18px' }}>{user.age || 'N/A'}</p>
        </div>
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>
            Blood Group
          </h3>
          <p style={{ fontSize: '18px' }}>{user.bloodGroup || 'N/A'}</p>
        </div>
        <div>
          <h3 style={{ color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>
            Contact
          </h3>
          <p style={{ fontSize: '18px' }}>{user.contact || 'N/A'}</p>
        </div>
      </div>
    </div>
  );
}
