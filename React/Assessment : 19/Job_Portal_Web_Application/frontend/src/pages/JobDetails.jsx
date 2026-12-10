import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jobService, seekerService, UPLOADS_BASE_URL } from '../services/api';
import {
  MapPin,
  DollarSign,
  Bookmark,
  Building2,
  Calendar,
  Clock,
  CheckCircle2,
  Share2,
  Globe,
  Upload,
  FileText,
  AlertCircle,
  X,
  Sparkles,
  ArrowLeft
} from 'lucide-react';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, role } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState(null);

  // Apply Modal state
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [userProfileResume, setUserProfileResume] = useState(null);
  const [submittingApply, setSubmittingApply] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [applySuccess, setApplySuccess] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        const res = await jobService.getJobDetails(id);
        if (res.data.success) {
          const j = res.data.job;
          setJob(j);
          setIsSaved(j.is_saved || false);
          setHasApplied(j.has_applied || false);
          setApplicationStatus(j.application_status || null);
        }
      } catch (err) {
        console.error('Failed to load job details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  // Load seeker profile to get resume if logged in
  useEffect(() => {
    if (isAuthenticated && role === 'job_seeker') {
      seekerService.getProfile()
        .then(res => {
          if (res.data.success && res.data.profile) {
            setUserProfileResume(res.data.profile.resume_filename || null);
          }
        })
        .catch(() => {});
    }
  }, [isAuthenticated, role]);

  const handleBookmarkToggle = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (role !== 'job_seeker') {
      alert('Only job seekers can save jobs.');
      return;
    }

    try {
      if (isSaved) {
        await seekerService.unsaveJob(job.id);
        setIsSaved(false);
      } else {
        await seekerService.saveJob(job.id);
        setIsSaved(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenApplyModal = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/jobs/${id}` } } });
      return;
    }
    if (role !== 'job_seeker') {
      alert('Only job seekers can submit job applications.');
      return;
    }
    setApplyError('');
    setApplySuccess(false);
    setShowApplyModal(true);
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    setApplyError('');
    setSubmittingApply(true);

    try {
      let uploadedResumeUrl = null;
      // If user uploaded a new file in the modal, upload it first
      if (resumeFile) {
        const formData = new FormData();
        formData.append('resume', resumeFile);
        const uploadRes = await seekerService.uploadResume(formData);
        if (uploadRes.data.success) {
          uploadedResumeUrl = uploadRes.data.resume_url;
        }
      }

      // Submit application
      const applyRes = await seekerService.applyJob({
        job_id: job.id,
        cover_letter: coverLetter,
        resume_url: uploadedResumeUrl
      });

      if (applyRes.data.success) {
        setApplySuccess(true);
        setHasApplied(true);
        setApplicationStatus('Pending');
        setTimeout(() => {
          setShowApplyModal(false);
        }, 1800);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to submit application';
      setApplyError(msg);
    } finally {
      setSubmittingApply(false);
    }
  };

  const formatSalary = (min, max, currency) => {
    if (!min && !max) return 'Competitive market rate';
    const curr = currency === 'USD' ? '$' : currency + ' ';
    if (min && max) {
      return `${curr}${Number(min).toLocaleString()} - ${curr}${Number(max).toLocaleString()}`;
    }
    if (min) return `From ${curr}${Number(min).toLocaleString()}`;
    return `Up to ${curr}${Number(max).toLocaleString()}`;
  };

  if (loading) {
    return (
      <div className="page-loading-wrapper">
        <div className="spinner spinner-primary" />
        <p>Loading position details...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2>Job Listing Not Found</h2>
        <p style={{ color: 'var(--text-muted)', margin: '16px 0 24px' }}>
          This position may have been closed or removed by the employer.
        </p>
        <Link to="/jobs" className="btn btn-primary">Browse All Jobs</Link>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="container">
        
        {/* Breadcrumb Navigation */}
        <div style={{ marginBottom: '24px' }}>
          <Link to="/jobs" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600 }}>
            <ArrowLeft size={16} /> Back to all jobs
          </Link>
        </div>

        {/* Top Header Card */}
        <div className="card" style={{ padding: '32px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '24px' }}>
            
            {/* Left: Company & Title info */}
            <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
              {job.company_logo ? (
                <img
                  src={`${UPLOADS_BASE_URL}/${job.company_logo}`}
                  alt={job.company_name}
                  style={{
                    width: '72px',
                    height: '72px',
                    borderRadius: '16px',
                    objectFit: 'cover',
                    border: '1px solid var(--border-subtle)'
                  }}
                />
              ) : (
                <div style={{
                  width: '72px',
                  height: '72px',
                  borderRadius: '16px',
                  background: 'linear-gradient(135deg, #eff6ff 0%, #e0e7ff 100%)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '2rem',
                  border: '1px solid #bfdbfe'
                }}>
                  {job.company_name ? job.company_name.charAt(0) : 'C'}
                </div>
              )}

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                    {job.company_name}
                  </span>
                  {job.is_featured && (
                    <span className="badge badge-warning">
                      <Sparkles size={11} /> Featured
                    </span>
                  )}
                  {job.status === 'closed' && (
                    <span className="badge badge-danger">Position Closed</span>
                  )}
                </div>

                <h1 style={{ fontSize: '2rem', marginBottom: '14px', lineHeight: 1.25 }}>
                  {job.title}
                </h1>

                {/* Pills Row */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                  <span className="badge badge-primary">{job.job_type}</span>
                  <span className="badge badge-indigo">{job.category}</span>
                  <span className="badge badge-neutral">{job.experience_level} Experience</span>
                  {job.is_remote && <span className="badge badge-violet">Remote Eligible</span>}
                </div>
              </div>
            </div>

            {/* Right: Action Buttons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <button
                type="button"
                onClick={handleBookmarkToggle}
                className="btn btn-secondary"
                title={isSaved ? 'Remove from saved' : 'Save job'}
              >
                <Bookmark size={18} fill={isSaved ? 'var(--primary)' : 'none'} color={isSaved ? 'var(--primary)' : 'currentColor'} />
                {isSaved ? 'Saved' : 'Save'}
              </button>

              {hasApplied ? (
                <div style={{
                  backgroundColor: 'var(--success-bg)',
                  color: 'var(--success-text)',
                  border: '1px solid #a7f3d0',
                  padding: '10px 18px',
                  borderRadius: 'var(--radius-sm)',
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <CheckCircle2 size={18} /> Applied ({applicationStatus})
                </div>
              ) : job.status === 'closed' ? (
                <button type="button" disabled className="btn btn-secondary">
                  Applications Closed
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleOpenApplyModal}
                  className="btn btn-primary btn-lg"
                >
                  Apply for this Role
                </button>
              )}
            </div>
          </div>

          {/* Quick Metrics Bar inside Header Card */}
          <div style={{
            marginTop: '32px',
            paddingTop: '24px',
            borderTop: '1px solid var(--border-subtle)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '20px'
          }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', display: 'block', marginBottom: '4px' }}>
                Compensation
              </span>
              <strong style={{ fontSize: '1rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <DollarSign size={16} color="var(--success)" />
                {formatSalary(job.salary_min, job.salary_max, job.salary_currency)}
              </strong>
            </div>

            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', display: 'block', marginBottom: '4px' }}>
                Location
              </span>
              <strong style={{ fontSize: '1rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <MapPin size={16} color="var(--primary)" />
                {job.location}
              </strong>
            </div>

            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', display: 'block', marginBottom: '4px' }}>
                Application Deadline
              </span>
              <strong style={{ fontSize: '1rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={16} color="var(--text-muted)" />
                {job.application_deadline ? new Date(job.application_deadline).toLocaleDateString() : 'Rolling Admission'}
              </strong>
            </div>

            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', display: 'block', marginBottom: '4px' }}>
                Applicants
              </span>
              <strong style={{ fontSize: '1rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={16} color="var(--text-muted)" />
                {job.applicant_count || 0} applied
              </strong>
            </div>
          </div>
        </div>

        {/* Content Details Grid: Left Description + Right Company Sidebar */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '32px', alignItems: 'start' }}>
          
          {/* Main Description */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            
            {/* Overview / Description */}
            <div className="card">
              <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>About the Role</h3>
              <p style={{ whiteSpace: 'pre-line', lineHeight: 1.7, color: 'var(--text-body)', fontSize: '1rem' }}>
                {job.description}
              </p>
            </div>

            {/* Responsibilities */}
            {job.responsibilities && (
              <div className="card">
                <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Key Responsibilities</h3>
                <div style={{ whiteSpace: 'pre-line', lineHeight: 1.7, color: 'var(--text-body)', fontSize: '0.98rem' }}>
                  {job.responsibilities}
                </div>
              </div>
            )}

            {/* Requirements */}
            {job.requirements && (
              <div className="card">
                <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Candidate Qualifications</h3>
                <div style={{ whiteSpace: 'pre-line', lineHeight: 1.7, color: 'var(--text-body)', fontSize: '0.98rem' }}>
                  {job.requirements}
                </div>
              </div>
            )}

            {/* Benefits & Perks */}
            {job.benefits && (
              <div className="card">
                <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Perks & Benefits</h3>
                <div style={{ whiteSpace: 'pre-line', lineHeight: 1.7, color: 'var(--text-body)', fontSize: '0.98rem' }}>
                  {job.benefits}
                </div>
              </div>
            )}
          </div>

          {/* Company Sidebar */}
          <aside style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="card">
              <h3 style={{ fontSize: '1.15rem', marginBottom: '16px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
                About {job.company_name}
              </h3>

              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '20px' }}>
                {job.company_description || 'Global industry partner leading innovation in modern technology.'}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.88rem' }}>
                {job.company_industry && (
                  <div>
                    <span style={{ color: 'var(--text-light)', display: 'block', fontSize: '0.78rem' }}>Industry</span>
                    <strong style={{ color: 'var(--text-main)' }}>{job.company_industry}</strong>
                  </div>
                )}
                {job.company_size && (
                  <div>
                    <span style={{ color: 'var(--text-light)', display: 'block', fontSize: '0.78rem' }}>Company Size</span>
                    <strong style={{ color: 'var(--text-main)' }}>{job.company_size}</strong>
                  </div>
                )}
                {job.founded_year && (
                  <div>
                    <span style={{ color: 'var(--text-light)', display: 'block', fontSize: '0.78rem' }}>Founded</span>
                    <strong style={{ color: 'var(--text-main)' }}>{job.founded_year}</strong>
                  </div>
                )}
                {job.company_website && (
                  <div style={{ paddingTop: '8px' }}>
                    <a
                      href={job.company_website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline btn-sm"
                      style={{ width: '100%', justifyContent: 'center' }}
                    >
                      <Globe size={15} /> Visit Website
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Share / Save Box */}
            <div className="card" style={{ textAlign: 'center', backgroundColor: 'var(--bg-muted)' }}>
              <h4 style={{ fontSize: '0.95rem', marginBottom: '8px' }}>Know someone suitable?</h4>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                Share this position directly with peers in your professional network.
              </p>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  alert('Position link copied to clipboard!');
                }}
                className="btn btn-secondary btn-sm"
                style={{ width: '100%' }}
              >
                <Share2 size={15} /> Copy Position Link
              </button>
            </div>
          </aside>
        </div>
      </div>

      {/* APPLICATION MODAL */}
      {showApplyModal && (
        <div className="modal-backdrop">
          <div className="modal-card">
            
            <div className="modal-header">
              <div>
                <h3 style={{ fontSize: '1.25rem' }}>Apply for Position</h3>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {job.title} at {job.company_name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowApplyModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitApplication}>
              <div className="modal-body">
                
                {applyError && (
                  <div className="alert alert-danger">
                    <AlertCircle size={18} /> {applyError}
                  </div>
                )}

                {applySuccess && (
                  <div className="alert alert-success">
                    <CheckCircle2 size={18} /> Application submitted successfully! Good luck!
                  </div>
                )}

                {/* Candidate Info Summary */}
                <div style={{ backgroundColor: 'var(--bg-muted)', padding: '14px', borderRadius: 'var(--radius-sm)', marginBottom: '20px' }}>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Applying as:</div>
                  <strong style={{ color: 'var(--text-main)', fontSize: '0.95rem' }}>
                    {user?.first_name} {user?.last_name} ({user?.email})
                  </strong>
                </div>

                {/* Resume Selection */}
                <div className="form-group">
                  <label className="form-label">Resume Document</label>
                  {userProfileResume && !resumeFile && (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      backgroundColor: 'var(--primary-light)',
                      borderRadius: 'var(--radius-sm)',
                      marginBottom: '12px',
                      border: '1px solid var(--primary-border)'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem' }}>
                        <FileText size={18} color="var(--primary)" />
                        <span>Using Profile Resume: <strong>{userProfileResume}</strong></span>
                      </div>
                      <span className="badge badge-primary">Default</span>
                    </div>
                  )}

                  <div style={{
                    border: '2px dashed var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '20px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    backgroundColor: '#ffffff'
                  }}>
                    <input
                      type="file"
                      id="modal-resume-file"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => setResumeFile(e.target.files[0])}
                      style={{ display: 'none' }}
                    />
                    <label htmlFor="modal-resume-file" style={{ cursor: 'pointer', display: 'block' }}>
                      <Upload size={24} color="var(--primary)" style={{ margin: '0 auto 8px' }} />
                      <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                        {resumeFile ? resumeFile.name : 'Upload custom resume (PDF, DOC, DOCX)'}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-light)', marginTop: '4px' }}>
                        Maximum file size: 16 MB
                      </div>
                    </label>
                  </div>
                </div>

                {/* Cover Letter */}
                <div className="form-group">
                  <label className="form-label">Cover Letter / Note to Employer</label>
                  <textarea
                    className="form-control"
                    rows={5}
                    placeholder="Briefly introduce yourself, your relevant projects, and why you are excited about this opportunity..."
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setShowApplyModal(false)}
                  className="btn btn-secondary"
                  disabled={submittingApply}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submittingApply || applySuccess}
                >
                  {submittingApply ? 'Submitting Application...' : 'Send Application'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetails;
