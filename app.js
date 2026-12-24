(function loadGoogleFont() {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  const host = ['fonts', 'googleapis', 'com'].join('.');
  link.href = 'https://' + host + '/css2?family=JetBrains+Mono:wght@400;700;800&display=swap';
  document.head.appendChild(link);
})();

let isWallpaperPaused = false;
let rafId = null;
let clockIntervalId = null;
let activeWorkspace = '1';

// Часы в Waybar
function updateClock() {
  const el = document.getElementById('clock-pill');
  if (el) el.textContent = new Date().toLocaleTimeString('ru-RU');
}

function startClock() {
  if (!clockIntervalId) {
    updateClock();
    clockIntervalId = setInterval(updateClock, 1000);
  }
}

function stopClock() {
  if (clockIntervalId) {
    clearInterval(clockIntervalId);
    clockIntervalId = null;
  }
}
startClock();

// Переключение рабочих столов
function switchWorkspace(wsId) {
  if (wsId !== '1' && wsId !== '2') return;
  activeWorkspace = wsId;
  document.querySelectorAll('.workspace').forEach(w => w.classList.remove('active'));
  document.querySelectorAll('.ws-btn').forEach(b => b.classList.remove('active'));

  const target = document.getElementById('ws-' + wsId);
  const btn = document.querySelector(`.ws-btn[data-ws="${wsId}"]`);
  if (target) target.classList.add('active');
  if (btn) btn.classList.add('active');

  if (wsId === '1' && !isWallpaperPaused && rafId === null) {
    rafId = requestAnimationFrame(renderZenKnot);
  }
}

document.querySelectorAll('.ws-btn').forEach(btn => {
  btn.addEventListener('click', () => switchWorkspace(btn.dataset.ws));
});

document.addEventListener('keydown', (e) => {
  if (e.key === '1' || e.key === '2') switchWorkspace(e.key);
});

function setAccent(hex, glow) {
  document.documentElement.style.setProperty('--accent', hex);
  document.documentElement.style.setProperty('--accent-glow', glow);
  document.documentElement.style.setProperty('--win-border', glow);
}

function applyWallpaper(url) {
  const layer = document.getElementById('wallpaper-layer');
  if (layer) layer.style.backgroundImage = `url('${url}')`;
}

// Безопасное копирование для браузера и Wallpaper Engine
function copyTextSafe(text, buttonEl) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
  const old = buttonEl.textContent;
  buttonEl.textContent = 'COPIED!';
  setTimeout(() => { buttonEl.textContent = old; }, 1200);
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch (_) {}
  document.body.removeChild(ta);
}

let currentGhHandle = 'https://github.com';
let currentTgHandle = 'magistraaaaal.t.me';

document.getElementById('gh-copy').addEventListener('click', function () {
  copyTextSafe(currentGhHandle, this);
});

document.getElementById('tg-copy').addEventListener('click', function () {
  copyTextSafe(currentTgHandle, this);
});

// Оптимизированный 3D ASCII-рендер Узла Трилистника (Trefoil Torus Knot, Zero-GC)
const WIDTH = 66;
const HEIGHT = 26;
const TOTAL_CELLS = WIDTH * HEIGHT;
const zBuffer = new Float32Array(TOTAL_CELLS);
const charBuffer = new Uint8Array(TOTAL_CELLS);
const CHARS = ' .,-~:;=!*#$@';
const CHARS_MAX = CHARS.length - 1;
const canvasEl = document.getElementById('ascii-canvas');

let angleA = 0.25;
let angleB = 0;
let isFlow = false;
let weSpeedMultiplier = 1.0;

let calmLine = 'LO-FI ARCH RICE // BREATHE & CODE';
let flowLine = 'FLOW STATE // DEEP FOCUS ENGAGED';

document.getElementById('zen-stage').addEventListener('click', () => {
  isFlow = !isFlow;
  const stage = document.getElementById('zen-stage');
  const quote = document.getElementById('zen-quote');
  const modePill = document.getElementById('mode-pill');
  stage.classList.toggle('flow', isFlow);
  quote.textContent = isFlow ? flowLine : calmLine;
  if (modePill) {
    modePill.textContent = isFlow ? 'FLOW' : 'CHILL';
    modePill.style.color = isFlow ? '#f5c2e7' : '';
  }
});

