import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { employerService } from '../services/api';
import {
  Briefcase,
  DollarSign,
  MapPin,
  Calendar,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  Sparkles
} from 'lucide-react';

const PostJob = () => {
  const [searchParams] = useSearchParams();
  const editJobId = searchParams.get('id');
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Form fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Software Engineering');
  const [jobType, setJobType] = useState('Full-time');
  const [experienceLevel, setExperienceLevel] = useState('Mid');
  const [location, setLocation] = useState('');
  const [isRemote, setIsRemote] = useState(false);
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [salaryCurrency, setSalaryCurrency] = useState('USD');
  const [applicationDeadline, setApplicationDeadline] = useState('');
  const [status, setStatus] = useState('active');

  const [description, setDescription] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [requirements, setRequirements] = useState('');
  const [benefits, setBenefits] = useState('');

  // If in edit mode, fetch existing job
  useEffect(() => {
    if (editJobId) {
      setLoading(true);
      employerService.getJob(editJobId)
        .then((res) => {
          if (res.data.success) {
            const j = res.data.job;
            setTitle(j.title || '');
            setCategory(j.category || 'Software Engineering');
            setJobType(j.job_type || 'Full-time');
            setExperienceLevel(j.experience_level || 'Mid');
            setLocation(j.location || '');
            setIsRemote(Boolean(j.is_remote));
            setSalaryMin(j.salary_min ? String(j.salary_min) : '');
            setSalaryMax(j.salary_max ? String(j.salary_max) : '');
            setSalaryCurrency(j.salary_currency || 'USD');
            setApplicationDeadline(j.application_deadline ? j.application_deadline.split('T')[0] : '');
            setStatus(j.status || 'active');
            setDescription(j.description || '');
            setResponsibilities(j.responsibilities || '');
            setRequirements(j.requirements || '');
            setBenefits(j.benefits || '');
          }
        })
        .catch((err) => {
          setError('Failed to load job details for editing');
        })
        .finally(() => setLoading(false));
    }
  }, [editJobId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !category || !location.trim() || !description.trim()) {
      setError('Please fill in all required fields (Title, Category, Location, and Description).');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        title,
        category,
        job_type: jobType,
        experience_level: experienceLevel,
        location,
        is_remote: isRemote,
        salary_min: salaryMin ? parseFloat(salaryMin) : null,
        salary_max: salaryMax ? parseFloat(salaryMax) : null,
        salary_currency: salaryCurrency,
        application_deadline: applicationDeadline || null,
        status,
        description,
        responsibilities,
        requirements,
        benefits,
      };

      if (editJobId) {
        await employerService.updateJob(editJobId, payload);
      } else {
        await employerService.createJob(payload);
      }

      navigate('/employer/manage-jobs');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save job posting');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loading-wrapper">
        <div className="spinner spinner-primary" />
        <p>Loading job details...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="container-narrow">
        
        {/* Navigation */}
        <div style={{ marginBottom: '24px' }}>
          <Link to="/employer/manage-jobs" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600 }}>
            <ArrowLeft size={16} /> Back to Manage Jobs
          </Link>
        </div>

        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>
            {editJobId ? 'Edit Job Listing' : 'Post a New Job Opportunity'}
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Provide complete details to attract qualified candidates across our platform.
          </p>
        </div>

        {error && (
          <div className="alert alert-danger">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="card" style={{ padding: '36px' }}>
          
          <h2 style={{ fontSize: '1.25rem', marginBottom: '20px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
            Basic Job Information
          </h2>

          <div className="form-group">
            <label className="form-label">Job Title *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Senior Full-Stack React & Python Engineer"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="Software Engineering">Software Engineering</option>
                <option value="Design & Creative">Design & Creative</option>
                <option value="DevOps & Cloud">DevOps & Cloud</option>
                <option value="Data Science & AI">Data Science & AI</option>
                <option value="Product Management">Product Management</option>
                <option value="Marketing & Sales">Marketing & Sales</option>
                <option value="Finance & Accounting">Finance & Accounting</option>
                <option value="Human Resources">Human Resources</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Employment Type *</label>
              <select
                className="form-control"
                value={jobType}
                onChange={(e) => setJobType(e.target.value)}
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Remote">Remote</option>
                <option value="Internship">Internship</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Experience Level *</label>
              <select
                className="form-control"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
              >
                <option value="Entry">Entry Level</option>
                <option value="Mid">Mid Level</option>
                <option value="Senior">Senior Level</option>
                <option value="Lead">Lead</option>
                <option value="Executive">Executive</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Listing Status</label>
              <select
                className="form-control"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="active">Active (Open for applications)</option>
                <option value="closed">Closed</option>
                <option value="draft">Draft (Save without publishing)</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Location (City, State / Country) *</label>
              <div className="input-icon-wrapper">
                <MapPin className="input-icon" size={16} />
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. San Francisco, CA"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group" style={{ display: 'flex', alignItems: 'center', height: '100%', paddingTop: '28px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={isRemote}
                  onChange={(e) => setIsRemote(e.target.checked)}
                  style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
                />
                100% Remote Opportunity
              </label>
            </div>
          </div>

          <h2 style={{ fontSize: '1.25rem', marginTop: '28px', marginBottom: '20px', borderTop: '1px solid var(--border-subtle)', paddingTop: '24px' }}>
            Compensation & Deadlines
          </h2>

          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Minimum Salary ($ / yr)</label>
              <input
                type="number"
                className="form-control"
                placeholder="e.g. 110000"
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Maximum Salary ($ / yr)</label>
              <input
                type="number"
                className="form-control"
                placeholder="e.g. 150000"
                value={salaryMax}
                onChange={(e) => setSalaryMax(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Application Deadline</label>
              <input
                type="date"
                className="form-control"
                value={applicationDeadline}
                onChange={(e) => setApplicationDeadline(e.target.value)}
              />
            </div>
          </div>

          <h2 style={{ fontSize: '1.25rem', marginTop: '28px', marginBottom: '20px', borderTop: '1px solid var(--border-subtle)', paddingTop: '24px' }}>
            Job Description & Candidate Requirements
          </h2>

          <div className="form-group">
            <label className="form-label">About the Role / Description *</label>
            <textarea
              className="form-control"
              rows={5}
              placeholder="Provide a comprehensive summary of the role, department, and team mission..."
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Key Responsibilities (One per line or bulleted)</label>
            <textarea
              className="form-control"
              rows={4}
              placeholder="• Architect and ship scalable full-stack features&#10;• Collaborate across product and design..."
              value={responsibilities}
              onChange={(e) => setResponsibilities(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Requirements & Qualifications</label>
            <textarea
              className="form-control"
              rows={4}
              placeholder="• 4+ years of production experience in React and Python&#10;• Deep knowledge of SQL databases..."
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Benefits & Perks</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="• Health, dental, vision insurance&#10;• 401(k) matching up to 5%&#10;• Flexible PTO..."
              value={benefits}
              onChange={(e) => setBenefits(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '32px' }}>
            <Link to="/employer/manage-jobs" className="btn btn-secondary">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              {submitting ? 'Saving Job...' : editJobId ? 'Update Job Listing' : 'Publish Job Listing'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

export default PostJob;
