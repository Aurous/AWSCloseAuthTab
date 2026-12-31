const CLOSE_DELAY_MS = 1000;

chrome.runtime.onMessage.addListener((message, sender) => {
  const tabId = sender.tab?.id;
  if (tabId === undefined) return;

  setTimeout(() => {
    // Rejects if the user closed the tab during the delay; nothing left to do then.
    chrome.tabs.remove(tabId).catch(() => {});
  }, CLOSE_DELAY_MS);
});
