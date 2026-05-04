/**
 * Background script for handling AI API requests.
 */

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "summarize") {
    handleSummarization(request.content, request.url)
      .then(summary => sendResponse({ summary }))
      .catch(error => sendResponse({ error: error.message }));
  }
  return true; // Keep channel open for async response
});

async function handleSummarization(content, url) {
  const stored = await chrome.storage.local.get(["gemini_api_key"]);
  const apiKey = stored.gemini_api_key;

  if (!apiKey) {
    throw new Error("API Key missing. Please set it in settings.");
  }

  const prompt = `
    Please summarize the following web page content.
    Provide:
    1. A concise 3-5 bullet point summary.
    2. Key insights or takeaways.
    3. The tone of the article.
    
    Content:
    ${content}
  `;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || "Failed to connect to Gemini API.");
    }

    const data = await response.json();
    const summaryText = data.candidates[0].content.parts[0].text;

    // Calculate metadata
    const wordCount = content.split(/\s+/).length;
    const readingTime = Math.ceil(wordCount / 200); // Avg 200 wpm

    return {
      summary: summaryText,
      wordCount,
      readingTime,
      url
    };
  } catch (err) {
    console.error("Summarization error:", err);
    throw err;
  }
}
