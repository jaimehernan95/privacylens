const COUNTRY_COORDS = {
  US: { name: "United States", lat: 39.5, lon: -98.35 },
  CA: { name: "Canada", lat: 56.13, lon: -106.35 },
  MX: { name: "Mexico", lat: 23.63, lon: -102.55 },
  BR: { name: "Brazil", lat: -14.23, lon: -51.93 },
  AR: { name: "Argentina", lat: -38.42, lon: -63.62 },
  CO: { name: "Colombia", lat: 4.57, lon: -74.3 },
  CL: { name: "Chile", lat: -35.68, lon: -71.54 },
  PE: { name: "Peru", lat: -9.19, lon: -75.02 },
  PA: { name: "Panama", lat: 8.54, lon: -80.78 },
  GB: { name: "United Kingdom", lat: 55.38, lon: -3.44 },
  IE: { name: "Ireland", lat: 53.14, lon: -7.69 },
  FR: { name: "France", lat: 46.23, lon: 2.21 },
  DE: { name: "Germany", lat: 51.17, lon: 10.45 },
  ES: { name: "Spain", lat: 40.46, lon: -3.75 },
  IT: { name: "Italy", lat: 41.87, lon: 12.57 },
  NL: { name: "Netherlands", lat: 52.13, lon: 5.29 },
  BE: { name: "Belgium", lat: 50.5, lon: 4.47 },
  CH: { name: "Switzerland", lat: 46.82, lon: 8.23 },
  SE: { name: "Sweden", lat: 60.13, lon: 18.64 },
  NO: { name: "Norway", lat: 60.47, lon: 8.47 },
  PL: { name: "Poland", lat: 51.92, lon: 19.15 },
  PT: { name: "Portugal", lat: 39.4, lon: -8.22 },
  AT: { name: "Austria", lat: 47.52, lon: 14.55 },
  TR: { name: "Turkey", lat: 38.96, lon: 35.24 },
  AE: { name: "United Arab Emirates", lat: 23.42, lon: 53.85 },
  SA: { name: "Saudi Arabia", lat: 23.89, lon: 45.08 },
  IL: { name: "Israel", lat: 31.05, lon: 34.85 },
  ZA: { name: "South Africa", lat: -30.56, lon: 22.94 },
  NG: { name: "Nigeria", lat: 9.08, lon: 8.68 },
  EG: { name: "Egypt", lat: 26.82, lon: 30.8 },
  IN: { name: "India", lat: 20.59, lon: 78.96 },
  CN: { name: "China", lat: 35.86, lon: 104.2 },
  JP: { name: "Japan", lat: 36.2, lon: 138.25 },
  KR: { name: "South Korea", lat: 35.91, lon: 127.77 },
  TW: { name: "Taiwan", lat: 23.7, lon: 120.96 },
  TH: { name: "Thailand", lat: 15.87, lon: 100.99 },
  MY: { name: "Malaysia", lat: 4.21, lon: 101.98 },
  SG: { name: "Singapore", lat: 1.35, lon: 103.82 },
  ID: { name: "Indonesia", lat: -0.79, lon: 113.92 },
  PH: { name: "Philippines", lat: 12.88, lon: 121.77 },
  VN: { name: "Vietnam", lat: 14.06, lon: 108.28 },
  AU: { name: "Australia", lat: -25.27, lon: 133.78 },
  NZ: { name: "New Zealand", lat: -40.9, lon: 174.89 }
};

