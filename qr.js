// Generate QR codes and scan QR codes or text locally; never send camera frames to a server.
const shareCode = document.getElementById("share-code");
const shareStatus = document.getElementById("share-status");
const scannerPanel = document.getElementById("qr-scanner");
const stopScan = document.getElementById("stop-scan");
const captureTextBtn = document.getElementById("capture-text");
const retryScanBtn = document.getElementById("retry-scan");
const photoCaptureInput = document.getElementById("photo-capture");
const scanVideo = document.getElementById("scan-video");
const scanCanvas = document.getElementById("scan-canvas");
const scanStatus = document.getElementById("scan-status");
const scanLink = document.getElementById("scan-link");
const sharePage = document.getElementById("share-page");
const copyPage = document.getElementById("copy-page");
const navShare = document.getElementById("nav-share");
const navShareLabel = document.getElementById("nav-share-label");
const navQr = document.getElementById("nav-qr");
const qrModal = document.getElementById("qr-modal");
const qrModalClose = document.getElementById("qr-modal-close");
const modalQrCode = document.getElementById("modal-qr-code");
const modalQrStatus = document.getElementById("modal-qr-status");
const modalShareBtn = document.getElementById("modal-share-btn");
const modalCopyBtn = document.getElementById("modal-copy-btn");
const heroScan = document.getElementById("hero-scan");
const LIVE_URL = "https://privacylens-8vbz.onrender.com/";
let cameraStream = null;
let scanFrame = null;
let scanSession = 0;

function shareAddress() {
  const url = new URL(window.location.href);
  if (url.protocol === "https:" && !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
    return url.origin + url.pathname;
  }
  return LIVE_URL;
}

function buildQrImg(address) {
  const code = qrcode(0, "M");
  code.addData(address);
  code.make();
  const image = document.createElement("img");
  image.src = code.createDataURL(6);
  image.alt = `QR code to open ${address}`;
  return image;
}

function showShareCode() {
  const address = shareAddress();
  try {
    shareCode.replaceChildren(buildQrImg(address));
    shareCode.hidden = false;
    shareStatus.textContent = address;
    if (modalQrCode) {
      modalQrCode.replaceChildren(buildQrImg(address));
      modalQrCode.hidden = false;
      modalQrStatus.textContent = address;
    }
  } catch (error) {
    shareStatus.textContent = `Share this address: ${address}`;
  }
}

function stopCamera(message = "Camera stopped.", hidePanel = false) {
  scanSession += 1;
  if (scanFrame !== null) cancelAnimationFrame(scanFrame);
  scanFrame = null;
  if (cameraStream) cameraStream.getTracks().forEach(track => track.stop());
  cameraStream = null;
  scanVideo.srcObject = null;
  scanVideo.hidden = true;
  if (captureTextBtn) {
    captureTextBtn.hidden = true;
    captureTextBtn.disabled = false;
  }
  if (retryScanBtn) retryScanBtn.hidden = true;
  scanStatus.textContent = message;
  if (hidePanel) scannerPanel.hidden = true;
}

function cameraErrorMessage(error) {
  if (error?.name === "NotAllowedError" || error?.name === "SecurityError") {
    return "Camera permission is blocked. Allow camera for this site, then tap Try camera again. You can still tap Take photo.";
  }
  if (error?.name === "NotFoundError" || error?.name === "DevicesNotFoundError") {
    return "No camera was found on this device. Tap Take photo instead.";
  }
  if (error?.name === "NotReadableError" || error?.name === "TrackStartError") {
    return "The camera is in use by another app. Close that app, then tap Try camera again.";
  }
  return "Could not start live camera preview. Tap Try camera again, or use Take photo.";
}

