"use strict";
const $ = (id) => document.getElementById(id);
const paths = {
  lock: "M5 10h14v11H5z M8 10V7a4 4 0 018 0v3 M12 15v2",
  sun: "M17 12a5 5 0 11-10 0 5 5 0 0110 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  moon: "M21 14A9 9 0 1110 3a8 8 0 0011 11Z",
  cloud:
    "M6 18a5 5 0 01-1-9.9A7 7 0 0118.5 9a4.5 4.5 0 010 9M12 21V11m-4 4 4-4 4 4",
  upload: "M4 15v5h16v-5M12 16V3M7 8l5-5 5 5",
  download: "M4 16v5h16v-5M12 3v13m-5-5 5 5 5-5",
  play: "M6 4v16l14-8z",
  monitor: "M3 4h18v13H3zM12 17v4m-5 0h10",
  scan: "M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M3 12h18",
  eraser: "M3 14l12-12 7 7-12 12H9zM8 9l7 7M10 21h11",
  plus: "M4 12h16M12 4v16",
  minus: "M4 12h16",
  undo: "M4 10h11a6 6 0 010 12h-3M9 5l-5 5 5 5",
  redo: "M20 10H9a6 6 0 000 12h3m3-17 5 5-5 5",
  draw: "M3 8V3h5m4 0h3m4 0h2v3M3 12v2m0 4v3h3m5-4L21 7l2 2-10 10-4 2Z",
  fit: "M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M8 9h8v6H8z",
  trash: "M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7",
  x: "M6 6l12 12M6 18 18 6",
  mail: "M2 5h20v14H2zM2 5l10 8 10-8",
  phone: "M3 3h5l2 5-3 2q2 5 7 7l2-3 5 2v5Q4 22 3 3Z",
  id: "M2 4h20v16H2zM10 10a2 2 0 11-4 0 2 2 0 014 0M5 16q3-4 6 0M14 10h5m-5 4h4",
  card: "M2 5h20v14H2zM2 10h20M6 15h3",
  link: "M9 15l6-6M7 12l-3 3a4 4 0 005 6l4-4m4-5 3-3a4 4 0 00-6-6l-4 4",
  locate:
    "M20 12a8 8 0 11-16 0 8 8 0 0116 0M12 1v5m0 12v5M1 12h5m12 0h5M11 12h2",
};
function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  for (const [key, value] of Object.entries({
    class: "icon",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": 1.9,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": true,
  }))
    svg.setAttribute(key, value);
  const path = document.createElementNS(svg.namespaceURI, "path");
  path.setAttribute("d", paths[name]);
  svg.append(path);
  return svg;
}
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => el.prepend(icon(el.dataset.icon)));
const dialog = document.querySelector("dialog"),
  canvas = $("canvas"),
  stage = $("stage"),
  progress = document.querySelector("progress");
let toastTimer;
function toast(message) {
  clearTimeout(toastTimer);
  $("toast").textContent = message;
  $("toast").hidden = false;
  toastTimer = setTimeout(() => ($("toast").hidden = true), 5500);
}
function modal(title, message, options = []) {
  $("title").textContent = title;
  $("message").textContent = message;
  $("options").replaceChildren();
  for (const [name, action] of options) {
    const button = document.createElement("button");
    button.className = "btn";
    button.textContent = name;
    button.onclick = () => {
      dialog.close();
      action();
    };
    $("options").append(button);
  }
  dialog.showModal();
}
$("close").onclick = () => dialog.close();
$("privacy").onclick = () =>
  modal(
    "Your privacy",
    "CleanShare reads and edits screenshots in this tab. It does not upload your image or recognized text, run analytics, or save your edits to browser storage. Clear Image removes the current work.\n\nScanning downloads Tesseract.js, its worker, WebAssembly and English model from jsDelivr. The CDN receives ordinary network information. Your browser may cache these resources.\n\nReview the preview carefully. Only selected regions are covered in the new PNG. Your original file is unchanged.",
  );
$("how").onclick = () =>
  modal(
    "Detect. Redact. Share.",
    "1. Choose, drop or paste a screenshot. English OCR runs locally after downloading the engine and language model.\n\n2. Review the colored outlines. Tap a box to toggle it. Choose Manual Redaction and drag over anything missed. Use Ctrl or Cmd + Z to undo.\n\n3. Check Redacted Preview, then download a new PNG with solid fills over your selections.",
  );
