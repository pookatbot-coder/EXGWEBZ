'use client';

import { useState, useEffect } from 'react';

export default function StatsPage() {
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
    return <div className="loading">Loading stats...</div>;
  }

  if (!user) {
    return <div className="error">Failed to load stats</div>;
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
        STATS
      </h1>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Kills</h3>
          <div className="value">{user.kills || 0}</div>
        </div>
        <div className="stat-card">
          <h3>Assists</h3>
          <div className="value">{user.assists || 0}</div>
        </div>
        <div className="stat-card">
          <h3>Wins</h3>
          <div className="value">{user.wins || 0}</div>
        </div>
      </div>
    </div>
  );
}