async function startCameraStream() {
  const attempts = [
    { video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
    { video: { facingMode: "user" }, audio: false },
    { video: true, audio: false }
  ];
  let lastError = null;
  for (const constraints of attempts) {
    try {
      return await navigator.mediaDevices.getUserMedia(constraints);
    } catch (error) {
      lastError = error;
      if (error?.name === "NotAllowedError" || error?.name === "SecurityError") throw error;
    }
  }
  throw lastError || new Error("Camera unavailable");
}

function handleCode(value) {
  stopCamera("QR code scanned. Review the analysis below.");
  scanLink.hidden = true;
  scanLink.removeAttribute("href");
  scanLink.textContent = "";
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password && !url.search && !url.hash) {
      scanLink.href = url.href;
      scanLink.textContent = `Scanned link (review before opening): ${url.href}`;
      scanLink.hidden = false;
    }
  } catch (error) {
    // Non-URL QR text is still analyzed below.
  }
  if (window.PrivacyLensApp) {
    window.PrivacyLensApp.analyzeAndShow(value, "Scanned QR code", "SCANNED CODE", "scan");
  }
}

async function runOcrOnSource(source, labelTitle) {
  if (!window.PrivacyLensOCR) {
    scanStatus.textContent = "On-device text reader is unavailable. Please refresh and try again.";
    return;
  }
  scanStatus.textContent = "Reading text on your device… 0%";
  try {
    const text = await window.PrivacyLensOCR.readImageText(source, (status, pct) => {
      scanStatus.textContent = `Reading text on your device… ${pct}%`;
    });
    if (!text) {
      scanStatus.textContent = "No readable text found. Move closer, hold steady in good light, or tap Take photo.";
      return;
    }
    scanStatus.textContent = "Text read on your device. Review the analysis below.";
    if (window.PrivacyLensApp) {
      await window.PrivacyLensApp.analyzeAndShow(text, labelTitle, "SCANNED TEXT", "scan");
    }
  } catch (error) {
    scanStatus.textContent = "Could not read text from that image. Try Take photo in good lighting.";
  }
}

function scanVideoFrame(session) {
  if (session !== scanSession || !cameraStream) return;
  if (scanVideo.readyState >= 2 && scanVideo.videoWidth && scanVideo.videoHeight) {
    const scale = Math.min(1, 960 / scanVideo.videoWidth);
    scanCanvas.width = Math.round(scanVideo.videoWidth * scale);
    scanCanvas.height = Math.round(scanVideo.videoHeight * scale);
    const context = scanCanvas.getContext("2d", { willReadFrequently: true });
    context.drawImage(scanVideo, 0, 0, scanCanvas.width, scanCanvas.height);
    const pixels = context.getImageData(0, 0, scanCanvas.width, scanCanvas.height);
    const code = jsQR(pixels.data, pixels.width, pixels.height, { inversionAttempts: "attemptBoth" });
    if (code) {
      handleCode(code.data);
      return;
    }
  }
  scanFrame = requestAnimationFrame(() => scanVideoFrame(session));
}

async function captureAndReadText() {
  if (!cameraStream || !scanVideo.videoWidth || !scanVideo.videoHeight) {
    scanStatus.textContent = "Camera is not ready yet. Wait a second or use Take photo.";
    return;
  }
  captureTextBtn.disabled = true;
  const scale = Math.min(1, 1600 / scanVideo.videoWidth);
  scanCanvas.width = Math.round(scanVideo.videoWidth * scale);
  scanCanvas.height = Math.round(scanVideo.videoHeight * scale);
  const context = scanCanvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(scanVideo, 0, 0, scanCanvas.width, scanCanvas.height);

  // Check for QR first in the sharper capture
  const pixels = context.getImageData(0, 0, scanCanvas.width, scanCanvas.height);
  const code = jsQR(pixels.data, pixels.width, pixels.height, { inversionAttempts: "attemptBoth" });
  if (code) {
    handleCode(code.data);
    return;
  }

  stopCamera("Frame captured. Reading text on your device…");
  await runOcrOnSource(scanCanvas, "Camera text capture");
}

