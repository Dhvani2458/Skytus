import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { seekerService, UPLOADS_BASE_URL } from '../services/api';
import {
  User,
  Mail,
  Phone,
  Briefcase,
  MapPin,
  FileText,
  Upload,
  Globe,
  Code2,
  Link2,
  CheckCircle2,
  AlertCircle,
  Download,
  GraduationCap
} from 'lucide-react';

const JobSeekerProfile = () => {
  const { user, updateUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Form states
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [skills, setSkills] = useState('');
  const [experienceYears, setExperienceYears] = useState(0);
  const [education, setEducation] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');

  // Resume state
  const [resumeUrl, setResumeUrl] = useState('');
  const [resumeFilename, setResumeFilename] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const res = await seekerService.getProfile();
        if (res.data.success) {
          const u = res.data.user;
          const p = res.data.profile || {};

          setFirstName(u.first_name || '');
          setLastName(u.last_name || '');
          setPhone(u.phone || '');

          setHeadline(p.headline || '');
          setBio(p.bio || '');
          setLocation(p.location || '');
          setSkills(p.skills || '');
          setExperienceYears(p.experience_years || 0);
          setEducation(p.education || '');
          setPortfolioUrl(p.portfolio_url || '');
          setGithubUrl(p.github_url || '');
          setLinkedinUrl(p.linkedin_url || '');
          setResumeUrl(p.resume_url || '');
          setResumeFilename(p.resume_filename || '');
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setSaving(true);

    try {
      const payload = {
        first_name: firstName,
        last_name: lastName,
        phone,
        headline,
        bio,
        location,
        skills,
        experience_years: experienceYears,
        education,
        portfolio_url: portfolioUrl,
        github_url: githubUrl,
        linkedin_url: linkedinUrl,
      };

      const res = await seekerService.updateProfile(payload);
      if (res.data.success) {
        setMessage({ type: 'success', text: 'Profile details saved successfully!' });
        if (res.data.user) updateUser({ ...user, ...res.data.user });
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to update profile' });
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('resume', file);

    setUploadingResume(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await seekerService.uploadResume(formData);
      if (res.data.success) {
        setResumeUrl(res.data.resume_url);
        setResumeFilename(res.data.resume_filename);
        setMessage({ type: 'success', text: 'Resume uploaded and saved to your profile!' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to upload resume' });
    } finally {
      setUploadingResume(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loading-wrapper">
        <div className="spinner spinner-primary" />
        <p>Loading candidate profile...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="container-narrow">
        
        {/* Title */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Candidate Profile & Resume</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Keep your credentials up-to-date so employers can discover your qualifications.
          </p>
        </div>

        {message.text && (
          <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-danger'}`}>
            {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span>{message.text}</span>
          </div>
        )}

        {/* 1. Resume Management Card */}
        <div className="card" style={{ marginBottom: '32px', padding: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <FileText size={22} color="var(--primary)" />
            <h2 style={{ fontSize: '1.25rem' }}>Resume Document</h2>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '20px',
            backgroundColor: 'var(--bg-muted)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-subtle)',
            flexWrap: 'wrap',
            gap: '16px'
          }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', display: 'block', marginBottom: '4px' }}>
                Current File
              </span>
              {resumeFilename ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FileText size={18} color="var(--primary)" />
                  <strong style={{ color: 'var(--text-main)', fontSize: '0.95rem' }}>
                    {resumeFilename}
                  </strong>
                </div>
              ) : (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  No resume uploaded yet.
                </span>
              )}
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              {resumeUrl && (
                <a
                  href={`${UPLOADS_BASE_URL}/${resumeUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  <Download size={15} /> Download / View
                </a>
              )}

              <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={15} />
                <span>{uploadingResume ? 'Uploading...' : resumeUrl ? 'Replace Resume' : 'Upload Resume'}</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeUpload}
                  disabled={uploadingResume}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginTop: '8px' }}>
            Supported formats: PDF, DOC, DOCX. Max file size: 16 MB.
          </p>
        </div>

        {/* 2. Personal & Professional Form */}
        <form onSubmit={handleProfileSubmit} className="card" style={{ padding: '32px' }}>
          
          <h2 style={{ fontSize: '1.25rem', marginBottom: '20px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
            Personal & Career Information
          </h2>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">First Name *</label>
              <input
                type="text"
                className="form-control"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Last Name *</label>
              <input
                type="text"
                className="form-control"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Email Address (Read-Only)</label>
              <input
                type="email"
                className="form-control"
                disabled
                value={user?.email || ''}
                style={{ backgroundColor: 'var(--bg-muted)' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="tel"
                className="form-control"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Professional Headline</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Senior Full-Stack Engineer | React & Python"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Current Location</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Bengaluru, Karnataka"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Years of Professional Experience</label>
              <input
                type="number"
                min="0"
                max="50"
                className="form-control"
                value={experienceYears}
                onChange={(e) => setExperienceYears(parseInt(e.target.value, 10) || 0)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Highest Education</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. B.Tech in Computer Science"
                value={education}
                onChange={(e) => setEducation(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Professional Bio / Summary</label>
            <textarea
              className="form-control"
              rows={4}
              placeholder="Highlight your key achievements, projects, and specializations..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Skills (Comma-separated)</label>
            <input
              type="text"
              className="form-control"
              placeholder="React.js, Python, Flask, MySQL, Docker, AWS, TypeScript"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
            />
            <span style={{ fontSize: '0.78rem', color: 'var(--text-light)', marginTop: '4px', display: 'block' }}>
              Separate each skill with a comma to highlight competencies to employers.
            </span>
          </div>

          <h3 style={{ fontSize: '1.1rem', marginTop: '28px', marginBottom: '16px', borderTop: '1px solid var(--border-subtle)', paddingTop: '20px' }}>
            Portfolio & Social Profiles
          </h3>

          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Portfolio URL</label>
              <div className="input-icon-wrapper">
                <Globe className="input-icon" size={16} />
                <input
                  type="url"
                  className="form-control"
                  placeholder="https://yourportfolio.dev"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">GitHub URL</label>
              <div className="input-icon-wrapper">
                <Code2 className="input-icon" size={16} />
                <input
                  type="url"
                  className="form-control"
                  placeholder="https://github.com/username"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">LinkedIn URL</label>
              <div className="input-icon-wrapper">
                <Link2 className="input-icon" size={16} />
                <input
                  type="url"
                  className="form-control"
                  placeholder="https://linkedin.com/in/username"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right', marginTop: '24px' }}>
            <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
              {saving ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

export default JobSeekerProfile;
