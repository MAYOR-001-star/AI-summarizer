/**
 * Content script to extract meaningful text from the webpage.
 */

function extractContent() {
  // Remove unwanted elements
  const selectorsToRemove = [
    'nav', 'footer', 'header', 'aside', 'script', 'style', 'noscript',
    '.ads', '.advertisement', '.social-share', '.comments', '#comments'
  ];
  
  const clone = document.body.cloneNode(true);
  selectorsToRemove.forEach(selector => {
    clone.querySelectorAll(selector).forEach(el => el.remove());
  });

  // Try to find the main content
  const mainSelectors = ['article', 'main', '[role="main"]', '.post-content', '.article-content'];
  let mainElement = null;
  
  for (const selector of mainSelectors) {
    mainElement = clone.querySelector(selector);
    if (mainElement) break;
  }

  // Fallback: Find the element with the most paragraph text
  if (!mainElement) {
    let maxTextLen = 0;
    const containers = clone.querySelectorAll('div, section');
    containers.forEach(container => {
      const pTags = container.querySelectorAll('p');
      let textLen = 0;
      pTags.forEach(p => textLen += p.innerText.length);
      if (textLen > maxTextLen) {
        maxTextLen = textLen;
        mainElement = container;
      }
    });
  }

  // Final fallback
  const content = mainElement ? mainElement.innerText : clone.innerText;
  
  // Clean up whitespace
  return content.replace(/\s+/g, ' ').trim().substring(0, 10000); // Limit to 10k chars for API
}

// Listen for messages from the popup/background
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "extractText") {
    const text = extractContent();
    const title = document.title;
    sendResponse({ text, title });
  }
  return true;
});
