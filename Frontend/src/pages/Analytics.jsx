import React, { useState, useEffect } from 'react';
import {
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { SkeletonCard, SkeletonStat } from '../components/common/Skeleton';

const COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#06b6d4'];
const RADIAN = Math.PI / 180;

const Analytics = () => {
  const { isRecruiter } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [isRecruiter]);

  const fetchAnalytics = async () => {
    try {
      const endpoint = isRecruiter ? '/analytics/recruiter' : '/analytics/candidate';
      const { data } = await API.get(endpoint);
      if (data.success) {
        setAnalytics(data.data);
      }
    } catch (error) {
      console.error('Analytics error:', error);
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="analytics-page">
        <div className="card">
          <div className="skeleton-line skeleton-title" style={{ width: '250px' }}></div>
        </div>
        <div className="stats-grid">
          <SkeletonStat /><SkeletonStat /><SkeletonStat />
          <SkeletonStat /><SkeletonStat /><SkeletonStat />
        </div>
        <div className="charts-grid">
          <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
        </div>
      </div>
    );
  }

  if (!analytics) {
    return <div className="loading-spinner">No data available</div>;
  }

  return (
    <div className="analytics-page">
      <div className="card">
        <h1 className="card-title">📊 Analytics Dashboard</h1>
        <p>Insights and statistics for your {isRecruiter ? 'recruiting' : 'job search'} activity</p>
      </div>

      {isRecruiter 
        ? <RecruiterAnalytics data={analytics} />
        : <CandidateAnalytics data={analytics} />
      }
    </div>
  );
};

// ============ CHART WRAPPER WITH RESIZE ============
const ChartBox = ({ children, height = 300 }) => {
  const ref = React.useRef(null);
  const [width, setWidth] = React.useState(0);

  React.useEffect(() => {
    const updateWidth = () => {
      if (ref.current) {
        setWidth(ref.current.offsetWidth);
      }
    };
    
    updateWidth();
    window.addEventListener('resize', updateWidth);
    
    // Also update after a short delay to catch layout shifts
    const timeout = setTimeout(updateWidth, 100);
    
    return () => {
      window.removeEventListener('resize', updateWidth);
      clearTimeout(timeout);
    };
  }, []);

  return (
    <div ref={ref} style={{ width: '100%', height: `${height}px`, minHeight: `${height}px` }}>
      {width > 0 && children(width, height)}
    </div>
  );
};

