# Video URL Grabber

A powerful Chrome/Edge extension designed to quickly extract video URLs from any web page, offering convenient options to copy them to the clipboard or generate commands for playing in mpv.

## Features

-   **Automatic Video URL Extraction:** Automatically detects and extracts URLs from `<video>` tags across all frames on a page.
-   **YouTube Link Handling:** Special handling for YouTube watch pages (`youtube.com/watch` or `youtu.be/`) to ensure the primary video link is captured.
-   **One-Click Copying:** Easily copy detected video URLs to your clipboard.
-   **MPV Command Generation:** Generate a ready-to-use `mpv` command for playing the video, streamlining your media consumption workflow.
-   **Multilingual Support:** The extension's interface is available in multiple European languages, including:
    *   English (en) - Default
    *   Spanish (es)
    *   French (fr)
    *   German (de)
    *   Bulgarian (bg)
    *   Croatian (hr)
    *   Czech (cs)
    *   Danish (da)
    *   Dutch (nl)
    *   Estonian (et)
    *   Finnish (fi)
    *   Greek (el)
    *   Hungarian (hu)
    *   Irish (ga)
    *   Italian (it)
    *   Latvian (lv)
    *   Lithuanian (lt)
    *   Maltese (mt)
    *   Polish (pl)
    *   Portuguese (pt)
    *   Romanian (ro)
    *   Slovak (sk)
    *   Slovenian (sl)
    *   Swedish (sv)
    *   Ukrainian (uk) 
-   **System Page Protection:** Intelligently identifies and blocks video scanning on browser-specific system pages (e.g., `chrome://`, `edge://`, `about:`), preventing errors and irrelevant results.

## Installation

To install Video URL Grabber as an unpacked extension in your Chromium-based browser (Chrome, Edge, Brave, etc.):

1.  **Download the repository:**
    ```bash
    git clone https://github.com/andrey4korop/video_url_grabber_chrome_extension.git # Replace with actual repo URL
    cd video_url_grabber_chrome_extension
    ```
2.  **Open Extension Management:**
    *   For Chrome: Go to `chrome://extensions`
    *   For Edge: Go to `edge://extensions`
3.  **Enable Developer Mode:** Toggle the "Developer mode" switch, usually found in the top right corner.
4.  **Load Unpacked:** Click on the "Load unpacked" button.
5.  **Select the extension directory:** Navigate to the `video-url-grabber` directory (where `manifest.json` is located) and select it.

The extension icon will now appear in your browser's toolbar.

## Usage

1.  **Navigate to a webpage** with video content.
2.  **Click on the Video URL Grabber icon** in your browser's toolbar.
3.  The popup will display a list of detected video URLs.
4.  **Click "Copy link"** to copy the raw video URL.
5.  **Click "Copy for mpv"** to copy a command formatted for direct use with the mpv media player (e.g., `mpv "your-video-url"`).

## Contributing

Feel free to fork the repository, make changes, and submit pull requests. For major changes, please open an issue first to discuss what you would like to change.