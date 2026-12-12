// Generate and scan locally; never send camera frames or decoded values to a server.
const shareCode = document.getElementById("share-code");
const shareStatus = document.getElementById("share-status");
const startScan = document.getElementById("start-scan");
const stopScan = document.getElementById("stop-scan");
const scanVideo = document.getElementById("scan-video");
const scanCanvas = document.getElementById("scan-canvas");
const scanStatus = document.getElementById("scan-status");
const scanLink = document.getElementById("scan-link");
let cameraStream = null;
let scanFrame = null;
let scanSession = 0;

function showShareCode() {
  const url = new URL(window.location.href);
  if (url.protocol !== "https:" || ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
    shareStatus.textContent = "The QR code will appear after this page is hosted at an HTTPS address accessible to the other device.";
    return;
  }
  // Do not include query parameters or fragments, which could contain sensitive information.
  const address = url.origin + url.pathname;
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

function stopCamera(message = "Camera stopped.") {
  scanSession += 1;
  if (scanFrame !== null) cancelAnimationFrame(scanFrame);
  scanFrame = null;
  if (cameraStream) cameraStream.getTracks().forEach(track => track.stop());
  cameraStream = null;
  scanVideo.srcObject = null;
  scanVideo.hidden = true;
  startScan.hidden = false;
  startScan.disabled = false;
  stopScan.hidden = true;
  scanStatus.textContent = message;
}

function handleCode(value) {
  stopCamera();
  scanLink.hidden = true;
  scanLink.removeAttribute("href");
  scanLink.textContent = "";
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) throw new Error("Unsupported address");
    scanStatus.textContent = "QR code found. Check that you trust this address before opening it:";
    scanLink.href = url.href;
    scanLink.textContent = url.href;
    scanLink.hidden = false;
  } catch (error) {
    scanStatus.textContent = "This demo only opens HTTPS website addresses without login details, query parameters, or fragments. Nothing was opened.";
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

startScan.addEventListener("click", async () => {
  scanLink.hidden = true;
  scanLink.removeAttribute("href");
  scanLink.textContent = "";
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    scanStatus.textContent = "Camera access needs HTTPS or localhost and a browser that supports camera access.";
    return;
  }
  const session = ++scanSession;
  startScan.disabled = true;
  stopScan.hidden = false;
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
    startScan.hidden = true;
    scanStatus.textContent = "Camera is on. Point it at a QR code; it will stop after a scan.";
    scanVideoFrame(session);
  } catch (error) {
    if (session === scanSession) stopCamera("Could not start the camera. Check browser permissions, camera availability, and workplace policies.");
  }
});

stopScan.addEventListener("click", () => stopCamera());
document.addEventListener("visibilitychange", () => {
  if (document.hidden && (cameraStream || startScan.disabled)) stopCamera("Camera stopped because the page was hidden.");
});
window.addEventListener("pagehide", () => stopCamera());
showShareCode();
