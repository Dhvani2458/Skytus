import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { jobService, UPLOADS_BASE_URL } from '../services/api';
import JobCard from '../components/JobCard';
import {
  Search,
  MapPin,
  Briefcase,
  Building2,
  TrendingUp,
  Users,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Zap,
  ShieldCheck,
  Award,
  Layers
} from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();

  // Search states
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('');

  // Data states
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [topCompanies, setTopCompanies] = useState([]);
  const [platformStats, setPlatformStats] = useState({
    total_jobs: 0,
    total_companies: 0,
    total_job_seekers: 0,
    total_applications: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [jobsRes, catsRes, compRes, statsRes] = await Promise.all([
          jobService.getFeaturedJobs(6),
          jobService.getCategories(),
          jobService.getTopCompanies(),
          jobService.getPlatformStats()
        ]);

        if (jobsRes.data.success) setFeaturedJobs(jobsRes.data.jobs || []);
        if (catsRes.data.success) setCategories(catsRes.data.categories || []);
        if (compRes.data.success) setTopCompanies(compRes.data.companies || []);
        if (statsRes.data.success) setPlatformStats(statsRes.data.stats || {});
      } catch (err) {
        console.error('Failed to load home data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword) params.append('keyword', keyword);
    if (location) params.append('location', location);
    if (category) params.append('category', category);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section style={{
        background: 'linear-gradient(180deg, #eff6ff 0%, #ffffff 100%)',
        padding: '72px 0 80px',
        borderBottom: '1px solid var(--border-subtle)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Subtle decorative background glow */}
        <div style={{
          position: 'absolute',
          top: '-150px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '700px',
          height: '400px',
          background: 'radial-gradient(circle, rgba(79, 70, 229, 0.12) 0%, rgba(37, 99, 235, 0.03) 70%, transparent 100%)',
          pointerEvents: 'none',
          borderRadius: '50%'
        }} />

        <div className="container" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          
          {/* Top Pill */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'var(--primary-light)',
            color: 'var(--primary-dark)',
            padding: '6px 16px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.85rem',
            fontWeight: 700,
            marginBottom: '24px',
            border: '1px solid var(--primary-border)'
          }}>
            <Sparkles size={16} color="var(--primary)" />
            <span>Discover Over 1,000+ Verified Careers</span>
          </div>

          {/* Headline */}
          <h1 style={{
            fontSize: '3.25rem',
            fontWeight: 800,
            color: 'var(--text-main)',
            maxWidth: '850px',
            margin: '0 auto 20px',
            lineHeight: 1.18,
            letterSpacing: '-0.03em'
          }}>
            Find Your Dream Career with <span style={{
              background: 'linear-gradient(135deg, var(--primary) 0%, var(--violet) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>JobSphere</span>
          </h1>

          <p style={{
            fontSize: '1.2rem',
            color: 'var(--text-muted)',
            maxWidth: '650px',
            margin: '0 auto 40px',
            lineHeight: 1.6
          }}>
            The premier talent platform connecting world-class software engineers, product designers, and innovators with leading global enterprises.
          </p>

          {/* Live Search Bar Card */}
          <form onSubmit={handleSearchSubmit} style={{
            backgroundColor: '#ffffff',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-xl)',
            border: '1px solid var(--border-subtle)',
            padding: '12px',
            maxWidth: '920px',
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: '1.4fr 1.2fr 1fr auto',
            gap: '12px',
            alignItems: 'center'
          }}>
            {/* Keyword Input */}
            <div className="input-icon-wrapper">
              <Search className="input-icon" size={18} />
              <input
                type="text"
                className="form-control"
                placeholder="Job title, keywords, or company..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                style={{ border: 'none', background: 'var(--bg-muted)' }}
              />
            </div>

            {/* Location Input */}
            <div className="input-icon-wrapper">
              <MapPin className="input-icon" size={18} />
              <input
                type="text"
                className="form-control"
                placeholder="City, State, or 'Remote'..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                style={{ border: 'none', background: 'var(--bg-muted)' }}
              />
            </div>

            {/* Category Select */}
            <div className="input-icon-wrapper">
              <Briefcase className="input-icon" size={18} />
              <select
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{ border: 'none', background: 'var(--bg-muted)' }}
              >
                <option value="">All Categories</option>
                {categories.map((c, i) => (
                  <option key={i} value={c.category}>{c.category}</option>
                ))}
              </select>
            </div>

            {/* Submit Button */}
            <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px' }}>
              Search Jobs
            </button>
          </form>

          {/* Quick Search Tag Pills */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            marginTop: '24px',
            flexWrap: 'wrap',
            fontSize: '0.85rem'
          }}>
            <span style={{ color: 'var(--text-light)', fontWeight: 600 }}>Popular Searches:</span>
            {['React Developer', 'Python Flask', 'UI/UX Designer', 'Machine Learning', 'Remote'].map((term, i) => (
              <button
                key={i}
                type="button"
                onClick={() => { setKeyword(term); navigate(`/jobs?keyword=${encodeURIComponent(term)}`); }}
                style={{
                  background: 'none',
                  border: '1px solid var(--border-subtle)',
                  padding: '4px 12px',
                  borderRadius: 'var(--radius-full)',
                  cursor: 'pointer',
                  color: 'var(--text-body)',
                  backgroundColor: '#ffffff',
                  fontSize: '0.82rem',
                  transition: 'var(--transition)'
                }}
              >
                {term}
              </button>
            ))}
          </div>

        </div>
      </section>

      {/* 2. STATS SECTION */}
      <section style={{ padding: '48px 0', backgroundColor: '#ffffff', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '24px',
            textAlign: 'center'
          }}>
            <div style={{ padding: '16px' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '4px' }}>
                {platformStats.total_jobs}+
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.95rem', fontWeight: 600 }}>
                Live Job Listings
              </div>
            </div>

            <div style={{ padding: '16px' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--indigo)', marginBottom: '4px' }}>
                {platformStats.total_companies}+
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.95rem', fontWeight: 600 }}>
                Verified Companies
              </div>
            </div>

            <div style={{ padding: '16px' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--violet)', marginBottom: '4px' }}>
                {platformStats.total_job_seekers}+
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.95rem', fontWeight: 600 }}>
                Active Job Seekers
              </div>
            </div>

            <div style={{ padding: '16px' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--success)', marginBottom: '4px' }}>
                {platformStats.total_applications}+
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.95rem', fontWeight: 600 }}>
                Applications Submitted
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. POPULAR CATEGORIES */}
      <section style={{ padding: '80px 0', backgroundColor: 'var(--bg-main)' }}>
        <div className="container">
          <div className="section-title">
            <h2>Explore by Category</h2>
            <p>Browse through hundreds of job postings across all major sectors and industries.</p>
          </div>

          <div className="grid-4">
            {categories.map((c, idx) => (
              <div
                key={idx}
                className="card card-interactive"
                onClick={() => navigate(`/jobs?category=${encodeURIComponent(c.category)}`)}
                style={{
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '20px'
                }}
              >
                <div style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '12px',
                  backgroundColor: 'var(--primary-light)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Layers size={24} />
                </div>
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '4px' }}>
                    {c.category}
                  </h4>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {c.count} active {c.count === 1 ? 'position' : 'positions'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '40px' }}>
            <Link to="/jobs" className="btn btn-secondary">
              View All Categories <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. FEATURED JOBS */}
      <section style={{ padding: '80px 0', backgroundColor: '#ffffff', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '48px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
                Handpicked Openings
              </div>
              <h2>Featured Opportunities</h2>
            </div>
            <Link to="/jobs" className="btn btn-outline">
              Explore All Jobs <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="page-loading-wrapper">
              <div className="spinner spinner-primary" />
              <p>Loading featured jobs...</p>
            </div>
          ) : featuredJobs.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
              <p style={{ color: 'var(--text-muted)' }}>No featured jobs available right now.</p>
            </div>
          ) : (
            <div className="grid-3">
              {featuredJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. TOP HIRING COMPANIES */}
      <section style={{ padding: '80px 0', backgroundColor: 'var(--bg-main)' }}>
        <div className="container">
          <div className="section-title">
            <h2>Top Hiring Companies</h2>
            <p>Join world-class engineering, design, and product organizations actively seeking exceptional candidates.</p>
          </div>

          <div className="grid-3">
            {topCompanies.map((comp) => (
              <div key={comp.id} className="card card-interactive" style={{ textAlign: 'center', padding: '32px 24px' }}>
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '16px',
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--border-subtle)',
                  boxShadow: 'var(--shadow-sm)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                  fontWeight: 800,
                  fontSize: '1.5rem',
                  color: 'var(--primary)'
                }}>
                  {comp.company_name ? comp.company_name.charAt(0) : 'C'}
                </div>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '6px' }}>{comp.company_name}</h3>
                <span className="badge badge-neutral" style={{ marginBottom: '12px' }}>{comp.industry || 'Technology'}</span>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px', minHeight: '40px', lineHeight: 1.5 }}>
                  {comp.company_description ? comp.company_description.substring(0, 85) + '...' : 'Global leader building innovative technology solutions.'}
                </p>
                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>
                    {comp.active_jobs} open positions
                  </span>
                  <Link to={`/jobs?keyword=${encodeURIComponent(comp.company_name)}`} className="btn btn-secondary btn-sm">
                    View Jobs
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS */}
      <section style={{ padding: '80px 0', backgroundColor: '#ffffff', borderTop: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div className="section-title">
            <h2>How JobSphere Works</h2>
            <p>Streamlined, modern recruitment workflows engineered for candidate speed and employer clarity.</p>
          </div>

          <div className="grid-3" style={{ marginTop: '32px' }}>
            <div className="card" style={{ padding: '32px 24px', textAlign: 'center' }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-light)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
                fontWeight: 800,
                fontSize: '1.25rem'
              }}>
                1
              </div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>Create Your Profile</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Sign up in seconds, showcase your skills, upload your professional resume, and curate your public portfolio.
              </p>
            </div>

            <div className="card" style={{ padding: '32px 24px', textAlign: 'center' }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                backgroundColor: 'var(--indigo-light)',
                color: 'var(--indigo)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
                fontWeight: 800,
                fontSize: '1.25rem'
              }}>
                2
              </div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>Apply with 1 Click</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Search high-impact roles, filter by remote status and salary, and submit your application with a tailored cover letter.
              </p>
            </div>

            <div className="card" style={{ padding: '32px 24px', textAlign: 'center' }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                backgroundColor: 'var(--success-bg)',
                color: 'var(--success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
                fontWeight: 800,
                fontSize: '1.25rem'
              }}>
                3
              </div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>Track Progress</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Receive real-time notifications when employers review, shortlist, or schedule interview rounds for your application.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CALL TO ACTION BANNER */}
      <section style={{
        padding: '80px 0',
        background: 'linear-gradient(135deg, #1e3a8a 0%, #312e81 100%)',
        color: '#ffffff'
      }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ color: '#ffffff', fontSize: '2.5rem', marginBottom: '16px' }}>
            Ready to Take Your Next Career Leap?
          </h2>
          <p style={{ color: '#e0e7ff', fontSize: '1.15rem', maxWidth: '600px', margin: '0 auto 36px' }}>
            Join thousands of professionals already discovering high-growth engineering, product, and leadership roles.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <Link to="/register?role=job_seeker" className="btn btn-lg" style={{ backgroundColor: '#ffffff', color: 'var(--primary-dark)', fontWeight: 700 }}>
              Join as a Job Seeker
            </Link>
            <Link to="/register?role=employer" className="btn btn-outline btn-lg" style={{ color: '#ffffff', borderColor: '#ffffff' }}>
              Hire Top Talent
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
