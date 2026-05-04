/**
 * Popup script for AI Page Summarizer
 */

document.addEventListener("DOMContentLoaded", async () => {
  const mainView = document.getElementById("main-view");
  const settingsView = document.getElementById("settings-view");
  const summarizeBtn = document.getElementById("summarize-btn");
  const extraActions = document.getElementById("extra-actions");
  const copyBtn = document.getElementById("copy-btn");
  const resetBtn = document.getElementById("reset-btn");
  const settingsBtn = document.getElementById("settings-btn");
  const backBtn = document.getElementById("back-btn");
  const saveKeyBtn = document.getElementById("save-key-btn");
  const apiKeyInput = document.getElementById("api-key-input");
  const pageTitleEl = document.getElementById("page-title");
  const summaryContent = document.getElementById("summary-content");
  const metaStats = document.getElementById("meta-stats");
  const readingTimeEl = document.getElementById("reading-time");
  const wordCountEl = document.getElementById("word-count");
  const statusBar = document.getElementById("status-bar");

  let currentTab = null;

  // 1. Initialize
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    currentTab = tabs[0];
    pageTitleEl.textContent = currentTab.title;

    // Load API key from storage
    const stored = await chrome.storage.local.get(["gemini_api_key"]);
    if (stored.gemini_api_key) {
      apiKeyInput.value = stored.gemini_api_key;
    }

    // Check for cached summary
    const cacheKey = `summary_${currentTab.url}`;
    const cached = await chrome.storage.local.get(cacheKey);
    if (cached[cacheKey]) {
      displaySummary(cached[cacheKey]);
    }
  } catch (err) {
    console.error("Init error:", err);
  }

  // 2. Navigation
  settingsBtn.addEventListener("click", () => {
    mainView.classList.add("hidden");
    settingsView.classList.remove("hidden");
  });

  backBtn.addEventListener("click", () => {
    settingsView.classList.add("hidden");
    mainView.classList.remove("hidden");
  });

  // 3. Actions
  saveKeyBtn.addEventListener("click", async () => {
    const key = apiKeyInput.value.trim();
    await chrome.storage.local.set({ gemini_api_key: key });
    showStatus("Settings saved!");
    settingsView.classList.add("hidden");
    mainView.classList.remove("hidden");
  });

  summarizeBtn.addEventListener("click", async () => {
    const stored = await chrome.storage.local.get(["gemini_api_key"]);
    if (!stored.gemini_api_key) {
      showStatus("Please set your API key in settings first.", true);
      return;
    }

    setLoading(true);
    try {
      // 1. Send message to content script to extract text
      const response = await chrome.tabs.sendMessage(currentTab.id, { action: "extractContent" });
      
      if (!response || !response.content) {
        throw new Error("Could not extract content from this page.");
      }

      // 2. Send content to background for AI summarization
      chrome.runtime.sendMessage(
        { action: "summarize", content: response.content, url: currentTab.url },
        (result) => {
          setLoading(false);
          if (result.error) {
            showStatus(result.error, true);
          } else {
            displaySummary(result.summary);
            // Cache the result
            const cacheKey = `summary_${currentTab.url}`;
            chrome.storage.local.set({ [cacheKey]: result.summary });
          }
        }
      );
    } catch (err) {
      setLoading(false);
      showStatus(err.message, true);
    }
  });

  copyBtn.addEventListener("click", () => {
    const text = summaryContent.innerText;
    navigator.clipboard.writeText(text);
    showStatus("Copied to clipboard!");
  });

  resetBtn.addEventListener("click", async () => {
    summaryContent.innerHTML = '<p class="placeholder">Click "Summarize" to get started.</p>';
    metaStats.classList.add("hidden");
    extraActions.classList.add("hidden");
    summarizeBtn.classList.remove("hidden");
    const cacheKey = `summary_${currentTab.url}`;
    await chrome.storage.local.remove(cacheKey);
    showStatus("Cache cleared.");
  });

  // Helpers
  function displaySummary(summaryData) {
    const { summary, readingTime, wordCount } = summaryData;
    
    // Format summary (markdown-ish bullets to HTML)
    let formattedHtml = summary
      .replace(/\n\* /g, "<li>")
      .replace(/\* /g, "<li>")
      .split("\n")
      .map(line => line.startsWith("<li>") ? line : `<p>${line}</p>`)
      .join("");
    
    if (formattedHtml.includes("<li>")) {
      formattedHtml = `<ul>${formattedHtml}</ul>`;
    }

    summaryContent.innerHTML = formattedHtml;
    readingTimeEl.textContent = `${readingTime} min read`;
    wordCountEl.textContent = `${wordCount} words`;
    
    metaStats.classList.remove("hidden");
    extraActions.classList.remove("hidden");
    summarizeBtn.classList.add("hidden");
    showStatus("Summary generated.");
  }

  function setLoading(isLoading) {
    if (isLoading) {
      summarizeBtn.disabled = true;
      summarizeBtn.innerHTML = '<div class="loading-spinner"></div><span>Summarizing...</span>';
      statusBar.textContent = "Connecting to Gemini AI...";
    } else {
      summarizeBtn.disabled = false;
      summarizeBtn.innerHTML = '<span>Summarize Page</span>';
    }
  }

  function showStatus(msg, isError = false) {
    statusBar.textContent = msg;
    statusBar.style.color = isError ? "#ef4444" : "#94a3b8";
    setTimeout(() => {
      statusBar.textContent = "Ready";
      statusBar.style.color = "#94a3b8";
    }, 3000);
  }
});
