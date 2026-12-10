import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { employerService } from '../services/api';
import {
  Briefcase,
  PlusCircle,
  Edit,
  Trash2,
  Users,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';

const ManageJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await employerService.getJobs();
      if (res.data.success) {
        setJobs(res.data.jobs || []);
      }
    } catch (err) {
      console.error('Failed to load employer jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleToggleStatus = async (jobId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'active' ? 'closed' : 'active';
      const res = await employerService.toggleJobStatus(jobId, newStatus);
      if (res.data.success) {
        setJobs(prev => prev.map(j => j.id === jobId ? { ...j, status: newStatus } : j));
        setMessage({ type: 'success', text: `Job listing status changed to ${newStatus}` });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to update job status' });
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job posting? All received applications will be permanently removed.')) {
      return;
    }

    try {
      setDeletingId(jobId);
      const res = await employerService.deleteJob(jobId);
      if (res.data.success) {
        setJobs(prev => prev.filter(j => j.id !== jobId));
        setMessage({ type: 'success', text: 'Job listing deleted successfully' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to delete job' });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="container">
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '2.25rem', marginBottom: '8px' }}>Manage Job Listings</h1>
            <p style={{ color: 'var(--text-muted)' }}>
              Edit positions, review applicants, and toggle open/closed hiring statuses.
            </p>
          </div>
          <Link to="/employer/post-job" className="btn btn-primary btn-lg">
            <PlusCircle size={18} /> Post a New Job
          </Link>
        </div>

        {message.text && (
          <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-danger'}`}>
            {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
            <span>{message.text}</span>
          </div>
        )}

        {loading ? (
          <div className="page-loading-wrapper">
            <div className="spinner spinner-primary" />
            <p>Loading your job listings...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '64px 24px' }}>
            <Briefcase size={48} color="var(--text-light)" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>No Job Listings Created</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
              Create your first job listing to start receiving qualified candidate applications.
            </p>
            <Link to="/employer/post-job" className="btn btn-primary">
              <PlusCircle size={16} /> Post Your First Job
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Job Title & Category</th>
                  <th>Employment Type</th>
                  <th>Status</th>
                  <th>Applicants</th>
                  <th>Posted Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td>
                      <Link to={`/jobs/${job.id}`} style={{ fontWeight: 700, color: 'var(--text-main)', display: 'block', fontSize: '0.98rem' }}>
                        {job.title}
                      </Link>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {job.category} • {job.location}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-primary">{job.job_type}</span>
                    </td>
                    <td>
                      {job.status === 'active' ? (
                        <span className="badge badge-success">Active</span>
                      ) : (
                        <span className="badge badge-neutral">Closed</span>
                      )}
                    </td>
                    <td>
                      <Link
                        to={`/employer/applicants?job_id=${job.id}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          color: 'var(--primary)',
                          fontWeight: 700
                        }}
                      >
                        <Users size={16} />
                        <span>{job.applicant_count || 0} candidates</span>
                        {job.pending_count > 0 && (
                          <span className="badge badge-warning" style={{ fontSize: '0.7rem' }}>
                            {job.pending_count} new
                          </span>
                        )}
                      </Link>
                    </td>
                    <td>{new Date(job.created_at).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <Link
                          to={`/employer/applicants?job_id=${job.id}`}
                          className="btn btn-secondary btn-sm"
                          title="View Candidates"
                        >
                          <Users size={14} /> Applicants
                        </Link>

                        <Link
                          to={`/employer/post-job?id=${job.id}`}
                          className="btn btn-secondary btn-sm"
                          title="Edit Job"
                        >
                          <Edit size={14} />
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleToggleStatus(job.id, job.status)}
                          className={`btn btn-sm ${job.status === 'active' ? 'btn-secondary' : 'btn-outline'}`}
                          title={job.status === 'active' ? 'Close Job' : 'Re-open Job'}
                        >
                          {job.status === 'active' ? 'Close' : 'Re-open'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteJob(job.id)}
                          disabled={deletingId === job.id}
                          className="btn btn-danger-outline btn-sm"
                          title="Delete Job"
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

export default ManageJobs;
