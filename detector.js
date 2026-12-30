"use strict";
// Input is a list of OCR lines. Keep line boundaries even for adjacent numbers.
const categories = {
  "Email address": ["#368afa", "mail"],
  "Phone number": ["#ff912c", "phone"],
  "Possible Aadhaar": ["#a478ff", "id"],
  "Possible PAN": ["#a478ff", "id"],
  "Payment card": ["#fa4763", "card"],
  "IP address": ["#e9b523", "monitor"],
  "UPI ID": ["#06bfcd", "card"],
  Password: ["#fa4763", "lock"],
  "Key or token": ["#fa4763", "lock"],
  URL: ["#00bcd4", "link"],
  "Manual region": ["#22caba", "draw"],
};
function validateLuhn(value) {
  const digits = value.replace(/\D/g, "").split("").reverse();
  if (digits.length < 13 || digits.length > 19 || new Set(digits).size === 1)
    return false;
  return (
    digits.reduce((sum, digit, i) => {
      let n = Number(digit) * (i % 2 ? 2 : 1);
      return sum + (n > 9 ? n - 9 : n);
    }, 0) %
      10 ===
    0
  );
}
function buildCharacterMap(words) {
  let text = "",
    map = [];
  for (const word of [...words].sort((a, b) => a.bbox.x0 - b.bbox.x0)) {
    const value = word.text.normalize("NFKC").replace(/[–—−]/g, "-").trim();
    if (!value) continue;
    if (text) {
      text += " ";
      map.push(null);
    }
    text += value;
    for (let i = 0; i < value.length; i++) map.push(word.bbox);
  }
  return { text, map };
}
function calculateBoundingBox(boxes, width, height, sx, sy) {
  const pad = Math.max(
    3,
    Math.ceil(Math.max(...boxes.map((b) => (b.y1 - b.y0) / sy)) * 0.17),
  );
  const x = Math.max(
    0,
    Math.floor(Math.min(...boxes.map((b) => b.x0)) / sx) - pad,
  );
  const y = Math.max(
    0,
    Math.floor(Math.min(...boxes.map((b) => b.y0)) / sy) - pad,
  );
  const right = Math.min(
    width,
    Math.ceil(Math.max(...boxes.map((b) => b.x1)) / sx) + pad,
  );
  const bottom = Math.min(
    height,
    Math.ceil(Math.max(...boxes.map((b) => b.y1)) / sy) + pad,
  );
  return { x, y, width: right - x, height: bottom - y };
}
function mergeOverlappingDetections(items, box) {
  for (const other of items) {
    const right = Math.min(other.x + other.width, box.x + box.width);
    const bottom = Math.min(other.y + other.height, box.y + box.height);
    const area =
      Math.max(0, right - Math.max(box.x, other.x)) *
      Math.max(0, bottom - Math.max(box.y, other.y));
    if (
      area <
      0.8 * Math.min(box.width * box.height, other.width * other.height)
    )
      continue;
    // Preserve the union so deduplication never shrinks a protected area.
    const x = Math.min(box.x, other.x),
      y = Math.min(box.y, other.y);
    other.width = Math.max(box.x + box.width, other.x + other.width) - x;
    other.height = Math.max(box.y + box.height, other.y + other.height) - y;
    other.x = x;
    other.y = y;
    return;
  }
  items.push(box);
}
function detectSensitiveData(lines, width, height, sx = 1, sy = 1) {
  const items = [],
    urls = [];
  for (const words of lines) {
    const { text, map } = buildCharacterMap(words);
    function match(type, pattern, valid = () => true) {
      for (const m of text.matchAll(pattern)) {
        const value = m.groups?.value || m[0];
        if (!valid(value)) continue;
        const start = m.index + m[0].length - value.length;
        const boxes = [
          ...new Set(map.slice(start, start + value.length).filter(Boolean)),
        ];
        if (!boxes.length) continue;
        const maskedValue = ["Password", "Key or token", "URL"].includes(type)
          ? "••••••••"
          : value.slice(0, 2) + "••••••";
        mergeOverlappingDetections(type === "URL" ? urls : items, {
          type,
          maskedValue,
          source: "automatic",
          selected: true,
          ...calculateBoundingBox(boxes, width, height, sx, sy),
        });
      }
    }
    match(
      "Key or token",
      /\b(?:api[ _-]?key|(?:access|auth|bearer)[ _-]?token|secret[ _-]?key|authorization|token)\b["']?\s*(?:[:=]\s*|\s+)(?:(?:basic|bearer)\s+)?(?<value>"[^"]+"|'[^']+'|\S+)/gi,
    );
    match(
      "Password",
      /\b(?:password|passcode|pin|secret)\b["']?\s*(?:[:=]\s*|\s+)(?<value>"[^"]+"|'[^']+'|\S+)/gi,
    );
    match(
      "Email address",
      /[\w.%+-]+\s*@\s*[\w-]+(?:\s*\.\s*[\w-]+)*\s*\.\s*[a-z]{2,}\b/gi,
    );
    match("UPI ID", /[\w.+-]+\s*@\s*[a-z][\w-]*\b(?!\s*\.\s*\w)/gi);
    match(
      "IP address",
      /(?<![\d.])\d{1,3}(?:\s*\.\s*\d{1,3}){3}(?!\d|\.\d)/g,
      (v) => v.split(".").every((n) => Number(n) <= 255),
    );
    match("Payment card", /(?<!\d)(?:\d[ -]?){12,18}\d(?!\d)/g, validateLuhn);
    match("Possible PAN", /\b[A-Z]{5}\s*\d{4}\s*[A-Z]\b/gi);
    match(
      "Possible Aadhaar",
      /(?<!\d)(?<!\d{4}[ -])\d{4}[ -]?\d{4}[ -]?\d{4}(?!\d|[ -]\d{1,4}\b)/g,
    );
    match(
      "Phone number",
      /(?<!\d)(?<!\d[ -])(?:(?:\+?91|0)[ -]?)?[6-9](?:[ -]?\d){9}(?!\d|[ -]\d{1,4}\b)/g,
    );
    match("URL", /\b(?:https?:\s*\/\s*\/|www\.)\s*[^\s<>"']+/gi);
  }
  return [...items, ...urls].map((item, i) => ({ ...item, id: i + 1 }));
}

// Find custom keywords within OCR-recognized text.
// Matching is case-insensitive and preserves OCR line boundaries.
function findKeywordBoxes(
  lines,
  keyword,
  width,
  height,
  sx = 1,
  sy = 1
) {
  const term = keyword
    .normalize("NFKC")
    .replace(/[–—−]/g, "-")
    .trim();

  // Ignore empty keywords.
  if (!term) return [];

  // Escape special characters to treat user input as literal text.
  const escaped = term.replace(/[.*+?^{}$()|[\]\\]/g, "\\$&");

  // Support flexible spacing and case-insensitive matching.
  const pattern = new RegExp(
    escaped.replace(/\s+/g, "\\s+"),
    "giu"
  );

  const boxes = [];

  for (const words of lines) {
    const { text, map } = buildCharacterMap(words);

    for (const match of text.matchAll(pattern)) {
      const start = match.index;

      const parts = map
        .slice(start, start + match[0].length)
        .filter(Boolean);

      if (parts.length) {
        const box = calculateBoundingBox(
          parts,
          width,
          height,
          sx,
          sy
        );

        mergeOverlappingDetections(boxes, box);
      }
    }
  }

  return boxes;
}




// Export detection utilities for automated testing.
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    detectSensitiveData,
    validateLuhn,
    buildCharacterMap,
    calculateBoundingBox,
    mergeOverlappingDetections,
    findKeywordBoxes,
  };
}