import React from 'react';
import { Link } from 'react-router-dom';
import './EmptyState.css';

const EmptyState = ({
  icon = '📭',
  title = 'Nothing here yet',
  description = 'Get started by adding some data',
  actionText,
  actionLink,
  onAction
}) => {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <h2 className="empty-title">{title}</h2>
      <p className="empty-description">{description}</p>
      
      {actionText && actionLink && (
        <Link to={actionLink} className="btn-primary empty-action">
          {actionText}
        </Link>
      )}
      
      {actionText && onAction && (
        <button onClick={onAction} className="btn-primary empty-action">
          {actionText}
        </button>
      )}
    </div>
  );
};

export default EmptyState;