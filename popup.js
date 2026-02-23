document.addEventListener('DOMContentLoaded', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    const status = document.getElementById('status');
    // Перевірка: чи не є сторінка системною (chrome:// або edge://)
    if (tab.url.startsWith('chrome://') || tab.url.startsWith('edge://') || tab.url.startsWith('about:')) {
        status.innerText = "На системних сторінках пошук відео неможливий.";
        status.style.color = "orange";
        return; // Зупиняємо виконання
    }
    if (tab.url.includes("youtube.com/watch") || tab.url.includes("youtu.be/")){
        let allUrls = [tab.url];
        allUrls.forEach(renderResult);
    }else{
        chrome.scripting.executeScript({
            target: { tabId: tab.id, allFrames: true }, // Тепер шукає в усіх фреймах
            func: grabVideoSrc,
        }, (results) => {
            let allUrls = [];
            if (results){
                // Збираємо всі посилання в один масив та видаляємо дублікати
                allUrls = [...new Set(results
                    .map(res => res.result)
                    .flat() // на випадок якщо в одному фреймі кілька відео
                    .filter(url => url !== null))];
            }
            if (allUrls.length > 0) {
                status.innerText = `Знайдено відео: ${allUrls.length}`;
                allUrls.forEach(renderResult);
            } else {
                status.innerText = "Відео не знайдено.";
                status.style.color = "red";
            }
        });
    }
});

function grabVideoSrc() {
  const videos = Array.from(document.querySelectorAll('video'));
  return videos.map(video => {
    return video.currentSrc || video.src || video.querySelector('source')?.src || null;
  });
}

function renderResult(url, index){
    const videoListContainer = document.getElementById('videoList');
    const item = document.createElement('div');
    item.className = 'video-item';
    item.innerHTML = `
                      <div class="url-text">${url}</div>
                      <button id="copy-${index}">Копіювати посилання</button>
                      <button id="copy-mpv-${index}">Копіювати для mpv</button>
                    `;

    videoListContainer.appendChild(item);
    // Додаємо подію для кнопки копіювання
    const btn = document.getElementById(`copy-${index}`);
    btn.addEventListener('click', ()=>copyFn(url, btn));
    const btn2 = document.getElementById(`copy-mpv-${index}`);
    btn2.addEventListener('click', ()=>copyFn(textToMpv(url), btn2));
}
function copyFn(url, btn){
    return copyToClipboard(url).then(() => {
        const backupText = btn.innerText;
        btn.innerText = "Скопійовано!";
        btn.style.background = "#34a853";
        setTimeout(() => {
            btn.innerText = backupText;
            btn.style.background = "#4285f4";
        }, 2000);
    });
}
function copyToClipboard(text){
    return navigator.clipboard.writeText(text);
}
function textToMpv(text){
    return text = `mpv "${text}"`;
}
