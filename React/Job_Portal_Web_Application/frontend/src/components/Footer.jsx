import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Heart, MapPin, Mail, Phone, Globe, Shield, ArrowUpRight } from 'lucide-react';

const Footer = () => {
  return (
    <footer style={{
      backgroundColor: '#0f172a',
      color: '#94a3b8',
      borderTop: '1px solid #1e293b',
      paddingTop: '64px',
      paddingBottom: '32px',
      marginTop: '64px'
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '40px',
          marginBottom: '48px'
        }}>
          
          {/* Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, var(--primary) 0%, var(--indigo) 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff'
              }}>
                <Briefcase size={20} />
              </div>
              <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em' }}>
                Job<span style={{ color: '#38bdf8' }}>Sphere</span>
              </span>
            </div>
            <p style={{ fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '20px', color: '#94a3b8' }}>
              Connecting exceptional talent with world-class engineering, design, and leadership opportunities across the globe.
            </p>
            <div style={{ display: 'flex', gap: '12px', fontSize: '0.85rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#38bdf8' }}>
                <Shield size={14} /> 100% Verified Employers
              </span>
            </div>
          </div>

          {/* For Job Seekers */}
          <div>
            <h4 style={{ color: '#ffffff', fontSize: '1rem', fontWeight: 700, marginBottom: '16px' }}>
              For Job Seekers
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem' }}>
              <li><Link to="/jobs" style={{ color: '#94a3b8', transition: 'color 0.2s' }}>Browse All Jobs</Link></li>
              <li><Link to="/jobs?job_type=Remote" style={{ color: '#94a3b8' }}>Remote Tech Jobs</Link></li>
              <li><Link to="/job-seeker/dashboard" style={{ color: '#94a3b8' }}>Candidate Dashboard</Link></li>
              <li><Link to="/job-seeker/saved-jobs" style={{ color: '#94a3b8' }}>Saved Jobs</Link></li>
              <li><Link to="/job-seeker/profile" style={{ color: '#94a3b8' }}>Resume & Profile</Link></li>
            </ul>
          </div>

          {/* For Employers */}
          <div>
            <h4 style={{ color: '#ffffff', fontSize: '1rem', fontWeight: 700, marginBottom: '16px' }}>
              For Employers
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem' }}>
              <li><Link to="/employer/post-job" style={{ color: '#94a3b8' }}>Post a New Job</Link></li>
              <li><Link to="/employer/manage-jobs" style={{ color: '#94a3b8' }}>Manage Job Postings</Link></li>
              <li><Link to="/employer/applicants" style={{ color: '#94a3b8' }}>Review Applicants</Link></li>
              <li><Link to="/employer/profile" style={{ color: '#94a3b8' }}>Company Profile</Link></li>
              <li><Link to="/register?role=employer" style={{ color: '#94a3b8' }}>Employer Registration</Link></li>
            </ul>
          </div>

          {/* Quick Demo Access */}
          <div>
            <h4 style={{ color: '#ffffff', fontSize: '1rem', fontWeight: 700, marginBottom: '16px' }}>
              JobSphere Platform
            </h4>
            <p style={{ fontSize: '0.85rem', marginBottom: '12px' }}>
              Built with React.js, Python Flask, and MySQL for modern high-performance recruitment.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
              <div><strong style={{ color: '#e2e8f0' }}>Admin Demo:</strong> admin@jobsphere.com</div>
              <div><strong style={{ color: '#e2e8f0' }}>Employer Demo:</strong> employer@techcorp.com</div>
              <div><strong style={{ color: '#e2e8f0' }}>Seeker Demo:</strong> xyz@example.com</div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div style={{
          borderTop: '1px solid #1e293b',
          paddingTop: '24px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          fontSize: '0.85rem'
        }}>
          <div>
            © {new Date().getFullYear()} JobSphere Inc. All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: '20px' }}>
            <Link to="/jobs" style={{ color: '#94a3b8' }}>Privacy Policy</Link>
            <Link to="/jobs" style={{ color: '#94a3b8' }}>Terms of Service</Link>
            <Link to="/jobs" style={{ color: '#94a3b8' }}>Security</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
