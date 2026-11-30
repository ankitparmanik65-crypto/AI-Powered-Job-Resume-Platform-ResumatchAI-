import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';

const EditJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    description: '',
    location: '',
    type: 'Full-time',
    category: 'Technology',
    experienceLevel: 'Mid Level',
    salary: {
      min: '',
      max: '',
      currency: 'USD'
    },
    skills: '',
    requirements: '',
    responsibilities: '',
    benefits: '',
    applicationDeadline: '',
    isActive: true
  });

  useEffect(() => {
    fetchJob();
  }, [id]);

  const fetchJob = async () => {
    try {
      const { data } = await API.get(`/jobs/${id}`);
      if (data.success) {
        const job = data.data;
        setFormData({
          title: job.title || '',
          company: job.company || '',
          description: job.description || '',
          location: job.location || '',
          type: job.type || 'Full-time',
          category: job.category || 'Technology',
          experienceLevel: job.experienceLevel || 'Mid Level',
          salary: {
            min: job.salary?.min || '',
            max: job.salary?.max || '',
            currency: job.salary?.currency || 'USD'
          },
          skills: job.skills?.join(', ') || '',
          requirements: job.requirements?.join('\n') || '',
          responsibilities: job.responsibilities?.join('\n') || '',
          benefits: job.benefits?.join('\n') || '',
          applicationDeadline: job.applicationDeadline ? job.applicationDeadline.split('T')[0] : '',
          isActive: job.isActive !== undefined ? job.isActive : true
        });
      }
    } catch (error) {
      toast.error('Failed to fetch job');
      navigate('/recruiter/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Handle checkbox
    if (name === 'isActive') {
      setFormData(prev => ({ ...prev, isActive: checked }));
      return;
    }
    
    // Handle salary fields
    if (name === 'minSalary') {
      setFormData(prev => ({
        ...prev,
        salary: { ...prev.salary, min: value }
      }));
      return;
    }
    
    if (name === 'maxSalary') {
      setFormData(prev => ({
        ...prev,
        salary: { ...prev.salary, max: value }
      }));
      return;
    }
    
    // Handle currency
    if (name === 'currency') {
      setFormData(prev => ({
        ...prev,
        salary: { ...prev.salary, currency: value }
      }));
      return;
    }
    
    // Handle all other fields
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const jobData = {
      ...formData,
      skills: formData.skills.split(',').map(s => s.trim()).filter(s => s),
      requirements: formData.requirements.split('\n').filter(r => r.trim()),
      responsibilities: formData.responsibilities.split('\n').filter(r => r.trim()),
      benefits: formData.benefits.split('\n').filter(b => b.trim()),
      salary: {
        ...formData.salary,
        min: parseInt(formData.salary.min) || 0,
        max: parseInt(formData.salary.max) || 0
      }
    };

    try {
      const { data } = await API.put(`/jobs/${id}`, jobData);
      if (data.success) {
        toast.success('Job updated successfully!');
        navigate('/recruiter/dashboard');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update job');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loading-spinner">Loading job details...</div>;
  }

  return (
    <div className="post-job">
      <div className="card">
        <h1 className="card-title">✏️ Edit Job</h1>
        <p>Update the job details below</p>

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Job Title *</label>
              <input
                type="text"
                name="title"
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

          <div className="form-row">
            <div className="form-group">
              <label>Min Salary</label>
              <input
                type="number"
                name="minSalary"
                placeholder="e.g. 50000"
                value={formData.salary.min}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Max Salary</label>
              <input
                type="number"
                name="maxSalary"
                placeholder="e.g. 80000"
                value={formData.salary.max}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Currency</label>
              <select 
                name="currency" 
                value={formData.salary.currency} 
                onChange={handleChange}
              >
                <option value="USD">USD</option>
                <option value="INR">INR</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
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
              value={formData.requirements}
              onChange={handleChange}
              rows="3"
            />
          </div>

          <div className="form-group">
            <label>Responsibilities (one per line)</label>
            <textarea
              name="responsibilities"
              value={formData.responsibilities}
              onChange={handleChange}
              rows="3"
            />
          </div>

          <div className="form-group">
            <label>Benefits (one per line)</label>
            <textarea
              name="benefits"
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

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Updating...' : 'Update Job'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate('/recruiter/dashboard')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditJob;