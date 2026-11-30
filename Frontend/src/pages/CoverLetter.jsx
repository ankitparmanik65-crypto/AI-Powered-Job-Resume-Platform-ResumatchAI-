import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';

const CoverLetter = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const jobIdFromUrl = searchParams.get('jobId');

  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState(jobIdFromUrl || '');
  const [selectedJob, setSelectedJob] = useState(null);
  const [tone, setTone] = useState('Professional');
  const [length, setLength] = useState('Medium');
  const [loading, setLoading] = useState(false);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [coverLetter, setCoverLetter] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchJobs();
    loadLatestCoverLetter();
  }, []);

  // ✅ Load latest cover letter on mount (unless user came from a specific job)
  const loadLatestCoverLetter = async () => {
    // Don't load if user came from job detail with jobId
    if (jobIdFromUrl) {
      setLoadingHistory(false);
      return;
    }

    try {
      const { data } = await API.get('/cover-letter/latest');
      if (data.success && data.data) {
        setCoverLetter(data.data);
        if (data.meta?.jobId) {
          setSelectedJobId(data.meta.jobId);
        }
        console.log('✅ Loaded previous cover letter');
      }
    } catch (error) {
      console.log('No previous cover letter found');
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    if (selectedJobId && jobs.length > 0) {
      const job = jobs.find(j => j._id === selectedJobId);
      setSelectedJob(job || null);
    }
  }, [selectedJobId, jobs]);

  // ✅ Filter jobs based on search
  useEffect(() => {
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const filtered = jobs.filter(job =>
        job.title?.toLowerCase().includes(query) ||
        job.company?.toLowerCase().includes(query) ||
        job.location?.toLowerCase().includes(query)
      );
      setFilteredJobs(filtered.slice(0, 50));
    } else {
      setFilteredJobs(jobs.slice(0, 50));
    }
  }, [searchQuery, jobs]);

  const fetchJobs = async () => {
    try {
      const { data } = await API.get('/jobs?limit=1000');
      if (data.success) {
        setJobs(data.data);
        setFilteredJobs(data.data.slice(0, 50));
      }
    } catch (error) {
      toast.error('Failed to load jobs');
    } finally {
      setLoadingJobs(false);
    }
  };

  const handleJobSelect = (job) => {
    setSelectedJobId(job._id);
    setSelectedJob(job);
    setSearchQuery('');
    setShowDropdown(false);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();

    if (!selectedJobId) {
      toast.error('Please select a job');
      return;
    }

    setLoading(true);
    setCoverLetter(null);

    try {
      const { data } = await API.post('/cover-letter/generate', {
        jobId: selectedJobId,
        tone,
        length
      });

      if (data.success) {
        setCoverLetter(data.data);
        toast.success('Cover letter generated!');
      }
    } catch (error) {
      console.error('Generate error:', error);
      toast.error(error.response?.data?.message || 'Failed to generate cover letter');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!coverLetter) return;

    const fullText = `${coverLetter.greeting}\n\n${coverLetter.body}\n\n${coverLetter.closing}`;
    
    navigator.clipboard.writeText(fullText)
      .then(() => {
        setCopied(true);
        toast.success('Cover letter copied to clipboard!');
        setTimeout(() => setCopied(false), 3000);
      })
      .catch(() => {
        toast.error('Failed to copy');
      });
  };

  const handleDownload = () => {
    if (!coverLetter) return;

    const fullText = `${coverLetter.subject}\n\n${coverLetter.greeting}\n\n${coverLetter.body}\n\n${coverLetter.closing}`;
    const blob = new Blob([fullText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Cover-Letter-${selectedJob?.company || 'Job'}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Downloaded!');
  };

  const handleApplyNow = () => {
    if (selectedJobId) {
      navigate(`/jobs/${selectedJobId}`);
    }
  };

  // ✅ Loading state
  if (loadingJobs || loadingHistory) {
    return (
      <div className="cover-letter-page">
        <div className="card">
          <div className="skeleton-line skeleton-title" style={{ width: '250px' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="cover-letter-page">
      <div className="card">
        <h1 className="card-title">✍️ AI Cover Letter Generator</h1>
        <p>Generate personalized cover letters for any job in seconds</p>

        {/* ✅ Info banner if loaded from history */}
        {coverLetter && !loading && (
          <div className="history-banner">
            📜 Showing your previously generated cover letter. Generate a new one below.
          </div>
        )}

        <form onSubmit={handleGenerate} className="cover-letter-form">
          <div className="form-group">
            <label>Select Job * ({jobs.length} jobs available)</label>
            
            <div className="searchable-dropdown">
              {selectedJob ? (
                <div className="selected-job-display">
                  <div className="selected-job-info">
                    <strong>{selectedJob.title}</strong>
                    <span className="selected-job-company">
                      {selectedJob.company} • {selectedJob.location}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="clear-selection-btn"
                    onClick={() => {
                      setSelectedJobId('');
                      setSelectedJob(null);
                    }}
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <>
                  <input
                    type="text"
                    placeholder="🔍 Search jobs by title, company, or location..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowDropdown(true);
                    }}
                    onFocus={() => setShowDropdown(true)}
                    className="searchable-input"
                  />

                  {showDropdown && (
                    <div className="searchable-dropdown-list">
                      {filteredJobs.length === 0 ? (
                        <div className="dropdown-empty">
                          <p>🔍 No jobs found</p>
                          <small>Try a different search term</small>
                        </div>
                      ) : (
                        <>
                          {filteredJobs.map(job => (
                            <div
                              key={job._id}
                              className="dropdown-item"
                              onClick={() => handleJobSelect(job)}
                            >
                              <div className="dropdown-item-title">
                                {job.title}
                              </div>
                              <div className="dropdown-item-meta">
                                🏢 {job.company} • 📍 {job.location}
                              </div>
                            </div>
                          ))}
                          {jobs.length > 50 && !searchQuery && (
                            <div className="dropdown-more">
                              <small>Showing top 50 of {jobs.length} jobs. Search to find more.</small>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {selectedJob && (
            <div className="selected-job-preview">
              <div className="preview-header">
                <h3>{selectedJob.title}</h3>
                <span className="preview-badge">{selectedJob.type}</span>
              </div>
              <p className="preview-company">🏢 {selectedJob.company} • 📍 {selectedJob.location}</p>
              <div className="preview-skills">
                {selectedJob.skills?.slice(0, 6).map((skill, i) => (
                  <span key={i} className="skill-tag">{skill}</span>
                ))}
              </div>
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label>Tone</label>
              <select value={tone} onChange={(e) => setTone(e.target.value)}>
                <option value="Professional">💼 Professional</option>
                <option value="Enthusiastic">🚀 Enthusiastic</option>
                <option value="Confident">💪 Confident</option>
                <option value="Friendly">😊 Friendly</option>
                <option value="Formal">🎩 Formal</option>
              </select>
            </div>

            <div className="form-group">
              <label>Length</label>
              <select value={length} onChange={(e) => setLength(e.target.value)}>
                <option value="Short">📝 Short (150-200 words)</option>
                <option value="Medium">📄 Medium (250-350 words)</option>
                <option value="Long">📋 Long (400-500 words)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading || !selectedJobId}
            style={{ width: '100%' }}
          >
            {loading ? '✨ AI is writing...' : '✨ Generate Cover Letter'}
          </button>
        </form>
      </div>

      {loading && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="loading-dots">
            <span></span><span></span><span></span>
          </div>
          <h3 style={{ marginTop: '1rem' }}>✍️ AI is crafting your cover letter...</h3>
          <p style={{ color: 'var(--text-tertiary)' }}>This may take 10-15 seconds</p>
        </div>
      )}

      {coverLetter && !loading && (
        <div className="card cover-letter-output">
          <div className="output-header">
            <div>
              <h2>✅ Your Cover Letter is Ready!</h2>
              <p style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>
                {coverLetter.wordCount} words • {coverLetter.tone} tone
              </p>
            </div>
            <div className="output-actions">
              <button
                className={copied ? 'btn-secondary' : 'btn-primary'}
                onClick={handleCopy}
              >
                {copied ? '✅ Copied!' : '📋 Copy'}
              </button>
              <button className="btn-secondary" onClick={handleDownload}>
                ⬇️ Download
              </button>
            </div>
          </div>

          {coverLetter.subject && (
            <div className="letter-subject">
              <strong>Subject:</strong> {coverLetter.subject}
            </div>
          )}

          <div className="letter-body">
            <p className="letter-greeting">{coverLetter.greeting}</p>
            {coverLetter.body?.split('\n\n').map((para, i) => (
              <p key={i} className="letter-para">{para}</p>
            ))}
            <p className="letter-closing">
              {coverLetter.closing?.split('\n').map((line, i) => (
                <span key={i}>
                  {line}
                  {i < coverLetter.closing.split('\n').length - 1 && <br />}
                </span>
              ))}
            </p>
          </div>

          {coverLetter.highlights && coverLetter.highlights.length > 0 && (
            <div className="letter-highlights">
              <h4>🎯 Key Highlights</h4>
              <ul>
                {coverLetter.highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="letter-actions">
            <button className="btn-primary" onClick={handleApplyNow}>
              🚀 Apply Now
            </button>
            <button
              className="btn-secondary"
              onClick={() => {
                setCoverLetter(null);
                setSelectedJobId('');
                setSelectedJob(null);
              }}
            >
              🔄 Generate Another
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoverLetter;