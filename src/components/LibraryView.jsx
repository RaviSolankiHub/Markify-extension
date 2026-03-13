import React, { useState, useMemo } from "react";
import SearchBar from "./SearchBar.jsx";
import PaperList from "./PaperList.jsx";

const LibraryView = ({ papers, onBack, onOpen, onCopy, onDelete }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [keywordFilter, setKeywordFilter] = useState("");
  const [selectedCategories, setSelectedCategories] = useState([]);

  const handleToggleCategory = (category) => {
    setSelectedCategories((prevSelected) => {
      if (prevSelected.includes(category)) {
        // Remove category if already selected
        return prevSelected.filter((cat) => cat !== category);
      } else {
        // Add category if not selected
        return [...prevSelected, category];
      }
    });
  };

  // Get unique categories from papers
  const availableCategories = useMemo(() => {
    const categories = new Set(papers.map((paper) => paper.category));
    return ["All", ...Array.from(categories).sort()];
  }, [papers]);

  // Filter papers based on search, keyword filter, and categories
  const filteredPapers = useMemo(() => {
    return (
      papers
        // Category filter (multi-select)
        .filter((paper) => {
          if (selectedCategories.length === 0) {
            return true; // Show all if no categories selected
          }
          return selectedCategories.includes(paper.category);
        })
        // Search filter (title, URL, keywords)
        .filter((paper) => {
          if (searchQuery.trim() === "") {
            return true;
          }

          const searchTerm = searchQuery.toLowerCase().trim();
          const titleMatch = paper.title.toLowerCase().includes(searchTerm);
          const urlMatch = paper.url.toLowerCase().includes(searchTerm);
          const keywordsText = paper.keywords.join(" ").toLowerCase();
          const keywordsMatch = keywordsText.includes(searchTerm);

          return titleMatch || urlMatch || keywordsMatch;
        })
        // Keyword filter
        .filter((paper) => {
          if (keywordFilter.trim() === "") {
            return true;
          }

          return paper.keywords.some((keyword) =>
            keyword.toLowerCase().includes(keywordFilter.toLowerCase()),
          );
        })
    );
  }, [papers, searchQuery, keywordFilter, selectedCategories]);

  return (
    <div className="library-view">
      {/* Header with back button */}
      <div className="library-header">
        <button className="back-button" onClick={onBack}>
          ← Back
        </button>
        <h2 className="library-title">Library</h2>
      </div>

      {/* Category filter */}
      <div className="library-categories">
        <div className="category-bar">
          <div className="category-buttons">
            {availableCategories.map((category) => (
              <div key={category} className="category-button-wrapper">
                <button
                  className={`category-button ${
                    selectedCategories.includes(category) ? "active" : ""
                  }`}
                  onClick={() => handleToggleCategory(category)}
                >
                  {category}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Search and filter section */}
      <div className="library-search-section">
        <div className="search-container">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search papers..."
          />
        </div>
        <div className="keyword-filter-container">
          <input
            type="text"
            className="keyword-filter-input"
            value={keywordFilter}
            onChange={(e) => setKeywordFilter(e.target.value)}
            placeholder="Filter by keywords..."
          />
        </div>
      </div>

      {/* Paper list */}
      <div className="library-papers-section">
        {filteredPapers.length === 0 ? (
          <div className="no-papers-message">
            <p>No papers found</p>
            <p className="no-papers-hint">
              Try adjusting your search, keyword filter, or category selection
            </p>
          </div>
        ) : (
          <PaperList
            papers={filteredPapers}
            onOpen={onOpen}
            onCopy={onCopy}
            onDelete={onDelete}
          />
        )}
      </div>
    </div>
  );
};

export default LibraryView;
