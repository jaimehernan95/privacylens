// Generate and scan locally; never send camera frames to a server.
const shareCode = document.getElementById("share-code");
const shareStatus = document.getElementById("share-status");
const scannerPanel = document.getElementById("qr-scanner");
const stopScan = document.getElementById("stop-scan");
const scanVideo = document.getElementById("scan-video");
const scanCanvas = document.getElementById("scan-canvas");
const scanStatus = document.getElementById("scan-status");
const scanLink = document.getElementById("scan-link");
const sharePage = document.getElementById("share-page");
const copyPage = document.getElementById("copy-page");
const heroScan = document.getElementById("hero-scan");
const headerScan = document.getElementById("header-scan");
let cameraStream = null;
let scanFrame = null;
let scanSession = 0;

function shareAddress() {
  const url = new URL(window.location.href);
  if (url.protocol !== "https:" || ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) return null;
  return url.origin + url.pathname;
}

function showShareCode() {
  const address = shareAddress();
  if (!address) {
    shareStatus.textContent = "The QR code appears when this site is opened at its HTTPS address.";
    return;
  }
  try {
    const code = qrcode(0, "M");
    code.addData(address);
    code.make();
    const image = document.createElement("img");
    image.src = code.createDataURL(6);
    image.alt = "QR code to open this PrivacyLens page";
    shareCode.replaceChildren(image);
    shareCode.hidden = false;
    shareStatus.textContent = address;
  } catch (error) {
    shareStatus.textContent = "Could not create a QR code for this address. Share the HTTPS address directly instead.";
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
  scanStatus.textContent = message;
  if (hidePanel) scannerPanel.hidden = true;
}

function handleCode(value) {
  stopCamera("Scan complete. Review the analysis below.");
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
    window.PrivacyLensApp.analyzeAndShow(value, "Scanned QR code", "SCANNED CODE");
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
    const code = jsQR(pixels.data, pixels.width, pixels.height, { inversionAttempts: "dontInvert" });
    if (code) {
      handleCode(code.data);
      return;
    }
  }
  scanFrame = requestAnimationFrame(() => scanVideoFrame(session));
}

async function openCameraScanner() {
  scannerPanel.hidden = false;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  scannerPanel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });

  scanLink.hidden = true;
  scanLink.removeAttribute("href");
  scanLink.textContent = "";

  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    scanStatus.textContent = "Camera access needs HTTPS or localhost and a browser that supports camera access.";
    return;
  }

  stopCamera("Starting camera…", false);
  const session = ++scanSession;
  scanStatus.textContent = "Allow camera access when your browser asks. Point the camera at a QR code.";
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    if (session !== scanSession) {
      stream.getTracks().forEach(track => track.stop());
      return;
    }
    cameraStream = stream;
    scanVideo.srcObject = stream;
    scanVideo.hidden = false;
    await scanVideo.play();
    if (session !== scanSession) return;
    scanStatus.textContent = "Camera is on. Point it at a QR code; it stops automatically after a scan.";
    scanVideoFrame(session);
  } catch (error) {
    if (session === scanSession) {
      stopCamera("Could not start the camera. Check browser permissions, camera availability, and workplace policies.", false);
    }
  }
}

heroScan.addEventListener("click", openCameraScanner);
headerScan.addEventListener("click", openCameraScanner);
stopScan.addEventListener("click", () => stopCamera("Camera stopped.", true));

document.addEventListener("visibilitychange", () => {
  if (document.hidden && cameraStream) stopCamera("Camera stopped because the page was hidden.", false);
});
window.addEventListener("pagehide", () => stopCamera("Camera stopped.", false));

sharePage.addEventListener("click", async () => {
  const url = shareAddress();
  if (!url) {
    shareStatus.textContent = "Open the deployed HTTPS site to share it with another device.";
    return;
  }
  if (!navigator.share) {
    shareStatus.textContent = "This browser has no share menu. Use Copy link instead.";
    return;
  }
  try {
    await navigator.share({ title: "PrivacyLens", text: "Explore fictional privacy examples with PrivacyLens.", url });
    shareStatus.textContent = "Share menu closed. Your device controls where the link is shared.";
  } catch (error) {
    if (error.name !== "AbortError") shareStatus.textContent = "Could not open the share menu. Try Copy link instead.";
  }
});

copyPage.addEventListener("click", async () => {
  const url = shareAddress();
  if (!url) {
    shareStatus.textContent = "Open the deployed HTTPS site to copy its address.";
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    shareStatus.textContent = "Page link copied. You can choose where to share it.";
  } catch (error) {
    shareStatus.textContent = `Could not copy automatically. Copy this address: ${url}`;
  }
});

showShareCode();
