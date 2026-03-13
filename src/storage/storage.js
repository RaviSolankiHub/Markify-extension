// Storage helper functions for Markify extension

const STORAGE_KEYS = {
  PAPERS: "papers",
  CATEGORIES: "categories",
};

// Get all papers from storage
export const getPapers = async () => {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEYS.PAPERS);
    return result.papers || [];
  } catch (error) {
    console.error("Error getting papers:", error);
    return [];
  }
};

// Save a paper to storage
export const savePaper = async (paper) => {
  try {
    console.log("Saving paper:", paper);

    const papers = await getPapers();
    console.log("Existing papers:", papers);

    // Check for duplicate URLs
    const isDuplicate = papers.some(
      (existingPaper) => existingPaper.url === paper.url,
    );
    if (isDuplicate) {
      throw new Error("This URL is already saved");
    }

    // Add new paper
    const newPaper = {
      ...paper,
      id: Date.now().toString(), // Generate unique ID
      date: new Date().toISOString(),
    };

    papers.push(newPaper);
    console.log("Updated papers array:", papers);

    await chrome.storage.local.set({ [STORAGE_KEYS.PAPERS]: papers });
    console.log("Paper saved successfully to Chrome storage");

    // Verify it was saved
    const verify = await chrome.storage.local.get(STORAGE_KEYS.PAPERS);
    console.log("Verification - saved papers:", verify);

    return newPaper;
  } catch (error) {
    console.error("Error saving paper:", error);
    throw error;
  }
};

// Delete a paper by ID
export const deletePaper = async (id) => {
  try {
    const papers = await getPapers();
    const updatedPapers = papers.filter((paper) => paper.id !== id);
    await chrome.storage.local.set({ [STORAGE_KEYS.PAPERS]: updatedPapers });
    return updatedPapers;
  } catch (error) {
    console.error("Error deleting paper:", error);
    throw error;
  }
};

// Get all categories from storage
export const getCategories = async () => {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEYS.CATEGORIES);
    return result.categories || ["All"];
  } catch (error) {
    console.error("Error getting categories:", error);
    return ["All"];
  }
};

// Save categories to storage
export const saveCategories = async (categories) => {
  try {
    await chrome.storage.local.set({ [STORAGE_KEYS.CATEGORIES]: categories });
    return true;
  } catch (error) {
    console.error("Error saving categories:", error);
    return false;
  }
};

// Add a new category
export const addCategory = async (categoryName) => {
  try {
    const categories = await getCategories();

    // Check for duplicates (case insensitive)
    const isDuplicate = categories.some(
      (cat) => cat.toLowerCase() === categoryName.toLowerCase(),
    );

    if (isDuplicate) {
      throw new Error("Category already exists");
    }

    // Add new category (before "All" if it exists)
    const updatedCategories = categories.includes("All")
      ? [...categories.filter((cat) => cat !== "All"), categoryName, "All"]
      : [...categories, categoryName];

    await saveCategories(updatedCategories);
    return updatedCategories;
  } catch (error) {
    console.error("Error adding category:", error);
    throw error;
  }
};

// Delete a category
export const deleteCategory = async (categoryName) => {
  try {
    const categories = await getCategories();

    // Don't allow deleting "All"
    if (categoryName === "All") {
      throw new Error('Cannot delete "All" category');
    }

    const updatedCategories = categories.filter((cat) => cat !== categoryName);
    await saveCategories(updatedCategories);

    // Update papers that used this category to "Uncategorized"
    const papers = await getPapers();
    const updatedPapers = papers.map((paper) =>
      paper.category === categoryName
        ? { ...paper, category: "Uncategorized" }
        : paper,
    );

    await chrome.storage.local.set({ [STORAGE_KEYS.PAPERS]: updatedPapers });

    return updatedCategories;
  } catch (error) {
    console.error("Error deleting category:", error);
    throw error;
  }
};

// Get current active tab information
export const getCurrentTab = async () => {
  try {
    console.log("Attempting to get current tab...");
    console.log("Browser detected:", navigator.userAgent);

    // Check if chrome.tabs is available
    if (!chrome.tabs) {
      console.error("chrome.tabs API not available");
      return null;
    }

    console.log("Chrome tabs API available, trying different approaches...");

    // Try multiple approaches to get tab info
    let tab = null;

    // Method 1: Standard query
    try {
      const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      if (tabs && tabs.length > 0) {
        tab = tabs[0];
        console.log("Method 1 - Standard query successful:", tab);
      }
    } catch (error) {
      console.error("Method 1 failed:", error);
    }

    // Method 2: Using activeTab permission
    if (!tab || !tab.url) {
      try {
        const [activeTab] = await chrome.tabs.query({ active: true });
        if (activeTab) {
          tab = activeTab;
          console.log("Method 2 - Active tab query successful:", tab);
        }
      } catch (error) {
        console.error("Method 2 failed:", error);
      }
    }

    if (!tab) {
      console.error("All methods failed");
      return null;
    }

    console.log("Final tab object:", tab);
    console.log("Tab URL available:", !!tab.url);
    console.log("Tab title available:", !!tab.title);

    // Brave browser workaround - check if URL/title are restricted
    const isBrave = navigator.userAgent.includes("Brave");
    console.log("Is Brave browser:", isBrave);

    let finalUrl = tab.url;
    let finalTitle = tab.title;

    // For Brave, try alternative methods or use user input
    if (isBrave && (!finalUrl || !finalTitle)) {
      console.log(
        "Brave detected with restricted access, using fallback approach",
      );

      // Try to get URL from window location (may not work in popup context)
      try {
        if (
          typeof window !== "undefined" &&
          window.location &&
          window.location.href
        ) {
          finalUrl = window.location.href;
          console.log("Got URL from window.location:", finalUrl);
        }
      } catch (e) {
        console.log("Could not get URL from window.location:", e);
      }

      // For title, we'll need user to input it manually in Brave
      finalTitle = finalTitle || "Please enter title manually";
    }

    // Return what we have
    const tabInfo = {
      id: tab.id,
      url: finalUrl || "https://example.com",
      title: finalTitle || "Untitled Page",
      active: tab.active,
      status: tab.status,
      isBrave: isBrave,
    };

    console.log("Final tab info:", tabInfo);
    return tabInfo;
  } catch (error) {
    console.error("Error getting current tab:", error);
    return null;
  }
};
