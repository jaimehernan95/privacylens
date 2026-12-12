// On-device OCR using self-hosted Tesseract.js v5 (images never leave the browser).
(function () {
  let workerPromise = null;

  function assetBase() {
    if (["http:", "https:"].includes(location.protocol)) {
      return `${location.origin}/vendor/tesseract/`;
    }
    return new URL("vendor/tesseract/", location.href).href;
  }

  async function getWorker(onProgress) {
    if (!window.Tesseract) {
      throw new Error("OCR engine failed to load. Please refresh the page.");
    }
    if (!workerPromise) {
      const base = assetBase();
      workerPromise = window.Tesseract.createWorker("eng", 1, {
        workerPath: `${base}worker.min.js`,
        corePath: `${base}tesseract-core-lstm.wasm.js`,
        langPath: base.replace(/\/$/, ""),
        workerBlobURL: false,
        logger: msg => {
          if (typeof onProgress === "function" && msg && typeof msg.progress === "number") {
            const pct = Math.round(msg.progress * 100);
            onProgress(msg.status || "reading", pct);
          }
        }
      }).catch(err => {
        workerPromise = null;
        throw err;
      });
    }
    return workerPromise;
  }

  let activeProgressCb = null;

  async function readImageText(source, onProgress) {
    activeProgressCb = onProgress;
    const worker = await getWorker((status, pct) => {
      if (typeof activeProgressCb === "function") activeProgressCb(status, pct);
    });
    if (typeof onProgress === "function") onProgress("recognizing text", 15);
    const result = await worker.recognize(source);
    activeProgressCb = null;
    const raw = result?.data?.text || "";
    return raw.replace(/\r\n/g, "\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  }

  window.PrivacyLensOCR = { readImageText };
})();
