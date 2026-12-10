import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../services/api';
import {
  Briefcase,
  Search,
  CheckCircle2,
  XCircle,
  Sparkles,
  Trash2,
  ExternalLink,
  AlertCircle
} from 'lucide-react';

const JobManagement = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [approval, setApproval] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await adminService.getAllJobs({ search, status, approval });
      if (res.data.success) {
        setJobs(res.data.jobs || []);
      }
    } catch (err) {
      console.error('Failed to load jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [status, approval]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleToggleApproval = async (jobId, currentApproval) => {
    try {
      setActionLoadingId(jobId);
      const res = await adminService.updateJobApproval(jobId, !currentApproval);
      if (res.data.success) {
        setJobs(prev => prev.map(j => j.id === jobId ? { ...j, is_approved: !currentApproval } : j));
        setMessage({ type: 'success', text: `Job listing ${!currentApproval ? 'approved' : 'rejected'}` });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to update approval status' });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleToggleFeatured = async (jobId, currentFeatured) => {
    try {
      setActionLoadingId(jobId);
      const res = await adminService.toggleJobFeatured(jobId, !currentFeatured);
      if (res.data.success) {
        setJobs(prev => prev.map(j => j.id === jobId ? { ...j, is_featured: !currentFeatured } : j));
        setMessage({ type: 'success', text: `Featured status updated` });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to update featured flag' });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteJob = async (jobId, title) => {
    if (!window.confirm(`Are you sure you want to permanently delete job posting "${title}"?`)) {
      return;
    }

    try {
      setActionLoadingId(jobId);
      const res = await adminService.deleteJob(jobId);
      if (res.data.success) {
        setJobs(prev => prev.filter(j => j.id !== jobId));
        setMessage({ type: 'success', text: `Job "${title}" deleted permanently` });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to delete job listing' });
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="container">
        
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2.25rem', marginBottom: '8px' }}>Job Moderation & Management</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Review, approve, feature, or remove job listings submitted across the platform.
          </p>
        </div>

        {message.text && (
          <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-danger'}`}>
            {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span>{message.text}</span>
          </div>
        )}

        {/* Filters */}
        <div className="card" style={{ padding: '20px', marginBottom: '32px' }}>
          <form onSubmit={handleSearchSubmit} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr auto', gap: '16px', alignItems: 'center' }}>
            
            <div className="input-icon-wrapper">
              <Search className="input-icon" size={18} />
              <input
                type="text"
                className="form-control"
                placeholder="Search job title, company, or category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All Listing Statuses</option>
              <option value="active">Active Only</option>
              <option value="closed">Closed Only</option>
            </select>

            <select
              className="form-control"
              value={approval}
              onChange={(e) => setApproval(e.target.value)}
            >
              <option value="">All Moderation States</option>
              <option value="approved">Approved & Live</option>
              <option value="pending">Pending Moderation / Rejected</option>
            </select>

            <button type="submit" className="btn btn-primary">
              Filter Postings
            </button>
          </form>
        </div>

        {/* Jobs Table */}
        {loading ? (
          <div className="page-loading-wrapper">
            <div className="spinner spinner-primary" />
            <p>Loading platform job directory...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '64px 24px' }}>
            <Briefcase size={48} color="var(--text-light)" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>No Listings Found</h3>
            <p style={{ color: 'var(--text-muted)' }}>Try modifying your filter options or search terms.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Job Title & Organization</th>
                  <th>Category & Type</th>
                  <th>Status</th>
                  <th>Moderation</th>
                  <th>Featured</th>
                  <th>Applicants</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((j) => (
                  <tr key={j.id}>
                    <td>
                      <Link to={`/jobs/${j.id}`} style={{ fontWeight: 700, color: 'var(--text-main)', display: 'block' }}>
                        {j.title}
                      </Link>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {j.company_name} ({j.employer_email})
                      </span>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.88rem' }}>{j.category}</div>
                      <span className="badge badge-neutral" style={{ fontSize: '0.7rem' }}>{j.job_type}</span>
                    </td>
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
                    <td>
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(j.id, j.is_featured)}
                        disabled={actionLoadingId === j.id}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          color: j.is_featured ? '#d97706' : 'var(--text-light)',
                          fontWeight: 600,
                          fontSize: '0.82rem'
                        }}
                      >
                        <Sparkles size={14} fill={j.is_featured ? '#f59e0b' : 'none'} />
                        {j.is_featured ? 'Featured' : 'Standard'}
                      </button>
                    </td>
                    <td>
                      <strong>{j.applicant_count || 0}</strong>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <Link to={`/jobs/${j.id}`} className="btn btn-secondary btn-sm" title="Preview Job">
                          <ExternalLink size={14} />
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleToggleApproval(j.id, j.is_approved)}
                          disabled={actionLoadingId === j.id}
                          className={`btn btn-sm ${j.is_approved ? 'btn-secondary' : 'btn-primary'}`}
                          title={j.is_approved ? 'Reject Listing' : 'Approve Listing'}
                        >
                          {j.is_approved ? 'Reject' : 'Approve'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteJob(j.id, j.title)}
                          disabled={actionLoadingId === j.id}
                          className="btn btn-danger-outline btn-sm"
                          title="Delete Listing"
                        >
                          <Trash2 size={14} />
                        </button>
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

export default JobManagement;
