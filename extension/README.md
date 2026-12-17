# geo-audit browser extension

Audit the page you are viewing, on any site, with one click. Chrome, Edge and Brave (Manifest V3).

1. Open `chrome://extensions` (or `edge://extensions`) and switch on **Developer mode**.
2. Click **Load unpacked** and choose this `extension/` folder.
3. Pin the extension. On any page, click its icon: geo-audit opens with that page, its robots.txt and its llms.txt loaded and scored.

Nothing is uploaded: the extension reads the page in your browser and passes it to the geo-audit tab. Pages like `chrome://` and the Web Store cannot be read by any extension.
