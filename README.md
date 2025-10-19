# Bumble One-Click Unmatch (Chrome Extension, MV3)

Adds a small button in Bumble's list view to unmatch a conversation with a single click.

Status: Prototype scaffolding. The unmatch action is currently simulated; we will implement the real flow next.

## Install (Load unpacked)

1. Build not required. Files are plain JS/CSS/HTML.
2. Open Chrome and go to `chrome://extensions`.
3. Enable Developer Mode (top right).
4. Click "Load unpacked" and select this folder (`bumble-chrome`).
5. Navigate to `https://bumble.com` and open the list view. You should see an "Unmatch" button injected on conversation rows.

## Files

- `manifest.json` — MV3 manifest
- `src/content/content.js` — injects the Unmatch button using a MutationObserver
- `src/content/styles.css` — styles for the button
- `src/background/service-worker.js` — handles messages, will perform the actual unmatch
- `src/popup/` — minimal popup UI for toggles
- `src/options/` — placeholder for advanced settings
- `TODO.md` — project task list

## Development

- Lint: `npm run lint`
- Format: `npm run format`

We avoid remote telemetry; no data leaves your device.

## Next Steps

- Implement the actual unmatch flow (UI automation or Bumble API endpoint)
- Refine DOM selectors for list view and conversation items
- Add icons and branding
- Write tests and a manual QA checklist