$("theme").onclick = () => {
  const light = document.documentElement.classList.toggle("light");
  $("theme").replaceChildren(icon(light ? "moon" : "sun"));
};
if (/Mac|iPhone|iPad/.test(navigator.platform)) $("key").textContent = "⌘";
const state = {};
let requestId = 0,
  generation = 0,
  worker,
  enginePromise,
  abortScan;
function clearSession(reuse = false) {
  if (reuse !== true) {
    requestId++;
    worker?.terminate();
    worker = null;
  }
  generation++;
  abortScan?.();
  abortScan = null;
  state.image?.close?.();
  for (const el of document.querySelectorAll("header,.workspace,.tools"))
    el.inert = false;
  Object.assign(state, {
    image: null,
    items: [],
    history: [],
    redo: [],
    color: "#000000",
    urls: false,
    zoom: 1,
    mode: 1,
    draw: false,
    active: null,
    drag: null,
    next: 1,
    busy: false,
  });
  canvas.width = canvas.height = 0;
  $("editor").hidden = $("busy").hidden = true;
  $("landing").hidden = false;
  $("filename").textContent =
    $("size").textContent =
    $("notice").textContent =
    $("summary").textContent =
    $("status").textContent =
      "";
  $("results").replaceChildren();
  $("filter").replaceChildren();
  $("urls").checked = false;
  progress.value = 0;
  $("file").value = "";
  $("color").value = "#2dd4bf";
  $("toast").hidden = true;
}
clearSession();
$("home").onclick = () => {
  if (state.image)
    modal("Clear this image?", "Your current edits will be lost.", [
      ["Clear Image", clearSession],
    ]);
};
$("clear").onclick = clearSession;
$("choose").onclick = $("replace").onclick = () => $("file").click();
$("drop").onclick = (e) => {
  if (!e.target.closest("button")) $("file").click();
};
$("file").onchange = (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (file) loadImage(file);
};
document.addEventListener("paste", (e) => {
  if (e.clipboardData.files.length) loadImage(e.clipboardData.files[0]);
});
document.ondragover = (e) => {
  e.preventDefault();
  document.body.classList.add("drag");
};
document.ondragleave = (e) => {
  if (!e.relatedTarget) document.body.classList.remove("drag");
};
document.ondrop = (e) => {
  e.preventDefault();
  document.body.classList.remove("drag");
  if (e.dataTransfer.files.length) loadImage(e.dataTransfer.files[0]);
};
function makeCanvas(width, height) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  return c;
}
function generateDemoImage() {
  const c = makeCanvas(1240, 780),
    ctx = c.getContext("2d");
  ctx.fillStyle = "#eef3fa";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = "white";
  ctx.fillRect(70, 60, 1100, 660);
  ctx.fillStyle = "#192942";
  ctx.fillRect(70, 60, 1100, 110);
  ctx.fillStyle = "#65ead2";
  ctx.font = "bold 40px Arial";
  ctx.fillText("Northstar", 125, 130);
  ctx.fillStyle = "#ffffff";
  ctx.font = "32px Arial";
  ctx.fillText("Account settings", 830, 128);
  const rows = [
    ["Account holder", "Mira Shah"],
    ["Email", "mira@example.com"],
    ["Mobile", "+91 98765 43210"],
    ["Card", "4242 4242 4242 4242"],
    ["IP address", "192.0.2.42"],
    ["UPI", "mira@upi"],
  ];
  rows.forEach(([label, value], i) => {
    const y = 235 + i * 87;
    ctx.fillStyle = "#526786";
    ctx.font = "32px Arial";
    ctx.fillText(label, 125, y);
    ctx.fillStyle = "#14263a";
    ctx.font = "36px Arial";
    ctx.fillText(value, 500, y);
    ctx.fillStyle = "#dee6f1";
    ctx.fillRect(125, y + 28, 980, 2);
  });
  c.toBlob((blob) =>
    blob
      ? loadImage(new File([blob], "demo-account.png", { type: "image/png" }))
      : toast("Could not create demo."),
  );
}
$("demo").onclick = generateDemoImage;