async function openCameraScanner() {
  scannerPanel.hidden = false;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  scannerPanel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });

  scanLink.hidden = true;
  scanLink.removeAttribute("href");
  scanLink.textContent = "";

  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    scanStatus.textContent = "Live camera preview needs HTTPS or localhost. You can still tap Take photo below.";
    return;
  }

  stopCamera("Starting camera…", false);
  const session = ++scanSession;
  scanVideo.hidden = false;
  scanStatus.textContent = "Allow camera access when asked. Point at a QR code, or tap Capture & read text for printed/screen text.";
  try {
    const stream = await startCameraStream();
    if (session !== scanSession) {
      stream.getTracks().forEach(track => track.stop());
      return;
    }
    cameraStream = stream;
    scanVideo.srcObject = stream;
    scanVideo.hidden = false;
    await scanVideo.play();
    if (session !== scanSession) return;
    captureTextBtn.hidden = false;
    captureTextBtn.disabled = false;
    if (retryScanBtn) retryScanBtn.hidden = true;
    scanStatus.textContent = "Camera is on. QR codes scan automatically — for text, aim clearly and tap Capture & read text.";
    scanVideoFrame(session);
  } catch (error) {
    if (session === scanSession) {
      stopCamera(cameraErrorMessage(error), false);
      if (retryScanBtn) retryScanBtn.hidden = false;
    }
  }
}

heroScan.addEventListener("click", openCameraScanner);
stopScan.addEventListener("click", () => stopCamera("Camera stopped.", true));
if (captureTextBtn) captureTextBtn.addEventListener("click", captureAndReadText);
if (retryScanBtn) retryScanBtn.addEventListener("click", openCameraScanner);

if (photoCaptureInput) {
  photoCaptureInput.addEventListener("click", () => { photoCaptureInput.value = ""; });
  photoCaptureInput.addEventListener("change", async () => {
    const file = photoCaptureInput.files[0];
    if (!file) return;
    stopCamera("Photo selected. Reading text on your device…", false);
    if (file.size > 8 * 1024 * 1024) {
      scanStatus.textContent = "Photo is too large (limit is 8 MB).";
      photoCaptureInput.value = "";
      return;
    }
    await runOcrOnSource(file, file.name || "Camera photo");
    photoCaptureInput.value = "";
  });
}

window.PrivacyLensScanner = { stop: () => stopCamera("Camera stopped.", true) };

document.addEventListener("visibilitychange", () => {
  if (document.hidden && cameraStream) stopCamera("Camera stopped because the page was hidden.", false);
});
window.addEventListener("pagehide", () => stopCamera("Camera stopped.", false));

async function triggerShare(statusTarget) {
  const url = shareAddress();
  if (navigator.share) {
    try {
      await navigator.share({ title: "PrivacyLens", text: "Explore privacy text in plain language with PrivacyLens.", url });
      if (statusTarget) statusTarget.textContent = "Share menu closed. Your device controls where the link is shared.";
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  await triggerCopy(statusTarget);
}

async function triggerCopy(statusTarget) {
  const url = shareAddress();
  try {
    await navigator.clipboard.writeText(url);
    if (statusTarget) statusTarget.textContent = "Page link copied! Paste it anywhere to share.";
    if (navShareLabel) {
      navShareLabel.textContent = "Copied!";
      setTimeout(() => { navShareLabel.textContent = "Share"; }, 2000);
    }
  } catch (error) {
    if (statusTarget) statusTarget.textContent = `Copy this address: ${url}`;
  }
}

sharePage.addEventListener("click", () => triggerShare(shareStatus));
copyPage.addEventListener("click", () => triggerCopy(shareStatus));
if (navShare) navShare.addEventListener("click", () => triggerShare(shareStatus));
if (modalShareBtn) modalShareBtn.addEventListener("click", () => triggerShare(modalQrStatus));
if (modalCopyBtn) modalCopyBtn.addEventListener("click", () => triggerCopy(modalQrStatus));

function closeQrModal() {
  if (!qrModal || qrModal.hidden) return;
  qrModal.hidden = true;
  if (navQr) navQr.focus();
}

if (navQr && qrModal) {
  navQr.addEventListener("click", () => {
    qrModal.hidden = false;
    if (qrModalClose) qrModalClose.focus();
  });
  if (qrModalClose) qrModalClose.addEventListener("click", closeQrModal);
  qrModal.addEventListener("click", e => {
    if (e.target === qrModal) closeQrModal();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !qrModal.hidden) closeQrModal();
  });
}

showShareCode();
