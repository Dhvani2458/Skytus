import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { employerService, UPLOADS_BASE_URL } from '../services/api';
import {
  Users,
  Briefcase,
  Mail,
  Phone,
  FileText,
  Download,
  Eye,
  CheckCircle2,
  XCircle,
  AlertCircle,
  X,
  ExternalLink,
  MessageSquare
} from 'lucide-react';

const ViewApplicants = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialJobId = searchParams.get('job_id') || '';
  const initialStatus = searchParams.get('status') || '';

  const [jobId, setJobId] = useState(initialJobId);
  const [status, setStatus] = useState(initialStatus);

  const [jobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  // Selected candidate modal state for full review
  const [activeApplicant, setActiveApplicant] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [notesInput, setNotesInput] = useState('');
  const [statusSuccessMessage, setStatusSuccessMessage] = useState('');

  // Fetch employer's jobs for the filter dropdown
  useEffect(() => {
    employerService.getJobs()
      .then(res => {
        if (res.data.success) setJobs(res.data.jobs || []);
      })
      .catch(err => console.error(err));
  }, []);

  // Fetch applicants
  const fetchApplicants = async () => {
    setLoading(true);
    try {
      const res = await employerService.getApplicants(jobId || null, status || null);
      if (res.data.success) {
        setApplicants(res.data.applicants || []);
      }
    } catch (err) {
      console.error('Failed to load applicants:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicants();
    const params = new URLSearchParams();
    if (jobId) params.set('job_id', jobId);
    if (status) params.set('status', status);
    setSearchParams(params, { replace: true });
  }, [jobId, status]);

  const handleStatusChange = async (appId, newStatus) => {
    try {
      setUpdatingId(appId);
      const res = await employerService.updateApplicationStatus(appId, newStatus, null);
      if (res.data.success) {
        setApplicants(prev => prev.map(a => a.application_id === appId ? { ...a, status: newStatus } : a));
        if (activeApplicant && activeApplicant.application_id === appId) {
          setActiveApplicant(prev => ({ ...prev, status: newStatus }));
        }
        setStatusSuccessMessage(`Application status updated to ${newStatus}`);
        setTimeout(() => setStatusSuccessMessage(''), 3000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update application status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveNotes = async () => {
    if (!activeApplicant) return;
    try {
      setUpdatingId(activeApplicant.application_id);
      const res = await employerService.updateApplicationStatus(
        activeApplicant.application_id,
        activeApplicant.status,
        notesInput
      );
      if (res.data.success) {
        setApplicants(prev => prev.map(a => a.application_id === activeApplicant.application_id ? { ...a, employer_notes: notesInput } : a));
        setActiveApplicant(prev => ({ ...prev, employer_notes: notesInput }));
        alert('Employer notes saved!');
      }
    } catch (err) {
      alert('Failed to save notes');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (st) => {
    switch (st) {
      case 'Shortlisted': return <span className="badge badge-success">Shortlisted</span>;
      case 'Interview': return <span className="badge badge-indigo">Interview</span>;
      case 'Accepted': return <span className="badge badge-primary">Accepted</span>;
      case 'Rejected': return <span className="badge badge-danger">Rejected</span>;
      default: return <span className="badge badge-warning">Pending Review</span>;
    }
  };

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="container">
        
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2.25rem', marginBottom: '8px' }}>Candidate Applications</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Review candidate resumes, assess qualifications, and advance talent through your recruitment pipeline.
          </p>
        </div>

        {statusSuccessMessage && (
          <div className="alert alert-success">
            <CheckCircle2 size={18} /> {statusSuccessMessage}
          </div>
        )}

        {/* Filter Bar */}
        <div className="card" style={{ padding: '20px', marginBottom: '32px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr auto', gap: '16px', alignItems: 'center' }}>
            
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Filter by Job Posting</label>
              <select
                className="form-control"
                value={jobId}
                onChange={(e) => setJobId(e.target.value)}
              >
                <option value="">All Job Postings ({jobs.length})</option>
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>{j.title}</option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Filter by Status</label>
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
              </select>
            </div>

            <div style={{ paddingTop: '28px' }}>
              <button
                type="button"
                onClick={() => { setJobId(''); setStatus(''); }}
                className="btn btn-secondary"
              >
                Clear Filters
              </button>
            </div>

          </div>
        </div>

        {/* Applicants Table */}
        {loading ? (
          <div className="page-loading-wrapper">
            <div className="spinner spinner-primary" />
            <p>Loading candidate submissions...</p>
          </div>
        ) : applicants.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '64px 24px' }}>
            <Users size={48} color="var(--text-light)" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>No Applicants Found</h3>
            <p style={{ color: 'var(--text-muted)' }}>
              No candidates match your current filter selections.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Candidate Name</th>
                  <th>Position Applied</th>
                  <th>Experience & Location</th>
                  <th>Status Pipeline</th>
                  <th>Applied On</th>
                  <th>Review & Action</th>
                </tr>
              </thead>
              <tbody>
                {applicants.map((app) => (
                  <tr key={app.application_id}>
                    <td>
                      <strong style={{ color: 'var(--text-main)', fontSize: '0.98rem' }}>
                        {app.first_name} {app.last_name}
                      </strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {app.headline || app.applicant_email}
                      </div>
                    </td>
                    <td>
                      <Link to={`/jobs/${app.job_id}`} style={{ fontWeight: 600, color: 'var(--primary)' }}>
                        {app.job_title}
                      </Link>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.88rem' }}>
                        {app.experience_years ? `${app.experience_years} years` : 'Entry'}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>
                        {app.applicant_location || 'Remote'}
                      </div>
                    </td>
                    <td>
                      <select
                        className="form-control"
                        style={{ width: 'auto', padding: '6px 10px', fontSize: '0.85rem', fontWeight: 600 }}
                        value={app.status}
                        disabled={updatingId === app.application_id}
                        onChange={(e) => handleStatusChange(app.application_id, e.target.value)}
                      >
                        <option value="Pending">Pending Review</option>
                        <option value="Shortlisted">Shortlisted</option>
                        <option value="Interview">Interview</option>
                        <option value="Accepted">Accepted</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </td>
                    <td>{new Date(app.applied_at).toLocaleDateString()}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveApplicant(app);
                          setNotesInput(app.employer_notes || '');
                        }}
                        className="btn btn-secondary btn-sm"
                      >
                        <Eye size={14} /> Full Profile
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* Comprehensive Candidate Review Modal */}
      {activeApplicant && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ maxWidth: '680px' }}>
            
            <div className="modal-header">
              <div>
                <h3 style={{ fontSize: '1.35rem' }}>
                  {activeApplicant.first_name} {activeApplicant.last_name}
                </h3>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Applied for <strong>{activeApplicant.job_title}</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveApplicant(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Status and Action banner inside modal */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 18px',
                backgroundColor: 'var(--bg-muted)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-subtle)'
              }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Update Application Stage:</span>
                <select
                  className="form-control"
                  style={{ width: 'auto', padding: '6px 12px', fontWeight: 700 }}
                  value={activeApplicant.status}
                  disabled={updatingId === activeApplicant.application_id}
                  onChange={(e) => handleStatusChange(activeApplicant.application_id, e.target.value)}
                >
                  <option value="Pending">Pending Review</option>
                  <option value="Shortlisted">Shortlisted</option>
                  <option value="Interview">Interview Scheduled</option>
                  <option value="Accepted">Accepted / Offer Extended</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              {/* Contact & Location details */}
              <div className="grid-2" style={{ fontSize: '0.9rem' }}>
                <div>
                  <span style={{ color: 'var(--text-light)', display: 'block', fontSize: '0.8rem' }}>Email Address</span>
                  <strong style={{ color: 'var(--text-main)' }}>{activeApplicant.applicant_email}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-light)', display: 'block', fontSize: '0.8rem' }}>Phone Number</span>
                  <strong style={{ color: 'var(--text-main)' }}>{activeApplicant.applicant_phone || 'Not provided'}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-light)', display: 'block', fontSize: '0.8rem' }}>Experience</span>
                  <strong style={{ color: 'var(--text-main)' }}>{activeApplicant.experience_years || 0} years</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-light)', display: 'block', fontSize: '0.8rem' }}>Location</span>
                  <strong style={{ color: 'var(--text-main)' }}>{activeApplicant.applicant_location || 'Not provided'}</strong>
                </div>
              </div>

              {/* Bio / Summary */}
              {activeApplicant.bio && (
                <div>
                  <h4 style={{ fontSize: '0.95rem', marginBottom: '6px' }}>Candidate Summary</h4>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-body)', lineHeight: 1.6 }}>
                    {activeApplicant.bio}
                  </p>
                </div>
              )}

              {/* Skills Tags */}
              {activeApplicant.applicant_skills && (
                <div>
                  <h4 style={{ fontSize: '0.95rem', marginBottom: '8px' }}>Competencies & Skills</h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {activeApplicant.applicant_skills.split(',').map((s, i) => (
                      <span key={i} className="badge badge-primary">{s.trim()}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Cover Letter */}
              {activeApplicant.cover_letter && (
                <div>
                  <h4 style={{ fontSize: '0.95rem', marginBottom: '6px' }}>Cover Letter / Note</h4>
                  <div style={{
                    padding: '14px',
                    backgroundColor: 'var(--bg-muted)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.88rem',
                    lineHeight: 1.6,
                    whiteSpace: 'pre-line'
                  }}>
                    {activeApplicant.cover_letter}
                  </div>
                </div>
              )}

              {/* Resume download/view button */}
              {(activeApplicant.application_resume || activeApplicant.profile_resume) && (
                <div style={{
                  padding: '16px',
                  border: '1px solid var(--primary-border)',
                  backgroundColor: 'var(--primary-light)',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <FileText size={22} color="var(--primary)" />
                    <div>
                      <strong style={{ fontSize: '0.92rem', color: 'var(--primary-dark)', display: 'block' }}>
                        Candidate Resume Attached
                      </strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        PDF / Document format
                      </span>
                    </div>
                  </div>
                  <a
                    href={`${UPLOADS_BASE_URL}/${activeApplicant.application_resume || activeApplicant.profile_resume}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    <Download size={14} /> Open Resume
                  </a>
                </div>
              )}

              {/* Private Employer Notes */}
              <div>
                <h4 style={{ fontSize: '0.95rem', marginBottom: '6px' }}>Private Hiring Notes</h4>
                <textarea
                  className="form-control"
                  rows={3}
                  placeholder="Add private evaluation notes, interview impressions, or salary expectations..."
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  className="btn btn-secondary btn-sm"
                  style={{ marginTop: '8px' }}
                  disabled={updatingId === activeApplicant.application_id}
                >
                  Save Internal Notes
                </button>
              </div>

            </div>

            <div className="modal-footer">
              <button
                type="button"
                onClick={() => setActiveApplicant(null)}
                className="btn btn-secondary"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default ViewApplicants;
