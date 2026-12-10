import React, { useState, useEffect } from 'react';
import { adminService } from '../services/api';
import {
  Users,
  Search,
  Filter,
  Shield,
  Trash2,
  CheckCircle,
  XCircle,
  AlertCircle,
  Building2,
  UserCheck
} from 'lucide-react';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminService.getUsers({ search, role, status });
      if (res.data.success) {
        setUsers(res.data.users || []);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [role, status]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    try {
      setActionLoadingId(userId);
      const res = await adminService.toggleUserStatus(userId, !currentStatus);
      if (res.data.success) {
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_active: !currentStatus } : u));
        setMessage({ type: 'success', text: `User account status updated` });
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to update user status' });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteUser = async (userId, email) => {
    if (!window.confirm(`Are you sure you want to permanently delete account ${email}? All associated data will be removed.`)) {
      return;
    }

    try {
      setActionLoadingId(userId);
      const res = await adminService.deleteUser(userId);
      if (res.data.success) {
        setUsers(prev => prev.filter(u => u.id !== userId));
        setMessage({ type: 'success', text: `Account ${email} deleted successfully` });
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to delete user' });
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="container">
        
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2.25rem', marginBottom: '8px' }}>User & Account Management</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Supervise registered job seekers, employers, and administrator credentials.
          </p>
        </div>

        {message.text && (
          <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-danger'}`}>
            {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
            <span>{message.text}</span>
          </div>
        )}

        {/* Filter Toolbar */}
        <div className="card" style={{ padding: '20px', marginBottom: '32px' }}>
          <form onSubmit={handleSearchSubmit} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr auto', gap: '16px', alignItems: 'center' }}>
            
            <div className="input-icon-wrapper">
              <Search className="input-icon" size={18} />
              <input
                type="text"
                className="form-control"
                placeholder="Search by name, email, company..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="">All Account Roles</option>
              <option value="job_seeker">Job Seekers</option>
              <option value="employer">Employers</option>
              <option value="admin">Administrators</option>
            </select>

            <select
              className="form-control"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All Account Statuses</option>
              <option value="active">Active Only</option>
              <option value="inactive">Disabled / Inactive</option>
            </select>

            <button type="submit" className="btn btn-primary">
              Filter Users
            </button>
          </form>
        </div>

        {/* Users Table */}
        {loading ? (
          <div className="page-loading-wrapper">
            <div className="spinner spinner-primary" />
            <p>Loading user directory...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '64px 24px' }}>
            <Users size={48} color="var(--text-light)" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>No Users Found</h3>
            <p style={{ color: 'var(--text-muted)' }}>Try adjusting your search criteria or role filters.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>User & Contact</th>
                  <th>Role</th>
                  <th>Organization / Headline</th>
                  <th>Status</th>
                  <th>Registration Date</th>
                  <th>Account Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong style={{ color: 'var(--text-main)', fontSize: '0.95rem' }}>
                        {u.first_name} {u.last_name}
                      </strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{u.email}</div>
                      {u.phone && <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>{u.phone}</div>}
                    </td>
                    <td>
                      <span className={`badge ${u.role === 'employer' ? 'badge-indigo' : u.role === 'admin' ? 'badge-danger' : 'badge-primary'}`}>
                        {u.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.88rem', color: 'var(--text-main)', fontWeight: 600 }}>
                        {u.company_name || u.headline || '—'}
                      </div>
                    </td>
                    <td>
                      {u.is_active ? (
                        <span className="badge badge-success">Active</span>
                      ) : (
                        <span className="badge badge-danger">Disabled</span>
                      )}
                    </td>
                    <td>{new Date(u.created_at).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        {u.role !== 'admin' && (
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(u.id, u.is_active)}
                            disabled={actionLoadingId === u.id}
                            className={`btn btn-sm ${u.is_active ? 'btn-secondary' : 'btn-outline'}`}
                            title={u.is_active ? 'Deactivate Account' : 'Activate Account'}
                          >
                            {u.is_active ? 'Disable' : 'Activate'}
                          </button>
                        )}

                        {u.role !== 'admin' && (
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.id, u.email)}
                            disabled={actionLoadingId === u.id}
                            className="btn btn-danger-outline btn-sm"
                            title="Delete Account"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
};

export default UserManagement;
