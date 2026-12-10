import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert } from 'lucide-react';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, isAuthenticated, loading, role } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="page-loading-wrapper">
        <div className="spinner spinner-primary" style={{ width: '40px', height: '40px' }} />
        <p>Verifying secure credentials...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    const dashboardTarget =
      role === 'admin'
        ? { path: '/admin/dashboard', label: 'Admin Dashboard' }
        : role === 'employer'
        ? { path: '/employer/dashboard', label: 'Employer Dashboard' }
        : { path: '/job-seeker/dashboard', label: 'Job Seeker Dashboard' };

    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <div className="card" style={{ maxWidth: '540px', margin: '0 auto', padding: '40px' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            backgroundColor: 'var(--danger-bg)',
            color: 'var(--danger)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px'
          }}>
            <ShieldAlert size={36} />
          </div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '12px', color: 'var(--text-main)' }}>
            Access Restricted
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px', lineHeight: 1.6 }}>
            You do not have permission to access this page. This section requires a <strong>{allowedRoles.join(' or ')}</strong> role.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to={dashboardTarget.path} className="btn btn-primary">
              Go to {dashboardTarget.label}
            </Link>
            <Link to="/" className="btn btn-outline">
              Return to Homepage
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
