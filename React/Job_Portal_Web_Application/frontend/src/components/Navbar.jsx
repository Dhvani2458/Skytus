import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notificationService, UPLOADS_BASE_URL } from '../services/api';
import {
  Briefcase,
  Search,
  Bell,
  User,
  LogOut,
  PlusCircle,
  Bookmark,
  FileText,
  Users,
  Shield,
  Menu,
  X,
  ChevronDown,
  Building2,
  CheckCircle2,
} from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const notifRef = useRef(null);
  const userMenuRef = useRef(null);

  // Close menus when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
    setNotificationsOpen(false);
  }, [location.pathname]);

  // Fetch notifications if user is logged in
  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchNotifications = async () => {
      try {
        const res = await notificationService.getNotifications();
        if (res.data.success) {
          setNotifications(res.data.notifications || []);
          setUnreadCount(res.data.unread_count || 0);
        }
      } catch (err) {
        // Silently fail if unauthenticated
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 20000); // Polling every 20s
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  // Click outside listener for dropdowns
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotificationsOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.is_read) {
      try {
        await notificationService.markRead(notif.id);
        setUnreadCount(prev => Math.max(0, prev - 1));
        setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, is_read: true } : n));
      } catch (err) {
        console.error(err);
      }
    }
    setNotificationsOpen(false);
    if (notif.link) {
      navigate(notif.link);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{
      backgroundColor: '#ffffff',
      borderBottom: '1px solid var(--border-subtle)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: 'var(--shadow-xs)'
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '72px' }}>
        
        {/* Brand Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--indigo) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            boxShadow: '0 4px 10px rgba(37, 99, 235, 0.3)'
          }}>
            <Briefcase size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', lineHeight: 1 }}>
              Job<span style={{ color: 'var(--primary)' }}>Sphere</span>
            </span>
            <span style={{ fontSize: '0.65rem', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Career Hub
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }} className="desktop-nav">
          <Link to="/jobs" style={{
            fontSize: '0.95rem',
            fontWeight: 600,
            color: location.pathname === '/jobs' ? 'var(--primary)' : 'var(--text-body)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <Search size={18} />
            Find Jobs
          </Link>

          {/* Role specific quick links */}
          {role === 'employer' && (
            <>
              <Link to="/employer/dashboard" style={{
                fontSize: '0.95rem',
                fontWeight: 600,
                color: location.pathname.startsWith('/employer/dashboard') ? 'var(--primary)' : 'var(--text-body)'
              }}>
                Dashboard
              </Link>
              <Link to="/employer/manage-jobs" style={{
                fontSize: '0.95rem',
                fontWeight: 600,
                color: location.pathname.startsWith('/employer/manage-jobs') ? 'var(--primary)' : 'var(--text-body)'
              }}>
                Manage Jobs
              </Link>
              <Link to="/employer/applicants" style={{
                fontSize: '0.95rem',
                fontWeight: 600,
                color: location.pathname.startsWith('/employer/applicants') ? 'var(--primary)' : 'var(--text-body)'
              }}>
                Applicants
              </Link>
            </>
          )}

          {role === 'job_seeker' && (
            <>
              <Link to="/job-seeker/dashboard" style={{
                fontSize: '0.95rem',
                fontWeight: 600,
                color: location.pathname.startsWith('/job-seeker/dashboard') ? 'var(--primary)' : 'var(--text-body)'
              }}>
                Dashboard
              </Link>
              <Link to="/job-seeker/applications" style={{
                fontSize: '0.95rem',
                fontWeight: 600,
                color: location.pathname.startsWith('/job-seeker/applications') ? 'var(--primary)' : 'var(--text-body)'
              }}>
                My Applications
              </Link>
              <Link to="/job-seeker/saved-jobs" style={{
                fontSize: '0.95rem',
                fontWeight: 600,
                color: location.pathname.startsWith('/job-seeker/saved-jobs') ? 'var(--primary)' : 'var(--text-body)'
              }}>
                Saved Jobs
              </Link>
            </>
          )}

          {role === 'admin' && (
            <>
              <Link to="/admin/dashboard" style={{
                fontSize: '0.95rem',
                fontWeight: 600,
                color: location.pathname === '/admin/dashboard' ? 'var(--primary)' : 'var(--text-body)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                <Shield size={16} />
                Admin Panel
              </Link>
              <Link to="/admin/users" style={{
                fontSize: '0.95rem',
                fontWeight: 600,
                color: location.pathname === '/admin/users' ? 'var(--primary)' : 'var(--text-body)'
              }}>
                Users
              </Link>
              <Link to="/admin/jobs" style={{
                fontSize: '0.95rem',
                fontWeight: 600,
                color: location.pathname === '/admin/jobs' ? 'var(--primary)' : 'var(--text-body)'
              }}>
                Job Moderation
              </Link>
            </>
          )}
        </div>

        {/* Right side actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          
          {/* Post a Job button (for employers or visitors) */}
          {role === 'employer' ? (
            <Link to="/employer/post-job" className="btn btn-primary btn-sm" style={{ gap: '6px' }}>
              <PlusCircle size={16} />
              Post a Job
            </Link>
          ) : !isAuthenticated ? (
            <Link to="/register?role=employer" className="btn btn-outline btn-sm" style={{ display: 'none' }}>
              Employer Sign In
            </Link>
          ) : null}

          {isAuthenticated ? (
            <>
              {/* Notifications Dropdown */}
              <div style={{ position: 'relative' }} ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  style={{
                    background: 'var(--bg-muted)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                    width: '40px',
                    height: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    position: 'relative',
                    color: 'var(--text-main)'
                  }}
                  title="Notifications"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span style={{
                      position: 'absolute',
                      top: '-4px',
                      right: '-4px',
                      background: 'var(--danger)',
                      color: '#ffffff',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      minWidth: '18px',
                      height: '18px',
                      borderRadius: '9px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0 4px',
                      boxShadow: '0 2px 4px rgba(239, 68, 68, 0.4)'
                    }}>
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notificationsOpen && (
                  <div style={{
                    position: 'absolute',
                    right: 0,
                    top: '48px',
                    width: '320px',
                    backgroundColor: '#ffffff',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    boxShadow: 'var(--shadow-xl)',
                    zIndex: 200,
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid var(--border-subtle)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      backgroundColor: 'var(--bg-muted)'
                    }}>
                      <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>Notifications</span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--primary)',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>
                    <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                      {notifications.length === 0 ? (
                        <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                          No notifications yet.
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif.id}
                            onClick={() => handleNotificationClick(notif)}
                            style={{
                              padding: '12px 16px',
                              borderBottom: '1px solid var(--border-subtle)',
                              cursor: 'pointer',
                              backgroundColor: notif.is_read ? '#ffffff' : 'var(--primary-light)',
                              transition: 'var(--transition)'
                            }}
                          >
                            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>
                              {notif.title}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-body)', lineHeight: 1.4 }}>
                              {notif.message}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Dropdown */}
              <div style={{ position: 'relative' }} ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    background: 'var(--bg-muted)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-full)',
                    padding: '4px 12px 4px 6px',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'var(--primary)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.85rem'
                  }}>
                    {user.first_name ? user.first_name[0].toUpperCase() : 'U'}
                  </div>
                  <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', lineHeight: 1.2 }}>
                      {user.first_name} {user.last_name}
                    </span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                      {user.role.replace('_', ' ')}
                    </span>
                  </div>
                  <ChevronDown size={14} color="var(--text-muted)" />
                </button>

                {userDropdownOpen && (
                  <div style={{
                    position: 'absolute',
                    right: 0,
                    top: '46px',
                    width: '220px',
                    backgroundColor: '#ffffff',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    boxShadow: 'var(--shadow-xl)',
                    zIndex: 200,
                    overflow: 'hidden',
                    padding: '8px 0'
                  }}>
                    {role === 'job_seeker' && (
                      <>
                        <Link to="/job-seeker/dashboard" style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '10px 16px',
                          fontSize: '0.88rem',
                          color: 'var(--text-main)'
                        }}>
                          <Briefcase size={16} color="var(--primary)" />
                          Dashboard
                        </Link>
                        <Link to="/job-seeker/profile" style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '10px 16px',
                          fontSize: '0.88rem',
                          color: 'var(--text-main)'
                        }}>
                          <User size={16} color="var(--primary)" />
                          My Profile & Resume
                        </Link>
                        <Link to="/job-seeker/applications" style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '10px 16px',
                          fontSize: '0.88rem',
                          color: 'var(--text-main)'
                        }}>
                          <FileText size={16} color="var(--primary)" />
                          My Applications
                        </Link>
                        <Link to="/job-seeker/saved-jobs" style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '10px 16px',
                          fontSize: '0.88rem',
                          color: 'var(--text-main)'
                        }}>
                          <Bookmark size={16} color="var(--primary)" />
                          Saved Jobs
                        </Link>
                      </>
                    )}

                    {role === 'employer' && (
                      <>
                        <Link to="/employer/dashboard" style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '10px 16px',
                          fontSize: '0.88rem',
                          color: 'var(--text-main)'
                        }}>
                          <Briefcase size={16} color="var(--primary)" />
                          Employer Dashboard
                        </Link>
                        <Link to="/employer/manage-jobs" style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '10px 16px',
                          fontSize: '0.88rem',
                          color: 'var(--text-main)'
                        }}>
                          <FileText size={16} color="var(--primary)" />
                          Manage Jobs
                        </Link>
                        <Link to="/employer/applicants" style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '10px 16px',
                          fontSize: '0.88rem',
                          color: 'var(--text-main)'
                        }}>
                          <Users size={16} color="var(--primary)" />
                          View Applicants
                        </Link>
                        <Link to="/employer/profile" style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '10px 16px',
                          fontSize: '0.88rem',
                          color: 'var(--text-main)'
                        }}>
                          <Building2 size={16} color="var(--primary)" />
                          Company Profile
                        </Link>
                      </>
                    )}

                    {role === 'admin' && (
                      <>
                        <Link to="/admin/dashboard" style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '10px 16px',
                          fontSize: '0.88rem',
                          color: 'var(--text-main)'
                        }}>
                          <Shield size={16} color="var(--primary)" />
                          Admin Dashboard
                        </Link>
                        <Link to="/admin/users" style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '10px 16px',
                          fontSize: '0.88rem',
                          color: 'var(--text-main)'
                        }}>
                          <Users size={16} color="var(--primary)" />
                          User Management
                        </Link>
                        <Link to="/admin/jobs" style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '10px 16px',
                          fontSize: '0.88rem',
                          color: 'var(--text-main)'
                        }}>
                          <Briefcase size={16} color="var(--primary)" />
                          Job Management
                        </Link>
                      </>
                    )}

                    <div style={{ borderTop: '1px solid var(--border-subtle)', margin: '6px 0' }} />

                    <button
                      type="button"
                      onClick={handleLogout}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '10px 16px',
                        fontSize: '0.88rem',
                        color: 'var(--danger)',
                        background: 'none',
                        border: 'none',
                        width: '100%',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <LogOut size={16} />
                      Log Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Log In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}

          {/* Mobile menu hamburger toggle */}
          <button
            type="button"
            className="mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              display: 'none',
              background: 'none',
              border: 'none',
              color: 'var(--text-main)',
              cursor: 'pointer'
            }}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div style={{
          backgroundColor: '#ffffff',
          borderTop: '1px solid var(--border-subtle)',
          padding: '16px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          <Link to="/jobs" style={{ fontWeight: 600, padding: '8px 0' }}>Find Jobs</Link>
          {role === 'employer' && (
            <>
              <Link to="/employer/dashboard" style={{ fontWeight: 600, padding: '8px 0' }}>Employer Dashboard</Link>
              <Link to="/employer/post-job" style={{ fontWeight: 600, padding: '8px 0' }}>Post a Job</Link>
              <Link to="/employer/manage-jobs" style={{ fontWeight: 600, padding: '8px 0' }}>Manage Jobs</Link>
              <Link to="/employer/applicants" style={{ fontWeight: 600, padding: '8px 0' }}>Applicants</Link>
            </>
          )}
          {role === 'job_seeker' && (
            <>
              <Link to="/job-seeker/dashboard" style={{ fontWeight: 600, padding: '8px 0' }}>Dashboard</Link>
              <Link to="/job-seeker/applications" style={{ fontWeight: 600, padding: '8px 0' }}>My Applications</Link>
              <Link to="/job-seeker/saved-jobs" style={{ fontWeight: 600, padding: '8px 0' }}>Saved Jobs</Link>
              <Link to="/job-seeker/profile" style={{ fontWeight: 600, padding: '8px 0' }}>Profile & Resume</Link>
            </>
          )}
          {role === 'admin' && (
            <>
              <Link to="/admin/dashboard" style={{ fontWeight: 600, padding: '8px 0' }}>Admin Dashboard</Link>
              <Link to="/admin/users" style={{ fontWeight: 600, padding: '8px 0' }}>User Management</Link>
              <Link to="/admin/jobs" style={{ fontWeight: 600, padding: '8px 0' }}>Job Management</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
