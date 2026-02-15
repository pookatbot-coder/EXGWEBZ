'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [key, setKey] = useState('');
  const [codename, setCodename] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Check if already logged in
    fetch('/api/auth/me')
      .then(res => {
        if (res.ok) {
          res.json().then(data => {
            if (data.role === 'admin') {
              router.push('/admin');
            } else {
              router.push('/dashboard');
            }
          });
        }
      })
      .catch(() => {});
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, codename })
      });

      const data = await res.json();

      if (res.ok) {
        if (data.user.role === 'admin') {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center' 
    }}>
      <div className="card" style={{ maxWidth: '400px', width: '100%' }}>
        <div className="login-logo-wrap">
          <img src="https://i.ibb.co/Y7jD6p8b/92c18083-46ef-479f-8e9b-9c459edac656-removebg-preview.png" alt="Egoistix United" className="login-logo" />
        </div>
        <h1 className="login-title">EGOISTIX UNITED</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>KEY</label>
            <input
              type="text"
              className="input"
              value={key}
              onChange={(e) => setKey(e.target.value.replace(/\D/g, ''))}
              placeholder="Enter KEY"
              maxLength={10}
              required
            />
          </div>
          <div className="form-group">
            <label>CODENAME</label>
            <input
              type="text"
              className="input"
              value={codename}
              onChange={(e) => setCodename(e.target.value)}
              placeholder="Enter CODENAME"
              required
            />
          </div>
          {error && <div className="error">{error}</div>}
          <button 
            type="submit" 
            className="btn" 
            style={{ width: '100%', marginTop: '20px' }}
            disabled={loading}
          >
            {loading ? 'LOGGING IN...' : 'LOGIN'}
          </button>
        </form>
      </div>
    </div>
  );
}