function renderZenKnot() {
  if (isWallpaperPaused || activeWorkspace !== '1') {
    rafId = null;
    return;
  }

  zBuffer.fill(0);
  charBuffer.fill(0);

  const cosA = Math.cos(angleA);
  const sinA = Math.sin(angleA);
  const cosB = Math.cos(angleB);
  const sinB = Math.sin(angleB);

  const halfW = WIDTH * 0.5;
  const halfH = HEIGHT * 0.5;
  const tubeRadius = 0.26;
  const scale = 0.54;

  // Параметрический узел трилистника (2, 3)
  for (let t = 0; t < 6.2832; t += 0.022) {
    const sinT = Math.sin(t);
    const cosT = Math.cos(t);
    const sin2T = Math.sin(2.0 * t);
    const cos2T = Math.cos(2.0 * t);
    const sin3T = Math.sin(3.0 * t);
    const cos3T = Math.cos(3.0 * t);

    // Центр кривой
    const cx = (sinT + 2.0 * sin2T) * scale;
    const cy = (cosT - 2.0 * cos2T) * scale;
    const cz = (-sin3T) * scale;

    // Касательный вектор (Tangent)
    let tx = cosT + 4.0 * cos2T;
    let ty = -sinT + 4.0 * sin2T;
    let tz = -3.0 * cos3T;
    const tLen = Math.hypot(tx, ty, tz) || 1.0;
    tx /= tLen; ty /= tLen; tz /= tLen;

    // Нормаль и бинормаль для построения сечения трубки
    let nx = -ty;
    let ny = tx;
    let nz = 0.0;
    const nLen = Math.hypot(nx, ny, nz) || 1.0;
    nx /= nLen; ny /= nLen; nz /= nLen;

    const bx = ty * nz - tz * ny;
    const by = tz * nx - tx * nz;
    const bz = tx * ny - ty * nx;

    for (let phi = 0; phi < 6.2832; phi += 0.28) {
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);

      // Локальная нормаль поверхности трубки
      const snx = nx * cosP + bx * sinP;
      const sny = ny * cosP + by * sinP;
      const snz = nz * cosP + bz * sinP;

      const x = cx + tubeRadius * snx;
      const y = cy + tubeRadius * sny;
      const z = cz + tubeRadius * snz;

      // Поворот по X и Y
      const y1 = y * cosA - z * sinA;
      const z1 = y * sinA + z * cosA;
      const x2 = x * cosB + z1 * sinB;
      const z2 = -x * sinB + z1 * cosB + 4.5;

      if (z2 <= 0.1) continue;
      const ooz = 1 / z2;
      const xp = (halfW + 52.0 * ooz * x2) | 0;
      const yp = (halfH - 26.0 * ooz * y1) | 0;

      if (xp >= 0 && xp < WIDTH && yp >= 0 && yp < HEIGHT) {
        const idx = xp + yp * WIDTH;
        if (ooz > zBuffer[idx]) {
          zBuffer[idx] = ooz;

          // Поворот нормали для мягкого объемного света
          const sny1 = sny * cosA - snz * sinA;
          const snz1 = sny * sinA + snz * cosA;
          const snx2 = snx * cosB + snz1 * sinB;
          const snz2 = -snx * sinB + snz1 * cosB;

          const lum = Math.max(0.18, snx2 * 0.4 + sny1 * 0.55 + snz2 * 0.72);
          charBuffer[idx] = Math.max(1, Math.min(CHARS_MAX, (lum * CHARS_MAX) | 0));
        }
      }
    }
  }

  let frame = '';
  for (let row = 0; row < HEIGHT; row++) {
    const offset = row * WIDTH;
    let line = '';
    for (let col = 0; col < WIDTH; col++) {
      line += CHARS.charAt(charBuffer[offset + col]);
    }
    frame += line + '\n';
  }
  canvasEl.textContent = frame;

  const speed = (isFlow ? 0.048 : 0.018) * weSpeedMultiplier;
  angleA += speed * 0.6;
  angleB += speed;

  rafId = requestAnimationFrame(renderZenKnot);
}

rafId = requestAnimationFrame(renderZenKnot);

// Системный аудиовизуализатор CAVA (36 полос через GPU transform)
const BANDS = 36;
const eqContainer = document.getElementById('cava-eq');
const barElements = Array.from({ length: BANDS }, () => {
  const bar = document.createElement('i');
  eqContainer.appendChild(bar);
  return bar;
});
const smoothedValues = new Float32Array(BANDS).fill(0.06);
let audioGain = 1.8;

const statusEl = document.getElementById('cava-status');
const peakEl = document.getElementById('cava-peak');

