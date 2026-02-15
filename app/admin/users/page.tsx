'use client';

import { useState, useEffect } from 'react';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    codename: '',
    key: '',
    monthlySalary: '',
    kills: '',
    assists: '',
    wins: '',
    age: '',
    bloodGroup: '',
    contact: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      const data = await res.json();
      setUsers(data);
      setLoading(false);
    } catch (err) {
      setLoading(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          monthlySalary: parseFloat(formData.monthlySalary) || 0,
          kills: parseInt(formData.kills) || 0,
          assists: parseInt(formData.assists) || 0,
          wins: parseInt(formData.wins) || 0,
          age: parseInt(formData.age) || 0
        })
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess('User added successfully');
        setShowAddModal(false);
        setFormData({
          name: '',
          codename: '',
          key: '',
          monthlySalary: '',
          kills: '',
          assists: '',
          wins: '',
          age: '',
          bloodGroup: '',
          contact: ''
        });
        fetchUsers();
      } else {
        setError(data.error || 'Failed to add user');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    }
  };

  const handleEditClick = (user: any) => {
    setEditingUser(user);
    setFormData({
      name: user.name || '',
      codename: user.codename || '',
      key: user.key || '',
      monthlySalary: user.monthlySalary?.toString() || '',
      kills: user.kills?.toString() || '',
      assists: user.assists?.toString() || '',
      wins: user.wins?.toString() || '',
      age: user.age?.toString() || '',
      bloodGroup: user.bloodGroup || '',
      contact: user.contact || ''
    });
    setShowEditModal(true);
    setError('');
    setSuccess('');
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const res = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingUser.id,
          ...formData,
          monthlySalary: parseFloat(formData.monthlySalary) || 0,
          kills: parseInt(formData.kills) || 0,
          assists: parseInt(formData.assists) || 0,
          wins: parseInt(formData.wins) || 0,
          age: parseInt(formData.age) || 0
        })
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess('User updated successfully');
        setShowEditModal(false);
        setEditingUser(null);
        fetchUsers();
      } else {
        setError(data.error || 'Failed to update user');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/users?id=${id}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        setSuccess('User deleted successfully');
        fetchUsers();
      } else {
        setError('Failed to delete user');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    }
  };

  if (loading) {
    return <div className="loading">Loading users...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ 
          fontSize: '36px',
          color: 'var(--text)',
          textTransform: 'uppercase',
          letterSpacing: '3px'
        }}>
          USERS
        </h1>
        <button onClick={() => setShowAddModal(true)} className="btn">
          ADD USER
        </button>
      </div>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Codename</th>
              <th>Key</th>
              <th>Monthly Salary</th>
              <th>Balance</th>
              <th>Kills</th>
              <th>Assists</th>
              <th>Wins</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.codename}</td>
                <td>{user.key}</td>
                <td>${user.monthlySalary}</td>
                <td>${user.totalSalaryBalance}</td>
                <td>{user.kills}</td>
                <td>{user.assists}</td>
                <td>{user.wins}</td>
                <td>
                  <button 
                    onClick={() => handleEditClick(user)} 
                    className="btn"
                    style={{ padding: '6px 12px', fontSize: '12px', marginRight: '5px' }}
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => handleDeleteUser(user.id)} 
                    className="btn btn-danger"
                    style={{ padding: '6px 12px', fontSize: '12px' }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>Add User</h2>
            <form onSubmit={handleAddUser}>
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  className="input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Codename *</label>
                <input
                  type="text"
                  className="input"
                  value={formData.codename}
                  onChange={(e) => setFormData({ ...formData, codename: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Key *</label>
                <input
                  type="text"
                  className="input"
                  value={formData.key}
                  onChange={(e) => setFormData({ ...formData, key: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Monthly Salary</label>
                <input
                  type="number"
                  className="input"
                  value={formData.monthlySalary}
                  onChange={(e) => setFormData({ ...formData, monthlySalary: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Kills</label>
                <input
                  type="number"
                  className="input"
                  value={formData.kills}
                  onChange={(e) => setFormData({ ...formData, kills: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Assists</label>
                <input
                  type="number"
                  className="input"
                  value={formData.assists}
                  onChange={(e) => setFormData({ ...formData, assists: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Wins</label>
                <input
                  type="number"
                  className="input"
                  value={formData.wins}
                  onChange={(e) => setFormData({ ...formData, wins: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Age</label>
                <input
                  type="number"
                  className="input"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Blood Group</label>
                <input
                  type="text"
                  className="input"
                  value={formData.bloodGroup}
                  onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Contact</label>
                <input
                  type="text"
                  className="input"
                  value={formData.contact}
                  onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                />
              </div>
              {error && <div className="error">{error}</div>}
              {success && <div className="success">{success}</div>}
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="button" className="btn" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn" style={{ flex: 1 }}>
                  Add User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditModal && editingUser && (
        <div className="modal">
          <div className="modal-content">
            <h2>Edit User</h2>
            <form onSubmit={handleUpdateUser}>
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  className="input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Codename *</label>
                <input
                  type="text"
                  className="input"
                  value={formData.codename}
                  onChange={(e) => setFormData({ ...formData, codename: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Key *</label>
                <input
                  type="text"
                  className="input"
                  value={formData.key}
                  onChange={(e) => setFormData({ ...formData, key: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Monthly Salary</label>
                <input
                  type="number"
                  className="input"
                  value={formData.monthlySalary}
                  onChange={(e) => setFormData({ ...formData, monthlySalary: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Kills</label>
                <input
                  type="number"
                  className="input"
                  value={formData.kills}
                  onChange={(e) => setFormData({ ...formData, kills: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Assists</label>
                <input
                  type="number"
                  className="input"
                  value={formData.assists}
                  onChange={(e) => setFormData({ ...formData, assists: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Wins</label>
                <input
                  type="number"
                  className="input"
                  value={formData.wins}
                  onChange={(e) => setFormData({ ...formData, wins: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Age</label>
                <input
                  type="number"
                  className="input"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Blood Group</label>
                <input
                  type="text"
                  className="input"
                  value={formData.bloodGroup}
                  onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Contact</label>
                <input
                  type="text"
                  className="input"
                  value={formData.contact}
                  onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                />
              </div>
              {error && <div className="error">{error}</div>}
              {success && <div className="success">{success}</div>}
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="button" className="btn" onClick={() => setShowEditModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn" style={{ flex: 1 }}>
                  Update User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
