import React, { useState, useEffect, useMemo } from "react";
import SearchBar from "../components/SearchBar.jsx";
import CategoryBar from "../components/CategoryBar.jsx";
import SaveButton from "../components/SaveButton.jsx";
import PaperList from "../components/PaperList.jsx";
import LibraryView from "../components/LibraryView.jsx";
import LoadingSkeleton from "../components/LoadingSkeleton.jsx";
import {
  getPapers,
  getCategories,
  addCategory,
  deleteCategory,
  deletePaper,
} from "../storage/storage.js";

const Popup = () => {
  const [viewMode, setViewMode] = useState("recent"); // "recent" | "library"
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [papers, setPapers] = useState([]);
  const [categories, setCategories] = useState(["All"]);
  const [loading, setLoading] = useState(true);

  // Load data from storage on component mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [loadedPapers, loadedCategories] = await Promise.all([
        getPapers(),
        getCategories(),
      ]);

      setPapers(loadedPapers);
      setCategories(loadedCategories);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (query) => {
    setSearchQuery(query);
  };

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

  const handleAddCategory = async (categoryName) => {
    try {
      const updatedCategories = await addCategory(categoryName);
      setCategories(updatedCategories);
    } catch (error) {
      console.error("Error adding category:", error);
      // Could show error toast here
    }
  };

  const handleDeleteCategory = async (categoryName) => {
    try {
      const updatedCategories = await deleteCategory(categoryName);
      setCategories(updatedCategories);

      // Reload papers to get updated categories
      const updatedPapers = await getPapers();
      setPapers(updatedPapers);

      // Remove deleted category from selected categories
      setSelectedCategories((prevSelected) =>
        prevSelected.filter((cat) => cat !== categoryName),
      );
    } catch (error) {
      console.error("Error deleting category:", error);
      // Could show error toast here
    }
  };

  const handleOpenPaper = async (paper) => {
    try {
      await chrome.tabs.create({ url: paper.url });
    } catch (error) {
      console.error("Error opening paper:", error);
    }
  };

  const handleCopyPaper = async (paper) => {
    try {
      await navigator.clipboard.writeText(paper.url);
      // Could show a toast notification here
    } catch (error) {
      console.error("Error copying paper URL:", error);
    }
  };

  const handleDeletePaper = async (paper) => {
    try {
      await deletePaper(paper.id);
      // Update UI state immediately
      setPapers((prevPapers) => prevPapers.filter((p) => p.id !== paper.id));
    } catch (error) {
      console.error("Error deleting paper:", error);
    }
  };

  const handlePaperSaved = (newPaper) => {
    // Add the new paper to the state
    setPapers((prevPapers) => [newPaper, ...prevPapers]);
  };

  // Get recent papers (3 most recent)
  const recentPapers = useMemo(() => {
    return papers
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 3);
  }, [papers]);

  // Filtered papers for recent view
  const filteredRecentPapers = useMemo(() => {
    return (
      recentPapers
        // Category filter (multi-select)
        .filter((paper) => {
          if (selectedCategories.length === 0) {
            return true; // Show all if no categories selected
          }
          return selectedCategories.includes(paper.category);
        })
        // Search filter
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
    );
  }, [recentPapers, searchQuery, selectedCategories]);

  // Show loading skeleton while loading
  if (loading) {
    return (
      <div className="popup-container">
        <LoadingSkeleton />
      </div>
    );
  }

  // Render Library View
  if (viewMode === "library") {
    return (
      <div className="popup-container">
        <LibraryView
          papers={papers}
          onBack={() => setViewMode("recent")}
          onOpen={handleOpenPaper}
          onCopy={handleCopyPaper}
          onDelete={handleDeletePaper}
        />
      </div>
    );
  }

  // Render Recent View (default)
  return (
    <div className="popup-container">
      <div className="header">
        <h1 className="title">MARKIFY</h1>
        <p className="subtitle">Recent Papers</p>
      </div>

      <div className="search-section">
        <SearchBar value={searchQuery} onChange={handleSearchChange} />
      </div>

      <div className="category-section">
        <CategoryBar
          categories={categories}
          selectedCategories={selectedCategories}
          onToggleCategory={handleToggleCategory}
          onAddCategory={handleAddCategory}
          onDeleteCategory={handleDeleteCategory}
        />
      </div>

      <div className="save-section">
        <SaveButton onPaperSaved={handlePaperSaved} />
      </div>

      <div className="papers-section">
        <div className="recent-papers-header">
          <h3>Recent Papers</h3>
          <span className="recent-count">
            {filteredRecentPapers.length} of {papers.length}
          </span>
        </div>
        <PaperList
          papers={filteredRecentPapers}
          onOpen={handleOpenPaper}
          onCopy={handleCopyPaper}
          onDelete={handleDeletePaper}
        />

        {/* View All button */}
        {papers.length > 3 && (
          <div className="view-all-section">
            <button
              className="view-all-button"
              onClick={() => setViewMode("library")}
            >
              View All Papers ({papers.length})
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Popup;
