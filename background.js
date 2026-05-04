/**
 * Background script for built-in AI summarization.
 */

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "summarize") {
    handleLocalSummarization(request.content, request.url)
      .then(summary => sendResponse({ summary }))
      .catch(error => sendResponse({ error: error.message }));
  }
  return true;
});

async function handleLocalSummarization(content, url) {
  if (!('ai' in self) || !('summarizer' in ai)) {
    throw new Error("Summarizer API not available in this browser.");
  }

  try {
    // 1. Create a summarizer session
    // You can customize type, format, and length
    const summarizer = await ai.summarizer.create({
      type: 'key-points',
      format: 'markdown',
      length: 'medium',
    });

    // 2. Perform summarization
    const summaryText = await summarizer.summarize(content);

    // 3. Clean up session
    summarizer.destroy();

    // Calculate metadata
    const wordCount = content.split(/\s+/).length;
    const readingTime = Math.ceil(wordCount / 200);

    return {
      summary: summaryText,
      wordCount,
      readingTime,
      url
    };
  } catch (err) {
    console.error("Local AI Error:", err);
    throw new Error("AI failed to generate summary: " + err.message);
  }
}
