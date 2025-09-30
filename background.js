let activeTabId = null;
let activeDomain = null;
let startTime = null;

// Classify sites (you can add more)
const productiveSites = ["github.com", "leetcode.com", "stackOverflow.com", "w3schools.com"];
const unproductiveSites = ["facebook.com", "instagram.com", "twitter.com", "youtube.com"];

function getDomain(url) {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch (e) {
    return null;
  }
}

// Track time when tab is changed
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  if (activeTabId && activeDomain) {
    saveTimeSpent();
  }
  const tab = await chrome.tabs.get(activeInfo.tabId);
  activeDomain = getDomain(tab.url);
  activeTabId = activeInfo.tabId;
  startTime = Date.now();
});

// Track time when URL changes
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (tab.active && changeInfo.url) {
    if (activeTabId && activeDomain) {
      saveTimeSpent();
    }
    activeDomain = getDomain(changeInfo.url);
    startTime = Date.now();
  }
});

// Save time spent on current domain
function saveTimeSpent() {
  if (!activeDomain || !startTime) return;
  const timeSpent = Math.floor((Date.now() - startTime) / 1000); // in seconds

  chrome.storage.local.get(["timeData"], (result) => {
    let timeData = result.timeData || {};

    if (!timeData[activeDomain]) {
      timeData[activeDomain] = { time: 0, category: classifySite(activeDomain) };
    }

    timeData[activeDomain].time += timeSpent;

    chrome.storage.local.set({ timeData });
  });
}

// Classify site
function classifySite(domain) {
  if (productiveSites.includes(domain)) return "Productive";
  if (unproductiveSites.includes(domain)) return "Unproductive";
  return "Neutral";
}

// Save time when browser closes
chrome.runtime.onSuspend.addListener(() => {
  if (activeDomain) {
    saveTimeSpent();
  }
});
