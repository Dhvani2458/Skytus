import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { seekerService, UPLOADS_BASE_URL } from '../services/api';
import { MapPin, DollarSign, Bookmark, Briefcase, Building2, Calendar, Sparkles } from 'lucide-react';

const JobCard = ({ job, onBookmarkToggle }) => {
  const { isAuthenticated, role } = useAuth();
  const navigate = useNavigate();
  const [isSaved, setIsSaved] = useState(job.is_saved || false);
  const [loadingBookmark, setLoadingBookmark] = useState(false);

  const handleBookmark = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (role !== 'job_seeker') {
      alert('Only job seekers can save job listings.');
      return;
    }

    try {
      setLoadingBookmark(true);
      if (isSaved) {
        await seekerService.unsaveJob(job.id);
        setIsSaved(false);
        if (onBookmarkToggle) onBookmarkToggle(job.id, false);
      } else {
        await seekerService.saveJob(job.id);
        setIsSaved(true);
        if (onBookmarkToggle) onBookmarkToggle(job.id, true);
      }
    } catch (err) {
      console.error('Failed to toggle bookmark:', err);
    } finally {
      setLoadingBookmark(false);
    }
  };

  const formatSalary = (min, max, currency) => {
    if (!min && !max) return 'Competitive compensation';
    const curr = currency === 'USD' ? '$' : currency + ' ';
    if (min && max) {
      return `${curr}${Number(min).toLocaleString()} - ${curr}${Number(max).toLocaleString()}`;
    }
    if (min) return `From ${curr}${Number(min).toLocaleString()}`;
    return `Up to ${curr}${Number(max).toLocaleString()}`;
  };

  const getCompanyInitial = (name) => {
    return name ? name.charAt(0).toUpperCase() : 'C';
  };

  return (
    <div className="card card-interactive" style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      position: 'relative',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden'
    }}>
      {/* Featured Ribbon / Badge */}
      {job.is_featured && (
        <div style={{
          position: 'absolute',
          top: '12px',
          right: '54px',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
          color: '#ffffff',
          fontSize: '0.7rem',
          fontWeight: 700,
          padding: '2px 8px',
          borderRadius: 'var(--radius-full)',
          boxShadow: '0 2px 4px rgba(245, 158, 11, 0.3)'
        }}>
          <Sparkles size={11} /> Featured
        </div>
      )}

      {/* Top Row: Company logo & bookmark */}
      <div>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {job.company_logo ? (
              <img
                src={`${UPLOADS_BASE_URL}/${job.company_logo}`}
                alt={job.company_name}
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '10px',
                  objectFit: 'cover',
                  border: '1px solid var(--border-subtle)'
                }}
              />
            ) : (
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #eff6ff 0%, #e0e7ff 100%)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '1.25rem',
                border: '1px solid #bfdbfe'
              }}>
                {getCompanyInitial(job.company_name)}
              </div>
            )}
            <div>
              <h4 style={{ fontSize: '0.92rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                {job.company_name}
              </h4>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>
                {job.category}
              </span>
            </div>
          </div>

          {/* Bookmark Button */}
          <button
            type="button"
            onClick={handleBookmark}
            disabled={loadingBookmark}
            style={{
              background: isSaved ? 'var(--primary-light)' : 'transparent',
              border: isSaved ? '1px solid var(--primary-border)' : '1px solid var(--border-subtle)',
              borderRadius: '8px',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: isSaved ? 'var(--primary)' : 'var(--text-light)',
              transition: 'var(--transition)'
            }}
            title={isSaved ? 'Remove from saved' : 'Save job'}
          >
            <Bookmark size={18} fill={isSaved ? 'var(--primary)' : 'none'} />
          </button>
        </div>

        {/* Job Title */}
        <Link to={`/jobs/${job.id}`}>
          <h3 style={{
            fontSize: '1.15rem',
            fontWeight: 700,
            color: 'var(--text-main)',
            marginBottom: '10px',
            lineHeight: 1.3
          }}>
            {job.title}
          </h3>
        </Link>

        {/* Badges Row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
          <span className="badge badge-primary">{job.job_type}</span>
          <span className="badge badge-neutral">{job.experience_level} Level</span>
          {job.is_remote && <span className="badge badge-indigo">Remote</span>}
        </div>

        {/* Meta details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <MapPin size={15} color="var(--text-light)" />
            <span>{job.location}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600, color: 'var(--text-main)' }}>
            <DollarSign size={15} color="var(--success)" />
            <span>{formatSalary(job.salary_min, job.salary_max, job.salary_currency)}</span>
          </div>
        </div>
      </div>

      {/* Footer / Action */}
      <div style={{
        paddingTop: '16px',
        borderTop: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>
          {job.applicant_count || 0} applicants
        </span>
        <Link to={`/jobs/${job.id}`} className="btn btn-secondary btn-sm" style={{ fontWeight: 600 }}>
          View Details
        </Link>
      </div>
    </div>
  );
};

export default JobCard;
