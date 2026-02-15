'use client';

import { useState, useEffect } from 'react';

export default function AdminClaimsPage() {
  const [claims, setClaims] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchClaims();
    fetchUsers();
  }, []);

  const fetchClaims = async () => {
    try {
      const res = await fetch('/api/admin/claims');
      const data = await res.json();
      setClaims(data);
      setLoading(false);
    } catch (err) {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      // Ignore
    }
  };

  const getUserName = (userId: string) => {
    const user = users.find(u => u.id === userId);
    return user ? user.name : 'Unknown';
  };

  const handleStatusChange = async (claimId: string, status: string) => {
    setError('');
    setSuccess('');

    try {
      const res = await fetch('/api/admin/claims', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: claimId, status })
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess('Claim status updated successfully');
        fetchClaims();
      } else {
        setError(data.error || 'Failed to update claim status');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    }
  };

  if (loading) {
    return <div className="loading">Loading claims...</div>;
  }

  return (
    <div>
      <h1 style={{ 
        fontSize: '36px',
        marginBottom: '20px',
        color: 'var(--text)',
        textTransform: 'uppercase',
        letterSpacing: '3px'
      }}>
        CLAIMS
      </h1>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>User</th>
              <th>Amount</th>
              <th>Months</th>
              <th>Payment Method</th>
              <th>Payment Address</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {claims.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '20px' }}>
                  No claims found.
                </td>
              </tr>
            ) : (
              claims.map((claim) => (
                <tr key={claim.id}>
                  <td>{getUserName(claim.userId)}</td>
                  <td>${claim.amount}</td>
                  <td>{claim.monthsIncluded}</td>
                  <td>{claim.paymentMethod}</td>
                  <td>{claim.paymentAddress}</td>
                  <td>
                    <span style={{
                      color: claim.status === 'approved' ? '#00ff00' : 
                             claim.status === 'rejected' ? '#f87171' : 
                             'var(--text-muted)'
                    }}>
                      {claim.status.toUpperCase()}
                    </span>
                  </td>
                  <td>{new Date(claim.createdAt).toLocaleDateString()}</td>
                  <td>
                    {claim.status === 'pending' && (
                      <>
                        <button 
                          onClick={() => handleStatusChange(claim.id, 'approved')} 
                          className="btn"
                          style={{ padding: '6px 12px', fontSize: '12px', marginRight: '5px' }}
                        >
                          Approve
                        </button>
                        <button 
                          onClick={() => handleStatusChange(claim.id, 'rejected')} 
                          className="btn btn-danger"
                          style={{ padding: '6px 12px', fontSize: '12px' }}
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
