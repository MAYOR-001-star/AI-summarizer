# AI Page Summarizer Chrome Extension (Built-in AI)

A premium Chrome Extension that generates intelligent summaries using **Chrome's built-in AI (Gemini Nano)**. No API keys, no external requests, and complete privacy.

## Features
- **Zero Configuration**: No API keys to manage or expose.
- **On-Device AI**: Uses Gemini Nano built directly into Google Chrome.
- **Total Privacy**: Page content never leaves your computer.
- **Premium UI**: Modern glassmorphism design with real-time status indicators.
- **Smart Extraction**: Cleanly pulls main content from articles.
- **Caching**: Saves summaries locally for instant re-access.

## Requirements

To use this extension, you need:
1. **Google Chrome v129 or later**.
2. **Enable AI Flags**:
   - Navigate to `chrome://flags/#prompt-api-for-gemini-nano` -> Set to **Enabled**.
   - Navigate to `chrome://flags/#optimization-guide-on-device-model` -> Set to **Enabled BypassPrefRequirement**.
   - Relaunch Chrome.
3. **Model Download**: After installation, Chrome may take a few minutes to download the Gemini Nano model. The extension will show "Downloading..." or "Ready" in the header.

## Installation

1. Open Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** (top right).
3. Click **Load unpacked**.
4. Select the `AI summeraizer` folder.

## Architecture

- **Built-in AI API**: Leverages the `window.ai.summarizer` API (experimental/stable in 2026).
- **Zero-Secret Design**: By pivoting to on-device AI, we fulfill the requirement of not exposing API keys and not requiring user input.
- **Service Worker**: Orchestrates the summarization logic locally.
- **Glassmorphism Design**: High-end CSS with blur effects and modern typography.

## Security & Privacy
- **No Exposed Secrets**: There are no API keys in the source code.
- **Local-Only**: All summarization happens on your CPU/GPU, ensuring your browsing data is never sent to a cloud provider.

## License
MIT
