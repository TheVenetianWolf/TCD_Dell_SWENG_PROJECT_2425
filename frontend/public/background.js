// Enable the side panel when the extension is installed or updated
chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel
    .setOptions({
      enabled: true,
      path: "index.html", // Path to the side panel HTML file
    })
    .catch((error) => console.error(error));
});

// Open the side panel when the extension icon is clicked
chrome.action.onClicked.addListener(() => {
  // Get the current window
  chrome.windows.getCurrent((window) => {
    if (chrome.runtime.lastError) {
      console.error("Error getting current window:", chrome.runtime.lastError);
      return;
    }
    if (window) {
      // Open the side panel in the current window
      chrome.sidePanel.open({ windowId: window.id }).catch((err) => {
        console.error("Error opening side panel:", err);
      });
    } else {
      console.error("No active window found.");
    }
  });
});

// Function to send active tab's URL and title to the React frontend
function sendActiveTabInfo() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs.length > 0) {
      const tab = tabs[0];
      chrome.runtime.sendMessage({ 
        type: "ACTIVE_TAB_UPDATE", 
        url: tab.url, 
        title: tab.title 
      }, (response) => {
        if (chrome.runtime.lastError) {
          console.error("Error sending message:", chrome.runtime.lastError);
        }
      });
    }
  });
}

// Listen for tab switching
chrome.tabs.onActivated.addListener(() => {
  sendActiveTabInfo();
});

// Listen for tab updates (e.g., navigating within the same tab)
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && tab.active) {
    function getProductInfo(extid) {
      try {
        const sc = window.Dell.Metrics.sc;
        console.log("send Dell Metrics", sc);
        if (typeof sc === "object") {
          chrome.runtime.sendMessage(extid, {
            type: "setProductInfo",
            params: {
              country: sc.country,
              customerset: sc.customerset,
              language: sc.language,
              segment: sc.segment
            }
          }, (response) => {
            if (chrome.runtime.lastError) {
              console.error("Error sending message:", chrome.runtime.lastError);
            }
          });
        }
      } catch (err) {
        console.error("Failed to get Dell Metrics:", err);
      }
    };
    chrome.scripting.executeScript({
      world: "MAIN",
      target: { tabId: tabId },
      func: getProductInfo,
      args: [chrome.runtime.id]
    });
    sendActiveTabInfo();
  }
});

var productInfo = null;
var productInfoRequested = false;

chrome.runtime.onMessageExternal.addListener((message) => {
  if (message.type === "setProductInfo") {
    console.log("received DellMetrics: ", message);
    if (productInfoRequested) {
      chrome.runtime.sendMessage(message);
    }
    productInfoRequested = false;
    productInfo = message;
  }
});

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === "getProductInfo") {
    if (productInfo) {
      chrome.runtime.sendMessage(productInfo);
    }
    else {
      productInfoRequested = true;
    }
  }
});