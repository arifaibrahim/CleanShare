# CleanShare
**Detect. Redact. Share.**


A privacy-first intelligent screenshot redaction tool powered by OCR.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_Website-2DD4BF?style=for-the-badge&logo=vercel&logoColor=white)](https://cleanshare-ten.vercel.app/)

[![GitHub](https://img.shields.io/badge/GitHub-Source_Code-181717?style=for-the-badge&logo=github)](https://github.com/arifaibrahim/CleanShare)

## 🌐 Live Demo

Experience CleanShare here:

🔗 [Launch CleanShare](https://cleanshare-ten.vercel.app/)

Screenshots often reveal private account details. CleanShare finds likely sensitive text and lets you permanently cover selected areas in a new PNG. The source image stays unchanged. No backend, database, login or API key is required.

## Local setup
Extract the ZIP into one folder. Keep the four application files together. With Python 3 installed, open a terminal in that folder and run

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

On Windows, use `py` in place of `python3`. Open [CleanShare locally](http://127.0.0.1:8000/) in a recent browser. Stop the server with Ctrl+C. Use an HTTP server for testing. Opening the HTML directly can interfere with worker loading.

## GitHub Pages deployment
1. Create a GitHub repository. Add index.html, style.css, app.js and detector.js together at the root of the main branch. README.md and LICENSE can go there too. Keep screenshots and test data out of the repository.
2. In repository Settings, open Pages. Under Build and deployment, select Deploy from a branch, choose main and /(root), then save.
3. Open the published URL shown by GitHub after deployment. For a project repository the usual address is https://USERNAME.github.io/REPOSITORY/. Run Try Demo, check the results and download a PNG. There is no build step.

## Workflow
- Choose, drop or paste one PNG, JPEG or WebP up to 10 MB, 16 million pixels and 16,384 pixels per side. A valid replacement discards previous edits.
- Review the results. Toggle a box or checkbox, locate or remove a match and filter the list. Select all and Deselect all apply across filters. Include URLs is off by default. Masked snippets appear in the list. The original and detection views show raw screenshot pixels.
- Click Manual Redaction and drag over faces, names, codes or missed details. Click the tool again to resume selection. Fit is 100% of the available viewing area. Zoom and scroll to inspect small text.
- Choose black, white or a custom solid color for all selected regions. Undo and redo retain up to 20 changes. Use Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z or Ctrl/Cmd+Y.
- Automatic coverage is selected automatic matches divided by all enabled automatic matches. Manual boxes are counted separately. Coverage does not measure safety.
- Check Redacted Preview before downloading. Download PNG always uses the current selection regardless of the active view. Clear Image discards the session.

## Architecture and privacy
- **index.html** defines the single-page interface and inline illustration.
- **style.css** provides responsive layouts, themes, focus states and scanning feedback.
- **app.js** manages File and Clipboard input, Pointer Events, Canvas, OCR, state, history and PNG export. The demo is drawn locally with fictional data and scanned normally.
- **detector.js** sorts words within OCR lines, maps character ranges back to whole words, combines and pads rectangles, rescales them to source pixels and merges overlapping candidates. Patterns cover email, Indian mobile, possible Aadhaar and PAN, UPI, payment cards with Luhn checks, IPv4 with octet validation, labeled passwords, keys and tokens, and optional web URLs. Identification matches are format hints only.

The first scan fetches Tesseract.js 5.1.1, its worker, tesseract.js-core 5.1.1 WebAssembly and the English 4.0.0_best_int model from @tesseract.js-data/eng 1.0.0 through jsDelivr. Internet access and trust in that CDN are required for automatic scanning. The CDN receives ordinary request metadata. The browser may cache code and language data. CleanShare does not send images or OCR text to a service, validate credentials online, log matches or persist edits. The app uses a reusable worker and requests structured block output, including lines, words and bounding boxes. Large scans use a smaller working canvas. Cancel a scan or use manual editing if recognition fails.

Export draws the original bitmap onto a separate full-size canvas and paints opaque integer-aligned rectangles over selected regions. Canvas toBlob encodes a new PNG without editor marks, text layers or the source file. Other copies of the original, including clipboard contents, are outside the app's control.

## Test checklist
Use synthetic data only. Browser OCR may vary. Inspect the boxes and the exported file visually.
1. Try Demo. Check email, phone, payment card, IP and UPI boxes. Compare Original, Detection View and Redacted Preview. Deselect one result, locate another, delete one, undo and redo.
2. Capture these example lines in a large clear font on light and dark backgrounds. Include URLs to check the last line.

```text
mira@example.com    +91 98765 43210
4242 4242 4242 4242
ABCDE1234F
1234 5678 9012
mira@upi
Password: sampleonly
API_KEY: example_only
Authorization: Bearer placeholder
192.0.2.42
https://example.org/demo
```

3. Try a blank screenshot, plain prose, an invalid card ending in 4241, an invalid IP such as 999.0.2.1 and a phone number split between lines. Check for false positives. Repeat with a low-resolution screenshot and a 4000 × 3300 image.
4. Test paste, drop, file picker, unsupported and corrupt files, size limits, replacing during a scan and Clear Image. Block jsDelivr in a fresh browser session and verify manual editing remains possible.
5. At narrow phone and wide desktop sizes, zoom, draw in both directions and check touch scrolling with the drawing tool off. Change colors. Download and reopen the PNG. Verify source dimensions, opaque fill pixels, untouched unselected regions and no outlines. Deselect everything and verify the warning before export.

## Limitations and future work
English OCR can miss small, faint, stylized, rotated or fragmented text. Labels and values split across lines may be missed. Whole-word boxes may cover extra text. Large files may exceed device memory. Animated images are handled as stills. Visually inspect each export before sharing. Automatic detection may miss sensitive information. Review your image before sharing.

Potential improvements include self-hosted OCR for offline use, additional languages, custom patterns, automatic face and QR detection, and batch editing.

## License
MIT for the application code. External dependencies retain their own licenses.
