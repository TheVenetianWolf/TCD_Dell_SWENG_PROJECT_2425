// Listen for messages from the side panel
window.addEventListener("message", (event) => {
  if (event.source !== window) return;

  // Forward the message to the background script
  if (event.data.action === "getActiveTab") {
    chrome.runtime.sendMessage({ action: "getActiveTab" }, (response) => {
      if (chrome.runtime.lastError) {
        console.error("Error sending message to background:", chrome.runtime.lastError);
        return;
      }
      if (!response || !response.tab) {
        console.warn("tab data missing in response");
        return;
      }
      // Send the response back to the side panel
      window.postMessage({ action: "getActiveTabResponse", tab: response.tab }, "*");
    });
  }
});
