import React from "react";
import PaperCard from "./PaperCard.jsx";

const PaperList = ({ papers, onOpen, onCopy, onDelete }) => {
  if (papers.length === 0) {
    return (
      <div className="paper-list">
        <div className="no-papers-message">
          <p>No papers found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="paper-list">
      {papers.map((paper) => (
        <PaperCard
          key={paper.id}
          paper={paper}
          onOpen={onOpen}
          onCopy={onCopy}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

export default PaperList;
