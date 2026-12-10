import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, AlertCircle, ArrowRight, Briefcase, Shield, User, Building2 } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const redirectPath = location.state?.from?.pathname;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const loggedInUser = await login(email, password);

      // Check if the intended redirect path is authorized for the logged-in user's role
      const isRoleAllowed = (userRole, path) => {
        if (!path) return false;
        if (path.startsWith('/admin') && userRole !== 'admin') return false;
        if (path.startsWith('/employer') && userRole !== 'employer') return false;
        if (path.startsWith('/job-seeker') && userRole !== 'job_seeker') return false;
        return true;
      };

      if (redirectPath && isRoleAllowed(loggedInUser.role, redirectPath)) {
        navigate(redirectPath);
      } else if (loggedInUser.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (loggedInUser.role === 'employer') {
        navigate('/employer/dashboard');
      } else {
        navigate('/job-seeker/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div style={{ padding: '60px 0', minHeight: 'calc(100vh - 150px)', display: 'flex', alignItems: 'center' }}>
      <div className="container-narrow">
        <div className="card" style={{ maxWidth: '500px', margin: '0 auto', padding: '40px' }}>
          
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, var(--primary) 0%, var(--indigo) 100%)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
              boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)'
            }}>
              <Briefcase size={26} />
            </div>
            <h1 style={{ fontSize: '1.75rem', marginBottom: '8px' }}>Welcome Back</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Sign in to manage applications, track hiring, or access your dashboard.
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="alert alert-danger">
              <AlertCircle size={18} /> {error}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="input-icon-wrapper">
                <Mail className="input-icon" size={18} />
                <input
                  type="email"
                  className="form-control"
                  placeholder="name@company.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label className="form-label" style={{ marginBottom: 0 }}>Password</label>
              </div>
              <div className="input-icon-wrapper">
                <Lock className="input-icon" size={18} />
                <input
                  type="password"
                  className="form-control"
                  placeholder="••••••••"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', marginTop: '12px' }}
              disabled={loading}
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          {/* Quick Demo Fill Buttons */}
          <div style={{
            marginTop: '32px',
            paddingTop: '24px',
            borderTop: '1px solid var(--border-subtle)',
            textAlign: 'center'
          }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', fontWeight: 600, display: 'block', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Quick Demo Accounts (1-Click Fill)
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                type="button"
                onClick={() => handleDemoFill('admin@jobsphere.com', 'JobSphere#Admin2026!')}
                className="btn btn-secondary btn-sm"
                style={{ justifyContent: 'flex-start', padding: '8px 12px' }}
              >
                <Shield size={16} color="var(--primary)" />
                <span>Admin: <strong>admin@jobsphere.com</strong> (Rohit Shah)</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoFill('employer@techcorp.com', 'TechCorp#Hiring2026!')}
                className="btn btn-secondary btn-sm"
                style={{ justifyContent: 'flex-start', padding: '8px 12px' }}
              >
                <Building2 size={16} color="var(--indigo)" />
                <span>Employer: <strong>employer@techcorp.com</strong> (Sarah Khan)</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoFill('shruti.rajput@example.com', 'JobSeeker#Talent2026!')}
                className="btn btn-secondary btn-sm"
                style={{ justifyContent: 'flex-start', padding: '8px 12px' }}
              >
                <User size={16} color="var(--success)" />
                <span>Job Seeker: <strong>shruti.rajput@example.com</strong> (Shruti Rajput)</span>
              </button>
            </div>
          </div>

          {/* Register Footer */}
          <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Don't have an account yet?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Create an account
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Login;
