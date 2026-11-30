import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { SkeletonStat, SkeletonCard } from '../components/common/Skeleton';

const Dashboard = () => {
  const { user, isRecruiter } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, [isRecruiter]);

  const fetchStats = async () => {
    try {
      const endpoint = isRecruiter ? '/dashboard/recruiter' : '/dashboard/candidate';
      const { data } = await API.get(endpoint);
      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Stats error:', error);
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  // ============ LOADING SKELETON ============
  if (loading) {
    return (
      <div className="dashboard">
        <div className="card">
          <div className="skeleton-line skeleton-title" style={{ width: '250px' }}></div>
        </div>
        <div className="stats-grid">
          <SkeletonStat />
          <SkeletonStat />
          <SkeletonStat />
          <SkeletonStat />
          <SkeletonStat />
          <SkeletonStat />
        </div>
        <div className="dashboard-grid">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (isRecruiter) {
    return <RecruiterStats stats={stats} user={user} />;
  }

  return <CandidateStats stats={stats} user={user} />;
};

// ============ CANDIDATE DASHBOARD ============
const CandidateStats = ({ stats, user }) => {
  if (!stats) return <div className="loading-spinner">No data available</div>;

  return (
    <div className="dashboard">
      {/* Welcome */}
      <div className="card">
        <h1 className="card-title">🚀 Welcome back, {user?.name}!</h1>
        <p>Here's an overview of your job search progress</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <StatCard
          icon="📄"
          title="Resume Status"
          value={stats.resume.hasResume ? 'Uploaded' : 'Not Uploaded'}
          subtitle={stats.resume.hasResume ? `${stats.resume.skillsCount} skills detected` : 'Upload to get started'}
          color="#4fc3f7"
        />
        <StatCard
          icon="🎯"
          title="ATS Score"
          value={stats.resume.atsScore ? `${stats.resume.atsScore}%` : 'N/A'}
          subtitle={stats.resume.atsScore ? 'Resume compatibility' : 'Upload resume to check'}
          color="#10b981"
        />
        <StatCard
          icon="📊"
          title="Applications"
          value={stats.applications.total}
          subtitle={`${stats.applications.pending} pending`}
          color="#f59e0b"
        />
        <StatCard
          icon="⭐"
          title="Saved Jobs"
          value={stats.savedJobs}
          subtitle="Jobs you saved"
          color="#8b5cf6"
        />
        <StatCard
          icon="🎯"
          title="Job Matches"
          value={stats.jobMatches}
          subtitle="AI matched jobs"
          color="#ec4899"
        />
        <StatCard
          icon="✅"
          title="Shortlisted"
          value={stats.applications.shortlisted}
          subtitle="Interviews pending"
          color="#06b6d4"
        />
      </div>

      {/* Two Column Layout */}
      <div className="dashboard-grid">
        {/* Recent Applications */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3>📋 Recent Applications</h3>
            <Link to="/applications" className="btn-secondary" style={{ fontSize: '0.85rem', padding: '0.4rem 1rem' }}>
              View All
            </Link>
          </div>
          {stats.recentApplications.length === 0 ? (
            <p style={{ color: '#888' }}>No applications yet. Start applying!</p>
          ) : (
            <div className="list">
              {stats.recentApplications.map((app) => (
                <div key={app._id} className="list-item">
                  <div>
                    <strong>{app.jobId?.title || 'Unknown Job'}</strong>
                    <br />
                    <small style={{ color: '#888' }}>
                      {app.jobId?.company} • {app.jobId?.location}
                    </small>
                  </div>
                  <StatusBadge status={app.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recommended Jobs */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3>🎯 Recommended Jobs</h3>
            <Link to="/jobs" className="btn-secondary" style={{ fontSize: '0.85rem', padding: '0.4rem 1rem' }}>
              Browse All
            </Link>
          </div>
          {stats.recommendedJobs.length === 0 ? (
            <p style={{ color: '#888' }}>No recommendations yet</p>
          ) : (
            <div className="list">
              {stats.recommendedJobs.map((job) => (
                <div key={job._id} className="list-item">
                  <div>
                    <Link to={`/jobs/${job._id}`} style={{ color: '#4fc3f7', textDecoration: 'none' }}>
                      <strong>{job.title}</strong>
                    </Link>
                    <br />
                    <small style={{ color: '#888' }}>
                      {job.company} • {job.location}
                    </small>
                  </div>
                  <span className="badge">{job.type}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3>⚡ Quick Actions</h3>
        <div className="quick-actions">
          <Link to="/resume" className="btn-primary">📄 Upload Resume</Link>
          <Link to="/jobs" className="btn-primary">💼 Browse Jobs</Link>
          <Link to="/saved" className="btn-primary">⭐ Saved Jobs</Link>
          <Link to="/applications" className="btn-primary">📋 My Applications</Link>
        </div>
      </div>
    </div>
  );
};

// ============ RECRUITER DASHBOARD ============
const RecruiterStats = ({ stats, user }) => {
  if (!stats) return <div className="loading-spinner">No data available</div>;

  return (
    <div className="dashboard">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', alignItems: 'center' }}>
          <div>
            <h1 className="card-title">📊 Recruiter Dashboard</h1>
            <p>Welcome back, {user?.name}!</p>
          </div>
          <Link to="/post-job" className="btn-primary">+ Post New Job</Link>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard icon="💼" title="Total Jobs" value={stats.jobs.total} subtitle={`${stats.jobs.active} active`} color="#4fc3f7" />
        <StatCard icon="👁️" title="Total Views" value={stats.jobs.totalViews} subtitle="Job views" color="#8b5cf6" />
        <StatCard icon="📋" title="Applications" value={stats.applications.total} subtitle="Total received" color="#f59e0b" />
        <StatCard icon="⏳" title="Pending" value={stats.applications.pending} subtitle="Need review" color="#ec4899" />
        <StatCard icon="✅" title="Shortlisted" value={stats.applications.shortlisted} subtitle="Candidates" color="#10b981" />
        <StatCard icon="🎉" title="Hired" value={stats.applications.hired} subtitle="Success" color="#06b6d4" />
      </div>

      <div className="card">
        <h3>📋 Recent Applications</h3>
        {stats.recentApplications.length === 0 ? (
          <p style={{ color: '#888' }}>No applications yet</p>
        ) : (
          <div className="list">
            {stats.recentApplications.map((app) => (
              <div key={app._id} className="list-item">
                <div>
                  <strong>{app.userId?.name}</strong> applied for <strong>{app.jobId?.title}</strong>
                  <br />
                  <small style={{ color: '#888' }}>{app.userId?.email}</small>
                </div>
                <StatusBadge status={app.status} />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <Link to="/recruiter/dashboard" className="btn-primary">Go to Full Dashboard</Link>
      </div>
    </div>
  );
};

// ============ HELPER COMPONENTS ============
const StatCard = ({ icon, title, value, subtitle, color }) => (
  <div className="stat-card" style={{ borderTop: `4px solid ${color}` }}>
    <div className="stat-icon" style={{ fontSize: '1.8rem' }}>{icon}</div>
    <div className="stat-content">
      <p className="stat-title">{title}</p>
      <h2 className="stat-value" style={{ color }}>{value}</h2>
      <p className="stat-subtitle">{subtitle}</p>
    </div>
  </div>
);

const StatusBadge = ({ status }) => {
  const colors = {
    Pending: { bg: '#fff3cd', color: '#856404' },
    Reviewed: { bg: '#cce5ff', color: '#004085' },
    Shortlisted: { bg: '#d4edda', color: '#155724' },
    Rejected: { bg: '#f8d7da', color: '#721c24' },
    Hired: { bg: '#d1e7dd', color: '#0f5132' }
  };
  const style = colors[status] || { bg: '#e0e0e0', color: '#333' };
  
  return (
    <span style={{
      padding: '0.25rem 0.8rem',
      borderRadius: '20px',
      fontSize: '0.75rem',
      fontWeight: '600',
      background: style.bg,
      color: style.color,
      whiteSpace: 'nowrap'
    }}>
      {status}
    </span>
  );
};

export default Dashboard;