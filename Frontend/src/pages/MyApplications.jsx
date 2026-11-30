import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';
import EmptyState from '../components/common/EmptyState';
import { SkeletonCard } from '../components/common/Skeleton';

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const { data } = await API.get('/applications/my');
      if (data.success) {
        setApplications(data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  const filtered = filter === 'All'
    ? applications
    : applications.filter(app => app.status === filter);

  // ============ LOADING SKELETON ============
  if (loading) {
    return (
      <div className="applications-page">
        <div className="card">
          <div className="skeleton-line skeleton-title" style={{ width: '200px' }}></div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  return (
    <div className="applications-page">
      <div className="card">
        <h1 className="card-title">📋 My Applications</h1>
        <p>Track all your job applications in one place</p>
      </div>

      {/* Filter Tabs */}
      <div className="filter-tabs">
        {['All', 'Pending', 'Reviewed', 'Shortlisted', 'Rejected', 'Hired'].map(status => (
          <button
            key={status}
            className={`filter-tab ${filter === status ? 'active' : ''}`}
            onClick={() => setFilter(status)}
          >
            {status}
            <span className="count">
              {status === 'All' ? applications.length : applications.filter(a => a.status === status).length}
            </span>
          </button>
        ))}
      </div>

      {/* Applications List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon="📭"
          title="No applications found"
          description={
            filter === 'All'
              ? 'Start applying to jobs to see them here'
              : `No ${filter.toLowerCase()} applications yet`
          }
          actionText="Browse Jobs"
          actionLink="/jobs"
        />
      ) : (
        <div className="applications-list">
          {filtered.map((app) => (
            <div key={app._id} className="application-card">
              <div className="application-content">
                <div className="application-info">
                  <h3>{app.jobId?.title || 'Unknown Job'}</h3>
                  <p><strong>Company:</strong> {app.jobId?.company}</p>
                  <p><strong>Location:</strong> {app.jobId?.location}</p>
                  <p><strong>Applied:</strong> {new Date(app.appliedAt).toLocaleString()}</p>
                  {app.notes && (
                    <p className="recruiter-notes">
                      <strong>Recruiter Notes:</strong> {app.notes}
                    </p>
                  )}
                </div>
                <div className="application-actions">
                  <StatusBadge status={app.status} />
                  {app.jobId?._id && (
                    <Link to={`/jobs/${app.jobId._id}`} className="btn-secondary">
                      View Job
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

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
    <span
      className="status-badge"
      style={{ background: style.bg, color: style.color }}
    >
      {status}
    </span>
  );
};

export default MyApplications;