import React, { useState } from "react";

const PaperCard = ({ paper, onOpen, onCopy, onDelete }) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleOpen = () => {
    onOpen && onOpen(paper);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(paper.url);
      // Could show a toast notification here
    } catch (error) {
      console.error("Failed to copy URL:", error);
    }
    onCopy && onCopy(paper);
  };

  const handleDelete = () => {
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = () => {
    onDelete && onDelete(paper);
    setShowDeleteConfirm(false);
  };

  const handleCancelDelete = () => {
    setShowDeleteConfirm(false);
  };

  return (
    <div className="paper-card">
      <h3 className="paper-title">{paper.title}</h3>
      <div className="paper-category">{paper.category}</div>
      <div className="paper-keywords">
        {paper.keywords.map((keyword, index) => (
          <span key={index} className="keyword-tag">
            {keyword}
          </span>
        ))}
      </div>

      {/* Action buttons */}
      <div className="paper-actions">
        <button
          className="paper-action-button open-button"
          onClick={handleOpen}
          title="Open in new tab"
        >
          Open
        </button>
        <button
          className="paper-action-button copy-button"
          onClick={handleCopy}
          title="Copy URL"
        >
          Copy
        </button>
        <button
          className="paper-action-button delete-button"
          onClick={handleDelete}
          title="Delete paper"
        >
          Delete
        </button>
      </div>

      {/* Delete confirmation */}
      {showDeleteConfirm && (
        <div className="paper-delete-confirm">
          <div className="delete-confirm-content">
            <p>Delete "{paper.title}"?</p>
            <div className="delete-confirm-buttons">
              <button
                className="delete-confirm-yes"
                onClick={handleConfirmDelete}
              >
                Delete
              </button>
              <button
                className="delete-confirm-cancel"
                onClick={handleCancelDelete}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaperCard;
