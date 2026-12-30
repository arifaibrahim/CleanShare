const test = require("node:test");
const assert = require("node:assert/strict");

const {
  detectSensitiveData,
  validateLuhn,
  calculateBoundingBox,
} = require("../detector.js");

// Simulate OCR output without processing an actual image.
function mockOCR(text) {
  return [
    [
      {
        text,
        bbox: {
          x0: 10,
          y0: 10,
          x1: 250,
          y1: 40,
        },
      },
    ],
  ];
}

// Return detected categories for easier assertions.
function getDetectedTypes(text) {
  const results = detectSensitiveData(mockOCR(text), 500, 300);

  return results.map((item) => item.type);
}

// Test 1: Email detection
test("Detects a valid email address", () => {
  const result = getDetectedTypes("mira@example.com");

  assert.deepEqual(result, ["Email address"]);
});

// Test 2: Indian mobile number detection
test("Detects an Indian mobile number with country code", () => {
  const result = getDetectedTypes("+91 98765 43210");

  assert.deepEqual(result, ["Phone number"]);
});

// Test 3: UPI ID detection
test("Detects a UPI ID without classifying it as email", () => {
  const result = getDetectedTypes("mira@upi");

  assert.deepEqual(result, ["UPI ID"]);
});

// Test 4: PAN detection
test("Detects a valid PAN format", () => {
  const result = getDetectedTypes("ABCDE1234F");

  assert.deepEqual(result, ["Possible PAN"]);
});

// Test 5: Aadhaar detection
test("Detects an Aadhaar number format", () => {
  const result = getDetectedTypes("1234 5678 9012");

  assert.deepEqual(result, ["Possible Aadhaar"]);
});

// Test 6: IPv4 detection
test("Detects a valid IPv4 address", () => {
  const result = getDetectedTypes("192.0.2.42");

  assert.deepEqual(result, ["IP address"]);
});

// Test 7: Password detection
test("Detects a labeled password", () => {
  const result = getDetectedTypes("Password: sampleonly");

  assert.ok(result.includes("Password"));
});

// Test 8: Payment card detection
test("Detects a valid payment card number", () => {
  const result = getDetectedTypes("4242 4242 4242 4242");

  assert.deepEqual(result, ["Payment card"]);
});

// ========================================
// Edge Cases and Validation Tests
// ========================================

// Test 9: Reject invalid IPv4 addresses
test("Rejects IPv4 addresses with invalid octets", () => {
  const result = getDetectedTypes("999.0.2.1");

  assert.deepEqual(result, []);
});

// Test 10: Reject invalid payment cards
test("Rejects payment cards with invalid Luhn checksum", () => {
  const result = getDetectedTypes("4242 4242 4242 4241");

  assert.deepEqual(result, []);
});

// Test 11: Avoid false positives
test("Ignores ordinary text without sensitive information", () => {
  const result = getDetectedTypes("Hello, welcome to CleanShare");

  assert.deepEqual(result, []);
});

// Test 12: Handle empty OCR input
test("Handles empty OCR results without crashing", () => {
  const result = detectSensitiveData([], 500, 300);

  assert.deepEqual(result, []);
});

// Test 13: Reject repeated card digits
test("Rejects payment card numbers containing identical digits", () => {
  assert.equal(validateLuhn("0000000000000000"), false);
});

// Test 14: Validate formatted card numbers
test("Accepts valid card numbers with separators", () => {
  assert.equal(validateLuhn("4242-4242-4242-4242"), true);
});

// Test 15: Protect image boundaries
test("Keeps redaction boxes within image boundaries", () => {
  const boxes = [
    {
      x0: 0,
      y0: 0,
      x1: 500,
      y1: 300,
    },
  ];

  const result = calculateBoundingBox(
    boxes, 500, 300, 1, 1
  );

  assert.deepEqual(result, {
    x: 0,
    y: 0,
    width: 500,
    height: 300,
  });
});

// Test 16: Prevent combining separate OCR lines
test("Does not combine phone numbers across separate OCR lines", () => {
  const lines = [
    [
      {
        text: "98765",
        bbox: { x0: 10, y0: 10, x1: 80, y1: 30 },
      },
    ],
    [
      {
        text: "43210",
        bbox: { x0: 10, y0: 50, x1: 80, y1: 70 },
      },
    ],
  ];

  const result = detectSensitiveData(lines, 500, 300);

  assert.deepEqual(result, []);
});