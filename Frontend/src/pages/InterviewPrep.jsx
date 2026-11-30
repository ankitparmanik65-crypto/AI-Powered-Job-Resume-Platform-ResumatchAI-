import React, { useState, useEffect } from 'react';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const InterviewPrep = () => {
  const { user } = useAuth();
  const [jobTitle, setJobTitle] = useState('');
  const [skills, setSkills] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('Mid Level');
  const [loading, setLoading] = useState(false);
  const [loadingSkills, setLoadingSkills] = useState(false);
  const [questions, setQuestions] = useState(null);
  const [expandedQ, setExpandedQ] = useState({});
  const [activeCategory, setActiveCategory] = useState(0);
  const [loadingHistory, setLoadingHistory] = useState(true);

  // ✅ Load latest interview questions on mount
  useEffect(() => {
    loadLatestQuestions();
  }, []);

  const loadLatestQuestions = async () => {
    try {
      const { data } = await API.get('/interview/latest');
      if (data.success && data.data) {
        setQuestions(data.data);
        setJobTitle(data.meta?.jobTitle || '');
        setExperienceLevel(data.meta?.experienceLevel || 'Mid Level');
        setSkills(data.meta?.skills?.join(', ') || '');
        console.log('✅ Loaded previous interview questions');
      }
    } catch (error) {
      console.log('No previous interview questions found');
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    
    if (!jobTitle.trim()) {
      toast.error('Please enter a job title');
      return;
    }

    setLoading(true);
    setQuestions(null);

    try {
      const skillsArray = skills
        .split(',')
        .map(s => s.trim())
        .filter(s => s);

      const { data } = await API.post('/interview/generate', {
        jobTitle: jobTitle.trim(),
        skills: skillsArray,
        experienceLevel
      });

      if (data.success) {
        setQuestions(data.data);
        setActiveCategory(0);
        toast.success('Interview questions generated!');
      }
    } catch (error) {
      console.error('Generate error:', error);
      toast.error(error.response?.data?.message || 'Failed to generate questions');
    } finally {
      setLoading(false);
    }
  };

  const handleUseResumeSkills = async () => {
    setLoadingSkills(true);
    try {
      const { data } = await API.get('/resume');
      
      if (data.success && data.data?.parsedData?.skills?.length > 0) {
        const skillsList = data.data.parsedData.skills;
        setSkills(skillsList.join(', '));
        toast.success(`✅ Loaded ${skillsList.length} skills from your resume!`);
      } else {
        toast.error('No skills found in your resume. Please re-upload.');
      }
    } catch (error) {
      console.error('Fetch resume error:', error);
      
      if (error.response?.status === 404) {
        toast.error('No resume found. Please upload your resume first.');
      } else {
        toast.error('Failed to load resume skills. Try again.');
      }
    } finally {
      setLoadingSkills(false);
    }
  };

  const toggleQuestion = (catIdx, qIdx) => {
    const key = `${catIdx}-${qIdx}`;
    setExpandedQ(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy': return { bg: 'rgba(16, 185, 129, 0.15)', color: '#059669' };
      case 'medium': return { bg: 'rgba(245, 158, 11, 0.15)', color: '#d97706' };
      case 'hard': return { bg: 'rgba(239, 68, 68, 0.15)', color: '#dc2626' };
      default: return { bg: 'rgba(107, 114, 128, 0.15)', color: '#6b7280' };
    }
  };

  // ✅ Loading state
  if (loadingHistory) {
    return (
      <div className="interview-prep">
        <div className="card">
          <div className="skeleton-line skeleton-title" style={{ width: '250px' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="interview-prep">
      <div className="card">
        <h1 className="card-title">🎤 AI Interview Prep</h1>
        <p>Generate role-specific interview questions with AI-powered sample answers</p>

        {/* ✅ Info banner if loaded from history */}
        {questions && !loading && (
          <div className="history-banner">
            📜 Showing your previously generated questions. Generate new ones below.
          </div>
        )}

        <form onSubmit={handleGenerate} className="interview-form">
          <div className="form-row">
            <div className="form-group">
              <label>Job Title *</label>
              <input
                type="text"
                placeholder="e.g. Senior React Developer"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Experience Level</label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
              >
                <option value="Entry Level">Entry Level</option>
                <option value="Mid Level">Mid Level</option>
                <option value="Senior Level">Senior Level</option>
                <option value="Lead">Lead</option>
                <option value="Manager">Manager</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <label style={{ margin: 0 }}>Skills (comma separated)</label>
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={handleUseResumeSkills}
                disabled={loadingSkills}
                style={{ fontSize: '0.78rem', padding: '0.3rem 0.7rem' }}
              >
                {loadingSkills ? '⏳ Loading...' : '📄 Use Resume Skills'}
              </button>
            </div>
            <input
              type="text"
              placeholder="e.g. React, Node.js, MongoDB, AWS"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{ width: '100%' }}
          >
            {loading ? '🤖 Generating Questions...' : '🎯 Generate Interview Questions'}
          </button>
        </form>
      </div>

      {/* Loading */}
      {loading && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="interview-loading">
            <div className="loading-dots">
              <span></span><span></span><span></span>
            </div>
            <h3>🤖 AI is generating your interview questions...</h3>
            <p style={{ color: 'var(--text-tertiary)' }}>This may take 10-20 seconds</p>
          </div>
        </div>
      )}

      {/* Questions Display */}
      {questions && !loading && (
        <>
          <div className="card interview-summary">
            <div className="summary-header">
              <div>
                <h2>📋 {questions.jobTitle}</h2>
                <p style={{ color: 'var(--text-tertiary)' }}>
                  {questions.experienceLevel} • {questions.totalQuestions} Questions
                </p>
              </div>
              <div className="summary-badge">
                ⏱️ {questions.preparationTime}
              </div>
            </div>
          </div>

          <div className="category-tabs">
            {questions.categories?.map((cat, idx) => (
              <button
                key={idx}
                className={`category-tab ${activeCategory === idx ? 'active' : ''}`}
                onClick={() => setActiveCategory(idx)}
              >
                <span className="cat-icon">{cat.icon}</span>
                <span className="cat-name">{cat.name}</span>
                <span className="cat-count">{cat.questions?.length || 0}</span>
              </button>
            ))}
          </div>

          {questions.categories?.[activeCategory] && (
            <div className="card">
              <div className="category-header">
                <h3>
                  {questions.categories[activeCategory].icon}{' '}
                  {questions.categories[activeCategory].name}
                </h3>
                <p style={{ color: 'var(--text-tertiary)' }}>
                  {questions.categories[activeCategory].questions?.length || 0} questions
                </p>
              </div>

              <div className="questions-list">
                {questions.categories[activeCategory].questions?.map((q, qIdx) => {
                  const key = `${activeCategory}-${qIdx}`;
                  const isExpanded = expandedQ[key];
                  const diffColor = getDifficultyColor(q.difficulty);

                  return (
                    <div key={qIdx} className="question-item">
                      <div
                        className="question-header"
                        onClick={() => toggleQuestion(activeCategory, qIdx)}
                      >
                        <div className="question-header-left">
                          <span className="q-number">Q{qIdx + 1}</span>
                          <span className="q-text">{q.question}</span>
                        </div>
                        <div className="question-header-right">
                          <span
                            className="difficulty-badge"
                            style={{
                              background: diffColor.bg,
                              color: diffColor.color
                            }}
                          >
                            {q.difficulty}
                          </span>
                          <span className={`expand-icon ${isExpanded ? 'open' : ''}`}>
                            ▼
                          </span>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="question-body">
                          <div className="answer-section">
                            <h4>💡 Sample Answer</h4>
                            <p>{q.sampleAnswer}</p>
                          </div>

                          {q.keyPoints && q.keyPoints.length > 0 && (
                            <div className="keypoints-section">
                              <h4>🎯 Key Points to Cover</h4>
                              <ul>
                                {q.keyPoints.map((point, pIdx) => (
                                  <li key={pIdx}>{point}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {questions.tips && questions.tips.length > 0 && (
            <div className="card interview-tips">
              <h3>💡 Pro Tips for This Role</h3>
              <ul className="tips-list">
                {questions.tips.map((tip, idx) => (
                  <li key={idx}>
                    <span className="tip-number">{idx + 1}</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default InterviewPrep;