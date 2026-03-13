// Clear existing categories from storage
chrome.storage.local.remove('categories', () => {
  console.log('Categories cleared from storage');
  
  // Set new default categories (only "All")
  chrome.storage.local.set({ categories: ["All"] }, () => {
    console.log('New default categories set: ["All"]');
  });
});
