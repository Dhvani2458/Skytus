import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Building2, Mail, Lock, Phone, AlertCircle, Briefcase, MapPin } from 'lucide-react';

const Register = () => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'employer' ? 'employer' : 'job_seeker';

  const [role, setRole] = useState(initialRole);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Seeker specific
  const [headline, setHeadline] = useState('');
  const [seekerLocation, setSeekerLocation] = useState('');

  // Employer specific
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('');
  const [companyLocation, setCompanyLocation] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    if (role === 'employer' && !companyName.trim()) {
      setError('Company name is required for employer registration');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        role,
        first_name: firstName,
        last_name: lastName,
        email,
        phone,
        password,
        headline: role === 'job_seeker' ? headline : undefined,
        location: role === 'job_seeker' ? seekerLocation : companyLocation,
        company_name: role === 'employer' ? companyName : undefined,
        industry: role === 'employer' ? industry : undefined,
      };

      const newUser = await register(payload);
      if (newUser.role === 'employer') {
        navigate('/employer/dashboard');
      } else {
        navigate('/job-seeker/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '48px 0', minHeight: 'calc(100vh - 150px)', display: 'flex', alignItems: 'center' }}>
      <div className="container-narrow">
        <div className="card" style={{ maxWidth: '640px', margin: '0 auto', padding: '40px' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <h1 style={{ fontSize: '1.85rem', marginBottom: '8px' }}>Join JobSphere</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Create your account to unlock career opportunities or hire vetted talent.
            </p>
          </div>

          {/* Role Selector Tabs */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
            backgroundColor: 'var(--bg-muted)',
            padding: '6px',
            borderRadius: 'var(--radius-md)',
            marginBottom: '28px'
          }}>
            <button
              type="button"
              onClick={() => { setRole('job_seeker'); setError(''); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '12px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.92rem',
                cursor: 'pointer',
                backgroundColor: role === 'job_seeker' ? '#ffffff' : 'transparent',
                color: role === 'job_seeker' ? 'var(--primary)' : 'var(--text-muted)',
                boxShadow: role === 'job_seeker' ? 'var(--shadow-sm)' : 'none',
                transition: 'var(--transition)'
              }}
            >
              <User size={18} />
              <span>I am a Job Seeker</span>
            </button>

            <button
              type="button"
              onClick={() => { setRole('employer'); setError(''); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '12px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.92rem',
                cursor: 'pointer',
                backgroundColor: role === 'employer' ? '#ffffff' : 'transparent',
                color: role === 'employer' ? 'var(--primary)' : 'var(--text-muted)',
                boxShadow: role === 'employer' ? 'var(--shadow-sm)' : 'none',
                transition: 'var(--transition)'
              }}
            >
              <Building2 size={18} />
              <span>I am an Employer</span>
            </button>
          </div>

          {error && (
            <div className="alert alert-danger">
              <AlertCircle size={18} /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            
            {/* Name Fields */}
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">First Name *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Shruti"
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
                  placeholder="e.g. Rajput"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>

            {/* Email & Phone */}
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <div className="input-icon-wrapper">
                  <Mail className="input-icon" size={18} />
                  <input
                    type="email"
                    className="form-control"
                    placeholder="xyz@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <div className="input-icon-wrapper">
                  <Phone className="input-icon" size={18} />
                  <input
                    type="tel"
                    className="form-control"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Role Specific Fields */}
            {role === 'employer' ? (
              <>
                <div className="form-group">
                  <label className="form-label">Company Name *</label>
                  <div className="input-icon-wrapper">
                    <Building2 className="input-icon" size={18} />
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. TechCorp Innovations"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Industry</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Artificial Intelligence, SaaS"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Company Location</label>
                    <div className="input-icon-wrapper">
                      <MapPin className="input-icon" size={18} />
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. Bengaluru, Karnataka"
                        value={companyLocation}
                        onChange={(e) => setCompanyLocation(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Professional Headline</label>
                  <div className="input-icon-wrapper">
                    <Briefcase className="input-icon" size={18} />
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Senior Full-Stack Engineer"
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Location</label>
                  <div className="input-icon-wrapper">
                    <MapPin className="input-icon" size={18} />
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Bengaluru, Karnataka"
                      value={seekerLocation}
                      onChange={(e) => setSeekerLocation(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Password Fields */}
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Password *</label>
                <div className="input-icon-wrapper">
                  <Lock className="input-icon" size={18} />
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Min 6 characters"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Confirm Password *</label>
                <div className="input-icon-wrapper">
                  <Lock className="input-icon" size={18} />
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Re-type password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', marginTop: '16px' }}
              disabled={loading}
            >
              {loading ? 'Creating Account...' : `Register as ${role === 'employer' ? 'Employer' : 'Job Seeker'}`}
            </button>
          </form>

          <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Sign in here
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Register;