async function loadImage(file) {
  if (dialog.open) return;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    return toast("Choose a PNG, JPG or WEBP image.");
  if (file.size > 10000000) return toast("Choose an image up to 10 MB.");
  const id = ++requestId;
  try {
    const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const head = String.fromCharCode(...bytes);
    if (!(
      head.startsWith("\x89PNG\r\n\x1a\n") ||
      head.startsWith("\xff\xd8\xff") ||
      (head.startsWith("RIFF") && head.endsWith("WEBP"))
    ))
      throw Error();
    const image = await createImageBitmap(file);
    if (id !== requestId) {
      image.close();
      return;
    }
    const { width, height } = image;
    if (width * height > 16000000 || Math.max(width, height) > 16384) {
      image.close();
      return toast("Image exceeds 16 megapixels or 16,384 pixels per side.");
    }
    clearSession(true);
    state.image = image;
    $("filename").textContent = file.name;
    $("size").textContent =
      width + " × " + height + " · " + (file.size / 1000000).toFixed(2) + " MB";
    canvas.width = width;
    canvas.height = height;
    $("editor").hidden = false;
    $("landing").hidden = true;
    render();
    window.scrollTo(0, 0);
    await processImage(generation);
  } catch {
    if (id === requestId)
      toast("Could not open that image. Check the file and try again.");
  }
}
function updateProgress(text, value) {
  $("status").textContent = text;
  if (value == null) progress.removeAttribute("value");
  else progress.value = value;
}
const cdn = "https://cdn.jsdelivr.net/npm/";
function loadEngine() {
  if (!enginePromise)
    enginePromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = cdn + "tesseract.js@5.1.1/dist/tesseract.min.js";
      script.onload = () => (window.Tesseract ? resolve() : reject(Error()));
      script.onerror = () => reject(Error());
      document.head.append(script);
    }).catch((error) => {
      enginePromise = null;
      throw error;
    });
  return enginePromise;
}
async function processImage(session) {
  state.busy = true;
  $("busy").hidden = false;
  document.querySelector("header").inert = true;
  document.querySelector(".workspace").inert = true;
  document.querySelector(".tools").inert = true;
  updateProgress("Preparing your image");
  let stop,
    timer,
    cancelled = false,
    ended = false;
  const failure = new Promise((_, reject) => {
    stop = () => reject(Error());
  });
  abortScan = () => {
    cancelled = ended = true;
    worker?.terminate();
    worker = null;
    stop();
  };
  $("cancel").onclick = abortScan;
  const source = state.image;
  async function scan() {
    const scale = Math.min(
      2,
      Math.sqrt(5000000 / (source.width * source.height)),
      4500 / Math.max(source.width, source.height),
    );
    const work = makeCanvas(
      Math.max(1, Math.round(source.width * scale)),
      Math.max(1, Math.round(source.height * scale)),
    );
    const ctx = work.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, work.width, work.height);
    ctx.drawImage(source, 0, 0, work.width, work.height);
    if (!worker) {
      updateProgress("Loading recognition engine");
      await loadEngine();
      if (ended) return;
      // A cancelled worker may finish loading after a new session has begun.
      let ready = false;
      const created = await Tesseract.createWorker("eng", 1, {
        workerPath: cdn + "tesseract.js@5.1.1/dist/worker.min.js",
        corePath: cdn + "tesseract.js-core@5.1.1",
        langPath: cdn + "@tesseract.js-data/eng@1.0.0/4.0.0_best_int",
        logger: (log) => {
          if (ready && state.busy && log.status === "recognizing text")
            updateProgress(
              "Reading text · " + Math.round(log.progress * 100) + "%",
              log.progress,
            );
        },
        errorHandler: () => {
          if (ready || !ended) scanError?.();
        },
      });
      if (ended) {
        created.terminate();
        return;
      }
      ready = true;
      worker = created;
      await worker.setParameters({
        tessedit_pageseg_mode: "11",
        user_defined_dpi: "150",
      });
    }
    if (ended) return;
    updateProgress("Reading text", 0);
    const { data } = await worker.recognize(
      work,
      {},
      { text: true, blocks: true },
    );
    if (ended) return;
    updateProgress("Identifying sensitive information", 1);
    const lines = (data.blocks || []).flatMap((block) =>
      block.paragraphs.flatMap((p) => p.lines.map((line) => line.words)),
    );
    const items = detectSensitiveData(
      lines,
      source.width,
      source.height,
      work.width / source.width,
      work.height / source.height,
    );
    updateProgress("Preparing results", 1);
    return { items, hasText: !!data.text.trim() };
  }
  try {
    scanError = stop;
    timer = setTimeout(stop, 120000);
    const result = await Promise.race([scan(), failure]);
    if (session !== generation) return;
    state.items = result.items;
    state.next = result.items.length + 1;
    if (!result.hasText)
      $("notice").textContent =
        "No text detected. Review the image manually before sharing.";
    else if (!visible().length)
      $("notice").textContent =
        "No sensitive patterns were detected. Review the image manually before sharing.";
  } catch {
    if (session === generation) {
      worker?.terminate();
      worker = null;
    }
    if (session === generation)
      $("notice").textContent = cancelled
        ? "Scan cancelled. Use Manual Redaction to cover sensitive details."
        : "Scan unavailable. Check your connection or use Manual Redaction.";
  } finally {
    ended = true;
    clearTimeout(timer);
    if (session === generation) {
      state.busy = false;
      for (const el of document.querySelectorAll("header,.workspace,.tools"))
        el.inert = false;
      abortScan = scanError = null;
      $("busy").hidden = true;
      render();
    }
  }
}
let scanError;

