const slides = [...document.querySelectorAll(".slide")];
let idx = 0;

function show(n) {
  idx = Math.max(0, Math.min(slides.length - 1, n));
  slides.forEach((slide, i) => slide.classList.toggle("active", i === idx));
}

document.getElementById("prev-slide").addEventListener("click", () => show(idx - 1));
document.getElementById("next-slide").addEventListener("click", () => show(idx + 1));
document.getElementById("deck").addEventListener("click", event => {
  if (event.target.closest("a, button")) return;
  show(idx + 1);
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
  }
});
