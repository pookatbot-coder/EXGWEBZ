'use client';

import { useState, useEffect } from 'react';

export default function HistoryPage() {
  const [claims, setClaims] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/salary/history')
      .then(res => res.json())
      .then(data => {
        setClaims(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="loading">Loading history...</div>;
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
        HISTORY
      </h1>
      {claims.length === 0 ? (
        <div className="card" style={{ textAlign: 'center' }}>
          <p>No claim history found.</p>
        </div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Amount</th>
                <th>Months Included</th>
                <th>Payment Method</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {claims.map((claim) => (
                <tr key={claim.id}>
                  <td>${claim.amount}</td>
                  <td>{claim.monthsIncluded}</td>
                  <td>{claim.paymentMethod}</td>
                  <td>
                    <span style={{
                      color: claim.status === 'approved' ? '#00ff00' : 
                             claim.status === 'rejected' ? '#f87171' : 
                             'var(--text-muted)'
                    }}>
                      {claim.status.toUpperCase()}
                    </span>
                  </td>
                  <td>{new Date(claim.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
