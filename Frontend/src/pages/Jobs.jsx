import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { SkeletonJobCard } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [counts, setCounts] = useState({});
  const [pagination, setPagination] = useState({});

  // Filter states
  const [filters, setFilters] = useState({
    keyword: '',
    location: '',
    types: [],
    experienceLevels: [],
    category: '',
    minSalary: '',
    maxSalary: '',
    isRemote: false,
    sortBy: 'recent',
    page: 1
  });

  const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote', 'Hybrid'];
  const experienceLevelsList = ['Entry Level', 'Mid Level', 'Senior Level', 'Lead', 'Manager', 'Director'];
  const categories = ['Technology', 'Healthcare', 'Finance', 'Education', 'Marketing', 'Sales', 'Engineering', 'Design', 'Other'];

  useEffect(() => {
    fetchJobs();
    fetchSavedJobs();
  }, [filters]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      // Build query params
      const params = new URLSearchParams();
      
      if (filters.keyword) params.append('keyword', filters.keyword);
      if (filters.location) params.append('location', filters.location);
      if (filters.types.length > 0) params.append('type', filters.types.join(','));
      if (filters.experienceLevels.length > 0) params.append('experienceLevel', filters.experienceLevels.join(','));
      if (filters.category) params.append('category', filters.category);
      if (filters.minSalary) params.append('minSalary', filters.minSalary);
      if (filters.maxSalary) params.append('maxSalary', filters.maxSalary);
      if (filters.isRemote) params.append('isRemote', 'true');
      if (filters.sortBy) params.append('sortBy', filters.sortBy);
      params.append('page', filters.page);
      params.append('limit', 12);

      const { data } = await API.get(`/jobs?${params.toString()}`);
      if (data.success) {
        setJobs(data.data);
        setCounts(data.counts || {});
        setPagination(data.pagination || {});
      }
    } catch (error) {
      console.error('Fetch jobs error:', error);
      toast.error('Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  const fetchSavedJobs = async () => {
    try {
      const { data } = await API.get('/applications/saved');
      if (data.success) {
        setSavedJobs(data.data.map(j => j._id));
      }
    } catch (error) {
      console.error('Fetch saved error:', error);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters(prev => ({ ...prev, page: 1 }));
  };

  const toggleType = (type) => {
    setFilters(prev => ({
      ...prev,
      types: prev.types.includes(type)
        ? prev.types.filter(t => t !== type)
        : [...prev.types, type],
      page: 1
    }));
  };

  const toggleExperience = (level) => {
    setFilters(prev => ({
      ...prev,
      experienceLevels: prev.experienceLevels.includes(level)
        ? prev.experienceLevels.filter(l => l !== level)
        : [...prev.experienceLevels, level],
      page: 1
    }));
  };

  const clearFilters = () => {
    setFilters({
      keyword: '',
      location: '',
      types: [],
      experienceLevels: [],
      category: '',
      minSalary: '',
      maxSalary: '',
      isRemote: false,
      sortBy: 'recent',
      page: 1
    });
    toast.success('Filters cleared');
  };

  const activeFilterCount = 
    (filters.location ? 1 : 0) +
    filters.types.length +
    filters.experienceLevels.length +
    (filters.category ? 1 : 0) +
    (filters.minSalary || filters.maxSalary ? 1 : 0) +
    (filters.isRemote ? 1 : 0);

  const handleSaveJob = async (jobId) => {
    try {
      if (savedJobs.includes(jobId)) {
        await API.delete(`/applications/save/${jobId}`);
        setSavedJobs(prev => prev.filter(id => id !== jobId));
        toast.success('Job removed from saved');
      } else {
        await API.post(`/applications/save/${jobId}`);
        setSavedJobs(prev => [...prev, jobId]);
        toast.success('Job saved!');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save job');
    }
  };

  const handlePageChange = (newPage) => {
    setFilters(prev => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="jobs-page">
      {/* Header Card */}
      <div className="card">
        <h1 className="card-title">💼 Browse Jobs</h1>
        {/* <p>Find your dream job from {pagination.total || 0} openings</p> */}
        <p>Find your dream jobs</p>

        {/* Search Bar */}
        <form className="search-bar" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="🔍 Search jobs by title, company, or skill..."
            value={filters.keyword}
            onChange={(e) => setFilters(prev => ({ ...prev, keyword: e.target.value }))}
            className="search-input"
          />
          <button type="submit" className="btn-primary">
            Search
          </button>
          <button
            type="button"
            className={`btn-secondary filter-toggle-btn ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            ⚙️ Filters
            {activeFilterCount > 0 && (
              <span className="filter-badge">{activeFilterCount}</span>
            )}
          </button>
        </form>

        {/* Sort Bar */}
        <div className="sort-bar">
          <span className="sort-label">Sort by:</span>
          <select
            value={filters.sortBy}
            onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value, page: 1 }))}
            className="sort-select"
          >
            <option value="recent">🆕 Most Recent</option>
            <option value="salary-high">💰 Salary: High to Low</option>
            <option value="salary-low">💵 Salary: Low to High</option>
            <option value="applications">📊 Most Applications</option>
            <option value="views">👁️ Most Viewed</option>
          </select>
          <span className="results-count">
            {pagination.total || 0} results
          </span>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="card filter-panel">
          <div className="filter-header">
            <h3>🎯 Filter Jobs</h3>
            <button className="btn-secondary btn-sm" onClick={clearFilters}>
              Clear All
            </button>
          </div>

          <div className="filter-grid">
            {/* Location */}
            <div className="filter-section">
              <label>📍 Location</label>
              <input
                type="text"
                placeholder="e.g. Bangalore"
                value={filters.location}
                onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value, page: 1 }))}
              />
            </div>

            {/* Category */}
            <div className="filter-section">
              <label>📂 Category</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value, page: 1 }))}
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Salary Range */}
            <div className="filter-section">
              <label>💰 Salary Range (₹)</label>
              <div className="salary-inputs">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.minSalary}
                  onChange={(e) => setFilters(prev => ({ ...prev, minSalary: e.target.value, page: 1 }))}
                />
                <span>—</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.maxSalary}
                  onChange={(e) => setFilters(prev => ({ ...prev, maxSalary: e.target.value, page: 1 }))}
                />
              </div>
            </div>

            {/* Remote Only */}
            <div className="filter-section">
              <label>🌍 Work Type</label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={filters.isRemote}
                  onChange={(e) => setFilters(prev => ({ ...prev, isRemote: e.target.checked, page: 1 }))}
                />
                <span>Remote Only</span>
              </label>
            </div>
          </div>

          {/* Job Type Filter */}
          <div className="filter-chips-section">
            <label>💼 Job Type</label>
            <div className="filter-chips">
              {jobTypes.map(type => (
                <button
                  key={type}
                  type="button"
                  className={`filter-chip ${filters.types.includes(type) ? 'active' : ''}`}
                  onClick={() => toggleType(type)}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Experience Level Filter */}
          <div className="filter-chips-section">
            <label>📊 Experience Level</label>
            <div className="filter-chips">
              {experienceLevelsList.map(level => (
                <button
                  key={level}
                  type="button"
                  className={`filter-chip ${filters.experienceLevels.includes(level) ? 'active' : ''}`}
                  onClick={() => toggleExperience(level)}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Jobs Grid */}
      {loading ? (
        <div className="jobs-grid">
          <SkeletonJobCard />
          <SkeletonJobCard />
          <SkeletonJobCard />
          <SkeletonJobCard />
          <SkeletonJobCard />
          <SkeletonJobCard />
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No jobs found"
          description={
            activeFilterCount > 0 
              ? 'Try adjusting your filters or search terms'
              : 'No jobs available at the moment'
          }
          actionText={activeFilterCount > 0 ? "Clear Filters" : "Refresh"}
          onAction={activeFilterCount > 0 ? clearFilters : fetchJobs}
        />
      ) : (
        <>
          <div className="jobs-grid">
            {jobs.map((job) => (
              <div key={job._id} className="job-card">
                <div className="job-header">
                  <div>
                    <h3 className="job-title">{job.title}</h3>
                    <p className="job-company">🏢 {job.company}</p>
                  </div>
                  <button
                    className={`save-btn ${savedJobs.includes(job._id) ? 'saved' : ''}`}
                    onClick={() => handleSaveJob(job._id)}
                    title={savedJobs.includes(job._id) ? 'Unsave' : 'Save'}
                  >
                    {savedJobs.includes(job._id) ? '⭐' : '☆'}
                  </button>
                </div>

                <div className="job-meta">
                  <span className="job-tag">📍 {job.location}</span>
                  <span className="job-tag">💼 {job.type}</span>
                  <span className="job-tag">📊 {job.experienceLevel}</span>
                </div>

                <p className="job-description">
                  {job.description?.substring(0, 120)}...
                </p>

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
                  <Link to={`/jobs/${job._id}`} className="btn-primary btn-sm">
                    View Details →
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="pagination">
              <button
                className="btn-secondary"
                disabled={pagination.page === 1}
                onClick={() => handlePageChange(pagination.page - 1)}
              >
                ← Previous
              </button>
              <span className="page-info">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                className="btn-secondary"
                disabled={pagination.page === pagination.pages}
                onClick={() => handlePageChange(pagination.page + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Jobs;