import React, { useState, useEffect } from "react";
import API from "../api/axios";
import toast from "react-hot-toast";

const ResumeUpload = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [resumeData, setResumeData] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch existing resume on page load
  useEffect(() => {
    fetchExistingResume();
  }, []);

  const fetchExistingResume = async () => {
    try {
      const { data } = await API.get("/resume");
      if (data.success) {
        setResumeData(data.data);
        if (data.data.parsedData?.feedback) {
          setFeedback(data.data.parsedData.feedback);
        }
      }
    } catch (error) {
      console.log("No existing resume found");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error("Please select a file");
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    setUploading(true);
    try {
      const { data } = await API.post("/resume/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (data.success) {
        toast.success("Resume uploaded successfully!");
        setResumeData(data.data);
        setFeedback(null);
        fetchExistingResume();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleGetFeedback = async () => {
    setLoadingFeedback(true);
    try {
      const { data } = await API.post("/resume/feedback");
      if (data.success) {
        toast.success("Feedback generated!");
        setFeedback(data.data);
        setResumeData((prev) => ({
          ...prev,
          parsedData: {
            ...prev?.parsedData,
            feedback: data.data,
          },
        }));
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to get feedback");
    } finally {
      setLoadingFeedback(false);
    }
  };

  const handleDeleteResume = async () => {
    if (!window.confirm("Are you sure you want to delete your resume?")) return;

    try {
      const { data } = await API.delete("/resume");
      if (data.success) {
        toast.success("Resume deleted successfully");
        setResumeData(null);
        setFeedback(null);
      }
    } catch (error) {
      toast.error("Failed to delete resume");
    }
  };

  if (loading) {
    return <div className="loading-spinner">Loading resume data...</div>;
  }

  return (
    <div className="resume-upload">
      <div className="card">
        <h1 className="card-title">📄 Resume Upload</h1>

        <div className="form-group">
          <label>Select Resume (PDF, DOC, DOCX)</label>
          <input
            type="file"
            onChange={handleFileChange}
            accept=".pdf,.doc,.docx"
          />
        </div>

        <button
          className="btn-primary"
          onClick={handleUpload}
          disabled={uploading}
        >
          {uploading ? "Uploading..." : "Upload Resume"}
        </button>

        {resumeData && (
          <div className="resume-info-section">
            <h3>✅ Uploaded Successfully</h3>
            <div className="resume-info-grid">
              <p>
                <strong>File:</strong> {resumeData.fileName}
              </p>
              <p>
                <strong>Size:</strong>{" "}
                {resumeData.fileSize
                  ? `${(resumeData.fileSize / 1024).toFixed(2)} KB`
                  : "N/A"}
              </p>
              <p>
                <strong>Uploaded:</strong>{" "}
                {new Date(resumeData.uploadDate).toLocaleString()}
              </p>
            </div>

            {resumeData.parsedData && (
              <div className="resume-info-grid">
                <p>
                  <strong>Name:</strong> {resumeData.parsedData.name || "N/A"}
                </p>
                <p>
                  <strong>Email:</strong> {resumeData.parsedData.email || "N/A"}
                </p>
                <p>
                  <strong>Skills Count:</strong>{" "}
                  {resumeData.parsedData.skills?.length || 0}
                </p>
              </div>
            )}

            {resumeData.parsedData?.skills?.length > 0 && (
              <div className="resume-skills-block">
                <strong>Skills:</strong>
                <div className="skills-container" style={{ marginTop: "0.5rem" }}>
                  {resumeData.parsedData.skills.map((skill, i) => (
                    <span key={i} className="skill-tag">{skill}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="resume-actions">
              <button
                className="btn-primary"
                onClick={handleGetFeedback}
                disabled={loadingFeedback}
              >
                {loadingFeedback ? "Generating..." : "Get AI Feedback"}
              </button>
              <button className="btn-danger" onClick={handleDeleteResume}>
                Delete Resume
              </button>
            </div>
          </div>
        )}

        {/* Feedback Display */}
        {feedback && (
          <div className="feedback-section">
            <h2>🤖 AI Resume Feedback</h2>

            {/* Overall Score */}
            <div className="overall-score-box">
              <h3>{feedback.overallScore || 0}%</h3>
              <p>Overall Score</p>
            </div>

            {/* ATS Score */}
            {feedback.atsScore && (
              <div className="ats-score-box">
                <p>
                  <strong>ATS Score:</strong> {feedback.atsScore}%
                </p>
              </div>
            )}

            {/* Summary */}
            {feedback.summary && (
              <div className="feedback-block">
                <h4>📝 Summary</h4>
                <p>{feedback.summary}</p>
              </div>
            )}

            {/* Strengths */}
            {feedback.strengths?.length > 0 && (
              <div className="feedback-block">
                <h4 className="feedback-heading success">✅ Strengths</h4>
                <ul className="feedback-list">
                  {feedback.strengths.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Weaknesses */}
            {feedback.weaknesses?.length > 0 && (
              <div className="feedback-block">
                <h4 className="feedback-heading error">⚠️ Areas for Improvement</h4>
                <ul className="feedback-list">
                  {feedback.weaknesses.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Suggestions */}
            {feedback.suggestions?.length > 0 && (
              <div className="feedback-block">
                <h4 className="feedback-heading info">💡 Suggestions</h4>
                <ul className="feedback-list">
                  {feedback.suggestions.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Skill Analysis */}
            {feedback.skillAnalysis && (
              <div className="feedback-block">
                <h4>🎯 Skill Analysis</h4>
                <div className="skill-analysis-grid">
                  {feedback.skillAnalysis.strongSkills?.length > 0 && (
                    <div className="skill-analysis-strong">
                      <strong>💪 Strong Skills</strong>
                      <p>{feedback.skillAnalysis.strongSkills.join(", ")}</p>
                    </div>
                  )}
                  {feedback.skillAnalysis.missingSkills?.length > 0 && (
                    <div className="skill-analysis-missing">
                      <strong>⚠️ Missing Skills</strong>
                      <p>{feedback.skillAnalysis.missingSkills.join(", ")}</p>
                    </div>
                  )}
                </div>
                {feedback.skillAnalysis.recommendedSkills?.length > 0 && (
                  <div className="skill-analysis-recommended">
                    <strong>💡 Recommended Skills</strong>
                    <p>{feedback.skillAnalysis.recommendedSkills.join(", ")}</p>
                  </div>
                )}
              </div>
            )}

            {/* Formatting */}
            {feedback.formatting && (
              <div className="feedback-block">
                <h4>📐 Formatting</h4>
                <p>
                  <strong>Score:</strong> {feedback.formatting.score}%
                </p>
                <p>{feedback.formatting.feedback}</p>
              </div>
            )}

            {/* Content */}
            {feedback.content && (
              <div className="feedback-block">
                <h4>📝 Content</h4>
                <p>
                  <strong>Score:</strong> {feedback.content.score}%
                </p>
                <p>{feedback.content.feedback}</p>
              </div>
            )}

            {/* Generated At */}
            {feedback.generatedAt && (
              <small className="feedback-timestamp">
                Generated: {new Date(feedback.generatedAt).toLocaleString()}
              </small>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeUpload;