import React, { useState } from "react";

const CategoryBar = ({
  categories,
  selectedCategories,
  onToggleCategory,
  onAddCategory,
  onDeleteCategory,
}) => {
  const [showAddInput, setShowAddInput] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const handleAddClick = () => {
    if (showAddInput) {
      // Add the category
      if (newCategoryName.trim()) {
        onAddCategory && onAddCategory(newCategoryName.trim());
        setNewCategoryName("");
        setShowAddInput(false);
      }
    } else {
      setShowAddInput(true);
    }
  };

  const handleDeleteClick = (categoryName, event) => {
    event.stopPropagation();
    // Delete category directly without confirmation
    onDeleteCategory && onDeleteCategory(categoryName);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleAddClick();
    } else if (e.key === "Escape") {
      setShowAddInput(false);
      setNewCategoryName("");
    }
  };

  return (
    <div className="category-bar">
      <div className="category-buttons">
        {categories.map((category) => (
          <div key={category} className="category-button-wrapper">
            <button
              className={`category-button ${
                selectedCategories.includes(category) ? "active" : ""
              }`}
              onClick={() => onToggleCategory && onToggleCategory(category)}
            >
              {category}
            </button>

            {/* Delete button for non-All categories */}
            {category !== "All" && (
              <button
                className="category-delete-button"
                onClick={(e) => handleDeleteClick(category, e)}
                title={`Delete ${category}`}
              >
                ×
              </button>
            )}
          </div>
        ))}

        {/* Add category input */}
        {showAddInput && (
          <div className="add-category-input-wrapper">
            <input
              type="text"
              className="add-category-input"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Category name..."
              autoFocus
            />
            <div className="add-category-buttons">
              <button
                className="add-category-confirm"
                onClick={handleAddClick}
                disabled={!newCategoryName.trim()}
              >
                Add
              </button>
              <button
                className="add-category-cancel"
                onClick={() => {
                  setShowAddInput(false);
                  setNewCategoryName("");
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Add button when not showing input */}
        {!showAddInput && (
          <button className="add-category-button" onClick={handleAddClick}>
            Add
          </button>
        )}
      </div>
    </div>
  );
};

export default CategoryBar;
