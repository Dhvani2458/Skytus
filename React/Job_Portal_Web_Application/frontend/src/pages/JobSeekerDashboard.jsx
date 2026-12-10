import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { seekerService } from '../services/api';
import {
  FileText,
  Bookmark,
  CheckCircle,
  Clock,
  ArrowRight,
  Search,
  User,
  Sparkles,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

const JobSeekerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await seekerService.getDashboardStats();
        if (res.data.success) {
          setStats(res.data.stats);
        }
      } catch (err) {
        console.error('Failed to load seeker dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Shortlisted': return <span className="badge badge-success">Shortlisted</span>;
      case 'Interview': return <span className="badge badge-indigo">Interview Scheduled</span>;
      case 'Accepted': return <span className="badge badge-primary">Accepted</span>;
      case 'Rejected': return <span className="badge badge-danger">Not Selected</span>;
      case 'Withdrawn': return <span className="badge badge-neutral">Withdrawn</span>;
      default: return <span className="badge badge-warning">Pending Review</span>;
    }
  };

  if (loading) {
    return (
      <div className="page-loading-wrapper">
        <div className="spinner spinner-primary" />
        <p>Loading candidate dashboard...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="container">
        
        {/* Welcome Banner */}
        <div className="card" style={{
          padding: '32px',
          marginBottom: '32px',
          background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)',
          color: '#ffffff',
          borderRadius: 'var(--radius-lg)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: 'rgba(255,255,255,0.15)', padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', fontWeight: 600, marginBottom: '12px' }}>
                <Sparkles size={14} /> Job Seeker Portal
              </div>
              <h1 style={{ color: '#ffffff', fontSize: '2rem', marginBottom: '8px' }}>
                Welcome back, {user?.first_name}!
              </h1>
              <p style={{ color: '#e0e7ff', fontSize: '1rem', maxWidth: '600px' }}>
                Track your active applications, review interview invitations, and explore curated roles matching your expertise.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <Link to="/jobs" className="btn btn-lg" style={{ backgroundColor: '#ffffff', color: 'var(--primary-dark)', fontWeight: 700 }}>
                <Search size={18} /> Browse Jobs
              </Link>
              <Link to="/job-seeker/profile" className="btn btn-outline btn-lg" style={{ color: '#ffffff', borderColor: '#ffffff' }}>
                <User size={18} /> My Profile
              </Link>
            </div>
          </div>
        </div>

        {/* 4 Metric Cards */}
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
              <FileText size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Applied</span>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>
                {stats?.total_applications || 0}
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
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Shortlisted</span>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>
                {stats?.shortlisted || 0}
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
              <Clock size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Interviews</span>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>
                {stats?.interviews || 0}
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
              <Bookmark size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Saved Jobs</span>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>
                {stats?.saved_jobs || 0}
              </div>
            </div>
          </div>

        </div>

        {/* Recent Applications Section */}
        <div className="card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h2 style={{ fontSize: '1.35rem' }}>Recent Applications</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>Status of your latest job submissions</p>
            </div>
            <Link to="/job-seeker/applications" className="btn btn-secondary btn-sm">
              View All Applications <ArrowRight size={14} />
            </Link>
          </div>

          {stats?.recent_applications?.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
              <p style={{ marginBottom: '16px' }}>You haven't submitted any job applications yet.</p>
              <Link to="/jobs" className="btn btn-primary btn-sm">
                Explore Available Roles
              </Link>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Job Title</th>
                    <th>Company</th>
                    <th>Applied Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.recent_applications?.map((app) => (
                    <tr key={app.id}>
                      <td>
                        <strong style={{ color: 'var(--text-main)' }}>{app.title}</strong>
                      </td>
                      <td>{app.company_name}</td>
                      <td>{new Date(app.applied_at).toLocaleDateString()}</td>
                      <td>{getStatusBadge(app.status)}</td>
                      <td>
                        <Link to={`/jobs/${app.job_id}`} className="btn btn-secondary btn-sm">
                          View Job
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

export default JobSeekerDashboard;