// Higher-detail stylized continents [lon, lat] for crisp night-Earth rendering
const LANDMASSES = [
  // North America
  [[-166,65],[-156,71],[-136,69],[-110,69],[-94,63],[-82,63],[-77,53],[-64,60],[-55,52],[-60,46],[-67,44],[-70,41],[-75,35],[-80,25],[-82,28],[-89,29],[-97,26],[-96,19],[-88,21],[-83,10],[-78,8],[-85,11],[-93,15],[-105,20],[-110,24],[-117,32],[-122,37],[-124,43],[-125,49],[-135,58],[-148,60],[-161,59]],
  // Greenland
  [[-45,60],[-32,68],[-18,76],[-25,82],[-52,82],[-62,76],[-54,67]],
  // South America
  [[-78,9],[-70,12],[-61,10],[-51,2],[-43,-2],[-35,-6],[-38,-14],[-41,-22],[-48,-27],[-54,-34],[-62,-39],[-66,-48],[-68,-55],[-74,-50],[-73,-38],[-70,-18],[-77,-11],[-81,-4],[-79,3]],
  // Europe
  [[-9,37],[-9,43],[-2,43],[0,49],[5,53],[9,54],[12,56],[16,58],[20,60],[28,60],[30,68],[20,70],[10,64],[5,60],[8,57],[14,54],[22,55],[32,52],[40,47],[38,44],[29,41],[24,38],[19,40],[16,44],[12,44],[16,38],[12,42],[6,43],[2,41],[-4,36]],
  // UK & Ireland
  [[-6,50],[-1,51],[1,53],[-2,56],[-5,58],[-6,54]],
  [[-10,51],[-6,52],[-6,55],[-10,54]],
  // Africa
  [[-17,15],[-13,27],[-6,35],[3,37],[11,37],[12,33],[20,32],[32,31],[35,24],[41,15],[43,11],[51,12],[49,4],[41,-3],[40,-12],[35,-24],[28,-33],[19,-35],[15,-27],[12,-17],[9,-3],[8,4],[2,6],[-8,5],[-14,10]],
  // Madagascar
  [[44,-25],[47,-25],[50,-14],[47,-13],[44,-20]],
  // Asia & Middle East
  [[27,41],[36,37],[35,31],[43,13],[53,16],[59,22],[52,25],[48,30],[57,26],[66,25],[72,22],[77,8],[81,13],[88,22],[92,20],[98,16],[101,6],[104,1],[103,8],[109,12],[107,21],[114,22],[121,25],[122,31],[120,37],[124,40],[129,35],[130,42],[138,46],[142,54],[152,60],[164,61],[174,66],[160,70],[135,73],[105,76],[82,73],[64,69],[52,66],[42,60],[40,47]],
  // Japan
  [[130,31],[136,34],[141,38],[145,44],[141,43],[137,37],[131,34]],
  // Indonesia & Philippines
  [[96,5],[105,-6],[115,-8],[124,-8],[118,-1],[106,-1]],
  [[120,18],[125,12],[126,6],[122,7],[120,13]],
  // Australia & New Zealand
  [[114,-22],[122,-17],[131,-12],[137,-15],[142,-11],[147,-19],[153,-27],[150,-37],[141,-38],[135,-34],[126,-32],[115,-34],[113,-27]],
  [[167,-46],[174,-41],[178,-37],[173,-35],[170,-42]]
];

// Subtle city-light hubs [lon, lat] for realistic night-Earth look
const CITY_LIGHTS = [
  [-79.4,43.7],[-74,40.7],[-87.6,41.8],[-122.4,37.8],[-118.2,34.1],[-95.4,29.8],[-123.1,49.3],[-73.6,45.5],
  [-99.1,19.4],[-46.6,-23.5],[-43.2,-22.9],[-58.4,-34.6],[-74.1,4.7],[-70.6,-33.4],
  [-0.1,51.5],[2.3,48.9],[13.4,52.5],[4.9,52.4],[8.5,47.4],[12.5,41.9],[-3.7,40.4],[18.1,59.3],[21.0,52.2],[28.9,41.0],
  [31.2,30.0],[3.4,6.5],[28.0,-26.2],[55.3,25.2],[46.7,24.7],
  [72.8,19.1],[77.2,28.6],[88.4,22.6],[116.4,39.9],[121.5,31.2],[114.2,22.3],[139.7,35.7],[127.0,37.6],[121.5,25.0],
  [100.5,13.7],[103.8,1.3],[106.8,-6.2],[121.0,14.6],[151.2,-33.9],[145.0,-37.8],[174.8,-36.8]
];

const canvas = document.getElementById("globe-canvas");
const ctx = canvas.getContext("2d");
const feedStatus = document.getElementById("feed-status");
const selectedRegion = document.getElementById("selected-region");
const countryList = document.getElementById("country-list");
const cveList = document.getElementById("cve-list");
const toggleSpinBtn = document.getElementById("toggle-spin");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let rotLon = -65;
let rotLat = 26;
let zoom = 1;
let targetZoom = 1;
let velLon = 0;
let velLat = 0;
let targetLon = null;
let targetLat = null;
let autoSpin = !reduceMotion;
let dragging = false;
let movedDuringDrag = false;
let lastX = 0;
let lastY = 0;
const activePointers = new Map();
let lastPinchDist = null;
let activeMarkers = [];
let selectedCode = null;
let pulsePhase = 0;
let arcProgress = 0;

const layers = { incidents: true, arcs: true, cities: true };

// Deterministic deep-space starfield
const STARS = Array.from({ length: 150 }, (_, i) => ({
  x: ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1,
  y: ((Math.sin(i * 78.233) * 19341.123) % 1 + 1) % 1,
  r: (i % 5 === 0) ? 1.5 : 0.9,
  a: 0.25 + ((i * 17) % 60) / 100
}));

if (!autoSpin) {
  toggleSpinBtn.setAttribute("aria-pressed", "false");
  toggleSpinBtn.textContent = "Resume spin";
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(320, Math.round(rect.width * dpr));
  canvas.height = Math.max(320, Math.round(rect.height * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function degToRad(d) { return (d * Math.PI) / 180; }

function project(lon, lat, cx, cy, r) {
  const phi = degToRad(lat);
  const lam = degToRad(lon - rotLon);
  const phi0 = degToRad(rotLat);

  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);
  const cosPhi0 = Math.cos(phi0);
  const sinPhi0 = Math.sin(phi0);
  const cosLam = Math.cos(lam);

  const z = sinPhi0 * sinPhi + cosPhi0 * cosPhi * cosLam;
  const x = cx + r * cosPhi * Math.sin(lam);
  const y = cy - r * (cosPhi0 * sinPhi - sinPhi0 * cosPhi * cosLam);
  return { x, y, visible: z > 0, depth: z };
}

function drawGlobe() {
  const w = canvas.getBoundingClientRect().width || 900;
  const h = canvas.getBoundingClientRect().height || 640;
  const cx = w / 2;
  const cy = h * 0.54;
  const r = Math.min(w * 0.42, h * 0.38) * zoom;

  ctx.clearRect(0, 0, w, h);

  // Starfield
  for (const s of STARS) {
    ctx.fillStyle = `rgba(226, 232, 240, ${s.a})`;
    ctx.beginPath();
    ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Vantage-style luminous blue atmospheric halo
  const halo = ctx.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 1.22);
  halo.addColorStop(0, "rgba(147, 197, 253, 0.34)");
  halo.addColorStop(0.45, "rgba(96, 165, 250, 0.14)");
  halo.addColorStop(1, "rgba(5, 8, 16, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.22, 0, Math.PI * 2);
  ctx.fill();

  // Deep-ocean Earth sphere
  const ocean = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r);
  ocean.addColorStop(0, "#173252");
  ocean.addColorStop(0.65, "#0c1c33");
  ocean.addColorStop(1, "#060e1c");
  ctx.fillStyle = ocean;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Clip sphere contents
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  // Subtle lat/lon graticule
  ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
  ctx.lineWidth = 1;
  for (let lat = -60; lat <= 60; lat += 30) {
    ctx.beginPath();
    let started = false;
    for (let lon = -180; lon <= 180; lon += 6) {
      const p = project(lon, lat, cx, cy, r);
      if (p.visible) {
        if (!started) { ctx.moveTo(p.x, p.y); started = true; }
        else ctx.lineTo(p.x, p.y);
      } else started = false;
    }
    ctx.stroke();
  }
  for (let lon = -180; lon < 180; lon += 30) {
    ctx.beginPath();
    let started = false;
    for (let lat = -84; lat <= 84; lat += 6) {
      const p = project(lon, lat, cx, cy, r);
      if (p.visible) {
        if (!started) { ctx.moveTo(p.x, p.y); started = true; }
        else ctx.lineTo(p.x, p.y);
      } else started = false;
    }
    ctx.stroke();
  }

  // Night-Earth continents
  ctx.fillStyle = "#294866";
  ctx.strokeStyle = "rgba(147, 197, 253, 0.32)";
  ctx.lineWidth = 1;
  for (const poly of LANDMASSES) {
    const pts = poly.map(([lon, lat]) => project(lon, lat, cx, cy, r));
    if (!pts.some(p => p.visible)) continue;
    ctx.beginPath();
    let open = false;
    for (const p of pts) {
      if (p.depth > -0.18) {
        if (!open) { ctx.moveTo(p.x, p.y); open = true; }
        else ctx.lineTo(p.x, p.y);
      }
    }
    if (open) {
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // City-light pinpoints (toggleable layer)
  if (layers.cities) {
    for (const [lon, lat] of CITY_LIGHTS) {
      const p = project(lon, lat, cx, cy, r);
      if (!p.visible) continue;
      ctx.fillStyle = "rgba(253, 224, 71, 0.45)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Animated amber telemetry arcs between active hotspots
  if (layers.arcs && activeMarkers.length > 1) {
    const hub = activeMarkers[0];
    const pHub = project(hub.lon, hub.lat, cx, cy, r);
    for (let i = 1; i < Math.min(activeMarkers.length, 10); i++) {
      const m = activeMarkers[i];
      const p = project(m.lon, m.lat, cx, cy, r);
      if (!p.visible && !pHub.visible) continue;
      const mx = (p.x + pHub.x) / 2;
      const my = (p.y + pHub.y) / 2 - Math.min(70, Math.hypot(p.x - pHub.x, p.y - pHub.y) * 0.25);

      ctx.strokeStyle = "rgba(250, 204, 21, 0.28)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.quadraticCurveTo(mx, my, pHub.x, pHub.y);
      ctx.stroke();

      // Traveling signal spark along the arc
      if (!reduceMotion) {
        const t = (arcProgress + i * 0.13) % 1;
        const inv = 1 - t;
        const sx = inv * inv * p.x + 2 * inv * t * mx + t * t * pHub.x;
        const sy = inv * inv * p.y + 2 * inv * t * my + t * t * pHub.y;
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(sx, sy, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Inner atmospheric rim glow
  const rim = ctx.createRadialGradient(cx, cy, r * 0.84, cx, cy, r);
  rim.addColorStop(0, "rgba(147, 197, 253, 0)");
  rim.addColorStop(1, "rgba(147, 197, 253, 0.35)");
  ctx.fillStyle = rim;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  ctx.restore();

  // Crisp bright horizon edge
  ctx.strokeStyle = "rgba(191, 219, 254, 0.45)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  // Pulsing live incident markers
  const pulse = reduceMotion ? 0.5 : (Math.sin(pulsePhase) + 1) / 2;
  if (layers.incidents) {
    const placedLabels = [];
    for (const m of activeMarkers) {
      const p = project(m.lon, m.lat, cx, cy, r);
      m.screenX = p.x;
      m.screenY = p.y;
      m.visible = p.visible;
      if (!p.visible) continue;

      const baseR = Math.min(11, 4.5 + Math.sqrt(m.count) * 1.4);
      const isSel = m.code === selectedCode;

      ctx.beginPath();
      ctx.arc(p.x, p.y, baseR + 4 + pulse * 8, 0, Math.PI * 2);
      ctx.strokeStyle = isSel ? "rgba(250, 204, 21, 0.6)" : "rgba(248, 113, 113, 0.55)";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(p.x, p.y, baseR, 0, Math.PI * 2);
      ctx.fillStyle = isSel ? "#facc15" : "#ef4444";
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      const lx = p.x + baseR + 7;
      const ly = p.y + 4;
      const overlaps = placedLabels.some(([ox, oy]) => Math.abs(ox - lx) < 58 && Math.abs(oy - ly) < 18);
      if (isSel || (m.count >= 4 && !overlaps)) {
        placedLabels.push([lx, ly]);
        ctx.font = "700 12px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillStyle = "#ffffff";
        ctx.fillText(`${m.code} · ${m.count}`, lx, ly);
      }
    }
  }
}

function setZoom(next) {
  targetZoom = Math.max(0.7, Math.min(2.8, next));
}

function animate() {
  zoom += (targetZoom - zoom) * 0.16;
  if (!dragging) {
    if (targetLon !== null && targetLat !== null) {
      let dLon = targetLon - rotLon;
      if (dLon > 180) dLon -= 360;
      if (dLon < -180) dLon += 360;
      rotLon += dLon * 0.1;
      rotLat += (targetLat - rotLat) * 0.1;
      if (Math.abs(dLon) < 0.35 && Math.abs(targetLat - rotLat) < 0.35) {
        rotLon = targetLon;
        rotLat = targetLat;
        targetLon = null;
        targetLat = null;
      }
    } else if (Math.abs(velLon) > 0.02 || Math.abs(velLat) > 0.02) {
      rotLon = ((rotLon + velLon + 180) % 360) - 180;
      rotLat = Math.max(-70, Math.min(70, rotLat + velLat));
      velLon *= 0.92;
      velLat *= 0.92;
    } else if (autoSpin) {
      rotLon = ((rotLon + 0.14 + 180) % 360) - 180;
    }
  }
  pulsePhase += 0.06;
  arcProgress = (arcProgress + 0.008) % 1;
  drawGlobe();
  requestAnimationFrame(animate);
}

function selectCountry(marker, scrollUp = false) {
  selectedCode = marker.code;
  targetLon = marker.lon;
  targetLat = Math.max(-55, Math.min(55, marker.lat));
  velLon = 0;
  velLat = 0;
  autoSpin = false;
  toggleSpinBtn.setAttribute("aria-pressed", "false");
  toggleSpinBtn.textContent = "Resume spin";
  const sectors = marker.sectors.length ? marker.sectors.join(", ") : "Multiple sectors";
  selectedRegion.textContent = `${marker.name} (${marker.code}): ${marker.count} recent reported incident${marker.count === 1 ? "" : "s"} — ${sectors}`;
  document.querySelectorAll(".country-btn").forEach(btn => {
    btn.setAttribute("aria-pressed", String(btn.dataset.code === marker.code));
  });
  if (scrollUp) window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
}

// Mouse & finger touch drag + two-finger pinch zoom
canvas.addEventListener("pointerdown", e => {
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  canvas.setPointerCapture(e.pointerId);
  if (activePointers.size === 2) {
    dragging = false;
    const pts = [...activePointers.values()];
    lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    return;
  }
  dragging = true;
  movedDuringDrag = false;
  targetLon = null;
  targetLat = null;
  velLon = 0;
  velLat = 0;
  lastX = e.clientX;
  lastY = e.clientY;
});

canvas.addEventListener("pointermove", e => {
  if (activePointers.has(e.pointerId)) {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }
  if (activePointers.size === 2) {
    const pts = [...activePointers.values()];
    const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    if (lastPinchDist && dist > 0) setZoom(targetZoom * (dist / lastPinchDist));
    lastPinchDist = dist;
    return;
  }
  if (!dragging) return;
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  if (Math.hypot(dx, dy) > 2) movedDuringDrag = true;
  lastX = e.clientX;
  lastY = e.clientY;
  const sensitivity = 0.35 / Math.max(0.8, zoom);
  velLon = -dx * sensitivity;
  velLat = dy * sensitivity;
  rotLon = ((rotLon + velLon + 180) % 360) - 180;
  rotLat = Math.max(-70, Math.min(70, rotLat + velLat));
});

canvas.addEventListener("pointerup", e => {
  activePointers.delete(e.pointerId);
  if (activePointers.size < 2) lastPinchDist = null;
  if (!dragging) return;
  dragging = false;
  if (!movedDuringDrag && layers.incidents) {
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    for (const m of activeMarkers) {
      if (!m.visible) continue;
      if (Math.hypot(sx - m.screenX, sy - m.screenY) <= 22) {
        selectCountry(m);
        break;
      }
    }
  }
});
canvas.addEventListener("pointercancel", e => {
  activePointers.delete(e.pointerId);
  if (activePointers.size < 2) lastPinchDist = null;
  dragging = false;
});

canvas.addEventListener("wheel", e => {
  e.preventDefault();
  const factor = e.deltaY < 0 ? 1.12 : 0.89;
  setZoom(targetZoom * factor);
}, { passive: false });

canvas.addEventListener("keydown", e => {
  const step = 12;
  if (e.key === "ArrowLeft") { rotLon -= step; e.preventDefault(); }
  else if (e.key === "ArrowRight") { rotLon += step; e.preventDefault(); }
  else if (e.key === "ArrowUp") { rotLat = Math.min(70, rotLat + step); e.preventDefault(); }
  else if (e.key === "ArrowDown") { rotLat = Math.max(-70, rotLat - step); e.preventDefault(); }
  else if (e.key === "+" || e.key === "=") { setZoom(targetZoom * 1.2); e.preventDefault(); }
  else if (e.key === "-" || e.key === "_") { setZoom(targetZoom * 0.84); e.preventDefault(); }
});

document.getElementById("zoom-in").addEventListener("click", () => setZoom(targetZoom * 1.25));
document.getElementById("zoom-out").addEventListener("click", () => setZoom(targetZoom * 0.8));

function wireToggle(id, key) {
  const btn = document.getElementById(id);
  btn.addEventListener("click", () => {
    layers[key] = !layers[key];
    btn.setAttribute("aria-pressed", String(layers[key]));
    btn.textContent = layers[key] ? "Hide" : "Show";
  });
}
wireToggle("toggle-incidents", "incidents");
wireToggle("toggle-arcs", "arcs");
wireToggle("toggle-cities", "cities");

toggleSpinBtn.addEventListener("click", () => {
  autoSpin = !autoSpin;
  toggleSpinBtn.setAttribute("aria-pressed", String(autoSpin));
  toggleSpinBtn.textContent = autoSpin ? "Pause spin" : "Resume spin";
});

document.getElementById("reset-view").addEventListener("click", () => {
  selectedCode = null;
  targetLon = -65;
  targetLat = 26;
  targetZoom = 1;
  selectedRegion.textContent = "Drag with mouse or finger to rotate Earth · Scroll or pinch to zoom";
  document.querySelectorAll(".country-btn").forEach(btn => btn.setAttribute("aria-pressed", "false"));
});

async function loadThreats() {
  feedStatus.classList.remove("is-offline");
  feedStatus.innerHTML = '<span class="pulse-red" aria-hidden="true"></span> Loading live feeds…';

  if (!["https:", "http:"].includes(location.protocol)) {
    feedStatus.classList.add("is-offline");
    feedStatus.innerHTML = '<span class="pulse-red" aria-hidden="true"></span> Run via server (npm start or Render) for live feeds';
    countryList.innerHTML = '<li class="muted-item">Open the live Render URL or run <code>npm start</code> to load real public threat feeds.</li>';
    cveList.innerHTML = '<li class="muted-item">Live CISA KEV entries load when served over HTTP/HTTPS.</li>';
    return;
  }

  try {
    const res = await fetch("/api/threats", { signal: AbortSignal.timeout(12000) });
    if (!res.ok) throw new Error("Feed unavailable");
    const data = await res.json();

    const timeLabel = data.fetchedAt ? new Date(data.fetchedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
    feedStatus.innerHTML = `<span class="pulse-red" aria-hidden="true"></span> LIVE · ${data.sources.join(" · ")} (${timeLabel})`;

    document.getElementById("stat-infocon").textContent = (data.infocon || "unknown").toUpperCase();
    document.getElementById("stat-reports").textContent =
      typeof data.topScannerReports === "number" ? data.topScannerReports.toLocaleString() : "—";
    document.getElementById("stat-cisa").textContent =
      typeof data.cisaTotal === "number" ? data.cisaTotal.toLocaleString() : "—";
    document.getElementById("stat-incidents").textContent =
      typeof data.recentIncidentTotal === "number" ? data.recentIncidentTotal.toLocaleString() : "—";

    activeMarkers = [];
    countryList.replaceChildren();
    for (const c of (data.countries || [])) {
      const coords = COUNTRY_COORDS[c.code];
      if (!coords) continue;
      const marker = {
        code: c.code,
        name: coords.name,
        lat: coords.lat,
        lon: coords.lon,
        count: c.count,
        sectors: c.sectors || [],
        latestDate: c.latestDate || ""
      };
      activeMarkers.push(marker);

      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "country-btn";
      btn.dataset.code = marker.code;
      btn.setAttribute("aria-pressed", "false");

      const left = document.createElement("span");
      const title = document.createElement("strong");
      title.textContent = `${marker.name} (${marker.code})`;
      const meta = document.createElement("span");
      meta.className = "country-meta";
      meta.textContent = marker.sectors.join(" · ") || "Reported activity";
      left.append(title, meta);

      const pill = document.createElement("span");
      pill.className = "count-pill";
      pill.textContent = `${marker.count}`;

      btn.append(left, pill);
      btn.addEventListener("click", () => selectCountry(marker, true));
      li.append(btn);
      countryList.append(li);
    }

    if (!activeMarkers.length) {
      countryList.innerHTML = '<li class="muted-item">No mappable country counts returned right now.</li>';
    }

    cveList.replaceChildren();
    for (const cve of (data.recentCves || [])) {
      const li = document.createElement("li");
      li.className = "cve-item";
      const strong = document.createElement("strong");
      strong.textContent = `${cve.cveID} — ${cve.vendor} ${cve.product}`;
      const span = document.createElement("span");
      span.textContent = `Added ${cve.dateAdded}${cve.ransomware === "Known" ? " · Known ransomware use" : ""}`;
      li.append(strong, span);
      cveList.append(li);
    }
    if (!cveList.children.length) {
      cveList.innerHTML = '<li class="muted-item">CISA feed temporarily unavailable.</li>';
    }
  } catch (error) {
    feedStatus.classList.add("is-offline");
    feedStatus.innerHTML = '<span class="pulse-red" aria-hidden="true"></span> Live feeds unreachable — try Refresh';
    countryList.innerHTML = '<li class="muted-item">Could not reach live public feeds right now.</li>';
    cveList.innerHTML = '<li class="muted-item">Could not load CISA KEV entries right now.</li>';
  }
}

document.getElementById("refresh-feeds").addEventListener("click", loadThreats);

loadThreats();
requestAnimationFrame(animate);
