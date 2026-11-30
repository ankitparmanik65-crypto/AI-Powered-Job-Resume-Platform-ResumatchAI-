import React from 'react';
import './Skeleton.css';

export const SkeletonCard = () => (
  <div className="skeleton-card">
    <div className="skeleton-line skeleton-title"></div>
    <div className="skeleton-line skeleton-text"></div>
    <div className="skeleton-line skeleton-text short"></div>
    <div className="skeleton-line skeleton-button"></div>
  </div>
);

export const SkeletonJobCard = () => (
  <div className="skeleton-job-card">
    <div className="skeleton-line skeleton-title"></div>
    <div className="skeleton-line skeleton-text short"></div>
    <div className="skeleton-tags">
      <div className="skeleton-tag"></div>
      <div className="skeleton-tag"></div>
      <div className="skeleton-tag"></div>
    </div>
    <div className="skeleton-line skeleton-text"></div>
    <div className="skeleton-line skeleton-text short"></div>
  </div>
);

export const SkeletonStat = () => (
  <div className="skeleton-stat">
    <div className="skeleton-circle"></div>
    <div className="skeleton-stat-content">
      <div className="skeleton-line skeleton-text short"></div>
      <div className="skeleton-line skeleton-title"></div>
    </div>
  </div>
);

export const SkeletonTable = ({ rows = 5 }) => (
  <div className="skeleton-table">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="skeleton-row">
        <div className="skeleton-line"></div>
        <div className="skeleton-line"></div>
        <div className="skeleton-line short"></div>
      </div>
    ))}
  </div>
);