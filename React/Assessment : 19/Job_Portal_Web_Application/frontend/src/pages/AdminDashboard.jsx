import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../services/api';
import {
  Shield,
  Users,
  Briefcase,
  FileText,
  Building2,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  UserCheck
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getStats()
      .then(res => {
        if (res.data.success) setStats(res.data.stats);
      })
      .catch(err => console.error('Failed to load admin stats:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="page-loading-wrapper">
        <div className="spinner spinner-primary" />
        <p>Loading administrative dashboard...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="container">
        
        {/* Admin Header */}
        <div className="card" style={{
          padding: '32px',
          marginBottom: '32px',
          background: 'linear-gradient(135deg, #091e42 0%, #1e293b 100%)',
          color: '#ffffff',
          borderRadius: 'var(--radius-lg)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: 'rgba(255,255,255,0.1)', padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', fontWeight: 600, marginBottom: '12px', color: '#38bdf8' }}>
                <Shield size={14} /> Master Administration
              </div>
              <h1 style={{ color: '#ffffff', fontSize: '2rem', marginBottom: '8px' }}>
                System Administration & Moderation
              </h1>
              <p style={{ color: '#94a3b8', fontSize: '1rem', maxWidth: '600px' }}>
                Global platform oversight across accounts, job postings, recruitment integrity, and moderation.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <Link to="/admin/users" className="btn btn-primary btn-lg">
                <Users size={18} /> Manage Users
              </Link>
              <Link to="/admin/jobs" className="btn btn-secondary btn-lg">
                <Briefcase size={18} /> Moderate Jobs
              </Link>
            </div>
          </div>
        </div>

        {/* Global Statistics Grid */}
        <div className="grid-4" style={{ marginBottom: '36px' }}>
          
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Accounts</span>
              <Users size={20} color="var(--primary)" />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
              {stats?.total_users || 0}
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
              {stats?.total_employers || 0} Employers • {stats?.total_job_seekers || 0} Candidates
            </span>
          </div>

          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Job Postings</span>
              <Briefcase size={20} color="var(--indigo)" />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
              {stats?.total_jobs || 0}
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--success)' }}>
              {stats?.active_jobs || 0} Live & Approved
            </span>
          </div>

          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Applications</span>
              <FileText size={20} color="var(--violet)" />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
              {stats?.total_applications || 0}
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
              Platform submissions
            </span>
          </div>

          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Pending Review</span>
              <AlertTriangle size={20} color={stats?.pending_approval_jobs > 0 ? 'var(--warning)' : 'var(--text-light)'} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: stats?.pending_approval_jobs > 0 ? 'var(--warning)' : 'var(--text-main)', marginBottom: '4px' }}>
              {stats?.pending_approval_jobs || 0}
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
              Jobs awaiting approval
            </span>
          </div>

        </div>

        {/* 2-Column Activity: Recent Users & Recent Jobs */}
        <div className="grid-2">
          
          {/* Recent Signups */}
          <div className="card" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.25rem' }}>Recent User Signups</h2>
              <Link to="/admin/users" className="btn btn-secondary btn-sm">
                View All <ArrowRight size={14} />
              </Link>
            </div>

            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.recent_users?.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <strong style={{ color: 'var(--text-main)' }}>{u.first_name} {u.last_name}</strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{u.email}</div>
                      </td>
                      <td>
                        <span className={`badge ${u.role === 'employer' ? 'badge-indigo' : u.role === 'admin' ? 'badge-danger' : 'badge-primary'}`}>
                          {u.role.replace('_', ' ')}
                        </span>
                      </td>
                      <td>
                        {u.is_active ? (
                          <span className="badge badge-success">Active</span>
                        ) : (
                          <span className="badge badge-danger">Disabled</span>
                        )}
                      </td>
                      <td>{new Date(u.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Job Listings */}
          <div className="card" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.25rem' }}>Recent Job Postings</h2>
              <Link to="/admin/jobs" className="btn btn-secondary btn-sm">
                View All <ArrowRight size={14} />
              </Link>
            </div>

            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Job Title</th>
                    <th>Company</th>
                    <th>Status</th>
                    <th>Moderation</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.recent_jobs?.map((j) => (
                    <tr key={j.id}>
                      <td>
                        <Link to={`/jobs/${j.id}`} style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                          {j.title}
                        </Link>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{j.category}</div>
                      </td>
                      <td>{j.company_name}</td>
                      <td>
                        {j.status === 'active' ? (
                          <span className="badge badge-success">Active</span>
                        ) : (
                          <span className="badge badge-neutral">Closed</span>
                        )}
                      </td>
                      <td>
                        {j.is_approved ? (
                          <span className="badge badge-primary">Approved</span>
                        ) : (
                          <span className="badge badge-warning">Rejected</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