function visible() {
  return state.items.filter((d) => state.urls || d.type !== "URL");
}
function snapshot() {
  return {
    items: state.items.map((d) => ({ ...d })),
    color: state.color,
    urls: state.urls,
  };
}
function change(action) {
  state.history.push(snapshot());
  if (state.history.length > 20) state.history.shift();
  state.redo = [];
  action();
  render();
}
function restore(from, to) {
  if (!from.length) return;
  to.push(snapshot());
  Object.assign(state, from.pop());
  state.active = null;
  render();
}
$("undo").onclick = () => restore(state.history, state.redo);
$("redo").onclick = () => restore(state.redo, state.history);
document.onkeydown = (e) => {
  if (!state.image || state.busy || dialog.open || !(e.ctrlKey || e.metaKey))
    return;
  const key = e.key.toLowerCase();
  if (key === "z" || key === "y") {
    e.preventDefault();
    $(e.shiftKey || key === "y" ? "redo" : "undo").click();
  }
};
function drawImage(ctx, redact) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(state.image, 0, 0);
  if (redact) {
    ctx.fillStyle = state.color;
    for (const d of visible())
      if (d.selected) ctx.fillRect(d.x, d.y, d.width, d.height);
  }
}
function renderCanvas() {
  if (!state.image) return;
  const ctx = canvas.getContext("2d");
  drawImage(ctx, state.mode === 2);
  if (state.mode !== 1) return;
  const unit =
    canvas.width / (canvas.getBoundingClientRect().width || canvas.width);
  for (const d of visible()) {
    const color = categories[d.type][0];
    ctx.fillStyle = color + (d.selected ? "35" : "0b");
    ctx.fillRect(d.x, d.y, d.width, d.height);
    ctx.strokeStyle = color;
    ctx.lineWidth = unit * (state.active === d.id ? 3 : 1.7);
    ctx.setLineDash(d.selected ? [] : [4 * unit, 3 * unit]);
    ctx.strokeRect(d.x, d.y, d.width, d.height);
    ctx.setLineDash([]);
    if (state.active === d.id) {
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = unit;
      ctx.strokeRect(
        d.x - 3 * unit,
        d.y - 3 * unit,
        d.width + 6 * unit,
        d.height + 6 * unit,
      );
    }
  }
  if (state.drag) {
    const d = rectangle(state.drag);
    ctx.fillStyle = state.color + "99";
    ctx.fillRect(d.x, d.y, d.width, d.height);
    ctx.strokeStyle = "#2dd4bf";
    ctx.lineWidth = 2 * unit;
    ctx.strokeRect(d.x, d.y, d.width, d.height);
  }
}
function resize() {
  if (!state.image) return;
  const factor =
    Math.min(
      (stage.clientWidth - 24) / canvas.width,
      (stage.clientHeight - 24) / canvas.height,
    ) * state.zoom;
  canvas.style.width = canvas.width * factor + "px";
  canvas.style.height = canvas.height * factor + "px";
  $("scale").textContent = Math.round(state.zoom * 100) + "%";
  $("minus").disabled = state.zoom <= 0.5;
  $("plus").disabled = state.zoom >= 10;
  renderCanvas();
}
new ResizeObserver(resize).observe(stage);
function zoom(value) {
  const prev = state.zoom;
  state.zoom = Math.min(10, Math.max(0.5, value));
  const x = stage.scrollLeft + stage.clientWidth / 2,
    y = stage.scrollTop + stage.clientHeight / 2;
  resize();
  stage.scrollLeft = (x * state.zoom) / prev - stage.clientWidth / 2;
  stage.scrollTop = (y * state.zoom) / prev - stage.clientHeight / 2;
}
$("minus").onclick = () => zoom(state.zoom / 1.25);
$("plus").onclick = () => zoom(state.zoom * 1.25);
$("fit").onclick = () => zoom(1);
const modes = [...document.querySelectorAll(".modes button")];
modes.forEach(
  (button, i) =>
    (button.onclick = () => {
      state.mode = i;
      state.draw = false;
      state.drag = null;
      render();
    }),
);
$("draw").onclick = () => {
  state.draw = !state.draw;
  state.mode = 1;
  render();
  if (state.draw) toast("Drag across the image to add a solid redaction.");
};
function getCanvasCoordinates(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: Math.min(
      canvas.width,
      Math.max(0, ((e.clientX - r.left) * canvas.width) / r.width),
    ),
    y: Math.min(
      canvas.height,
      Math.max(0, ((e.clientY - r.top) * canvas.height) / r.height),
    ),
  };
}
function rectangle({ start, end }) {
  const x = Math.floor(Math.min(start.x, end.x)),
    y = Math.floor(Math.min(start.y, end.y));
  return {
    x,
    y,
    width: Math.ceil(Math.max(start.x, end.x)) - x,
    height: Math.ceil(Math.max(start.y, end.y)) - y,
  };
}
canvas.onpointerdown = (e) => {
  if (!state.draw || !e.isPrimary || e.button !== 0) return;
  canvas.setPointerCapture(e.pointerId);
  const start = getCanvasCoordinates(e);
  state.drag = { start, end: start, id: e.pointerId };
};
canvas.onpointermove = (e) => {
  if (state.drag?.id !== e.pointerId) return;
  state.drag.end = getCanvasCoordinates(e);
  renderCanvas();
};
canvas.onpointercancel = () => {
  state.drag = null;
  renderCanvas();
};
canvas.onpointerup = (e) => {
  if (state.drag?.id !== e.pointerId) return;
  state.drag.end = getCanvasCoordinates(e);
  const box = rectangle(state.drag);
  state.drag = null;
  if (box.width < 2 || box.height < 2) return renderCanvas();
  change(() => {
    state.active = state.next++;
    state.items.push({
      ...box,
      id: state.active,
      type: "Manual region",
      source: "manual",
      selected: true,
      maskedValue: box.width + " × " + box.height + " px",
    });
    $("filter").value = "";
  });
  revealCard();
};
canvas.onclick = (e) => {
  if (state.draw || state.mode !== 1) return;
  const { x, y } = getCanvasCoordinates(e);
  const hit = visible()
    .reverse()
    .find(
      (d) => x >= d.x && y >= d.y && x <= d.x + d.width && y <= d.y + d.height,
    );
  if (hit) {
    $("filter").value = "";
    toggle(hit);
    revealCard();
  }
};
function revealCard() {
  const el = $("results").querySelector(".active");
  if (el)
    $("results").scrollTop +=
      el.getBoundingClientRect().top -
      $("results").getBoundingClientRect().top -
      4;
}
function toggle(d) {
  change(() => {
    d.selected = !d.selected;
    state.active = d.id;
  });
}
function locate(d) {
  state.active = d.id;
  state.mode = 1;
  state.draw = false;
  render();
  const r = canvas.getBoundingClientRect(),
    s = stage.getBoundingClientRect();
  stage.scrollLeft +=
    r.left -
    s.left +
    ((d.x + d.width / 2) * r.width) / canvas.width -
    stage.clientWidth / 2;
  stage.scrollTop +=
    r.top -
    s.top +
    ((d.y + d.height / 2) * r.height) / canvas.height -
    stage.clientHeight / 2;
  stage.scrollIntoView({ block: "nearest" });
  revealCard();
}
function itemButton(label, name, handler) {
  const button = document.createElement("button");
  button.title = label;
  button.setAttribute("aria-label", label);
  button.append(icon(name));
  button.onclick = handler;
  return button;
}
function renderSidebar() {
  const list = visible(),
    auto = list.filter((d) => d.source === "automatic"),
    selected = list.filter((d) => d.selected).length;
  $("count").textContent =
    auto.length + " potential sensitive item" + (auto.length === 1 ? "" : "s");
  const filter = $("filter"),
    prev = filter.value;
  filter.replaceChildren(
    new Option("All categories (" + list.length + ")", ""),
  );
  for (const type of new Set(list.map((d) => d.type))) {
    filter.add(
      new Option(
        type + " (" + list.filter((d) => d.type === type).length + ")",
        type,
      ),
    );
    if (type === prev) filter.value = type;
  }
  const scroll = $("results").scrollTop;
  $("results").replaceChildren();
  for (const d of list) {
    if (filter.value && filter.value !== d.type) continue;
    const row = document.createElement("div");
    row.className = "item" + (state.active === d.id ? " active" : "");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = d.selected;
    input.setAttribute("aria-label", d.type + " " + d.id);
    input.onchange = () => {
      toggle(d);
      $("results")
        .querySelector(".active input")
        ?.focus({ preventScroll: true });
    };
    const [color, name] = categories[d.type],
      mark = icon(name);
    mark.style.color = color;
    const label = document.createElement("div");
    label.className = "grow";
    label.textContent = d.type;
    const masked = document.createElement("small");
    masked.textContent = d.maskedValue;
    label.append(masked);
    row.append(
      input,
      mark,
      label,
      itemButton("Locate", "locate", () => locate(d)),
      itemButton("Remove", "x", () =>
        change(() => (state.items = state.items.filter((item) => item !== d))),
      ),
    );
    $("results").append(row);
  }
  $("results").scrollTop = scroll;
  $("all").disabled = selected === list.length;
  $("none").disabled = !selected;
  $("urls").checked = state.urls;
  // Show selection counts without implying that all
// sensitive information has been detected.
const selectedAuto = auto.filter((d) => d.selected).length;
const manualCount = list.length - auto.length;

const detectionSummary = auto.length
  ? `${selectedAuto} of ${auto.length} detections selected`
  : "No automatic detections";

const manualSummary =
  `${manualCount} manual ${manualCount === 1 ? "region" : "regions"}`;

$("summary").textContent =
  `${detectionSummary} · ${manualSummary} · ${selected} selected in total`;
}
function render() {
  $("undo").disabled = !state.history.length;
  $("redo").disabled = !state.redo.length;
  $("draw").setAttribute("aria-pressed", state.draw);
  canvas.classList.toggle("drawing", state.draw);
  modes.forEach((button, i) =>
    button.setAttribute("aria-pressed", i === state.mode),
  );
  $("black").setAttribute("aria-pressed", state.color === "#000000");
  $("white").setAttribute("aria-pressed", state.color === "#ffffff");
  const custom = !["#ffffff", "#000000"].includes(state.color);
  $("color").setAttribute("aria-pressed", custom);
  if (custom) $("color").value = state.color;
  renderSidebar();
  resize();
}
$("filter").onchange = renderSidebar;
$("urls").onchange = () =>
  change(() => {
    state.urls = $("urls").checked;
    if (visible().length) $("notice").textContent = "";
  });
