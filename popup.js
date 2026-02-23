const COPY_SUCCESS_COLOR = "#34a853";
const BUTTON_DEFAULT_COLOR = "#4285f4";
const MESSAGE_TIMEOUT = 2000; // milliseconds

document.addEventListener('DOMContentLoaded', async () => {
  processI18n();
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  const status = document.getElementById('status');

  // Check for system pages (chrome:// or edge:// or about:)
  if (tab.url.startsWith('chrome://') || tab.url.startsWith('edge://') || tab.url.startsWith('about:')) {
    status.innerText = chrome.i18n.getMessage("systemPageBlocked");
    status.style.color = "orange";
    return; // Stop execution
  }

  // Handle YouTube links directly
  if (tab.url.includes("youtube.com/watch") || tab.url.includes("youtu.be/")) {
    const allUrls = [tab.url];
    renderResults(allUrls, status); // Call a new function to render results
  } else {
    // Execute script in all frames to grab video sources
    chrome.scripting.executeScript({
      target: { tabId: tab.id, allFrames: true },
      func: grabVideoSrc,
    }, (results) => {
      if (chrome.runtime.lastError) {
        console.error("Error executing script:", chrome.runtime.lastError.message);
        status.innerText = chrome.i18n.getMessage("scriptExecutionError");
        status.style.color = "red";
        return;
      }

      let allUrls = [];
      if (results) {
        // Collect all URLs into one array and remove duplicates
        allUrls = [...new Set(results
          .filter(res => res && res.result) // Filter out null or undefined results from frames
          .map(res => res.result)
          .flat() // in case multiple videos in one frame
          .filter(url => url !== null && url !== undefined && url !== ''))]; // Further filter for null, undefined, or empty strings
      }
      renderResults(allUrls, status); // Call a new function to render results
    });
  }
});

function grabVideoSrc() {
  const videos = Array.from(document.querySelectorAll('video'));
  return videos.map(video => {
    return video.currentSrc || video.src || video.querySelector('source')?.src || null;
  });
}

function renderResults(urls, statusElement) {
  const videoListContainer = document.getElementById('videoList');
  if (urls.length > 0) {
    statusElement.innerText = chrome.i18n.getMessage("videosFound", [String(urls.length)]);
    const fragment = document.createDocumentFragment();
    urls.forEach((url, index) => {
      const item = createVideoItem(url, index);
      fragment.appendChild(item);
    });
    videoListContainer.appendChild(fragment);
  } else {
    statusElement.innerText = chrome.i18n.getMessage("videoNotFound");
    statusElement.style.color = "red";
  }
}

function createVideoItem(url, index) {
  const item = document.createElement('div');
  item.className = 'video-item';

  const urlText = document.createElement('div');
  urlText.className = 'url-text';
  urlText.innerText = url;
  item.appendChild(urlText);

  const copyBtn = document.createElement('button');
  copyBtn.innerText = chrome.i18n.getMessage("copyLink");
  copyBtn.addEventListener('click', () => copyFn(url, copyBtn));
  item.appendChild(copyBtn);

  const copyMpvBtn = document.createElement('button');
  copyMpvBtn.innerText = chrome.i18n.getMessage("copyForMpv");
  copyMpvBtn.addEventListener('click', () => copyFn(textToMpv(url), copyMpvBtn));
  item.appendChild(copyMpvBtn);

  return item;
}

function copyFn(url, btn) {
  return copyToClipboard(url).then(() => {
    const backupText = btn.innerText;
    btn.innerText = chrome.i18n.getMessage("copied");
    btn.style.background = COPY_SUCCESS_COLOR;
    setTimeout(() => {
      btn.innerText = backupText;
      btn.style.background = BUTTON_DEFAULT_COLOR;
    }, MESSAGE_TIMEOUT);
  });
}

function copyToClipboard(text) {
  return navigator.clipboard.writeText(text);
}

function textToMpv(text) {
  return chrome.i18n.getMessage("mpvPrefix") + `"${text}"`;
}
function processI18n() {
  const elements = document.querySelectorAll('[i18n-content]');
  for (const element of elements) {
    const messageKey = element.getAttribute('i18n-content');
    element.textContent = chrome.i18n.getMessage(messageKey);
  }
}