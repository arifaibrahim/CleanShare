# CleanShare

### Detect. Redact. Share.

A privacy-first screenshot redaction tool that uses Optical Character Recognition (OCR) to automatically detect and permanently hide sensitive information directly in your browser.

[![CleanShare CI](https://github.com/arifaibrahim/CleanShare/actions/workflows/tests.yml/badge.svg)](https://github.com/arifaibrahim/CleanShare/actions/workflows/tests.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![Tests](https://img.shields.io/badge/Unit_Tests-16-blue)
![Privacy](https://img.shields.io/badge/Processing-Client_Side-2DD4BF)

---

## Table of Contents

- [Problem Statement](#problem-statement)
- [Proposed Solution](#proposed-solution)
- [Features](#features)
- [Supported Sensitive Information](#supported-sensitive-information)
- [Sample Output](#sample-output)
- [How It Works](#how-it-works)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Technical Decisions](#technical-decisions)
- [Project Structure](#project-structure)
- [Installation and Setup](#installation-and-setup)
- [Usage](#usage)
- [Automated Testing](#automated-testing)
- [Continuous Integration](#continuous-integration)
- [Manual Testing](#manual-testing)
- [Privacy and Security](#privacy-and-security)
- [Limitations](#limitations)
- [Future Improvements](#future-improvements)
- [License](#license)
- [Author](#author)

---

## Problem Statement

Screenshots are frequently shared while reporting software bugs, requesting technical support, sharing payment confirmations and collaborating online.

However, screenshots often contain sensitive information such as:

- Email addresses and phone numbers
- Aadhaar and PAN numbers
- UPI IDs and payment card details
- Passwords and authentication tokens
- IP addresses and private URLs

Accidentally sharing this information can lead to privacy breaches, identity theft and unauthorized access.

Manually identifying and hiding sensitive information can be time-consuming and error-prone. Uploading private screenshots to external editing services can also introduce additional privacy concerns.

CleanShare addresses this problem by helping users identify and redact sensitive information locally before sharing screenshots.

---

## Proposed Solution

CleanShare is a browser-based application that combines Optical Character Recognition (OCR), pattern matching, validation algorithms and image processing to identify and redact sensitive information.

The application allows users to:

1. Upload, drag and drop or paste a screenshot.
2. Automatically extract text using OCR.
3. Identify potentially sensitive information.
4. Review and customize detected regions.
5. Manually redact additional information.
6. Preview and download a permanently redacted PNG.

All screenshot processing takes place inside the user's browser.

CleanShare requires no application backend, database, user registration or paid API keys.

---

## Features

### Intelligent Sensitive Data Detection

- OCR-powered text recognition
- Automatic sensitive information detection
- Regular expression-based pattern matching
- Luhn algorithm for payment card validation
- IPv4 address validation
- Indian identification and payment format detection
- Automatic merging of overlapping detections

### Interactive Redaction

- Individual detection selection
- Select all and deselect all functionality
- Manual redaction using draggable rectangles
- Category-based filtering
- Custom redaction colors
- Optional URL detection
- Detection location highlighting
- Undo and redo functionality

### Image Preview and Export

- Original image view
- Detection view
- Redacted preview
- Zoom in and zoom out
- Fit-to-screen functionality
- Full-resolution PNG export
- Permanent pixel replacement in selected regions

### Privacy and User Experience

- Client-side image processing
- No screenshot uploads to an application server
- No user registration
- No database requirements
- Dark and light themes
- Responsive user interface
- Clipboard image support
- Built-in demonstration image
- Scan cancellation

---

## Supported Sensitive Information

| Category | Example | Detection Method |
|----------|---------|------------------|
| Email Address | `mira@example.com` | Pattern matching |
| Indian Phone Number | `+91 98765 43210` | Pattern matching |
| Possible Aadhaar | `1234 5678 9012` | Format matching |
| Possible PAN | `ABCDE1234F` | Format matching |
| UPI ID | `mira@upi` | Pattern matching |
| Payment Card | `4242 4242 4242 4242` | Luhn validation |
| IPv4 Address | `192.0.2.42` | Octet validation |
| Password | `Password: sampleonly` | Label-based detection |
| API Key | `API_KEY: example_only` | Label-based detection |
| Authentication Token | `Authorization: Bearer placeholder` | Label-based detection |
| URL | `https://example.org/demo` | Optional pattern matching |

All examples are synthetic and intended for demonstration and testing.

Aadhaar and PAN detection identifies possible matching formats. CleanShare does not verify whether identification numbers are genuine or registered.

---

## Sample Output

CleanShare includes a built-in demonstration screenshot containing fictional account information.

Users can explore the application using the **Try Demo** option without providing personal screenshots.

### Example Detection Results

| Input Information | Detected Category | Redacted Output |
|-------------------|-------------------|-----------------|
| `mira@example.com` | Email Address | ████████████ |
| `+91 98765 43210` | Phone Number | ████████████ |
| `4242 4242 4242 4242` | Payment Card | ████████████ |
| `192.0.2.42` | IP Address | ████████████ |
| `mira@upi` | UPI ID | ████████████ |

The exported PNG replaces selected image pixels with an opaque solid color.

---

## How It Works

### 1. Image Input

The user provides an image through the file picker, drag-and-drop interface or clipboard.

The application validates the image format, file size and dimensions before processing.

### 2. Optical Character Recognition

Tesseract.js extracts text from the image directly inside the browser.

OCR results include recognized words and their corresponding bounding box coordinates.

### 3. Sensitive Information Detection

The detection engine analyzes recognized text using regular expressions and validation algorithms.

OCR line boundaries are preserved to reduce incorrect matches between unrelated text.

### 4. Coordinate Mapping

Detected text is mapped back to its corresponding OCR word coordinates.

The application calculates redaction rectangles, applies padding and rescales coordinates to match the original image dimensions.

Overlapping detections are merged where appropriate.

### 5. User Review

The user can inspect detected regions, remove false positives, change redaction colors and manually cover additional information.

### 6. Permanent Redaction

The original image is drawn onto a separate export canvas.

Selected regions are replaced with opaque rectangles before the canvas is encoded as a new PNG file.

The original source image remains unchanged.

---

## System Architecture

CleanShare follows a client-side architecture that separates sensitive information detection from user interface and image processing logic.

```mermaid
flowchart TD
    A[Image Input] --> B[Image Validation]
    B --> C[OCR Processing]
    C --> D[Extract Text and Coordinates]
    D --> E[Sensitive Data Detection]
    E --> F[Pattern Matching and Validation]
    F --> G[Bounding Box Calculation]
    G --> H[Interactive Detection View]
    H --> I[User Selection]
    H --> J[Manual Redaction]
    I --> K[Redacted Preview]
    J --> K
    K --> L[Canvas Pixel Replacement]
    L --> M[Download Redacted PNG]
```

### Application Components

| Component | Responsibility |
|-----------|----------------|
| `index.html` | Application structure and user interface |
| `style.css` | Responsive design, themes and visual styling |
| `app.js` | OCR integration, image handling, application state and PNG export |
| `detector.js` | Sensitive data detection, validation and coordinate calculations |
| `tests/detector.test.js` | Automated unit tests |
| `.github/workflows/tests.yml` | Continuous integration workflow |

---

## Technology Stack

| Technology | Purpose |
|------------|---------|
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application logic and interactivity |
| Tesseract.js | Optical Character Recognition |
| WebAssembly | Browser-based OCR execution |
| HTML Canvas API | Image rendering and permanent redaction |
| Clipboard API | Image input support |
| Pointer Events | Interactive manual redaction |
| Regular Expressions | Sensitive information detection |
| Node.js | Automated testing environment |
| Node.js Test Runner | Unit testing |
| GitHub Actions | Continuous integration |
| Git and GitHub | Version control |

---

## Technical Decisions

### Why Client-Side Processing?

Screenshots may contain private information. Processing images locally reduces the need to transmit sensitive content to external servers.

This architecture also eliminates the need to maintain an application backend or database.

### Why Tesseract.js?

Tesseract.js provides OCR functionality directly within modern browsers through WebAssembly.

It allows text recognition without requiring paid OCR APIs or uploading screenshots to an external OCR service.

### Why Vanilla JavaScript?

The application's functionality can be implemented using native browser APIs.

Vanilla JavaScript keeps the project lightweight and avoids unnecessary framework dependencies and build configuration.

### Why the Canvas API?

The Canvas API provides direct control over image rendering and pixel replacement.

CleanShare uses opaque solid rectangles during export to permanently replace selected image regions.

### Why the Luhn Algorithm?

A sequence of digits matching a payment card format may still be invalid.

The Luhn algorithm provides checksum validation to reduce false positive detections.

### Why Separate the Detection Engine?

Detection logic is maintained independently in `detector.js`.

This separation improves:

- Code maintainability
- Independent unit testing
- Debugging
- Reusability
- Future extensibility

### Why Mock OCR Data?

Running the complete OCR engine during every unit test would introduce additional processing time and recognition variability.

Mock OCR data allows the detection logic to be tested independently and consistently.

---

## Project Structure

```text
CleanShare/
├── .github/
│   └── workflows/
│       └── tests.yml
├── tests/
│   └── detector.test.js
├── app.js
├── detector.js
├── index.html
├── style.css
├── LICENSE
└── README.md
```

---

## Installation and Setup

### Prerequisites

- Git
- A modern web browser
- Python 3 or a local HTTP server
- Node.js 24 recommended for automated testing
- Internet access for loading OCR dependencies

### 1. Clone the Repository

```bash
git clone https://github.com/arifaibrahim/CleanShare.git
```

### 2. Navigate to the Project Directory

```bash
cd CleanShare
```

### 3. Start a Local Development Server

#### Windows

```bash
py -m http.server 8000 --bind 127.0.0.1
```

#### macOS or Linux

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Alternatively, use the Live Server extension in Visual Studio Code.

### 4. Open the Application

Visit the following address in your browser.

[http://127.0.0.1:8000](http://127.0.0.1:8000)

### 5. Stop the Server

Press `Ctrl + C` in the terminal.

### Additional Notes

- No application build step is required.
- No environment variables are required.
- No database configuration is required.
- No API keys are required.
- Use a local HTTP server to ensure reliable OCR worker loading.

---

## Usage

1. Open CleanShare.
2. Upload a screenshot or select **Try Demo**.
3. Wait for OCR processing to complete.
4. Review automatically detected sensitive information.
5. Select or deselect regions as needed.
6. Use **Manual Redaction** to cover additional information.
7. Choose a redaction color.
8. Inspect the **Redacted Preview**.
9. Click **Download PNG**.
10. Review the exported image before sharing.

### Supported Image Formats

| Format | Supported |
|--------|-----------|
| PNG | Yes |
| JPG / JPEG | Yes |
| WebP | Yes |

### Image Constraints

| Property | Maximum Limit |
|----------|---------------|
| File size | 10 MB |
| Total pixels | 16 million |
| Width or height | 16,384 pixels |

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl / Cmd + V` | Paste screenshot |
| `Ctrl / Cmd + Z` | Undo |
| `Ctrl / Cmd + Shift + Z` | Redo |
| `Ctrl / Cmd + Y` | Redo |

---

## Automated Testing

CleanShare uses the built-in Node.js testing framework to verify its core sensitive information detection and validation logic.

The test suite uses synthetic OCR input and does not require a database, external API or running browser.

### Testing Tools

- `node:test` — Test execution
- `node:assert/strict` — Result validation
- Mock OCR data — Simulated text and bounding box coordinates

### Prerequisites

Install [Node.js](https://nodejs.org/) before running the tests.

Node.js 24 is recommended to match the continuous integration environment.

Verify your installation.

```bash
node --version
```

### Running Tests Locally

Open a terminal in the project root and execute:

```bash
node --test
```

To run the detector test file directly:

```bash
node --test tests/detector.test.js
```

No additional npm packages are required.

### Test Cases

The automated test suite contains 16 unit tests.

| No. | Test Case | Purpose |
|-----|-----------|---------|
| 1 | Valid email address | Verify email detection |
| 2 | Indian mobile number | Verify country code handling |
| 3 | UPI ID | Distinguish UPI IDs from email addresses |
| 4 | PAN format | Recognize possible PAN identifiers |
| 5 | Aadhaar format | Recognize possible Aadhaar numbers |
| 6 | Valid IPv4 address | Detect valid IP addresses |
| 7 | Labeled password | Detect sensitive credentials |
| 8 | Valid payment card | Verify payment card detection |
| 9 | Invalid IPv4 address | Reject invalid IP octets |
| 10 | Invalid payment card | Reject incorrect Luhn checksums |
| 11 | Ordinary text | Prevent false positive detections |
| 12 | Empty OCR output | Handle empty input gracefully |
| 13 | Repeated card digits | Reject meaningless card numbers |
| 14 | Formatted payment cards | Support common card number separators |
| 15 | Image boundaries | Keep redaction rectangles within image dimensions |
| 16 | Separate OCR lines | Prevent unrelated numbers from being combined |

### Local Test Results

The current test suite produced the following results during local execution.

```text
Tests:      16
Passed:     16
Failed:      0
Cancelled:   0
Skipped:     0
```

### Why These Tests Matter

CleanShare processes potentially sensitive information. Incorrect detection can expose private data, while excessive false positives can unnecessarily hide useful content.

The automated tests help verify:

- Correct classification of sensitive information.
- Reliable payment card and IPv4 validation.
- Rejection of invalid input.
- Graceful handling of empty OCR results.
- Correct redaction boundary calculations.
- Prevention of regressions when detection logic changes.

These unit tests focus on detection and validation logic. OCR accuracy, browser interactions and exported image quality require additional manual or integration testing.

### Example Unit Test

```javascript
test("Rejects IPv4 addresses with invalid octets", () => {
  const result = getDetectedTypes("999.0.2.1");

  assert.deepEqual(result, []);
});
```

This test verifies that the detector rejects an invalid IPv4 address instead of incorrectly labeling it as sensitive information.

---

## Continuous Integration

[![CleanShare CI](https://github.com/arifaibrahim/CleanShare/actions/workflows/tests.yml/badge.svg)](https://github.com/arifaibrahim/CleanShare/actions/workflows/tests.yml)

CleanShare uses GitHub Actions to automatically execute its unit tests whenever code is pushed to the repository or a pull request is opened or updated.

### CI Workflow

```mermaid
flowchart TD
    A[Push or Pull Request] --> B[GitHub Actions]
    B --> C[Checkout Repository]
    C --> D[Setup Node.js 24]
    D --> E[Run Automated Tests]
    E --> F{All Tests Passed?}
    F -->|Yes| G[Successful Workflow]
    F -->|No| H[Failed Workflow]
    H --> I[Review and Fix Issues]
    I --> A
```

### Workflow Configuration

| Property | Value |
|----------|-------|
| CI Platform | GitHub Actions |
| Workflow Name | CleanShare CI |
| Trigger | Push and pull request |
| Operating System | Ubuntu Latest |
| Runtime | Node.js 24 |
| Test Command | `node --test` |
| Test Framework | Node.js Test Runner |

### Workflow File

[View tests.yml](.github/workflows/tests.yml)

### Workflow Results

[View GitHub Actions Runs](https://github.com/arifaibrahim/CleanShare/actions)

Continuous integration helps identify regressions early and provides a repeatable environment for testing code changes.

---

## Manual Testing

The following scenarios can be used to verify application behavior beyond the automated unit tests.

### Image Handling

- Upload PNG, JPEG and WebP images.
- Test drag-and-drop functionality.
- Paste an image from the clipboard.
- Check unsupported file formats.
- Check oversized and corrupted images.

### Sensitive Data Detection

- Test screenshots containing multiple sensitive categories.
- Test screenshots with ordinary text.
- Test low-resolution images.
- Test light and dark backgrounds.
- Verify optional URL detection.

### Redaction and Export

- Select and deselect detected regions.
- Draw manual redaction rectangles.
- Verify undo and redo functionality.
- Change redaction colors.
- Download and reopen the exported PNG.
- Verify that selected regions are fully covered.
- Verify that unselected regions remain unchanged.
- Compare exported image dimensions with the original.

Only synthetic test data should be used when creating public demonstration screenshots.

---

## Privacy and Security

Privacy is a core design consideration of CleanShare.

| Privacy Feature | Implementation |
|-----------------|----------------|
| Image processing | Performed locally in the browser |
| Screenshot uploads | No application server uploads |
| User authentication | Not required |
| Database storage | Not used |
| API keys | Not required |
| Redaction method | Opaque pixel replacement |
| Original image | Remains unchanged |
| Editor session | Held in browser memory |

### External Dependencies

CleanShare loads Tesseract.js, its OCR worker, WebAssembly resources and English language model from jsDelivr.

These resources require an internet connection when they are not already cached.

The CDN receives ordinary network request information. The application does not intentionally transmit screenshot contents or recognized text to an external service.

### Permanent Redaction

Selected regions are covered with opaque rectangles on a separate export canvas.

The resulting PNG contains the replacement pixels in those regions.

The original screenshot, clipboard contents and any previously saved copies remain outside the application's control.

### Important Privacy Notice

Automatic detection may miss sensitive information.

Selecting every automatically detected region does not guarantee that all sensitive details have been identified.

Always review the redacted preview and exported image before sharing.

---

## Limitations

- OCR accuracy depends on image quality and text clarity.
- Small, blurred, rotated or stylized text may be missed.
- Detection currently focuses on English OCR.
- Some sensitive information may require manual redaction.
- Pattern matching can produce false positives and false negatives.
- Identification number detection does not establish authenticity.
- Large images may consume significant browser memory.
- Initial OCR loading requires internet access.
- Automatic face and QR code detection is not currently supported.
- Animated images are processed as still images.

---

## Future Improvements

- [ ] Custom keyword detection and redaction
- [ ] Additional OCR language support
- [ ] Automatic face detection
- [ ] Automatic QR code detection
- [ ] Batch image processing
- [ ] Offline OCR support
- [ ] PDF document redaction
- [ ] Browser extension integration
- [ ] Improved detection accuracy for low-resolution images
- [ ] Automated browser and export integration tests

---

## License

This project is licensed under the MIT License.

See the [LICENSE](LICENSE) file for details.

Third-party libraries and external dependencies retain their respective licenses.

---

## Author

**Arifa Ibrahim**

- GitHub: [@arifaibrahim](https://github.com/arifaibrahim)
- Repository: [CleanShare](https://github.com/arifaibrahim/CleanShare)

---

<div align="center">

### CleanShare

**Detect. Redact. Share.**

Built with privacy in mind.

</div>