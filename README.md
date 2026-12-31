# CleanShare

[![CleanShare CI](https://github.com/arifaibrahim/CleanShare/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/arifaibrahim/CleanShare/actions/workflows/tests.yml)

[Open CleanShare](https://cleanshare-eight.vercel.app/) · [View test runs](https://github.com/arifaibrahim/CleanShare/actions)

CleanShare helps you hide sensitive details before sharing a screenshot. It reads text in your browser, highlights likely matches and lets you review what will be covered in a new PNG. Your original file stays unchanged.

## Try it

1. Choose **Try Demo** for a fictional account screenshot, or drop, paste or select a PNG, JPEG or WebP image up to 10 MB.
2. In **Detection View**, review the highlighted regions. Deselect anything you want to keep visible.
3. Use **Manual Redaction** to cover anything the scan missed.
4. Check **Redacted Preview**, choose **Download PNG** and inspect the saved image before sharing.

![CleanShare homepage and screenshot drop area](screenshots/homepage.webp)

## From detection to export

The demo highlights five fields: an email address, a phone number, a payment card number, an IP address and a UPI ID.

![Five detected fields outlined in different colors](screenshots/detection.webp)

The exported example shows all five fields covered. The fictional account holder's name is still visible. To hide it too, draw a manual rectangle over the name before exporting.

![Redacted demo with five covered fields and the account holder name visible](screenshots/redacted.webp)

## How it works

- **Text recognition.** Tesseract.js uses WebAssembly to extract words and their coordinates in the browser.
- **Detection.** `detector.js` matches patterns within each OCR line. It checks card numbers with the Luhn algorithm and verifies IPv4 octet ranges to reduce false positives. It also recognizes Indian mobile numbers, UPI IDs, possible PAN and Aadhaar formats, labeled credentials and optional URLs.
- **Review and export.** `app.js` maps detections to the original image size and manages selections, manual regions, undo and redo. The Canvas API paints opaque rectangles onto a separate full-resolution image before encoding the PNG.

The interface uses HTML, CSS and JavaScript. Vercel hosts the static files. No application server, database or API key is required.

## Run locally

With Git and Python 3 installed, run:

```bash
git clone https://github.com/arifaibrahim/CleanShare.git
cd CleanShare
python3 -m http.server 8000 --bind 127.0.0.1
```

On Windows, replace `python3` with `py`. Open [localhost](http://127.0.0.1:8000) in a modern browser. Press Ctrl+C to stop the server.

## Automated tests and CI

Use Node.js 24 to match CI. From the project root, run:

```bash
node --test
```

The 16 tests in [detector.test.js](tests/detector.test.js) use Node's built-in test runner and synthetic OCR data. No package installation or running web server is needed.

| What the tests check | Why it matters |
| --- | --- |
| Email, UPI, mobile, PAN, Aadhaar and labeled password detection | Checks that common sensitive formats are recognized and classified correctly. |
| Valid and invalid IPv4 addresses and card numbers | Reduces false positives from invalid numbers and checks card separators and repeated digits. |
| Ordinary text, empty results and separate OCR lines | Checks that unrelated words or numbers do not trigger incorrect matches. |
| Redaction boxes at image boundaries | Checks that padding stays inside the image. |

The [GitHub Actions workflow](.github/workflows/tests.yml) runs the tests on every push and pull request. The badge at the top tracks the latest status on `main`.

<details>
<summary>Example of successful GitHub Actions runs</summary>

![CleanShare CI runs 2, 3 and 4 passed](screenshots/ci.webp)

</details>

To check OCR and export manually, run the demo, cover the name, undo and redo the edit, then download and reopen the PNG. Verify the selected regions are opaque and the original image dimensions are preserved.

## Privacy and limitations

Images and recognized text stay in the browser. The first scan downloads the OCR engine and English language data from jsDelivr, which receives ordinary network request information.

Small, faint or rotated text may be missed. PAN and Aadhaar matches indicate a possible format only. The selection count tells you how many detected regions you selected. Always review the full image for missed details.

## License

[MIT](LICENSE)
