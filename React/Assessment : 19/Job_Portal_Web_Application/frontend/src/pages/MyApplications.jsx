import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { seekerService } from '../services/api';
import {
  FileText,
  Building2,
  MapPin,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  XCircle,
  Eye,
  X
} from 'lucide-react';

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedApp, setSelectedApp] = useState(null); // For viewing cover letter modal
  const [withdrawingId, setWithdrawingId] = useState(null);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await seekerService.getApplications();
      if (res.data.success) {
        setApplications(res.data.applications || []);
      }
    } catch (err) {
      console.error('Failed to load applications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleWithdraw = async (appId) => {
    if (!window.confirm('Are you sure you want to withdraw your application? This action cannot be undone.')) {
      return;
    }

    try {
      setWithdrawingId(appId);
      const res = await seekerService.withdrawApplication(appId);
      if (res.data.success) {
        setApplications(prev =>
          prev.map(a => a.application_id === appId ? { ...a, status: 'Withdrawn' } : a)
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to withdraw application');
    } finally {
      setWithdrawingId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Shortlisted': return <span className="badge badge-success">Shortlisted</span>;
      case 'Interview': return <span className="badge badge-indigo">Interview</span>;
      case 'Accepted': return <span className="badge badge-primary">Accepted</span>;
      case 'Rejected': return <span className="badge badge-danger">Not Selected</span>;
      case 'Withdrawn': return <span className="badge badge-neutral">Withdrawn</span>;
      default: return <span className="badge badge-warning">Pending Review</span>;
    }
  };

  const filteredApps = statusFilter === 'ALL'
    ? applications
    : applications.filter(a => a.status.toLowerCase() === statusFilter.toLowerCase());

  const statuses = ['ALL', 'Pending', 'Shortlisted', 'Interview', 'Accepted', 'Rejected', 'Withdrawn'];

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="container">
        
        <div style={{ marginBottom: '28px' }}>
          <h1 style={{ fontSize: '2.25rem', marginBottom: '8px' }}>My Job Applications</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Monitor real-time employer reviews, interview updates, and application history.
          </p>
        </div>

        {/* Status Filter Tabs */}
        <div style={{
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          paddingBottom: '8px',
          marginBottom: '24px'
        }}>
          {statuses.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`btn btn-sm ${statusFilter === st ? 'btn-primary' : 'btn-secondary'}`}
              style={{ borderRadius: 'var(--radius-full)' }}
            >
              {st}
              {st === 'ALL' && ` (${applications.length})`}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="page-loading-wrapper">
            <div className="spinner spinner-primary" />
            <p>Loading application history...</p>
          </div>
        ) : filteredApps.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '64px 24px' }}>
            <FileText size={48} color="var(--text-light)" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>No Applications Found</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
              {statusFilter === 'ALL'
                ? "You haven't submitted any applications yet."
                : `No applications with status '${statusFilter}'.`}
            </p>
            <Link to="/jobs" className="btn btn-primary">Browse Open Roles</Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Job Position</th>
                  <th>Company</th>
                  <th>Location</th>
                  <th>Applied On</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApps.map((app) => (
                  <tr key={app.application_id}>
                    <td>
                      <Link to={`/jobs/${app.job_id}`} style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                        {app.job_title}
                      </Link>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>
                        {app.category} • {app.job_type}
                      </div>
                    </td>
                    <td>{app.company_name}</td>
                    <td>{app.job_location}</td>
                    <td>{new Date(app.applied_at).toLocaleDateString()}</td>
                    <td>{getStatusBadge(app.status)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        {app.cover_letter && (
                          <button
                            type="button"
                            onClick={() => setSelectedApp(app)}
                            className="btn btn-secondary btn-sm"
                            title="View Cover Letter"
                          >
                            <Eye size={14} /> Note
                          </button>
                        )}

                        <Link to={`/jobs/${app.job_id}`} className="btn btn-secondary btn-sm" title="View Job Details">
                          <ExternalLink size={14} />
                        </Link>

                        {app.status !== 'Withdrawn' && app.status !== 'Rejected' && (
                          <button
                            type="button"
                            onClick={() => handleWithdraw(app.application_id)}
                            disabled={withdrawingId === app.application_id}
                            className="btn btn-danger-outline btn-sm"
                            title="Withdraw Application"
                          >
                            <XCircle size={14} /> Withdraw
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

      {/* Cover Letter Modal */}
      {selectedApp && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <h3 style={{ fontSize: '1.2rem' }}>Submitted Application Note</h3>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {selectedApp.job_title} • {selectedApp.company_name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ whiteSpace: 'pre-line', lineHeight: 1.6, color: 'var(--text-body)', fontSize: '0.95rem' }}>
                {selectedApp.cover_letter}
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" onClick={() => setSelectedApp(null)} className="btn btn-secondary btn-sm">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyApplications;
