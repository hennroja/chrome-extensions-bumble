/*
  Bumble One-Click Unmatch - Background Service Worker (MV3)
  Receives UNMATCH_REQUEST from content, performs UI automation or API call.
  For now, this is a placeholder that simulates success.
*/

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === 'UNMATCH_REQUEST') {
    // TODO: Implement actual unmatch flow (UI automation or Bumble API call)
    console.log('[BumbleUnmatch] Received UNMATCH_REQUEST', message.payload);

    // Simulate success for now
    setTimeout(() => {
      sendResponse({ ok: true });
    }, 300);
    return true; // keep channel open for async response
  }
});

// Listen for setting updates from popup/options
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === 'UPDATE_SETTINGS') {
    chrome.storage.sync.set({ settings: message.payload }, () => {
      sendResponse({ ok: true });
    });
    return true;
  }
});