// ============ CANDIDATE ANALYTICS ============
const CandidateAnalytics = ({ data }) => {
  const { summary, statusData, timelineData, topSkills, atsData, matchDistribution } = data;

  return (
    <>
      <div className="stats-grid">
        <SmallStat icon="📊" title="Applications" value={summary.totalApplications} color="#f59e0b" />
        <SmallStat icon="✅" title="Shortlisted" value={summary.shortlisted} color="#10b981" />
        <SmallStat icon="🎉" title="Hired" value={summary.hired} color="#06b6d4" />
        <SmallStat icon="⭐" title="Saved" value={summary.savedJobs} color="#8b5cf6" />
        <SmallStat icon="🎯" title="Matches" value={summary.jobMatches} color="#ec4899" />
        <SmallStat icon="📈" title="ATS Score" value={`${summary.atsScore}%`} color="#3b82f6" />
      </div>

      <div className="charts-grid">
        {/* Application Status Pie Chart */}
        <div className="card">
          <h3>🥧 Application Status</h3>
          {!statusData || statusData.length === 0 ? (
            <div className="chart-empty">
              <span>📊</span>
              <p>No applications yet</p>
              <small>Apply to jobs to see stats</small>
            </div>
          ) : (
            <>
              <ChartBox height={280}>
                {(width, height) => (
                  <PieChart width={width} height={height}>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={renderCustomLabel}
                      outerRadius={80}
                      dataKey="value"
                      isAnimationActive={false}
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                )}
              </ChartBox>

              <div className="custom-legend">
                {statusData.map((entry, index) => (
                  <div key={index} className="custom-legend-item">
                    <span className="legend-dot" style={{ background: COLORS[index % COLORS.length] }}></span>
                    <span className="legend-label">{entry.name} ({entry.value})</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* ATS Score Breakdown */}
        <div className="card">
          <h3>🎯 ATS Score Breakdown</h3>
          {!atsData || atsData.length === 0 ? (
            <div className="chart-empty">
              <span>📈</span>
              <p>No ATS data</p>
              <small>Upload resume to see score</small>
            </div>
          ) : (
            <ChartBox height={300}>
              {(width, height) => (
                <BarChart width={width} height={height} data={atsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="score" fill="#4fc3f7" radius={[8, 8, 0, 0]} />
                </BarChart>
              )}
            </ChartBox>
          )}
        </div>

        {/* Application Timeline */}
        <div className="card">
          <h3>📈 Application Timeline</h3>
          {!timelineData || timelineData.length === 0 ? (
            <div className="chart-empty">
              <span>📅</span>
              <p>No timeline data</p>
              <small>Applications over time will appear here</small>
            </div>
          ) : (
            <ChartBox height={300}>
              {(width, height) => (
                <LineChart width={width} height={height} data={timelineData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="applications" stroke="#4fc3f7" strokeWidth={3} dot={{ r: 5 }} />
                </LineChart>
              )}
            </ChartBox>
          )}
        </div>

        {/* Match Score Distribution */}
        <div className="card">
          <h3>🎯 Match Score Distribution</h3>
          {!matchDistribution || matchDistribution.length === 0 ? (
            <div className="chart-empty">
              <span>🎯</span>
              <p>No match data</p>
              <small>Generate matches to see distribution</small>
            </div>
          ) : (
            <ChartBox height={300}>
              {(width, height) => (
                <BarChart width={width} height={height} data={matchDistribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="range" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                </BarChart>
              )}
            </ChartBox>
          )}
        </div>

        {/* Top Skills */}
        <div className="card full-width">
          <h3>🎯 Top Skills</h3>
          {!topSkills || topSkills.length === 0 ? (
            <div className="chart-empty">
              <span>💼</span>
              <p>No skills detected</p>
              <small>Upload resume to see your skills</small>
            </div>
          ) : (
            <ChartBox height={350}>
              {(width, height) => (
                <BarChart width={width} height={height} data={topSkills} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" domain={[0, 100]} />
                  <YAxis dataKey="skill" type="category" width={120} />
                  <Tooltip />
                  <Bar dataKey="level" fill="#10b981" radius={[0, 8, 8, 0]} />
                </BarChart>
              )}
            </ChartBox>
          )}
        </div>
      </div>
    </>
  );
};

// ============ RECRUITER ANALYTICS ============
const RecruiterAnalytics = ({ data }) => {
  const { summary, jobPerformance, statusData, timelineData, topSkills, funnelData } = data;

  return (
    <>
      <div className="stats-grid">
        <SmallStat icon="💼" title="Total Jobs" value={summary.totalJobs} color="#4fc3f7" />
        <SmallStat icon="👁️" title="Total Views" value={summary.totalViews} color="#8b5cf6" />
        <SmallStat icon="📋" title="Applications" value={summary.totalApplications} color="#f59e0b" />
        <SmallStat icon="✅" title="Shortlisted" value={summary.shortlisted} color="#10b981" />
        <SmallStat icon="🎉" title="Hired" value={summary.hired} color="#06b6d4" />
        <SmallStat icon="📊" title="Hire Rate" value={`${summary.hireRate}%`} color="#ec4899" />
      </div>

      <div className="charts-grid">
        {/* Application Status */}
        <div className="card">
          <h3>🥧 Application Status</h3>
          {!statusData || statusData.length === 0 ? (
            <div className="chart-empty">
              <span>📊</span>
              <p>No applications yet</p>
              <small>Applications will appear here</small>
            </div>
          ) : (
            <>
              <ChartBox height={280}>
                {(width, height) => (
                  <PieChart width={width} height={height}>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={renderCustomLabel}
                      outerRadius={80}
                      dataKey="value"
                      isAnimationActive={false}
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                )}
              </ChartBox>

              <div className="custom-legend">
                {statusData.map((entry, index) => (
                  <div key={index} className="custom-legend-item">
                    <span className="legend-dot" style={{ background: COLORS[index % COLORS.length] }}></span>
                    <span className="legend-label">{entry.name} ({entry.value})</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Hiring Funnel */}
        <div className="card">
          <h3>📊 Hiring Funnel</h3>
          {!funnelData || funnelData.length === 0 ? (
            <div className="chart-empty">
              <span>📊</span>
              <p>No funnel data</p>
              <small>Applications will appear here</small>
            </div>
          ) : (
            <ChartBox height={300}>
              {(width, height) => (
                <BarChart width={width} height={height} data={funnelData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="stage" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#4fc3f7" radius={[8, 8, 0, 0]} />
                </BarChart>
              )}
            </ChartBox>
          )}
        </div>

        {/* Application Timeline */}
        <div className="card">
          <h3>📈 Application Timeline</h3>
          {!timelineData || timelineData.length === 0 ? (
            <div className="chart-empty">
              <span>📅</span>
              <p>No timeline data</p>
              <small>Applications over time will appear here</small>
            </div>
          ) : (
            <ChartBox height={300}>
              {(width, height) => (
                <LineChart width={width} height={height} data={timelineData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="applications" stroke="#10b981" strokeWidth={3} dot={{ r: 5 }} />
                </LineChart>
              )}
            </ChartBox>
          )}
        </div>

        {/* Job Performance */}
        <div className="card">
          <h3>💼 Job Performance</h3>
          {!jobPerformance || jobPerformance.length === 0 ? (
            <div className="chart-empty">
              <span>💼</span>
              <p>No jobs posted yet</p>
              <small>Post jobs to see performance</small>
            </div>
          ) : (
            <>
              <ChartBox height={300}>
                {(width, height) => (
                  <BarChart width={width} height={height} data={jobPerformance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="title" angle={-20} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="applications" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="views" fill="#4fc3f7" radius={[6, 6, 0, 0]} />
                  </BarChart>
                )}
              </ChartBox>

              <div className="custom-legend">
                <div className="custom-legend-item">
                  <span className="legend-dot" style={{ background: '#f59e0b' }}></span>
                  <span className="legend-label">Applications</span>
                </div>
                <div className="custom-legend-item">
                  <span className="legend-dot" style={{ background: '#4fc3f7' }}></span>
                  <span className="legend-label">Views</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Top Skills */}
        <div className="card full-width">
          <h3>🎯 Top Skills in Applicants</h3>
          {!topSkills || topSkills.length === 0 ? (
            <div className="chart-empty">
              <span>💼</span>
              <p>No skills data</p>
              <small>Applicant skills will appear here</small>
            </div>
          ) : (
            <ChartBox height={350}>
              {(width, height) => (
                <BarChart width={width} height={height} data={topSkills} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="skill" type="category" width={120} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[0, 8, 8, 0]} />
                </BarChart>
              )}
            </ChartBox>
          )}
        </div>
      </div>
    </>
  );
};

// ============ HELPERS ============
const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (!percent || percent < 0.08) return null;
  
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text 
      x={x} 
      y={y} 
      fill="white" 
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={12}
      fontWeight="600"
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const SmallStat = ({ icon, title, value, color }) => (
  <div className="small-stat" style={{ borderLeft: `4px solid ${color}` }}>
    <span className="small-stat-icon">{icon}</span>
    <div>
      <p className="small-stat-title">{title}</p>
      <h3 className="small-stat-value" style={{ color }}>{value}</h3>
    </div>
  </div>
);

export default Analytics;