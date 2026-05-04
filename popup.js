/**
 * Popup script for AI Page Summarizer (Built-in AI version)
 */

document.addEventListener("DOMContentLoaded", async () => {
  const mainView = document.getElementById("main-view");
  const summarizeBtn = document.getElementById("summarize-btn");
  const extraActions = document.getElementById("extra-actions");
  const copyBtn = document.getElementById("copy-btn");
  const resetBtn = document.getElementById("reset-btn");
  const pageTitleEl = document.getElementById("page-title");
  const summaryContent = document.getElementById("summary-content");
  const metaStats = document.getElementById("meta-stats");
  const readingTimeEl = document.getElementById("reading-time");
  const wordCountEl = document.getElementById("word-count");
  const statusBar = document.getElementById("status-bar");
  const modelStatus = document.getElementById("model-status");

  let currentTab = null;

  // 1. Initialize & Check AI Availability
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    currentTab = tabs[0];
    pageTitleEl.textContent = currentTab.title;

    await checkAIAvailability();

    // Check for cached summary
    const cacheKey = `summary_${currentTab.url}`;
    const cached = await chrome.storage.local.get(cacheKey);
    if (cached[cacheKey]) {
      displaySummary(cached[cacheKey]);
    }
  } catch (err) {
    console.error("Init error:", err);
  }

  async function checkAIAvailability() {
    if (!('ai' in self) || !('summarizer' in ai)) {
      updateModelStatus("Unsupported", "error");
      showStatus("Chrome Summarizer API not found. Please use Chrome 129+.", true);
      summarizeBtn.disabled = true;
      return;
    }

    const availability = await ai.summarizer.availability();
    if (availability === 'no') {
      updateModelStatus("Unavailable", "error");
      showStatus("Built-in AI is not supported on this device.", true);
      summarizeBtn.disabled = true;
    } else if (availability === 'after-download') {
      updateModelStatus("Downloading...", "");
      showStatus("AI model is being downloaded. Please wait...");
    } else {
      updateModelStatus("Ready", "ready");
    }
  }

  function updateModelStatus(text, className) {
    modelStatus.textContent = text;
    modelStatus.className = "status-badge " + className;
  }

  // 2. Actions
  summarizeBtn.addEventListener("click", async () => {
    setLoading(true);
    try {
      // 1. Extract content via content script
      const response = await chrome.tabs.sendMessage(currentTab.id, { action: "extractContent" });
      
      if (!response || !response.content) {
        throw new Error("Could not extract content from this page.");
      }

      // 2. Use Built-in AI to summarize
      // We call the background script to handle the summarization to ensure it persists if popup closes
      chrome.runtime.sendMessage(
        { action: "summarize", content: response.content, url: currentTab.url },
        (result) => {
          setLoading(false);
          if (result.error) {
            showStatus(result.error, true);
          } else {
            displaySummary(result.summary);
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
    
    // Built-in AI often returns markdown. Simple markdown to HTML conversion.
    let formattedHtml = summary
      .split('\n')
      .map(line => {
        line = line.trim();
        if (line.startsWith('* ') || line.startsWith('- ')) {
          return `<li>${line.substring(2)}</li>`;
        }
        return line ? `<p>${line}</p>` : '';
      })
      .join('');
    
    if (formattedHtml.includes('<li>')) {
      formattedHtml = `<ul>${formattedHtml}</ul>`;
    }

    summaryContent.innerHTML = formattedHtml;
    readingTimeEl.textContent = `${readingTime} min read`;
    wordCountEl.textContent = `${wordCount} words`;
    
    metaStats.classList.remove("hidden");
    extraActions.classList.remove("hidden");
    summarizeBtn.classList.add("hidden");
    showStatus("Summary generated locally.");
  }

  function setLoading(isLoading) {
    if (isLoading) {
      summarizeBtn.disabled = true;
      summarizeBtn.innerHTML = '<div class="loading-spinner"></div><span>Summarizing Locally...</span>';
      statusBar.textContent = "AI is thinking...";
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
    }, 4000);
  }
});
