'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SalaryPage() {
  const [balance, setBalance] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [claimStep, setClaimStep] = useState(1);
  const [code, setCode] = useState('');
  const [key, setKey] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentAddress, setPaymentAddress] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchBalance();
  }, []);

  const fetchBalance = async () => {
    try {
      const res = await fetch('/api/salary/balance');
      const data = await res.json();
      setBalance(data);
      setLoading(false);
    } catch (err) {
      setLoading(false);
    }
  };

  const handleGetPaidClick = () => {
    setShowClaimModal(true);
    setClaimStep(1);
    setCode('');
    setKey('');
    setPaymentMethod('');
    setPaymentAddress('');
    setError('');
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    const keyLen = String(key).trim().length;
    if (code.length !== 7 || keyLen < 1 || keyLen > 10) {
      setError('CODE must be 7 digits. Enter your KEY.');
      return;
    }
    setClaimStep(2);
    setError('');
  };

  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentMethod || !paymentAddress) {
      setError('Please fill all fields');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/salary/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          key,
          paymentMethod,
          paymentAddress
        })
      });

      const data = await res.json();

      if (res.ok) {
        router.push('/dashboard/thank-you');
        return;
      }
      setError(data.error || 'Request failed');
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading salary...</div>;
  }

  if (!balance) {
    return <div className="error">Failed to load salary</div>;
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
        SALARY
      </h1>
      <div className="card">
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>
            Monthly Salary
          </h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold' }}>
            ${balance.monthlySalary || 0}
          </p>
        </div>
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>
            Total Balance
          </h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: 'var(--text)' }}>
            ${balance.totalSalaryBalance || 0}
          </p>
        </div>
        <div style={{ marginBottom: '30px' }}>
          <h3 style={{ color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>
            Last Claim Date
          </h3>
          <p style={{ fontSize: '18px' }}>
            {balance.lastClaimDate 
              ? new Date(balance.lastClaimDate).toLocaleDateString() 
              : 'Never'}
          </p>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleGetPaidClick();
          }}
          className="btn"
          style={{ width: '100%', cursor: 'pointer' }}
        >
          GET PAID
        </button>
        {Number(balance.totalSalaryBalance || 0) <= 0 && (
          <p style={{ marginTop: '12px', fontSize: '13px', color: 'var(--text-muted)' }}>
            Your balance is $0. Admin sets your monthly salary; balance grows each month.
          </p>
        )}
      </div>

      {showClaimModal && (
        <div className="modal">
          <div className="modal-content">
            {claimStep === 1 ? (
              <form onSubmit={handleStep1Submit}>
                <h2>Step 1: Verification</h2>
                <div className="form-group">
                  <label>CODE (7 digits)</label>
                  <input
                    type="text"
                    className="input"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 7 digit CODE"
                    maxLength={7}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>KEY</label>
                  <input
                    type="text"
                    className="input"
                    value={key}
                    onChange={(e) => setKey(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter your KEY"
                    maxLength={10}
                    required
                  />
                </div>
                {error && <div className="error">{error}</div>}
                <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                  <button type="button" className="btn" onClick={() => setShowClaimModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn" style={{ flex: 1 }}>
                    Next
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleStep2Submit}>
                <h2>Step 2: Payment Details</h2>
                <div className="form-group">
                  <label>Payment Method</label>
                  <select
                    className="select"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    required
                  >
                    <option value="">Select payment method</option>
                    <option value="BKASH">BKASH</option>
                    <option value="NAGAD">NAGAD</option>
                    <option value="USDT">USDT</option>
                    <option value="LTC">LTC</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>
                    {paymentMethod === 'BKASH' || paymentMethod === 'NAGAD' 
                      ? 'Phone Number' 
                      : 'Crypto Address'}
                  </label>
                  <input
                    type="text"
                    className="input"
                    value={paymentAddress}
                    onChange={(e) => setPaymentAddress(e.target.value)}
                    placeholder={
                      paymentMethod === 'BKASH' || paymentMethod === 'NAGAD'
                        ? 'Enter phone number'
                        : 'Enter crypto address'
                    }
                    required
                  />
                </div>
                {error && <div className="error">{error}</div>}
                <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                  <button type="button" className="btn" onClick={() => setClaimStep(1)}>
                    Back
                  </button>
                  <button type="submit" className="btn" style={{ flex: 1 }} disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
