import React, { useState, useEffect } from "react";

const SaveModal = ({ isOpen, onClose, onSave, initialData = {} }) => {
  const [title, setTitle] = useState(initialData.title || "");
  const [url, setUrl] = useState(initialData.url || "");
  const [keywords, setKeywords] = useState("");
  const [category, setCategory] = useState("Machine Learning");
  const [categories, setCategories] = useState([
    "Machine Learning",
    "Security",
  ]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || "");
      setUrl(initialData.url || "");
    }
  }, [initialData.title, initialData.url]);

  useEffect(() => {
    // Load categories from storage
    const loadCategories = async () => {
      try {
        const { getCategories } = await import("../storage/storage.js");
        const savedCategories = await getCategories();
        setCategories(savedCategories.filter((cat) => cat !== "All")); // Remove 'All' from save options
        if (savedCategories.length > 0) {
          setCategory(savedCategories[1] || savedCategories[0]); // Select first non-'All' category
        }
      } catch (error) {
        console.error("Error loading categories:", error);
      }
    };
    loadCategories();
  }, []);

  const handleSave = async () => {
    if (!title.trim() || !url.trim()) {
      setError("Title and URL are required");
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      const keywordsArray = keywords
        .split(",")
        .map((k) => k.trim())
        .filter((k) => k.length > 0);

      const paperData = {
        title: title.trim(),
        url: url.trim(),
        keywords: keywordsArray,
        category: category,
      };

      await onSave(paperData);
      handleClose();
    } catch (error) {
      setError(error.message || "Failed to save paper");
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    setTitle("");
    setUrl("");
    setKeywords("");
    setCategory("Machine Learning");
    setError("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3>Save Research Paper</h3>
          <button className="modal-close" onClick={handleClose}>
            ×
          </button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="form-input"
              placeholder="Paper title"
            />
          </div>

          <div className="form-group">
            <label>URL</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="form-input"
              placeholder="Paper URL"
              readOnly
            />
          </div>

          <div className="form-group">
            <label>Keywords (comma separated)</label>
            <input
              type="text"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              className="form-input"
              placeholder="e.g., machine learning, neural networks"
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="form-select"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {error && <div className="error-message">{error}</div>}
        </div>

        <div className="modal-footer">
          <button
            className="modal-button modal-button-cancel"
            onClick={handleClose}
            disabled={isSaving}
          >
            Cancel
          </button>
          <button
            className="modal-button modal-button-save"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SaveModal;
