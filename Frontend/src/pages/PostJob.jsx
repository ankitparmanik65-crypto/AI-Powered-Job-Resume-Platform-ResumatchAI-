import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';

const PostJob = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    description: '',
    location: '',
    type: 'Full-time',
    category: 'Technology',
    experienceLevel: 'Mid Level',
    minSalary: '',
    maxSalary: '',
    currency: 'INR',
    skills: '',
    requirements: '',
    responsibilities: '',
    benefits: '',
    applicationDeadline: '',
    isActive: true
  });

  // ✅ Single handleChange for all fields
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const jobData = {
      title: formData.title,
      company: formData.company,
      description: formData.description,
      location: formData.location,
      type: formData.type,
      category: formData.category,
      experienceLevel: formData.experienceLevel,
      salary: {
        min: parseInt(formData.minSalary) || 0,
        max: parseInt(formData.maxSalary) || 0,
        currency: formData.currency
      },
      skills: formData.skills.split(',').map(s => s.trim()).filter(s => s),
      requirements: formData.requirements.split('\n').filter(r => r.trim()),
      responsibilities: formData.responsibilities.split('\n').filter(r => r.trim()),
      benefits: formData.benefits.split('\n').filter(b => b.trim()),
      applicationDeadline: formData.applicationDeadline,
      isActive: formData.isActive
    };

    try {
      const { data } = await API.post('/jobs', jobData);
      if (data.success) {
        toast.success('Job posted successfully!');
        navigate('/recruiter/dashboard');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="post-job">
      <div className="card">
        <h1 className="card-title">📝 Post a New Job</h1>
        <p>Fill in the details below to post a job opening</p>

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Job Title *</label>
              <input
                type="text"
                name="title"
                placeholder="e.g. Senior Full Stack Developer"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Company Name *</label>
              <input
                type="text"
                name="company"
                placeholder="e.g. Google"
                value={formData.company}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Job Description *</label>
            <textarea
              name="description"
              placeholder="Describe the job role..."
              value={formData.description}
              onChange={handleChange}
              rows="5"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Location *</label>
              <input
                type="text"
                name="location"
                placeholder="e.g. Bangalore, India"
                value={formData.location}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Job Type *</label>
              <select name="type" value={formData.type} onChange={handleChange} required>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Category *</label>
              <select name="category" value={formData.category} onChange={handleChange} required>
                <option value="Technology">Technology</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Finance">Finance</option>
                <option value="Education">Education</option>
                <option value="Marketing">Marketing</option>
                <option value="Sales">Sales</option>
                <option value="Engineering">Engineering</option>
                <option value="Design">Design</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Experience Level *</label>
              <select name="experienceLevel" value={formData.experienceLevel} onChange={handleChange} required>
                <option value="Entry Level">Entry Level</option>
                <option value="Mid Level">Mid Level</option>
                <option value="Senior Level">Senior Level</option>
                <option value="Lead">Lead</option>
                <option value="Manager">Manager</option>
                <option value="Director">Director</option>
              </select>
            </div>
          </div>

          {/* ✅ FIXED: Salary fields - flat structure */}
          <div className="form-row">
            <div className="form-group">
              <label>Min Salary</label>
              <input
                type="number"
                name="minSalary"
                placeholder="e.g. 50000"
                value={formData.minSalary}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Max Salary</label>
              <input
                type="number"
                name="maxSalary"
                placeholder="e.g. 80000"
                value={formData.maxSalary}
                onChange={handleChange}
              />
            </div>

            {/* ✅ FIXED: Currency dropdown */}
            <div className="form-group">
              <label>Currency</label>
              <select 
                name="currency" 
                value={formData.currency} 
                onChange={handleChange}
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Skills Required * (comma separated)</label>
            <input
              type="text"
              name="skills"
              placeholder="e.g. JavaScript, React, Node.js"
              value={formData.skills}
              onChange={handleChange}
              required
            />
            <small>Separate skills with commas</small>
          </div>

          <div className="form-group">
            <label>Requirements (one per line)</label>
            <textarea
              name="requirements"
              placeholder="e.g. 5+ years of experience&#10;B.Tech in CS"
              value={formData.requirements}
              onChange={handleChange}
              rows="3"
            />
          </div>

          <div className="form-group">
            <label>Responsibilities (one per line)</label>
            <textarea
              name="responsibilities"
              placeholder="e.g. Build scalable applications&#10;Lead a team"
              value={formData.responsibilities}
              onChange={handleChange}
              rows="3"
            />
          </div>

          <div className="form-group">
            <label>Benefits (one per line)</label>
            <textarea
              name="benefits"
              placeholder="e.g. Health insurance&#10;Stock options"
              value={formData.benefits}
              onChange={handleChange}
              rows="2"
            />
          </div>

          <div className="form-group">
            <label>Application Deadline *</label>
            <input
              type="date"
              name="applicationDeadline"
              value={formData.applicationDeadline}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
              />
              {' '}Active (visible to candidates)
            </label>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Posting...' : 'Post Job'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PostJob;