import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { jobService } from '../services/api';
import JobCard from '../components/JobCard';
import {
  Search,
  MapPin,
  Filter,
  RotateCcw,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Briefcase
} from 'lucide-react';

const AllJobs = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Search and filter states initialized from URL parameters
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [jobType, setJobType] = useState(searchParams.get('job_type') || '');
  const [experience, setExperience] = useState(searchParams.get('experience') || '');
  const [isRemote, setIsRemote] = useState(searchParams.get('is_remote') === 'true');
  const [minSalary, setMinSalary] = useState(searchParams.get('min_salary') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1', 10));

  // Data states
  const [jobs, setJobs] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 9, total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  // Sync state changes with URL
  const updateURLParams = () => {
    const params = new URLSearchParams();
    if (keyword) params.set('keyword', keyword);
    if (location) params.set('location', location);
    if (category) params.set('category', category);
    if (jobType) params.set('job_type', jobType);
    if (experience) params.set('experience', experience);
    if (isRemote) params.set('is_remote', 'true');
    if (minSalary) params.set('min_salary', minSalary);
    if (sort !== 'newest') params.set('sort', sort);
    if (page > 1) params.set('page', page.toString());
    setSearchParams(params, { replace: true });
  };

  const fetchCategories = () => {
    jobService.getCategories()
      .then(res => {
        if (res.data.success) setCategoriesList(res.data.categories || []);
      })
      .catch(err => console.error(err));
  };

  // Fetch categories once
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    setApiError('');
    try {
      const queryParams = {
        keyword,
        location,
        category,
        job_type: jobType,
        experience,
        is_remote: isRemote ? 'true' : '',
        min_salary: minSalary,
        sort,
        page,
        limit: 9
      };
      const res = await jobService.getJobs(queryParams);
      if (res.data.success) {
        setJobs(res.data.jobs || []);
        setPagination(res.data.pagination || { total: 0, page: 1, limit: 9, total_pages: 1 });
      }
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
      setApiError('Unable to connect to the backend server or MySQL database. Please ensure both services are running.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch jobs whenever query changes
  useEffect(() => {
    fetchJobs();
    updateURLParams();
  }, [keyword, location, category, jobType, experience, isRemote, minSalary, sort, page]);

  const handleResetFilters = () => {
    setKeyword('');
    setLocation('');
    setCategory('');
    setJobType('');
    setExperience('');
    setIsRemote(false);
    setMinSalary('');
    setSort('newest');
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="container">
        
        {/* Page Header */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2.25rem', marginBottom: '8px' }}>Explore All Openings</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>
            Find the perfect opportunity tailored to your skills, compensation expectations, and remote preferences.
          </p>
        </div>

        {/* Top Search Toolbar */}
        <div className="card" style={{ padding: '16px', marginBottom: '32px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.2fr auto', gap: '12px', alignItems: 'center' }}>
            <div className="input-icon-wrapper">
              <Search className="input-icon" size={18} />
              <input
                type="text"
                className="form-control"
                placeholder="Search job title, role, company..."
                value={keyword}
                onChange={(e) => { setKeyword(e.target.value); setPage(1); }}
              />
            </div>

            <div className="input-icon-wrapper">
              <MapPin className="input-icon" size={18} />
              <input
                type="text"
                className="form-control"
                placeholder="Location (city, country, or remote)..."
                value={location}
                onChange={(e) => { setLocation(e.target.value); setPage(1); }}
              />
            </div>

            <button
              type="button"
              onClick={handleResetFilters}
              className="btn btn-secondary"
              title="Reset all filters"
            >
              <RotateCcw size={16} /> Reset
            </button>
          </div>
        </div>

        {/* Main Content Layout: Sidebar + Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '32px', alignItems: 'start' }}>
          
          {/* Filter Sidebar */}
          <aside className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '1.1rem' }}>
                <SlidersHorizontal size={18} color="var(--primary)" />
                <span>Filters</span>
              </div>
              <button
                type="button"
                onClick={handleResetFilters}
                style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
              >
                Clear all
              </button>
            </div>

            {/* Remote Work Checkbox */}
            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: 600, fontSize: '0.92rem' }}>
                <input
                  type="checkbox"
                  checked={isRemote}
                  onChange={(e) => { setIsRemote(e.target.checked); setPage(1); }}
                  style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
                />
                Remote Only Jobs
              </label>
            </div>

            {/* Category Filter */}
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-control"
                value={category}
                onChange={(e) => { setCategory(e.target.value); setPage(1); }}
              >
                <option value="">All Categories</option>
                {categoriesList.map((c, i) => (
                  <option key={i} value={c.category}>{c.category} ({c.count})</option>
                ))}
              </select>
            </div>

            {/* Job Type Filter */}
            <div className="form-group">
              <label className="form-label">Job Type</label>
              <select
                className="form-control"
                value={jobType}
                onChange={(e) => { setJobType(e.target.value); setPage(1); }}
              >
                <option value="">All Job Types</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Remote">Remote</option>
                <option value="Internship">Internship</option>
              </select>
            </div>

            {/* Experience Level */}
            <div className="form-group">
              <label className="form-label">Experience Level</label>
              <select
                className="form-control"
                value={experience}
                onChange={(e) => { setExperience(e.target.value); setPage(1); }}
              >
                <option value="">All Levels</option>
                <option value="Entry">Entry Level</option>
                <option value="Mid">Mid Level</option>
                <option value="Senior">Senior Level</option>
                <option value="Lead">Lead</option>
                <option value="Executive">Executive</option>
              </select>
            </div>

            {/* Min Salary Filter */}
            <div className="form-group">
              <label className="form-label">Minimum Salary</label>
              <select
                className="form-control"
                value={minSalary}
                onChange={(e) => { setMinSalary(e.target.value); setPage(1); }}
              >
                <option value="">Any Salary</option>
                <option value="40000">$40,000+ / yr</option>
                <option value="70000">$70,000+ / yr</option>
                <option value="100000">$100,000+ / yr</option>
                <option value="130000">$130,000+ / yr</option>
                <option value="150000">$150,000+ / yr</option>
              </select>
            </div>
          </aside>

          {/* Job Results Grid */}
          <main>
            {/* Sort & Count Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
              <div style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
                Showing <strong style={{ color: 'var(--text-main)' }}>{jobs.length}</strong> of{' '}
                <strong style={{ color: 'var(--text-main)' }}>{pagination.total}</strong> active jobs
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Sort by:</span>
                <select
                  className="form-control"
                  style={{ width: 'auto', padding: '6px 12px', fontSize: '0.9rem' }}
                  value={sort}
                  onChange={(e) => { setSort(e.target.value); setPage(1); }}
                >
                  <option value="newest">Newest First</option>
                  <option value="salary_high">Highest Salary</option>
                  <option value="salary_low">Lowest Salary</option>
                  <option value="deadline">Application Deadline</option>
                </select>
              </div>
            </div>

            {/* Job Cards */}
            {loading ? (
              <div className="page-loading-wrapper">
                <div className="spinner spinner-primary" />
                <p>Finding matching opportunities...</p>
              </div>
            ) : apiError ? (
              <div className="card" style={{ textAlign: 'center', padding: '48px 24px', borderColor: '#fca5a5', backgroundColor: '#fef2f2' }}>
                <div style={{ color: 'var(--danger)', fontWeight: 700, fontSize: '1.2rem', marginBottom: '8px' }}>
                  Backend / Database Disconnected
                </div>
                <p style={{ color: 'var(--text-muted)', maxWidth: '480px', margin: '0 auto 20px', fontSize: '0.92rem' }}>
                  {apiError}
                </p>
                <button
                  type="button"
                  onClick={() => { fetchCategories(); fetchJobs(); }}
                  className="btn btn-primary"
                >
                  <RotateCcw size={16} /> Retry Connection
                </button>
              </div>
            ) : jobs.length === 0 ? (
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
                  <Briefcase size={32} />
                </div>
                <h3 style={{ fontSize: '1.35rem', marginBottom: '8px' }}>No matching positions found</h3>
                <p style={{ color: 'var(--text-muted)', maxWidth: '420px', margin: '0 auto 24px' }}>
                  Try adjusting your search terms, broadening the location filter, or resetting your salary constraints.
                </p>
                <button type="button" onClick={handleResetFilters} className="btn btn-primary">
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid-2">
                {jobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            )}

            {/* Pagination Controls */}
            {pagination.total_pages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '48px' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={page <= 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                >
                  <ChevronLeft size={16} /> Previous
                </button>

                {Array.from({ length: pagination.total_pages }, (_, i) => i + 1).map((pNum) => (
                  <button
                    key={pNum}
                    type="button"
                    onClick={() => setPage(pNum)}
                    className={`btn btn-sm ${page === pNum ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ minWidth: '36px' }}
                  >
                    {pNum}
                  </button>
                ))}

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={page >= pagination.total_pages}
                  onClick={() => setPage(p => Math.min(pagination.total_pages, p + 1))}
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default AllJobs;
