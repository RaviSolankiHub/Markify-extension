import React, { useState } from "react";
import SaveModal from "./SaveModal.jsx";
import { getCurrentTab } from "../storage/storage.js";

const SaveButton = ({ onPaperSaved, text = "Save Current Page" }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [tabData, setTabData] = useState(null);

  const handleClick = async () => {
    setIsLoading(true);

    try {
      const tab = await getCurrentTab();
      console.log("SaveButton - received tab:", tab);
      console.log("Tab properties:", Object.keys(tab));
      console.log("Tab URL:", tab.url);
      console.log("Tab title:", tab.title);

      if (tab) {
        // For now just save the URL as requested
        const tabData = {
          title: tab.title || "Untitled Page",
          url: tab.url || "https://example.com",
        };
        console.log("Setting tab data:", tabData);

        setTabData(tabData);
        setIsModalOpen(true);
      } else {
        console.error("Could not get current tab information - no tab object");
      }
    } catch (error) {
      console.error("Error getting current tab:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (paperData) => {
    try {
      const { savePaper } = await import("../storage/storage.js");
      const savedPaper = await savePaper(paperData);
      onPaperSaved && onPaperSaved(savedPaper);
      return savedPaper;
    } catch (error) {
      throw error;
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTabData(null);
  };

  return (
    <>
      <div className="save-button-container">
        <button
          className="save-button"
          onClick={handleClick}
          disabled={isLoading}
        >
          {isLoading ? "Loading..." : text}
        </button>
      </div>

      <SaveModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSave}
        initialData={tabData || {}}
      />
    </>
  );
};

export default SaveButton;
