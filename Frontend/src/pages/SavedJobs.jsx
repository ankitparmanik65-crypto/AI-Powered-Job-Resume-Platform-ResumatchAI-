import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';
import EmptyState from '../components/common/EmptyState';
import { SkeletonJobCard } from '../components/common/Skeleton';

const SavedJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  const fetchSavedJobs = async () => {
    try {
      const { data } = await API.get('/applications/saved');
      if (data.success) {
        setJobs(data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch saved jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleUnsave = async (jobId) => {
    try {
      const { data } = await API.delete(`/applications/save/${jobId}`);
      if (data.success) {
        toast.success('Job removed from saved');
        fetchSavedJobs();
      }
    } catch (error) {
      toast.error('Failed to unsave job');
    }
  };

  // ============ LOADING SKELETON ============
  if (loading) {
    return (
      <div className="saved-jobs">
        <div className="card">
          <div className="skeleton-line skeleton-title" style={{ width: '200px' }}></div>
        </div>
        <div className="jobs-grid" style={{ marginTop: '1.5rem' }}>
          <SkeletonJobCard />
          <SkeletonJobCard />
        </div>
      </div>
    );
  }

  return (
    <div className="saved-jobs">
      <div className="card">
        <h1 className="card-title">⭐ Saved Jobs</h1>
        <p>Jobs you have saved for later</p>
      </div>

      {jobs.length === 0 ? (
        <EmptyState
          icon="⭐"
          title="No saved jobs yet"
          description="Browse jobs and save your favorites to see them here"
          actionText="Browse Jobs"
          actionLink="/jobs"
        />
      ) : (
        <div className="jobs-grid" style={{ marginTop: '1.5rem' }}>
          {jobs.map((job) => (
            <div key={job._id} className="job-card">
              <div className="job-header">
                <div>
                  <h3 className="job-title">{job.title}</h3>
                  <p className="job-company">🏢 {job.company}</p>
                </div>
              </div>

              <div className="job-meta">
                <span className="job-tag">📍 {job.location}</span>
                <span className="job-tag">💼 {job.type}</span>
                <span className="job-tag">📊 {job.experienceLevel}</span>
              </div>

              <div className="job-skills">
                {job.skills?.slice(0, 4).map((skill, i) => (
                  <span key={i} className="skill-tag">{skill}</span>
                ))}
                {job.skills?.length > 4 && (
                  <span className="skill-tag more">+{job.skills.length - 4}</span>
                )}
              </div>

              <div className="job-footer">
                <span className="job-salary">
                  💰 {job.salary?.min?.toLocaleString()} - {job.salary?.max?.toLocaleString()} {job.salary?.currency}
                </span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <Link to={`/jobs/${job._id}`} className="btn-primary btn-sm">
                    View
                  </Link>
                  <button
                    className="btn-danger btn-sm"
                    onClick={() => handleUnsave(job._id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedJobs;