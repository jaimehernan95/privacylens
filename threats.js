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

const LANDMASSES = [
  [[-166,65],[-156,71],[-136,69],[-110,69],[-94,63],[-82,63],[-77,53],[-64,60],[-55,52],[-60,46],[-67,44],[-70,41],[-75,35],[-80,25],[-82,28],[-89,29],[-97,26],[-96,19],[-88,21],[-83,10],[-78,8],[-85,11],[-93,15],[-105,20],[-110,24],[-117,32],[-122,37],[-124,43],[-125,49],[-135,58],[-148,60],[-161,59]],
  [[-45,60],[-32,68],[-18,76],[-25,82],[-52,82],[-62,76],[-54,67]],
  [[-78,9],[-70,12],[-61,10],[-51,2],[-43,-2],[-35,-6],[-38,-14],[-41,-22],[-48,-27],[-54,-34],[-62,-39],[-66,-48],[-68,-55],[-74,-50],[-73,-38],[-70,-18],[-77,-11],[-81,-4],[-79,3]],
  [[-9,37],[-9,43],[-2,43],[0,49],[5,53],[9,54],[12,56],[16,58],[20,60],[28,60],[30,68],[20,70],[10,64],[5,60],[8,57],[14,54],[22,55],[32,52],[40,47],[38,44],[29,41],[24,38],[19,40],[16,44],[12,44],[16,38],[12,42],[6,43],[2,41],[-4,36]],
  [[-17,15],[-13,27],[-6,35],[3,37],[11,37],[12,33],[20,32],[32,31],[35,24],[41,15],[43,11],[51,12],[49,4],[41,-3],[40,-12],[35,-24],[28,-33],[19,-35],[15,-27],[12,-17],[9,-3],[8,4],[2,6],[-8,5],[-14,10]],
  [[27,41],[36,37],[35,31],[43,13],[53,16],[59,22],[52,25],[48,30],[57,26],[66,25],[72,22],[77,8],[81,13],[88,22],[92,20],[98,16],[101,6],[104,1],[103,8],[109,12],[107,21],[114,22],[121,25],[122,31],[120,37],[124,40],[129,35],[130,42],[138,46],[142,54],[152,60],[164,61],[174,66],[160,70],[135,73],[105,76],[82,73],[64,69],[52,66],[42,60],[40,47]],
  [[114,-22],[122,-17],[131,-12],[137,-15],[142,-11],[147,-19],[153,-27],[150,-37],[141,-38],[135,-34],[126,-32],[115,-34],[113,-27]]
];

// Orbital security-telemetry ring nodes (visual representation of global encrypted relay traffic)
const ORBIT_NODES = Array.from({ length: 42 }, (_, i) => ({
  inclination: ((i * 37) % 130) - 65,
  phase: (i / 42) * Math.PI * 2,
  speed: 0.002 + (i % 5) * 0.0005,
  altitude: 1.07 + (i % 4) * 0.03
}));

const glCanvas = document.getElementById("earth-gl");
const canvas = document.getElementById("globe-canvas");
const ctx = canvas.getContext("2d");
const feedStatus = document.getElementById("feed-status");
const selectedRegion = document.getElementById("selected-region");
const countryList = document.getElementById("country-list");
const countryListAll = document.getElementById("country-list-all");
const showAllCountriesBtn = document.getElementById("show-all-countries");
const canadaCount = document.getElementById("canada-count");
const canadaMeta = document.getElementById("canada-meta");
const canadaJump = document.getElementById("canada-jump");
const cveList = document.getElementById("cve-list");
const toggleSpinBtn = document.getElementById("toggle-spin");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const TORONTO = { name: "Toronto, Canada", lat: 43.65, lon: -79.38 };
let rotLon = TORONTO.lon;
let rotLat = 34;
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
let orbitTick = 0;

const layers = { incidents: true, arcs: true, orbits: true };

const STARS = Array.from({ length: 180 }, (_, i) => ({
  x: ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1,
  y: ((Math.sin(i * 78.233) * 19341.123) % 1 + 1) % 1,
  r: (i % 6 === 0) ? 1.5 : 0.85,
  a: 0.22 + ((i * 19) % 65) / 100
}));

if (!autoSpin) {
  toggleSpinBtn.setAttribute("aria-pressed", "false");
  toggleSpinBtn.textContent = "Resume spin";
}

// --- Zero-dependency WebGL photorealistic NASA Earth renderer ---
let glState = null;

function initWebGLEarth() {
  const gl = glCanvas.getContext("webgl", { alpha: true, antialias: true });
  if (!gl) return null;

  const vsSrc = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const fsSrc = `
    precision highp float;
    varying vec2 vUv;
    uniform vec2 uRes;
    uniform vec2 uCenter;
    uniform float uRadius;
    uniform float uRotLon;
    uniform float uRotLat;
    uniform sampler2D uDayTex;
    uniform sampler2D uNightTex;
    uniform float uHasTex;

    const float PI = 3.14159265359;

    void main() {
      vec2 px = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
      vec2 p = (px - uCenter) / uRadius;
      float d2 = dot(p, p);

      // Outer luminous Vantage-style blue atmospheric halo
      if (d2 > 1.0) {
        float dist = sqrt(d2) - 1.0;
        float glow = exp(-dist * 7.8) * 0.52;
        vec3 haloCol = vec3(0.42, 0.64, 0.96);
        gl_FragColor = vec4(haloCol * glow, glow);
        return;
      }

      float z = sqrt(max(0.0, 1.0 - d2));
      // Inverse orthographic projection matching exact 2D marker projection
      float phi0 = radians(uRotLat);
      float sinP0 = sin(phi0);
      float cosP0 = cos(phi0);

      float x = p.x;
      float y = -p.y;
      float sinPhi = clamp(y * cosP0 + z * sinP0, -1.0, 1.0);
      float phi = asin(sinPhi);
      float lam = atan(x, z * cosP0 - y * sinP0);
      float lonDeg = mod(degrees(lam) + uRotLon + 540.0, 360.0) - 180.0;
      float latDeg = degrees(phi);

      vec2 texUv = vec2((lonDeg + 180.0) / 360.0, (90.0 - latDeg) / 180.0);

      vec3 col = vec3(0.05, 0.11, 0.21);
      if (uHasTex > 0.5) {
        vec3 dayCol = texture2D(uDayTex, texUv).rgb;
        vec3 nightCol = texture2D(uNightTex, texUv).rgb;

        // Moody twilight blue-slate continents + deep ocean contrast like Vantage
        float luma = dot(dayCol, vec3(0.299, 0.587, 0.114));
        float landMask = smoothstep(0.08, 0.36, luma);
        vec3 oceanCol = vec3(0.03, 0.08, 0.16);
        vec3 landCol = mix(vec3(0.18, 0.32, 0.44), dayCol * vec3(0.75, 0.92, 1.08), 0.55);
        vec3 twilight = mix(oceanCol, landCol, landMask);

        // Directional soft light from top-left + warm golden city lights
        vec3 normal = normalize(vec3(x, y, z));
        float light = 0.55 + 0.6 * max(0.0, dot(normal, normalize(vec3(-0.35, 0.35, 0.85))));
        col = twilight * light;
        col += pow(nightCol, vec3(0.85)) * vec3(1.4, 1.05, 0.45) * 1.15;
      }

      // Fresnel atmospheric rim glow
      float fresnel = pow(1.0 - z, 3.0);
      col += vec3(0.45, 0.69, 1.0) * fresnel * 0.72;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
    return s;
  }

  const vs = compile(gl.VERTEX_SHADER, vsSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);

  function loadTex(unit, src, cb) {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([14, 28, 52, 255]));
    const img = new Image();
    img.onload = () => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      cb();
    };
    img.src = src;
    return tex;
  }

  const state = {
    gl, prog, readyCount: 0,
    uRes: gl.getUniformLocation(prog, "uRes"),
    uCenter: gl.getUniformLocation(prog, "uCenter"),
    uRadius: gl.getUniformLocation(prog, "uRadius"),
    uRotLon: gl.getUniformLocation(prog, "uRotLon"),
    uRotLat: gl.getUniformLocation(prog, "uRotLat"),
    uDayTex: gl.getUniformLocation(prog, "uDayTex"),
    uNightTex: gl.getUniformLocation(prog, "uNightTex"),
    uHasTex: gl.getUniformLocation(prog, "uHasTex"),
    aPos: gl.getAttribLocation(prog, "aPos")
  };

  loadTex(0, "assets/earth-blue-marble.jpg", () => { state.readyCount += 1; });
  loadTex(1, "assets/earth-night.jpg", () => { state.readyCount += 1; });
  return state;
}

glState = initWebGLEarth();

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const pw = Math.max(320, Math.round(rect.width * dpr));
  const ph = Math.max(320, Math.round(rect.height * dpr));
  canvas.width = pw;
  canvas.height = ph;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (glState) {
    glCanvas.width = pw;
    glCanvas.height = ph;
    glState.gl.viewport(0, 0, pw, ph);
  }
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

  // Deep space stars
  for (const s of STARS) {
    const sx = s.x * w;
    const sy = s.y * h;
    if (Math.hypot(sx - cx, sy - cy) < r * 1.03) continue;
    ctx.fillStyle = `rgba(226, 232, 240, ${s.a})`;
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Render photorealistic NASA Earth via WebGL when textures are ready
  if (glState && glState.readyCount >= 2) {
    const { gl, prog } = glState;
    const dpr = glCanvas.width / w;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog);
    gl.enableVertexAttribArray(glState.aPos);
    gl.vertexAttribPointer(glState.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(glState.uRes, glCanvas.width, glCanvas.height);
    gl.uniform2f(glState.uCenter, cx * dpr, cy * dpr);
    gl.uniform1f(glState.uRadius, r * dpr);
    gl.uniform1f(glState.uRotLon, rotLon);
    gl.uniform1f(glState.uRotLat, rotLat);
    gl.uniform1i(glState.uDayTex, 0);
    gl.uniform1i(glState.uNightTex, 1);
    gl.uniform1f(glState.uHasTex, 1.0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  } else {
    // 2D fallback sphere while textures load or if WebGL unavailable
    const halo = ctx.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 1.22);
    halo.addColorStop(0, "rgba(147, 197, 253, 0.34)");
    halo.addColorStop(1, "rgba(5, 8, 16, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.22, 0, Math.PI * 2);
    ctx.fill();

    const ocean = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r);
    ocean.addColorStop(0, "#173252");
    ocean.addColorStop(1, "#060e1c");
    ctx.fillStyle = ocean;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#294866";
    ctx.strokeStyle = "rgba(147, 197, 253, 0.32)";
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
      if (open) { ctx.closePath(); ctx.fill(); ctx.stroke(); }
    }
    ctx.restore();
  }

  // Orbiting blue/violet telemetry nodes (like Vantage orbital rings)
  if (layers.orbits) {
    for (const node of ORBIT_NODES) {
      const angle = node.phase + orbitTick * node.speed;
      const lon = ((angle * 180) / Math.PI) % 360 - 180;
      const lat = Math.sin(angle) * node.inclination;
      const p = project(lon, lat, cx, cy, r * node.altitude);
      if (!p.visible) continue;
      ctx.fillStyle = "rgba(147, 197, 253, 0.78)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Honest SANS ISC global scanner radar pulses (no fabricated country-to-country flight paths)
  if (layers.arcs && activeMarkers.length > 0) {
    for (let i = 0; i < Math.min(activeMarkers.length, 10); i++) {
      const m = activeMarkers[i];
      const p = project(m.lon, m.lat, cx, cy, r);
      if (!p.visible) continue;
      const phase = reduceMotion ? 0.55 : ((arcProgress + i * 0.17) % 1);
      const ringR = 8 + phase * 34;
      const alpha = (1 - phase) * 0.55;
      ctx.strokeStyle = `rgba(250, 204, 21, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, ringR, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Calm green home beacon on Toronto, Canada
  const tor = project(TORONTO.lon, TORONTO.lat, cx, cy, r);
  if (tor.visible) {
    ctx.beginPath();
    ctx.arc(tor.x, tor.y, 11, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(74, 222, 128, 0.24)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(tor.x, tor.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#22c55e";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.font = "700 12px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillStyle = "#bbf7d0";
    ctx.fillText("Toronto, CA", tor.x + 9, tor.y - 6);
  }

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
      ctx.strokeStyle = isSel ? "rgba(250, 204, 21, 0.72)" : "rgba(248, 113, 113, 0.65)";
      ctx.lineWidth = 1.5;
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
      if (isSel || m.code === "CA" || ((m.count >= 2 || activeMarkers.indexOf(m) < 10) && !overlaps)) {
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
      rotLon = ((rotLon + 0.08 + 180) % 360) - 180;
    }
  }
  pulsePhase += 0.06;
  arcProgress = (arcProgress + 0.008) % 1;
  if (!reduceMotion) orbitTick += 1;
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
wireToggle("toggle-cities", "orbits");

toggleSpinBtn.addEventListener("click", () => {
  autoSpin = !autoSpin;
  toggleSpinBtn.setAttribute("aria-pressed", String(autoSpin));
  toggleSpinBtn.textContent = autoSpin ? "Pause spin" : "Resume spin";
});

document.getElementById("reset-view").addEventListener("click", () => {
  selectedCode = null;
  targetLon = TORONTO.lon;
  targetLat = 34;
  targetZoom = 1;
  selectedRegion.textContent = "Centered on Toronto, Canada (green pin) · Red dots = reported country counts (not flight paths)";
  document.querySelectorAll(".country-btn").forEach(btn => btn.setAttribute("aria-pressed", "false"));
});

async function loadThreats() {
  feedStatus.classList.remove("is-offline");
  feedStatus.innerHTML = '<span class="pulse-red" aria-hidden="true"></span> Loading live feeds…';

  // Use same-origin /api/threats on HTTP/HTTPS, or Render's CORS-enabled live API when previewing locally
  const endpoint = ["https:", "http:"].includes(location.protocol)
    ? "/api/threats"
    : "https://privacylens-8vbz.onrender.com/api/threats";

  try {
    const res = await fetch(endpoint, { signal: AbortSignal.timeout(15000) });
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
    countryListAll.replaceChildren();
    countryListAll.hidden = true;
    showAllCountriesBtn.hidden = true;
    showAllCountriesBtn.textContent = "Show all countries";
    for (const c of (data.countries || [])) {
      const coords = COUNTRY_COORDS[c.code];
      if (!coords) continue;
      activeMarkers.push({
        code: c.code,
        name: coords.name,
        lat: coords.lat,
        lon: coords.lon,
        count: c.count,
        sectors: c.sectors || [],
        latestDate: c.latestDate || ""
      });
    }

    const featured = [];
    for (const marker of activeMarkers) {
      if (featured.length < 10 || marker.code === "CA") featured.push(marker);
    }
    for (const marker of featured) countryList.append(countryItem(marker));
    for (const marker of activeMarkers) {
      if (!featured.includes(marker)) countryListAll.append(countryItem(marker));
    }
    if (countryListAll.children.length) showAllCountriesBtn.hidden = false;

    if (!activeMarkers.length) {
      countryList.innerHTML = '<li class="muted-item">No mappable country counts returned right now.</li>';
    }
    renderCanadaPanel(activeMarkers.find(marker => marker.code === "CA") || null);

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
    feedStatus.innerHTML = '<span class="pulse-red" aria-hidden="true"></span> Live feeds loading/offline — open https://privacylens-8vbz.onrender.com/threats.html';
    countryList.innerHTML = '<li class="muted-item">Could not reach live public feeds right now. Click Refresh or open the live Render URL.</li>';
    countryListAll.replaceChildren();
    countryListAll.hidden = true;
    showAllCountriesBtn.hidden = true;
    canadaCount.textContent = "—";
    canadaMeta.textContent = "Canada counts are unavailable until the live feed returns.";
    canadaJump.hidden = true;
    cveList.innerHTML = '<li class="muted-item">Could not load CISA KEV entries right now.</li>';
  }
}

function countryItem(marker) {
  const li = document.createElement("li");
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "country-btn";
  btn.dataset.code = marker.code;
  btn.setAttribute("aria-pressed", String(selectedCode === marker.code));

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
  return li;
}

function renderCanadaPanel(marker) {
  if (!marker) {
    canadaCount.textContent = "0";
    canadaMeta.textContent = "No Canada reports in this latest public batch.";
    canadaJump.hidden = true;
    return;
  }
  canadaCount.textContent = `${marker.count} recent report${marker.count === 1 ? "" : "s"}`;
  const sectors = marker.sectors.length ? marker.sectors.join(" · ") : "Reported activity";
  canadaMeta.textContent = marker.latestDate ? `${sectors} · latest ${marker.latestDate}` : sectors;
  canadaJump.hidden = false;
}

showAllCountriesBtn.addEventListener("click", () => {
  const open = countryListAll.hidden;
  countryListAll.hidden = !open;
  showAllCountriesBtn.textContent = open ? "Hide extra countries" : "Show all countries";
});

canadaJump.addEventListener("click", () => {
  const marker = activeMarkers.find(item => item.code === "CA");
  if (marker) selectCountry(marker, true);
});

document.getElementById("refresh-feeds").addEventListener("click", loadThreats);

loadThreats();
requestAnimationFrame(animate);
