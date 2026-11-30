import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import API from "../api/axios";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [coverLetter, setCoverLetter] = useState("");
  const [matchScore, setMatchScore] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [loadingMatch, setLoadingMatch] = useState(false);
  const [applying, setApplying] = useState(false);
  const [savingJob, setSavingJob] = useState(false);

  useEffect(() => {
    fetchJob();
    checkIfSaved();
    checkIfApplied();
  }, [id]);

  const fetchJob = async () => {
    try {
      const { data } = await API.get(`/jobs/${id}`);
      if (data.success) {
        setJob(data.data);
      }
    } catch (error) {
      toast.error("Job not found");
      navigate("/jobs");
    } finally {
      setLoading(false);
    }
  };

  const checkIfSaved = async () => {
    try {
      const { data } = await API.get("/applications/saved");
      if (data.success) {
        const saved = data.data.some((j) => j._id === id);
        setIsSaved(saved);
      }
    } catch (error) {
      console.error("Check saved error:", error);
    }
  };

  const checkIfApplied = async () => {
    try {
      const { data } = await API.get("/applications/my");
      if (data.success) {
        const applied = data.data.some(
          (app) => app.jobId?._id === id || app.jobId === id,
        );
        setHasApplied(applied);
      }
    } catch (error) {
      console.error("Check applied error:", error);
    }
  };

  const handleSaveToggle = async () => {
    setSavingJob(true);
    try {
      if (isSaved) {
        await API.delete(`/applications/save/${id}`);
        setIsSaved(false);
        toast.success("Job removed from saved");
      } else {
        await API.post(`/applications/save/${id}`);
        setIsSaved(true);
        toast.success("Job saved!");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save job");
    } finally {
      setSavingJob(false);
    }
  };

  const handleApply = async () => {
    if (hasApplied) {
      toast.error("You have already applied to this job");
      return;
    }

    setApplying(true);
    try {
      const { data } = await API.post(`/applications/apply/${id}`, {
        coverLetter,
      });
      if (data.success) {
        toast.success("Application submitted successfully!");
        setHasApplied(true);
        setCoverLetter("");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Application failed");
    } finally {
      setApplying(false);
    }
  };

  const handleMatch = async () => {
    setLoadingMatch(true);
    setMatchScore(null);

    try {
      const { data } = await API.post(`/match/${id}`);
      if (data.success) {
        setMatchScore(data.data);
        toast.success("Match score generated!");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to generate match");
    } finally {
      setLoadingMatch(false);
    }
  };

  const formatSalary = (salary) => {
    if (!salary) return "Not disclosed";
    const currency = salary.currency || "INR";
    const symbol =
      currency === "INR"
        ? "₹"
        : currency === "USD"
          ? "$"
          : currency === "EUR"
            ? "€"
            : "£";
    return `${symbol}${salary.min?.toLocaleString()} - ${symbol}${salary.max?.toLocaleString()}`;
  };

  // ✅ Dynamic char counter class
  const getCharCounterClass = () => {
    if (coverLetter.length > 4500) return "char-counter danger";
    if (coverLetter.length > 4000) return "char-counter warning";
    return "char-counter";
  };

  if (loading) {
    return <div className="loading-spinner">Loading job details...</div>;
  }

  if (!job) {
    return <div className="loading-spinner">Job not found</div>;
  }

  return (
    <div className="job-detail">
      <div className="card">
        {/* Header */}
        <div className="job-detail-header">
          <div style={{ flex: 1 }}>
            <h1 className="job-detail-title">{job.title}</h1>
            <p className="job-detail-company">🏢 {job.company}</p>
          </div>
          {user?.role === "candidate" && (
            <button
              className={`save-btn ${isSaved ? "saved" : ""}`}
              onClick={handleSaveToggle}
              disabled={savingJob}
              title={isSaved ? "Unsave" : "Save"}
            >
              {savingJob ? "⏳" : isSaved ? "⭐" : "☆"}
            </button>
          )}
        </div>

        {/* Meta Tags */}
        <div className="job-detail-meta">
          <span className="job-tag">📍 {job.location}</span>
          <span className="job-tag">💼 {job.type}</span>
          <span className="job-tag">📊 {job.experienceLevel}</span>
          <span className="job-tag">📂 {job.category}</span>
        </div>

        {/* Salary */}
        <div className="salary-box">
          <span className="salary-label">💰 Salary</span>
          <span className="salary-value">{formatSalary(job.salary)}</span>
        </div>

        {/* Description */}
        <div className="detail-section">
          <h3>📝 Job Description</h3>
          <p style={{ whiteSpace: "pre-line" }}>{job.description}</p>
        </div>

        {/* Skills */}
        <div className="detail-section">
          <h3>🎯 Skills Required</h3>
          <div className="skills-container">
            {job.skills?.map((skill, i) => (
              <span key={i} className="skill-tag">
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Requirements */}
        {job.requirements?.length > 0 && (
          <div className="detail-section">
            <h3>✅ Requirements</h3>
            <ul className="detail-list">
              {job.requirements.map((req, i) => (
                <li key={i}>{req}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Responsibilities */}
        {job.responsibilities?.length > 0 && (
          <div className="detail-section">
            <h3>🎯 Responsibilities</h3>
            <ul className="detail-list">
              {job.responsibilities.map((resp, i) => (
                <li key={i}>{resp}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Benefits */}
        {job.benefits?.length > 0 && (
          <div className="detail-section">
            <h3>🎁 Benefits</h3>
            <ul className="detail-list">
              {job.benefits.map((benefit, i) => (
                <li key={i}>{benefit}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Apply Section */}
        {user?.role === "candidate" && (
          <div className="apply-section">
            <div className="apply-actions">
              <button
                className="btn-secondary"
                onClick={handleMatch}
                disabled={loadingMatch}
              >
                {loadingMatch ? (
                  <>
                    <span className="btn-spinner"></span>
                    Analyzing...
                  </>
                ) : (
                  <>🎯 Get Match Score</>
                )}
              </button>

              <Link
                to={`/cover-letter?jobId=${job._id}`}
                className="btn-secondary"
              >
                ✍️ Generate Cover Letter
              </Link>
            </div>

            {loadingMatch && (
              <div
                className="match-score-box"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(79, 195, 247, 0.05), rgba(16, 185, 129, 0.03))",
                  border: "2px dashed var(--accent-primary)",
                }}
              >
                <div className="match-loading">
                  <div className="loading-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                  <h3>🤖 AI is analyzing your resume...</h3>
                  <p>Matching your skills with this job's requirements</p>
                </div>
              </div>
            )}

            {hasApplied ? (
              <div className="applied-badge">
                ✅ You have already applied to this job
              </div>
            ) : (
              <div className="apply-form">
                {/* ✅ Header with max length info */}
                <div className="apply-form-header">
                  <label>Cover Letter (Optional)</label>
                  <small className="apply-form-hint">
                    Max 5000 characters
                  </small>
                </div>

                {/* ✅ Textarea with big space */}
                <textarea
                  placeholder="Write a personal cover letter or use AI Cover Letter Generator above..."
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  rows="10"
                  maxLength={5000}
                  disabled={applying}
                  className="cover-letter-textarea"
                />

                {/* ✅ Dynamic character counter */}
                <div className={getCharCounterClass()}>
                  {coverLetter.length} / 5000 characters
                  {coverLetter.length > 4500 && (
                    <span className="char-warning"> (Almost full!)</span>
                  )}
                </div>

                <button
                  className="btn-primary apply-btn"
                  onClick={handleApply}
                  disabled={applying}
                  style={{ marginTop: '1rem' }}
                >
                  {applying ? (
                    <>
                      <span className="btn-spinner"></span>
                      Submitting...
                    </>
                  ) : (
                    <>🚀 Apply Now</>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Match Score Display */}
        {matchScore && !loadingMatch && (
          <div className="match-score-box">
            <div className="match-score-header">
              <h3>🎯 Match Score: {matchScore.matchScore}%</h3>
              <div className="match-progress">
                <div
                  className="match-progress-bar"
                  style={{ width: `${matchScore.matchScore}%` }}
                />
              </div>
            </div>

            <div className="match-details">
              {matchScore.matchingSkills?.length > 0 && (
                <div className="match-section">
                  <strong>✅ Matching Skills:</strong>
                  <div className="match-skills">
                    {matchScore.matchingSkills.map((skill, i) => (
                      <span key={i} className="skill-tag matching">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {matchScore.missingSkills?.length > 0 && (
                <div className="match-section">
                  <strong>⚠️ Missing Skills:</strong>
                  <div className="match-skills">
                    {matchScore.missingSkills.map((skill, i) => (
                      <span key={i} className="skill-tag missing">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {matchScore.overallAssessment && (
                <p className="match-assessment">
                  <strong>Assessment:</strong> {matchScore.overallAssessment}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobDetail;