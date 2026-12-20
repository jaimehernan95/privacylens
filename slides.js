const slides = [...document.querySelectorAll(".slide")];
const soundToggle = document.getElementById("sound-toggle");
let idx = 0;
let soundOn = true;
let audioCtx = null;

function tone(frequency, duration, type = "sine", gainValue = 0.04) {
  if (!soundOn) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  if (!audioCtx) audioCtx = new AudioContextClass();
  if (audioCtx.state === "suspended") audioCtx.resume();
  const oscillator = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.value = gainValue;
  oscillator.connect(gain);
  gain.connect(audioCtx.destination);
  oscillator.start();
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
  oscillator.stop(audioCtx.currentTime + duration);
}

function playSlideSound() {
  tone(523.25, 0.12, "triangle", 0.035);
  setTimeout(() => tone(659.25, 0.16, "sine", 0.03), 70);
}

function playSceneVideos() {
  document.querySelectorAll(".scene-row video").forEach(video => {
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = true;
    const attempt = video.play();
    if (attempt && typeof attempt.catch === "function") attempt.catch(() => {});
  });
}

function show(n, withSound = true) {
  const next = Math.max(0, Math.min(slides.length - 1, n));
  if (next === idx && withSound) return;
  idx = next;
  slides.forEach((slide, i) => slide.classList.toggle("active", i === idx));
  if (idx === 0) playSceneVideos();
  if (withSound) playSlideSound();
}

soundToggle.addEventListener("click", () => {
  soundOn = !soundOn;
  soundToggle.setAttribute("aria-pressed", String(soundOn));
  soundToggle.textContent = soundOn ? "Sound on" : "Sound off";
  if (soundOn) tone(440, 0.1, "sine", 0.03);
});

document.getElementById("prev-slide").addEventListener("click", () => show(idx - 1));
document.getElementById("next-slide").addEventListener("click", () => show(idx + 1));
document.getElementById("deck").addEventListener("click", event => {
  if (event.target.closest("a, button, video")) return;
  show(idx + 1);
});

playSceneVideos();
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && idx === 0) playSceneVideos();
});
document.addEventListener("keydown", event => {
  if (event.key === "ArrowRight" || event.key === " " || event.key === "PageDown") {
    event.preventDefault();
    show(idx + 1);
  } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
    event.preventDefault();
    show(idx - 1);
  } else if (event.key === "Home") {
    show(0);
  } else if (event.key === "End") {
    show(slides.length - 1);
  } else if (event.key === "m" || event.key === "M") {
    soundToggle.click();
  }
});
