# AI Page Summarizer Chrome Extension

A premium Chrome Extension built with Manifest V3 that extracts page content and generates intelligent summaries using the Gemini AI API.

## Features
- **Instant Summaries**: Get a 3-5 bullet point summary of any article.
- **Key Insights**: Automatically identifies the most important takeaways.
- **Reading Time & Word Count**: Quickly gauge the length of the content.
- **Premium UI**: Modern glassmorphism design with a dark-mode aesthetic.
- **Secure Storage**: API keys are stored locally on your device and never sent to our servers.
- **Smart Caching**: Summaries are cached per URL to save API credits.

## Installation

1.  **Clone the repository** (or download as ZIP and extract).
2.  Open Chrome and navigate to `chrome://extensions/`.
3.  Enable **Developer mode** (toggle in the top right).
4.  Click **Load unpacked**.
5.  Select the `AI summeraizer` folder.

## Setup

1.  Get a free Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey).
2.  Click the extension icon in your browser.
3.  Click the **Settings** (gear) icon.
4.  Paste your API key and click **Save Settings**.
5.  Navigate to any article and click **Summarize Page**.

## Architecture

- **Manifest V3**: Uses modern Chrome extension standards.
- **Background Service Worker**: Handles secure API communication with Gemini.
- **Content Script**: Extracts meaningful text from the DOM while filtering out ads and navigation noise.
- **Popup UI**: Built with vanilla JavaScript and CSS (Glassmorphism design).
- **Chrome Storage API**: Manages API key persistence and summary caching.

## Security Decisions

- **Local Secrets**: API keys are stored in `chrome.storage.local`, which is scoped only to this extension and your local machine.
- **Background Fetching**: API calls are made from the background service worker to prevent CORS issues and keep the logic separate from the page content.
- **Minimal Permissions**: Only requests `activeTab` (for reading content), `storage` (for settings), and `scripting` (for extraction).

## Trade-offs
- **Heuristic Extraction**: Instead of using a heavy library like `@mozilla/readability`, we use a lightweight heuristic script to minimize the extension's bundle size.
- **Single Model**: Optimized for Gemini 1.5 Flash for speed and cost-effectiveness.

## License
MIT
