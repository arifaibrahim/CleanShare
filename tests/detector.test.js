const test = require("node:test");
const assert = require("node:assert/strict");

const {
  detectSensitiveData,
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