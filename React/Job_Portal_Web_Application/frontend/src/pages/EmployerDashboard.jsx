import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { employerService } from '../services/api';
import {
  Briefcase,
  Users,
  CheckCircle,
  PlusCircle,
  Clock,
  ArrowRight,
  TrendingUp,
  Building2,
  FileText
} from 'lucide-react';

const EmployerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await employerService.getDashboardStats();
        if (res.data.success) {
          setStats(res.data.stats);
        }
      } catch (err) {
        console.error('Failed to load employer dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Shortlisted': return <span className="badge badge-success">Shortlisted</span>;
      case 'Interview': return <span className="badge badge-indigo">Interview</span>;
      case 'Accepted': return <span className="badge badge-primary">Accepted</span>;
      case 'Rejected': return <span className="badge badge-danger">Rejected</span>;
      default: return <span className="badge badge-warning">Pending Review</span>;
    }
  };

  if (loading) {
    return (
      <div className="page-loading-wrapper">
        <div className="spinner spinner-primary" />
        <p>Loading recruitment dashboard...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="container">
        
        {/* Employer Welcome Header */}
        <div className="card" style={{
          padding: '32px',
          marginBottom: '32px',
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
          color: '#ffffff',
          borderRadius: 'var(--radius-lg)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: 'rgba(255,255,255,0.1)', padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', fontWeight: 600, marginBottom: '12px', color: '#93c5fd' }}>
                <Building2 size={14} /> Employer Recruitment Center
              </div>
              <h1 style={{ color: '#ffffff', fontSize: '2rem', marginBottom: '8px' }}>
                {user?.profile?.company_name || 'Hiring Dashboard'}
              </h1>
              <p style={{ color: '#94a3b8', fontSize: '1rem', maxWidth: '600px' }}>
                Manage high-performing job listings, screen qualified talent, and schedule interviews.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <Link to="/employer/post-job" className="btn btn-primary btn-lg">
                <PlusCircle size={18} /> Post a New Job
              </Link>
              <Link to="/employer/manage-jobs" className="btn btn-secondary btn-lg">
                <FileText size={18} /> Manage Listings
              </Link>
            </div>
          </div>
        </div>

        {/* 4 Recruitment Stats */}
        <div className="grid-4" style={{ marginBottom: '36px' }}>
          
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '24px' }}>
            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: '12px',
              backgroundColor: 'var(--primary-light)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Briefcase size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Jobs</span>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>
                {stats?.total_jobs || 0}
              </div>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '24px' }}>
            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: '12px',
              backgroundColor: 'var(--success-bg)',
              color: 'var(--success)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <CheckCircle size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Active Listings</span>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>
                {stats?.active_jobs || 0}
              </div>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '24px' }}>
            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: '12px',
              backgroundColor: 'var(--indigo-light)',
              color: 'var(--indigo)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Users size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Candidates</span>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>
                {stats?.total_applicants || 0}
              </div>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '24px' }}>
            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: '12px',
              backgroundColor: 'var(--violet-light)',
              color: 'var(--violet)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Clock size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Shortlisted</span>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>
                {stats?.shortlisted || 0}
              </div>
            </div>
          </div>

        </div>

        {/* Recent Applicants Section */}
        <div className="card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h2 style={{ fontSize: '1.35rem' }}>Recent Candidate Submissions</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>Latest applicants awaiting review or interview setup</p>
            </div>
            <Link to="/employer/applicants" className="btn btn-secondary btn-sm">
              Review All Applicants <ArrowRight size={14} />
            </Link>
          </div>

          {stats?.recent_applicants?.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
              <p style={{ marginBottom: '16px' }}>No candidates have applied to your postings yet.</p>
              <Link to="/employer/post-job" className="btn btn-primary btn-sm">
                Post Another Job Opening
              </Link>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Candidate</th>
                    <th>Position</th>
                    <th>Applied Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.recent_applicants?.map((app) => (
                    <tr key={app.id}>
                      <td>
                        <strong style={{ color: 'var(--text-main)' }}>{app.first_name} {app.last_name}</strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{app.email}</div>
                      </td>
                      <td>{app.job_title}</td>
                      <td>{new Date(app.applied_at).toLocaleDateString()}</td>
                      <td>{getStatusBadge(app.status)}</td>
                      <td>
                        <Link to={`/employer/applicants?job_id=${app.job_id}`} className="btn btn-secondary btn-sm">
                          Review Profile
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default EmployerDashboard;
