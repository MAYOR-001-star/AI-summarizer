/**
 * Content script for extracting page content.
 */

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "extractContent") {
    const content = extractMainContent();
    sendResponse({ content });
  }
  return true;
});

function extractMainContent() {
  // Try to find the main article content
  const selectors = [
    'article',
    'main',
    '.post-content',
    '.article-content',
    '#content',
    '.content'
  ];

  let mainElement = null;
  for (const selector of selectors) {
    mainElement = document.querySelector(selector);
    if (mainElement) break;
  }

  // If no main element found, use body but filter out noise
  const root = mainElement || document.body;
  
  // Clone to avoid modifying the actual page
  const clone = root.cloneNode(true);

  // Remove scripts, styles, nav, footer, etc.
  const noise = clone.querySelectorAll('script, style, nav, footer, header, aside, .comments, .sidebar, .ad, [role="complementary"]');
  noise.forEach(el => el.remove());

  // Get text and clean it up
  let text = clone.innerText || clone.textContent;
  
  // Basic cleaning: remove extra whitespace
  text = text.replace(/\s+/g, ' ').trim();

  // Limit text length to avoid token limits (approx 10k characters)
  if (text.length > 15000) {
    text = text.substring(0, 15000) + "... [truncated]";
  }

  return text;
}