function handleSystemAudio(audioArray) {
  if (isWallpaperPaused || activeWorkspace !== '2' || !Array.isArray(audioArray) || audioArray.length < 128) return;

  let maxVal = 0;
  for (let i = 0; i < BANDS; i++) {
    const idx = ((i / BANDS) * 64) | 0;
    const left = Number.isFinite(audioArray[idx]) ? audioArray[idx] : 0;
    const right = Number.isFinite(audioArray[idx + 64]) ? audioArray[idx + 64] : 0;
    const raw = ((left + right) * 0.5) * audioGain;
    const target = Math.min(1.0, Math.max(0.06, raw));

    if (target > smoothedValues[i]) {
      smoothedValues[i] = target;
    } else {
      smoothedValues[i] = Math.max(0.06, smoothedValues[i] * 0.82);
    }

    barElements[i].style.transform = `scaleY(${smoothedValues[i].toFixed(3)})`;
    if (smoothedValues[i] > maxVal) maxVal = smoothedValues[i];
  }

  if (maxVal > 0.1) {
    statusEl.textContent = 'STREAM: ACTIVE';
    peakEl.textContent = `PEAK: ${Math.round(maxVal * 100)}%`;
  } else {
    statusEl.textContent = 'IDLE // SILENCE';
    peakEl.textContent = 'PEAK: 0%';
  }
}

if (window.wallpaperRegisterAudioListener) {
  window.wallpaperRegisterAudioListener(handleSystemAudio);
}
window.wallpaperPropertyListener = {
  applyUserProperties: function (p) {
    if (!p) return;
    if (p.schemecolor && p.schemecolor.value) {
      const rgb = p.schemecolor.value.split(' ').map(c => Math.min(255, Math.max(0, Math.ceil(parseFloat(c) * 255))));
      if (rgb.length === 3 && rgb.every(Number.isFinite)) {
        const hex = '#' + rgb.map(x => x.toString(16).padStart(2, '0')).join('');
        setAccent(hex, `${hex}73`);
      }
    }
    if (p.startworkspace && p.startworkspace.value) {
      switchWorkspace(p.startworkspace.value);
    }
    if (p.customwallpaper !== undefined) {
      const val = (p.customwallpaper.value || '').trim();
      const layer = document.getElementById('wallpaper-layer');
      if (layer) {
        if (!val) {
          layer.style.backgroundImage = '';
        } else {
          const clean = val.replace(/\/g, '/').replace(/^file:\/\/\/+/i, '');
          layer.style.backgroundImage = `url('file:///${encodeURI(clean)}')`;
        }
      }
    }
    if (p.bgbrightness && Number.isFinite(p.bgbrightness.value)) {
      const b = Math.min(1.0, Math.max(0.05, p.bgbrightness.value / 100));
      document.documentElement.style.setProperty('--bg-brightness', b.toFixed(2));
    }
    if (p.winopacity && Number.isFinite(p.winopacity.value)) {
      const a = Math.min(1.0, Math.max(0.15, p.winopacity.value / 100));
      document.documentElement.style.setProperty('--win-alpha', a.toFixed(2));
    }
    if (p.rotationspeed && Number.isFinite(p.rotationspeed.value)) {
      weSpeedMultiplier = Math.min(5.0, Math.max(0.1, p.rotationspeed.value));
    }
    if (p.audiogain && Number.isFinite(p.audiogain.value)) {
      audioGain = Math.min(6.0, Math.max(0.1, p.audiogain.value));
    }
    if (p.ws1calm && typeof p.ws1calm.value === 'string') {
      calmLine = p.ws1calm.value;
      if (!isFlow) document.getElementById('zen-quote').textContent = calmLine;
    }
    if (p.ws1rage && typeof p.ws1rage.value === 'string') {
      flowLine = p.ws1rage.value;
      if (isFlow) document.getElementById('zen-quote').textContent = flowLine;
    }
    if (p.fetchhost && typeof p.fetchhost.value === 'string') {
      const parts = p.fetchhost.value.split('@');
      document.getElementById('host-user').textContent = parts[0] || '';
      document.getElementById('host-machine').textContent = parts.slice(1).join('@') || '';
    }
    if (p.fetchos && typeof p.fetchos.value === 'string') {
      document.getElementById('fetch-os-val').textContent = p.fetchos.value;
    }
    if (p.fetchwm && typeof p.fetchwm.value === 'string') {
      document.getElementById('fetch-wm-val').textContent = p.fetchwm.value;
    }
    if (p.fetchstack && typeof p.fetchstack.value === 'string') {
      document.getElementById('fetch-stack-val').textContent = p.fetchstack.value;
    }
    if (p.socialgh && typeof p.socialgh.value === 'string') {
      currentGhHandle = p.socialgh.value;
      document.getElementById('gh-handle-val').textContent = currentGhHandle;
    }
    if (p.socialtg && typeof p.socialtg.value === 'string') {
      currentTgHandle = p.socialtg.value;
      document.getElementById('tg-handle-val').textContent = currentTgHandle;
    }
  },
  setPaused: function (isPaused) {
    isWallpaperPaused = Boolean(isPaused);
    if (isWallpaperPaused) {
      stopClock();
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else {
      startClock();
      if (activeWorkspace === '1' && rafId === null) {
        rafId = requestAnimationFrame(renderZenKnot);
      }
    }
  }
};
