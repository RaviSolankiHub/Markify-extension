// Content script for Markify floating save button
(function () {
  "use strict";

  // Check if button already exists to prevent duplicates
  if (document.getElementById("markify-save-button")) {
    return;
  }

  // Create floating button
  const saveButton = document.createElement("div");
  saveButton.id = "markify-save-button";
  saveButton.className = "markify-floating-button";
  saveButton.textContent = "Save to Markify";

  // Create modal overlay
  const modalOverlay = document.createElement("div");
  modalOverlay.id = "markify-modal-overlay";
  modalOverlay.className = "markify-modal-overlay";
  modalOverlay.style.display = "none";

  // Create modal content
  const modalContent = document.createElement("div");
  modalContent.className = "markify-modal-content";

  // Build modal HTML properly
  const modalHTML =
    '<div class="markify-modal-header">' +
    "<h3>Save to Markify</h3>" +
    '<button class="markify-modal-close" id="markify-close-modal">×</button>' +
    "</div>" +
    '<div class="markify-modal-body">' +
    '<div class="markify-form-group">' +
    '<label for="markify-title">Title</label>' +
    '<input type="text" id="markify-title" class="markify-form-input" placeholder="Paper title">' +
    "</div>" +
    '<div class="markify-form-group">' +
    '<label for="markify-url">URL</label>' +
    '<input type="text" id="markify-url" class="markify-form-input" readonly>' +
    "</div>" +
    '<div class="markify-form-group">' +
    '<label for="markify-category">Category</label>' +
    '<input type="text" id="markify-category" class="markify-form-input" placeholder="Select or type new category" list="markify-category-list">' +
    '<datalist id="markify-category-list">' +
    '<option value="">Loading categories...</option>' +
    "</datalist>" +
    '<small class="markify-form-hint">Select existing category or type new one</small>' +
    "</div>" +
    '<div class="markify-form-group">' +
    '<label for="markify-keywords">Keywords</label>' +
    '<input type="text" id="markify-keywords" class="markify-form-input" placeholder="transformer, attention, NLP">' +
    '<small class="markify-form-hint">Enter keywords separated by commas</small>' +
    "</div>" +
    "</div>" +
    '<div class="markify-modal-footer">' +
    '<button id="markify-cancel-btn" class="markify-btn markify-btn-cancel">Cancel</button>' +
    '<button id="markify-save-btn" class="markify-btn markify-btn-save">Save</button>' +
    "</div>";

  modalContent.innerHTML = modalHTML;
  modalOverlay.appendChild(modalContent);

  // Add elements to page
  document.body.appendChild(saveButton);
  document.body.appendChild(modalOverlay);

  // Attach event listeners after elements are in DOM
  // Add click handler for floating button
  saveButton.addEventListener("click", async () => {
    try {
      // Wait a moment for page to be fully loaded
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Auto-fill form fields
      const titleElement = document.getElementById("markify-title");
      const urlElement = document.getElementById("markify-url");

      // Get title with multiple fallback methods
      let pageTitle = document.title;

      // Enhanced PDF title extraction
      if (!pageTitle || pageTitle.trim() === "" || pageTitle.includes(".pdf")) {
        // Try to get title from URL filename (for PDFs and documents)
        const url = window.location.href;
        const filename = url.split("/").pop().split("?")[0];

        if (filename && filename.includes(".")) {
          // Remove file extension and clean up
          const nameWithoutExt = filename.substring(
            0,
            filename.lastIndexOf("."),
          );
          // Replace underscores, hyphens with spaces and decode URL encoding
          const cleanName = decodeURIComponent(nameWithoutExt)
            .replace(/[_-]/g, " ")
            .replace(/\s+/g, " ")
            .trim();

          if (cleanName && cleanName.length > 0) {
            pageTitle = cleanName;
          }
        }
      }

      // Try to get title from h1 element (for HTML pages)
      if (!pageTitle || pageTitle.trim() === "") {
        const h1Element = document.querySelector("h1");
        if (h1Element) {
          pageTitle = h1Element.textContent.trim();
        }
      }

      // Try to get title from meta tags (for HTML pages)
      if (!pageTitle || pageTitle.trim() === "") {
        const metaTitle =
          document.querySelector('meta[property="og:title"]') ||
          document.querySelector('meta[name="title"]');
        if (metaTitle) {
          pageTitle = metaTitle.getAttribute("content") || metaTitle.content;
        }
      }

      // Final fallback
      if (!pageTitle || pageTitle.trim() === "") {
        pageTitle = "Untitled Document";
      }

      if (titleElement) {
        titleElement.value = pageTitle;
        console.log("Setting title:", pageTitle);
      } else {
        console.error("Title element not found!");
      }

      if (urlElement) {
        urlElement.value = window.location.href;
        console.log("Setting URL:", window.location.href);
      } else {
        console.error("URL element not found!");
      }

      // Load categories from storage
      await loadCategories();

      // Show modal
      modalOverlay.style.display = "flex";
    } catch (error) {
      console.error("Error opening modal:", error);
    }
  });

  // Save button click handler
  document
    .getElementById("markify-save-btn")
    .addEventListener("click", async () => {
      try {
        const title = document.getElementById("markify-title").value.trim();
        const url = document.getElementById("markify-url").value.trim();

        const keywordsString = document
          .getElementById("markify-keywords")
          .value.trim();
        const keywords = parseKeywords(keywordsString);

        // Handle category input
        const categoryInput = document
          .getElementById("markify-category")
          .value.trim();
        let category = categoryInput || "Uncategorized";

        // Add category to storage if it doesn't exist
        if (categoryInput) {
          await addCategoryToStorage(categoryInput);
        }

        if (!title || !url) {
          alert("Please fill in title and URL");
          return;
        }

        // Send message to background script
        chrome.runtime.sendMessage({
          type: "SAVE_PAPER",
          paper: { title, url, category, keywords },
        });

        // Close modal and show success message
        modalOverlay.style.display = "none";
        showSaveMessage();
      } catch (error) {
        console.error("Error saving paper:", error);
        alert("Error saving paper. Please try again.");
      }
    });

  // Cancel button click handler
  document
    .getElementById("markify-cancel-btn")
    .addEventListener("click", () => {
      modalOverlay.style.display = "none";
    });

  // Close button click handler
  document
    .getElementById("markify-close-modal")
    .addEventListener("click", () => {
      modalOverlay.style.display = "none";
    });

  // Close modal when clicking overlay background
  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) {
      modalOverlay.style.display = "none";
    }
  });

  // Add new category to storage
  async function addCategoryToStorage(newCategoryName) {
    try {
      const response = await chrome.runtime.sendMessage({
        type: "ADD_CATEGORY",
        categoryName: newCategoryName,
      });

      if (response.success) {
        console.log("Category added successfully:", newCategoryName);
      } else if (response.error === "duplicate") {
        console.log("Category already exists:", newCategoryName);
      }
    } catch (error) {
      console.error("Error adding category:", error);
    }
  }

  // Load categories from storage
  async function loadCategories() {
    try {
      const response = await chrome.runtime.sendMessage({
        type: "GET_CATEGORIES",
      });
      const categories = response.categories || [
        "All",
        "Machine Learning",
        "Security",
      ];

      const categoryDatalist = document.getElementById("markify-category-list");
      categoryDatalist.innerHTML = "";

      categories.forEach((category) => {
        if (category !== "All") {
          // Don't include "All" in save modal
          const option = document.createElement("option");
          option.value = category;
          categoryDatalist.appendChild(option);
        }
      });

      // Set default to first category (not "All")
      if (categories.length > 1) {
        const firstCategory =
          categories.find((c) => c !== "All") || "Uncategorized";
        document.getElementById("markify-category").value = firstCategory;
      }
    } catch (error) {
      console.error("Error loading categories:", error);
      // Fallback categories
      const categoryDatalist = document.getElementById("markify-category-list");
      categoryDatalist.innerHTML =
        '<option value="Machine Learning">Machine Learning</option><option value="Security">Security</option><option value="Uncategorized">Uncategorized</option>';
      document.getElementById("markify-category").value = "Uncategorized";
    }
  }

  // Parse keywords from comma-separated string to array
  function parseKeywords(keywordsString) {
    if (!keywordsString || keywordsString.trim() === "") {
      return [];
    }
    return keywordsString
      .split(",")
      .map((keyword) => keyword.trim())
      .filter((keyword) => keyword.length > 0);
  }

  // Show temporary save message
  function showSaveMessage() {
    const message = document.createElement("div");
    message.id = "markify-save-message";
    message.className = "markify-save-message";
    message.textContent = "Saved to Markify ";
    document.body.appendChild(message);

    // Remove message after 2 seconds
    setTimeout(() => {
      if (message.parentNode) {
        message.parentNode.removeChild(message);
      }
    }, 2000);
  }
})();
