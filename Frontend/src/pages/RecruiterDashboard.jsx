import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const RecruiterDashboard = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const targetJobId = searchParams.get('jobId');
  
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState({});
  const [highlightedJob, setHighlightedJob] = useState(null);
  const [expandedJob, setExpandedJob] = useState(null);
  
  const jobRefs = useRef({});

  useEffect(() => {
    if (user?.role === 'recruiter') {
      fetchMyJobs();
    }
  }, [user]);

  // ✅ Scroll to specific job after data loads
  useEffect(() => {
    if (targetJobId && jobs.length > 0) {
      setHighlightedJob(targetJobId);
      setExpandedJob(targetJobId); // Auto-expand applications
      
      // Wait for DOM to render then scroll
      setTimeout(() => {
        const jobElement = jobRefs.current[targetJobId];
        if (jobElement) {
          jobElement.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'center' 
          });
          
          // Remove highlight after 3 seconds
          setTimeout(() => setHighlightedJob(null), 3000);
        }
      }, 500);
    }
  }, [targetJobId, jobs]);

  const fetchMyJobs = async () => {
    try {
      const { data } = await API.get('/jobs/recruiter/my-jobs');
      if (data.success) {
        setJobs(data.data);
        // Fetch applications for each job
        data.data.forEach(job => {
          fetchApplications(job._id);
        });
      }
    } catch (error) {
      toast.error('Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  const fetchApplications = async (jobId) => {
    try {
      const { data } = await API.get(`/applications/job/${jobId}`);
      if (data.success) {
        setApplications(prev => ({
          ...prev,
          [jobId]: data.data
        }));
      }
    } catch (error) {
      console.error('Failed to fetch applications:', error);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;
    
    try {
      const { data } = await API.delete(`/jobs/${jobId}`);
      if (data.success) {
        toast.success('Job deleted successfully');
        fetchMyJobs();
      }
    } catch (error) {
      toast.error('Failed to delete job');
    }
  };

  const handleUpdateStatus = async (applicationId, status) => {
    try {
      const { data } = await API.put(`/applications/${applicationId}/status`, { status });
      if (data.success) {
        toast.success(`Application ${status.toLowerCase()}!`);
        fetchMyJobs();
      }
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const toggleApplications = (jobId) => {
    setExpandedJob(prev => prev === jobId ? null : jobId);
  };

  if (loading) {
    return <div className="loading-spinner">Loading...</div>;
  }

  return (
    <div className="recruiter-dashboard">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
          <h1 className="card-title">📊 Recruiter Dashboard</h1>
          <Link to="/post-job" className="btn-primary">+ Post New Job</Link>
        </div>
        <p>Welcome back, {user?.name}!</p>
        
        {/* ✅ Info banner if targeting specific job */}
        {targetJobId && (
          <div className="target-job-banner">
            🎯 Viewing applications for a specific job
            <Link to="/recruiter/dashboard" className="clear-target">
              View All Jobs
            </Link>
          </div>
        )}
      </div>

      {jobs.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
          <h3 style={{ marginBottom: '1rem', color: '#555' }}>
            📭 You haven't posted any jobs yet.
          </h3>
          <p style={{ marginBottom: '1.5rem', color: '#888' }}>
            Start by posting your first job opening to attract candidates.
          </p>
          <Link 
            to="/post-job" 
            className="btn-primary"
            style={{ display: 'inline-block', padding: '0.8rem 2rem' }}
          >
            + Post Your First Job
          </Link>
        </div>
      ) : (
        jobs.map((job) => {
          const jobApplications = applications[job._id] || [];
          const isHighlighted = highlightedJob === job._id;
          const isExpanded = expandedJob === job._id;
          const hasApplications = jobApplications.length > 0;

          return (
            <div 
              key={job._id} 
              className={`card ${isHighlighted ? 'highlighted-job' : ''}`}
              ref={(el) => (jobRefs.current[job._id] = el)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ flex: 1, minWidth: '250px' }}>
                  <h3>{job.title}</h3>
                  <p><strong>Company:</strong> {job.company}</p>
                  <p><strong>Location:</strong> {job.location}</p>
                  <p><strong>Type:</strong> {job.type}</p>
                  
                  {/* ✅ Applications button with count */}
                  <button
                    className={`applications-toggle ${hasApplications ? 'has-apps' : ''}`}
                    onClick={() => toggleApplications(job._id)}
                  >
                    📋 {hasApplications ? `${jobApplications.length} Application${jobApplications.length > 1 ? 's' : ''}` : 'No Applications'}
                    <span className={`expand-arrow ${isExpanded ? 'open' : ''}`}>▼</span>
                  </button>
                  
                  <p><strong>Views:</strong> {job.views || 0}</p>
                  <p><strong>Status:</strong> {job.isActive ? '✅ Active' : '❌ Inactive'}</p>
                </div>
                
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <Link to={`/jobs/${job._id}`} className="btn-secondary">View</Link>
                  <Link to={`/edit-job/${job._id}`} className="btn-primary">Edit</Link>
                  <button className="btn-danger" onClick={() => handleDeleteJob(job._id)}>Delete</button>
                </div>
              </div>

              {/* ✅ Applications Section - Only show if expanded */}
              {isExpanded && hasApplications && (
                <div className="applications-section">
                  <h4>📋 Applications ({jobApplications.length})</h4>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '0.5rem' }}>
                      <thead>
                        <tr style={{ background: 'var(--bg-tertiary)' }}>
                          <th style={{ padding: '0.75rem', textAlign: 'left' }}>Candidate</th>
                          <th style={{ padding: '0.75rem', textAlign: 'left' }}>Applied</th>
                          <th style={{ padding: '0.75rem', textAlign: 'left' }}>Status</th>
                          <th style={{ padding: '0.75rem', textAlign: 'left' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {jobApplications.map((app) => (
                          <tr key={app._id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                            <td style={{ padding: '0.75rem' }}>
                              <strong>{app.userId?.name || 'Unknown'}</strong>
                              <br />
                              <small style={{ color: 'var(--text-muted)' }}>{app.userId?.email}</small>
                            </td>
                            <td style={{ padding: '0.75rem' }}>
                              {new Date(app.appliedAt).toLocaleDateString()}
                            </td>
                            <td style={{ padding: '0.75rem' }}>
                              <StatusBadge status={app.status} />
                            </td>
                            <td style={{ padding: '0.75rem' }}>
                              <select
                                value={app.status}
                                onChange={(e) => handleUpdateStatus(app._id, e.target.value)}
                                className="status-select"
                              >
                                <option value="Pending">Pending</option>
                                <option value="Reviewed">Reviewed</option>
                                <option value="Shortlisted">Shortlisted</option>
                                <option value="Rejected">Rejected</option>
                                <option value="Hired">Hired</option>
                              </select>
                              {app.coverLetter && (
                                <button
                                  className="btn-secondary"
                                  style={{ marginLeft: '0.5rem', padding: '0.3rem 0.7rem', fontSize: '0.78rem' }}
                                  onClick={() => alert(app.coverLetter)}
                                >
                                  View Cover Letter
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};

// ============ STATUS BADGE ============
const StatusBadge = ({ status }) => {
  const colors = {
    Pending: { bg: 'rgba(245, 158, 11, 0.15)', color: '#d97706' },
    Reviewed: { bg: 'rgba(59, 130, 246, 0.15)', color: '#2563eb' },
    Shortlisted: { bg: 'rgba(16, 185, 129, 0.15)', color: '#059669' },
    Rejected: { bg: 'rgba(239, 68, 68, 0.15)', color: '#dc2626' },
    Hired: { bg: 'rgba(16, 185, 129, 0.2)', color: '#047857' }
  };
  const style = colors[status] || { bg: 'rgba(107, 114, 128, 0.15)', color: '#6b7280' };
  
  return (
    <span style={{
      padding: '0.3rem 0.8rem',
      borderRadius: '20px',
      fontSize: '0.78rem',
      fontWeight: '700',
      background: style.bg,
      color: style.color,
      whiteSpace: 'nowrap'
    }}>
      {status}
    </span>
  );
};

export default RecruiterDashboard;