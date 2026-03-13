// Background service worker for Markify
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "SAVE_PAPER") {
    handleSavePaper(message.paper);
  } else if (message.type === "GET_CATEGORIES") {
    handleGetCategories(sendResponse);
    return true; // Keep message channel open for async response
  } else if (message.type === "ADD_CATEGORY") {
    handleAddCategory(message.categoryName, sendResponse);
    return true; // Keep message channel open for async response
  }
});

async function handleSavePaper(paperData) {
  try {
    console.log("Saving paper from content script:", paperData);

    // Get existing papers
    const result = await chrome.storage.local.get("papers");
    const papers = result.papers || [];

    // Check for duplicate URLs
    const isDuplicate = papers.some((paper) => paper.url === paperData.url);
    if (isDuplicate) {
      console.log("Paper already saved:", paperData.url);
      return;
    }

    // Create new paper object
    const newPaper = {
      ...paperData,
      id: Date.now().toString(),
      date: new Date().toISOString(),
    };

    // Save to storage
    papers.push(newPaper);
    await chrome.storage.local.set({ papers });

    console.log("Paper saved successfully:", newPaper);
  } catch (error) {
    console.error("Error saving paper:", error);
  }
}

async function handleGetCategories(sendResponse) {
  try {
    // Get categories from storage
    const result = await chrome.storage.local.get("categories");
    const categories = result.categories || ["All"];

    console.log("Sending categories to content script:", categories);
    sendResponse({ categories });
  } catch (error) {
    console.error("Error getting categories:", error);
    // Fallback categories
    sendResponse({ categories: ["All"] });
  }
}

async function handleAddCategory(categoryName, sendResponse) {
  try {
    // Get existing categories
    const result = await chrome.storage.local.get("categories");
    let categories = result.categories || ["All"];

    // Check for duplicate category names (case-insensitive)
    const isDuplicate = categories.some(
      (cat) => cat.toLowerCase() === categoryName.toLowerCase(),
    );

    if (isDuplicate) {
      console.log("Category already exists:", categoryName);
      sendResponse({ success: false, error: "duplicate" });
      return;
    }

    // Add new category
    categories.push(categoryName);
    await chrome.storage.local.set({ categories });

    console.log("Category added successfully:", categoryName);
    sendResponse({ success: true });
  } catch (error) {
    console.error("Error adding category:", error);
    sendResponse({ success: false, error: "storage_error" });
  }
}

// Handle extension installation
chrome.runtime.onInstalled.addListener(() => {
  console.log("Markify extension installed");
});
