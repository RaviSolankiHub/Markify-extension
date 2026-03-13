import React from 'react'

const LoadingSkeleton = () => {
  return (
    <div className="loading-skeleton">
      {/* Header */}
      <div className="skeleton-header">
        <div className="skeleton-title"></div>
        <div className="skeleton-subtitle"></div>
      </div>

      {/* Search bar */}
      <div className="skeleton-search"></div>

      {/* Category bar */}
      <div className="skeleton-categories">
        <div className="skeleton-category"></div>
        <div className="skeleton-category"></div>
        <div className="skeleton-category"></div>
        <div className="skeleton-category"></div>
      </div>

      {/* Save button */}
      <div className="skeleton-save-button"></div>

      {/* Recent papers skeleton */}
      <div className="skeleton-papers-header">
        <div className="skeleton-papers-title"></div>
        <div className="skeleton-papers-count"></div>
      </div>
      
      {/* Skeleton paper cards */}
      <div className="skeleton-papers-list">
        {[1, 2, 3].map((item) => (
          <div key={item} className="skeleton-paper-card">
            <div className="skeleton-paper-title"></div>
            <div className="skeleton-paper-meta">
              <div className="skeleton-paper-category"></div>
              <div className="skeleton-paper-keywords"></div>
            </div>
            <div className="skeleton-paper-actions">
              <div className="skeleton-action-button"></div>
              <div className="skeleton-action-button"></div>
              <div className="skeleton-action-button"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default LoadingSkeleton
