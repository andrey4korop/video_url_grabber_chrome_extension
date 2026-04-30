const COPY_SUCCESS_COLOR = "#34a853";
const BUTTON_DEFAULT_COLOR = "#4285f4";
const MESSAGE_TIMEOUT = 2000;

const STATUS_COLORS = {
  WARNING: "orange",
  ERROR: "red",
};

const i18n = (key, substitutions) => chrome.i18n.getMessage(key, substitutions);

document.addEventListener('DOMContentLoaded', async () => {
  processI18n();
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = tab.url;

  const status = document.getElementById('status');
  const isSystemPage = url.startsWith('chrome://') || url.startsWith('edge://') || url.startsWith('about:');
  const isYoutube = url.includes("youtube.com/watch") || url.includes("youtu.be/");

  if (isSystemPage) {
    status.innerText = i18n("systemPageBlocked");
    status.style.color = STATUS_COLORS.WARNING;
    return;
  }

  if (isYoutube) {
    renderResults([url], status);
  } else {
    chrome.scripting.executeScript({
      target: { tabId: tab.id, allFrames: true },
      func: grabVideoSrc,
    }, (results) => {
      if (chrome.runtime.lastError) {
        console.error("Error executing script:", chrome.runtime.lastError.message);
        status.innerText = i18n("scriptExecutionError");
        status.style.color = STATUS_COLORS.ERROR;
        return;
      }

      const allUrls = results
        ? [...new Set(
            results
              .flatMap(res => res?.result ?? [])
              .filter(url => url && !url.startsWith('blob:'))
          )]
        : [];

      renderResults(allUrls, status);
    });
  }
});

/**
 * Executed in isolated context - does not have access to i18n or outer scope.
 * @returns {string[]} Array of video URLs
 */
function grabVideoSrc() {
  const videos = Array.from(document.querySelectorAll('video'));
  const videoUrls = videos.map(video =>
      video.currentSrc || video.src || video.querySelector('source')?.src || null
  );

  const m3u8Regex = /https:\/\/[^\s"')]+\.m3u8/gi;
  const m3u8Urls = document.body.innerHTML.match(m3u8Regex) || [];

  const base64Urls = (() => {
    const base64Regex = /([0-9a-zA-Z]{20,})={1,5}/g;
    const allBase64 = document.body.innerHTML.match(base64Regex) || [];
    const foundUrls = allBase64.map(base64 => {
      try {
        const decoded = decodeUrlSafeBase64(base64);
        if (decoded.includes('.m3u8')) {
          return decoded;
        }
        const reversed = decoded.split('').reverse().join('');
        if (reversed.includes('.m3u8')) {
          return reversed;
        }
      } catch (e) {
        // ignore decode errors
      }
    });

    return [...new Set(foundUrls)];
  })();

  function decodeUrlSafeBase64(str) {
    let base64 = str.replace(/-/g, '+').replace(/_/g, '/').replace(/=/g, '');
    return atob(base64);
  }

  return [...videoUrls, ...m3u8Urls, ...base64Urls].filter(Boolean);
}

function renderResults(urls, statusElement) {
  const videoListContainer = document.getElementById('videoList');
  
  if (urls.length > 0) {
    statusElement.innerText = i18n("videosFound", [String(urls.length)]);
    const fragment = document.createDocumentFragment();
    urls.forEach(url => {
      fragment.appendChild(createVideoItem(url));
    });
    videoListContainer.appendChild(fragment);
  } else {
    statusElement.innerText = i18n("videoNotFound");
    statusElement.style.color = STATUS_COLORS.ERROR;
  }
}

function createVideoItem(url) {
  const item = document.createElement('div');
  item.className = 'video-item';

  const urlText = document.createElement('div');
  urlText.className = 'url-text';
  urlText.innerText = url;
  item.appendChild(urlText);

  const copyBtn = createButton(i18n("copyLink"));
  copyBtn.addEventListener('click', () => copyFn(url, copyBtn));
  item.appendChild(copyBtn);

  const copyMpvBtn = createButton(i18n("copyForMpv"));
  copyMpvBtn.addEventListener('click', () => copyFn(textToMpv(url), copyMpvBtn));
  item.appendChild(copyMpvBtn);

  return item;
}

function createButton(text) {
  const btn = document.createElement('button');
  btn.innerText = text;
  return btn;
}

async function copyFn(text, btn) {
  try {
    await copyToClipboard(text);
    const backupText = btn.innerText;
    btn.innerText = i18n("copied");
    btn.style.background = COPY_SUCCESS_COLOR;
    setTimeout(() => {
      btn.innerText = backupText;
      btn.style.background = BUTTON_DEFAULT_COLOR;
    }, MESSAGE_TIMEOUT);
  } catch (err) {
    console.error('Copy failed:', err);
  }
}

function copyToClipboard(text) {
  return navigator.clipboard.writeText(text);
}

function textToMpv(text) {
  return i18n("mpvPrefix") + `"${text}"`;
}

function processI18n() {
  document.querySelectorAll('[i18n-content]').forEach(element => {
    element.textContent = i18n(element.getAttribute('i18n-content'));
  });
}