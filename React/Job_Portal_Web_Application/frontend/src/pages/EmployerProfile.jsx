import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { employerService, UPLOADS_BASE_URL } from '../services/api';
import {
  Building2,
  Globe,
  MapPin,
  Users,
  Calendar,
  Upload,
  CheckCircle2,
  AlertCircle,
  FileText
} from 'lucide-react';

const EmployerProfile = () => {
  const { user, updateUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Form states
  const [companyName, setCompanyName] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [companyDescription, setCompanyDescription] = useState('');
  const [industry, setIndustry] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [location, setLocation] = useState('');
  const [foundedYear, setFoundedYear] = useState('');
  const [companyLogo, setCompanyLogo] = useState('');

  // Contact details
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const res = await employerService.getProfile();
        if (res.data.success) {
          const u = res.data.user;
          const p = res.data.profile || {};

          setFirstName(u.first_name || '');
          setLastName(u.last_name || '');
          setPhone(u.phone || '');

          setCompanyName(p.company_name || '');
          setCompanyWebsite(p.company_website || '');
          setCompanyDescription(p.company_description || '');
          setIndustry(p.industry || '');
          setCompanySize(p.company_size || '');
          setLocation(p.location || '');
          setFoundedYear(p.founded_year || '');
          setCompanyLogo(p.company_logo || '');
        }
      } catch (err) {
        console.error('Failed to load employer profile:', err);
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
        company_name: companyName,
        company_website: companyWebsite,
        company_description: companyDescription,
        industry,
        company_size: companySize,
        location,
        founded_year: foundedYear ? parseInt(foundedYear, 10) : null
      };

      const res = await employerService.updateProfile(payload);
      if (res.data.success) {
        setMessage({ type: 'success', text: 'Company profile updated successfully!' });
        if (res.data.user) updateUser({ ...user, ...res.data.user });
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to update company profile' });
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('logo', file);

    setUploadingLogo(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await employerService.uploadLogo(formData);
      if (res.data.success) {
        setCompanyLogo(res.data.logo_url);
        setMessage({ type: 'success', text: 'Company logo uploaded and updated!' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to upload logo' });
    } finally {
      setUploadingLogo(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loading-wrapper">
        <div className="spinner spinner-primary" />
        <p>Loading company profile...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="container-narrow">
        
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Company Profile & Branding</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Showcase your company culture, mission, and brand to attract high-caliber applicants.
          </p>
        </div>

        {message.text && (
          <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-danger'}`}>
            {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span>{message.text}</span>
          </div>
        )}

        {/* 1. Logo Management Box */}
        <div className="card" style={{ marginBottom: '32px', padding: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
            {companyLogo ? (
              <img
                src={`${UPLOADS_BASE_URL}/${companyLogo}`}
                alt={companyName}
                style={{
                  width: '90px',
                  height: '90px',
                  borderRadius: '16px',
                  objectFit: 'cover',
                  border: '1px solid var(--border-subtle)'
                }}
              />
            ) : (
              <div style={{
                width: '90px',
                height: '90px',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, var(--primary) 0%, var(--indigo) 100%)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '2.5rem'
              }}>
                {companyName ? companyName.charAt(0) : 'C'}
              </div>
            )}

            <div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '6px' }}>Company Logo</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Recommended: square PNG, JPG, or SVG image (minimum 200x200px).
              </p>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} />
                <span>{uploadingLogo ? 'Uploading...' : 'Upload New Logo'}</span>
                <input
                  type="file"
                  accept=".png,.jpg,.jpeg,.svg,.webp"
                  onChange={handleLogoUpload}
                  disabled={uploadingLogo}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
          </div>
        </div>

        {/* 2. Main Company Information Form */}
        <form onSubmit={handleProfileSubmit} className="card" style={{ padding: '32px' }}>
          
          <h2 style={{ fontSize: '1.25rem', marginBottom: '20px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
            Company Details
          </h2>

          <div className="form-group">
            <label className="form-label">Company Name *</label>
            <input
              type="text"
              className="form-control"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Industry</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Enterprise Software, FinTech, AI"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Company Size</label>
              <select
                className="form-control"
                value={companySize}
                onChange={(e) => setCompanySize(e.target.value)}
              >
                <option value="">Select Company Size</option>
                <option value="1-10 employees">1-10 employees</option>
                <option value="11-50 employees">11-50 employees</option>
                <option value="51-200 employees">51-200 employees</option>
                <option value="201-500 employees">201-500 employees</option>
                <option value="500-1000 employees">500-1000 employees</option>
                <option value="1000+ employees">1000+ employees</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Headquarters / Location</label>
              <div className="input-icon-wrapper">
                <MapPin className="input-icon" size={16} />
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. San Francisco, CA"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Founded Year</label>
              <div className="input-icon-wrapper">
                <Calendar className="input-icon" size={16} />
                <input
                  type="number"
                  min="1800"
                  max="2030"
                  className="form-control"
                  placeholder="e.g. 2018"
                  value={foundedYear}
                  onChange={(e) => setFoundedYear(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Company Website URL</label>
            <div className="input-icon-wrapper">
              <Globe className="input-icon" size={16} />
              <input
                type="url"
                className="form-control"
                placeholder="https://company.example.com"
                value={companyWebsite}
                onChange={(e) => setCompanyWebsite(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Company Description</label>
            <textarea
              className="form-control"
              rows={4}
              placeholder="Tell candidates about your company's mission, values, engineering practices, and culture..."
              value={companyDescription}
              onChange={(e) => setCompanyDescription(e.target.value)}
            />
          </div>

          <h3 style={{ fontSize: '1.1rem', marginTop: '28px', marginBottom: '16px', borderTop: '1px solid var(--border-subtle)', paddingTop: '20px' }}>
            Primary Hiring Contact
          </h3>

          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input
                type="text"
                className="form-control"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input
                type="text"
                className="form-control"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Contact Phone</label>
              <input
                type="tel"
                className="form-control"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div style={{ textAlign: 'right', marginTop: '24px' }}>
            <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
              {saving ? 'Saving Profile...' : 'Save Company Profile'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

export default EmployerProfile;
