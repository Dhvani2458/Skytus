import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { seekerService } from '../services/api';
import JobCard from '../components/JobCard';
import { Bookmark, Search } from 'lucide-react';

const SavedJobs = () => {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSavedJobs = async () => {
    try {
      setLoading(true);
      const res = await seekerService.getSavedJobs();
      if (res.data.success) {
        // Ensure job object has is_saved=true
        const list = (res.data.saved_jobs || []).map(j => ({ ...j, is_saved: true }));
        setSavedJobs(list);
      }
    } catch (err) {
      console.error('Failed to load saved jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  const handleBookmarkToggle = (jobId, isSaved) => {
    if (!isSaved) {
      setSavedJobs(prev => prev.filter(j => j.id !== jobId));
    }
  };

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="container">
        
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2.25rem', marginBottom: '8px' }}>Saved Jobs</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Review and apply to positions you bookmarked for later consideration.
          </p>
        </div>

        {loading ? (
          <div className="page-loading-wrapper">
            <div className="spinner spinner-primary" />
            <p>Loading bookmarked jobs...</p>
          </div>
        ) : savedJobs.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '64px 24px' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'var(--primary-light)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px'
            }}>
              <Bookmark size={32} />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>No Saved Jobs Yet</h3>
            <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto 24px' }}>
              When you find a role that looks interesting, click the bookmark icon to save it here.
            </p>
            <Link to="/jobs" className="btn btn-primary">
              <Search size={16} /> Explore Jobs Now
            </Link>
          </div>
        ) : (
          <div className="grid-3">
            {savedJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onBookmarkToggle={handleBookmarkToggle}
              />
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default SavedJobs;
