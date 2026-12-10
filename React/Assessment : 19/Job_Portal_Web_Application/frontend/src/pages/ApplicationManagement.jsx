import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService, UPLOADS_BASE_URL } from '../services/api';
import {
  FileText,
  Search,
  Filter,
  Download,
  Building2,
  User,
  ExternalLink,
  Eye,
  X
} from 'lucide-react';

const ApplicationManagement = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await adminService.getAllApplications({ search, status });
      if (res.data.success) {
        setApplications(res.data.applications || []);
      }
    } catch (err) {
      console.error('Failed to load platform applications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [status]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchApplications();
  };

  const getStatusBadge = (st) => {
    switch (st) {
      case 'Shortlisted': return <span className="badge badge-success">Shortlisted</span>;
      case 'Interview': return <span className="badge badge-indigo">Interview</span>;
      case 'Accepted': return <span className="badge badge-primary">Accepted</span>;
      case 'Rejected': return <span className="badge badge-danger">Rejected</span>;
      case 'Withdrawn': return <span className="badge badge-neutral">Withdrawn</span>;
      default: return <span className="badge badge-warning">Pending Review</span>;
    }
  };

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="container">
        
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2.25rem', marginBottom: '8px' }}>Platform Applications Oversight</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            System-wide audit log of all candidate submissions, employer matches, and hiring pipelines.
          </p>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="card" style={{ padding: '20px', marginBottom: '32px' }}>
          <form onSubmit={handleSearchSubmit} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: '16px', alignItems: 'center' }}>
            <div className="input-icon-wrapper">
              <Search className="input-icon" size={18} />
              <input
                type="text"
                className="form-control"
                placeholder="Search candidate name, email, job title, company..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All Application Statuses</option>
              <option value="Pending">Pending Review</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Interview">Interview</option>
              <option value="Accepted">Accepted</option>
              <option value="Rejected">Rejected</option>
              <option value="Withdrawn">Withdrawn</option>
            </select>

            <button type="submit" className="btn btn-primary">
              Filter Records
            </button>
          </form>
        </div>

        {/* Applications Table */}
        {loading ? (
          <div className="page-loading-wrapper">
            <div className="spinner spinner-primary" />
            <p>Loading application audit records...</p>
          </div>
        ) : applications.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '64px 24px' }}>
            <FileText size={48} color="var(--text-light)" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>No Applications Found</h3>
            <p style={{ color: 'var(--text-muted)' }}>Try broadening your search or status query.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Position</th>
                  <th>Hiring Company</th>
                  <th>Current Status</th>
                  <th>Applied On</th>
                  <th>Resume & Note</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app.application_id}>
                    <td>
                      <strong style={{ color: 'var(--text-main)' }}>
                        {app.applicant_first_name} {app.applicant_last_name}
                      </strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{app.applicant_email}</div>
                    </td>
                    <td>
                      <Link to={`/jobs/${app.job_id}`} style={{ fontWeight: 600, color: 'var(--primary)' }}>
                        {app.job_title}
                      </Link>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>{app.category}</div>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--text-main)', fontSize: '0.9rem' }}>{app.company_name}</strong>
                    </td>
                    <td>{getStatusBadge(app.status)}</td>
                    <td>{new Date(app.applied_at).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        {app.resume_url && (
                          <a
                            href={`${UPLOADS_BASE_URL}/${app.resume_url}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary btn-sm"
                            title="Download/View Resume"
                          >
                            <Download size={14} /> Resume
                          </a>
                        )}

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
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* Note modal */}
      {selectedApp && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <h3 style={{ fontSize: '1.2rem' }}>Candidate Cover Letter</h3>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {selectedApp.applicant_first_name} {selectedApp.applicant_last_name} → {selectedApp.job_title}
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

export default ApplicationManagement;