$("all").onclick = () =>
  change(() => visible().forEach((d) => (d.selected = true)));
$("none").onclick = () =>
  change(() => visible().forEach((d) => (d.selected = false)));
function color(value) {
  if (value !== state.color) change(() => (state.color = value));
}
$("black").onclick = () => color("#000000");
$("white").onclick = () => color("#ffffff");
$("color").onchange = (e) => color(e.target.value);
$("color").onclick = () => color($("color").value);
$("download").onclick = () => {
  if (!visible().some((d) => d.selected))
    modal(
      "No redactions selected",
      "This PNG will contain the entire unchanged image.",
      [["Export unchanged", () => exportImage(false)]],
    );
  else exportImage(true);
};
async function exportImage(redacted) {
  const id = generation;
  $("download").disabled = true;
  try {
    const output = makeCanvas(canvas.width, canvas.height);
    drawImage(output.getContext("2d"), true);
    const blob = await new Promise((resolve) =>
      output.toBlob(resolve, "image/png"),
    );
    if (!blob) throw Error();
    if (id !== generation) return;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download =
      "cleanshare-" +
      (redacted ? "redacted-" : "original-") +
      Date.now() +
      ".png";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1500);
    modal(
      "Download started",
      redacted
        ? "Your redacted PNG is ready. Check your downloads."
        : "The exported PNG has no redactions.",
      [
        ["Edit Again", () => {}],
        [
          "Process Another Image",
          () => {
            clearSession();
            $("file").click();
          },
        ],
      ],
    );
  } catch {
    toast("PNG export failed. Try a smaller image or another browser.");
  } finally {
    $("download").disabled = false;
  }
}
